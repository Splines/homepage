# Statistical Physics Canvas

Notes for agents working on this post. Repo-wide conventions are in `/SPECS.md`.

## Goal

An exam-prep tool for the owner's statistical physics lecture: a full-viewport, pannable and zoomable canvas with the lecture's plots, grouped by topic. Every curve and every limit ($T \to 0$, $T \to \infty$, ...) is a hotspot. Clicking one opens a side panel next to the plot that **asks questions step by step** ("State the Dulong–Petit law", then "Where does it come from?"). The reader thinks first, can reveal hints one at a time and then the answer. At the end, they rate how well they knew it. The ratings mark what to revisit.

- Answers give the **gist and the decisive step**, not every line of algebra, and point to the script section by number and name (e.g. "§2.8 Einstein model").
- Questions need no input from the reader, they are just shown.
- The canvas should also reveal **links between topics** (the "Connections" at the end of a card, the dashed frames of planned topics).
- Source of the physics: the lecture script, `/home/splines/dev/uni/stat-phys/knowledge-base/Script_Statistical_Physics-2026-12-17.mmd/Script_Statistical_Physics-2026-12-17.mmd` (Mathpix Markdown, ~4900 lines; `grep -n 'section\*'` gives the outline). Section numbers in cards refer to it.
- What the course stressed: the owner's notes and exercise sheets in `/home/splines/dev/uni/stat-phys/stat.typ`. The exercise sheets themselves are in `sheet1/` to `sheet10/` next to it. A card's script line names the sheets that worked on its topic ("Sheet 7, Exercise 1.2"), and questions taken from a sheet start with "Sheet n:". Conventions follow the notes where the script differs (e.g. $\theta_r = \hbar^2 / (2 I k_B)$).
- Scope: everything the lecture has covered, §1 to §5.6. The Ising model (§6) comes next and is still a planned group.
- Every exercise of sheets 1 to 10 is covered, down to its sub-tasks. When a new sheet comes out, add its exercises too: as a question on the card of its topic if there is one, else as a new card.
- Status: draft (`draft: true`, hidden permalink). 13 groups, 104 cards.

## Architecture

Words live in `index.md`, geometry in TypeScript. KaTeX renders server-side as for every post, so cards can use `$...$`, `$$...$$` and the front matter macros.

The UI is rendered with Lit templates (`lit` in `dependencies`; Vite bundles the ~4 KB runtime). There are no custom elements and no shadow DOM, only `html`/`svg` templates and `render()` into plain elements, so the post's global CSS applies. State is plain data: `main.ts` holds the hovered card, the panel the open card and its quiz progress, and anything that changes rerenders from it. Lit then patches only what changed.

