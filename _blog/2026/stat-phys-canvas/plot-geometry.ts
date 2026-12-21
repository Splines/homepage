/**
 * Where everything in a plot goes: D3 turns a `PlotSpec` into SVG paths and positions, in the
 * units of the plot's viewBox. No DOM and no words in here, see `plot.ts` for those.
 */

import { least, line, scaleLinear, scaleLog } from "d3";

import type { Curve, Hotspot, PlotSpec } from "./types";

export const WIDTH = 640;
export const HEIGHT = 396;
const MARGIN = { left: 58, right: 24, top: 54, bottom: 64 };
const SAMPLES = 400;

export interface Geometry {
  frame: { left: number; right: number; top: number; bottom: number };
  xTicks: { label: number; at: number }[];
  yTicks: { label: number; at: number }[];
  /** Back to front, so that the first curve of the spec lies on top. */
  curves: {
    curve: Curve;
    d: string;
    /** Heads of spikes. */
    arrows: string[];
    /** Tips of stems. */
    dots: [number, number][];
    /** The cards that light up this curve. */
    cards: string[];
  }[];
  hotspots: {
    card: string;
    /** For limits: the band to click. */
    band?: { x: number; width: number };
    /** For curves: the path to click. */
    hit?: string;
    pill: { x: number; y: number };
  }[];
}

/** The id of the curve that a hotspot is about, if any. */
const curveOf = (h: Hotspot) => (h.kind === "curve" ? h.curve : h.emphasize);

const scale = (log: boolean | undefined, domain: [number, number], range: [number, number]) =>
  log ? scaleLog(domain, range) : scaleLinear(domain, range);

export function plotGeometry(spec: PlotSpec): Geometry {
  const { xMin = 0, xMax, yMin = 0, yMax } = spec;
  const [left, right] = [MARGIN.left, WIDTH - MARGIN.right];
  const [bottom, top] = [HEIGHT - MARGIN.bottom, MARGIN.top];
  const x = scale(spec.xLog, [xMin, xMax], [left, right]);
  const y = scale(spec.yLog, [yMin, yMax], [bottom, top]);

  // Curves are clipped to the frame; this only keeps the coordinates small.
  const [lowest, highest] = spec.yLog
    ? [yMin / 1e3, yMax * 1e3]
    : [yMin - (yMax - yMin), yMax + (yMax - yMin)];
  const clamp = (v: number) => Math.max(lowest, Math.min(v, highest));

  const path = (curve: Curve) => {
    if ("spikes" in curve) return curve.spikes.map(s => `M${x(s)},${bottom}V${top + 8}`).join("");
    if ("stems" in curve) {
      return curve.stems.map(([s, v]) => `M${x(s)},${bottom}V${y(v)}`).join("");
    }
    // Evenly on the axis, also a logarithmic one.
    const points = Array.from({ length: SAMPLES + 1 }, (_, i): [number, number] => {
      const t = x.invert(left + (i / SAMPLES) * (right - left));
      return [x(t), y(clamp(curve.f(t)))];
    });
    return line().defined(([, v]) => Number.isFinite(v))(points) ?? "";
  };

  const curves = spec.curves.map(curve => ({
    curve,
    d: path(curve),
    arrows: "spikes" in curve
      ? curve.spikes.map(s => `M${x(s) - 6},${top + 14}L${x(s)},${top}L${x(s) + 6},${top + 14}Z`)
      : [],
    dots: "stems" in curve
      ? curve.stems.map(([s, v]): [number, number] => [x(s), y(v)])
      : [],
    cards: spec.hotspots.filter(h => curveOf(h) === curve.id).map(h => h.card),
  }));

  /** Pills sit `dy` off the curve (or the tip of the nearest stem), but on top of spikes. */
  const pillY = (curve: Curve, at: number, dy = -24) => {
    if ("spikes" in curve) return top - 14;
    if ("stems" in curve) return y(least(curve.stems, ([s]) => Math.abs(s - at))![1]) + dy;
    return y(curve.f(at)) + dy;
  };

  const hotspot = (h: Hotspot): Geometry["hotspots"][number] => {
    if (h.kind === "limit") {
      const band = { x: x(h.from), width: x(h.to) - x(h.from) };
      return { card: h.card, band, pill: { x: band.x + band.width / 2, y: top + 16 } };
    }
    const target = curves.find(c => c.curve.id === h.curve);
    if (!target) throw new Error(`Plot "${spec.id}" has no curve "${h.curve}" (${h.card})`);
    return {
      card: h.card,
      hit: target.d,
      pill: { x: x(h.at), y: pillY(target.curve, h.at, h.dy) },
    };
  };

  return {
    frame: { left, right, top, bottom },
    xTicks: spec.xTicks.map(t => ({ label: t, at: x(t) })),
    yTicks: spec.yTicks.map(t => ({ label: t, at: y(t) })),
    curves: curves.toReversed(),
    hotspots: spec.hotspots.map(hotspot),
  };
}
