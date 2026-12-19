# Plan: Typst instead of KaTeX for math

Status: plan, nothing built yet. Only for **new** posts. Older posts keep KaTeX, and
both pipelines exist side by side.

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

```html
<span class="typst-math" data-typst="integral_0^1 f(x) dif x"><math>…</math></span>

<div class="typst-math-display" id="eq-energy" data-typst="…">
  <math display="block">…</math><span class="tag">(1)</span>
</div>
```

Fallback, only if MathML turns out to be insufficient for some equations: Typst's
`html.frame` renders content as inline SVG. That always looks exactly like Typst,
but the glyphs are not text, and inline math needs a baseline offset. Keep it as a
possible per-equation escape hatch, not as the default.

## Authoring

```
_blog/2026/exponential-taylor/
├── index.md       # front matter: typst: true
└── preamble.typ   # optional
```

```typ
// preamble.typ
#import "@preview/physica:0.9.5": *
#let RR = $bb(R)$
```

- `typst: true` in the front matter enables the Typst pipeline. It must not be
  combined with `katex: enabled: true`; the build fails if both are set.
- `preamble.typ` ends up in copies (see "Copying"), so it must be
  **self-contained**: Typst Universe imports are fine, but relative imports like
  `#import "util.typ"` are not, since a document pasted into the playground only has
  this one file. The build fails on a relative import.
- Site-wide helpers, e.g. `explain`, go in a site-wide preamble,
  `_includes/typst/site-preamble.typ`.
  - The build always prepends it. A copy contains only the helpers that the copied
    equation uses (see "Copying").
  - Helpers that look different on the page than in the playground branch on
    `target()`: `context if target() == "html" { … } else { … }`.
- `_config.yml` excludes `_blog/**/*.typ` from the built site, like `.ts` and `.py`.
- Syntax as in Typst:
  - inline math is `$…$` without spaces at its edges
  - display math is `$ … $` with whitespace right after the opening `$` and right
    before the closing one (newlines count)
  - a literal dollar sign is `\$`
  - Markdown code spans and fences are left alone, as with KaTeX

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
- Warnings stay as in `equations.rb`, grouped per problem:
  - unknown reference
  - duplicate label
  - label not after display math
  - label never referenced: this one stays a warning, as a reminder that the
    equation has no number. It is often a leftover.
- A reference is rendered as a link `(n)` to `#eq-name`:
  - in prose as `<a class="eq-ref">`
  - in math through a marker (see "Build", step 2)
- This rule only applies to Typst posts. KaTeX posts keep numbering every labeled
  equation, so their numbers don't change. `Equations.process` gets an option
  (`number: :labeled` or `:referenced`).

## The `explain` arrow

In Typst, the same idea as `\explain` with KaTeX: below the alignment point (`&`), an
arrow under the `=` of the rows around it, and next to it the explanation. The arrow
grows with the explanation.

```typ
$
  rho' &= nabla dot (rho bold(v)) \
       &explain("product rule: " nabla dot (rho bold(v)) = bold(v) dot nabla rho + rho (nabla dot bold(v))) \
       &= …
$
```

### On the page (HTML target)

- `explain(body)` produces a phantom `=` (as wide as the `=` of the rows around it),
  a thick space, then the body in a smaller size and the brown `#88593a`.
- That content is enclosed in two invisible marker characters from the Private Use
  Area, e.g. U+E000 and U+E001. Typst passes text through to MathML.
- After compiling, the build looks for the markers in the MathML (Nokogiri):
  - removes them
  - gives their closest common element (an `<mrow>`, or the table cell) the class
    `explain`; if they have none, wraps the content in a new `<mrow class="explain">`
- This doesn't depend on whether Typst can set classes or attributes in MathML.
  - If Step 0 shows that it can (e.g. `html.elem` or attributes inside math), use
    that directly and drop the markers.
- **CSS** (`_sass/_explain.scss`, new rules for `.typst-math .explain`):
  - Pseudo-elements (`::before`) are not reliable on MathML elements, so the arrow
    is not a `::before` like with KaTeX.
  - Instead it's a **background** on the `.explain` element: the arrow SVG at the
    left, as wide as the phantom `=`, `background-size: 0.778em 100%`, plus a bit of
    padding above and below for the 1.8em minimum height.
  - Backgrounds and padding on MathML elements are part of MathML Core.
  - As a background, the arrow cannot be selected or dragged, like before.
  - The colour is baked into the SVG (`#88593a`) instead of `mask` +
    `currentColor`. A copy of the arrow SVG in that colour is enough.
