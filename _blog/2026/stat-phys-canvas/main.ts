/**
 * Statistical physics canvas: plots from the lecture on a pannable, zoomable canvas, with
 * limits and curves that quiz you on them. See SPECS.md in this folder.
 *
 * Holds the state (hovered card, open card), renders the world and the toolbar from it,
 * and handles navigation: overview, intro, and in-canvas links.
 */

import { render } from "lit";

import { Camera, type Rect } from "./canvas/camera";
import { setUpInput } from "./canvas/input";
import { Panel } from "./panel";
import type { HotspotActions } from "./plot";
import { onRatingsChange } from "./ratings";
import { toolbarTemplate } from "./toolbar";
import { anchorOf, groupElement, introElement, worldParts, worldTemplate } from "./world";

const viewport = document.getElementById("canvas-viewport")!;
const world = document.getElementById("canvas-world")!;
const toolbar = document.getElementById("canvas-toolbar")!;
const camera = new Camera(viewport, world);
const panel = new Panel(world, camera, update);

let hovered: string | undefined;

const actions: HotspotActions = {
  hover: (card) => {
    if (card === hovered) return;
    hovered = card;
    update();
  },
  open: openCard,
};

function update() {
  const opened = panel.cardId;
  render(worldTemplate({ hovered, opened, viewportWidth: camera.width }, actions), world);
  world.classList.toggle("has-focus", opened !== undefined);
}

function openCard(card: string) {
  const anchor = anchorOf(card);
  if (anchor) panel.open(card, anchor);
  else console.warn(`stat-phys-canvas: no hotspot or note opens "${card}"`);
}

// --- Navigation --------------------------------------------------------------------------

/** The bounding box of the intro and all groups. */
function worldBounds(): Rect {
  const rects = worldParts().map(e => camera.worldRect(e));
  const x = Math.min(...rects.map(r => r.x));
  const y = Math.min(...rects.map(r => r.y));
  const right = Math.max(...rects.map(r => r.x + r.w));
  const bottom = Math.max(...rects.map(r => r.y + r.h));
  return { x, y, w: right - x, h: bottom - y };
}

function showAll() {
  camera.fit(worldBounds());
}

/** Fits the intro, or on phones, where it is too tall to read whole, its width and top. */
function showIntro(instant = false) {
  panel.close();
  const rect = camera.worldRect(introElement());
  const options = { padding: 32, maxZoom: 1.1, instant };
  if (camera.fitZoom(rect, options.padding, options.maxZoom) >= 0.75) {
    camera.fit(rect, options);
    return;
  }

  // Below the back button.
  camera.fitTop(rect, camera.fitZoom({ ...rect, h: 1 }, 12, options.maxZoom), 68, instant);
}

/** In-canvas links: `#spc:card/<id>`, `#spc:group/<id>` and `#spc:intro`. */
document.addEventListener("click", (e) => {
  const link = (e.target as Element).closest<HTMLAnchorElement>("a[href^='#spc:']");
  if (!link) return;

  e.preventDefault();
  const [kind, ...rest] = link.getAttribute("href")!.slice("#spc:".length).split("/");
  const id = rest.join("/");
  if (kind === "card") {
    openCard(id);
  } else if (kind === "group") {
    const group = groupElement(id);
    if (!group) return;
    panel.close();
    camera.fit(camera.worldRect(group));
  } else if (kind === "intro") {
    showIntro();
  }
});

/**
 * A click on the background closes the panel. Listens on the viewport, since the world itself
 * has no size: between the groups, clicks go past it. The press counts too, so that selecting
 * text in the panel and letting go outside of it does not close it.
 */
const onBackground = (e: Event) =>
  !(e.target as Element).closest(".spc-panel, [data-hotspot], a, button");
let pressedBackground = false;
viewport.addEventListener("pointerdown", (e) => {
  pressedBackground = onBackground(e);
});
viewport.addEventListener("click", (e) => {
  if (pressedBackground && onBackground(e)) panel.close();
});

// --- Start -------------------------------------------------------------------------------

const renderToolbar = () => {
  render(toolbarTemplate(camera, { overview: showAll, intro: showIntro }), toolbar);
};

setUpInput(viewport, camera, {
  noPan: ".spc-panel, .spc-chrome",
  fitAll: showAll,
  escape: panel.close,
});
camera.onChange(renderToolbar);
onRatingsChange(update);
window.addEventListener("resize", update);

update();
renderToolbar();
showIntro(true);
document.documentElement.classList.add("canvas-ready");
