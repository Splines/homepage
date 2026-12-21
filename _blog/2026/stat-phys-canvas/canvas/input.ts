/**
 * Mouse, touch and keyboard navigation, modeled after Photoshop and Figma:
 *
 * - drag (left or middle button) pans, except inside a side panel, where it selects text;
 *   one finger pans everywhere
 * - hold Space and drag pans everywhere, also inside a side panel
 * - hold Ctrl+Space and drag right/left zooms in/out around the point where the drag
 *   started; a click zooms in a step, with Alt a step out
 * - Ctrl+wheel, Alt+wheel (and trackpad pinch, which browsers send as Ctrl+wheel) zoom
 * - wheel pans, Shift+wheel pans sideways
 * - two fingers pinch-zoom on touch screens
 * - Ctrl +/−/0 zoom the canvas instead of the browser page, F (like Ctrl+0) shows everything
 *
 * A drag never counts as a click, so dragging across a hotspot does not open it. Neither
 * does Space press a button that the mouse left focused.
 */

import { type Camera, ZOOM_STEP } from "./camera";

/** Pointer travel (px) after which a press becomes a drag. */
const DRAG_THRESHOLD = 4;
/** The same for fingers and pens, which wobble more during a tap. */
const TOUCH_DRAG_THRESHOLD = 10;
/** Zoom factor of a click with the zoom tool (Ctrl+Space). */
const CLICK_ZOOM = 1.6;

type Mode = "idle" | "pending" | "pan" | "zoom" | "pinch";

export interface InputOptions {
  /** Where a plain mouse drag selects text instead of panning. */
  noPan: string;
  /** F and Ctrl+0. */
  fitAll: () => void;
  escape: () => void;
}

interface Point {
  x: number;
  y: number;
}

type Modifiers = Pick<MouseEvent, "ctrlKey" | "metaKey" | "altKey">;

/** What the pointers and the keyboard need to know of each other. */
interface InputState {
  mode: Mode;
  /** Space turns the pointer into a hand, and with Ctrl into a magnifying glass. */
  spaceDown: boolean;
}

export function setUpInput(viewport: HTMLElement, camera: Camera, options: InputOptions) {
  const state: InputState = { mode: "idle", spaceDown: false };
  const updateCursor = (e?: Modifiers) => {
    showCursor(viewport, state, e);
  };

  setUpPointers(viewport, camera, state, options.noPan, updateCursor);
  setUpWheel(viewport, camera);
  setUpKeyboard(camera, state, options, updateCursor);
  keepBrowserOut(viewport, camera);
}

const isZoomTool = ({ spaceDown }: InputState, e: Modifiers) =>
  spaceDown && (e.ctrlKey || e.metaKey);

function showCursor(viewport: HTMLElement, state: InputState, e?: Modifiers) {
  const zoomTool = !!e && isZoomTool(state, e);
  viewport.classList.toggle("is-space", state.spaceDown && !zoomTool);
  viewport.classList.toggle("is-zoom-in", zoomTool && !e.altKey);
  viewport.classList.toggle("is-zoom-out", zoomTool && e.altKey);
  viewport.classList.toggle("is-panning", state.mode === "pan");
}

/** The position of an event on the screen of the camera. */
function pointIn(viewport: HTMLElement, e: { clientX: number; clientY: number }): Point {
  const r = viewport.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}

// --- Pointers ----------------------------------------------------------------------------

