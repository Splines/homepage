/**
 * The grid inside a group: up to four slots, two per row, each for a plot or a stack of
 * notes. Positions are group-relative world px.
 */

import type { NoteSpec } from "../topics";

export const SLOT = {
  topLeft: { x: 40, y: 130 },
  topRight: { x: 760, y: 130 },
  bottomLeft: { x: 40, y: 640 },
  bottomRight: { x: 760, y: 640 },
} as const;

/** Heights of a group with one or two rows of slots. */
export const ONE_ROW = 640;
export const TWO_ROWS = 1150;

const NOTE_WIDTH = 680;
const NOTE_PITCH = 172;

/** Notes stacked in a slot, each opening the card with its own id. */
export const notesIn = (slot: { x: number; y: number }, ids: string[]): NoteSpec[] =>
  ids.map((id, i) => ({ id, card: id, x: slot.x, y: slot.y + i * NOTE_PITCH, w: NOTE_WIDTH }));
