/**
 * Statistical physics canvas: an infinite canvas of plots from the stat-phys lecture, with
 * clickable limits and curves that quiz you on them. See SPECS.md in this folder.
 *
 * index.md (rendered by `_layouts/canvas.html`) provides the words: the intro, notes and
 * the cards, all inside the hidden `#canvas-source`. This script builds the world from
 * topics.ts, moves intro and notes into it, and keeps the cards there as templates.
 */

import { Camera, type Rect } from "./camera";
import { setUpInput } from "./input";
import { Panel } from "./panel";
import { type HotspotView, renderPlot } from "./plots";
import { getRating, onRatingsChange, RATING_LABELS, RATINGS } from "./ratings";
import { GROUPS, PLANNED, PLANNED_SIZE } from "./topics";

const INTRO = { x: -760, y: 0, w: 640 };

const viewport = document.getElementById("canvas-viewport")!;
const world = document.getElementById("canvas-world")!;
const source = document.getElementById("canvas-source")!;
const camera = new Camera(viewport, world);
const panel = new Panel(world, camera);

const place = (e: HTMLElement, x: number, y: number, w?: number, h?: number) => {
  e.style.left = `${x}px`;
  e.style.top = `${y}px`;
  if (w !== undefined) e.style.width = `${w}px`;
  if (h !== undefined) e.style.height = `${h}px`;
};

const groupFrame = (id: string, title: string, script: string) => {
  const group = document.createElement("section");
  group.className = "spc-group";
  group.id = `group-${id}`;
  const header = document.createElement("header");
  const h2 = document.createElement("h2");
  h2.textContent = title;
  const p = document.createElement("p");
  p.className = "spc-group-script";
  p.textContent = script;
  header.append(h2, p);
  group.append(header);
  return group;
};

// --- Build the world ---------------------------------------------------------------------

const intro = source.querySelector<HTMLElement>(".spc-intro")!;
/** On narrow screens, the intro gets narrower so that it can be read at 100%. */
const placeIntro = () => {
  const w = Math.min(INTRO.w, Math.max(300, viewport.clientWidth - 24));
  // Keeps its right edge, so the gap to the plots stays the same.
  place(intro, INTRO.x + INTRO.w - w, INTRO.y, w);
  intro.classList.toggle("is-compact", w < 560);
};
placeIntro();
world.append(intro);
window.addEventListener("resize", placeIntro);

const hotspots: HotspotView[] = [];
/** Cards that open from a note instead of a hotspot. */
const noteCards = new Map<string, HTMLElement>();

let activeHotspot: HotspotView | undefined;
const setActive = (view: HotspotView | undefined) => {
  for (const part of activeHotspot?.parts ?? []) part.classList.remove("is-active");
  activeHotspot = view;
  for (const part of view?.parts ?? []) part.classList.add("is-active");
};
panel.onClose(() => {
  setActive(undefined);
});

const openHotspot = (view: HotspotView) => {
  panel.open(view.spec.card, view.card);
  setActive(view);
};

for (const spec of GROUPS) {
  const group = groupFrame(spec.id, spec.title, spec.script);
  place(group, spec.x, spec.y, spec.w, spec.h);
  for (const plot of spec.plots) {
    const { card, views } = renderPlot(plot, openHotspot);
    group.append(card);
    hotspots.push(...views);
  }
  for (const note of spec.notes) {
    const el = source.querySelector<HTMLElement>(`[data-note="${note.id}"]`);
    if (!el) {
      console.warn(`stat-phys-canvas: no note "${note.id}" in index.md`);
      continue;
    }
    place(el, note.x, note.y, note.w);
    group.append(el);
    const card = el.dataset.open;
    if (card) noteCards.set(card, el);
  }
  world.append(group);
}

for (const spec of PLANNED) {
  const group = groupFrame(spec.id, spec.title, spec.script);
  group.classList.add("is-planned");
  place(group, spec.x, spec.y, PLANNED_SIZE.w, PLANNED_SIZE.h);
  const teaser = document.createElement("p");
  teaser.className = "spc-teaser";
  teaser.textContent = spec.teaser;
  const soon = document.createElement("p");
  soon.className = "spc-soon";
  soon.textContent = "not on the canvas yet";
  group.append(teaser, soon);
  world.append(group);
}

// --- Opening cards -----------------------------------------------------------------------

const openCard = (card: string) => {
  const view = hotspots.find(v => v.spec.card === card);
  if (view) {
    openHotspot(view);
    return;
  }
  const note = noteCards.get(card);
  if (note) {
    setActive(undefined);
    panel.open(card, note);
  }
};

world.addEventListener("click", (e) => {
  const target = e.target as Element;
  const opener = target.closest<HTMLElement>("[data-open]");
  if (opener && target.closest("button")) {
    openCard(opener.dataset.open!);
    return;
  }
  if (!target.closest(".spc-panel, .spc-pill, .spc-band, .spc-hit, a, button")) panel.close();
});

