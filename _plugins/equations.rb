# Typst-style equation labels and references, resolved before the math renders:
#
#   $$ E = mc^2 $$ <eq:energy>   display math with a label (KaTeX)
#   $ E = m c^2 $ <eq:energy>    the same in Typst
#   see @eq:energy               becomes a link "(1)", also inside math
#
# Which equations get a number depends on the syntax (see `numbering` below):
#   :labeled     every labeled equation (KaTeX posts)
#   :referenced  only labeled equations that are referenced somewhere on the page,
#                in prose or in math (Typst posts)
# Numbers count up in order of appearance, equations without one don't advance
# the counter. References may point forward. Labels that are never referenced,
# unknown references and duplicate labels are reported as grouped warnings.
#
# A syntax is what turns resolved equations back into text:
#   token_regex                    code, escaped dollars, display and inline math, with
#                                  the named groups code, escaped, display, inline
#   numbering                      :labeled or :referenced
#   display(math, copy, equation)  display math; equation is nil if it has no label
#   inline(math, copy)             inline math
#   math_ref(id, number)           a reference inside math, number nil if unknown
#   copy_ref(number)               the same for the source that readers copy
# `math` has references as links, `copy` has them as plain numbers. Equations
# are structs with name, id, number (nil if unnumbered) and anchor (whether this
# equation gets the id, only the first one with a label does).
module Equations
  # A label must not end in "." or ":", so "see @eq:energy." works.
  NAME = /eq:[\w-]+(?:[:.][\w-]+)*/.freeze
  LABEL_AFTER = /\G[ \t]*<(#{NAME})>/.freeze
  REF = /@(#{NAME})/.freeze
  EXCERPT_LENGTH = 50

  Equation = Struct.new(:name, :id, :number, :anchor, :source, :pos, keyword_init: true)

  # Output of KaTeX pages, rendered by katex.rb afterwards.
  module KatexSyntax
    class << self
      def token_regex = Katex::TOKEN_REGEX
      def numbering = :labeled

      def display(math, _copy, equation)
        return "$$#{math}$$" unless equation

        number = equation.number
        "$$#{math} \\tag{#{equation.anchor ? "\\htmlId{#{equation.id}}{#{number}}" : number}}$$"
      end

      def inline(math, _copy) = "$#{math}$"
      def math_ref(id, number) = number ? "\\href{##{id}}{(#{number})}" : '\textbf{(??)}'
      # tex_source.rb turns the \href above into the plain number
      def copy_ref(number) = math_ref(nil, number)
    end
  end

  class << self
    def process(text, path, syntax = KatexSyntax)
      regex = token_regex(syntax)
      equations = collect(text, regex, syntax.numbering)
      numbers = equations.select(&:anchor).to_h { |eq| [eq.name, eq.number] }
      refs = Hash.new(0)
      stray = []

      result = text.gsub(regex) do
        m = Regexp.last_match
        if m[:display]
          equation = equations.find { |e| e.pos == m.end(0) }
          math, copy = with_refs(m[:display], syntax, numbers, refs)
          syntax.display(math, copy, equation)
        elsif m[:inline]
          math, copy = with_refs(m[:inline], syntax, numbers, refs)
          syntax.inline(math, copy)
        elsif m[:ref]
          refs[m[:ref]] += 1
          prose_ref(m[:ref], numbers)
        elsif m[:label]
          next '' if equations.any? { |e| e.pos == m.begin(0) }

          stray << "<#{m[:label]}>"
          m[0]
        else
          m[0]
        end
      end

      warn_about(path, equations, refs)
      report(path, 'label not after display math', stray)
      result
    end

    def id(name) = name.tr(':.', '--')

    private

    # The syntax's own tokens (so code and dollars are split the same way), plus
    # references and labels outside of math. Built lazily, so the load order of
    # the plugin files does not matter.
    def token_regex(syntax)
      @token_regexes ||= {}
      @token_regexes[syntax] ||= /#{syntax.token_regex}|@(?<ref>#{NAME})|[ \t]*<(?<label>#{NAME})>/m
    end

    # Labeled display equations in order, with the position of their label. Only
    # the first equation with a label gets its anchor, ids must be unique.
    def collect(text, regex, numbering)
      labeled = []
      referenced = {}
      text.scan(regex) do
        m = Regexp.last_match
        math = m[:display] || m[:inline]
        math&.scan(REF) { |(name)| referenced[name] = true }
        referenced[m[:ref]] = true if m[:ref]
        next unless m[:display] && (label = text.match(LABEL_AFTER, m.end(0)))

        labeled << Equation.new(name: label[1], id: id(label[1]), source: m[:display], pos: m.end(0))
      end

      seen = {}
      counter = 0
      labeled.each do |eq|
        eq.anchor = !seen.key?(eq.name)
        seen[eq.name] = true
        numbered = numbering == :labeled || (eq.anchor && referenced[eq.name])
        eq.number = (counter += 1) if numbered
      end
      labeled
    end

    def with_refs(math, syntax, numbers, refs)
      names = math.scan(REF).flatten
      names.each { |name| refs[name] += 1 }
      [
        math.gsub(REF) { syntax.math_ref(id(Regexp.last_match(1)), numbers[Regexp.last_match(1)]) },
        math.gsub(REF) { syntax.copy_ref(numbers[Regexp.last_match(1)]) }
      ]
    end

    def prose_ref(name, numbers)
      return '<strong class="eq-ref-missing">(??)</strong>' unless numbers[name]

      %(<a class="eq-ref" href="##{id(name)}">(#{numbers[name]})</a>)
    end

    def warn_about(path, equations, refs)
      first = equations.select(&:anchor)
      report(path, 'label never referenced', first.reject { |eq| refs.key?(eq.name) })
      report(path, 'duplicate label', equations.reject(&:anchor))

      known = first.to_h { |eq| [eq.name, true] }
      unknown = refs.keys.reject { |name| known[name] }
      report(path, 'unknown reference', unknown.map { |name| "@#{name}" + (refs[name] > 1 ? " (#{refs[name]}×)" : '') })
    end

    # One block per problem: a summary line, then one line per item.
    def report(path, problem, items)
      return if items.empty?

      noun = items.size == 1 ? problem : problem.sub(/^(\w+)/, '\1s')
      Jekyll.logger.warn('Equations:', "#{items.size} #{noun} in #{path}")
      items.each { |item| Jekyll.logger.warn('', item.is_a?(Equation) ? describe(item) : item) }
    end

    # Jekyll's logger squeezes whitespace, so no column alignment here.
    def describe(equation)
      "(#{equation.number || '–'}) <#{equation.name}> #{excerpt(equation.source)}"
    end

    def excerpt(math)
      flat = math.gsub(/\\(?:begin|end)\{\w+\*?\}|&|\\\\/, ' ').gsub(/\s+/, ' ').strip
      flat.size > EXCERPT_LENGTH ? "#{flat[0, EXCERPT_LENGTH].rstrip}…" : flat
    end
  end
end
