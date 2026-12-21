/**
 * The camera of the canvas: which part of the world is visible, and at which zoom.
 *
 * A screen point p and a world point w relate as p = w · k + (x, y). The world element is
 * moved with one CSS transform, so its HTML (KaTeX, panels) stays crisp text. Flights use
 * D3's `interpolateZoom` (van Wijk & Nuij), which zooms out a bit on long trips.
 */

import { easeCubicInOut, interpolateZoom } from "d3";

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const MIN_ZOOM = 0.08;
export const MAX_ZOOM = 4;

const clampZoom = (k: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, k));

export class Camera {
  x = 0;
  y = 0;
  k = 1;
  private frame = 0;
  private readonly listeners: (() => void)[] = [];

  constructor(
    private readonly viewport: HTMLElement,
    private readonly world: HTMLElement,
  ) {
    // Keep the world point in the middle of the screen in place when the viewport changes
    // size (window resize, phone rotation).
    let width = this.width;
    let height = this.height;
    window.addEventListener("resize", () => {
      const dx = (this.width - width) / 2;
      const dy = (this.height - height) / 2;
      width = this.width;
      height = this.height;
      if (dx || dy) this.set(this.x + dx, this.y + dy, this.k);
    });
  }

  get width() {
    return this.viewport.clientWidth;
  }

  get height() {
    return this.viewport.clientHeight;
  }

  onChange(listener: () => void) {
    this.listeners.push(listener);
  }

  set(x: number, y: number, k: number) {
    this.x = x;
    this.y = y;
    this.k = k;
    this.world.style.transform = `translate(${x}px, ${y}px) scale(${k})`;

    // Dot grid in the background, thinned out when zoomed out far.
    let size = 40 * k;
    while (size < 20) size *= 2;
    this.viewport.style.backgroundSize = `${size}px ${size}px`;
    this.viewport.style.backgroundPosition = `${x}px ${y}px`;

    for (const listener of this.listeners) listener();
  }

  /** Stops a running flight, e.g. when the user grabs the canvas. */
  stop() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  panBy(dx: number, dy: number) {
    this.stop();
    this.set(this.x + dx, this.y + dy, this.k);
  }

  /** Zooms by `factor`, keeping the world point under the screen point (px, py) in place. */
  zoomAt(px: number, py: number, factor: number) {
    this.stop();
    const k = clampZoom(this.k * factor);
    const f = k / this.k;
    this.set(px - (px - this.x) * f, py - (py - this.y) * f, k);
  }

  zoomCenter(factor: number) {
    this.zoomAt(this.width / 2, this.height / 2, factor);
  }

  toWorld(px: number, py: number) {
    return { x: (px - this.x) / this.k, y: (py - this.y) / this.k };
  }

  /** The world rectangle of an element, measured from its current position on screen. */
  worldRect(el: Element): Rect {
    const r = el.getBoundingClientRect();
    const v = this.viewport.getBoundingClientRect();
    const { x, y } = this.toWorld(r.left - v.left, r.top - v.top);
    return { x, y, w: r.width / this.k, h: r.height / this.k };
  }

  /** The zoom at which `rect` plus `padding` (screen pixels) fits into the viewport. */
  fitZoom(rect: Rect, padding: number, maxZoom = MAX_ZOOM) {
    const k = Math.min(
      (this.width - 2 * padding) / rect.w,
      (this.height - 2 * padding) / rect.h,
    );
    return clampZoom(Math.min(k, maxZoom));
  }

  /** Flies to show `rect` centered. */
  fit(rect: Rect, { padding = 48, maxZoom = 1.25, instant = false } = {}) {
    const k = this.fitZoom(rect, padding, maxZoom);
    this.flyTo(rect.x + rect.w / 2, rect.y + rect.h / 2, k, instant);
  }

  /** Flies to show `rect` centered in `region`, a part of the viewport (screen pixels). */
  fitInto(rect: Rect, region: Rect, { padding = 16, maxZoom = 1.25 } = {}) {
    const k = clampZoom(Math.min(
      Math.max(1, region.w - 2 * padding) / rect.w,
      Math.max(1, region.h - 2 * padding) / rect.h,
      maxZoom,
    ));
    // The world point that ends up in the middle of the screen when rect's center sits in
    // the middle of the region.
    const cx = rect.x + rect.w / 2 + (this.width / 2 - (region.x + region.w / 2)) / k;
    const cy = rect.y + rect.h / 2 + (this.height / 2 - (region.y + region.h / 2)) / k;
    this.flyTo(cx, cy, k);
  }

  /** Pans (at the current zoom) just enough that `rect` is visible, top edge first. */
  reveal(rect: Rect, margin = 32) {
    const top = rect.y * this.k + this.y;
    const bottom = (rect.y + rect.h) * this.k + this.y;
    let dy = 0;
    if (bottom > this.height - margin) dy = this.height - margin - bottom;
    if (top + dy < margin) dy = margin - top;
    if (Math.abs(dy) < 1) return;
    const center = this.toWorld(this.width / 2, this.height / 2 - dy);
    this.flyTo(center.x, center.y, this.k);
  }

  /** Smoothly moves the camera to center the world point (cx, cy) at zoom k. */
  flyTo(cx: number, cy: number, k: number, instant = false) {
    this.stop();
    const target = () => {
      this.set(this.width / 2 - cx * k, this.height / 2 - cy * k, k);
    };
    if (instant || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      target();
      return;
    }

    const from = this.toWorld(this.width / 2, this.height / 2);
    const interpolate = interpolateZoom(
      [from.x, from.y, this.width / this.k],
      [cx, cy, this.width / k],
    );
    const duration = Math.min(1400, Math.max(350, interpolate.duration * 0.6));
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const [x, y, w] = interpolate(easeCubicInOut(t));
      const zoom = this.width / w;
      this.set(this.width / 2 - x * zoom, this.height / 2 - y * zoom, zoom);
      this.frame = t < 1 ? requestAnimationFrame(step) : 0;
    };
    this.frame = requestAnimationFrame(step);
  }
}
