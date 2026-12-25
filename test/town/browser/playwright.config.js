// Screens at 360, 390, 768 and 1240 pixels, light and dark (contracts section 9).
// Serves the repo root (serve.mjs) and opens test/town.html (town-interface).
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
  projects: [
    ...widths.flatMap(width => schemes.map(colorScheme => ({
      name: `${width}-${colorScheme}`,
      use: { viewport: { width, height: width < 768 ? 780 : 900 }, colorScheme, hasTouch: width < 768 },
    }))),
    // The phone in Moodle, in WebKit (every iPhone browser), where gate 3 found the frame fault.
    { name: '390-webkit', testMatch: 'frame.spec.js', use: { browserName: 'webkit', viewport: { width: 390, height: 780 }, hasTouch: true } },
  ],
  webServer: {
    command: `node serve.mjs ${PORT}`, // not python3 -m http.server: see serve.mjs
    cwd: new URL('.', import.meta.url).pathname,
    url: `http://localhost:${PORT}/test/town/package.json`,
    reuseExistingServer: !process.env.CI,
  },
});
