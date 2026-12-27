import { renderToString } from 'react-dom/server';
import App from './App.jsx';
import { getProject } from './data/index.js';
import { getDict, path, t } from './i18n/index.js';
import { allRoutes, parseRoute } from './routes.js';

export { allRoutes };
const SITE = 'https://enkhtuguldur0126-sudo.github.io';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** Нэг хаягийн бэлэн HTML ба толгой хэсэг (гарчиг, хуваалцах зураг). */
export function render(url) {
  const route = url === null ? { ...parseRoute('/'), view: 'notfound' } : parseRoute(url);
  const { locale: l, view, slug } = route, d = getDict(l), p = slug && getProject(slug);
  const title = `${{ home: d.home.title, compare: d.compare.title, how: d.how.title, developers: d.dev.title, dashboard: t(d.dash.title, { name: getProject('khavryn-tuyaa').short[l] }), notfound: d.missing.title, project: p && t(d.project.title, { name: p.name[l] }) }[view]} | Smartger`;
  const img = SITE + path('mn', `/og/${slug ?? 'home'}-${l}.png`);
  const head = [
    `<title>${esc(title)}</title>`, `<meta name="description" content="${esc(d.site.desc)}">`, '<meta name="robots" content="noindex">',
    ...(view === 'notfound' ? [] : [
      ...['mn', 'en'].map((x) => `<link rel="alternate" hreflang="${x}" href="${SITE}${path(x, route.path)}">`),
      `<meta property="og:title" content="${esc(title)}">`, `<meta property="og:description" content="${esc(d.site.desc)}">`, `<meta property="og:url" content="${SITE}${path(l, route.path)}">`,
      '<meta property="og:type" content="website">', `<meta property="og:image" content="${img}">`, '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">', '<meta name="twitter:card" content="summary_large_image">'
    ])
  ].join('\n    ');
  return { lang: l, view, head, html: renderToString(<App route={route} />) };
}
