/**
 * A plot card: D3 computes the geometry once, a Lit template draws it in the style of the
 * Einstein solid post.
 *
 * A hotspot is a band over an x range (limits) or a wide invisible stroke along a curve,
 * plus a pill. Pills and axis labels are HTML on a layer over the SVG, so that their math
 * is the KaTeX of index.md.
 */

import { line, scaleLinear, scaleLog } from "d3";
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

/**
 * The y-axis label sits centred over the axis, but shifts right rather than
 * leave the card when it is too wide: a box symmetric about the axis that
 * starts at the card's edge, centred with `safe center` in CSS.
 */
const yLabelAt = (x: number, y: number) => styleMap({
  left: `${(Y_LABEL_EDGE / WIDTH) * 100}%`,
  width: `${((2 * (x - Y_LABEL_EDGE)) / WIDTH) * 100}%`,
  top: `${(y / HEIGHT) * 100}%`,
});
const Y_LABEL_EDGE = 16;

/**
 * A tick label, with a real minus sign, centred on (x, y) or, for the y axis, ending there.
 * HTML rather than SVG text: Chrome re-rasterizes SVG text only late after the camera's
 * scale changes, so the numbers stayed blurry for a while after every zoom.
 */
const tick = (label: number, x: number, y: number, axis: "x" | "y") => html`
  <span class="spc-tick spc-tick-${axis}" style=${at(x, y)}>
    ${label < 0 ? `−${-label}` : label}
  </span>`;

/** The curve that a hotspot is about, if any. */
const curveOf = (h: Hotspot) => (h.kind === "curve" ? h.curve : h.emphasize);

interface Geometry {
  frame: { left: number; right: number; top: number; bottom: number };
  xTicks: { label: number; at: number }[];
  yTicks: { label: number; at: number }[];
  /** Back to front, so that the first curve of the spec lies on top. */
  curves: {
    curve: Curve;
    d: string;
    arrows: string[];
    /** Tips of stems. */
    dots: [number, number][];
    cards: string[];
  }[];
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
  const xMin = spec.xMin ?? 0;
  const yMin = spec.yMin ?? 0;
  const range = [MARGIN.left, WIDTH - MARGIN.right];
  const x = spec.xLog
    ? scaleLog().domain([xMin, spec.xMax]).range(range)
    : scaleLinear().domain([xMin, spec.xMax]).range(range);
  const yRange = [HEIGHT - MARGIN.bottom, MARGIN.top];
  const y = spec.yLog
    ? scaleLog().domain([yMin, spec.yMax]).range(yRange)
    : scaleLinear().domain([yMin, spec.yMax]).range(yRange);
  const [left, right] = x.range();
  const [bottom, top] = y.range();
  /** Samples evenly on the axis, also a logarithmic one. */
  const sample = (i: number) => x.invert(left + (i / SAMPLES) * (right - left));
  // Curves are clipped to the frame; this only keeps the coordinates small.
  const span = spec.yMax - yMin;
  const clamp = spec.yLog
    ? (v: number) => Math.max(yMin / 1e3, Math.min(v, spec.yMax * 1e3))
    : (v: number) => Math.max(yMin - span, Math.min(v, spec.yMax + span));

  const path = (curve: Curve) => {
    if (curve.spikes) return curve.spikes.map(s => `M${x(s)},${bottom}V${top + 8}`).join("");
    if (curve.stems) return curve.stems.map(([s, v]) => `M${x(s)},${bottom}V${y(v)}`).join("");
    const points = Array.from({ length: SAMPLES + 1 }, (_, i): [number, number] => {
      const t = sample(i);
      return [x(t), y(clamp(curve.f!(t)))];
    });
    return line().defined(([, v]) => Number.isFinite(v))(points) ?? "";
  };
  const curve = (id: string) => spec.curves.find(c => c.id === id)!;
  /** Where a curve is at `at`: the top of the plot for spikes, the nearest stem's tip for stems. */
  const valueAt = (c: Curve, at: number) => {
    if (c.spikes) return top - 14;
    if (c.stems) {
      const nearest = c.stems.reduce((a, b) => (Math.abs(b[0] - at) < Math.abs(a[0] - at) ? b : a));
      return y(nearest[1]);
    }
    return y(c.f!(at));
  };

