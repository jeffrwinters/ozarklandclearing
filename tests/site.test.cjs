const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
let server, browser;
const origin = 'http://127.0.0.1:8873';
before(async () => {
  server = spawn('python3', ['-m', 'http.server', '8873', '--bind', '127.0.0.1'], { cwd: require('node:path').join(__dirname, '..'), stdio: 'ignore' });
  for (let i = 0; i < 50; i++) {
    try { if ((await fetch(origin)).ok) break; } catch {}
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  browser = await chromium.launch({ headless: true });
});
after(async () => { if (browser) await browser.close(); if (server) server.kill(); });
async function open(options = {}) {
  const page = await browser.newPage(options);
  await page.route(/google-analytics|googletagmanager|fonts.googleapis|fonts.gstatic/, route => route.abort());
  await page.goto(origin);
  return page;
}
test('search engines receive the business domain and a crawlable sitemap', async () => {
  const page = await open();
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), 'https://ozarklandclearing.com/');
  const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  assert.equal(schema.url, 'https://ozarklandclearing.com/');
  const sitemap = await fetch(origin + '/sitemap.xml');
  assert.equal(sitemap.status, 200);
  assert.match(await sitemap.text(), /<loc>https:\/\/ozarklandclearing.com\/<\/loc>/);
  await page.close();
});
test('contact links open the existing phone and email and count intent without personal data', async () => {
  const page = await open();
  assert.equal(await page.locator('form[action*="yourformid"]').count(), 0);
  for (const [selector, method, destination] of [
    ['#contact a[href^="tel:"]', 'phone', 'tel:+15735788943'],
    ['#contact a[href^="mailto:"]', 'email', 'mailto:info@ozarklandclearing.com']
  ]) {
    const link = page.locator(selector).first();
    assert.equal(await link.getAttribute('href'), destination);
    await page.evaluate(() => {
      window.dataLayer.length = 0;
      document.addEventListener('click', event => event.preventDefault(), { once: true });
    });
    await link.click();
    const events = await page.evaluate(() => window.dataLayer.map(args => Array.from(args)).filter(args => args[0] === 'event'));
    assert.equal(events.length, 1);
    assert.equal(events[0][1], 'contact_click');
    assert.deepEqual(events[0][2], { contact_method: method, contact_location: 'contact' });
  }
  await page.evaluate(() => { window.gtag = undefined; });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.locator('#contact a[href^="tel:"]').first().evaluate(link => {
    link.addEventListener('click', event => event.preventDefault(), { once: true });
    link.click();
  });
  assert.deepEqual(errors, []);
  await page.close();
});
test('service information and contact options remain readable without JavaScript on mobile', async () => {
  const page = await open({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const section = page.locator('#services');
  await section.scrollIntoViewIfNeeded();
  assert.equal(await section.evaluate(el => getComputedStyle(el).opacity), '1');
  assert.match(await section.textContent(), /Forestry Mulching/);
  assert.equal(await page.locator('#contact a[href^="tel:"]').first().isVisible(), true);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  await page.close();
});
test('before and after comparison still responds and the page has no script errors', async () => {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route(/google-analytics|googletagmanager|fonts.googleapis|fonts.gstatic/, route => route.abort());
  await page.goto(origin);
  await page.locator('.slider-control').fill('75');
  assert.equal(await page.locator('.overlay').evaluate(el => el.style.width), '75%');
  assert.deepEqual(errors, []);
  await page.close();
});

test('service pages are discoverable, readable on mobile, and included in the sitemap', async () => {
  const page = await open({ viewport: { width: 390, height: 844 } });
  const sitemap = await (await fetch(origin + '/sitemap.xml')).text();
  for (const [path, heading] of [
    ['forestry-mulching.html', 'Forestry Mulching'],
    ['brush-lot-clearing.html', 'Brush & Lot Clearing'],
    ['dirt-work.html', 'Dirt Work & Site Preparation'],
    ['snow-removal.html', 'Snow Removal']
  ]) {
    await page.goto(origin);
    await page.locator('#services a[href="' + path + '"]').first().click();
    assert.equal(new URL(page.url()).pathname, '/' + path);
    assert.match(await page.locator('h1').textContent(), new RegExp(heading));
    assert.equal(await page.locator('h1').count(), 1);
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), 'https://ozarklandclearing.com/' + path);
    assert.ok(sitemap.includes('<loc>https://ozarklandclearing.com/' + path + '</loc>'));
    assert.equal(await page.locator('#contact a[href="tel:+15735788943"]').isVisible(), true);
    assert.equal(await page.locator('#contact a[href="mailto:info@ozarklandclearing.com"]').first().isVisible(), true);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    const service = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
    assert.equal(service['@type'], 'Service');
    assert.equal(service.provider['@id'], 'https://ozarklandclearing.com/#business');
  }
  await page.close();
});
