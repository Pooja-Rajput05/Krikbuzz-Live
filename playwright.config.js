const { defineConfig } = require('@playwright/test')
const { existsSync } = require('node:fs')
const baseURL = 'http://127.0.0.1:4188'
module.exports = defineConfig({
  testDir: './client/tests', workers: 1, timeout: 45000,
  outputDir: '/tmp/krikbuzz-browser-results',
  use: { baseURL, launchOptions: { executablePath: existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined } },
  webServer: { command: 'node server/tests/helpers/browser.js', url: baseURL + '/api/health', timeout: 120000,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 8000 } }
})
