require 'jekyll'
require_relative '../_plugins/translated_quotes'

RSpec.describe TranslatedQuotes do
  def quote(inner) = "<blockquote>\n  #{inner}\n</blockquote>\n"

  it 'turns a quote with language markers into a switchable one, the first being the original' do
    html = quote("<p>[!de] Hallo Welt.</p>\n\n  <p>[!en] Hello world.</p>")
    result = TranslatedQuotes.process(html)

    expect(result).to include('<div class="translated-quote">')
    expect(result).to include(
      '<label><input type="radio" name="translated-quote-1" value="de" checked>German (original)</label>' \
      '<label><input type="radio" name="translated-quote-1" value="en">English</label>'
    )
    expect(result).to include(%(<blockquote lang="de">\n<p>Hallo Welt.</p>\n</blockquote>))
    expect(result).to include(%(<blockquote lang="en">\n<p>Hello world.</p>\n</blockquote>))
    expect(result).not_to include('[!')
  end

  it 'keeps several paragraphs and blocks after an empty marker in one version' do
    html = quote("<p>[!fr]</p>\n\n  <figure>F</figure>\n\n  <p>Encore.</p>\n\n  <p>[!en] Again.</p>")
    result = TranslatedQuotes.process(html)

    expect(result).to include(%(<blockquote lang="fr">\n<figure>F</figure>\n\n  <p>Encore.</p>\n</blockquote>))
    expect(result).to include('French (original)')
  end

  it 'numbers the radio groups of a page' do
    html = quote("<p>[!de] A</p>\n<p>[!en] A</p>") + quote("<p>[!de] B</p>\n<p>[!en] B</p>")
    result = TranslatedQuotes.process(html)

    expect(result).to include('name="translated-quote-1"', 'name="translated-quote-2"')
  end

  it 'leaves ordinary quotes alone' do
    html = quote('<p>Just a quote with [!de] inside.</p>')
    expect(TranslatedQuotes.process(html)).to eq(html)
  end

  {
    'a single language' => "<p>[!de] Nur Deutsch.</p>",
    'an unknown language' => "<p>[!de] Hallo.</p>\n<p>[!xx] Hi.</p>",
    'too many languages' => "<p>[!de] A</p><p>[!en] A</p><p>[!fr] A</p><p>[!de] A</p><p>[!en] A</p>"
  }.each do |problem, inner|
    it "leaves quotes with #{problem} alone and warns" do
      allow(Jekyll.logger).to receive(:warn)
      html = quote(inner)

      expect(TranslatedQuotes.process(html, 'post.md')).to eq(html)
      expect(Jekyll.logger).to have_received(:warn).with('Translated quotes:', /in post\.md/).once
    end
  end
end
