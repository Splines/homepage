require 'jekyll'
require 'tmpdir'
require_relative '../_plugins/typst'

RSpec.describe Typst do
  let(:warnings) { [] }

  before do
    allow(Jekyll.logger).to receive(:warn) { |topic, message| warnings << "#{topic} #{message}".strip }
  end

  # Collects the math, like the build does, but renders each equation as its own
  # source in <mi>, so that the specs need no Typst.
  def page(preamble: '', helpers: {}) = Typst::Page.new(path: 'test.md', preamble: preamble, helpers: helpers)

  def fake_compiler(captured = nil)
    lambda do |document|
      captured&.replace(document)
      fragments = document.scan(/attrs: \(id: "m-(\d+)"\), \$(.*?)\$\)$/m).map do |index, math|
        %(<typst-math id="m-#{index}"><math><mi>#{CGI.escapeHTML(math.strip)}</mi></math></typst-math>)
      end
      { html: "<html><head><style>css</style></head><body>#{fragments.join}</body></html>", warnings: [] }
    end
  end

  def render(text, page = self.page, compiler: fake_compiler)
    page.render(Equations.process(text, 'test.md', page), compiler: compiler)
  end

  describe 'tokens' do
    it 'renders inline math' do
      expect(render('a $x^2$ b')).to eq('a <span class="typst-math" data-typst="x^2"><math><mi>x^2</mi></math></span> b')
    end

    it 'renders display math, with whitespace right inside both dollars' do
      out = render("$ x $ and\n$\n  y\n$")
      expect(out.scan('class="typst-display"').size).to eq(2)
      expect(out).to include('data-typst="x"', 'data-typst="y"')
    end

    it 'treats math with whitespace on one side only as inline' do
      expect(render('$ x$ and $y $')).not_to include('typst-display')
    end

    it 'turns \$ into a literal dollar sign, also next to math' do
      expect(render('costs \$3, so $x$')).to start_with('costs &#36;3, so <span class="typst-math"')
    end

    it 'leaves code alone' do
      expect(render('`$x$` and ```$ y $```')).to eq('`$x$` and ```$ y $```')
    end

    it 'keeps escaped dollar signs inside math' do
      expect(render('$a \$ b$')).to include('data-typst="a \$ b"')
    end

    it 'leaves text without math alone and does not compile' do
      expect(render('no math', compiler: ->(_) { raise 'compiled' })).to eq('no math')
    end
  end

  describe 'source for copying' do
    it 'drops blank lines around and the indentation all lines share' do
      expect(Typst::Page.source_for_copy("\n    a &= b \\\n      &= c\n  ")).to eq("a &= b \\\n  &= c")
    end

    it 'puts newlines as entities into the attribute, so the HTML stays on one line' do
      out = render("$\n  a \\\n  b\n$")
      expect(out).to include('data-typst="a \&#10;b"')
      expect(out).not_to include("\n")
    end

    it 'escapes braces, which Liquid would take otherwise' do
      out = render('${{x}}$')
      expect(out).not_to include('{{')
      expect(out).to include('&#123;&#123;x&#125;&#125;')
    end
  end

  describe 'labels and references' do
    it 'numbers labeled equations only if they are referenced' do
      out = render("$ a $ <eq:a>\n$ b $ <eq:b>\n$ c $ <eq:c>\nsee @eq:c and @eq:a")
      expect(out).to include(
        '<span class="typst-display" id="eq-a"><span class="typst-math" data-typst="a">',
        '<span class="tag">(1)</span>',
        '<span class="typst-display" id="eq-c">',
        '<span class="tag">(2)</span>',
        'see <a class="eq-ref" href="#eq-c">(2)</a> and <a class="eq-ref" href="#eq-a">(1)</a>'
      )
      expect(out).to include('<span class="typst-display" id="eq-b"><span class="typst-math" data-typst="b"><math><mi>b</mi></math></span></span>')
    end

    it 'counts references inside math, also before the equation' do
      out = render("$x = @eq:later$\n$ y $ <eq:later>")
      expect(out).to include('<span class="tag">(1)</span>')
    end

    it 'links references inside math, but copies them as plain numbers' do
      captured = +''
      out = render("$ y $ <eq:a>\n$x = @eq:a$", compiler: fake_compiler(captured))
      expect(captured).to include('$x = #eq-ref("eq-a", 1);$')
      expect(out).to include('data-typst="x = &quot;(1)&quot;"')
    end

    it 'warns about labels that are never referenced, which get no number' do
      out = render('$ y $ <eq:a>')
      expect(out).not_to include('class="tag"')
      expect(warnings).to eq(['Equations: 1 label never referenced in test.md', '(–) <eq:a> y'])
    end

    it 'marks unknown references in math' do
      captured = +''
      render('$@eq:nope$', compiler: fake_compiler(captured))
      expect(captured).to include('$bold("(??)")$')
    end
  end

  describe 'the generated document' do
    it 'puts site-wide helpers, then the build-only prelude, then the preamble first' do
      captured = +''
      p = page(preamble: '#let RR = $bb(R)$', helpers: { 'explain' => '#let explain(x) = x' })
      render('$x$', p, compiler: fake_compiler(captured))
      expect(captured.index('#let explain')).to be < captured.index('#let eq-ref')
      expect(captured.index('#let eq-ref')).to be < captured.index('#let RR')
      expect(captured).to end_with(%(#html.elem("typst-math", attrs: (id: "m-0"), $x$)\n))
    end

    it 'keeps the preamble out of what readers copy' do
      expect(render('$x$', page(preamble: '#import "@preview/physica:0.9.8": *'))).not_to include('physica')
    end

    it 'maps errors to the equation they are in' do
      p = page(preamble: "#let a = 1\n#let b = 2")
      text = Equations.process("$x$ and $\n  y\n$ and $z$", 'test.md', p)
      _, layout = p.document
      line = layout[:starts][1] + 1
      compiler = ->(_) { raise Typst::CompileError.new([{ line: line, message: 'unknown variable: y' }], '') }
      expect { p.render(text, compiler: compiler) }.to raise_error(Typst::Error, /equation 2 \(y\)\n    unknown variable: y/)
    end

    it 'maps errors in the preamble to its own lines' do
      p = page(preamble: "#let a = 1\n#let b = oops")
      text = Equations.process('$x$', 'test.md', p)
      _, layout = p.document
      compiler = ->(_) { raise Typst::CompileError.new([{ line: layout[:preamble] + 1, message: 'unknown variable: oops' }], '') }
      expect { p.render(text, compiler: compiler) }.to raise_error(Typst::Error, /preamble.typ, line 2/)
    end
  end

  describe 'preamble.typ' do
    def preamble(text)
      dir = Dir.mktmpdir
      File.write(File.join(dir, 'preamble.typ'), text)
      Typst.preamble(Struct.new(:path).new(File.join(dir, 'index.md')))
    end

    it 'allows packages' do
      expect(preamble('#import "@preview/physica:0.9.8": *')).to include('physica')
    end

    it 'rejects other files, which a pasted document would not have' do
      expect { preamble('#import "util.typ": *') }.to raise_error(Typst::Error, /must not use other files/)
      expect { preamble('#include "chapter.typ"') }.to raise_error(Typst::Error, /must not use other files/)
    end

    it 'rejects </script, as it goes into a script element' do
      expect { preamble('// </script>') }.to raise_error(Typst::Error, /script/)
    end

    it 'is optional' do
      expect(Typst.preamble(Struct.new(:path).new('/nonexistent/index.md'))).to eq('')
    end
  end

  describe 'used helpers' do
    it 'finds helpers that the math calls' do
      helpers = { 'explain' => 'e', 'other' => 'o' }
      expect(Typst.used_helpers(helpers, ['a &explain("x")', 'b']).keys).to eq(['explain'])
      expect(Typst.used_helpers(helpers, ['my-explain(x)', 'explained'])).to be_empty
    end
  end

  describe Typst::MathML do
    def adjust(mathml) = Typst::MathML.adjust(mathml)

    it 'makes brackets around content of normal height non-stretchy' do
      expect(adjust('<math><mrow><mo>(</mo><mi>x</mi><mo>)</mo></mrow></math>'))
        .to eq('<math><mrow><mo stretchy="false">(</mo><mi>x</mi><mo stretchy="false">)</mo></mrow></math>')
    end

    it 'keeps brackets stretchy around tall content' do
      mathml = '<math><mrow><mo>(</mo><mfrac><mi>a</mi><mi>b</mi></mfrac><mo>)</mo></mrow></math>'
      expect(adjust(mathml)).to eq(mathml)
      nested = '<math><mrow><mo>[</mo><mrow><mi>a</mi><mtable><mtr><mtd><mi>b</mi></mtd></mtr></mtable></mrow><mo>]</mo></mrow></math>'
      expect(adjust(nested)).not_to include('stretchy')
    end

    it 'puts primes right after their base instead of into a superscript' do
      expect(adjust('<math><msup><mi>f</mi><mo>′</mo></msup></math>'))
        .to eq('<math><mrow><mi>f</mi><mo lspace="0em" rspace="0em">′</mo></mrow></math>')
    end

    it 'turns combining accents over a single letter into spacing ones' do
      expect(adjust(%(<math><mover accent="true"><mi>n</mi><mo>\u0304</mo></mover></math>)))
        .to eq('<math><mover accent="true"><mi>n</mi><mo>¯</mo></mover></math>')
      wide = %(<math><mover accent="true"><mrow><mi>x</mi><mi>y</mi></mrow><mo>\u0302</mo></mover></math>)
      expect(adjust(wide)).to eq(wide)
    end

    it 'adds the italic correction after italic letters, but not after bases of scripts' do
      expect(adjust('<math><mo>−</mo><mi>𝐸</mi><mo>+</mo></math>'))
        .to eq('<math><mo>−</mo><mrow><mi>𝐸</mi><mspace width="0.054em"/></mrow><mo>+</mo></math>')
      expect(adjust('<math><mfrac><mi>𝑍</mi><mi>𝑥</mi></mfrac></math>'))
        .to eq('<math><mfrac><mrow><mi>𝑍</mi><mspace width="0.068em"/></mrow><mi>𝑥</mi></mfrac></math>')
      scripted = '<math><msub><mi>𝐸</mi><mi>𝑖</mi></msub></math>'
      expect(adjust(scripted)).to eq(scripted)
    end

    it 'keeps links, self-closing elements and escaped characters' do
      mathml = '<math><mspace width="0.2em"/><mtext><a class="eq-ref" href="#eq-a">(1)</a></mtext><mo>&lt;</mo></math>'
      expect(adjust(mathml)).to eq(mathml)
    end
  end

  # With the real Typst (TYPST=/path/to/typst, or typst on the PATH), skipped otherwise.
  describe 'with Typst', :typst do
    before do
      Typst.check_version
    rescue Typst::Error => e
      skip e.message
    end

    def real(text, preamble: '')
      helpers = Typst.helpers(Struct.new(:source).new(File.expand_path('..', __dir__)))
      p = Typst::Page.new(path: 'test.md', preamble: preamble, helpers: helpers)
      p.render(Equations.process(text, 'test.md', p), compiler: ->(doc) { Typst.run(doc) })
    end

    it 'renders MathML' do
      expect(real('$x^2$')).to include('<math><msup><mi>𝑥</mi><mn>2</mn></msup></math>')
    end

    it 'renders explain as a row with the class explain' do
      out = real("$\n  a &= b \\\n    &explain(\"rule\") \\\n    &= c\n$")
      expect(out).to include('<mrow class="explain"><mphantom>')
    end

    it 'links references inside math' do
      out = real("$ y $ <eq:a>\n$x = @eq:a$")
      expect(out).to include('<mtext><a class="eq-ref" href="#eq-a">(1)</a></mtext>')
    end

    it 'reports errors with the equation' do
      expect { real('$x$ and $undefinedthing$') }.to raise_error(Typst::Error, /equation 2 \(undefinedthing\)/)
    end

    it 'ships the stylesheet that Typst emits' do
      html = Typst.run(%(#html.elem("typst-math", attrs: (id: "m-0"), $x$)))[:html]
      shipped = File.read(File.expand_path("../#{Typst::STYLESHEET}", __dir__))
      expect(html[%r{<style>(.*?)</style>}m, 1].strip).to eq(shipped.strip)
    end
  end
end
