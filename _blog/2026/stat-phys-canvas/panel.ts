/**
 * The side panel next to a plot: asks the questions of one card step by step.
 *
 * A card in index.md is a `<section data-card="...">` whose content is split by `####`
 * marker headings:
 *
 *   (anything before the first marker: title, script sections; always shown)
 *   #### Question   starts a new step; its text is shown right away
 *   #### Hint       (any number) revealed one by one on request
 *   #### Answer     revealed on request; then the next question appears
 *   #### Links      (once, at the end) connections to other topics, always shown
 *
 * After the last answer, the panel asks how well the reader knew it (see ratings.ts).
 * The panel lives in world space, so it moves and zooms with the canvas.
 */

import type { Camera } from "./camera";
import { getRating, RATING_LABELS, RATINGS, setRating } from "./ratings";

interface Step {
  question: Node[];
  hints: Node[][];
  answer: Node[];
}

interface Parsed {
  head: Node[];
  steps: Step[];
  links: Node[];
}

function parse(source: HTMLElement): Parsed {
  const parsed: Parsed = { head: [], steps: [], links: [] };
  let target = parsed.head;
  for (const node of [...source.cloneNode(true).childNodes]) {
    // Shown on the pill, not in the panel.
    if (node instanceof Element && node.classList.contains("spc-pill-label")) continue;
    if (node instanceof HTMLHeadingElement && node.tagName === "H4") {
      const marker = node.textContent.trim().toLowerCase();
      const step = parsed.steps.at(-1);
      if (marker === "question") {
        const next: Step = { question: [], hints: [], answer: [] };
        parsed.steps.push(next);
        target = next.question;
      } else if (marker === "hint" && step) {
        step.hints.push([]);
        target = step.hints.at(-1)!;
      } else if (marker === "answer" && step) {
        target = step.answer;
      } else if (marker === "links") {
        target = parsed.links;
      } else {
        console.warn(`stat-phys-canvas: unknown marker "#### ${marker}" in`, source);
      }
      continue;
    }
    target.push(node);
  }
  return parsed;
}

const el = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  children: (Node | string)[] = [],
) => {
  const e = document.createElement(tag);
  e.className = className;
  e.append(...children);
  return e;
};

const button = (className: string, label: string, onClick: () => void) => {
  const b = el("button", className, [label]);
  b.type = "button";
  b.addEventListener("click", (e) => {
    // Mouse clicks should not leave focus behind, or Space (pan) would press the button again.
    if (e.detail > 0) b.blur();
    onClick();
  });
  return b;
};

export class Panel {
  readonly el = el("aside", "spc-panel");
  cardId: string | undefined;
  private anchor: HTMLElement | undefined;
  private readonly closeListeners: (() => void)[] = [];

  constructor(private readonly world: HTMLElement, private readonly camera: Camera) {
    this.el.hidden = true;
    this.el.setAttribute("aria-live", "polite");
    world.append(this.el);
  }

  onClose(listener: () => void) {
    this.closeListeners.push(listener);
  }

  /** Opens the card next to `anchor` (a plot card or note), replacing any open card. */
  open(cardId: string, anchor: HTMLElement) {
    const source = document.querySelector<HTMLElement>(`[data-card="${cardId}"]`);
    if (!source) {
      console.warn(`stat-phys-canvas: no card "${cardId}" in index.md`);
      return;
    }
    if (this.cardId) this.close();
    this.cardId = cardId;
    this.anchor = anchor;
    this.render(parse(source));

    const rect = this.camera.worldRect(anchor);
    this.el.style.left = `${rect.x + rect.w + 24}px`;
    this.el.style.top = `${rect.y}px`;
    this.el.hidden = false;
    anchor.classList.add("is-focused");
    this.world.classList.add("has-focus");
    this.frame();
  }

  close() {
    if (!this.cardId) return;
    this.el.hidden = true;
    this.el.replaceChildren();
    this.anchor?.classList.remove("is-focused");
    this.world.classList.remove("has-focus");
    this.cardId = undefined;
    this.anchor = undefined;
    for (const listener of this.closeListeners) listener();
  }