function setUpPointers(
  viewport: HTMLElement,
  camera: Camera,
  state: InputState,
  noPan: string,
  updateCursor: (e: Modifiers) => void,
) {
  const pointers = new Map<number, Point>();
  let suppressClick = false;
  let dragThreshold = DRAG_THRESHOLD;
  let start = { x: 0, y: 0, k: 1 };
  let last: Point = { x: 0, y: 0 };
  let pinchDistance = 0;

  /** Keeps pointer events coming while dragging outside the window. Best effort only. */
  const capture = (pointerId: number) => {
    try {
      viewport.setPointerCapture(pointerId);
    } catch {
      // The pointer is gone already (or was synthetic).
    }
  };

  /** The first two fingers. Further ones do not take part. */
  const pinchState = () => {
    const [a, b] = [...pointers.values()];
    return {
      distance: Math.hypot(a.x - b.x, a.y - b.y),
      mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
    };
  };

  const startPinch = () => {
    state.mode = "pinch";
    const { distance, mid } = pinchState();
    pinchDistance = distance;
    last = mid;
  };

  viewport.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.button !== 1) return;
    const p = pointIn(viewport, e);
    pointers.set(e.pointerId, p);
    camera.stop();

    if (pointers.size > 1) {
      if (state.mode !== "pinch") startPinch();
      return;
    }

    start = { ...p, k: camera.k };
    last = p;

    if (state.spaceDown || e.button === 1) {
      state.mode = isZoomTool(state, e) ? "zoom" : "pan";
      capture(e.pointerId);
      e.preventDefault();
    } else if (e.pointerType !== "mouse" || !(e.target as Element).closest(noPan)) {
      // Fingers pan everywhere: touch screens select text with a long press instead, and a
      // panel on the canvas would otherwise be impossible to scroll.
      state.mode = "pending";
    }
    dragThreshold = e.pointerType === "mouse" ? DRAG_THRESHOLD : TOUCH_DRAG_THRESHOLD;
    updateCursor(e);
  });

  viewport.addEventListener("pointermove", (e) => {
    if (!pointers.has(e.pointerId)) return;
    const p = pointIn(viewport, e);
    pointers.set(e.pointerId, p);

    if (state.mode === "pinch") {
      const { distance, mid } = pinchState();
      camera.panBy(mid.x - last.x, mid.y - last.y);
      camera.zoomAt(mid.x, mid.y, distance / pinchDistance);
      pinchDistance = distance;
      last = mid;
      suppressClick = true;
      return;
    }

    if (state.mode === "pending" && Math.hypot(p.x - start.x, p.y - start.y) > dragThreshold) {
      state.mode = "pan";
      capture(e.pointerId);
      // Ends a text selection that the press may have started.
      window.getSelection()?.removeAllRanges();
      updateCursor(e);
    }

    if (state.mode === "pan") {
      camera.panBy(p.x - last.x, p.y - last.y);
      suppressClick = true;
    } else if (state.mode === "zoom") {
      // Scrubby zoom: distance from the start point decides the zoom, like in Photoshop.
      const factor = Math.exp((p.x - start.x) * 0.008);
      camera.zoomAt(start.x, start.y, (start.k * factor) / camera.k);
      if (Math.abs(p.x - start.x) > DRAG_THRESHOLD) suppressClick = true;
    }
    last = p;
  });

  const end = (e: PointerEvent) => {
    if (!pointers.delete(e.pointerId)) return;
    if (state.mode === "zoom" && !suppressClick) {
      camera.zoomAt(start.x, start.y, e.altKey ? 1 / CLICK_ZOOM : CLICK_ZOOM);
      suppressClick = true;
    }
    if (pointers.size === 0) {
      state.mode = "idle";
    } else if (state.mode === "pinch") {
      // Go on with the fingers that are left: two pinch, one pans.
      if (pointers.size > 1) {
        startPinch();
      } else {
        state.mode = "pan";
        last = [...pointers.values()][0];
      }
    }
    updateCursor(e);
  };
  viewport.addEventListener("pointerup", end);
  viewport.addEventListener("pointercancel", end);

  // A drag ends with a click on whatever is under the pointer: swallow it. Clicks by keyboard
  // (detail 0) are never the end of a drag.
  viewport.addEventListener("click", (e) => {
    if (!suppressClick || e.detail === 0) return;
    suppressClick = false;
    e.stopPropagation();
    e.preventDefault();
  }, true);
  viewport.addEventListener("pointerdown", () => {
    suppressClick = false;
  }, true);
}

// --- Wheel -------------------------------------------------------------------------------

