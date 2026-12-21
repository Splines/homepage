/**
 * The grid inside a group: up to four slots, two per row, each for a plot or a stack of
 * notes. Positions are group-relative world px.
 */

import type { NoteSpec, PlotSpec } from "../topics";

export const SLOT = {
  topLeft: { x: 40, y: 130 },
  topRight: { x: 760, y: 130 },
  bottomLeft: { x: 40, y: 640 },
  bottomRight: { x: 760, y: 640 },
} as const;

/** Rendered heights, world px: a plot card, and a note whose question fits on one line. */
const PLOT_HEIGHT = 447;
const NOTE_HEIGHT = 152;
const BOTTOM_PADDING = 64;

const NOTE_WIDTH = 680;
const NOTE_PITCH = 172;

/** Notes stacked in a slot, each opening the card with its own id. */
export const notesIn = (slot: { x: number; y: number }, ids: string[]): NoteSpec[] =>
  ids.map((id, i) => ({ id, card: id, x: slot.x, y: slot.y + i * NOTE_PITCH, w: NOTE_WIDTH }));

/** The height of a group that just holds its plots and notes. */
export const fittedHeight = ({ plots, notes }: { plots: PlotSpec[]; notes: NoteSpec[] }) =>
  Math.max(...plots.map(p => p.y + PLOT_HEIGHT), ...notes.map(n => n.y + NOTE_HEIGHT))
  + BOTTOM_PADDING;
