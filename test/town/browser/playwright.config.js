// Screens at 360, 390, 768 and 1240 pixels, light and dark (contracts section 9).
// Serves the repo root the way CLAUDE.md previews Pages, and opens test/town.html (town-interface).
import { defineConfig } from '@playwright/test';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PORT = 8137;
const widths = [360, 390, 768, 1240];
const schemes = ['light', 'dark'];

export default defineConfig({
  testDir: '.',
  testMatch: '*.spec.js',
  reporter: [['list']],
  outputDir: join(tmpdir(), 'town-playwright'), // keeps results out of the repo
  use: { baseURL: `http://localhost:${PORT}/`, browserName: 'chromium', actionTimeout: 5000 },
  projects: widths.flatMap(width => schemes.map(colorScheme => ({
    name: `${width}-${colorScheme}`,
    use: { viewport: { width, height: width < 768 ? 780 : 900 }, colorScheme, hasTouch: width < 768 },
  }))),
  webServer: {
    command: `python3 -m http.server ${PORT} --bind 127.0.0.1`,
    cwd: new URL('../../../', import.meta.url).pathname,
    url: `http://localhost:${PORT}/test/town/package.json`,
    reuseExistingServer: !process.env.CI,
  },
});
