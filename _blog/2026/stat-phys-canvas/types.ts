/**
 * The vocabulary of the canvas: plots with their curves and hotspots, notes, groups and
 * clusters. `groups/` writes the content in these terms, `topics.ts` places it.
 *
 * Geometry only, the words are in index.md. Coordinates are world px (at zoom 1, one world
 * pixel is one CSS pixel), and relative to the group for plots and notes.
 */

import type { Rect } from "./canvas/camera";

/**
 * How a curve is drawn: `main` (solid blue) for the model of the plot, `alt` (solid plum) for
 * a second model, `dashed` (dashed blue) for an approximation or a variant, `classical`
 * (dashed orange) for the classical result, `guide` (dotted) for levels and asymptotes.
 */
export type CurveStyle = "main" | "alt" | "dashed" | "classical" | "guide";

export type Curve = {
  /** Key for hotspots that emphasize this curve. */
  id: string;
  style: CurveStyle;
  /** Plain legend text, shown in the card header. Should not give away an answer. */
  legend: string;
} & (
  /** A function graph, sampled over the x range... */
  | { f: (x: number) => number }
  /** ...or vertical spikes (Dirac deltas) at these x values, drawn as arrows... */
  | { spikes: number[] }
  /** ...or discrete values `[x, y]`, drawn as stems with a dot. */
  | { stems: [number, number][] }
);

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

/**
 * Notes stacked at a group-relative position. Each is a text block from index.md
 * (`data-note="<id>"`) whose button opens the card with the same id.
 */
export interface NoteStack {
  x: number;
  y: number;
  ids: string[];
}

export interface GroupContent {
  id: string;
  title: string;
  /** Script sections, shown below the title. */
  script: string;
  plots: PlotSpec[];
  notes: NoteStack[];
}

/** A topic that is not on the canvas yet: a dashed frame, so that links can point to it. */
export interface PlannedContent {
  id: string;
  title: string;
  script: string;
  teaser: string;
}

/** Groups under a common heading, e.g. one ensemble. */
export interface Cluster {
  /** The subtitle of its heading is `[data-heading="<id>"]` in index.md. */
  id: string;
  title: string;
  groups: GroupContent[];
  planned?: PlannedContent[];
}

export type Group = GroupContent & Rect;
export type PlannedGroup = PlannedContent & Rect;

export interface Heading {
  id: string;
  title: string;
  x: number;
  y: number;
  w: number;
  /** Off the main thread of the course. */
  side: boolean;
}
