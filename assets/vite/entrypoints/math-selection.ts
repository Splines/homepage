/**
 * Selecting and copying math, from KaTeX or from Typst (a page has one of them).
 *
 * Highlight: KaTeX builds math from many nested inline-blocks of different heights, and
 * browsers only paint the selection behind the text inside each of them. Selected math
 * thus looks like a patchwork of boxes. Instead, `_equations.scss` hides the native
 * selection inside math, and every equation that the selection touches gets the class
 * `katex-selected`, which paints one background behind the whole equation. For display math, that
 * background only covers the equation itself, not the full width of the line, so its box
 * is measured here. As pages cannot know the browser's selection color, the page sets its
 * own (also for text) and grays it out when the window loses focus, like browsers do.
 *
 * Typst's MathML gets the same whole-equation highlight (`typst-selected`, styled in
 * `_typst-math.scss`), as equations are copied as a whole. Display math needs no
 * measuring there: its `.typst-math` is exactly as large as the equation.
 *
 * Copy: as equations are highlighted as a whole, they are copied as a whole, too, as
 * their source: the TeX from `data-tex` (see `_plugins/katex.rb`) or the Typst from
 * `data-typst` (see `_plugins/typst.rb`). A selection of exactly one Typst equation
 * becomes a complete document for typst.app/play, with the post's preamble and the
 * site-wide helpers the equation uses.
 */

interface MathKind {
  /** Class of each equation, also inside display math. */
  equationClass: string;
  /** Class that the highlight adds to selected equations. */
  selectedClass: string;
  /** Equations with their source, the outermost element of each equation. */
  sourceSelector: string;
  /** Text for a copied equation (an element matching `sourceSelector`). */
  copyText: (math: HTMLElement) => string;
  isDisplay: (math: HTMLElement) => boolean;
  measure: (equation: HTMLElement) => void;
}

const KATEX: MathKind = {
  equationClass: "katex",
  selectedClass: "katex-selected",
  sourceSelector: "[data-tex]",
  copyText: math => KATEX.isDisplay(math) ? `$$\n${math.dataset.tex}\n$$` : `$${math.dataset.tex}$`,
  isDisplay: math => math.classList.contains("katex-display"),
  measure: (equation) => {
    if (equation.parentElement?.classList.contains("katex-display")) measureDisplayMath(equation);
    else measureInlineMath(equation, ":scope > .katex-html > .base", "katex");
  },
};

const TYPST: MathKind = {
  equationClass: "typst-math",
  selectedClass: "typst-selected",
  sourceSelector: "[data-typst]",
  copyText: (math) => {
    const source = math.dataset.typst ?? "";
    if (!TYPST.isDisplay(math)) return `$${source}$`;
    return source.includes("\n") ? `$\n${source}\n$` : `$ ${source} $`;
  },
  // the <math> also says so where the copy has lost the .typst-display around it
  isDisplay: math => math.querySelector(":scope > math")?.getAttribute("display") === "block",
  measure: (equation) => {
    if (!TYPST.isDisplay(equation)) measureInlineMath(equation, ":scope > math", "typst");
  },
};

/** The Typst playground, for the comment on top of a copied equation. */
const PLAYGROUND_URL = "https://typst.app/play";
/** A page as large as the equation. */
const PAGE_SETUP = "#set page(width: auto, height: auto, margin: 1em)";

document.addEventListener("DOMContentLoaded", () => {
  const kind = document.querySelector(".katex") ? KATEX : document.querySelector(".typst-math") ? TYPST : null;
  if (!kind) return;
  // live collection, so it includes math added later, e.g. in equation previews
  const equations = document.getElementsByClassName(kind.equationClass);

  const root = document.documentElement;
  root.classList.add("math-selection");
  const setInactive = (inactive: boolean) => root.classList.toggle("window-inactive", inactive);
  setInactive(!document.hasFocus());
  window.addEventListener("focus", () => setInactive(false));
  window.addEventListener("blur", () => setInactive(true));

  let selected = new Set<Element>();

  const measure = (equation: Element) => {
    if (equation instanceof HTMLElement) kind.measure(equation);
  };

  const update = () => {
    const range = selectedRange();
    const touched = new Set<Element>();
    if (range) {
      for (const equation of equations) {
        if (range.intersectsNode(equation)) touched.add(equation);
      }
    }

    for (const equation of selected) {
      if (!touched.has(equation)) equation.classList.remove(kind.selectedClass);
    }
    // only newly selected math, the others were measured before (or on resize)
    for (const equation of touched) {
      if (selected.has(equation)) continue;
      equation.classList.add(kind.selectedClass);
      measure(equation);
    }
    selected = touched;
  };

  // Right away, not in the next frame: until then, newly selected math has no highlight.
  document.addEventListener("selectionchange", update);
  window.addEventListener("resize", () => {
    for (const equation of selected) measure(equation);
  });

  document.addEventListener("copy", (event) => {
    const range = selectedRange()?.cloneRange();
    if (!range || !event.clipboardData) return;

    // whole equations, like the highlight
    const first = mathAround(range.startContainer, kind);
    const last = mathAround(range.endContainer, kind);
    if (first) range.setStartBefore(first);
    if (last) range.setEndAfter(last);

    const copy = document.createElement("div");
    copy.append(range.cloneContents());
    const sources = copy.querySelectorAll<HTMLElement>(kind.sourceSelector);
    if (sources.length === 0) return;

    // Equation numbers are not copied, like they are not highlighted (Typst only,
    // KaTeX's are inside the equation).
    for (const tag of copy.querySelectorAll(".typst-display > .tag")) tag.remove();

    if (kind === TYPST && sources.length === 1 && isAlone(copy)) {
      const text = typstDocument(TYPST.copyText(sources[0]));
      const pre = document.createElement("pre");
      pre.textContent = text;
      event.clipboardData.setData("text/plain", text);
      event.clipboardData.setData("text/html", pre.outerHTML);
      event.preventDefault();
      return;
    }

    for (const math of sources) {
      const source = document.createElement(kind.isDisplay(math) ? "div" : "span");
      source.style.whiteSpace = "pre-wrap";
      source.textContent = kind.copyText(math);
      math.replaceWith(source);
    }

    // innerText (with line breaks between paragraphs) only works for rendered elements
    copy.style.cssText = "position: fixed; left: -10000px; top: 0;";
    document.body.append(copy);
    event.clipboardData.setData("text/plain", copy.innerText);
    event.clipboardData.setData("text/html", copy.innerHTML);
    copy.remove();
    event.preventDefault();
  });
});

