# Takes drafts offline right away once they are published or deleted.
#
# Cloudflare Pages keeps serving a removed page from its cache for up to a week
# ("asset retention"), and a `Cache-Control` in `_headers` doesn't change that. But
# redirects are applied before that cache is consulted. So we generate a `_redirects`
# file that sends everything below /blog/drafts/ to the 404 page, except for the
# drafts that exist in this build.
# https://developers.cloudflare.com/pages/configuration/serving-pages/#asset-retention
module DraftRedirects
  PREFIX = "/blog/drafts/".freeze
  # Must not exist, so that Cloudflare answers with 404.html and the status 404.
  NOT_FOUND = "/blog/draft-not-found".freeze

  # Rules without a wildcard take precedence over those with one. The status 200
  # serves the page in place, i.e. it exempts the draft from the wildcard.
  def self.render(draft_urls)
    rules = draft_urls.select { |url| url.start_with?(PREFIX) }.sort.flat_map do |url|
      other_url = url.end_with?("/") ? url.chomp("/") : "#{url}/"
      ["#{url} #{url} 200", "#{other_url} #{url} 302"]
    end
    [*rules, "#{PREFIX}* #{NOT_FOUND} 302"].join("\n") << "\n"
  end

  class Generator < Jekyll::Generator
    def generate(site)
      drafts = (site.collections["blog"]&.docs || []).select { |doc| doc.data["draft"] }
      page = Jekyll::PageWithoutAFile.new(site, site.source, "", "_redirects")
      page.content = DraftRedirects.render(drafts.map(&:url))
      site.pages << page
    end
  end
end
