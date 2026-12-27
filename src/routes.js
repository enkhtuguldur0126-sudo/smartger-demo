import { getProjects, getProject } from './data/index.js';

export const PAGES = { home: '/', compare: '/compare/', how: '/how-it-works/', developers: '/for-developers/', dashboard: '/for-developers/dashboard/' };

export function parseRoute(pathname) {
  let p = pathname.replace(/index\.html$/, '');
  if (!p.endsWith('/')) p += '/';
  const locale = p.startsWith('/en/') ? 'en' : 'mn';
  if (locale === 'en') p = p.slice(3);
  const slug = p.match(/^\/projects\/([^/]+)\/$/)?.[1];
  if (slug && getProject(slug)) return { locale, view: 'project', slug, path: p };
  const view = Object.keys(PAGES).find((k) => PAGES[k] === p);
  return view ? { locale, view, path: p } : { locale, view: 'notfound', path: '/' };
}
export const allRoutes = () =>
  ['', '/en'].flatMap((pre) => [...Object.values(PAGES), ...getProjects().map((p) => `/projects/${p.slug}/`)].map((p) => pre + p));
