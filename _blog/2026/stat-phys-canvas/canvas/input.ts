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

export function setUpInput(viewport: HTMLElement, camera: Camera, options: InputOptions) {
  let mode: Mode = "idle";
  let spaceDown = false;
  let suppressClick = false;
  let dragThreshold = DRAG_THRESHOLD;
  const start = { x: 0, y: 0, k: 1 };
  const last = { x: 0, y: 0 };
  const pointers = new Map<number, { x: number; y: number }>();
  let pinchDistance = 0;

  /** Keeps pointer events coming while dragging outside the window. Best effort only. */
  const capture = (pointerId: number) => {
    try {
      viewport.setPointerCapture(pointerId);
    } catch {
      // The pointer is gone already (or was synthetic).
    }
  };

  const local = (e: { clientX: number; clientY: number }) => {
    const r = viewport.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const updateCursor = (e?: { ctrlKey: boolean; metaKey: boolean; altKey: boolean }) => {
    const zoomTool = spaceDown && !!e && (e.ctrlKey || e.metaKey);
    viewport.classList.toggle("is-space", spaceDown && !zoomTool);
    viewport.classList.toggle("is-zoom-in", zoomTool && !e.altKey);
    viewport.classList.toggle("is-zoom-out", zoomTool && e.altKey);
    viewport.classList.toggle("is-panning", mode === "pan");
  };

  const pinchState = () => {
    const [a, b] = [...pointers.values()];
    return {
      distance: Math.hypot(a.x - b.x, a.y - b.y),
      mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
    };
  };

  viewport.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.button !== 1) return;
    const p = local(e);
    pointers.set(e.pointerId, p);
    camera.stop();

    if (pointers.size === 2) {
      mode = "pinch";
      const s = pinchState();
      pinchDistance = s.distance;
      last.x = s.mid.x;
      last.y = s.mid.y;
      return;
    }

    Object.assign(start, { x: p.x, y: p.y, k: camera.k });
    Object.assign(last, p);
    const target = e.target as Element;

    if (spaceDown || e.button === 1) {
      mode = spaceDown && (e.ctrlKey || e.metaKey) ? "zoom" : "pan";
      capture(e.pointerId);
      e.preventDefault();
    } else if (e.pointerType !== "mouse" || !target.closest(options.noPan)) {
      // Fingers pan everywhere: touch screens select text with a long press instead, and a
      // panel on the canvas would otherwise be impossible to scroll.
      mode = "pending";
    }
    dragThreshold = e.pointerType === "mouse" ? DRAG_THRESHOLD : TOUCH_DRAG_THRESHOLD;
    updateCursor(e);
  });

  viewport.addEventListener("pointermove", (e) => {
    if (!pointers.has(e.pointerId)) return;
    const p = local(e);
    pointers.set(e.pointerId, p);

    if (mode === "pinch" && pointers.size === 2) {
      const s = pinchState();
      camera.panBy(s.mid.x - last.x, s.mid.y - last.y);
      camera.zoomAt(s.mid.x, s.mid.y, s.distance / pinchDistance);
      pinchDistance = s.distance;
      Object.assign(last, s.mid);
      suppressClick = true;
      return;
    }

    if (mode === "pending" && Math.hypot(p.x - start.x, p.y - start.y) > dragThreshold) {
      mode = "pan";
      capture(e.pointerId);
      // Ends a text selection that the press may have started.
      window.getSelection()?.removeAllRanges();
      updateCursor(e);
    }

    if (mode === "pan") {
      camera.panBy(p.x - last.x, p.y - last.y);
      suppressClick = true;
    } else if (mode === "zoom") {
      // Scrubby zoom: distance from the start point decides the zoom, like in Photoshop.
      const factor = Math.exp((p.x - start.x) * 0.008);
      camera.zoomAt(start.x, start.y, (start.k * factor) / camera.k);
      if (Math.abs(p.x - start.x) > DRAG_THRESHOLD) suppressClick = true;
    }
    Object.assign(last, p);
  });

  const end = (e: PointerEvent) => {
    if (!pointers.delete(e.pointerId)) return;
    if (mode === "zoom" && !suppressClick) {
      camera.zoomAt(start.x, start.y, e.altKey ? 1 / CLICK_ZOOM : CLICK_ZOOM);
      suppressClick = true;
    }
    if (pointers.size === 0) mode = "idle";
    else if (mode === "pinch") {
      // Continue panning with the finger that is left.
      mode = "pan";
      Object.assign(last, [...pointers.values()][0]);
    }
    updateCursor(e);
  };
  viewport.addEventListener("pointerup", end);
  viewport.addEventListener("pointercancel", end);

  // A drag ends with a click on whatever is under the pointer: swallow it.
  viewport.addEventListener("click", (e) => {
    if (!suppressClick) return;
    suppressClick = false;
    e.stopPropagation();
    e.preventDefault();
  }, true);
  viewport.addEventListener("pointerdown", () => {
    suppressClick = false;
  }, true);

  viewport.addEventListener("wheel", (e) => {
    // Always ours: otherwise Ctrl+wheel zooms the browser page.
    e.preventDefault();
    const scale = { [WheelEvent.DOM_DELTA_LINE]: 16, [WheelEvent.DOM_DELTA_PAGE]: camera.height }[
      e.deltaMode] ?? 1;
    let dx = e.deltaX * scale;
    let dy = e.deltaY * scale;
    if (e.ctrlKey || e.altKey || e.metaKey) {
      // Some browsers report Alt+wheel as horizontal scrolling.
      const delta = Math.abs(dy) >= Math.abs(dx) ? dy : dx;
      // Pinch gestures send many small deltas, mouse wheels few big ones.
      const speed = Math.abs(delta) < 40 ? 0.01 : 0.002;
      const p = local(e);
      camera.zoomAt(p.x, p.y, Math.exp(-delta * speed));
      return;
    }
    if (e.shiftKey && dx === 0) [dx, dy] = [dy, 0];
    camera.panBy(-dx, -dy);
  }, { passive: false });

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

  const typing = (target: EventTarget | null) =>
    target instanceof HTMLElement
    && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

  window.addEventListener("keydown", (e) => {
    if (typing(e.target)) return;

    if (e.code === "Space") {
      // Space on a button that was reached by keyboard still presses that button.
      const focused = document.activeElement;
      if (focused instanceof HTMLElement && focused.matches(":focus-visible")
        && focused.matches("button, a, [role=button]")) return;
      e.preventDefault();
      if (!spaceDown) {
        spaceDown = true;
        // A click while holding Space must not press the last clicked button.
        if (focused instanceof HTMLElement) focused.blur();
      }
      updateCursor(e);
      return;
    }

    if (e.key === "Control" || e.key === "Meta" || e.key === "Alt") {
      if (spaceDown) e.preventDefault();
      updateCursor(e);
      return;
    }

    if (e.key === "Escape") {
      options.escape();
      return;
    }

    if ((e.key === "f" || e.key === "F") && !e.ctrlKey && !e.metaKey && !e.altKey) {
      options.fitAll();
      return;
    }

    if (e.ctrlKey || e.metaKey) {
      if (e.key === "+" || e.key === "=") camera.zoomCenter(ZOOM_STEP);
      else if (e.key === "-") camera.zoomCenter(1 / ZOOM_STEP);
      else if (e.key === "0") options.fitAll();
      else return;
      e.preventDefault();
    }
  });

  window.addEventListener("keyup", (e) => {
    if (e.code === "Space") spaceDown = false;
    updateCursor(e);
  });

  window.addEventListener("blur", () => {
    spaceDown = false;
    updateCursor();
  });
}
