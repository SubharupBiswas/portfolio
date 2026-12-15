import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const origin = 'http://127.0.0.1:8788';
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || 'chrome',
});
const errors = [];

async function checkAnalytics() {
  const page = await browser.newPage({ hasTouch: true });
  let requests = 0;
  // Exercise the hostname guard using local assets only. Never send test traffic to GA.
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.origin === 'https://subharup.com') {
      const response = await page.request.get(origin + url.pathname + url.search, {
        maxRedirects: 0,
      });
      return route.fulfill({ response });
    }
    if (url.origin === 'https://www.googletagmanager.com' && url.pathname === '/gtag/js') {
      requests++;
      return route.fulfill({ contentType: 'text/javascript', body: '' });
    }
    return route.abort();
  });
  await page.addInitScript(() => {
    const mode = location.search.slice(1);
    Object.defineProperty(navigator, 'doNotTrack', {
      value: mode === 'dnt' ? '1' : '0',
    });
    Object.defineProperty(navigator, 'globalPrivacyControl', {
      value: mode === 'gpc',
    });
  });
  const configs = () =>
    page.evaluate(() => window.dataLayer?.filter((v) => v[0] === 'config').length ?? 0);
  for (const mode of ['scroll', 'tap', 'key', 'dnt', 'gpc']) {
    requests = 0;
    await page.goto('https://subharup.com/?' + mode);
    await page.waitForTimeout(400);
    assert.equal(await configs(), 0, mode + ' before interaction');
    assert.equal(requests, 0);
    const optedOut = mode === 'dnt' || mode === 'gpc';
    const loaded = optedOut
      ? null
      : page.waitForResponse('https://www.googletagmanager.com/gtag/js?*', {
          timeout: 5000,
        });
    if (mode === 'scroll') await page.mouse.wheel(0, 200);
    else if (mode === 'tap') await page.touchscreen.tap(10, 180);
    else await page.keyboard.press('Tab');
    await loaded;
    await page.keyboard.press('Tab');
    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(200);
    assert.equal(await configs(), optedOut ? 0 : 1, mode);
    assert.equal(requests, optedOut ? 0 : 1, mode);
  }
  await page.close();
  console.log('Analytics timing and privacy checked');
}

