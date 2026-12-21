/**
 * The side panel that shows a card's quiz next to its anchor (a plot or note).
 *
 * Layouts, picked by the room on screen:
 * - side: in world space, right of the anchor (wide screens)
 * - below: in world space, below the anchor (e.g. tablets in portrait)
 * - sheet-bottom / sheet-side: docked to the bottom / right edge of the screen (phones in
 *   portrait / landscape), with the anchor framed in the rest of the screen
 */

import { html, nothing, render } from "lit";

import { type Camera, reducedMotion } from "./canvas/camera";
import { cardElement } from "./content";
import { Quiz } from "./quiz";

type Layout = "side" | "below" | "sheet-bottom" | "sheet-side";

/** Width of the panel in world px, as in the CSS. */
const PANEL_WIDTH = 500;
/** World px between anchor and panel. */
const GAP = 24;
/** Below this zoom, text in world space is too small to read comfortably. */
const READABLE_ZOOM = 0.75;
const MAX_ZOOM = 1.4;
/** Screen px kept free at the top for the back button. */
const TOP_CHROME = 64;

interface Opened {
  quiz: Quiz;
  /** The plot or note that the panel is next to. */
  anchor: HTMLElement;
  /** What opened the panel by keyboard: gets the focus back when the panel closes. */
  returnFocus: HTMLElement | undefined;
}

/** The focused element if it was reached by keyboard. */
function keyboardFocus() {
  const focused = document.activeElement;
  return focused instanceof HTMLElement && focused.matches(":focus-visible") ? focused : undefined;
}

export class Panel {
  private readonly el = document.createElement("aside");
  private opened: Opened | undefined;
  private layout: Layout = "side";

