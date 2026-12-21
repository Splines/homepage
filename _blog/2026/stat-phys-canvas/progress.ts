/** "Your progress" in the intro: the ratings so far, and links to cards worth another look. */

import { html, nothing } from "lit";
import { repeat } from "lit/directives/repeat.js";

import { cardIds, cardTitle } from "./content";
import { getRating, RATING_LABELS, RATINGS } from "./ratings";

/** Made once, so that renders move these nodes around instead of copying them again. */
const titles = new Map(cardIds.map(id => [id, cardTitle(id)]));

const comma = (i: number) => (i ? ", " : "");

export function progressTemplate() {
  const counts = RATINGS.map(r => cardIds.filter(id => getRating(id) === r).length);
  const rated = counts.reduce((a, b) => a + b, 0);
  const revisit = cardIds.filter(id => getRating(id) !== undefined && getRating(id) !== "knew");

  const breakdown = RATINGS.map((r, i) => html`${comma(i)}<span
    class="spc-dot-inline" data-rating=${r}></span>${counts[i]} ${RATING_LABELS[r].toLowerCase()}`);
  const links = repeat(revisit, id => id, (id, i) => html`${comma(i)}<a
    href="#spc:card/${id}">${titles.get(id)}</a>`);

  return html`
    <div class="spc-progress">
      <p>
        <strong>Your progress:</strong>
        ${rated} of ${cardIds.length} cards rated${rated ? html` (${breakdown})` : nothing}
      </p>
      ${revisit.length ? html`<p>Worth another look: ${links}</p>` : nothing}
    </div>`;
}