/** All world content, for the overview. */
const worldBounds = (): Rect => {
  const rects = [intro, ...world.querySelectorAll(".spc-group")].map(e => camera.worldRect(e));
  const x = Math.min(...rects.map(r => r.x));
  const y = Math.min(...rects.map(r => r.y));
  const right = Math.max(...rects.map(r => r.x + r.w));
  const bottom = Math.max(...rects.map(r => r.y + r.h));
  return { x, y, w: right - x, h: bottom - y };
};
const fitAll = () => {
  camera.fit(worldBounds());
};
const fitIntro = (instant = false) => {
  const rect = camera.worldRect(intro);
  if (camera.fitZoom(rect, 32, 1.1) >= 0.75) {
    camera.fit(rect, { padding: 32, maxZoom: 1.1, instant });
    return;
  }
  // Too tall to fit readably (phones): fit its width and start at its top, below the back
  // button. The rest is a drag away.
  const k = camera.fitZoom({ ...rect, h: 1 }, 12, 1.1);
  const top = rect.y - 68 / k;
  camera.flyTo(rect.x + rect.w / 2, top + camera.height / k / 2, k, instant);
};

// In-canvas links: #spc:group/<id> flies to a group, #spc:card/<id> opens a card.
document.addEventListener("click", (e) => {
  const link = (e.target as Element).closest<HTMLAnchorElement>("a[href^='#spc:']");
  if (!link) return;
  e.preventDefault();
  const [kind, ...rest] = link.getAttribute("href")!.slice("#spc:".length).split("/");
  const id = rest.join("/");
  if (kind === "card") {
    openCard(id);
  } else if (kind === "group") {
    const group = document.getElementById(`group-${id}`);
    if (!group) return;
    panel.close();
    camera.fit(camera.worldRect(group));
  } else if (kind === "intro") {
    panel.close();
    fitIntro();
  }
});

// --- Progress in the intro ---------------------------------------------------------------

/** The rendered title of a card (with its math), for links to it. */
const cardTitle = (card: string): (Node | string)[] => {
  const h3 = source.querySelector(`[data-card="${card}"] h3`);
  return h3 ? [...h3.cloneNode(true).childNodes] : [card];
};

const renderProgress = () => {
  const box = intro.querySelector(".spc-progress");
  if (!box) return;
  const cards = [...source.querySelectorAll<HTMLElement>("[data-card]")].map(c => c.dataset.card!);
  const counts = RATINGS.map(r => cards.filter(c => getRating(c) === r).length);
  const rated = counts.reduce((a, b) => a + b, 0);
  const summary = document.createElement("p");
  const breakdown = RATINGS.map((r, i) => `<span class="spc-dot-inline" data-rating="${r}"></span>`
    + `${counts[i]} ${RATING_LABELS[r].toLowerCase()}`).join(", ");
  summary.innerHTML = `<strong>Your progress:</strong> ${rated} of ${cards.length} cards rated`
    + (rated ? ` (${breakdown})` : "");
  const revisit = cards.filter(c => getRating(c) !== "knew" && getRating(c) !== undefined);
  const parts: Node[] = [summary];
  if (revisit.length) {
    const p = document.createElement("p");
    p.append("Worth another look: ");
    revisit.forEach((card, i) => {
      if (i) p.append(", ");
      const a = document.createElement("a");
      a.href = `#spc:card/${card}`;
      a.append(...cardTitle(card));
      p.append(a);
    });
    parts.push(p);
  }
  box.replaceChildren(...parts);
};
renderProgress();
onRatingsChange(() => {
  renderProgress();
  for (const view of hotspots) view.updateRating();
});

// --- Chrome: toolbar ---------------------------------------------------------------------

const toolbar = document.getElementById("canvas-toolbar")!;
const tool = (label: string, title: string, onClick: () => void) => {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = label;
  b.title = title;
  b.addEventListener("click", (e) => {
    if (e.detail > 0) b.blur();
    onClick();
  });
  toolbar.append(b);
  return b;
};
tool("−", "Zoom out (Ctrl −)", () => {
  camera.zoomCenter(1 / 1.25);
});
const zoomLabel = tool("100%", "Reset zoom to 100%", () => {
  camera.zoomCenter(1 / camera.k);
});
zoomLabel.classList.add("spc-zoom-label");
tool("+", "Zoom in (Ctrl +)", () => {
  camera.zoomCenter(1.25);
});
tool("Overview", "Show everything (Ctrl 0)", fitAll);
tool("Intro", "Back to the introduction", () => {
  panel.close();
  fitIntro();
});
camera.onChange(() => {
  zoomLabel.textContent = `${Math.round(camera.k * 100)}%`;
});

setUpInput(viewport, camera, {
  fitAll,
  escape: () => {
    panel.close();
  },
});

fitIntro(true);
document.documentElement.classList.add("canvas-ready");