  /** Moves the camera to show the anchor and the panel side by side. */
  private frame() {
    const a = this.camera.worldRect(this.anchor!);
    const p = this.camera.worldRect(this.el);
    const x = a.x;
    const y = Math.min(a.y, p.y);
    const w = p.x + p.w - x;
    // Long panels: fit the anchor's height, the rest is a wheel away.
    const h = Math.max(a.h, Math.min(p.h, a.h * 1.3));
    // Extra room at the top for the back button.
    const k = this.camera.fitZoom({ x, y, w, h: h + 40 }, 40, 1.4);
    const top = y - 80 / k;
    this.camera.flyTo(x + w / 2, top + this.camera.height / k / 2, k);
  }

  private render({ head, steps, links }: Parsed) {
    const close = button("spc-close", "×", () => {
      this.close();
    });
    close.setAttribute("aria-label", "Close");

    const rate = this.renderRating();
    rate.hidden = steps.length > 0;
    let revealingAll = false;

    const list = el("ol", "spc-steps");
    const items = steps.map((step, i) => this.renderStep(step, i, steps.length, () => {
      const next = items[i + 1] ?? rate;
      next.hidden = false;
      if (revealingAll) return;
      next.classList.add("is-new");
      requestAnimationFrame(() => {
        this.camera.reveal(this.camera.worldRect(next));
      });
    }));
    for (const [i, item] of items.entries()) item.hidden = i > 0;
    list.append(...items);

    const showAll = button("spc-show-all", "Show everything", () => {
      revealingAll = true;
      // In order, as each answer unhides the next step.
      for (const b of this.el.querySelectorAll<HTMLButtonElement>(".spc-answer-button")) b.click();
      showAll.remove();
    });

    this.el.replaceChildren(
      close,
      el("div", "spc-head", head),
      list,
      rate,
      ...(links.length ? [this.renderLinks(links)] : []),
      showAll,
    );
  }

  /** "Connections" at the end of a card, collapsed until the reader opens it. */
  private renderLinks(links: Node[]) {
    const summary = el("summary", "spc-links-summary");
    // Chevron that points right when collapsed, down when open.
    summary.innerHTML = "<svg viewBox=\"0 0 16 16\" aria-hidden=\"true\">"
      + "<path d=\"M6 3.5 10.5 8 6 12.5\"/></svg>";
    summary.append("Connections");
    return el("details", "spc-links", [summary, el("div", "spc-links-body", links)]);
  }

  private renderStep(step: Step, index: number, count: number, onAnswered: () => void) {
    const item = el("li", "spc-step");
    const label = count > 1 ? `Question ${index + 1} of ${count}` : "Question";
    const hints = step.hints.map((hint, i) => {
      const box = el("div", "spc-hint", [
        el("span", "spc-hint-label", [step.hints.length > 1 ? `Hint ${i + 1}` : "Hint"]),
        ...hint,
      ]);
      box.hidden = true;
      return box;
    });
    const answer = el("div", "spc-answer", step.answer);
    answer.hidden = true;

    const actions = el("div", "spc-actions");
    let shownHints = 0;
    const hintButton = button("spc-reveal spc-hint-button", "", () => {
      hints[shownHints].hidden = false;
      shownHints++;
      updateHintButton();
    });
    const updateHintButton = () => {
      hintButton.hidden = shownHints >= hints.length;
      hintButton.textContent = hints.length > 1 ? `Hint ${shownHints + 1}` : "Hint";
    };
    updateHintButton();
    const answerButton = button("spc-reveal spc-answer-button", "Show answer", () => {
      for (const hint of hints) hint.hidden = false;
      answer.hidden = false;
      actions.remove();
      item.classList.add("is-answered");
      onAnswered();
    });
    actions.append(hintButton, answerButton);

    item.append(
      el("div", "spc-step-label", [label]),
      el("div", "spc-question", step.question),
      ...hints,
      actions,
      answer,
    );
    return item;
  }

  private renderRating() {
    const card = this.cardId!;
    const box = el("div", "spc-rate", [el("p", "", ["How well did you know this?"])]);
    const row = el("div", "spc-rate-buttons");
    const buttons = RATINGS.map((rating) => {
      const b = button(`spc-rate-${rating}`, RATING_LABELS[rating], () => {
        setRating(card, getRating(card) === rating ? undefined : rating);
        update();
      });
      return { rating, b };
    });
    const update = () => {
      for (const { rating, b } of buttons) {
        b.setAttribute("aria-pressed", String(getRating(card) === rating));
      }
    };
    update();
    row.append(...buttons.map(({ b }) => b));
    box.append(row);
    return box;
  }
}
