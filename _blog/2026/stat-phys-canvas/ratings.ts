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

const isRating = (value: unknown): value is Rating =>
  (RATINGS as readonly unknown[]).includes(value);

/** The stored ratings by card id, without anything that is not one. */
function load(): Map<string, Rating> {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    const entries = Object.entries(parsed ?? {});
    return new Map(entries.filter((e): e is [string, Rating] => isRating(e[1])));
  } catch {
    return new Map();
  }
}

let ratings = load();

const notify = () => {
  for (const listener of listeners) listener();
};

// Another tab rated a card: take it over, or the next rating in this tab would drop it.
window.addEventListener("storage", (e) => {
  if (e.key !== KEY && e.key !== null) return;
  ratings = load();
  notify();
});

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
  notify();
}

export function onRatingsChange(listener: () => void) {
  listeners.push(listener);
}
