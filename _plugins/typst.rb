# Math in Typst for pages with `typst: true` in their front matter, see the Math section in SPECS.md.
#
#   $x^2$            inline math: no whitespace right inside the dollars
#   $ x^2 $          display math: whitespace (or newlines) right inside both
#   $ … $ <eq:name>  a label, numbered once referenced with @eq:name (equations.rb)
#   \$               a literal dollar sign
#
# All math of a page goes into one generated Typst document, after the site-wide
# helpers (_includes/typst/*.typ) and the page's own `preamble.typ` next to it.
# That document is compiled once with Typst's HTML export, which turns math into
# MathML, and each equation is put back in place. Typst only runs at build time.
require 'cgi'
require 'digest'
require 'json'
require 'open3'
require 'rexml/document'
require_relative 'equations'

module Typst
  # Shared with bin/dev and the workflows.
  VERSION = File.read(File.expand_path('../.config/typst.env', __dir__))[/^TYPST_VERSION=(\S+)/, 1]
  # $TYPST, else the one bin/typst-install put into tmp/typst/, else `typst` on the PATH.
  BINARY = ENV.fetch('TYPST') do
    Dir[File.expand_path("../tmp/typst/#{VERSION}/*/typst", __dir__)].first || 'typst'
  end
  HELPERS_DIR = '_includes/typst'
  PREAMBLE = 'preamble.typ'
  STYLESHEET = 'assets/typst/mathml.css'

  # Tried in order at each position (\x60 is a backtick):
  #   code:    `...`, ``...`` or ```...``` fences, left untouched
  #   escaped: \$ or \\$, becomes a literal dollar sign
  #   display: $ ... $, whitespace right after the opening and before the closing $
  #   inline:  $...$
  # Math cannot contain an unescaped dollar sign, so a display match never runs
  # into the next equation.
  TOKEN_REGEX = /(?<code>(?<ticks>\x60+).*?\k<ticks>)|(?<escaped>\\{1,2}\$)|\$(?<display>\s(?:\\.|[^$\\])*?\s|\s)\$|\$(?<inline>(?:\\.|[^$\\])+?)\$/m.freeze

  # Only in the generated document, never in what readers copy: links for
  # references inside math, and the elements that mark each equation in the output.
  BUILD_PRELUDE = <<~'TYP'.freeze
    #let eq-ref(id, number) = html.elem("mtext", html.elem("a", attrs: (class: "eq-ref", href: "#" + id), "(" + str(number) + ")"))
  TYP

  MARKER = 'typst-math'
  PLACEHOLDER = /\x00typst-(\d+)\x00/.freeze
  FRAGMENT = %r{<#{MARKER} id="m-(\d+)">(.*?)</#{MARKER}>}m.freeze
  DIAGNOSTIC = /^<stdin>:(\d+):(\d+): (error|warning): (.*)$/.freeze

  class Error < StandardError; end

  # One page's math. Collects equations from equations.rb (as its syntax), then
  # renders them all at once.
  class Page
    Item = Struct.new(:display, :math, :copy, :equation, keyword_init: true)

    attr_reader :items

    def initialize(path:, preamble: '', helpers: {})
      @path = path
      @preamble = preamble
      @helpers = helpers
      @items = []
    end

    # --- syntax for equations.rb ---

    def token_regex = TOKEN_REGEX
    def numbering = :referenced
    def display(math, copy, equation) = add(display: true, math: math, copy: copy, equation: equation)
    def inline(math, copy) = add(display: false, math: math, copy: copy)
    # The ";" ends the code expression, so math right after it stays math.
    def math_ref(id, number) = number ? %(#eq-ref("#{id}", #{number});) : 'bold("(??)")'
    def copy_ref(number) = number ? '"(' + number.to_s + ')"' : 'bold("(??)")'

    # --- rendering ---

    # Replaces the placeholders that equations.rb left in the text with HTML.
    # Afterwards, `stylesheet` is the CSS that Typst emitted along with the MathML.
    def render(text, compiler: Typst.method(:compile))
      text = text.gsub(TOKEN_REGEX) { Regexp.last_match[:escaped] ? '&#36;' : Regexp.last_match(0) }
      return text if @items.empty?

      document, layout = self.document
      result = compiler.call(document)
      result[:warnings].each { |d| Jekyll.logger.warn('Typst:', "#{@path}, #{locate(d, layout)}: #{d[:message]}") }
      html = result[:html]
      @stylesheet = html[%r{<style>(.*?)</style>}m, 1]
      fragments = html.scan(FRAGMENT).to_h { |index, fragment| [index.to_i, MathML.adjust(fragment)] }
      text.gsub(PLACEHOLDER) do
        index = Regexp.last_match(1).to_i
        wrap(@items[index], fragments.fetch(index) { raise Error, "#{@path}: no output for equation #{index + 1}" })
      end
    rescue Typst::CompileError => e
      raise Error, describe_errors(e.diagnostics, layout)
    end

    attr_reader :stylesheet

    # The generated document, and where its parts start (line numbers, from 1):
    # the preamble, and each equation.
    def document
      head = "#{@helpers.values.join("\n")}\n#{BUILD_PRELUDE}\n"
      preamble_start = head.count("\n") + 1
      head += "#{@preamble}\n"
      line = head.count("\n") + 1
      starts = []
      body = @items.each_with_index.map do |item, index|
        starts << line
        line += item.math.count("\n") + 1
        %(#html.elem("#{MARKER}", attrs: (id: "m-#{index}"), $#{item.math}$)\n)
      end
      [head + body.join, { preamble: preamble_start, starts: starts }]
    end

    # What a reader copies: the formula as written, with references as plain
    # numbers, without blank lines around it and the indentation they all share.
    def self.source_for_copy(math)
      lines = math.sub(/\A\s*\n/, '').rstrip.lines.map(&:chomp)
      lines = [math.strip] if lines.empty?
      indent = lines.reject { |line| line.strip.empty? }.map { |line| line[/\A[ \t]*/].size }.min || 0
      lines.map { |line| line[indent..] || '' }.join("\n").strip
    end

    private

    def add(**item)
      @items << Item.new(**item)
      "\x00typst-#{@items.size - 1}\x00"
    end

    # One line of HTML, so that Markdown leaves it alone. Display math is a block
    # span (it may sit inside a paragraph) with the number next to the formula.
    # Braces as entities, as Liquid runs after this and would take "{{" or "{%".
    def wrap(item, mathml)
      html(item, mathml).gsub('{', '&#123;').gsub('}', '&#125;')
    end

    def html(item, mathml)
      source = CGI.escapeHTML(Page.source_for_copy(item.copy)).gsub("\n", '&#10;')
      math = %(<span class="typst-math" data-typst="#{source}">#{mathml.gsub("\n", '&#10;')}</span>)
      return math unless item.display

      equation = item.equation
      id = equation&.anchor ? %( id="#{equation.id}") : ''
      tag = equation&.number ? %(<span class="tag">(#{equation.number})</span>) : ''
      %(<span class="typst-display"#{id}>#{math}#{tag}</span>)
    end

    def describe_errors(diagnostics, layout)
      messages = diagnostics.map { |d| "  #{locate(d, layout)}\n    #{d[:message]}" }
      "Typst failed for #{@path}:\n#{messages.join("\n")}"
    end

    def locate(diagnostic, layout)
      line = diagnostic[:line]
      index = layout[:starts].rindex { |start| start <= line }
      if index
        "equation #{index + 1} (#{excerpt(@items[index].copy)})"
      elsif line >= layout[:preamble]
        "#{PREAMBLE}, line #{line - layout[:preamble] + 1}"
      else
        "site-wide helpers in #{HELPERS_DIR}"
      end
    end

    def excerpt(math)
      flat = math.gsub(/\s+/, ' ').strip
      flat.size > 50 ? "#{flat[0, 50].rstrip}…" : flat
    end
  end

  # Adjustments to Typst's MathML for how browsers lay it out.
  module MathML
    # Brackets and bars that MathML stretches vertically.
    FENCES = %w[( ) [ ] { } ⟨ ⟩ | ‖ ⌈ ⌉ ⌊ ⌋ ⟦ ⟧].freeze
    # Content that may be taller than a bracket of normal size.
    TALL = %w[mfrac munder mover munderover mtable msqrt mroot].freeze
    PRIMES = %w[′ ″ ‴ ⁗].freeze
    # Combining accents and their spacing forms, which browsers center over a
    # single letter. Spacing forms don't stretch, so wide accents keep theirs.
    ACCENTS = {
      "\u0300" => '`', "\u0301" => '´', "\u0302" => 'ˆ', "\u0303" => '˜', "\u0304" => '¯',
      "\u0306" => '˘', "\u0307" => '˙', "\u0308" => '¨', "\u030A" => '˚', "\u030C" => 'ˇ'
    }.freeze
    TOKENS = %w[mi mn mo mtext].freeze
    # Elements whose first child is a base that scripts or accents attach to.
    SCRIPTED = %w[msub msup msubsup munder mover munderover mmultiscripts].freeze
    # The math font's italic corrections in em, by letter, from
    # bin/typst-italic-corrections.
    ITALIC_CORRECTIONS = JSON.parse(File.read(File.join(__dir__, 'typst_italic_corrections.json'))).freeze

    class << self
      def adjust(fragment)
        doc = REXML::Document.new("<root>#{fragment}</root>")
        doc.context[:attribute_quote] = :quote
        unstretch_fences(doc.root)
        unscript_primes(doc.root)
        space_accents(doc.root)
        correct_italics(doc.root)
        formatter = REXML::Formatters::Default.new
        doc.root.children.map { |node| +''.tap { |out| formatter.write(node, out) } }.join
      end

      private

      # A stretchy operator is as wide as its widest size variant (MathML Core),
      # even at its normal size, so f(x) would get gaps around the x. Typst sizes
      # brackets to their content; next to content of normal height, normal ones
      # look the same, so only those stay stretchy that may have to grow.
      def unstretch_fences(root)
        REXML::XPath.each(root, '//mo') do |mo|
          next unless FENCES.include?(mo.text.to_s) && !mo.attributes['stretchy']

          siblings = mo.parent.elements.to_a - [mo]
          tall = siblings.any? { |el| TALL.include?(el.name) || REXML::XPath.first(el, TALL.map { |t| ".//#{t}" }.join('|')) }
          mo.add_attribute('stretchy', 'false') unless tall
        end
      end

      # Typst writes x' as x with a prime as superscript, which browsers raise
      # once more, as the prime glyph is already raised. Put it right after x.
      def unscript_primes(root)
        REXML::XPath.match(root, '//msup').each do |msup|
          base, script = msup.elements.to_a
          next unless script&.name == 'mo' && PRIMES.include?(script.text.to_s)

          script.add_attribute('lspace', '0em')
          script.add_attribute('rspace', '0em')
          row = REXML::Element.new('mrow')
          row.add(base)
          row.add(script)
          msup.replace_with(row)
        end
      end

      # Typst writes accents as combining characters, e.g. U+0304 for macron(n),
      # which Chromium puts left of a single letter instead of above it.
      def space_accents(root)
        REXML::XPath.each(root, '//mover[@accent="true"]') do |mover|
          base, accent = mover.elements.to_a
          next unless TOKENS.include?(base&.name) && base.text.to_s.length == 1
          next unless accent&.name == 'mo' && (spacing = ACCENTS[accent.text.to_s])

          accent.text = spacing
        end
      end

      # An italic letter leans out of its box on the right, e.g. the E in ⟨E⟩
      # touches the bracket. Typst (like TeX) adds the font's italic correction
      # after it; browsers only use it to place scripts. So add it as a space,
      # except for bases of scripts and accents, which browsers handle.
      def correct_italics(root)
        REXML::XPath.match(root, '//mi').each do |mi|
          correction = ITALIC_CORRECTIONS[mi.text.to_s]
          next unless correction
          next if SCRIPTED.include?(mi.parent.name) && mi.parent.elements[1] == mi

          row = REXML::Element.new('mrow', nil, root.context)
          mi.replace_with(row)
          row.add(mi)
          REXML::Element.new('mspace', row, root.context).add_attribute('width', "#{correction}em")
        end
      end
    end
  end

  class CompileError < StandardError
    attr_reader :diagnostics

    def initialize(diagnostics, output)
      @diagnostics = diagnostics
      super(output)
    end
  end

  class << self
    # Compiles a document from memory to HTML. Results are cached by content, so
    # `jekyll serve` only runs Typst for pages whose math changed.
    def compile(document)
      check_version
      key = Digest::SHA256.hexdigest("#{VERSION}\n#{document}")
      cache.getset(key) { run(document) }
    end

    def check_version
      @check_version ||= begin
        out, status = Open3.capture2e(BINARY, '--version')
        version = out[/\Atypst (\S+)/, 1]
        raise Error, "Typst #{VERSION} is needed, found #{out.strip.inspect} (#{BINARY})" unless status.success? && version == VERSION

        true
      rescue Errno::ENOENT
        raise Error, "Typst #{VERSION} is needed to build pages with `typst: true`, but `#{BINARY}` was not " \
                     'found. Run bin/dev, which installs it into tmp/typst/, or point the TYPST environment variable to the binary.'
      end
    end

    # The HTML and the warnings (with the line they refer to).
    def run(document)
      out, err, status = Open3.capture3(
        BINARY, 'compile', '--features', 'html', '--format', 'html', '--diagnostic-format', 'short', '-', '-',
        stdin_data: document
      )
      diagnostics = err.scan(DIAGNOSTIC).map do |line, column, severity, message|
        { line: line.to_i, column: column.to_i, severity: severity, message: message }
      end
      errors, warnings = diagnostics.partition { |d| d[:severity] == 'error' }
      raise CompileError.new(errors, err) unless status.success?

      { html: out, warnings: warnings }
    end

    # Typst emits a stylesheet for its MathML. We ship a copy of it, which has to
    # be updated along with Typst.
    def check_stylesheet(site, css)
      return if css.nil? || @stylesheet_checked

      @stylesheet_checked = true
      file = File.join(site.source, STYLESHEET)
      return if File.exist?(file) && File.read(file).strip == css.strip

      Jekyll.logger.warn('Typst:', "#{STYLESHEET} differs from the stylesheet Typst #{VERSION} emits. Replace it " \
                                   "with the <style> of `typst compile --features html` output.")
    end

    # Site-wide helpers as name => source, e.g. "explain" for explain.typ.
    def helpers(site)
      Dir[File.join(site.source, HELPERS_DIR, '*.typ')].sort.to_h do |file|
        [File.basename(file, '.typ'), File.read(file)]
      end
    end

    # The page's preamble.typ. Readers get it when they copy an equation, as part
    # of a document to paste into typst.app/play, so it must not need other files.
    def preamble(doc)
      file = File.join(File.dirname(doc.path), PREAMBLE)
      return '' unless File.exist?(file)

      text = File.read(file)
      if (import = text[/^\s*#(?:import|include)\s+"(?!@)[^"]*"/])
        raise Error, "#{file}: #{import.strip} — the preamble must not use other files, only packages (@preview/...)"
      end
      raise Error, "#{file}: must not contain \"</script\"" if text.match?(%r{</script}i)

      text
    end

    # Helpers that a page uses, by name, e.g. explain(...).
    def used_helpers(helpers, sources)
      helpers.select { |name, _| sources.any? { |source| source.match?(/(?<![\w-])#{Regexp.escape(name)}\(/) } }
    end

    private

    def cache
      @cache ||= Jekyll::Cache.new('Typst')
    end
  end
end

Jekyll::Hooks.register(%i[blog pages store], :pre_render) do |doc, _|
  next unless doc.data['typst']
  raise Typst::Error, "#{doc.relative_path}: `typst: true` and `katex: enabled` exclude each other" if doc.data.dig('katex', 'enabled')

  helpers = Typst.helpers(doc.site)
  preamble = Typst.preamble(doc)
  page = Typst::Page.new(path: doc.relative_path, preamble: preamble, helpers: helpers)
  content = Equations.process(doc.content, doc.relative_path, page)
  doc.content = page.render(content)
  Typst.check_stylesheet(doc.site, page.stylesheet)

  # For the layout: what readers get when copying (see math-selection.ts)
  doc.data['typst_preamble'] = preamble
  doc.data['typst_helpers'] = Typst.used_helpers(helpers, page.items.map(&:copy))
end