| File | Role |
|---|---|
| `index.md` | Intro (`.spc-intro`, with a `.spc-progress` placeholder), axis labels (`.spc-axis-labels[data-plot]` with a `.spc-x-label` and a `.spc-y-label` paragraph), notes (`[data-note]`) and cards (`[data-card]`). Uses `layout: canvas`. |
| `/_layouts/canvas.html` | Minimal layout: viewport, world, back button, toolbar; puts the content into hidden `#canvas-source`. Reusable for other canvas pages. |
| `content.ts` | The only reader of `#canvas-source`. Copies content (pill labels, axis labels, card titles), or moves it if it appears once (intro, notes), so that ids stay unique. |
| `types.ts` | The vocabulary: `PlotSpec`, `Curve`, `Hotspot`, `NoteStack`, `GroupContent`, `Cluster`, ... Types only. All coordinates are world px. |
| `topics.ts` | The layout: `MAIN` is a list of columns, each a stack of clusters (a heading with its groups and planned, dashed groups), in the order of the course: foundations, the three ensembles, quantum fluids. `SIDE` is one more column, set apart, for applications the course touched on only briefly (polymers, zipper and paramagnet, molecular gases, black-body radiation). A group is exactly as tall as its contents. |
| `groups/*.ts` | The groups' content, one file per part of the lecture (`probability`, `microcanonical`, `canonical`, `quantum`): plots (curves, axes, hotspots) and notes, without position on the canvas. The button of a note opens the card with the same id. |
| `groups/slots.ts` | The four slots of a group (two plots or note stacks per row), and `fittedHeight`, the height of a group from its plots and notes. It assumes the rendered sizes of a plot card and of a one-line note. Notes stack in CSS, so a longer question never overlaps the next note, but it eats into the bottom padding of the group: keep it to one line where possible. |
| `physics.ts` | The numerics behind the curves: Debye, Einstein, rotor and hydrogen heat capacities, zipper, Langevin function, Planck, Fermi–Dirac and Bose–Einstein integrals, a seeded random walk. In units where the plots need no constants. |
| `world.ts` | Template of everything on the canvas except the panel: intro (with progress), cluster headings (subtitles from `[data-heading]` in index.md), groups, plots, notes, planned groups. Also finds rendered elements (`anchorOf(card)` via `data-cards`, groups, intro). |
| `plot-geometry.ts` | Turns a `PlotSpec` into paths and positions with D3 scales/shapes (linear or log on either axis, `xMin`/`yMin`). No DOM, no words. A curve is a function `f`, `spikes` (arrows, delta peaks) or `stems` (discrete distributions). |
| `plot.ts` | A plot card: draws the geometry (computed once) as a Lit SVG template in the style of the Einstein solid post. Curves and their click areas are clipped to the axes. The `style` of a curve is one of `main`, `alt`, `dashed`, `classical`, `guide` (`plot.css`), and an empty `legend` hides it from the legend. Hotspots are a band (limits) or wide invisible stroke (curves), plus a pill, all marked with `data-hotspot`. Pills and axis labels are HTML on an overlay over the SVG, placed in percent of the viewBox, so their math is real KaTeX. |
| `progress.ts` | "Your progress" in the intro: rating counts and links to cards worth another look. |
| `quiz.ts` | Splits a card by `#### Question / Hint / Answer / Links` into steps and renders them step by step, then the rating. Each opening starts a fresh quiz. |
| `panel.ts` | The side panel around a quiz: in world space right of or below its anchor, or docked to the screen as a sheet on phones (see Decisions); frames the camera on it. |
| `toolbar.ts` | Zoom buttons, Overview, Intro. |
| `ratings.ts` | Ratings ("knew", "partly", "not-yet") in `localStorage` under `stat-phys-canvas:ratings`, kept in sync between tabs. |
| `canvas/camera.ts` | Pan/zoom state, one CSS transform on `#canvas-world` plus its zoom as `--canvas-zoom` (for effects that keep their screen size), fits and flights via `d3.interpolateZoom`. Knows nothing about statistical physics, like everything in `canvas/`. |
| `canvas/input.ts` | Drag/Space-drag pan, Ctrl+Space scrubby zoom, Ctrl/Alt+wheel and pinch zoom, Ctrl +/−/0, F (= Ctrl+0), Esc. One finger pans everywhere, also over a panel. Swallows the click after a drag. |
| `main.ts` | State and wiring: renders world and toolbar, opens cards, navigation (overview, intro, in-canvas links), closing the panel on a background click. |

