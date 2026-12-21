/**
 * Smoke tests of the statistical physics canvas (_blog/2026/stat-phys-canvas): it loads, draws
 * its plots, and a plot opens its quiz. Things are found the way a user finds them, by role
 * and name.
 */
import { expect, type Page, test } from "@playwright/test";
import { collectProblems } from "./page-errors";

// The permalink in the front matter. Change it here once the post is published.
const CANVAS = "/blog/drafts/011673fdd342";

const toolbar = (page: Page) => page.getByRole("navigation", { name: "Canvas view" });
const plot = (page: Page, title: string) => page.getByRole("img", { name: `Plot: ${title}` });

test.beforeEach(async ({ page }) => {
  // The camera jumps instead of flying.
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test("shows the intro and draws every plot", async ({ page }) => {
  const problems = collectProblems(page);
  await page.goto(CANVAS);
  await expect(page.getByRole("heading", { name: "Statistical Physics Canvas" })).toBeInViewport();

  await toolbar(page).getByRole("button", { name: "Overview" }).click();
  await expect(plot(page, "Maxwell distribution of speeds")).toBeInViewport();
  await expect(plot(page, "Planck spectrum")).toBeInViewport();

  // Every curve has a length. One whose function gives no numbers would be an empty path.
  const plots = await page.getByRole("img", { name: /^Plot: / }).evaluateAll(svgs =>
    svgs.map(svg => ({
      name: svg.getAttribute("aria-label"),
      lengths: [...svg.querySelectorAll("path")].map(path => path.getTotalLength()),
    })));
  expect(plots.length).toBeGreaterThan(0);
  expect(plots.filter(p => p.lengths.length === 0 || p.lengths.includes(0))).toEqual([]);
  expect(problems).toEqual([]);
});

test("a hotspot opens a quiz, a click on the background closes it", async ({ page }) => {
  await page.goto(CANVAS);
  await toolbar(page).getByRole("button", { name: "Overview" }).click();
  await page.getByRole("button", { name: "Fermi edge" }).click();

  const quiz = page.getByRole("complementary", { name: "Quiz" });
  await expect(quiz).toBeInViewport();
  await expect(plot(page, "Occupation of a state")).toBeInViewport();
  await expect(quiz.getByText("Question 1")).toBeVisible();
  await quiz.getByRole("button", { name: "Show everything" }).click();
  await expect(quiz.getByText("How well did you know this?")).toBeVisible();

  // Seen from afar, there is nothing but background below the groups.
  await toolbar(page).getByRole("button", { name: "Overview" }).click();
  await page.mouse.click(300, 700);
  await expect(quiz).toBeHidden();
});

test("dragging pans the canvas, the toolbar zooms it", async ({ page }) => {
  await page.goto(CANVAS);
  const heading = page.getByRole("heading", { name: "Statistical Physics Canvas" });
  const before = (await heading.boundingBox())!;

  await page.mouse.move(before.x + 20, before.y + 20);
  await page.mouse.down();
  await page.mouse.move(before.x + 80, before.y + 60, { steps: 5 });
  await page.mouse.up();
  const panned = (await heading.boundingBox())!;
  expect(panned.x - before.x).toBeCloseTo(60, 0);
  expect(panned.y - before.y).toBeCloseTo(40, 0);

  await toolbar(page).getByRole("button", { name: "+" }).click();
  const zoomed = (await heading.boundingBox())!;
  expect(zoomed.width / panned.width).toBeCloseTo(1.25, 1);
});
