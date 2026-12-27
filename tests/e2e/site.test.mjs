// Браузерын шалгалт. Эхлээд: npm run build. Дараа нь: node --test tests/e2e/site.test.mjs
// Playwright төслийн сан биш (package.json-д байхгүй): суулгасан компьютерт л ажиллана.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname, join } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2' };
const PAGES = ['', 'compare/', 'how-it-works/', 'for-developers/', 'for-developers/dashboard/', ...['khavryn-tuyaa', 'tsenkher-khundii', 'khukh-narsan-denj', 'sumber-3', 'sumber-2'].map((s) => `projects/${s}/`)];
const BOTH = PAGES.flatMap((p) => [p, `en/${p}`]);
let browser, server, B;
before(async () => {
  server = createServer((q, r) => {
    let f = join('dist', decodeURIComponent(new URL(q.url, 'http://x').pathname).replace('/smartger-demo', ''));
    if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
    const ok = existsSync(f); r.writeHead(ok ? 200 : 404, { 'content-type': TYPE[ok ? extname(f) : '.html'] ?? 'text/plain' }); r.end(readFileSync(ok ? f : 'dist/404.html'));
  }).listen(0);
  B = `http://localhost:${server.address().port}/smartger-demo/`;
  browser = await chromium.launch();
});
after(async () => { await browser.close(); server.close(); });
async function open(path = '', { w = 360, h = 740, ...opt } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', colorScheme: 'light', ...opt });
  const page = await ctx.newPage(); page.setDefaultTimeout(8000); page.problems = [];
  page.on('pageerror', (e) => page.problems.push(e.message));
  page.on('console', (m) => m.type() === 'error' && !/tile|ERR_/.test(m.text()) && page.problems.push(m.text()));
  page.on('response', (r) => r.status() >= 400 && r.url().startsWith(B) && !path.includes('nope') && page.problems.push(r.url()));
  await page.goto(B + path); return page;
}
const done = async (p) => { assert.deepEqual(p.problems, []); await p.context().close(); };

