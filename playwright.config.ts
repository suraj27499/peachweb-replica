import { defineConfig } from '@playwright/test';
import { existsSync } from 'node:fs';

const sandboxChromium = '/opt/hatch/bin/hatch-chromium-sandbox';

export default defineConfig({
  testDir: './tests',
  timeout: 90_000,
  use: {
    baseURL: process.env['BASE_URL'] ?? 'http://127.0.0.1:4173',
    launchOptions: {
      ...(existsSync(sandboxChromium) ? { executablePath: sandboxChromium } : {}),
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--no-sandbox'],
    },
  },
});
