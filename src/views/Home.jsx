import { useEffect, useMemo, useState } from 'react';
import ProjectMap from '../components/ProjectMap.jsx';
import { Evidence, Fact, Select, Strip, Tower, checkedOf, useL } from '../components/ui.jsx';
import { asOf, getCompany, getProjects } from '../data/index.js';
import { t } from '../i18n/index.js';
import { fmtDate } from '../lib/format.js';
import { applyFilters, byHandover, legacyPath, toggleSelection } from '../lib/lists.js';
import { KEYS, factOf, lateBy, warnings } from '../lib/rules.js';
import { SHORTLIST, useSaved } from '../lib/saved.js';

const EMPTY = { district: '', rooms: '', price: '' };

function Street({ ps, shown }) {
  const { d, href, tr } = useL(), cut = ps.findIndex((p) => p.status !== 'done');
  const state = (p) => (lateBy(p) ? t(d.fact.late, { n: lateBy(p) }) : p.status === 'done' ? d.fact.handedOver : p.status === 'planning' ? d.home.notStarted : t(d.home.built, { n: p.progress.value }));
  return (
    <div className="yr grow">
      {ps.flatMap((p, i) => [
        i === cut && <div className="now" key="now"><span>{d.building.today}<em>{fmtDate(asOf)}</em></span></div>,
        <a key={p.slug} href={href(`/projects/${p.slug}/`)} className={shown.includes(p) ? undefined : 'off'}>
          <div className="st" aria-hidden="true">{p.blocks.map((b) => <Tower key={b.name} block={b} checked={checkedOf(p)} />)}</div>
          <div className="t"><b>{fmtDate(factOf(p, 'handover').value)}</b><u>{tr(p.short)}</u><small className={lateBy(p) ? 'wn' : 'mut'}>{state(p)}</small></div>
        </a>
      ])}
    </div>
  );
}
function Row({ p, picked, onPick }) {
  const { d, href, tr } = useL(), [open, setOpen] = useState(false), late = lateBy(p);
  const warn = [late > 0 && t(d.fact.late, { n: late }), KEYS.some((k) => warnings(p, k, asOf).includes('stale')) && d.fact.stale].filter(Boolean).join(', ').toLowerCase().replace(/^./, (c) => c.toUpperCase());
  return (
    <article className="pr">
      <div><h3><a href={href(`/projects/${p.slug}/`)}>{tr(p.name)}</a></h3><p className="mut sm">{tr(getCompany(p.companyId).name)}, {t(d.home.inDistrict, { name: tr(p.district.name) })}</p><Evidence p={p} />
        <button className="b2 pick" aria-pressed={picked} aria-label={`${d.home.go}: ${tr(p.short)}`} onClick={onPick}>{d.home.go}</button></div>
      <Strip p={p} />
      {warn && <p className="wn rw">{warn}</p>}
      <div className="act"><button className="txt" aria-expanded={open} aria-label={`${open ? d.home.hideSources : d.home.sources}: ${tr(p.short)}`} onClick={() => setOpen(!open)}>{open ? d.home.hideSources : d.home.sources}</button>
        <button className="b2 pick" aria-pressed={picked} aria-label={`${d.home.go}: ${tr(p.short)}`} onClick={onPick}>{d.home.go}</button></div>
      <div className={`fx${open ? ' open' : ''}`}>{KEYS.map((k) => <Fact key={k} p={p} k={k} label={d.fact[k]} />)}</div>
    </article>
  );
}
export default function Home() {
  const { d, tr, href } = useL(), h = d.home;
  const ps = useMemo(() => byHandover(getProjects()), []);
  const [f, setF] = useState(EMPTY), [sort, setSort] = useState('date'), [map, setMap] = useState(false);
  const [list, save] = useSaved(SHORTLIST), [full, setFull] = useState(false), chosen = list.map((s) => ps.find((p) => p.slug === s)).filter(Boolean);
  const pick = (slug) => { const r = toggleSelection(chosen.map((p) => p.slug), slug); setFull(r.full); if (!r.full) save(r.list); };
  useEffect(() => { const to = legacyPath(location.hash, ps); if (to) location.replace(href(to)); }, []);
  const { shown, hiddenNoPrice } = useMemo(() => applyFilters(ps, f), [f, ps]);
  const any = Object.values(f).some(Boolean), set = (k) => (v) => setF({ ...f, [k]: v });
  const districts = [...new Map(ps.map((p) => [p.district.id, tr(p.district.name)]))];
  const group = (title, rows) => rows.length > 0 && (
    <section key={title}><div className="gr"><h2>{title}</h2><span className="mut">{t(h.count, { n: rows.length })}</span></div>{rows.map((p) => <Row key={p.slug} p={p} picked={list.includes(p.slug)} onPick={() => pick(p.slug)} />)}</section>
  );
  return (
    <>
      <section className="w hm"><h1>{h.title}</h1><p className="mut">{h.lead}</p><Street ps={ps} shown={shown} /></section>
      <div className="filt"><div className="w">
        <Select id="f-district" label={h.district} value={f.district} on={f.district} onChange={set('district')} options={[['', h.allDistricts], ...districts]} />
        <Select id="f-rooms" label={h.rooms} value={f.rooms} on={f.rooms} onChange={set('rooms')} options={[['', h.allRooms], ['1', h.oneRoom], ['2', t(h.nRooms, { n: 2 })], ['3', t(h.nRooms, { n: 3 })]]} />
        <Select id="f-price" label={h.perM2} value={f.price} on={f.price} onChange={set('price')} options={[['', h.allPrices], ['low', h.low], ['mid', h.mid], ['high', h.high]]} />
        <Select id="f-sort" label={h.sort} value={sort} onChange={setSort} options={[['date', h.byDate], ['price', h.byPrice]]} />
        <button className="b2 mapb" aria-pressed={map} onClick={() => setMap(!map)}>{map ? h.hideMap : h.map}</button>
      </div></div>
      <div className="w">
        {map && <ProjectMap projects={shown} />}
        <div className="sum mut" role="status">
          {any ? <><b>{shown.length ? t(h.found, { n: shown.length }) : h.none}</b> {hiddenNoPrice > 0 && t(h.hidden, { n: hiddenNoPrice })} <button className="txt" onClick={() => { setF(EMPTY); document.getElementById('f-district')?.focus({ preventScroll: true }); }}>{h.clear}</button></>
            : <>{h.rule} <a href={href('/how-it-works/')}>{h.ruleLink}</a></>}
        </div>
        {sort === 'price' ? group(h.cheapest, [...shown].sort((a, b) => (a.price.value ?? 99) - (b.price.value ?? 99)))
          : [group(h.promised, shown.filter((p) => p.status !== 'done')), group(h.done, shown.filter((p) => p.status === 'done').reverse())]}
      </div>
      {chosen.length > 0 && (
        <aside className="tray" aria-label={h.tray}>
          <p role="status"><b>{chosen.map((p) => tr(p.short)).join(', ')}</b>{(full || chosen.length < 2) && <span className={full ? 'wn' : 'mut sm'}>{full ? h.full : h.oneMore}</span>}</p>
          <button className="txt" onClick={() => { setFull(false); save([]); }}>{h.reset}</button>
          {chosen.length > 1 && <a className="btn" href={`${href('/compare/')}?p=${chosen.map((p) => p.slug).join(',')}`}>{h.go}</a>}
        </aside>
      )}
    </>
  );
}