// Тестүүд бие даасан тул зэрэг ажиллана.
describe('site', { concurrency: 4 }, () => {
for (const w of [360, 390, 768, 1024, 1280]) test(`no sideways scroll, clipped text or errors at ${w}`, async () => {
  for (const path of BOTH) {
    const p = await open(path, { w, h: 800 });
    const r = await p.evaluate(() => ({
      wide: document.documentElement.scrollWidth, demo: /зохиомол|fictional/.test(document.querySelector('.demo').innerText), lang: document.documentElement.lang,
      cut: [...document.querySelectorAll('.p,.p .v,.p .lb,.tabs,.tray,.btn,.b2,.yr a,td,.lv>*,.ev,.nx,h1,h2')].filter((e) => e.offsetWidth && e.scrollWidth > e.clientWidth + 1).map((e) => `${e.className}:${e.innerText.slice(0, 40)}`)
    }));
    assert.ok(r.wide <= w, `${path} ${r.wide}`); assert.ok(r.demo, path); assert.equal(r.lang, path.startsWith('en/') ? 'en' : 'mn');
    assert.deepEqual(r.cut, [], path); await done(p);
  }
});
test('price, date, permit, progress and button fit the first phone screen', async () => {
  for (const path of BOTH.filter((x) => x.includes('projects/'))) {
    const p = await open(path); const y = await p.locator('.cta .btn').evaluate((e) => e.getBoundingClientRect().bottom);
    assert.ok(y <= 740, `${path} ${y}`); await done(p);
  }
});
test('price stays on one line next to its unit', async () => {
  for (const w of [360, 390, 1280]) { const p = await open('projects/khavryn-tuyaa/', { w }); const h = await p.locator('.info .p').first().locator('.v').evaluate((e) => { const r = document.createRange(); r.selectNodeContents(e.firstChild); return r.getClientRects().length; }); assert.equal(h, 1, `${w}`); await done(p); }
});
test('controls are at least 44px high', async () => {
  for (const path of PAGES) for (const w of [360, 1280]) {
    const p = await open(path, { w });
    const small = await p.evaluate(() => [...document.querySelectorAll('button,select,header a,footer a,.tabs a,.top a,.jump a,h3 a,.b2,.btn,.q,.chk')].filter((e) => e.offsetHeight && e.offsetHeight < 44).map((e) => `${e.tagName}.${e.className} ${e.innerText.slice(0, 20)} ${e.offsetHeight}`));
    assert.deepEqual(small, [], path); await done(p);
  }
});
test('content is readable without JavaScript, each page has its own title and share image', async () => {
  const titles = new Set();
  for (const path of BOTH) {
    const p = await open(path, { javaScriptEnabled: false }); titles.add(await p.title());
    assert.ok((await p.locator('h1').innerText()).length > 5);
    if (path === 'projects/khavryn-tuyaa/') assert.match((await p.locator('.info').innerText()).replace(/\u2060/g, ''), /4\.85 сая ₮\/м²/);
    const img = await p.locator('meta[property="og:image"]').getAttribute('content');
    const file = `dist/${img.split('/smartger-demo/')[1]}`; assert.ok(existsSync(file), file);
    const b = readFileSync(file); assert.deepEqual([b.readUInt32BE(16), b.readUInt32BE(20)], [1200, 630]); await done(p);
  }
  assert.equal(titles.size, 20);
});
test('pressing a date redraws the building', async () => {
  const p = await open('projects/khavryn-tuyaa/'), s = p.locator('.elev [role=status]');
  assert.match(await s.innerText(), /A блок 10\/16 давхар, B блок 7\/12 давхар, C блок 0\/16/);
  await p.click('.lv button:has-text("2026.03.15")'); assert.match(await s.innerText(), /A блок 6\/16/);
  await p.click('.lv button:has-text("2027.06")'); assert.match(await s.innerText(), /A блок 16\/16.*амласан байдал/);
  assert.equal(await p.locator('.plot .on:not(.said)').count(), 0, 'a promise is never drawn as proven'); await done(p);
});
test('late project shows the delay; missing permit says when it was searched', async () => {
  let p = await open('projects/tsenkher-khundii/'); assert.match(await p.locator('.info').innerText(), /7 сар хойшилсон, хуучирсан/i); assert.equal(await p.locator('.plot .on:not(.said)').count(), 0); await done(p);
  p = await open('projects/khukh-narsan-denj/'); assert.match(await p.locator('.info').innerText(), /Олдоогүй\s+Сүүлд хайсан 2026\.10\.05/); await done(p);
});
test('visit form asks for nothing personal, sends nothing, says so', async () => {
  const p = await open('projects/khavryn-tuyaa/'); await p.waitForLoadState('networkidle');
  let sent = 0; p.on('request', () => sent++);
  await p.click('.cta .btn'); assert.equal(await p.locator('dialog input').count(), 0);
  await p.click('dialog .btn'); assert.match(await p.locator('dialog').innerText(), /Мэдээлэл илгээгдээгүй/);
  await p.click('dialog .btn'); assert.equal(await p.locator('dialog[open]').count(), 0); assert.equal(sent, 0);
  await p.click('.cta .btn'); assert.equal(await p.locator('dialog select').count(), 2, 'opens fresh again'); await p.keyboard.press('Escape'); assert.equal(await p.locator('dialog[open]').count(), 0); await done(p);
});
test('filters explain hidden projects and can be cleared', async () => {
  const p = await open(); await p.selectOption('#f-price', 'mid');
  assert.match(await p.locator('.sum').innerText(), /2 төсөл олдлоо.*Үнэ нийтлээгүй 3 төсөл/); assert.equal(await p.locator('.pr').count(), 2); assert.equal(await p.locator('.yr .off').count(), 3);
  await p.selectOption('#f-price', 'high'); assert.match(await p.locator('.sum').innerText(), /Тохирох төсөл олдсонгүй/);
  await p.click('.sum .txt'); assert.equal(await p.locator('.pr').count(), 5);
  await p.selectOption('#f-sort', 'price'); assert.match(await p.locator('.pr h3').first().innerText(), /Сүмбэр 3/); await done(p);
});
test('map loads only when asked, and its failure keeps the list', async () => {
  const p = await open(); const tiles = []; p.on('request', (r) => /openstreetmap/.test(r.url()) && tiles.push(1));
  await p.route('**/tile.openstreetmap.org/**', (r) => r.abort()); await p.waitForTimeout(200); assert.equal(tiles.length, 0);
  await p.click('.mapb'); await p.waitForSelector('.pin a'); await p.waitForFunction(() => /ачаалсангүй/.test(document.querySelector('.map p').innerText));
  assert.equal(await p.locator('.pin a').count(), 5); assert.equal(await p.locator('.pr').count(), 5);
  await p.selectOption('#f-district', 'bayanzurkh'); assert.equal(await p.locator('.pin a').count(), 2);
  await p.locator('.pin a').first().click(); await p.waitForURL(/projects/); await done(p);
});
test('old shared links open the new pages', async () => {
  const p = await open('#/project/p-khavryn-tuyaa'); await p.waitForURL(/projects\/khavryn-tuyaa\/$/); await done(p);
});
test('compare: swap, add, remove, differences, address', async () => {
  const p = await open('projects/sumber-3/'); await p.click('.cta .b2'); await p.waitForURL(/compare\/\?p=sumber-3/);
  await p.waitForFunction(() => document.querySelector('#c0').value === 'sumber-3');
  await p.selectOption('#c1', 'sumber-2'); assert.match(p.url(), /p=sumber-3,sumber-2$/);
  await p.click('.bar .b2'); assert.equal(await p.locator('.ch select').count(), 3); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await p.click('.bar .b2'); assert.equal(await p.locator('.ch select').count(), 2);
  await p.check('.chk input'); assert.match(await p.locator('.hid').innerText(), /Ижил \d мөрийг/);
  await p.click('.lang'); await p.waitForURL(/en\/compare\/\?p=sumber-3,sumber-2/); await p.waitForFunction(() => document.querySelector('#c0').value === 'sumber-3'); await done(p);
  const bad = await open('compare/?p=nope,sumber-2,sumber-2'); await bad.waitForFunction(() => document.querySelector('#c0').value === 'sumber-2'); assert.equal(await bad.locator('.ch select').count(), 2); await done(bad);
});
test('dashboard redraws, stops at the ends, saves nothing', async () => {
  const p = await open('for-developers/dashboard/'), more = p.locator('.stp button').last();
  for (let i = 0; i < 7; i++) await more.click();
  assert.match(await p.locator('output').innerText(), /69%/); assert.match(await p.locator('.pv .st').getAttribute('aria-label'), /A блок 11\/16/);
  assert.equal(await p.locator('.pv .tw').first().locator('.said').count(), 1, 'the unchecked floor is dashed');
  for (let i = 0; i < 31; i++) await more.click(); assert.ok(await more.isDisabled());
  assert.match(await p.locator('.ls').first().innerText(), /8 хоног үлдсэн[\s\S]*17 хоног үлдсэн/);
  await p.locator('.ls').last().locator('.b2').first().click(); assert.match(await p.locator('dialog').innerText(), /Энэ бол загвар/); await p.click('dialog .btn');
  assert.match(await p.locator('.ls').last().innerText(), /Баталсан/);
  await p.reload(); assert.match(await p.locator('output').innerText(), /62%/); await done(p);
});
test('developers page names no price of our own', async () => {
  const p = await open('for-developers/'); assert.doesNotMatch(await p.locator('main').innerText(), /₮|\d\s*сая/); await done(p);
});
test('theme survives reload, and works when storage is blocked', async () => {
  let p = await open('', { w: 1280 }); await p.click('.th'); await p.reload(); assert.equal(await p.evaluate(() => document.documentElement.dataset.theme), 'dark'); await done(p);
  p = await open('', { w: 1280 }); await p.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } })); await p.reload(); await p.click('.th');
  assert.equal(await p.evaluate(() => getComputedStyle(document.body).backgroundColor), 'rgb(7, 19, 39)'); await done(p);
});
test('phone menu is always visible, also without JavaScript; language keeps the page', async () => {
  let p = await open('how-it-works/', { javaScriptEnabled: false }); await p.click('.tabs a:has-text("Харьцуулах")'); await p.waitForURL(/compare\/$/); await done(p);
  p = await open('how-it-works/'); assert.equal(await p.locator('.tabs a').count(), 4); assert.match(await p.locator('.tabs [aria-current]').innerText(), /Шалгалт/);
  await p.click('.lang'); await p.waitForURL(/en\/how-it-works\/$/); await p.click('.lang'); await p.waitForURL(/smartger-demo\/how-it-works\/$/); await done(p);
});
test('choose projects in the list, compare them, keep them after reload', async () => {
  const p = await open(); const add = (n) => p.locator(`.act .pick[aria-label$="${n}"]`).click();
  await add('Хаврын Туяа'); await p.hover('.act .pick[aria-pressed=true]'); assert.equal(await p.locator('.act .pick[aria-pressed=true]').evaluate((e) => getComputedStyle(e).backgroundColor), 'rgb(11, 27, 51)', 'chosen stays readable on hover'); assert.match(await p.locator('.tray').innerText(), /Дахиад нэг/); assert.equal(await p.locator('.tray .btn').count(), 0);
  await add('Сүмбэр 3'); await add('Сүмбэр 2'); assert.equal(await p.locator('.tabs b').innerText(), '3');
  await add('Цэнхэр Хөндий'); assert.match(await p.locator('.tray').innerText(), /Гурваас олон/); assert.equal(await p.locator('.act .pick[aria-pressed=true]').count(), 3);
  await p.reload(); assert.equal(await p.locator('.act .pick[aria-pressed=true]').count(), 3);
  await p.click('.tray .btn'); await p.waitForURL(/p=khavryn-tuyaa,sumber-3,sumber-2/); await p.waitForFunction(() => document.querySelectorAll('.ch select').length === 3);
  await p.goBack(); await p.click('.tray .txt'); assert.equal(await p.locator('.tray').count(), 0); await done(p);
});
test('phone list shows sources and dates on request', async () => {
  const p = await open(), row = p.locator('.pr').nth(1); assert.ok(!(await row.locator('.fx').isVisible()));
  await row.locator('.act .txt').click(); assert.match(await row.locator('.fx').innerText(), /Smartger шалгасан, 2026\.11\.10/); await done(p);
});
test('native phone sharing gets the project and its questions', async () => {
  const p = await open('projects/khavryn-tuyaa/'); await p.evaluate(() => { navigator.share = async (x) => { window.shared = x; }; });
  await p.click('.askb .b2'); const x = await p.evaluate(() => window.shared); assert.match(x.text, /барьцаанд/); assert.match(x.url, /projects\/khavryn-tuyaa\/$/); await done(p);
});
test('question ticks stay on the device; questions can be copied', async () => {
  const p = await open('projects/khavryn-tuyaa/', { permissions: ['clipboard-read', 'clipboard-write'] });
  await p.evaluate(() => { navigator.share = undefined; }); await p.locator('.q input').nth(3).check(); assert.match(await p.locator('.cnt').innerText(), /7 асуултаас 1-ийг/);
  await p.click('.askb .b2'); await p.waitForFunction(() => /Хууллаа/.test(document.querySelector('.askb .b2').innerText));
  const c = await p.evaluate(() => navigator.clipboard.readText()); assert.match(c, /Үнэ, Хугацаа[\s\S]*7\. [\s\S]*projects\/khavryn-tuyaa\/$/);
  await p.reload(); assert.ok(await p.locator('.q input').nth(3).isChecked()); await done(p);
});
test('unknown address offers a way home', async () => {
  const p = await open('nope/deep/x'); await p.click('.nf .btn'); await p.waitForURL(B); p.problems = p.problems.filter((x) => !/404/.test(x)); await done(p);
});
});
