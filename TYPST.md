# Typst instead of KaTeX for math

Only for **new** posts. Older posts keep KaTeX, and both pipelines exist side by side.

**Status (2026-12-19):**
- Built:
  - the prototype (Step 0)
  - the build (`_plugins/typst.rb`, `equations.rb`), with specs
  - layout, font and styles, including `explain`
  - CI
  - `exponential-taylor` uses it
  - selecting and copying (`math-selection.ts`), equation previews
    (`ref-preview.ts`), SPECS.md
- Open: checks in Firefox and Safari, and the look next to a KaTeX post (the
  owner checks these by hand). See "Next steps".

## Goals

- Math in new posts is written in Typst (`$x$` inline, `$ x $` display, as in Typst).
- Typst runs at build time only. The built site contains static markup, CSS, a font
  and the existing small scripts. Nothing compiles Typst in the reader's browser.
- It looks close to the KaTeX math of older posts (Computer Modern style).
- Equations stay selectable as a whole, and copying them gives the Typst source back.
- Each post can have a `preamble.typ` next to its `index.md`, e.g. to import
  [physica](https://typst.app/universe/package/physica) from Typst Universe.
- Copying gives the formula without the preamble. Copying a single equation gives a
  complete document instead, to paste into [typst.app/play](https://typst.app/play)
  (see "Copying").
- Labels and references in Typst syntax: `$ … $ <eq:name>` and `@eq:name`. An
  equation gets a number only if it is referenced.
- The `explain` arrow works on the page, like `\explain` with KaTeX.
- Typst is not converted to LaTeX. KaTeX is not used for these posts.

## Approach: Typst's HTML export, which produces MathML

Since **Typst 0.15** (June 2026, current patch 0.15.1), HTML export turns equations
into MathML, the browser's native math markup. The rest of HTML export is still
experimental and needs `--features html`.

Why MathML instead of copying KaTeX's markup:

- KaTeX's nested `<span>`s with absolute positioning were a workaround from before
  browsers rendered MathML. KaTeX already puts hidden MathML next to them for screen
  readers. Chrome (since 109), Firefox and Safari all render MathML now.
- MathML is real text, accessible and much smaller.
- What's worth keeping from KaTeX is the **outer wrapper**: one element per equation
  with a class and the source in a data attribute. That way `math-selection.ts`,
  `ref-preview.ts`, `equations.rb` and the SCSS keep working with new selectors.

The markup, analogous to KaTeX's `.katex-display > .katex[data-tex]`:

```html
<span class="typst-math" data-typst="integral_0^1 f(x) dif x"><math>…</math></span>

<span class="typst-display" id="eq-energy">
  <span class="typst-math" data-typst="E = m c^2"><math display="block">…</math></span>
  <span class="tag">(1)</span>
</span>
```

- Display math is a `<span>` with `display: flex`, as it may sit inside a paragraph.
- The number is outside `.typst-math`, so it's neither highlighted nor copied.
- The `id` is on `.typst-display`, also for labeled equations without a number.

Fallback, not needed so far: Typst's `html.frame` renders content as inline SVG.
That always looks exactly like Typst, but the glyphs are not text.

## Authoring

```
_blog/2026/exponential-taylor/
├── index.md       # front matter: typst: true
└── preamble.typ   # optional
```

```typ
// preamble.typ
#import "@preview/physica:0.9.8": *
#let RR = $bb(R)$
```

- `typst: true` in the front matter enables the Typst pipeline. Combined with
  `katex: enabled: true`, the build fails.
- `preamble.typ` ends up in copies (see "Copying"), so it must be
  **self-contained**: Typst Universe imports are fine, but relative imports like
  `#import "util.typ"` are not, since a document pasted into the playground only has
  this one file. The build fails on a relative import, and on `</script`.
- Site-wide helpers live in `_includes/typst/<name>.typ`, one per file, e.g.
  `explain.typ`.
  - The build prepends all of them. A copy contains only the helpers that the copied
    equation calls (see "Copying").
  - Helpers that look different on the page than in the playground branch on
    `target()`: `context if target() == "html" { … } else { … }`.
- `_config.yml` excludes `_blog/**/*.typ` from the built site, like `.ts` and `.py`.
- Syntax as in Typst:
  - inline math is `$…$` without whitespace right inside the dollars
  - display math is `$ … $` with whitespace right after the opening `$` and right
    before the closing one (newlines count)
  - a literal dollar sign is `\$`, also inside math
  - Markdown code spans and fences are left alone, as with KaTeX
  - Limitation: a `$` inside a Typst string in math (`"costs $5"`) ends the math. Use
    `\$` there.
- Things in math are Typst functions or variables. Use `#` for others, e.g.
  `text(fill: #red, x)`, as in Typst.

## Labels, references and numbers

```md
$
E = m c^2
$ <eq:energy>

As @eq:energy shows, …
```

- A label goes right after the closing `$` of display math, as in Typst.
- `@eq:name` in prose or inside math refers to it.
- **An equation gets a number only if it has a label _and_ is referenced at least
  once** (in prose or in math, also by references that come before it).
  - Numbers count up in the order the equations appear on the page.
  - A labeled equation that is never referenced gets no number. It still gets its
    `id`, so it can be linked from elsewhere.
- Warnings, grouped per problem as in `equations.rb`:
  - unknown reference
  - duplicate label
  - label not after display math
  - label never referenced: a reminder that the equation has no number. It is often
    a leftover.
- References are links `(n)` to `#eq-name`:
  - in prose: `<a class="eq-ref">`
  - in math: `<mtext><a class="eq-ref">`, since an `<a>` inside `<mtext>` is
    ordinary HTML
- This rule only applies to Typst posts. KaTeX posts keep numbering every labeled
  equation, so their numbers don't change.
  - `Equations.process` takes a syntax (`Equations::KatexSyntax` or a
    `Typst::Page`), which says which rule applies and how to write the result.

## The `explain` arrow

As with `\explain` in KaTeX: at the alignment point (`&`), an arrow under the `=`
of the rows around it, and the explanation next to it. The arrow grows with the
explanation.

```typ
$
  rho' &= nabla dot (rho bold(v)) \
       &explain("product rule:" nabla dot (rho bold(v)) = bold(v) dot nabla rho + rho (nabla dot bold(v))) \
       &= …
$
```

Defined in `_includes/typst/explain.typ`:

- **On the page (HTML target):**
  - `html.elem` works inside math, so `explain` produces
    `<mrow class="explain"><mphantom>=</mphantom> …</mrow>` directly. The invisible
    marker characters that were planned are not needed.
  - The CSS (`_sass/_explain.scss`) draws the arrow as a **background** over the
    phantom `=`:
    - Pseudo-elements are not reliable on MathML elements.
    - Its colour is baked into `assets/images/explain-arrow-brown.svg`, since `mask`
      would hide the text too.
    - It colours the text brown and shrinks it, except the phantom `=`.
  - The layout links `explain.css` only if the post uses `explain`.
- **In the playground (paged target):** Typst draws the arrow itself (a line and
  a triangle, as tall as the explanation). Checked as a PNG.

## Copying

### What readers get

- **Selection with prose, or several equations:** as today, every touched equation
  is copied whole, as its source from `data-typst`: `$…$` inline and `$ … $`
  display. No preamble, no comment.
- **Selection of exactly one equation** (nothing else, or just whitespace around it):
  a complete document that compiles as it is, with a comment on top:

  ```typ
  // Paste into https://typst.app/play to see this equation.
  #set page(width: auto, height: auto, margin: 1em)
  #import "@preview/physica:0.9.8": *   // from preamble.typ
  #let explain(body) = …                // only if the equation uses it

  $ dv(f, x) = 0 $
  ```

  - Equation numbers and labels are left out. References inside the equation become
    a plain `"(n)"` (already so in `data-typst`).
  - Only the copied equation, never other equations of the post.
  - The comment is always there, also without preamble or helpers.

### What the page provides for that (built)

- `data-typst` on each `.typst-math`: the formula as written, without blank lines
  around it and the indentation that all its lines share.
- Once per page, not per equation, raw text that browsers never render or run:

  ```html
  <script id="typst-preamble" type="text/typst">#import "@preview/physica:0.9.8": *
  …</script>
  <script type="text/typst" data-helper="explain">#let explain(body) = …</script>
  ```

  - The preamble only if the post has one.
  - Only the helpers that the post's math uses. The copy handler then takes those
    that the copied source calls (`explain(`).

## Build: `_plugins/typst.rb`

1. A `pre_render` hook for `blog`, `pages` and `store`, only when `typst: true` is
   set.
2. `Equations.process(content, path, page)` resolves labels and references. In
   place of each equation, it leaves a placeholder and records the equation in the
   `Typst::Page`:
   - the math, with references inside it as `#eq-ref("eq-name", 1);`
   - the source for copying, with references as `"(1)"`
   - its number and anchor
3. One document per page, compiled from memory: `typst compile --features html
   --format html --diagnostic-format short - -`. It contains:
   - the site-wide helpers
   - a build-only prelude (`eq-ref`)
   - `preamble.typ`
   - each equation as `#html.elem("typst-math", attrs: (id: "m-N"), $…$)`

   The `<typst-math>` markers come out as they are, with no `<p>` around them.
4. Each fragment then gets adjusted (`Typst::MathML`), wrapped, and put back in
   place, on one line:
   - newlines as `&#10;`
   - braces as entities, since Liquid runs afterwards and would take `{{`
5. **Cache:** `Jekyll::Cache` by SHA-256 of the Typst version and the document. A
   rebuild without changes to math takes under a second.
6. **Errors** are mapped back from lines of the document. The build fails with e.g.:
   - `equation 2 (x = undefinedthing): unknown variable: undefinedthing`
   - `preamble.typ, line 2`
   - `site-wide helpers in _includes/typst`

   Warnings, e.g. `cancel was ignored during MathML export`, name the equation the
   same way.
7. **Version:** `TYPST_VERSION` in `.config/typst.env` (0.15.1), read into `Typst::VERSION`. The build fails if `typst` (or the binary
   in the `TYPST` environment variable) is missing or has another version.
8. **Stylesheet:** Typst emits a `<style>` for its MathML, which the site ships as
   `assets/typst/mathml.css`. The build warns if it differs, e.g. after a Typst
   update. A spec checks it as well.

### MathML adjustments (`Typst::MathML`, with REXML)

- **Brackets.** MathML Core makes a stretchy operator as wide as its widest size
  variant, even at its normal size. `f(x)` therefore got gaps of about half an em
  next to its brackets, for every font, in Chromium.
  - Brackets and bars whose siblings contain nothing tall get `stretchy="false"`.
    Tall means `mfrac`, `munder`, `mover`, `munderover`, `mtable`, `msqrt` or
    `mroot`, also nested.
  - Typst sizes brackets to their content, so next to normal content this looks
    the same. Wikipedia's MathML does the same.
- **Primes.** Typst writes `x'` as `<msup>x<mo>′</mo></msup>`, which browsers raise
  once more (the prime glyph is already raised, and `ssty` doesn't help). So the
  build writes it as `x<mo>′</mo>`.

- **Accents.** Typst writes accents as combining characters (`macron(n)` is
  `<mover accent="true"><mi>n</mi><mo>&#x304;</mo></mover>`), which Chromium puts
  to the left of a single letter. Over a single token, the build swaps them for
  their spacing forms (`¯ ˆ ˜ ˙ ¨ ´ \` ˘ ˚ ˇ`). Those don't stretch, so wide
  accents (`hat(x y z)`) keep the combining ones: hat and tilde stretch fine,
  a wide macron stays too short either way.

- **Italic correction.** An italic letter leans out of its box on the right, so
  the E in `expval(E)` touched the ⟩. Typst, like TeX, adds the font's italic
  correction after the letter. Browsers use it only to place scripts. So the build
  adds it as `<mspace>` after each italic `<mi>`, inside an `<mrow>` with it,
  except after bases of scripts and accents. The values come from the font's MATH
  table, in `_plugins/typst_italic_corrections.json`. Regenerate them with
  `bin/typst-italic-corrections` (needs `uv`) whenever the font changes.

Possibly worth reporting to Typst, since these affect every MathML page made with
Typst.

## Front end

- **`_layouts/page.html`**, when `page.typst`:
  - `assets/typst/mathml.css` (Typst's), `assets/css/typst-math.css` (ours)
  - the font as `preload`
  - `explain.css` if needed
  - the preamble and helper scripts
- **Math font:** New Computer Modern Math (Typst's default, close to KaTeX's look),
  `assets/fonts/NewCMMath-Book.woff2`, 562 KB.
  - It is subset to the ranges math uses, with the MATH table kept. The full font
    is 762 KB as woff2.
  - Made from the OTF on CTAN (`fonts/newcomputermodern/otf/NewCMMath-Book.otf`,
    GUST Font License) with:

    ```sh
    pyftsubset NewCMMath-Book.otf --layout-features='*' --flavor=woff2 \
      --output-file=NewCMMath-Book.woff2 \
      --unicodes="U+0020-007E,U+00A0-00FF,U+0131,U+0237,U+02C6-02DD,U+0300-036F,U+0391-03C9,U+03D0-03F6,U+2000-206F,U+20D0-20FF,U+2100-214F,U+2190-21FF,U+2200-22FF,U+2300-23FF,U+25A0-25FF,U+27C0-27EF,U+27F0-27FF,U+2900-297F,U+2980-29FF,U+2A00-2AFF,U+1D400-1D7FF"
    ```

    This needs fonttools and brotli, e.g.
    `uv run --no-project --with fonttools --with brotli pyftsubset …`.
- **`_sass/_typst-math.scss`:**
  - the math font, at 1.13em like KaTeX's math inline, and at 1.25em for display
    math (with its number), which needn't fit the text's line height
  - display math as a scrolling flex line with the number, like for KaTeX
  - the number in the math font. Without that, the body font's ligatures turn
    "(1)" into a circled digit.
  - The site-wide reset (`* { padding: 0 }`) also removed MathML Core's padding of
    table cells, so matrices and `cases` looked cramped. It's put back with
    `:where()`, so Typst's rules still win.

## Prototype findings (Typst 0.15.1, Chromium 150)

What works:
- physica 0.9.8, which renders to MathML (0.9.5 doesn't compile with Typst 0.15)
- `html.elem` inside math, including MathML elements such as `mrow` with a class,
  and `mphantom`
- `<a>` inside `<mtext>` is a working link
- alignment (`&`, `\`) becomes `<mtable class="multiline-equation aligned">`
- inline matrices are in script size, as in Typst's own PDF output

What is lost, with a warning: `cancel`, `overline` (typst/typst#8509), `hide`.

What is lost silently: `text(fill: …)` (no colour), `text(size: …)`. CSS can do
both via a helper with a class, as `explain` does.

What breaks: `strike` becomes an HTML `<s>` inside `<math>`, so the browser
leaves MathML there and the rest of the equation falls apart. physica's `hbar`
is a struck-through h, so a preamble with physica should redefine it as
`#let hbar = sym.planck` (ℏ).

## Tooling and CI

- **Typst** is a build tool next to Ruby and Node, pinned in `.config/typst.env`.
  `bin/dev` uses `TYPST` if set, else `typst` on the `PATH` if the version matches,
  else installs it into `tmp/typst/` via `bin/typst-install`.
  The plugin itself finds it there, too, so `jekyll build` and `rspec` need no `TYPST`.
- **Workflows:** `jekyll.yml` and `ci.yml` run `bin/typst-install` and cache
  `~/.cache/typst/packages`.
- **Network:** the first build needs network access for Universe packages.
- **Specs:** `spec/typst_spec.rb`.
  - The integration specs with the real Typst are skipped if it's missing.
  - The `.typst` group runs Typst for: MathML, `explain`, links in math, error
    mapping, and the shipped stylesheet.

## `index.typ` instead of `index.md`?

The idea: write the whole post in Typst, not just its math. Then labels,
references, numbering, footnotes, figures and headings would all be Typst's own,
and the Typst language server (tinymist) would work for the whole post.

**Not now.** Reasons:

- **Everything around the post expects Markdown / kramdown HTML.** That includes:
  - Liquid tags (`{% include %}`, figures with `code_figure.html`)
  - `footnotes.rb` (kramdown's footnote markup)
  - `table_of_contents.rb` and `anchor_links.rb` (kramdown's headings)
  - `prism.rb` (code blocks)
  - excerpts and `jekyll-feed`
  - `ai_usage`

  Typst's HTML has different markup for all of them, and most of these plugins
  would have to be rewritten or duplicated.
- **The YAML front matter** that Jekyll needs is not valid Typst. Either the file
  doesn't compile on its own (so tinymist complains), or the metadata moves into
  e.g. `#metadata((title: …)) <post>` or a separate `post.yml`, and a Jekyll
  generator reads it.
- **HTML export is still experimental**. For math, that risk is limited to math. For
  a whole post, every Typst update could change the markup of the whole post.
- **What's gained for math is already covered**:
  - Typst labels and references, through `equations.rb`
  - the preamble, through `preamble.typ`
  - tinymist works in `preamble.typ`, and VS Code's Typst extension can help with
    `$…$` in Markdown

**Later**, once HTML export is no longer experimental, this can be revisited. The
pipeline above stays useful then:
- a `Jekyll::Converter` for `.typ` would compile the whole file in one go
- the same post-processing (MathML wrapper, `explain`, references) would still apply
- older posts would keep `index.md`

## Selection and previews (built)

- **`math-selection.ts`** handles KaTeX or Typst, whichever the page has. The
  layout loads it for `page.typst`, too.
  - Copy delimiters by type: `$…$` inline, `$ … $` display (`$` on their own lines
    if the source has several lines). Equation numbers (`.typst-display > .tag`)
    are not copied.
  - A selection of exactly one Typst equation (nothing else but whitespace)
    becomes the document described under "Copying". Helpers are matched by name,
    as in `Typst.used_helpers`.
  - Highlight: the whole equation, as for KaTeX (`typst-selected`, styled in
    `_typst-math.scss`), since equations are copied as a whole. The native
    selection of MathML alone would look fine, but would suggest that parts of an
    equation can be copied.
    - Inline math is measured as for KaTeX (probes after the `<math>`), so its
      background fills the line.
    - Display math needs no measuring: its `.typst-math` is a flex item exactly as
      large as the equation. A `box-shadow` lets the background reach a bit
      beyond the glyphs.
- **`ref-preview.ts`:** references in math are `a.eq-ref` (already matched). The
  preview takes the `.typst-display` around the id, and hides its number.

## Next steps

1. **Check in Firefox and Safari.** So far only Chromium.
2. Maybe: compare the look next to an older KaTeX post (`fluid-liouville`), e.g. the
   size of the math relative to the text.
