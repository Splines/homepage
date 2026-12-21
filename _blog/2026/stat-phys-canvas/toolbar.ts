/** The toolbar in the bottom right corner: zoom buttons and jumps to the overview or the intro. */

import { html } from "lit";

import { type Camera, ZOOM_STEP } from "./canvas/camera";

export interface ToolbarActions {
  overview: () => void;
  intro: () => void;
}

export function toolbarTemplate(camera: Camera, { overview, intro }: ToolbarActions) {
  const tool = (label: string, title: string, onClick: () => void) => html`
    <button @click=${() => { onClick(); }} title=${title} type="button">${label}</button>`;

  return html`
    ${tool("−", "Zoom out (Ctrl −)", () => {
      camera.zoomCenter(1 / ZOOM_STEP);
    })}
    <button
      class="spc-zoom-label"
      @click=${() => { camera.zoomCenter(1 / camera.k); }}
      title="Reset zoom to 100%"
      type="button"
    >${Math.round(camera.k * 100)}%</button>
    ${tool("+", "Zoom in (Ctrl +)", () => {
      camera.zoomCenter(ZOOM_STEP);
    })}
    ${tool("Overview", "Show everything (Ctrl 0)", overview)}
    ${tool("Intro", "Back to the introduction", intro)}`;
}
