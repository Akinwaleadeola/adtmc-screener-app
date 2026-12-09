// Run with: npm test   (needs `npx playwright install chromium` once)
const test = require('node:test'), assert = require('node:assert');
const path = require('path');
const { chromium } = require('playwright');
const URL = 'file://' + path.resolve(__dirname, '../dist/index.html');
const VITALS = { t: '98.6', hr: '80', rr: '16', o: '98', bp: '118/76', p: '2' }; // all normal

let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(async () => { await browser.close(); });

async function open(hash, viewport = { width: 1100, height: 800 }) {
  const page = await browser.newPage({ viewport });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(URL + hash);
  return { page, errors };
}

test('all 65 protocols are loaded and well-formed', async () => {
  const { page, errors } = await open('#screening');
  const bad = await page.evaluate(() => {
    const out = [];
    for (const [k, p] of Object.entries(P)) {
      for (const f of ['code', 'name', 's', 'act', 'dps']) if (p[f] == null) out.push(k + ' missing ' + f);
      p.dps.forEach(n => {
        (n.href || []).forEach(h => { if (!P[h]) out.push(k + ' bad href ' + h); });
        if (!n.it && !n.radio && !n.ref) out.push(k + ':' + n.id + ' has no items');
      });
    }
    return { n: Object.keys(P).length, out };
  });
  assert.equal(bad.n, 65);
  assert.deepEqual(bad.out, []);
  assert.deepEqual(errors, []);
});

test('every decision point produces the level the pamphlet text says', async () => {
  const { page } = await open('#screening');
  const failures = await page.evaluate(VITALS => {
    const out = [];
    for (const k of Object.keys(P)) {
      P[k].dps.forEach((n, i) => {
        if (!n.it) return;
        for (const x in S) delete S[x];
        Object.assign(S, { v: { ...VITALS }, p: k, fl: [], chk: [], step: 'intake', done: [] });
        // earlier nodes must not trigger: answer radios with their no-level option, tick inverse nodes
        P[k].dps.slice(0, i).forEach(m => {
          if (m.inv) S[m.id] = [0];
          if (m.radio) S[m.id + 'x'] = m.radio.findIndex(o => !o.L);
        });
        if (!n.inv) S[n.id] = Array.from({ length: n.n || 1 }, (_, j) => j);
        const w = walk();
        const got = w.ref ? 'ref' : w.L;
        const exp = n.inv ? (n.L || 'ref') : (n.L || (n.ref ? 'ref' : 1));
        if (String(got) !== String(exp) && !(P[k].noMC && exp === 1)) out.push(`${k}:${n.id} got ${got} expected ${exp}`);
      });
    }
    return out;
  }, VITALS);
  assert.deepEqual(failures, []);
});

test('abnormal vitals, pain 7+, or any red flag force Provider Now', async () => {
  const { page } = await open('#screening');
  const r = await page.evaluate(VITALS => {
    const run = (v, fl = []) => { for (const x in S) delete S[x]; Object.assign(S, { v: { ...VITALS, ...v }, p: 'a1', fl, chk: [], step: 'intake', done: [] }); return walk().L; };
    return { hr: run({ hr: '120' }), pain: run({ p: '7' }), flag: run({}, [0]), ok: run({}) };
  }, VITALS);
  assert.deepEqual(r, { hr: 3, pain: 3, flag: 3, ok: 1 });
});

test('medications: list, filters, search, and detail pairing', async () => {
  const { page, errors } = await open('#medications');
  assert.equal(await page.$$eval('#ml .mi', d => d.length), 44);
  const missing = await page.evaluate(() => MEDS.filter(m => !m.r.some(r => r[0] === 'ADTMC instructions') || !m.r.some(r => r[0] === 'Do not give')).map(m => m.n));
  assert.deepEqual(missing, []);
  await page.click('[data-mc="Prescription only"]');
  assert.ok((await page.$$eval('#ml .mi', d => d.length)) < 44);
  await page.click('[data-mc="All"]');
  await page.fill('#q', 'imodium');
  assert.equal(await page.$$eval('#ml .mi', d => d.length), 1);
  await page.click('#ml .mi');
  assert.ok(await page.locator('#md .dose').isVisible());
  assert.ok(await page.locator('#md .dng').isVisible());
  await page.click('[data-mt="caut"]');
  assert.ok((await page.textContent('#md .tp')).length > 10);
  assert.deepEqual(errors, []);
});

test('medications on a phone: list first, then detail with Back', async () => {
  const { page } = await open('#medications', { width: 390, height: 844 });
  assert.equal(await page.locator('#md').isVisible(), false);
  await page.click('#ml .mi >> nth=0');
  await page.waitForSelector('#md .dose', { state: 'visible' });
  assert.equal(await page.locator('#ml').isVisible(), false);
  await page.click('text=Back to all medications');
  await page.waitForSelector('#ml', { state: 'visible' });
});