Styles: `stat-phys-canvas.css` (the post's `custom_css`) only `@import`s one file per part, named like its script: `canvas/canvas.css` (viewport, world, cursors; generic like `canvas/*.ts`), `base.css` (theme variables, world typography, buttons, rating colors, shared `.spc-caps`, `.spc-primary` and `.spc-dot`), `chrome.css` (back button, toolbar), `world.css`, `plot.css`, `panel.css` (panel and quiz). Colors go into the variables in `base.css` once they are used twice. Write only what is needed: the site already resets `margin`/`padding` on everything (`_sass/_main.scss`) and styles `h1`–`h4`, `p`, `a` (`_sass/_typography.scss`), which some rules here override on purpose.

No file in this folder may be called `main.ts` except the entrypoint: Vite treats every `_blog/**/main.ts` as one.

Card format (in `index.md`, inside `<div class="spc-card" data-card="<group>/<id>" markdown="1">`):

```md
$T \gg \theta$
{: .spc-pill-label}

### Title, may contain $math$
Script: §x.y Name · §x.z Name
{: .spc-script}

#### Question
...
#### Hint        (zero or more, revealed one by one)
...
#### Answer
...
#### Question    (next step, shown after the previous answer)
...
#### Links       (optional, once at the end)
- [Debye model](#spc:group/debye)
```

The `.spc-pill-label` paragraph is the text of the hotspot's pill on the plot (cards opened from a note need none). It is left out of the panel.

In a `$$` block, no line may start with `- `, `+ ` or `* `: kramdown reads it as a list item, and the page shows raw TeX without any KaTeX error. Break the line after the operator, or use `aligned` with `& -`.

In-canvas links: `#spc:group/<id>` flies to a group, `#spc:card/<card-id>` opens a card, `#spc:intro` returns to the intro.

**Adding a topic:** write its group in `groups/*.ts`, put it into the `groups` of its cluster in `MAIN` or `SIDE` in `topics.ts` (and remove its `planned` entry, if any), and in `index.md` add the axis labels of each plot, its notes and one card per hotspot. A missing card or note logs a console warning. Pills of one plot must not overlap: check in the browser, and move a pill onto a curve (`kind: "curve"`) where two limits are too close.

## Tests

`tests/stat-phys-canvas.spec.ts` (`npm run test:e2e`) are a few smoke tests: the canvas loads without errors or warnings, every plot draws a curve, a hotspot opens its quiz, panning and zooming work. Keep them few, and do not test single features or cards. They open the draft's permalink: update it there when publishing.

## Decisions

- World-space HTML (not `<canvas>`), so KaTeX and text stay crisp and selectable. Drag selects text inside a panel; Space+drag pans there too.
- The panel moves with the canvas instead of being docked to the screen, so it stays visually attached to its plot. Opening it flies the camera to frame plot + panel; other content fades.
- Small screens: the panel goes right of the plot if both fit at ≥ 75% zoom (desktop, tablets in landscape), else below it if that fits (tablets in portrait). Otherwise (phones) it is docked to the screen as a sheet that scrolls on its own, at the bottom in portrait and on the right in landscape, and the camera frames the plot in the rest. The layout is chosen again when the viewport width changes (rotation), not on height-only changes (address bar).
- Narrow screens get a narrower intro (`.is-compact`), fitted to the width at about 100% and aligned to its top. Touch screens (`hover: none` and `pointer: coarse`) see `.spc-controls-touch` instead of `.spc-controls-mouse` in the intro, bigger hit areas for pills and curves, and no hover styles.
- Each opening starts the quiz fresh (cards are cloned); only ratings persist.
- Math is always rendered by KaTeX at build time, never imitated in SVG text: anything with math that the scripts show (pill labels, axis labels, cards) comes from index.md. Unlike the Einstein solid post, whose axis labels are still SVG tspans in KaTeX fonts.
- Opened by keyboard, the panel takes the focus, keeps it while steps come and go, and gives it back to the pill or button when it closes. The mouse leaves the focus alone.
- Legends must not give away answers (e.g. "classical", not "E = N k_B T").
- The viewport's `scroll` is turned into camera pans, since focusing elements scrolls even `overflow: hidden` containers.
- D3 (`d3` in `dependencies`, tree-shaken by Vite) is used for scales, paths and `interpolateZoom`. Pan/zoom input is custom, as `d3-zoom` doesn't fit the Photoshop-style controls.

## Still to add (from the script)

- §6 Ising model: 1D (no transition), mean field magnetization and susceptibility, 2D Onsager.
- §7 Classical fluids: van der Waals isotherms, Maxwell construction.
- Possibly: §8 thermodynamic potentials, §9 stochastic thermodynamics.

## Ideas not yet done

- Connection lines drawn between related plots across groups.
- A minimap; deep links (`#card/...` in the URL) to reopen a card after reload.
- Touch: swipe down to close a bottom sheet; double tap to zoom.
