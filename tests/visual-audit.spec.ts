import { test, expect, Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const DIST = join(process.cwd(), 'dist/peachweb-replica/browser');
const TYPES: Record<string, string> = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.ico': 'image/x-icon', '.json': 'application/json', '.svg': 'image/svg+xml',
};

/** Serve the production build from disk via request interception, so the
 *  audit works even where the browser cannot reach localhost. */
async function serveBuild(page: Page): Promise<void> {
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (!url.hostname.includes('127.0.0.1') && !url.hostname.includes('localhost')) {
      // External fonts etc.: stub out so the audit is hermetic.
      return route.fulfill({ status: 200, contentType: 'text/css', body: '' });
    }
    const path = url.pathname === '/' ? '/index.html' : url.pathname;
    try {
      const body = await readFile(join(DIST, path));
      return route.fulfill({ status: 200, contentType: TYPES[extname(path)] ?? 'application/octet-stream', body });
    } catch {
      return route.fulfill({ status: 404, body: 'not found' });
    }
  });
}

/**
 * Automated self-verification gates:
 * 1. No console / shader errors on load.
 * 2. Pointer pass-through: whitespace hits the canvas, CTAs are clickable.
 * 3. No horizontal overflow at desktop and mobile widths, across scroll.
 * Screenshots are written to screenshots/ for visual inspection.
 */

async function collectErrors(page: Page): Promise<string[]> {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(String(err)));
  return errors;
}

async function auditViewport(
  page: Page,
  name: string,
  width: number,
  height: number,
): Promise<void> {
  await serveBuild(page);
  await page.setViewportSize({ width, height });
  await page.goto('/');
  // Preloader completes and hero copy is visible.
  await expect(page.getByRole('heading', { name: /3D Websites in Minutes/, level: 1 })).toBeVisible();
  await page.waitForFunction(() =>
    document.querySelector('.preloader')?.classList.contains('hidden'),
  );
  await page.waitForTimeout(1600);

  await page.screenshot({ path: `screenshots/${name}-hero.png` });

  for (const fraction of [0, 0.25, 0.5, 0.75, 1]) {
    await page.evaluate((f) => {
      const limit = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo(0, limit * f);
    }, fraction);
    await page.waitForTimeout(700);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, `horizontal overflow at scroll ${fraction}`).toBeLessThanOrEqual(0);
    if (fraction === 0.5) {
      await page.screenshot({ path: `screenshots/${name}-mid.png` });
    }
  }
}

test('desktop audit: no shader/console errors, no overflow, pointer pass-through', async ({
  page,
}) => {
  const errors = await collectErrors(page);
  await auditViewport(page, 'desktop', 1440, 900);

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(800);

  // Whitespace click target is the fixed WebGL canvas.
  const hit = await page.evaluate(() => {
    const el = document.elementFromPoint(100, 700);
    return el?.tagName ?? 'none';
  });
  expect(hit).toBe('CANVAS');

  // Primary CTA is interactive and scrolls to the showcase.
  await page.getByRole('link', { name: /Get Started/ }).first().click();
  await page.waitForTimeout(1800);
  const scrollY = await page.evaluate(() => window.scrollY);
  expect(scrollY).toBeGreaterThan(400);

  const shaderErrors = errors.filter((e) => /Shader Error|WebGLProgram/i.test(e));
  expect(shaderErrors, shaderErrors.join('\n')).toEqual([]);
  expect(errors, errors.join('\n')).toEqual([]);
});

test('mobile audit: no overflow at 390x844', async ({ page }) => {
  const errors = await collectErrors(page);
  await auditViewport(page, 'mobile', 390, 844);
  const shaderErrors = errors.filter((e) => /Shader Error|WebGLProgram/i.test(e));
  expect(shaderErrors, shaderErrors.join('\n')).toEqual([]);
  expect(errors, errors.join('\n')).toEqual([]);
});
