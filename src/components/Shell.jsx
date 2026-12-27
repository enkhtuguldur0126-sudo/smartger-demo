import { useEffect, useRef, useState } from 'react';
import { asOf } from '../data/index.js';
import { asset, path, t } from '../i18n/index.js';
import { fmtDate } from '../lib/format.js';
import { PAGES } from '../routes.js';
import { useL } from './ui.jsx';

const KEY = 'smartger-theme';
function ThemeButton() {
  const { d } = useL(), [dark, setDark] = useState(false);
  useEffect(() => {
    const q = matchMedia('(prefers-color-scheme: dark)');
    const read = () => setDark((document.documentElement.dataset.theme ?? (q.matches ? 'dark' : 'light')) === 'dark');
    read(); q.addEventListener('change', read);
    return () => q.removeEventListener('change', read);
  }, []);
  const flip = () => {
    const next = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = next; setDark(!dark);
    try { localStorage.setItem(KEY, next); } catch { /* хувийн горимд хадгалахгүй, гэхдээ сэлгэнэ */ }
  };
  return (
    <button className="th" aria-label={dark ? d.site.light : d.site.dark} onClick={flip}>
      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.25" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M10 2.75a7.25 7.25 0 0 1 0 14.5z" fill="currentColor" /></svg>
      <span>{dark ? d.site.light : d.site.dark}</span>
    </button>
  );
}
export default function Shell({ route, children }) {
  const { l, d, href } = useL(), [open, setOpen] = useState(false), btn = useRef(null);
  const other = l === 'mn' ? 'en' : 'mn';
  const cur = { project: 'projects', home: 'projects', dashboard: 'developers' }[route.view] ?? route.view;
  const links = [['projects', PAGES.home], ['compare', PAGES.compare], ['how', PAGES.how], ['developers', PAGES.developers]];
  useEffect(() => {
    if (!open) return;
    const esc = (e) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); } };
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, [open]);
  return (
    <>
      <a className="skip" href="#m">{d.site.skip}</a>
      <aside className="demo">{d.site.demo}</aside>
      <header className={open ? 'open' : undefined}>
        <div className="w">
          <a className="brand" href={href('/')}><img src={asset('logo-mark.png')} alt="" width="32" height="32" />Smartger</a>
          <nav id="nav" aria-label={d.site.nav}>
            {links.map(([k, p]) => <a key={k} href={href(p)} aria-current={cur === k ? 'page' : undefined}>{d.site[k]}</a>)}
            <ThemeButton />
          </nav>
          <a className="lang" lang={other} hrefLang={other} href={path(other, route.path)} onClick={(e) => { e.currentTarget.href = path(other, route.path) + location.search; }}>{d.site.other}</a>
          <button ref={btn} className="menu" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{open ? d.site.close : d.site.menu}</button>
        </div>
      </header>
      <main id="m" tabIndex="-1">{children}</main>
      <footer>
        <div className="w">
          <div><b>Smartger</b><p className="mut">{d.site.trust}</p><p className="mut sm">{t(d.site.asOf, { date: fmtDate(asOf) })}</p></div>
          <ul>{links.map(([k, p]) => <li key={k}><a href={href(p)}>{d.site[k]}</a></li>)}</ul>
        </div>
      </footer>
    </>
  );
}
