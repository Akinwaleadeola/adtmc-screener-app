// Needs a static server on :8099 serving dist/ (see package.json "test:offline").
const test = require('node:test'), assert = require('node:assert');
const { chromium } = require('playwright');
test('installs, then works with the network off', async () => {
  const b = await chromium.launch(); const ctx = await b.newContext(); const p = await ctx.newPage();
  const errors = []; p.on('pageerror', e => errors.push(String(e)));
  await p.goto('http://localhost:8099/#medications');
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.reload(); // now controlled by the service worker
  assert.ok(await p.evaluate(() => !!navigator.serviceWorker.controller), 'page is controlled by the service worker');
  const manifest = await p.evaluate(() => fetch('manifest.webmanifest').then(r => r.json()));
  assert.equal(manifest.display, 'standalone');
  await ctx.setOffline(true);
  await p.goto('http://localhost:8099/#screening');
  assert.ok((await p.$$eval('.lst a', a => a.length)) > 60, 'protocol list renders offline');
  await p.goto('http://localhost:8099/#medications');
  assert.equal(await p.$$eval('#ml details', d => d.length), 44);
  assert.deepEqual(errors, []);
  await b.close();
});
