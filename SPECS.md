# Project conventions

Notes for agents working on this repository.

## Environment

- Do **not** modify the Ruby or Node.js environment: no `rbenv`/`nvm` installs or version switches, no global gems or npm packages, no `bundle install`/`npm install` to "fix" a mismatch, no edits to shell profiles. The owner manages these manually.
- If something is missing or out of date (e.g. the Ruby version from `.ruby-version` is not installed, or a dependency is outdated), report it and stop instead of working around it.

## Blog posts

- Every post lives in its own folder `_blog/<year>/<slug>/index.md`, with all of its assets (images, videos, CSS, scripts) right next to it. See `_plugins/blog_bundles.rb`.
- Code that is scoped to a single post belongs into that post's folder, **not** into `assets/vite/`. `assets/vite/` is only for project-wide code (layouts, comments, store, ...).
- Drafts: set `draft: true` and a hidden `permalink` (e.g. `/blog/drafts/<random-hex>`), and leave `date:` out until publishing. The post header then says "draft, not yet published" instead of a date. Drafts get no comments section and are left out of the post lists. The one exception is the landing page under `jekyll serve` (e.g. `bin/dev`), which lists drafts with a dashed border so you can preview their excerpt. A `jekyll build` never lists them, and a production build fails if a draft link shows up on the landing page. Published posts must have a `date:`, or the build fails (`BlogDateGuard` in `_plugins/blog_bundles.rb`).
- Post-specific stylesheets: put a `.css` file next to `index.md` and reference it with `custom_css: /blog/<year>/<slug>/<file>.css` in the front matter.
- Post-specific TypeScript: put a `main.ts` entrypoint (plus any modules it imports) next to `index.md` and add `vite_entrypoint: main.ts` to the front matter. Vite picks up every `_blog/**/main.ts` via `additionalEntrypoints` in `config/vite.json`, `_layouts/page.html` emits the script tag, and `_config.yml` keeps the `.ts` sources out of the built site.
- Link previews: add `preview_image: <file>` (a file next to `index.md`, ideally 1200×630) to the front matter to have social media and messengers show that image when a link to the post is shared (Open Graph `og:image` and a large Twitter/X card). Describe it for screen readers with `preview_image_alt:`. Posts without `preview_image` get no image tags. If a script renders the image, keep it next to the post as well; `_config.yml` keeps `_blog/**/*.py` out of the built site (example: `fluid-liouville/preview.py`). Add a `description:` (100–160 characters) for the search engine `<meta name="description">` and `og:description`/`twitter:description`; without one, the layout falls back to the `excerpt` (then `site.description`), truncated to 160 characters. `_layouts/page.html` also emits `og:url`, `og:site_name`, `og:locale`, `og:type` (`article`) and, for published posts, `<link rel="canonical">` plus `article:published_time`/`article:modified_time` (both from `date:`). Drafts get `<meta name="robots" content="noindex">` and no canonical link instead, since they would conflict.
- Featured posts: add `featured: true` (together with a `preview_image`) to the front matter to show the post on the landing page as a large card with its preview image and its `description` (falling back to the `excerpt`), above the regular post list. The post is then left out of that list, so it doesn't show up twice. Remove the flag again once the post shouldn't be highlighted anymore.
- Footnotes: kramdown's footnotes at the end of a page are collapsed into a closed `<details>` ("Footnotes (n)") by `_plugins/footnotes.rb`, since readers see them in hover/tap previews (`ref-preview.ts`). `assets/vite/entrypoints/footnotes.ts` opens the section whenever a link, the history or the URL points into it, and before printing.
- AI usage note: add `ai_usage:` (Markdown, e.g. as a `|` block) to the front matter to show a closed `<details>` "Usage of AI in this post" right below the footnotes (see `_layouts/page.html`). It lives in the front matter since kramdown always puts the footnotes last in the content (example: `fluid-liouville`).
- Table of contents: add `table_of_contents: true` to the front matter (off by default) to show a sticky list of the post's `##` headings to the right of the text on wide screens (see `_plugins/table_of_contents.rb`). If the post has figures that break out of the text column, override `--toc-gap` on `.toc-rail` in the post's CSS and hide the rail below a matching breakpoint (example: `fluid-liouville.css`).

## Math

