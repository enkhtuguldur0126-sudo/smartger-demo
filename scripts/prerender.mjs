// Хуудас бүрийг бэлэн HTML болгож dist-д бичнэ. JavaScript унтраалттай ч агуулга харагдана.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const { render, allRoutes } = await import('../.ssr/entry-server.js');
const tpl = readFileSync('dist/index.html', 'utf8');
const write = (file, url) => {
  const r = render(url);
  const html = tpl.replace('<html lang="mn">', `<html lang="${r.lang}">`).replace(/<title>.*?<\/title>/, () => r.head).replace('<div id="root"></div>', () => `<div id="root" data-view="${r.view}">${r.html}</div>`);
  if (html.includes('<div id="root"></div>')) throw new Error(`Хоосон хуудас: ${url}`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
};
for (const url of allRoutes()) write(`dist${url}index.html`, url);
write('dist/404.html', null);
rmSync('.ssr', { recursive: true, force: true });
console.log(`${allRoutes().length + 1} хуудас бэлэн.`);
