/**
 * A plot card: D3 computes the geometry once, a Lit template draws it in the style of the
 * Einstein solid post.
 *
 * A hotspot is a band over an x range (limits) or a wide invisible stroke along a curve,
 * plus a pill. Pills and axis labels are HTML on a layer over the SVG, so that their math
 * is the KaTeX of index.md.
 */

import { line, scaleLinear } from "d3";
import { html, svg } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { styleMap } from "lit/directives/style-map.js";

import { axisLabel, type Content, pillLabel } from "./content";
import { getRating, RATING_LABELS } from "./ratings";
import type { Curve, Hotspot, PlotSpec } from "./topics";

const WIDTH = 640;
const HEIGHT = 396;
const MARGIN = { left: 58, right: 24, top: 54, bottom: 64 };
const SAMPLES = 400;

/** Which cards are hovered and open: their hotspots and curves light up. */
export interface Highlight {
  hovered?: string;
  opened?: string;
}

export interface HotspotActions {
  hover: (card: string | undefined) => void;
  open: (card: string) => void;
}

/** The `is-hover` / `is-active` classes of something that lights up for `cards`. */
export const lightUp = ({ hovered, opened }: Highlight, cards: readonly string[]) =>
  [
    hovered !== undefined && cards.includes(hovered) && "is-hover",
    opened !== undefined && cards.includes(opened) && "is-active",
  ].filter(Boolean).join(" ");

/** A position on the overlay, in percent of the SVG's viewBox. */
const at = (x: number, y: number) => styleMap({
  left: `${(x / WIDTH) * 100}%`,
  top: `${(y / HEIGHT) * 100}%`,
});

const tick = (label: number, x: number, y: number, anchor: "middle" | "end") =>
  svg`<text class="spc-tick" text-anchor=${anchor} x=${x} y=${y}>${label}</text>`;

/** The curve that a hotspot is about, if any. */
const curveOf = (h: Hotspot) => (h.kind === "curve" ? h.curve : h.emphasize);

interface Geometry {
  frame: { left: number; right: number; top: number; bottom: number };
  xTicks: { label: number; at: number }[];
  yTicks: { label: number; at: number }[];
  /** Back to front, so that the first curve of the spec lies on top. */
  curves: { curve: Curve; d: string; arrows: string[]; cards: string[] }[];
  hotspots: {
    card: string;
    band?: { x: number; width: number };
    hit?: string;
    pill: { x: number; y: number };
    label: Content;
  }[];
  labels: { x: Content; y: Content };
}

function geometry(spec: PlotSpec): Geometry {
  const x = scaleLinear().domain([0, spec.xMax]).range([MARGIN.left, WIDTH - MARGIN.right]);
  const y = scaleLinear().domain([0, spec.yMax]).range([HEIGHT - MARGIN.bottom, MARGIN.top]);
  const [left, right] = x.range();
  const [bottom, top] = y.range();

  const path = (curve: Curve) => {
    if (curve.spikes) return curve.spikes.map(s => `M${x(s)},${bottom}V${top + 8}`).join("");
    const points = Array.from({ length: SAMPLES + 1 }, (_, i): [number, number] => {
      const t = (i / SAMPLES) * spec.xMax;
      return [x(t), y(Math.min(curve.f!(t), spec.yMax))];
    });
    return line()(points) ?? "";
  };
  const curve = (id: string) => spec.curves.find(c => c.id === id)!;

  return {
    frame: { left, right, top, bottom },
    xTicks: spec.xTicks.map(t => ({ label: t, at: x(t) })),
    yTicks: spec.yTicks.map(t => ({ label: t, at: y(t) })),
    curves: spec.curves.toReversed().map(c => ({
      curve: c,
      d: path(c),
      arrows: (c.spikes ?? []).map(s => `M${x(s) - 6},${top + 14}L${x(s)},${top}`
        + `L${x(s) + 6},${top + 14}Z`),
      cards: spec.hotspots.filter(h => curveOf(h) === c.id).map(h => h.card),
    })),
    hotspots: spec.hotspots.map((h) => {
      const label = pillLabel(h.card);
      if (h.kind === "limit") {
        const band = { x: x(h.from), width: x(h.to) - x(h.from) };
        return { card: h.card, band, pill: { x: band.x + band.width / 2, y: top + 16 }, label };
      }
      const c = curve(h.curve);
      const pillY = c.spikes ? top - 14 : y(c.f!(h.at)) + (h.dy ?? -24);
      return { card: h.card, hit: path(c), pill: { x: x(h.at), y: pillY }, label };
    }),
    labels: { x: axisLabel(spec.id, "x"), y: axisLabel(spec.id, "y") },
  };
}

