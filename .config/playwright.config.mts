import path from "node:path";
import process from "node:process";
import { defineConfig, devices } from "@playwright/test";

const isCI = Boolean(process.env.CI);
const root = path.resolve(import.meta.dirname, "..");

// The tests run against a production build of the site in its own folder, so they neither need
// `bin/dev` nor get in its way.
const port = 4173;
const site = "tmp/e2e-site";
const build = `bundle exec jekyll build --disable-disk-cache --destination ${site}`;
const serve = `bundle exec jekyll serve --skip-initial-build --no-watch \
  --destination ${site} --port ${port}`;

export default defineConfig({
  testDir: path.join(root, "tests"),
  outputDir: path.join(root, "test-results"),
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  reporter: [
    ["list"],
    [
      "html",
      { outputFolder: path.join(root, "playwright-report"), open: "never" },
    ],
  ],
  use: { baseURL: `http://localhost:${port}` },
  webServer: {
    command: `${build} && ${serve}`,
    cwd: root,
    env: { JEKYLL_ENV: "production" },
    url: `http://localhost:${port}`,
    timeout: 120_000,
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
