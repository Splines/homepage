# Quotes in several languages, of which the reader sees one at a time:
#
#   > [!de] Die einfachste Vorstellung ...
#   >
#   > [!en] The simplest way ...
#
# A version runs from its `[!<code>]` marker to the next one. The first version is the
# original. Switching is CSS-only (`_sass/_quote.scss`); `translated-quotes.ts` keeps all
# quotes of a page in sync.
module TranslatedQuotes
  LANGUAGES = { 'de' => 'German', 'en' => 'English', 'fr' => 'French' }.freeze

  # Must match `$max-versions` in `_sass/_quote.scss`.
  MAX_VERSIONS = 4

  # Innermost blockquotes only, nested ones are not supported.
  BLOCKQUOTE = %r{<blockquote>\s*(?<inner>(?:(?!<blockquote\b).)*?)\s*</blockquote>}m
  MARKER = /<p>\[!(?<lang>[a-z]{2,3})\][ \t]*\n?/

  class << self
    # Replaces every blockquote that starts with a marker; logs malformed ones.
    def process(html, path = nil)
      count = 0
      html.gsub(BLOCKQUOTE) do |quote|
        inner = Regexp.last_match[:inner]
        next quote unless inner.start_with?(MARKER)

        versions = split(inner)
        problem = problem_with(versions)
        if problem
          report(path, problem, versions)
          next quote
        end

        count += 1
        render(versions, "translated-quote-#{count}")
      end
    end

    private

    # The versions as `[[lang, html], ...]`, in order of appearance.
    def split(inner)
      starts = inner.to_enum(:scan, MARKER).map { Regexp.last_match }
      starts.each_with_index.map do |m, i|
        stop = starts[i + 1]&.begin(0) || inner.size
        body = "<p>#{inner[m.end(0)...stop]}".sub(%r{\A<p>\s*</p>\s*}, '').strip
        [m[:lang], body]
      end
    end

    def problem_with(versions)
      unknown = versions.map(&:first).uniq - LANGUAGES.keys
      return "has unknown language codes (#{unknown.join(', ')}), add them to LANGUAGES" if unknown.any?
      return 'needs at least two languages' if versions.size < 2

      "supports at most #{MAX_VERSIONS} languages" if versions.size > MAX_VERSIONS
    end

    def render(versions, name)
      options = versions.each_with_index.map do |(lang, _), i|
        original = i.zero?
        label = LANGUAGES.fetch(lang) + (original ? ' (original)' : '')
        %(<label><input type="radio" name="#{name}" value="#{lang}"#{' checked' if original}>#{label}</label>)
      end
      quotes = versions.map { |lang, body| %(<blockquote lang="#{lang}">\n#{body}\n</blockquote>) }

      %(<div class="translated-quote">\n) +
        %(<div class="translated-quote-languages" role="radiogroup" aria-label="Language of the quote">) +
        "#{options.join}</div>\n#{quotes.join("\n")}\n</div>"
    end

    def report(path, problem, versions)
      langs = versions.map(&:first).join(', ')
      Jekyll.logger.warn('Translated quotes:', "quote with [#{langs}] #{problem} in #{path}")
    end
  end
end

if defined?(Jekyll::Hooks)
  task = lambda { |doc|
    html = TranslatedQuotes.process(doc.content, doc.relative_path)
    # Tells the layout to load `translated-quotes.ts`.
    doc.data['translated_quotes'] = html != doc.content
    doc.content = html
  }

  Jekyll::Hooks.register(:blog, :post_convert, &task)
  Jekyll::Hooks.register(:pages, :post_convert, &task)
end