try {
  await checkAnalytics();
  for (const width of [1440, 390, 768, 320]) {
    const page = await browser.newPage({
      viewport: { width, height: width < 600 ? 844 : 960 },
      reducedMotion: 'reduce',
    });
    page.setDefaultTimeout(4000);
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error' && !msg.text().includes('Failed to load resource'))
        errors.push(msg.text().slice(0, 300));
    });
    await page.route('https://**/*', (route) =>
      route.request().url().startsWith('https://challenges.cloudflare.com/turnstile/')
        ? route.fulfill({
            contentType: 'text/javascript',
            body: `window.turnstile={render(el,opts){opts.callback('mock');return 'test'},remove(){}}`,
          })
        : route.abort(),
    );
    const visit = async (path) => {
      const res = await page.goto(origin + path);
      assert.equal(res.status(), 200);
      assert.ok(res.headers()['content-security-policy']?.includes("frame-ancestors 'none'"));
      assert.match(res.headers()['content-security-policy'], /script-src 'self' .+'sha256-/);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(300);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (overflow > 0) errors.push(width + path + ': ' + overflow + 'px overflow');
    };
    const screenshot = async (name) => {
      const path = join(tmpdir(), 'portfolio-' + name + '-' + width + '.png');
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await page.screenshot({ path, fullPage: true });
      console.log(path);
    };
    await visit('/');
    assert.equal(await page.locator('.wordmark img').evaluate((img) => img.naturalWidth), 144);
    await screenshot('home');
    const button = (name) => page.getByRole('button', { name, exact: true });
    await button('Toggle theme').click();
    if (width === 1440) await screenshot('light');
    await button('Toggle theme').click();
    if (width < 768) {
      await button('Open menu').click();
      assert.ok(await page.getByRole('link', { name: 'Projects', exact: true }).isVisible());
      await page.keyboard.press('Escape');
    }
    const globe = page.getByRole('slider');
    await globe.press('ArrowLeft');
    assert.equal(await globe.getAttribute('aria-valuenow'), '60');
    await button('Center on Kolkata').click();
    await button('Play animation').click();
    await button('Pause animation').click();
    const routes = page.getByRole('combobox', { name: 'Explore routes from Kolkata' });
    for (const city of ['Dubai', 'Sydney', 'Moscow', 'Tokyo', 'Cape Town', 'Singapore', 'London']) {
      await routes.selectOption({ label: city });
      await page.getByText('Kolkata to ' + city).waitFor();
      if (width === 320 && ['Sydney', 'Cape Town'].includes(city)) {
        await screenshot(city.toLowerCase().replace(' ', '-'));
      }
      const [km, ms] = (await page.locator('.route-result p').first().innerText())
        .replaceAll(',', '')
        .match(/[\d.]+/g)
        .map(Number);
      assert.ok(km > 2000 && km < 11000 && Math.abs(km / 100 - ms) < 0.06);
    }
    if ([1440, 390].includes(width)) await screenshot('london');
    await button('Center on Kolkata').click();
    assert.equal(await routes.inputValue(), '0');
    await page.keyboard.press('Control+k');
    await page.getByRole('combobox', { name: 'Search portfolio' }).fill('pulseping');
    await page.keyboard.press('Enter');
    await page.waitForURL('**/projects/pulseping');
    let probes = 0;
    page.on('request', (request) => {
      if (request.url() === origin + '/probe.txt') probes++;
    });
    await button('Run test').click();
    const status = page.locator('#timing [role=status]');
    await status.getByText(/Median response time/).waitFor();
    assert.equal(probes, 5);
    const readings = (await page.locator('#timing li > span:last-child').allInnerTexts())
      .map(parseFloat)
      .sort((a, b) => a - b);
    assert.equal(parseFloat(await status.locator('strong').innerText()), readings[2]);
    if ([1440, 390].includes(width)) await screenshot('timing');
    if (width === 390) {
      await page.route('**/probe.txt', (route) => route.abort());
      await button('Run again').click();
      await status.getByText(/Test interrupted/).waitFor();
      await page.route('**/probe.txt', async (route) => {
        await page.waitForTimeout(800);
        await route.abort();
      });
      await button('Run again').click();
      await button('Cancel test').click();
      await status.getByText('Test cancelled.').waitFor();
      await page.unroute('**/probe.txt');
      await button('Run again').click();
      await status.getByText(/Median response time/).waitFor();
    }
    await visit('/projects/cidr-subnet-calculator');
    await page.getByRole('slider').press('End');
    assert.equal(await page.locator('dd').last().innerText(), '2');
    await visit('/projects');
    await button('Systems').click();
    assert.equal(await page.locator('article').count(), 2);
    await page.getByRole('searchbox').fill('cidr');
    assert.equal(await page.locator('article').count(), 1);
    await visit('/skills#sk-017');
    assert.equal(await page.locator(':target').count(), 1);
    await visit('/certificates');
    await page.locator('main [role=button]').first().press('Space');
    await page.locator('dialog[open]').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('dialog[open]').waitFor({ state: 'hidden' });
    await visit('/contact');
    if (width === 390) await screenshot('contact');
    await page.locator('#contact-name').focus();
    await page.waitForTimeout(300);
    if (await page.locator('script[src*="turnstile"]').count()) {
      await page.route('**/api/contact', (route) => route.abort());
      const draft = 'An example message for the portfolio.';
      for (const [field, value] of Object.entries({
        name: 'Test',
        email: 'test@example.org',
        subject: 'Sample',
        message: draft,
      })) {
        await page.locator('#contact-' + field).fill(value);
      }
      await button('Send message').click();
      await page.getByText('Delivery could not be confirmed').waitFor();
      assert.equal(await page.locator('#contact-message').inputValue(), draft);
      await page.route('**/api/contact', (route) => route.fulfill({ json: { success: true } }));
      await button('Send message').click();
      await page.getByText('Message sent', { exact: true }).waitFor();
      assert.equal(await page.locator('#contact-message').inputValue(), '');
    }
    console.log(width, 'checked');
    await page.close();
  }
  assert.deepEqual(errors, []);
} finally {
  console.log([...new Set(errors)]);
  await browser.close();
}
