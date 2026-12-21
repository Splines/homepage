/**
 * The words of the canvas: what index.md renders into the hidden `#canvas-source`, math
 * included (KaTeX runs at build time). The only module that reads it.
 */

const source = document.getElementById("canvas-source")!;

/** Child nodes of an element in index.md. Lit renders them as they are. */
export type Content = (Node | string)[];

const missing = (what: string): Content => {
  console.warn(`stat-phys-canvas: missing ${what} in index.md`);
  return ["?"];
};

/** A copy of the content of the first element matching `selector`. */
export function contentOf(selector: string): Content {
  const el = source.querySelector(selector);
  return el ? [...el.cloneNode(true).childNodes] : missing(selector);
}

/**
 * The content of an element that is shown once on the canvas (intro, notes): moved out of
 * index.md instead of copied, so that ids stay unique.
 */
export function takeContent(selector: string): Content {
  const el = source.querySelector(selector);
  return el ? [...el.childNodes] : missing(selector);
}

/** The element of a card (`data-card="<id>"`), to be parsed by `quiz.ts`. */
export function cardElement(id: string): HTMLElement | undefined {
  const el = source.querySelector<HTMLElement>(`[data-card="${id}"]`) ?? undefined;
  if (!el) missing(`card "${id}"`);
  return el;
}

/** The ids of all cards, in the order of index.md. */
export const cardIds: readonly string[] = [
  ...source.querySelectorAll<HTMLElement>("[data-card]"),
].map(card => card.dataset.card!);

export const cardTitle = (id: string) => contentOf(`[data-card="${id}"] h3`);
export const pillLabel = (card: string) => contentOf(`[data-card="${card}"] .spc-pill-label`);
export const axisLabel = (plot: string, axis: "x" | "y") =>
  contentOf(`.spc-axis-labels[data-plot="${plot}"] .spc-${axis}-label`);
export const noteContent = (id: string) => takeContent(`[data-note="${id}"]`);
export const headingContent = (id: string) => takeContent(`[data-heading="${id}"]`);
export const introContent = () => takeContent(".spc-intro");
