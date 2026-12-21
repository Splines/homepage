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
import { fittedHeight } from "./groups/slots";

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

/** A group as `groups/` defines it: the layout below places it and fits its height. */
export type GroupContent = Omit<GroupSpec, "x" | "y" | "w" | "h">;

/** A topic that is not on the canvas yet: a dashed frame, so that links can point to it. */
export interface PlannedGroup {
  id: string;
  title: string;
  script: string;
  teaser: string;
  x: number;
  y: number;
}

/** The title of a cluster of groups, e.g. one ensemble, above its first group. */
export interface Heading {
  title: string;
  subtitle: string;
  x: number;
  y: number;
  w: number;
  /** Off the main thread of the course. */
  side?: boolean;
}

export const PLANNED_SIZE = { w: 460, h: 220 };

// --- Layout ------------------------------------------------------------------------------

const GROUP_WIDTH = 1480;
const GAP = 120;
/** Between the main columns and the side column. */
const SIDE_GAP = 480;
const HEADING_HEIGHT = 170;

const { einstein, debye, molecularGases, blackBody } = canonical;
const { equilibrium, idealGas, twoState, polymer } = microcanonical;
const { grandCanonical, fermi, bose } = quantum;

type HeadingContent = Omit<Heading, "x" | "y" | "w" | "side">;
type PlannedContent = Omit<PlannedGroup, "x" | "y">;
type Item = HeadingContent | GroupContent | PlannedContent;

const ising: PlannedContent = {
  id: "ising",
  title: "Ising model",
  script: "§6",
  teaser: "Phase transitions, mean-field theory",
};

/**
 * The main columns, read left to right and each top to bottom: one cluster per ensemble,
 * after the foundations and before the quantum fluids.
 */
const MAIN: Item[][] = [
  [
    { title: "Foundations", subtitle: "Probability, equilibrium, equipartition" },
    probability,
    equilibrium,
  ],
  [{ title: "Microcanonical ensemble", subtitle: "§2: fixed E, V, N" }, idealGas, twoState],
  [{ title: "Canonical ensemble", subtitle: "§3: fixed T, V, N" }, einstein, debye, ising],
  [
    { title: "Grandcanonical ensemble", subtitle: "§4: fixed T, V, μ" },
    grandCanonical,
    { title: "Quantum fluids", subtitle: "§5: Fermi–Dirac and Bose–Einstein statistics" },
    fermi,
    bose,
  ],
];

/** Right of the main columns, apart: applications the course touched on only briefly. */
const SIDE: Item[] = [
  { title: "Further topics", subtitle: "Applications, less in focus in the course" },
  polymer,
  molecularGases,
  blackBody,
];

export const GROUPS: GroupSpec[] = [];
export const PLANNED: PlannedGroup[] = [];
export const HEADINGS: Heading[] = [];

/** Stacks the items of a column at `x`, each `GAP` below the previous. */
function stack(items: Item[], x: number, side = false) {
  let y = 0;
  for (const item of items) {
    if ("plots" in item) {
      const h = fittedHeight(item);
      GROUPS.push({ ...item, x, y, w: GROUP_WIDTH, h });
      y += h + GAP;
    } else if ("teaser" in item) {
      PLANNED.push({ ...item, x, y });
      y += PLANNED_SIZE.h + GAP;
    } else {
      HEADINGS.push({ ...item, x, y: y === 0 ? 0 : y + GAP, w: GROUP_WIDTH, side });
      y += (y === 0 ? 0 : GAP) + HEADING_HEIGHT;
    }
  }
}

const column = (i: number) => i * (GROUP_WIDTH + GAP);
MAIN.forEach((items, i) => {
  stack(items, column(i));
});
stack(SIDE, column(MAIN.length) - GAP + SIDE_GAP, true);
