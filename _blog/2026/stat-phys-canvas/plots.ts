/**
 * Plot cards drawn with D3, in the style of the plots of the Einstein solid post.
 *
 * Every hotspot is drawn as a pill plus a hover area: a band over the x range for limits, a
 * wide invisible stroke along the curve for curves. Hovering any of these highlights the
 * hotspot and the curve it is about, clicking opens its card.
 *
 * Pills and axis labels are HTML on a layer over the SVG, so that their math is real KaTeX
 * that the site's KaTeX plugin rendered at build time: each card in index.md carries its
 * pill label as `{: .spc-pill-label}` paragraph, each plot its axis labels in a
 * `.spc-axis-labels` block.
 */

import { line, range, scaleLinear, select } from "d3";

import { getRating, RATING_LABELS } from "./ratings";
import type { Curve, Hotspot, PlotSpec } from "./topics";

const WIDTH = 640;
const HEIGHT = 396;
const MARGIN = { left: 58, right: 24, top: 54, bottom: 64 };
const SAMPLES = 400;

/** One hotspot on the canvas, with everything that lights up together. */
export interface HotspotView {
  spec: Hotspot;
  plot: PlotSpec;
  card: HTMLElement;
  /** The pill, which is also the keyboard focus target. */
  pill: HTMLButtonElement;
  /** Elements that get `is-hover` / `is-active`. */
  parts: Element[];
  updateRating: () => void;
}

/** Clones the content of an element from index.md, with its server-rendered math. */
function fromSource(selector: string, what: string): (Node | string)[] {
  const el = document.querySelector(selector);
  if (!el) {
    console.warn(`stat-phys-canvas: missing ${what} in index.md (${selector})`);
    return ["?"];
  }
  return [...el.cloneNode(true).childNodes];
}