const geometries = new WeakMap<PlotSpec, Geometry>();

/** The hotspot card under an event's target. */
const cardAt = (e: Event) =>
  (e.target as Element).closest("[data-hotspot]")?.getAttribute("data-hotspot") ?? undefined;

/** A plot card at its group-relative position. Carries `data-cards` for `anchorOf`. */
export function plotTemplate(spec: PlotSpec, highlight: Highlight, actions: HotspotActions) {
  let g = geometries.get(spec);
  if (!g) geometries.set(spec, g = geometry(spec));
  const { left, right, top, bottom } = g.frame;
  const cards = spec.hotspots.map(h => h.card);
  const focused = highlight.opened !== undefined && cards.includes(highlight.opened);

  const hover = (e: Event) => {
    actions.hover(cardAt(e));
  };
  const open = (e: Event) => {
    const card = cardAt(e);
    if (card) actions.open(card);
  };

  return html`
    <div
      class="spc-plot-card ${focused ? "is-focused" : ""}"
      data-cards=${cards.join(" ")}
      style=${styleMap({ left: `${spec.x}px`, top: `${spec.y}px` })}
    >
      <header>
        <h3>${spec.title}</h3>
        <ul class="spc-legend">
          ${spec.curves.map(c => html`
            <li>
              <svg aria-hidden="true" viewBox="0 0 28 10">
                <line class="spc-line spc-${c.style}" x1="2" x2="26" y1="5" y2="5" />
              </svg>
              <span>${c.legend}</span>
            </li>`)}
        </ul>
      </header>
      <div
        class="spc-plot-area"
        @click=${open}
        @focusin=${hover}
        @focusout=${() => { actions.hover(undefined); }}
        @pointerleave=${() => { actions.hover(undefined); }}
        @pointerover=${hover}
      >
        <svg aria-label="Plot: ${spec.title}" role="img" viewBox="0 0 ${WIDTH} ${HEIGHT}">
          ${g.yTicks.filter(t => t.label > 0).map(t => svg`
            <line class="spc-grid" x1=${left} x2=${right} y1=${t.at} y2=${t.at} />`)}
          <line class="spc-axis" x1=${left} x2=${left} y1=${bottom} y2=${top - 16} />
          <line class="spc-axis" x1=${left} x2=${right} y1=${bottom} y2=${bottom} />
          ${g.xTicks.map(t => svg`
            <line class="spc-axis" x1=${t.at} x2=${t.at} y1=${bottom} y2=${bottom + 5} />
            ${tick(t.label, t.at, bottom + 20, "middle")}`)}
          ${g.yTicks.map(t => svg`
            <line class="spc-axis" x1=${left - 5} x2=${left} y1=${t.at} y2=${t.at} />
            ${tick(t.label, left - 10, t.at + 5, "end")}`)}
          ${g.hotspots.map(h => h.band && svg`
            <rect
              class="spc-band ${lightUp(highlight, [h.card])}"
              data-hotspot=${h.card}
              height=${bottom - top}
              width=${h.band.width}
              x=${h.band.x}
              y=${top}
            />`)}
          ${g.curves.map(({ curve, d, arrows, cards }) => svg`
            <path class="spc-line spc-${curve.style} ${lightUp(highlight, cards)}" d=${d} />
            ${arrows.map(a => svg`<path class="spc-arrowhead spc-${curve.style}" d=${a} />`)}`)}
          ${g.hotspots.map(h => h.hit && svg`
            <path class="spc-hit" d=${h.hit} data-hotspot=${h.card} />`)}
        </svg>
        <div class="spc-overlay">
          <div class="spc-axis-label" style=${at(left, top - 34)}>${g.labels.y}</div>
          <div class="spc-axis-label spc-axis-label-x" style=${at(right, bottom + 44)}>
            ${g.labels.x}
          </div>
          ${g.hotspots.map(h => pillTemplate(h, highlight))}
        </div>
      </div>
    </div>`;
}

/** A hotspot's pill, with a dot for its rating. */
function pillTemplate({ card, pill, label }: Geometry["hotspots"][number], highlight: Highlight) {
  const rating = getRating(card);
  return html`
    <button
      class="spc-pill ${lightUp(highlight, [card])}"
      data-hotspot=${card}
      style=${at(pill.x, pill.y)}
      title=${ifDefined(rating && `Your rating: ${RATING_LABELS[rating]}`)}
      type="button"
    >
      <span aria-hidden="true" class="spc-dot" data-rating=${ifDefined(rating)}></span>
      <span class="spc-pill-text">${label}</span>
    </button>`;
}
