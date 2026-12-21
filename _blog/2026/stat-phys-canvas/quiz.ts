/**
 * The questions of one card, asked step by step.
 *
 * A card in index.md (`data-card="<id>"`) is split by `####` marker headings:
 *
 *   (before the first marker: title and script sections, always shown)
 *   #### Question   starts a step, shown once the previous step is answered
 *   #### Hint       (any number) revealed one by one
 *   #### Answer     revealed on request
 *   #### Links      (once, at the end) connections to other topics
 *
 * After the last answer, the reader rates how well they knew it (see ratings.ts).
 */

import { html, nothing } from "lit";

import type { Content } from "./content";
import { getRating, type Rating, RATING_LABELS, RATINGS, setRating } from "./ratings";

interface Step {
  question: Content;
  hints: Content[];
  answer: Content;
}

interface Card {
  head: Content;
  steps: Step[];
  links: Content;
}

/** Splits a card at its marker headings. Works on a copy, so every quiz starts fresh. */
function parse(element: HTMLElement): Card {
  const card: Card = { head: [], steps: [], links: [] };
  let target = card.head;

  for (const node of element.cloneNode(true).childNodes) {
    if (node instanceof Element && node.classList.contains("spc-pill-label")) continue;
    if (!(node instanceof HTMLHeadingElement && node.tagName === "H4")) {
      target.push(node);
      continue;
    }

    const marker = node.textContent.trim().toLowerCase();
    const step = card.steps.at(-1);
    if (marker === "question") {
      card.steps.push({ question: [], hints: [], answer: [] });
      target = card.steps.at(-1)!.question;
    } else if (marker === "hint" && step) {
      target = [];
      step.hints.push(target);
    } else if (marker === "answer" && step) {
      target = step.answer;
    } else if (marker === "links") {
      target = card.links;
    } else {
      console.warn(`stat-phys-canvas: unexpected "#### ${marker}" in`, element);
    }
  }
  return card;
}

/** "Connections" at the end of a card, collapsed until the reader opens it. */
const linksTemplate = (links: Content) => html`
  <details class="spc-links">
    <summary class="spc-links-summary">
      <svg aria-hidden="true" viewBox="0 0 16 16"><path d="M6 3.5 10.5 8 6 12.5" /></svg>
      Connections
    </summary>
    <div class="spc-links-body">${links}</div>
  </details>`;

const answerTemplate = (step: Step) => html`<div class="spc-answer">${step.answer}</div>`;

const hintLabel = (step: Step, i: number) => (step.hints.length > 1 ? `Hint ${i + 1}` : "Hint");

export class Quiz {
  private readonly card: Card;
  /** Steps before this one are answered; it is the current one. */
  private current = 0;
  /** Hints shown, per step. */
  private readonly hints: number[];
  /** The step that just appeared (`steps.length`: the rating), which animates in. */
  private appeared: number | undefined;

  /** `changed` asks for a render; `appeared` tells whether a new step shows up in it. */
  constructor(
    readonly cardId: string,
    element: HTMLElement,
    private readonly changed: (appeared: boolean) => void,
  ) {
    this.card = parse(element);
    this.hints = this.card.steps.map(() => 0);
  }

  private get done() {
    return this.current >= this.card.steps.length;
  }

  template() {
    const { head, steps, links } = this.card;

    return html`
      <div class="spc-head">${head}</div>
      <ol class="spc-steps">
        ${steps.slice(0, this.current + 1).map((step, i) => this.stepTemplate(step, i))}
      </ol>
      ${this.done ? this.ratingTemplate() : nothing}
      ${links.length ? linksTemplate(links) : nothing}
      ${this.done ? nothing : this.showAllTemplate()}`;
  }

  private showAllTemplate() {
    return html`
      <button class="spc-show-all" @click=${this.showAll} type="button">Show everything</button>`;
  }

  private stepTemplate(step: Step, i: number) {
    const count = this.card.steps.length;
    const answered = i < this.current;
    const hints = answered ? step.hints.length : this.hints[i];
    const label = count > 1 ? `Question ${i + 1} of ${count}` : "Question";

    return html`
      <li class="spc-step ${i === this.appeared ? "is-new" : ""}">
        <div class="spc-step-label">${label}</div>
        <div class="spc-question">${step.question}</div>
        ${step.hints.slice(0, hints).map((hint, h) => html`
          <div class="spc-hint">
            <span class="spc-hint-label">${hintLabel(step, h)}</span>
            ${hint}
          </div>`)}
        ${answered ? answerTemplate(step) : this.actionsTemplate(step, i)}
      </li>`;
  }

  /** "Hint" (while there are hints left) and "Show answer". */
  private actionsTemplate(step: Step, i: number) {
    const shown = this.hints[i];
    const showHint = () => {
      this.showHint(i);
    };
    const hint = html`
      <button @click=${showHint} type="button">${hintLabel(step, shown)}</button>`;

    return html`
      <div class="spc-actions">
        ${shown < step.hints.length ? hint : nothing}
        <button class="spc-answer-button" @click=${this.answer} type="button">Show answer</button>
      </div>`;
  }

  private ratingTemplate() {
    const rating = getRating(this.cardId);

    return html`
      <div class="spc-rate ${this.appeared === this.card.steps.length ? "is-new" : ""}">
        <p>How well did you know this?</p>
        <div class="spc-rate-buttons">
          ${RATINGS.map(r => html`
            <button
              aria-pressed=${r === rating}
              class="spc-rate-${r}"
              @click=${() => { this.rate(r === rating ? undefined : r); }}
              type="button"
            >${RATING_LABELS[r]}</button>`)}
        </div>
      </div>`;
  }

  private showHint(step: number) {
    this.hints[step]++;
    this.changed(false);
  }

  private readonly answer = () => {
    this.appeared = ++this.current;
    this.changed(true);
  };

  private readonly showAll = () => {
    this.current = this.card.steps.length;
    this.appeared = undefined;
    this.changed(false);
  };

  private rate(rating: Rating | undefined) {
    setRating(this.cardId, rating);
    this.changed(false);
  }
}
