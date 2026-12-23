require 'jekyll'
require_relative '../_plugins/draft_redirects'

RSpec.describe DraftRedirects do
  it 'exempts existing drafts from the wildcard, with and without a trailing slash' do
    expect(DraftRedirects.render(['/blog/drafts/b/', '/blog/drafts/a'])).to eq(<<~REDIRECTS)
      /blog/drafts/a /blog/drafts/a 200
      /blog/drafts/a/ /blog/drafts/a 302
      /blog/drafts/b/ /blog/drafts/b/ 200
      /blog/drafts/b /blog/drafts/b/ 302
      /blog/drafts/* /blog/draft-not-found 302
    REDIRECTS
  end

  it 'redirects all draft URLs if there are no drafts' do
    expect(DraftRedirects.render([])).to eq("/blog/drafts/* /blog/draft-not-found 302\n")
  end

  it 'leaves pages outside of the drafts folder alone' do
    expect(DraftRedirects.render(['/blog/2026/some-post/'])).to eq(DraftRedirects.render([]))
  end
end
