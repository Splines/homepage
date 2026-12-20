require 'jekyll'
require 'jekyll/vite'
require_relative '../_plugins/vite_tag_variables'

RSpec.describe ViteTagVariables do
  before do
    allow_any_instance_of(Jekyll::Vite::Tag).to receive(:track_file_dependency)
    allow_any_instance_of(Jekyll::Vite::Tag).to receive(:vite_asset_path) { |_tag, name, **| "/vite/#{name}" }
  end

  it 'resolves the variable again for every render of the same parsed template' do
    template = Liquid::Template.parse('{% vite_asset_path {{ entry }} %}')

    expect(template.render!('entry' => '/a/main.ts')).to eq('/vite//a/main.ts')
    expect(template.render!('entry' => '/b/main.ts')).to eq('/vite//b/main.ts')
  end
end
