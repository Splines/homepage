/**
 * Keeps the translated quotes of a page (see `_plugins/translated_quotes.rb`) in sync:
 * choosing a language in one quote shows it in all others.
 */

const QUOTE_SELECTOR = ".translated-quote";
const RADIO_SELECTOR = ".translated-quote-languages input[type=radio]";

/**
 * Rounds each quote's height up to whole device pixels. Otherwise, switching a quote
 * changes its height by a fraction of a pixel (e.g. one line of 28.5px), the scroll
 * correction can't make up for it, and all text on screen snaps differently to the
 * pixel grid, so line spacings visibly change by a pixel.
 */
function roundHeights() {
  const quotes = [...document.querySelectorAll<HTMLElement>(QUOTE_SELECTOR)];
  // Reset, measure and set in separate passes to avoid a layout per quote.
  for (const quote of quotes) quote.style.minHeight = "";
  const heights = quotes.map(quote => quote.getBoundingClientRect().height);
  const dpr = window.devicePixelRatio;
  quotes.forEach((quote, i) => {
    // The tolerance keeps heights already on the grid from being rounded up.
    quote.style.minHeight = `${Math.ceil(heights[i] * dpr - 1e-3) / dpr}px`;
  });
}

/**
 * Switches all quotes to the chosen language, keeping the clicked quote in place on
 * screen while quotes above it change their height.
 */
function onChange(event: Event) {
  const changed = event.target;
  if (!(changed instanceof HTMLInputElement) || !changed.matches(RADIO_SELECTOR)) return;

  const top = changed.getBoundingClientRect().top;
  for (const radio of document.querySelectorAll<HTMLInputElement>(RADIO_SELECTOR)) {
    if (radio.value === changed.value) radio.checked = true;
  }
  roundHeights();
  window.scrollBy({ top: changed.getBoundingClientRect().top - top, behavior: "instant" });
}

document.addEventListener("change", onChange);

document.addEventListener("DOMContentLoaded", () => {
  // Fires once initially and whenever line breaks change (width, web fonts).
  const observer = new ResizeObserver(roundHeights);
  for (const quote of document.querySelectorAll(QUOTE_SELECTOR)) {
    for (const child of quote.children) observer.observe(child);
  }
  // Zooming changes the device pixel ratio, maybe without any size change.
  window.addEventListener("resize", roundHeights);
});
