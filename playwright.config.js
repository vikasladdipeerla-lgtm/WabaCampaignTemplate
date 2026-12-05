const { defineConfig } = require('@playwright/test');

const isCI = !!process.env.CI;
const timestamp = new Date()
  .toISOString()
  .replace(/[:.]/g, '-');

const reportFolder = `reports/${timestamp}`;

module.exports = defineConfig({
  testDir: './tests',

  // Give staging + SSO + multi-campaign runs enough headroom in CI
  timeout: isCI ? 120000 : 60000,

  expect: {
    timeout: isCI ? 20000 : 10000,
  },

  fullyParallel: false,
  workers: isCI ? 1 : undefined,

  reporter: [
    ['list'],
    [
      'html',
      {
        outputFolder: reportFolder,
        open: 'never',
      },
    ],
  ],

  use: {
    browserName: 'chromium',
    headless: isCI ? true : false,
    viewport: isCI ? { width: 1280, height: 720 } : null,
    launchOptions: {
      args: isCI ? [] : ['--start-maximized'],
    },
    actionTimeout: isCI ? 20000 : 10000,
    navigationTimeout: isCI ? 30000 : 20000,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },
});