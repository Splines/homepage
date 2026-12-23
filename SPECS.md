# Project conventions

Notes for agents working on this repository.

## Environment

- Do **not** modify the Ruby or Node.js environment: no `rbenv`/`nvm` installs or version switches, no global gems or npm packages, no `bundle install`/`npm install` to "fix" a mismatch, no edits to shell profiles. The owner manages these manually.
- If something is missing or out of date (e.g. the Ruby version from `.ruby-version` is not installed, or a dependency is outdated), report it and stop instead of working around it.

## Blog posts

- Every post lives in its own folder `_blog/<year>/<slug>/index.md`, with all of its assets (images, videos, CSS, scripts) right next to it. See `_plugins/blog_bundles.rb`.
- Code that is scoped to a single post belongs into that post's folder, **not** into `assets/vite/`. `assets/vite/` is only for project-wide code (layouts, comments, store, ...).
- Drafts: set `draft: true` and a hidden `permalink` (`/blog/drafts/<random-hex>`), and leave `date:` out until publishing. The post header then says "draft, not yet published" instead of a date. Drafts get no comments section and are left out of the post lists. The one exception is the landing page under `jekyll serve` (e.g. `bin/dev`), which lists drafts with a dashed border so you can preview their excerpt. A `jekyll build` never lists them, and a production build fails if a draft link shows up on the landing page. Published posts must have a `date:`, or the build fails (`BlogDateGuard` in `_plugins/blog_bundles.rb`).
- Draft URLs must start with `/blog/drafts/`. Cloudflare Pages keeps serving removed pages from its cache for up to a week, so `_plugins/draft_redirects.rb` generates a `_redirects` file that sends everything below that path to the 404 page, except for the drafts in the current build. This way, a draft goes offline with the deploy that publishes or deletes it.
- Post-specific stylesheets: put a `.css` file next to `index.md` and reference it with `custom_css: /blog/<year>/<slug>/<file>.css` in the front matter.
- Post-specific TypeScript: put a `main.ts` entrypoint (plus any modules it imports) next to `index.md` and add `vite_entrypoint: main.ts` to the front matter. Vite picks up every `_blog/**/main.ts` via `additionalEntrypoints` in `config/vite.json`, `_layouts/page.html` emits the script tag, and `_config.yml` keeps the `.ts` sources out of the built site.
- Link previews: add `preview_image: <file>` (a file next to `index.md`, ideally 1200×630) to the front matter to have social media and messengers show that image when a link to the post is shared (Open Graph `og:image` and a large Twitter/X card). Describe it for screen readers with `preview_image_alt:`. Posts without `preview_image` get no image tags. If a script renders the image, keep it next to the post as well; `_config.yml` keeps `_blog/**/*.py` out of the built site (example: `fluid-liouville/preview.py`). Add a `description:` (100–160 characters) for the search engine `<meta name="description">` and `og:description`/`twitter:description`; without one, the layout falls back to the `excerpt` (then `site.description`), truncated to 160 characters. `_layouts/page.html` also emits `og:url`, `og:site_name`, `og:locale`, `og:type` (`article`) and, for published posts, `<link rel="canonical">` plus `article:published_time`/`article:modified_time` (both from `date:`). Drafts get `<meta name="robots" content="noindex">` and no canonical link instead, since they would conflict.
- Featured posts: add `featured: true` (together with a `preview_image`) to the front matter to show the post on the landing page as a large card with its preview image and its `description` (falling back to the `excerpt`), above the regular post list. The post is then left out of that list, so it doesn't show up twice. Remove the flag again once the post shouldn't be highlighted anymore.
- Canvas posts: `layout: canvas` (`_layouts/canvas.html`) replaces the text column with a full-viewport, pannable and zoomable canvas. The post's script moves the content from the hidden `#canvas-source` onto it. See `_blog/2026/stat-phys-canvas/SPECS.md`.
- Footnotes: kramdown's footnotes at the end of a page are collapsed into a closed `<details>` ("Footnotes (n)") by `_plugins/footnotes.rb`, since readers see them in hover/tap previews (`ref-preview.ts`). `assets/vite/entrypoints/footnotes.ts` opens the section whenever a link, the history or the URL points into it, and before printing.
- Translated quotes: start each language version of a blockquote with `[!<code>]` (`> [!de] ...`, `>`, `> [!en] ...`). A version runs until the next marker, so it may span paragraphs or a figure; the first one is the original. `_plugins/translated_quotes.rb` shows one version at a time with language buttons (CSS in `_sass/_quote.scss`), and `assets/vite/entrypoints/translated-quotes.ts` switches all quotes of a page together. Known codes are in `LANGUAGES` (so far `de`, `en`, `fr`).
- AI usage note: add `ai_usage:` (Markdown, e.g. as a `|` block) to the front matter to show a closed `<details>` "Usage of AI in this post" right below the footnotes (see `_layouts/page.html`). It lives in the front matter since kramdown always puts the footnotes last in the content (example: `fluid-liouville`).
- Table of contents: add `table_of_contents: true` to the front matter (off by default) to show a sticky list of the post's `##` headings to the right of the text on wide screens (see `_plugins/table_of_contents.rb`). If the post has figures that break out of the text column, override `--toc-gap` on `.toc-rail` in the post's CSS and hide the rail below a matching breakpoint (example: `fluid-liouville.css`).

## Checks

```sh
npx eslint --config ./.config/eslint.mjs --max-warnings 0 .
npm run typecheck
bundle exec rspec
npm run test:e2e
```

The last one are Playwright end-to-end tests in `tests/`, configured in `.config/playwright.config.mts`. They build the site for production into `tmp/e2e-site` and serve it on port 4173, independent of a running `bin/dev`. Find things by role and accessible name, not by CSS class.