  /** `onChange` runs after the panel opens or closes. */
  constructor(
    private readonly world: HTMLElement,
    private readonly camera: Camera,
    private readonly onChange: () => void,
  ) {
    this.el.className = "spc-panel";
    this.el.hidden = true;
    this.el.tabIndex = -1;
    this.el.setAttribute("aria-label", "Quiz");
    this.el.setAttribute("aria-live", "polite");
    world.append(this.el);

    // Rotating a phone may call for another layout. Height-only changes (mobile browsers
    // showing or hiding their address bar) keep it, so the camera doesn't jump around.
    let width = camera.width;
    let frame = 0;
    window.addEventListener("resize", () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!this.opened || camera.width === width) return;
        width = camera.width;
        this.place(this.opened.anchor);
        this.frame(this.opened.anchor);
      });
    });
  }

  /** The id of the open card. */
  get cardId() {
    return this.opened?.quiz.cardId;
  }

  /** Opens a card next to `anchor`, in place of any open card. */
  open(cardId: string, anchor: HTMLElement) {
    const element = cardElement(cardId);
    if (!element) return;

    const quiz = new Quiz(cardId, element, (appeared) => {
      this.render();
      if (appeared) this.reveal(this.el.querySelector(".is-new")!);
    });
    const focused = keyboardFocus();
    // A link inside the panel goes away with its card, so keep what opened the panel first.
    const returnFocus = this.el.contains(document.activeElement)
      ? this.opened?.returnFocus
      : focused;
    this.opened = { quiz, anchor, returnFocus };
    this.render();
    this.place(anchor);
    this.el.hidden = false;
    this.el.scrollTop = 0;
    if (focused) this.el.focus({ preventScroll: true });
    this.onChange();
    this.frame(anchor);
  }

  readonly close = () => {
    if (!this.opened) return;
    const { returnFocus } = this.opened;
    const hadFocus = this.el.contains(document.activeElement);
    this.opened = undefined;
    this.el.hidden = true;
    this.render();
    if (hadFocus) returnFocus?.focus({ preventScroll: true });
    this.onChange();
  };

  private render() {
    const content = this.opened && html`
      <button aria-label="Close" class="spc-close" @click=${this.close} type="button">×</button>
      ${this.opened.quiz.template()}`;
    const hadFocus = this.el.contains(document.activeElement);
    render(content ?? nothing, this.el);
    // "Show answer" goes away when pressed: stay in the panel instead of starting over at the
    // top of the page.
    if (hadFocus && !this.el.contains(document.activeElement)) {
      this.el.focus({ preventScroll: true });
    }
  }

  private get docked() {
    return this.layout === "sheet-bottom" || this.layout === "sheet-side";
  }

  /** Picks the layout for the anchor and screen, and puts the panel there. */
  private place(anchor: HTMLElement) {
    const a = this.camera.worldRect(anchor);
    const fits = (w: number, h: number) =>
      this.camera.fitZoom({ x: 0, y: 0, w, h: h + 40 }, 40, MAX_ZOOM) >= READABLE_ZOOM;
    if (fits(a.w + GAP + PANEL_WIDTH, a.h)) this.layout = "side";
    // Below: the anchor and at least the first question.
    else if (fits(Math.max(a.w, PANEL_WIDTH), a.h + GAP + 160)) this.layout = "below";
    else this.layout = this.camera.width > this.camera.height ? "sheet-side" : "sheet-bottom";

    this.el.classList.toggle("is-docked", this.docked);
    this.el.classList.toggle("is-docked-bottom", this.layout === "sheet-bottom");
    this.el.classList.toggle("is-docked-side", this.layout === "sheet-side");
    // A docked sheet goes outside the viewport, so it scrolls natively and the canvas input
    // leaves it alone. Moving restarts its animation, hence only when needed.
    const parent = this.docked ? document.body : this.world;
    if (this.el.parentElement !== parent) parent.append(this.el);
    if (this.docked) {
      this.el.style.left = this.el.style.top = this.el.style.width = "";
      return;
    }

    const below = this.layout === "below";
    // Below a wider anchor, the panel takes its width, so both line up.
    this.el.style.width = below && a.w > PANEL_WIDTH ? `${a.w}px` : "";
    this.el.style.left = `${below ? a.x : a.x + a.w + GAP}px`;
    this.el.style.top = `${below ? a.y + a.h + GAP : a.y}px`;
  }

  /** Moves the camera to show the anchor together with the panel. */
  private frame(anchor: HTMLElement) {
    const a = this.camera.worldRect(anchor);
    const { width, height } = this.camera;

    if (this.docked) {
      // A bottom sheet counts at its full height, so the anchor stays put as the sheet grows.
      const bottom = this.layout === "sheet-bottom";
      const sheet = bottom
        ? Math.min(height, parseFloat(getComputedStyle(this.el).maxHeight) || height / 2)
        : this.el.offsetWidth;
      const region = {
        x: 0,
        y: TOP_CHROME,
        w: bottom ? width : width - sheet,
        h: height - TOP_CHROME - (bottom ? sheet : 0),
      };
      this.camera.fit(a, { padding: 12, maxZoom: MAX_ZOOM, region });
      return;
    }

    const p = this.camera.worldRect(this.el);
    const x = Math.min(a.x, p.x);
    const y = Math.min(a.y, p.y);
    const w = Math.max(a.x + a.w, p.x + p.w) - x;
    // Long panels: the anchor and the beginning of the panel, the rest is a scroll away.
    const h = this.layout === "below"
      ? a.h + GAP + Math.min(p.h, a.h * 0.6)
      : Math.max(a.h, Math.min(p.h, a.h * 1.3));
    const k = this.camera.fitZoom({ x, y, w, h: h + 40 }, 40, MAX_ZOOM);
    this.camera.fitTop({ x, y, w, h }, k, 80);
  }

  /** Brings a new step into view: pans the canvas, or scrolls a docked sheet. */
  private reveal(element: HTMLElement) {
    if (!this.docked) {
      this.camera.reveal(this.camera.worldRect(element));
      return;
    }

    const panel = this.el.getBoundingClientRect();
    const r = element.getBoundingClientRect();
    const margin = 16;
    let dy = 0;
    if (r.bottom > panel.bottom - margin) dy = r.bottom - panel.bottom + margin;
    if (r.top - dy < panel.top + margin) dy = r.top - panel.top - margin;
    if (Math.abs(dy) < 1) return;
    this.el.scrollBy({ top: dy, behavior: reducedMotion() ? "instant" : "smooth" });
  }
}
