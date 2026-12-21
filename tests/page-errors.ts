import type { Page } from "@playwright/test";

/**
 * Collects uncaught errors, console errors and console warnings of a page. The canvas warns
 * about words that are missing in its index.md.
 */
export function collectProblems(page: Page): string[] {
  const problems: string[] = [];
  page.on("pageerror", error => problems.push(error.message));
  page.on("console", (message) => {
    if (["error", "warning"].includes(message.type())) problems.push(message.text());
  });
  return problems;
}
