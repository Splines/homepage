/**
 * Static plots for the post on the Einstein solid.
 *
 * Every `<figure data-plot="...">` in index.md gets the SVG plot of that name.
 * Styling lives in einstein-canonical.css.
 */

interface Curve {
  f: (x: number) => number;
  /** Solid: Einstein model, dashed: classical limit, dotted: zero-point energy. */
  style: "einstein" | "classical" | "zero-point";
  /** SVG markup (tspans) of the legend entry. */
  legend: string;
}

interface Plot {
  xMax: number;
  yMax: number;
  xTicks: number[];
  yTicks: number[];
  /** SVG markup (tspans) of the axis labels. */
  xLabel: string;
  yLabel: string;
  curves: Curve[];
  /** Where the legend goes, so that it does not cover the curves. */
  legendAt: "top-left" | "bottom-right";
}

const math = (s: string) => `<tspan class="ec-math">${s}</tspan>`;
const main = (s: string) => `<tspan class="ec-main">${s}</tspan>`;
const sub = (s: string) =>
  `<tspan class="ec-sub" dy="4">${s}</tspan><tspan dy="-4">&#8203;</tspan>`;

/** Mean number of excited quanta per oscillator, 1 / (e^(1/x) − 1), with x = k_B T / ℏω. */
const nBar = (x: number) => 1 / Math.expm1(1 / x);

const PLOTS: Record<string, Plot> = {
  energy: {
    xMax: 2,
    yMax: 2.5,
    xTicks: [0, 0.5, 1, 1.5, 2],
    yTicks: [0, 0.5, 1, 1.5, 2, 2.5],
    xLabel: `${main("1 / ")}${math("x")}${main(" = 1 / (")}${math("β")}${main("ℏ")}${math("ω")}${main(")")}`
      + `${main(" = ")}${math("k")}${sub("B")}${math("T")}${main(" / ℏ")}${math("ω")}`,
    yLabel: `${math("E")}${main(" / ")}${math("N")}${main("ℏ")}${math("ω")}`,
    curves: [
      { f: x => 0.5 + nBar(x), style: "einstein", legend: "Einstein model" },
      { f: x => x, style: "classical", legend: `classical: ${math("E")}${main(" = ")}${math("N")}${math("k")}${sub("B")}${math("T")}` },
      { f: () => 0.5, style: "zero-point", legend: `zero-point energy: ${math("N")}${main("ℏ")}${math("ω")}${main(" / 2")}` },
    ],
    legendAt: "top-left",
  },
  heat: {
    xMax: 2,
    yMax: 1.2,
    xTicks: [0, 0.5, 1, 1.5, 2],
    yTicks: [0, 0.25, 0.5, 0.75, 1],
    xLabel: `${math("T")}${main(" / ")}${math("θ")}`,
    yLabel: `${math("C")}${main(" / ")}${math("N")}${math("k")}${sub("B")}`,
    curves: [
      {
        f: (x) => {
          const u = 1 / x;
          const c = (u * u * Math.exp(-u)) / (-Math.expm1(-u)) ** 2;
          return Number.isFinite(c) ? c : 0;
        },
        style: "einstein",
        legend: "Einstein model",
      },
      { f: () => 1, style: "classical", legend: `classical: ${math("C")}${main(" = ")}${math("N")}${math("k")}${sub("B")}` },
    ],
    legendAt: "bottom-right",
  },
};

const WIDTH = 640;
const HEIGHT = 396;
const MARGIN = { left: 58, right: 24, top: 54, bottom: 64 };
const SAMPLES = 400;

function render(plot: Plot): string {
  const left = MARGIN.left;
  const right = WIDTH - MARGIN.right;
  const top = MARGIN.top;
  const bottom = HEIGHT - MARGIN.bottom;
  const sx = (x: number) => left + (x / plot.xMax) * (right - left);
  const sy = (y: number) => bottom - (y / plot.yMax) * (bottom - top);
  const fmt = (v: number) => String(v);

  const grid = plot.yTicks.filter(y => y > 0)
    .map(y => `<line class="ec-grid" x1="${left}" x2="${right}" y1="${sy(y)}" y2="${sy(y)}" />`)
    .join("");
  const xTicks = plot.xTicks
    .map(x => `<line class="ec-axis" x1="${sx(x)}" x2="${sx(x)}" y1="${bottom}" y2="${bottom + 5}"/>
      <text class="ec-tick" x="${sx(x)}" y="${bottom + 20}" text-anchor="middle">${fmt(x)}</text>`)
    .join("");
  const yTicks = plot.yTicks
    .map(y => `<line class="ec-axis" x1="${left - 5}" x2="${left}" y1="${sy(y)}" y2="${sy(y)}" />
      <text class="ec-tick" x="${left - 10}" y="${sy(y) + 5}" text-anchor="end">${fmt(y)}</text>`)
    .join("");

  // Drawn back to front, so that the Einstein curve lies on top of the references.
  const curves = plot.curves.toReversed().map(({ f, style }) => {
    const points: string[] = [];
    for (let i = 0; i <= SAMPLES; i++) {
      const x = (i / SAMPLES) * plot.xMax;
      const y = Math.min(f(x), plot.yMax);
      points.push(`${sx(x).toFixed(2)},${sy(y).toFixed(2)}`);
    }
    return `<polyline class="ec-line ec-${style}" points="${points.join(" ")}" />`;
  }).join("");

  const legendWidth = 260;
  const legendHeight = plot.curves.length * 24 + 8;
  const legendLeft = plot.legendAt === "top-left" ? left + 10 : right - legendWidth - 10;
  const legendTop = plot.legendAt === "top-left" ? top - 8 : bottom - legendHeight - 14;
  const legend = plot.curves.map(({ style, legend }, i) => {
    const y = legendTop + 16 + i * 24;
    const x = legendLeft + 10;
    return `<line class="ec-line ec-${style}" x1="${x}" x2="${x + 28}" y1="${y}" y2="${y}" />
      <text class="ec-legend" x="${x + 38}" y="${y + 5}">${legend}</text>`;
  }).join("");

  return `<svg viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img">
    ${grid}
    <line class="ec-axis" x1="${left}" x2="${left}" y1="${bottom}" y2="${top - 16}" />
    <line class="ec-axis" x1="${left}" x2="${right}" y1="${bottom}" y2="${bottom}" />
    ${xTicks}${yTicks}${curves}
    <rect class="ec-legend-bg" x="${legendLeft}" y="${legendTop}"
      width="${legendWidth}" height="${legendHeight}" rx="6" />
    ${legend}
    <text class="ec-label" x="${left}" y="${top - 28}" text-anchor="middle">${plot.yLabel}</text>
    <text class="ec-label" x="${right}" y="${bottom + 44}" text-anchor="end">${plot.xLabel}</text>
  </svg>`;
}

for (const figure of document.querySelectorAll<HTMLElement>("figure[data-plot]")) {
  const label = figure.getAttribute("aria-label") ?? "";
  figure.innerHTML = render(PLOTS[figure.dataset.plot!]);
  figure.querySelector("svg")!.setAttribute("aria-label", label);
}
