/**
 * How well the reader knew a card, kept in localStorage so that it survives reloads.
 * Hotspot pills show it as a colored dot, the intro card sums it up.
 */

export const RATINGS = ["knew", "partly", "not-yet"] as const;
export type Rating = typeof RATINGS[number];

export const RATING_LABELS: Record<Rating, string> = {
  "knew": "Knew it",
  "partly": "Partly",
  "not-yet": "Not yet",
};

const KEY = "stat-phys-canvas:ratings";
const listeners: (() => void)[] = [];

function load(): Record<string, Rating> {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return typeof parsed === "object" && parsed !== null ? parsed as Record<string, Rating> : {};
  } catch {
    return {};
  }
}

const ratings = new Map(Object.entries(load()));

export function getRating(card: string): Rating | undefined {
  return ratings.get(card);
}

export function setRating(card: string, rating: Rating | undefined) {
  if (rating) ratings.set(card, rating);
  else ratings.delete(card);
  try {
    localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(ratings)));
  } catch {
    // Private mode or full storage: keep the ratings for this visit only.
  }
  for (const listener of listeners) listener();
}

export function onRatingsChange(listener: () => void) {
  listeners.push(listener);
}
