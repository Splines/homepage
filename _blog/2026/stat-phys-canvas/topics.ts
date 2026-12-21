/**
 * What the canvas shows and where: topic groups, their plots and the hotspots on them.
 *
 * Geometry only. Every hotspot names a card (`data-card="..."` in index.md), which holds the
 * questions, hints and answers. Coordinates are world pixels (at zoom 1, one world pixel is
 * one CSS pixel). Group-relative for plots and notes.
 */

export type CurveStyle = "einstein" | "classical" | "zero-point";

export interface Curve {
  /** Key for hotspots that emphasize this curve. */
  id: string;
  style: CurveStyle;
  /** Plain legend text, shown in the card header. Should not give away an answer. */
  legend: string;
  /** A function graph, sampled over the x range... */
  f?: (x: number) => number;
  /** ...or vertical spikes (Dirac deltas) at these x values, drawn as arrows. */
  spikes?: number[];
}

/**
 * A click target on a plot. Opens the card with the same id in the side panel. The text of
 * its pill comes from that card (`{: .spc-pill-label}` in index.md), so it can contain math.
 */
export type Hotspot = {
  card: string;
} & (
  /** A curve: hovering the curve itself (or its pill) highlights it. */
  | { kind: "curve"; curve: string; at: number; /** Pill offset from the curve, px. */ dy?: number }
  /** A limit: a band over the x range [from, to], optionally emphasizing a reference curve. */
  | { kind: "limit"; from: number; to: number; emphasize?: string }
);

/** A plot. Its axis labels are `.spc-axis-labels[data-plot="<id>"]` in index.md. */
export interface PlotSpec {
  id: string;
  title: string;
  /** Group-relative position of the plot card. */
  x: number;
  y: number;
  xMax: number;
  yMax: number;
  xTicks: number[];
  yTicks: number[];
  curves: Curve[];
  hotspots: Hotspot[];
}

/** A text block from index.md (`data-note="<id>"`), placed inside a group. */
export interface NoteSpec {
  id: string;
  x: number;
  y: number;
  w: number;
  /** The card that the note's button opens. */
  card?: string;
}

export interface GroupSpec {
  id: string;
  title: string;
  /** Script sections, shown below the title. */
  script: string;
  x: number;
  y: number;
  w: number;
  h: number;
  plots: PlotSpec[];
  notes: NoteSpec[];
}

/** A topic that is not on the canvas yet: a dashed frame, so that links can point to it. */
export interface PlannedGroup {
  id: string;
  title: string;
  script: string;
  teaser: string;
  x: number;
  y: number;
}

export const PLANNED_SIZE = { w: 460, h: 220 };

/** Mean number of quanta per oscillator, 1 / (e^(1/t) − 1), with t = k_B T / ℏω. */
const nBar = (t: number) => 1 / Math.expm1(1 / t);

/** Heat capacity per oscillator in units of k_B, with t = T / θ. */
const heat = (t: number) => {
  const u = 1 / t;
  const c = (u * u * Math.exp(-u)) / (-Math.expm1(-u)) ** 2;
  return Number.isFinite(c) ? c : 0;
};

const einstein: GroupSpec = {
  id: "einstein",
  title: "Einstein solid",
  script: "§2.8 Einstein model · §3.3 Non-interacting systems · §3.6 Specific heat of a solid",
  x: 0,
  y: 0,
  w: 1480,
  h: 1150,
  plots: [
    {
      id: "einstein-energy",
      title: "Mean energy",
      x: 40,
      y: 130,
      xMax: 2,
      yMax: 2.5,
      xTicks: [0, 0.5, 1, 1.5, 2],
      yTicks: [0, 0.5, 1, 1.5, 2, 2.5],
      curves: [
        { id: "einstein", f: t => 0.5 + nBar(t), style: "einstein", legend: "Einstein model" },
        { id: "classical", f: t => t, style: "classical", legend: "classical" },
        { id: "ground", f: () => 0.5, style: "zero-point", legend: "ground state" },
      ],
      hotspots: [
        { kind: "limit", from: 0, to: 0.28, emphasize: "ground", card: "einstein/energy-low" },
        { kind: "curve", curve: "einstein", at: 0.95, card: "einstein/energy-curve" },
        { kind: "limit", from: 1.35, to: 2, emphasize: "classical", card: "einstein/energy-high" },
      ],
    },
    {
      id: "einstein-heat",
      title: "Heat capacity",
      x: 760,
      y: 130,
      xMax: 2,
      yMax: 1.2,
      xTicks: [0, 0.5, 1, 1.5, 2],
      yTicks: [0, 0.25, 0.5, 0.75, 1],
      curves: [
        { id: "einstein", f: heat, style: "einstein", legend: "Einstein model" },
        { id: "classical", f: () => 1, style: "classical", legend: "classical" },
      ],
      hotspots: [
        { kind: "limit", from: 0, to: 0.2, card: "einstein/heat-low" },
        { kind: "curve", curve: "einstein", at: 0.62, dy: 30, card: "einstein/heat-curve" },
        { kind: "limit", from: 1.35, to: 2, emphasize: "classical", card: "einstein/heat-high" },
      ],
    },
    {
      id: "einstein-dos",
      title: "Density of states of one oscillator",
      x: 40,
      y: 640,
      xMax: 4.4,
      yMax: 1.6,
      xTicks: [0, 1, 2, 3, 4],
      yTicks: [0, 0.5, 1, 1.5],
      curves: [
        { id: "quantized", spikes: [0.5, 1.5, 2.5, 3.5], style: "einstein", legend: "quantized" },
        { id: "classical", f: () => 1, style: "classical", legend: "classical" },
      ],
      hotspots: [
        { kind: "curve", curve: "classical", at: 3, card: "einstein/dos-classical" },
        { kind: "curve", curve: "quantized", at: 1.5, card: "einstein/dos-quantized" },
      ],
    },
  ],
  notes: [{ id: "einstein/recipe", x: 760, y: 640, w: 680, card: "einstein/recipe" }],
};

export const GROUPS: GroupSpec[] = [einstein];

const PLANNED_X = 1560;
const col = (i: number) => PLANNED_X + i * (PLANNED_SIZE.w + 40);
const row = (i: number) => i * (PLANNED_SIZE.h + 40);

export const PLANNED: PlannedGroup[] = [
  { id: "two-state", title: "Two-state system", script: "§2.7 · §3.3", teaser: "Schottky hump", x: col(0), y: row(0) },
  { id: "debye", title: "Debye model", script: "§3.6", teaser: "C ∝ T³ at low temperatures", x: col(1), y: row(0) },
  { id: "molecular-gases", title: "Molecular gases", script: "§3.5", teaser: "Rotations and vibrations freeze out", x: col(0), y: row(1) },
  { id: "black-body", title: "Black-body radiation", script: "§3.7 · §5.3", teaser: "Planck spectrum, Stefan–Boltzmann law", x: col(1), y: row(1) },
  { id: "fermi", title: "Ideal Fermi fluid", script: "§5.4", teaser: "Fermi energy, C ∝ T", x: col(0), y: row(2) },
  { id: "bose", title: "Ideal Bose fluid", script: "§5.5", teaser: "Bose–Einstein condensation", x: col(1), y: row(2) },
  { id: "ideal-gas", title: "Ideal gas", script: "§2.6 · §3.3 · §4.4", teaser: "Equations of state, Gibbs factor 1/N!", x: col(0), y: row(3) },
  { id: "ising", title: "Ising model", script: "§6", teaser: "Phase transitions, mean-field theory", x: col(1), y: row(3) },
];
