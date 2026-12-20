require 'jekyll'
require 'jekyll/vite'
require 'tmpdir'

# Checks that the animations of the post "A Fluid Dynamics View on Liouville's Theorem"
# are wired up: the built page loads the post's own `main.ts`, and every scene in the
# markup is one that `main.ts` knows how to mount. This doesn't run any JavaScript.
RSpec.describe 'fluid-liouville animations' do
  root = File.expand_path('..', __dir__)
  post_dir = File.join(root, '_blog/2026/fluid-liouville')
  entrypoint = '/_blog/2026/fluid-liouville/main.ts'

  # Builds the site once for all examples. `serving` keeps jekyll-vite from running a
  # Vite build, and the stubbed manifest from contacting the Vite dev server.
  before(:context) do
    @dest = Dir.mktmpdir('fluid-liouville-spec')

    manifest = Object.new
    def manifest.vite_client_src = nil
    def manifest.react_refresh_preamble = nil
    def manifest.path_for(name, **) = "/vite/#{name}"
    def manifest.resolve_entries(*names, **)
      { scripts: names.map { |name| "/vite#{name.start_with?('/') ? '' : '/'}#{name}" },
        imports: [], stylesheets: [] }
    end
    @original_manifest = Jekyll::Vite::Tag.instance_method(:vite_manifest)
    Jekyll::Vite::Tag.define_method(:vite_manifest) { manifest }

    config = Jekyll.configuration(
      'source' => root, 'destination' => @dest, 'quiet' => true, 'serving' => true,
    )
    ViteRuby.instance.define_singleton_method(:dev_server_running?) { false }
    site = Jekyll::Site.new(config)
    site.process

    page = site.collections.values.flat_map(&:docs).find { |doc| doc.path.start_with?(post_dir) }
    @html = File.read(page.destination(@dest))
  end

  after(:context) do
    FileUtils.remove_entry(@dest) if @dest
    Jekyll::Vite::Tag.define_method(:vite_manifest, @original_manifest) if @original_manifest
    ViteRuby.instance.singleton_class.remove_method(:dev_server_running?)
  end

  let(:scripts) { @html.scan(%r{<script [^>]*src="/vite(/_blog/[^"]+)"}).flatten }
  let(:scenes) { @html.scan(/data-scene="([^"]+)"/).flatten }
  let(:registered_scenes) do
    File.read(File.join(post_dir, 'main.ts'))
        .then { |ts| ts[/const SCENES[^{]*\{(.*?)\};/m, 1] }
        .scan(/"([^"]+)":\s*mount\w+/).flatten
  end

  it "loads the post's own main.ts and no other post's" do
    expect(scripts).to eq([entrypoint])
  end

  it 'has at least one animation with a canvas and a play button' do
    expect(scenes).not_to be_empty
    expect(@html).to match(/data-scene="[^"]+".*?<canvas class="fl-canvas.*?class="fl-button fl-play"/m)
  end

  it 'only uses scenes that main.ts can mount' do
    expect(registered_scenes).not_to be_empty
    expect(scenes - registered_scenes).to be_empty
  end
end
