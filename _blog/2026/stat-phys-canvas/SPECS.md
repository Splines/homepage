# Statistical Physics Canvas

Notes for agents working on this post. Repo-wide conventions are in `/SPECS.md`.

## Goal

An exam-prep tool for the owner's statistical physics lecture: a full-viewport, pannable and zoomable canvas with the lecture's plots, grouped by topic. Every curve and every limit ($T \to 0$, $T \to \infty$, ...) is a hotspot. Clicking one opens a side panel next to the plot that **asks questions step by step** ("State the Dulong–Petit law", then "Where does it come from?"). The reader thinks first, can reveal hints one at a time and then the answer. At the end, they rate how well they knew it. The ratings mark what to revisit.

- Answers give the **gist and the decisive step**, not every line of algebra, and point to the script section by number and name (e.g. "§2.8 Einstein model").
- Questions need no input from the reader, they are just shown.
- The canvas should also reveal **links between topics** (the "Connections" at the end of a card, the dashed frames of planned topics).
- Source of the physics: the lecture script, `/home/domin/dev/uni/stat-phys/knowledge-base/StatPhys.mmd/StatPhys.mmd` (Mathpix Markdown, ~6300 lines; `grep -n 'section\*' StatPhys.mmd` gives the outline). Section numbers in cards refer to it.
- Status: draft (`draft: true`, hidden permalink). Prototype with the Einstein solid only.

## Architecture

Words live in `index.md`, geometry in TypeScript. KaTeX renders server-side as for every post, so cards can use `$...$`, `$$...$$` and the front matter macros.

The UI is rendered with Lit templates (`lit` in `dependencies`; Vite bundles the ~4 KB runtime). There are no custom elements and no shadow DOM, only `html`/`svg` templates and `render()` into plain elements, so the post's global CSS applies. State is plain data: `main.ts` holds the hovered card, the panel the open card and its quiz progress, and anything that changes rerenders from it. Lit then patches only what changed.

| File | Role |
|---|---|
| `index.md` | Intro (`.spc-intro`, with a `.spc-progress` placeholder), axis labels (`.spc-axis-labels[data-plot]` with a `.spc-x-label` and a `.spc-y-label` paragraph), notes (`[data-note]`) and cards (`[data-card]`). Uses `layout: canvas`. |
| `/_layouts/canvas.html` | Minimal layout: viewport, world, back button, toolbar; puts the content into hidden `#canvas-source`. Reusable for other canvas pages. |
| `content.ts` | The only reader of `#canvas-source`. Copies content (pill labels, axis labels, card titles), or moves it if it appears once (intro, notes), so that ids stay unique. |
| `topics.ts` | Data: groups, their plots (curves, axes, hotspots), notes (with the card their button opens), and planned (dashed) groups. All coordinates are world px. |
| `world.ts` | Template of everything on the canvas except the panel: intro (with progress), groups, plots, notes, planned groups. Also finds rendered elements (`anchorOf(card)` via `data-cards`, groups, intro). |
| `plot.ts` | A plot card: geometry computed once with D3 scales/shapes, drawn as a Lit SVG template in the style of the Einstein solid post. Hotspots are a band (limits) or wide invisible stroke (curves), plus a pill, all marked with `data-hotspot`. Pills and axis labels are HTML on an overlay over the SVG, placed in percent of the viewBox, so their math is real KaTeX. |
| `progress.ts` | "Your progress" in the intro: rating counts and links to cards worth another look. |
| `quiz.ts` | Splits a card by `#### Question / Hint / Answer / Links` into steps and renders them step by step, then the rating. Each opening starts a fresh quiz. |
| `panel.ts` | The side panel around a quiz: in world space right of or below its anchor, or docked to the screen as a sheet on phones (see Decisions); frames the camera on it. |
| `toolbar.ts` | Zoom buttons, Overview, Intro. |
| `ratings.ts` | Ratings ("knew", "partly", "not-yet") in `localStorage` under `stat-phys-canvas:ratings`. |
| `canvas/camera.ts` | Pan/zoom state, one CSS transform on `#canvas-world`, fits and flights via `d3.interpolateZoom`. Knows nothing about statistical physics, like everything in `canvas/`. |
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

In-canvas links: `#spc:group/<id>` flies to a group, `#spc:card/<card-id>` opens a card, `#spc:intro` returns to the intro.

**Adding a topic:** add a `GroupSpec` to `GROUPS` in `topics.ts` (remove its entry from `PLANNED`, which are laid out in a grid right of the Einstein group), and in `index.md` the axis labels of each plot and one card per hotspot. A missing card or note logs a console warning.

## Decisions

- World-space HTML (not `<canvas>`), so KaTeX and text stay crisp and selectable. Drag selects text inside a panel; Space+drag pans there too.
- The panel moves with the canvas instead of being docked to the screen, so it stays visually attached to its plot. Opening it flies the camera to frame plot + panel; other content fades.
- Small screens: the panel goes right of the plot if both fit at ≥ 75% zoom (desktop, tablets in landscape), else below it if that fits (tablets in portrait). Otherwise (phones) it is docked to the screen as a sheet that scrolls on its own, at the bottom in portrait and on the right in landscape, and the camera frames the plot in the rest. The layout is chosen again when the viewport width changes (rotation), not on height-only changes (address bar).
- Narrow screens get a narrower intro (`.is-compact`), fitted to the width at about 100% and aligned to its top. Touch screens (`hover: none` and `pointer: coarse`) see `.spc-controls-touch` instead of `.spc-controls-mouse` in the intro, bigger hit areas for pills and curves, and no hover styles.
- Each opening starts the quiz fresh (cards are cloned); only ratings persist.
- Math is always rendered by KaTeX at build time, never imitated in SVG text: anything with math that the scripts show (pill labels, axis labels, cards) comes from index.md. Unlike the Einstein solid post, whose axis labels are still SVG tspans in KaTeX fonts.
- Legends must not give away answers (e.g. "classical", not "E = N k_B T").
- The viewport's `scroll` is turned into camera pans, since focusing elements scrolls even `overflow: hidden` containers.
- D3 (`d3` in `dependencies`, tree-shaken by Vite) is used for scales, paths and `interpolateZoom`. Pan/zoom input is custom, as `d3-zoom` doesn't fit the Photoshop-style controls.

## Still to add (from the script)

- §2.7, §3.3 Two-state system: Schottky hump; link to the Einstein solid via the sign in the denominator of $C$.
- §3.6 Debye model: $C \propto T^3$, density of states $\propto \omega^2$, comparison with Einstein.
- §3.5 Molecular gases: freezing out of rotations and vibrations, ortho/para hydrogen.
- §3.7, §5.3 Black-body radiation: Planck spectrum, Stefan–Boltzmann, Wien.
- §5.4 Ideal Fermi fluid: Fermi–Dirac occupation, $C \propto T$, Fermi pressure.
- §5.5 Ideal Bose fluid: BEC, condensate fraction.
- §2.6, §3.3, §4.4 Ideal gas; §5.6 classical limit of quantum fluids.
- §6 Ising model: 1D (no transition), mean field magnetization and susceptibility, 2D Onsager.
- §7 Classical fluids: van der Waals isotherms, Maxwell construction.
- Possibly: §1 probability (binomial → Gauss → Poisson), §8 thermodynamic potentials, §9 stochastic thermodynamics.

## Ideas not yet done

- Connection lines drawn between related plots across groups.
- A minimap; deep links (`#card/...` in the URL) to reopen a card after reload.
- Touch: swipe down to close a bottom sheet; double tap to zoom.