function setUpWheel(viewport: HTMLElement, camera: Camera) {
  /** Screen px per unit of a wheel event's delta. */
  const pixelsPer = (deltaMode: number) => {
    if (deltaMode === WheelEvent.DOM_DELTA_LINE) return 16;
    if (deltaMode === WheelEvent.DOM_DELTA_PAGE) return camera.height;
    return 1;
  };

  viewport.addEventListener("wheel", (e) => {
    // Always ours: otherwise Ctrl+wheel zooms the browser page.
    e.preventDefault();
    const scale = pixelsPer(e.deltaMode);
    let dx = e.deltaX * scale;
    let dy = e.deltaY * scale;
    if (e.ctrlKey || e.altKey || e.metaKey) {
      // Some browsers report Alt+wheel as horizontal scrolling.
      const delta = Math.abs(dy) >= Math.abs(dx) ? dy : dx;
      // Pinch gestures send many small deltas, mouse wheels few big ones.
      const speed = Math.abs(delta) < 40 ? 0.01 : 0.002;
      const p = pointIn(viewport, e);
      camera.zoomAt(p.x, p.y, Math.exp(-delta * speed));
      return;
    }
    if (e.shiftKey && dx === 0) [dx, dy] = [dy, 0];
    camera.panBy(-dx, -dy);
  }, { passive: false });
}

// --- Keyboard ----------------------------------------------------------------------------

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement
  && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

function setUpKeyboard(
  camera: Camera,
  state: InputState,
  { fitAll, escape }: InputOptions,
  updateCursor: (e?: Modifiers) => void,
) {
  const pressSpace = (e: KeyboardEvent) => {
    // Space on a button that was reached by keyboard still presses that button.
    const focused = document.activeElement;
    if (focused?.matches(":is(button, a, summary, [role=button]):focus-visible")) return;
    e.preventDefault();
    if (!state.spaceDown) {
      state.spaceDown = true;
      // A click while holding Space must not press the last clicked button.
      if (focused instanceof HTMLElement) focused.blur();
    }
    updateCursor(e);
  };

  /** Ctrl +/−/0 zoom the canvas instead of the browser page. */
  const zoomShortcut = (e: KeyboardEvent) => {
    if (e.key === "+" || e.key === "=") camera.zoomCenter(ZOOM_STEP);
    else if (e.key === "-") camera.zoomCenter(1 / ZOOM_STEP);
    else if (e.key === "0") fitAll();
    else return;
    e.preventDefault();
  };

  window.addEventListener("keydown", (e) => {
    if (isTyping(e.target)) return;

    if (e.code === "Space") {
      pressSpace(e);
    } else if (e.key === "Control" || e.key === "Meta" || e.key === "Alt") {
      if (state.spaceDown) e.preventDefault();
      updateCursor(e);
    } else if (e.key === "Escape") {
      escape();
    } else if (e.ctrlKey || e.metaKey) {
      zoomShortcut(e);
    } else if (e.key.toLowerCase() === "f" && !e.altKey) {
      fitAll();
    }
  });

  window.addEventListener("keyup", (e) => {
    if (e.code === "Space") state.spaceDown = false;
    updateCursor(e);
  });

  window.addEventListener("blur", () => {
    state.spaceDown = false;
    updateCursor();
  });
}

// --- Browser defaults --------------------------------------------------------------------

/** Undoes what the browser does to the viewport on its own. */
function keepBrowserOut(viewport: HTMLElement, camera: Camera) {
  // Focusing an element (Tab, scrollIntoView) scrolls the viewport despite overflow: hidden,
  // which would offset everything from the camera. Turn that scroll into a camera pan.
  viewport.addEventListener("scroll", () => {
    const { scrollLeft, scrollTop } = viewport;
    if (!scrollLeft && !scrollTop) return;
    viewport.scrollTo(0, 0);
    camera.panBy(-scrollLeft, -scrollTop);
  });

  // Safari's pinch gestures, which would otherwise zoom the page.
  for (const type of ["gesturestart", "gesturechange"]) {
    viewport.addEventListener(type, (e) => {
      e.preventDefault();
    });
  }
}
