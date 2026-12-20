# Lets jekyll-vite tags resolve Liquid variables anew on every page.
#
# `Jekyll::Vite::Tag#render` overwrites its `@file` (and `@params`) with the resolved
# value. Since Jekyll parses a layout only once and reuses its tag instances for all
# pages, a tag like `{% vite_typescript_tag {{ post_entrypoint }} %}` in
# `_layouts/page.html` would otherwise keep the entrypoint of the first post rendered
# and load it on every other post as well.
module ViteTagVariables
  def initialize(*)
    super
    @raw_file = @file
    @raw_params = @params
  end

  def render(context)
    @file = @raw_file
    @params = @raw_params.is_a?(String) ? @raw_params : @raw_params&.dup
    super
  end
end

Jekyll::Vite::Tag.prepend(ViteTagVariables) if defined?(Jekyll::Vite::Tag)
