/**
 * The grid inside a group: up to four slots, two per row, each for a plot or a stack of
 * notes. Positions are group-relative world px.
 */

import type { GroupContent, NoteStack } from "../types";

export const SLOT = {
  topLeft: { x: 40, y: 130 },
  topRight: { x: 760, y: 130 },
  bottomLeft: { x: 40, y: 640 },
  bottomRight: { x: 760, y: 640 },
} as const;

/**
 * Rendered heights, world px: a plot card, and a note whose question fits on one line. A note
 * with a longer question pushes the ones below it down, into the padding of the group.
 */
const PLOT_HEIGHT = 448;
const NOTE_HEIGHT = 155;
/** Between stacked notes, as in `.spc-note-stack` (world.css). */
const NOTE_GAP = 17;
const BOTTOM_PADDING = 63;

const stackHeight = ({ ids }: NoteStack) => ids.length * (NOTE_HEIGHT + NOTE_GAP) - NOTE_GAP;

/** The height of a group that just holds its plots and notes. */
export const fittedHeight = ({ plots, notes }: Pick<GroupContent, "plots" | "notes">) =>
  Math.max(...plots.map(p => p.y + PLOT_HEIGHT), ...notes.map(n => n.y + stackHeight(n)))
  + BOTTOM_PADDING;