- The layout links `explain.css` only if the post uses `explain`, as now
  (`page.data['typst_uses_explain']` instead of `katex_site_macros`).
- **Last resort** if MathML can't place it well: render just the arrow as an
  `html.frame` SVG (Typst draws it), inside the MathML or next to it.

### In the playground (paged target)

Typst itself draws a vertical arrow next to the text: a stretched `arrow.b`, or a
`curve`, as tall as the body. So a copied equation with `explain` looks right in
the playground too, and nothing needs to be turned into comments the way
`tex_source.rb` does for KaTeX.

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
  #import "@preview/physica:0.9.5": *   // from preamble.typ
  #let explain(body) = …                // only if the equation uses it

  $ dv(f, x) = 0 $
  ```

  - Equation numbers and labels are left out. References inside the equation become
    a plain `(n)`, like with KaTeX now.
  - Only the copied equation, never other equations of the post.
  - The comment is always there, also without preamble or helpers.

### The preamble on the page

The layout emits the preamble **once per page**, not once per equation:

```html
<script type="text/typst" id="typst-preamble">#import "@preview/physica:0.9.5": *
…</script>
```

This is the same idea as a data attribute, but with three advantages:

- It's raw text, so newlines and quotes need no escaping. Only `</script` must be
  escaped, and the build fails if the preamble contains it.
- Browsers never render or run it.
- Equation previews (`ref-preview.ts`) and the copy handler can read it with
  `document.getElementById("typst-preamble")`.

Site-wide helpers go in their own `<script type="text/typst">` elements, one per
helper, with `data-name="explain"`. The copy handler takes a helper only if the
copied source calls it (`explain(`).

## Build: `_plugins/typst.rb`

1. **Gate.** A `pre_render` hook for `blog`, `pages` and `store`, like `katex.rb`,
   that only runs when `typst: true` is set.
2. **Numbering.** `Equations.process` first resolves labels and references.
   - Its token regex currently comes from `Katex::TOKEN_REGEX`. Pass the tokenizer in
     (KaTeX or Typst) instead.
   - Use the numbering rule for Typst described above.
   - Numbers and the anchor are added as HTML around the `<math>` element, not as
     `\tag`/`\htmlId`.
   - References inside math become a marker such as `#ref-marker("eq-energy", 1)`,
     rendered as `(1)`. After compiling, the build turns it into a link: `href` on
     the MathML element (MathML Core has no `href`, so wrap it in `<a>`, or nest an
     `<a>` inside `<mtext>`), whichever renders in all three browsers (see Step 0).
3. **Tokenize.** Find code spans, `\$`, display `$ … $` and inline `$…$`, with
   Typst's whitespace rule for display math.
4. **One `.typ` file per post**, generated in `.jekyll-cache/typst/`:

   ```typ
   <site-wide preamble>
   <preamble.typ>
   #html.elem("span", attrs: (id: "m-0"))[$…$]
   #html.elem("div",  attrs: (id: "m-1"))[$ … $]
   …
   ```

   The markers are build-only and never reach readers.
5. **Compile once per post.** Run `typst compile --features html <file> <out>.html`
   with `Open3`, not once per equation: that's the process-startup cost `katex.rb`
   avoided with mini_racer.
   - `--root` is the post folder.
   - Pin the Typst version, and fail the build on a different version (`typst --version`).
6. **Post-process and splice.** Parse the output (Nokogiri, which already comes with
   Jekyll), then:
   - for each marker, take its inner HTML
   - turn the `explain` markers into classes and the reference markers into links
   - put each fragment back into the Markdown as
     `<span class="typst-math" data-typst="…">…</span>` or the `div` variant

   Each fragment stays on one line, with newlines in attributes as `&#10;`, like
   `Katex.with_source`. Wrap with `markdown="0"`, or check that kramdown leaves
   `*`/`_` inside MathML text alone.
7. **Cache** by the SHA-256 of Typst version, site-wide preamble, `preamble.typ` and
   all equations, so `jekyll serve` only recompiles posts whose math changed.
8. **Errors.**
   - Typst's diagnostics refer to lines of the generated file. Map them back to the
     equation, and from there to the line in `index.md`.
   - Report them like `Equations.report` does, then fail the build.
9. **Page data.** Set `page.data['typst_preamble']`, `['typst_helpers']` and
   `['typst_uses_explain']` for the layout.

## Front end

- **`_layouts/page.html`**
  - when `page.typst`: link the math font CSS (and `explain.css` if needed), emit the
    preamble scripts, and keep loading `math-selection` and `ref-preview`
  - otherwise: the KaTeX branch as now
- **Math font.** MathML needs an OpenType font with a MATH table, and KaTeX's fonts
  have none.
  - Self-host New Computer Modern Math (`NewCMMath-Book`, woff2) in
    `assets/fonts/`, with `math { font-family: "NewCMMath", math; }`. That's
    Typst's own default font and close to KaTeX's look.
  - It's a few hundred KB. Subset it later if that matters.
- **`_sass/_equations.scss`.** The same rules for the new classes:
  - display math scrolls horizontally
  - the flex layout for equation numbers
  - the selection colours

  KaTeX-only hacks (`.vlist` pointer events) are not needed.
- **`math-selection.ts`**
  - selectors: `.katex` → also `.typst-math`, `[data-tex]` → also `[data-typst]`
  - copy delimiters by type: `$$…$$` for TeX, `$ … $` for Typst
  - `measureDisplayMath` measures the `<math>` element instead of `.base`
  - add the single-equation case with the complete document
  - Native selection may already look fine in MathML: KaTeX's inline-blocks caused
    the patchwork. Keep the whole-equation highlight anyway, for the same look and
    for whole-equation copying.
- **`ref-preview.ts`.** The three KaTeX selectors (lines 31, 155 and 198) also need
  to match the Typst classes.

## Tooling and CI

- **Typst ≥ 0.15.1** is a new build tool next to Ruby and Node. Per SPECS.md, the
  owner installs it locally. The plugin checks for it and reports if it's missing,
  instead of installing anything.
- **`.github/workflows/jekyll.yml` and `ci.yml`**
  - install Typst pinned to the same version, e.g. with
    `typst-community/setup-typst`
  - cache `~/.cache/typst/packages`, so physica & co. aren't downloaded on every
    build
- **Network.** The first build needs network access for Universe packages.
  Alternatively, keep packages in the repo and pass `--package-path`.
- **Specs**
  - add `spec/typst_spec.rb`, covering:
    - the tokenizer (the inline/display whitespace rule, `\$`, code spans)
    - splicing fragments back in
    - the `explain` and reference markers
    - the preamble never ending up in `data-typst`
    - relative imports in `preamble.typ` being rejected
    - Typst errors mapped to the right equation
  - extend `equations_spec.rb` for the Typst tokenizer and the "numbered only if
    referenced" rule
- **SPECS.md** gets a "Math" section: `typst: true`, `preamble.typ`, the syntax,
  numbering, `explain`, and copying.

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

Until then, if posts are worth having as PDFs too, `preamble.typ` plus the Markdown
can still be converted to Typst with a script, without changing the authoring format.

## Step 0: prototype before building (about an hour)

Install Typst 0.15.1, then compile a test file with `--features html` that contains:

- the equation from `exponential-taylor`
- a physica equation (`dv`, `pdv`, `bra-ket`)
- an aligned multi-line equation with `&` and `\`, including `explain` with the
  invisible markers: do they show up in the MathML?
- a fraction inside inline math
- colour (`text(fill: …)`), `cancel`, `overline` (reported missing in MathML:
  typst/typst#8509)
- a reference marker inside math: what MathML comes out, and which way of making it
  a link works in Chrome, Firefox and Safari?
- whether `html.elem` or attributes are possible inside math, which would make the
  markers unnecessary

Look at the produced HTML, then at how it renders with New Computer Modern Math in
Chrome, Firefox and Safari, next to an older KaTeX post (`fluid-liouville`, which
uses `\explain`). Also paste a copied document into typst.app/play, to check:

- the playground version of `explain`
- physica from the preamble

This settles the open points:

- references inside math
- the explain markers and background
- which features need the SVG fallback
- whether MathML looks close enough to KaTeX

## Order of work

1. Step 0 (prototype), and decide on MathML vs. per-equation SVG fallback.
2. `typst.rb` with the tokenizer, generating, compiling, splicing and caching, plus
   specs.
3. `equations.rb` with a tokenizer that can be swapped, the "numbered only if
   referenced" rule, numbers as HTML, references in math, plus specs.
4. Layout, font, SCSS.
5. `math-selection.ts` and `ref-preview.ts`, including the preamble scripts and the
   complete document for single equations.
6. `explain`: site-wide helper (both targets), markers → class, CSS background.
7. CI, SPECS.md.
8. Switch `exponential-taylor` to `typst: true` as the first real post.