- Older posts use KaTeX (`katex: enabled: true`, `_plugins/katex.rb`). New posts use Typst (`typst: true`, `_plugins/typst.rb`). A post uses one of them, never both (the build fails otherwise). KaTeX posts are not converted.
- Typst runs only at build time (the version in `.config/typst.env`: on the `PATH`, via the `TYPST` environment variable, or installed into `tmp/typst/` by `bin/dev`/`bin/typst-install`; the build fails on another version). Its HTML export (still experimental, `--features html`) turns math into MathML, so the built site needs no JavaScript for math. Nothing is converted to LaTeX. The first build needs network access for Typst Universe packages.
- Syntax as in Typst: `$x$` inline, `$ x $` (whitespace right inside both dollars) display, `\$` a literal dollar sign. A `$` inside a Typst string in math (`"costs $5"`) ends the math, so write `\$` there too. Code spans and fences are left alone.
- Labels and numbers: a display equation with a label `$ … $ <eq:name>` gets a number only once it is referenced with `@eq:name` (in prose or in math, also before it). Unreferenced labels still get an `id` and a build warning, as do unknown and duplicate labels. KaTeX posts keep numbering every labeled equation (`Equations.process` takes the syntax that decides this).
- Imports and definitions for a post's math go in a `preamble.typ` next to `index.md`. It must not use other files (only packages like `@preview/physica:0.9.8`), as readers get it along when they copy an equation; the build fails on relative imports and on `</script`. Site-wide helpers like `explain` live in `_includes/typst/`, one per file; helpers that look different on the page than in typst.app branch on `target()`.
- `explain` (`_includes/typst/explain.typ`): in aligned math, a row `&explain("reason:" a = b)` between two rows shows an arrow below their `=` with the explanation next to it, in brown. On the page, CSS draws the arrow as a background (`_sass/_explain.scss`, since pseudo-elements on MathML are unreliable); in typst.app, Typst draws it. The layout loads `explain.css` only for posts that use it.
- Selecting and copying (`math-selection.ts`, for KaTeX and Typst): selected equations are highlighted and copied as a whole, as their source (`$…$`, or `$ … $` for display math), without equation numbers. Copying exactly one Typst equation gives a document that compiles on its own in typst.app/play: the post's `preamble.typ`, the site-wide helpers the equation uses, and the equation. Hovering or tapping an equation reference shows a preview of the equation (`ref-preview.ts`).
- What doesn't survive the export to MathML:
  - Dropped with a warning: `cancel`, `overline` (typst/typst#8509), `hide`.
  - Dropped silently: `text(fill: …)`, `text(size: …)`. Use a helper with a class and CSS instead, as `explain` does.
  - Breaks the equation: `strike` becomes an HTML `<s>` inside `<math>`, so the browser stops reading MathML there. physica's `hbar` is a struck-through h, so a preamble that imports physica should add `#let hbar = sym.planck` (ℏ).
- `Typst::MathML` adjusts Typst's MathML for how Chromium lays it out (worth reporting to Typst at some point):
  - Brackets and bars around content of normal height get `stretchy="false"`: MathML Core makes a stretchy operator as wide as its widest variant, which put gaps around the x in `f(x)`.
  - Primes: `x'` becomes `x<mo>′</mo>` instead of a superscript, which browsers would raise twice.
  - Accents over a single token use the spacing forms (`¯ ˆ ˜ …`) instead of Typst's combining ones, which Chromium puts left of the letter. Wide accents keep the combining ones, as only those stretch (a wide macron stays too short either way).
  - Italic correction: an `<mspace>` after each italic letter (except bases of scripts and accents), as Typst and TeX add it and browsers don't; otherwise the E in ⟨E⟩ touches the bracket. The values are in `_plugins/typst_italic_corrections.json`; regenerate them with `bin/typst-italic-corrections` when the font changes.
- Typst emits a stylesheet for its MathML, which the site ships as `assets/typst/mathml.css`. The build warns (and a spec fails) if it differs, e.g. after a Typst update.
- The math font is New Computer Modern Math (Typst's default), subset to `assets/fonts/NewCMMath-Book.woff2` from the OTF on CTAN with `uv run --no-project --with fonttools --with brotli pyftsubset NewCMMath-Book.otf --layout-features='*' --flavor=woff2 --output-file=NewCMMath-Book.woff2 --unicodes="U+0020-007E,U+00A0-00FF,U+0131,U+0237,U+02C6-02DD,U+0300-036F,U+0391-03C9,U+03D0-03F6,U+2000-206F,U+20D0-20FF,U+2100-214F,U+2190-21FF,U+2200-22FF,U+2300-23FF,U+25A0-25FF,U+27C0-27EF,U+27F0-27FF,U+2900-297F,U+2980-29FF,U+2A00-2AFF,U+1D400-1D7FF"`. Math is at 1.13em inline (like KaTeX) and 1.25em in display.
- Posts stay Markdown, not `index.typ`: Liquid tags, footnotes, the table of contents, anchors, Prism, excerpts and the feed all expect kramdown's HTML, and HTML export is still experimental. Worth revisiting once it isn't.
- Still open: checking Typst math in Firefox and Safari (only Chromium so far), and comparing its look next to a KaTeX post such as `fluid-liouville`.

## Checks

```sh
npx eslint --config ./.config/eslint.mjs --max-warnings 0 .
npx tsc --noEmit
bundle exec rspec
```
