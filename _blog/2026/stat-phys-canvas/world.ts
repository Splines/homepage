/**
 * Everything on the canvas except the panel: the intro, the headings of the clusters, the
 * topic groups with their plots and notes, and the dashed frames of planned topics.
 * Positions come from topics.ts, words from index.md.
 */

import { html } from "lit";
import { styleMap } from "lit/directives/style-map.js";

import type { Rect } from "./canvas/camera";
import { headingContent, introContent, noteContent } from "./content";
import { type Highlight, type HotspotActions, plotTemplate } from "./plot";
import { progressTemplate } from "./progress";
import { GROUPS, HEADINGS, PLANNED } from "./topics";
import type { NoteStack } from "./types";

const INTRO = { x: -760, y: 0, w: 640, minW: 300, compactW: 560 };

export interface WorldState extends Highlight {
  /** Of the viewport, in screen px: narrow screens get a narrower intro. */
  viewportWidth: number;
}

// Taken once: renders keep these nodes.
const intro = introContent();
const notes = new Map(
  GROUPS.flatMap(g => g.notes).flatMap(stack => stack.ids).map(id => [id, noteContent(id)]),
);
const subtitles = new Map(HEADINGS.map(h => [h.id, headingContent(h.id)]));

const box = ({ x, y, w, h }: Pick<Rect, "x" | "y"> & Partial<Rect>) => styleMap({
  left: `${x}px`,
  top: `${y}px`,
  width: w === undefined ? undefined : `${w}px`,
  height: h === undefined ? undefined : `${h}px`,
});

export function worldTemplate(state: WorldState, actions: HotspotActions) {
  return html`
    ${introTemplate(state.viewportWidth)}
    ${HEADINGS.map(h => html`
      <header class="spc-cluster ${h.side ? "is-side" : ""}" style=${box(h)}>
        <h2>${h.title}</h2>
        <p>${subtitles.get(h.id)}</p>
      </header>`)}
    ${GROUPS.map(g => groupTemplate(g, "", [
      ...g.plots.map(p => plotTemplate(p, state, actions)),
      ...g.notes.map(n => noteStackTemplate(n, state, actions)),
    ]))}
    ${PLANNED.map(p => groupTemplate(p, "is-planned", html`
      <p class="spc-teaser">${p.teaser}</p>
      <p class="spc-soon">not on the canvas yet</p>`))}`;
}

/** The intro, as wide as fits the screen, with "Your progress" in its placeholder. */
function introTemplate(viewportWidth: number) {
  const w = Math.min(INTRO.w, Math.max(INTRO.minW, viewportWidth - 24));
  const content = intro.map(node =>
    node instanceof Element && node.matches(".spc-progress") ? progressTemplate() : node);

  // Keeps its right edge, so the gap to the plots stays the same.
  return html`
    <div
      class="spc-intro ${w < INTRO.compactW ? "is-compact" : ""}"
      id="canvas-intro"
      style=${box({ x: INTRO.x + INTRO.w - w, y: INTRO.y, w })}
    >${content}</div>`;
}

/** The frame of a topic, with its title and script sections. */
function groupTemplate(
  spec: { id: string; title: string; script: string } & Rect,
  className: string,
  body: unknown,
) {
  return html`
    <section class="spc-group ${className}" id="group-${spec.id}" style=${box(spec)}>
      <header>
        <h2>${spec.title}</h2>
        <p class="spc-group-script">${spec.script}</p>
      </header>
      ${body}
    </section>`;
}

const noteStackTemplate = (stack: NoteStack, state: Highlight, actions: HotspotActions) => html`
  <div class="spc-note-stack" style=${box({ x: stack.x, y: stack.y })}>
    ${stack.ids.map(id => noteTemplate(id, state, actions))}
  </div>`;

/** A note. Its button ("Quiz me") opens the card with the same id. */
function noteTemplate(id: string, { opened }: Highlight, actions: HotspotActions) {
  const onClick = (e: Event) => {
    if ((e.target as Element).closest("button")) actions.open(id);
  };

  return html`
    <div
      class="spc-note ${id === opened ? "is-focused" : ""}"
      @click=${onClick}
      data-cards=${id}
    >${notes.get(id)}</div>`;
}

/** The plot or note that the panel of `card` goes next to. */
export const anchorOf = (card: string) =>
  document.querySelector<HTMLElement>(`.canvas-world [data-cards~="${card}"]`) ?? undefined;

export const introElement = () => document.getElementById("canvas-intro")!;

export const groupElement = (id: string) => document.getElementById(`group-${id}`) ?? undefined;

/** The intro, all groups and their headings: what the overview shows. */
export const worldParts = () => [
  ...document.querySelectorAll<HTMLElement>(
    ".canvas-world :is(#canvas-intro, .spc-group, .spc-cluster)",
  ),
];
