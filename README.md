# The Splines/Splience homepage

In a new workflow that combines Vite & Jekyll, all you have to do to locally get the homepage running is executing:

```sh
bin/dev
```

This starts the Vite dev server and `jekyll serve` together (plain Bash, no `foreman`/`overmind` needed). Stop both with Ctrl-C.

The "manual" old setup (without Vite) works as follows:

Build locally

```bash
bundle exec jekyll serve --livereload --incremental
```

or short:

```bash
jekyll s -Il
```

The site is then reachable at both [`localhost:4000`](http://localhost:4000) and `127.0.0.1:4000`
(on-site assets use `relative_url`, so no host-mismatch / CORS issues).

## Tests

```sh
bundle exec rspec    # the Jekyll plugins
npm run test:e2e     # Playwright end-to-end tests, on a production build of the site
```

The Playwright tests need a browser, once: `npx playwright install --only-shell chromium`.

## How to publish drafts for others to review

Add this to the frontmatter of the post:

```yml
---
draft: true
permalink: /blog/drafts/<your-random-hash>
---
```

## How to add a new language for code blocks

Code blocks are rendered server-side with [prismjs](https://prismjs.com/download), bundled as `vendor/prism.js`. To add a language, add its id (as on the Prism download page) to `LANGUAGES` in `bin/update-prism`, then run:

```sh
bin/update-prism
```