function selectedRange(): Range | null {
  const selection = document.getSelection();
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) return null;
  return selection.getRangeAt(0);
}

function mathAround(node: Node, kind: MathKind): Element | null {
  const element = node instanceof Element ? node : node.parentElement;
  return element?.closest(kind.sourceSelector) ?? null;
}

/** Whether the copied content is just its one equation, apart from whitespace. */
function isAlone(copy: HTMLElement): boolean {
  const rest = copy.cloneNode(true) as HTMLElement;
  rest.querySelector(TYPST.sourceSelector)?.remove();
  return rest.textContent.trim() === "";
}

/**
 * A document that compiles on its own in the Typst playground: the post's preamble,
 * the site-wide helpers the equation calls, and the equation. The page provides the
 * first two as raw text (see `_layouts/page.html`).
 */
function typstDocument(equation: string): string {
  const parts = [
    `// Paste into ${PLAYGROUND_URL} to see this equation.\n${PAGE_SETUP}`,
  ];
  const preamble = document.getElementById("typst-preamble")?.textContent.trim();
  if (preamble) parts.push(`// from the post's preamble.typ\n${preamble}`);
  const helpers = document.querySelectorAll<HTMLElement>('script[type="text/typst"][data-helper]');
  for (const helper of helpers) {
    const name = helper.dataset.helper ?? "";
    // as Typst.used_helpers in _plugins/typst.rb
    const escaped = name.replace(/[.*+?^${}()|[\]\\-]/g, "\\$&");
    if (!name || !new RegExp(`(?<![\\w-])${escaped}\\(`).test(equation)) continue;
    parts.push(`// ${name}, a helper of the blog\n${helper.textContent.trim()}`);
  }
  parts.push(equation);
  return `${parts.join("\n\n")}\n`;
}

/**
 * Stores how far the line extends above and below inline math: the selection of the
 * text around it covers the full line, the background of the math only its content.
 * Zero-size probes aligned to the top and bottom of the line tell where the line is.
 * They go right after the first box of the math (`firstSelector`), not before it: when
 * the line breaks just before the math, a probe at its very start stays behind on the
 * previous line.
 */
function measureInlineMath(equation: HTMLElement, firstSelector: string, prefix: string) {
  const first = equation.querySelector(firstSelector);
  if (!first) return;
  const probe = (align: string) => {
    const span = document.createElement("span");
    span.style.cssText = `font-size: 0; line-height: 0; vertical-align: ${align};`;
    first.after(span);
    return span;
  };
  const top = probe("top");
  const bottom = probe("bottom");
  const lineTop = top.getBoundingClientRect().top;
  const lineBottom = bottom.getBoundingClientRect().bottom;
  top.remove();
  bottom.remove();

  // the first line, if the math wraps
  const rect = equation.getClientRects().item(0);
  if (!rect) return;
  const style = getComputedStyle(equation);
  const contentTop = rect.top + parseFloat(style.paddingTop);
  const contentBottom = rect.bottom - parseFloat(style.paddingBottom);
  const above = Math.max(0, contentTop - lineTop);
  const below = Math.max(0, lineBottom - contentBottom);
  equation.style.setProperty(`--${prefix}-selection-above`, `${above}px`);
  equation.style.setProperty(`--${prefix}-selection-below`, `${below}px`);
}

/**
 * Stores the box around the parts of a display equation (KaTeX's `.base` elements,
 * without the tag) relative to its `.katex-html`, which spans the full line.
 */
function measureDisplayMath(equation: HTMLElement) {
  const html = equation.querySelector<HTMLElement>(":scope > .katex-html");
  if (!html) return;

  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;
  for (const base of html.querySelectorAll(":scope > .base")) {
    const rect = base.getBoundingClientRect();
    left = Math.min(left, rect.left);
    top = Math.min(top, rect.top);
    right = Math.max(right, rect.right);
    bottom = Math.max(bottom, rect.bottom);
  }
  if (left > right) return;

  const origin = html.getBoundingClientRect();
  html.style.setProperty("--katex-selection-left", `${left - origin.left}px`);
  html.style.setProperty("--katex-selection-top", `${top - origin.top}px`);
  html.style.setProperty("--katex-selection-width", `${right - left}px`);
  html.style.setProperty("--katex-selection-height", `${bottom - top}px`);
}