export function renderPlot(spec: PlotSpec, open: (view: HotspotView) => void) {
  const card = document.createElement("div");
  card.className = "spc-plot-card";
  card.id = `plot-${spec.id}`;
  card.style.left = `${spec.x}px`;
  card.style.top = `${spec.y}px`;

  const header = select(card).append("header");
  header.append("h3").text(spec.title);
  const legend = header.append("ul").attr("class", "spc-legend");
  for (const curve of spec.curves) {
    const item = legend.append("li");
    item.append("svg").attr("viewBox", "0 0 28 10").attr("aria-hidden", "true")
      .append("line").attr("class", `spc-line spc-${curve.style}`)
      .attr("x1", 2).attr("x2", 26).attr("y1", 5).attr("y2", 5);
    item.append("span").text(curve.legend);
  }

  const x = scaleLinear().domain([0, spec.xMax]).range([MARGIN.left, WIDTH - MARGIN.right]);
  const y = scaleLinear().domain([0, spec.yMax]).range([HEIGHT - MARGIN.bottom, MARGIN.top]);
  const [left, right] = x.range();
  const [bottom, top] = y.range();

  // The overlay covers the SVG exactly, so its HTML is placed in percent of the viewBox.
  const area = select(card).append("div").attr("class", "spc-plot-area");
  const at = (px: number, py: number) => ({
    left: `${(px / WIDTH) * 100}%`,
    top: `${(py / HEIGHT) * 100}%`,
  });
  const svg = area.append("svg")
    .attr("viewBox", `0 0 ${WIDTH} ${HEIGHT}`)
    .attr("role", "img")
    .attr("aria-label", `Plot: ${spec.title}`);

  svg.append("g").selectAll("line").data(spec.yTicks.filter(t => t > 0)).join("line")
    .attr("class", "spc-grid")
    .attr("x1", left).attr("x2", right).attr("y1", t => y(t)).attr("y2", t => y(t));

  const axes = svg.append("g");
  axes.append("line").attr("class", "spc-axis")
    .attr("x1", left).attr("x2", left).attr("y1", bottom).attr("y2", top - 16);
  axes.append("line").attr("class", "spc-axis")
    .attr("x1", left).attr("x2", right).attr("y1", bottom).attr("y2", bottom);
  const xTick = axes.selectAll("g.x").data(spec.xTicks).join("g");
  xTick.append("line").attr("class", "spc-axis")
    .attr("x1", t => x(t)).attr("x2", t => x(t)).attr("y1", bottom).attr("y2", bottom + 5);
  xTick.append("text").attr("class", "spc-tick").attr("text-anchor", "middle")
    .attr("x", t => x(t)).attr("y", bottom + 20).text(String);
  const yTick = axes.selectAll("g.y").data(spec.yTicks).join("g");
  yTick.append("line").attr("class", "spc-axis")
    .attr("x1", left - 5).attr("x2", left).attr("y1", t => y(t)).attr("y2", t => y(t));
  yTick.append("text").attr("class", "spc-tick").attr("text-anchor", "end")
    .attr("x", left - 10).attr("y", t => y(t) + 5).text(String);

  const curvePath = (curve: Curve) => {
    if (curve.spikes) {
      return curve.spikes.map(s => `M${x(s)},${bottom}V${top + 8}`).join("");
    }
    const f = curve.f!;
    const points = range(SAMPLES + 1).map((i): [number, number] => {
      const t = (i / SAMPLES) * spec.xMax;
      return [x(t), y(Math.min(f(t), spec.yMax))];
    });
    return line()(points) ?? "";
  };

  const bands = svg.append("g");
  // Drawn back to front, so that the main curve lies on top of the references.
  const curves = svg.append("g").attr("class", "spc-curves");
  const curveEls = new Map<string, SVGPathElement>();
  for (const curve of spec.curves.toReversed()) {
    const path = curves.append("path")
      .attr("class", `spc-line spc-${curve.style}`)
      .attr("d", curvePath(curve));
    curveEls.set(curve.id, path.node()!);
    if (curve.spikes) {
      for (const s of curve.spikes) {
        curves.append("path")
          .attr("class", `spc-arrowhead spc-${curve.style}`)
          .attr("d", `M${x(s) - 6},${top + 14}L${x(s)},${top}L${x(s) + 6},${top + 14}Z`);
      }
    }
  }
  const hits = svg.append("g");
  const overlay = area.append("div").attr("class", "spc-overlay");
  const labels = `.spc-axis-labels[data-plot="${spec.id}"]`;
  for (const [axis, px, py] of [["y", left, top - 34], ["x", right, bottom + 44]] as const) {
    const pos = at(px, py);
    overlay.append("div").attr("class", `spc-axis-label spc-axis-label-${axis}`)
      .style("left", pos.left).style("top", pos.top)
      .node()!.append(...fromSource(`${labels} .spc-${axis}-label`, `${axis} label of ${spec.id}`));
  }

  const views: HotspotView[] = [];
  for (const hotspot of spec.hotspots) {
    const parts: Element[] = [];
    let pillX: number;
    let pillY: number;

    if (hotspot.kind === "limit") {
      parts.push(bands.append("rect")
        .attr("class", "spc-band")
        .attr("x", x(hotspot.from)).attr("width", x(hotspot.to) - x(hotspot.from))
        .attr("y", top).attr("height", bottom - top)
        .node()!);
      pillX = (x(hotspot.from) + x(hotspot.to)) / 2;
      pillY = top + 16;
      if (hotspot.emphasize) parts.push(curveEls.get(hotspot.emphasize)!);
    } else {
      const curve = spec.curves.find(c => c.id === hotspot.curve)!;
      parts.push(hits.append("path")
        .attr("class", "spc-hit")
        .attr("d", curvePath(curve))
        .node()!);
      parts.push(curveEls.get(curve.id)!);
      pillX = x(hotspot.at);
      pillY = curve.spikes ? top - 14 : y(curve.f!(hotspot.at)) + (hotspot.dy ?? -24);
    }

    const pos = at(pillX, pillY);
    const pill = overlay.append("button")
      .attr("type", "button")
      .attr("class", "spc-pill")
      .style("left", pos.left)
      .style("top", pos.top);
    const dot = pill.append("span").attr("class", "spc-dot").attr("aria-hidden", "true");
    pill.append("span").attr("class", "spc-pill-text").node()!
      .append(...fromSource(`[data-card="${hotspot.card}"] .spc-pill-label`, "pill label"));
    parts.push(pill.node()!);

    const view: HotspotView = {
      spec: hotspot,
      plot: spec,
      card,
      pill: pill.node()!,
      parts,
      updateRating: () => {
        const rating = getRating(hotspot.card);
        dot.attr("data-rating", rating ?? null);
        pill.attr("title", rating ? `Your rating: ${RATING_LABELS[rating]}` : null);
      },
    };
    view.updateRating();
    views.push(view);

    const hover = (on: boolean) => () => {
      for (const part of parts) part.classList.toggle("is-hover", on);
    };
    for (const part of parts) {
      if (part.classList.contains("spc-line")) continue;
      const el = select(part);
      el.on("pointerenter", hover(true)).on("pointerleave", hover(false));
      el.on("click", (e: MouseEvent) => {
        // Mouse clicks should not leave focus behind, or Space (pan) would press it again.
        if (e.detail > 0) pill.node()!.blur();
        open(view);
      });
    }
    pill.on("focus", hover(true)).on("blur", hover(false));
  }

  return { card, views };
}
