/**
 * What the canvas shows and where: topic groups, their plots and the hotspots on them.
 *
 * Geometry only. Every hotspot names a card (`data-card="..."` in index.md), which holds the
 * questions, hints and answers. Coordinates are world pixels (at zoom 1, one world pixel is
 * one CSS pixel). Group-relative for plots and notes. The groups themselves live in
 * `groups/`, one file per part of the script; this file lays them out in reading order.
 */

import { canonical } from "./groups/canonical";
import { microcanonical } from "./groups/microcanonical";
import { probability } from "./groups/probability";
import { quantum } from "./groups/quantum";

/**
 * How a curve is drawn: `main` (solid blue) for the model of the plot, `alt` (solid plum) for
 * a second model, `dashed` (dashed blue) for an approximation or a variant, `classical`
 * (dashed orange) for the classical result, `guide` (dotted) for levels and asymptotes.
 */
export type CurveStyle = "main" | "alt" | "dashed" | "classical" | "guide";

export interface Curve {
  /** Key for hotspots that emphasize this curve. */
  id: string;
  style: CurveStyle;
  /** Plain legend text, shown in the card header. Should not give away an answer. */
  legend: string;
  /** A function graph, sampled over the x range... */
  f?: (x: number) => number;
  /** ...or vertical spikes (Dirac deltas) at these x values, drawn as arrows... */
  spikes?: number[];
  /** ...or discrete values `[x, y]`, drawn as stems with a dot. */
  stems?: [number, number][];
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
  /** The x range, from `xMin` (default 0) to `xMax`, on a logarithmic axis if `xLog`. */
  xMin?: number;
  xMax: number;
  xLog?: boolean;
  /** The y range, from `yMin` (default 0) to `yMax`, on a logarithmic axis if `yLog`. */
  yMin?: number;
  yMax: number;
  yLog?: boolean;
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

/** A group as `groups/` defines it: the layout below places it. */
export type GroupContent = Omit<GroupSpec, "x" | "y" | "w">;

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

// --- Layout ------------------------------------------------------------------------------

const GROUP_WIDTH = 1480;
const GAP = 120;

const { einstein, debye, molecularGases, blackBody } = canonical;
const { equilibrium, idealGas, twoState, polymer } = microcanonical;
const { grandCanonical, fermi, bose } = quantum;

/** Rows of groups in the order of the script, read left to right and top to bottom. */
const ROWS: GroupContent[][] = [
  [probability, equilibrium, idealGas, twoState],
  [polymer, einstein, debye, molecularGases],
  [blackBody, grandCanonical, fermi, bose],
];

const rowHeight = (row: GroupContent[]) => Math.max(...row.map(g => g.h));
const rowTops = ROWS.map((_, i) =>
  ROWS.slice(0, i).reduce((top, row) => top + rowHeight(row) + GAP, 0));
const column = (i: number) => i * (GROUP_WIDTH + GAP);

export const GROUPS: GroupSpec[] = ROWS.flatMap((row, i) =>
  row.map((g, j) => ({ ...g, x: column(j), y: rowTops[i], w: GROUP_WIDTH })));

const belowLastRow = rowTops.at(-1)! + rowHeight(ROWS.at(-1)!) + GAP;

export const PLANNED: PlannedGroup[] = [
  {
    id: "ising",
    title: "Ising model",
    script: "§6",
    teaser: "Phase transitions, mean-field theory",
    x: column(0),
    y: belowLastRow,
  },
];
