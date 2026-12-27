// Хуваалцах зургуудыг (public/og/*.png) зурна. Төслийн нэр, үнэ, хугацаа өөрчлөгдвөл дахин ажиллуул: node scripts/share-images.mjs
// Playwright суулгасан компьютерт ажиллана; сайтыг build хийхэд хэрэггүй.
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { getProjects } from '../src/data/index.js';
import { getDict } from '../src/i18n/index.js';
import { byHandover } from '../src/lib/lists.js';
import { fmtDate, fmtPerM2 } from '../src/lib/format.js';
import { builtFloors } from '../src/lib/rules.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const b64 = (f) => readFileSync(f).toString('base64'), css = readFileSync('src/styles/app.css', 'utf8').replace('/fonts/geologica.woff2', `data:font/woff2;base64,${b64('public/fonts/geologica.woff2')}`);
const tower = (p, b) => `<div class="tw" style="--r:${b.ratio};--m:${Math.max(3, Math.round(b.ratio * 4))}">${Array.from({ length: b.floors }, (_, i) => b.floors - 1 - i).map((i) => `<i class="${i < builtFloors(b.floors, b.percent) ? `on${p.progress.source === 'company' ? ' said' : ''}` : ''}"></i>`).join('')}</div>`;
const page = await (await chromium.launch()).newPage({ viewport: { width: 1200, height: 630 }, colorScheme: 'light' });
mkdirSync('public/og', { recursive: true });
for (const l of ['mn', 'en']) for (const p of [null, ...getProjects()]) {
  const d = getDict(l), ps = p ? [p] : byHandover(getProjects());
  const text = p ? `<h1>${p.name[l]}</h1><p>${[p.price.value ? fmtPerM2(p.price.value, l) : null, `${p.status === 'done' ? d.fact.handedOver : d.fact.handover} ${fmtDate(p.phases[0].current.value)}`].filter(Boolean).map((x) => `<span>${x}</span>`).join('')}</p>` : `<h1>${d.home.title}</h1>`;
  await page.setContent(`<style>${css}
  body{width:1200px;height:630px;overflow:hidden;position:relative}.og{padding:52px 64px}.og h1{font-size:${p ? 62 : 58}px;margin-top:26px;max-width:${p ? 560 : 1000}px}.og p{display:grid;gap:4px;font-size:32px;line-height:44px;margin-top:22px}.logo{display:flex;gap:14px;align-items:center;font-size:30px;font-weight:600}
  .st{position:absolute;right:64px;bottom:72px;gap:14px;--fh:${p ? 28 : 17}px;${p ? '' : 'left:64px;justify-content:space-between'}}.tw{width:calc(${p ? 118 : 74}px*var(--r))}.gd{position:absolute;inset:auto 0 0;height:72px;background:var(--ink);color:var(--bg);display:flex;align-items:center;padding:0 64px;font-size:23px}</style>
  <div class="og"><div class="logo"><img width="46" height="46" src="data:image/png;base64,${b64('public/logo-mark.png')}">Smartger</div>${text}</div><div class="st">${ps.flatMap((x) => x.blocks.map((b) => tower(x, b))).join('')}</div><div class="gd">${d.site.demo}</div>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `public/og/${p ? p.slug : 'home'}-${l}.png` });
}
await page.context().browser().close();