test('screening: live bar changes color, Provider Now sheet opens on a red flag, None-of-these label', async () => {
  const { page, errors } = await open('#screen-a1');
  const col = () => page.$eval('#dbar', e => getComputedStyle(e).backgroundColor);
  assert.equal(await col(), 'rgb(30, 122, 60)');
  for (const [k, v] of Object.entries(VITALS)) await page.fill('[data-v=' + k + ']', v);
  await page.click('[data-go=next]');
  assert.match(await page.textContent('#actbar'), /None of these. Continue/);
  await page.locator('.opt.flg input >> nth=0').check();
  assert.ok(await page.locator('#sheet').isVisible());
  assert.match(await page.textContent('#sheet'), /Provider Now/);
  assert.equal(await col(), 'rgb(179, 38, 30)');
  await page.click('#shun');
  assert.equal(await page.locator('#sheet').count(), 0);
  assert.equal(await col(), 'rgb(30, 122, 60)');
  assert.match(await page.textContent('#actbar'), /None of these. Continue/);
  assert.deepEqual(errors, []);
});

test('chooser shows common complaints that open a protocol', async () => {
  const { page } = await open('#screening');
  assert.equal(await page.locator('.ccs a').count(), 5);
  await page.click('.ccs a >> nth=0');
  await page.waitForSelector('#dbar');
  assert.match(await page.textContent('h1'), /Intake/);
});

test('quiz pool is valid', async () => {
  const { page } = await open('#quiz');
  const bad = await page.evaluate(() => qpool().filter(q => q.o.length < 2 || q.a < 0 || q.o.some(o => !o)).length);
  assert.equal(bad, 0);
});

test('no horizontal scroll on a phone-sized screen', async () => {
  for (const h of ['#screening', '#medications', '#quiz', '#screen-a1', '#screen-c2', '#glossary']) {
    const { page } = await open(h, { width: 390, height: 844 });
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(over <= 0, h + ' overflows by ' + over + 'px');
  }
});

test('home: loads by default, search works, ticks persist and reset next day', async () => {
  const { page, errors } = await open('');
  assert.match(await page.textContent('h1'), /Aid station/);
  assert.equal(await page.locator('.tk').count(), 5);
  await page.fill('#hq', 'a-1');
  assert.ok((await page.textContent('#hr')).includes('Sore Throat'));
  await page.fill('#hq', 'ibup');
  assert.ok((await page.textContent('#hr')).toLowerCase().includes('ibuprofen'));
  await page.locator('.tk').first().click();
  assert.equal(await page.locator('.tk[aria-pressed=true]').count(), 1);
  await page.reload();
  assert.equal(await page.locator('.tk[aria-pressed=true]').count(), 1);
  await page.evaluate(() => localStorage.setItem('adtmc_got', JSON.stringify({ d: '1999-1-1', l: ['x'] })));
  await page.reload();
  assert.equal(await page.locator('.tk[aria-pressed=true]').count(), 0);
  await page.goto(URL + '#screen-a1'); await page.goto(URL + '#home');
  assert.ok((await page.textContent('.rcs')).includes('Sore Throat'));
  assert.deepEqual(errors, []);
});

test('phone: bottom tabs show on home, hide inside a screening, no sideways scroll', async () => {
  const { page } = await open('#home', { width: 390, height: 844 });
  assert.ok(await page.locator('#tabs').isVisible());
  assert.equal(await page.locator('#nav').isVisible(), false);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await page.click('#tabs a[href="#more"]');
  assert.ok((await page.textContent('#app')).includes('EFMB prep'));
  await page.goto(URL + '#screen-a1');
  assert.equal(await page.locator('#tabs').isVisible(), false);
});

test('EFMB page: readiness, practice next, lanes, logging a GO updates the count', async () => {
  const { page, errors } = await open('#efmb');
  assert.match(await page.textContent('.rdy'), /0\s+of 27 tasks/);
  assert.equal(await page.locator('.eftabs button').count(), 3);
  assert.equal(await page.locator('.eflist .trow').count(), 7);
  await page.click('[data-lane=E]');
  assert.equal(await page.locator('.eflist .trow').count(), 10);
  await page.click('[data-lane=WS]');
  assert.equal(await page.locator('.eflist .trow').count(), 10);
  await page.click('[data-lane=T]');
  assert.match(await page.textContent('.nxt'), /T1/);
  await page.evaluate(() => localStorage.setItem('efmb_pr', JSON.stringify({ T1: { n: 2, go: 1 } })));
  await page.reload();
  assert.match(await page.textContent('.rdy'), /1\s+of 27 tasks/);
  assert.match(await page.textContent('.nxt'), /T2/);
  await page.click('.eflist .trow >> nth=0');
  await page.waitForSelector('h1');
  assert.deepEqual(errors, []);
});

test('Procedures (open edition): locked note, list, practice log', async () => {
  const { page, errors } = await open('#procedures');
  assert.match(await page.textContent('.lockn'), /not in this open page/);
  const n = await page.locator('[data-pt]').count();
  assert.ok(n > 10);
  await page.fill('#pq', 'throat culture');
  assert.equal(await page.locator('[data-pt]').count(), 1);
  await page.click('[data-pt] summary');
  await page.click('[data-pl=go]');
  assert.match(await page.textContent('[data-pt]'), /graded GO 1x/);
  await page.reload();
  await page.fill('#pq', 'throat culture');
  assert.match(await page.textContent('[data-pt]'), /graded GO 1x/);
  assert.deepEqual(errors, []);
});