  return {
    frame: { left, right, top, bottom },
    xTicks: spec.xTicks.map(t => ({ label: t, at: x(t) })),
    yTicks: spec.yTicks.map(t => ({ label: t, at: y(t) })),
    curves: spec.curves.toReversed().map(c => ({
      curve: c,
      d: path(c),
      arrows: (c.spikes ?? []).map(s => `M${x(s) - 6},${top + 14}L${x(s)},${top}`
        + `L${x(s) + 6},${top + 14}Z`),
      dots: (c.stems ?? []).map(([s, v]): [number, number] => [x(s), y(v)]),
      cards: spec.hotspots.filter(h => curveOf(h) === c.id).map(h => h.card),
    })),
    hotspots: spec.hotspots.map((h) => {
      const label = pillLabel(h.card);
      if (h.kind === "limit") {
        const band = { x: x(h.from), width: x(h.to) - x(h.from) };
        return { card: h.card, band, pill: { x: band.x + band.width / 2, y: top + 16 }, label };
      }
      const c = curve(h.curve);
      const pillY = c.spikes ? top - 14 : valueAt(c, h.at) + (h.dy ?? -24);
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
          ${spec.curves.filter(c => c.legend).map(c => html`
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
          <defs>
            <clipPath id="spc-clip-${spec.id}">
              <rect
                height=${bottom - top + 6}
                width=${right - left + 12}
                x=${left - 6}
                y=${top - 3}
              />
            </clipPath>
          </defs>
          ${g.yTicks.filter(t => t.label > (spec.yMin ?? 0)).map(t => svg`
            <line class="spc-grid" x1=${left} x2=${right} y1=${t.at} y2=${t.at} />`)}
          <line class="spc-axis" x1=${left} x2=${left} y1=${bottom} y2=${top - 16} />
          <line class="spc-axis" x1=${left} x2=${right} y1=${bottom} y2=${bottom} />
          ${g.xTicks.map(t => svg`
            <line class="spc-axis" x1=${t.at} x2=${t.at} y1=${bottom} y2=${bottom + 5} />`)}
          ${g.yTicks.map(t => svg`
            <line class="spc-axis" x1=${left - 5} x2=${left} y1=${t.at} y2=${t.at} />`)}
          ${g.hotspots.map(h => h.band && svg`
            <rect
              class="spc-band ${lightUp(highlight, [h.card])}"
              data-hotspot=${h.card}
              height=${bottom - top}
              width=${h.band.width}
              x=${h.band.x}
              y=${top}
            />`)}
          <g clip-path="url(#spc-clip-${spec.id})">
            ${g.curves.map(({ curve, d, arrows, dots, cards }) => svg`
              <path class="spc-line spc-${curve.style} ${lightUp(highlight, cards)}" d=${d} />
              ${arrows.map(a => svg`<path class="spc-arrowhead spc-${curve.style}" d=${a} />`)}
              ${dots.map(([cx, cy]) => svg`
                <circle class="spc-stem-dot spc-${curve.style}" cx=${cx} cy=${cy} r="4.5" />`)}`)}
          </g>
          ${g.hotspots.map(h => h.hit && svg`
            <path class="spc-hit" d=${h.hit} data-hotspot=${h.card} />`)}
        </svg>
        <div class="spc-overlay">
          ${g.xTicks.map(t => tick(t.label, t.at, bottom + 15, "x"))}
          ${g.yTicks.map(t => tick(t.label, left - 10, t.at, "y"))}
          <div class="spc-axis-label spc-axis-label-y" style=${yLabelAt(left, top - 34)}>
            ${g.labels.y}
          </div>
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
