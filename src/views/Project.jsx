import { useEffect, useRef, useState } from 'react';
import { PromiseTrack } from '../components/Dates.jsx';
import Share from '../components/Share.jsx';
import { DemoDialog, Fact, Plate, Select, Tower, checkedOf, floorsLabel, readFact, useL } from '../components/ui.jsx';
import { getCompany, getProject, pastProjects, visitDays } from '../data/index.js';
import { t } from '../i18n/index.js';
import { fmtArea, fmtDate, fmtPerM2, fmtPrice } from '../lib/format.js';
import { SHORTLIST, useSaved } from '../lib/saved.js';
import { KEYS, builtFloors, factOf, historySummary, lateBy, level, missingProof } from '../lib/rules.js';

/** Барилга өөрөө график: огноо бүр эхний блокийн хүрсэн өндөрт зогсоно. */
function Elevation({ p }) {
  const { d } = useL(), x = d.project, h = factOf(p, 'handover'), done = p.status === 'done';
  const by = { smartger: x.checked, document: x.documented, company: x.byCompany, estimate: 'Smartger' };
  const marks = [
    ...p.milestones.map((m) => ({ percent: m.percent, date: m.date, text: m.percent ? t(d.fact.structure, { n: m.percent }) : x.foundation, source: m.source })),
    ...(p.status === 'planning' ? [{ percent: 0, date: p.progress.date, text: d.fact.notStarted, source: 'company' }] : []),
    { percent: 100, date: h.value, text: done ? d.fact.handedOver : h.source === 'estimate' ? x.estimate : x.promise, source: h.source, promise: !done, warn: lateBy(p) ? t(d.fact.late, { n: lateBy(p) }) : null }
  ];
  const [cur, setCur] = useState(Math.max(0, marks.length - 2)), at = marks[cur], said = at.promise || at.source === 'company';
  const [base, ...rest] = p.blocks, order = [...rest.reverse(), base], pc = (b) => (b.phase === 1 ? at.percent : 0);
  const Tag = marks.length > 1 ? 'button' : 'div';
  return (
    <div className="elev" style={{ '--n': Math.max(14, ...p.blocks.map((b) => b.floors)) }}>
      <p className="vh" role="status">{fmtDate(at.date)}: {floorsLabel(p, d, pc)}{at.promise ? `, ${x.promisedState}` : ''}</p>
      <div className="plot grow" role="group" aria-label={x.dates}>
        {order.map((b) => (
          <Tower key={b.name} block={b} percent={pc(b)} checked={said ? 0 : 100}>
            <span className="nm">{t(d.building.block, { name: b.name })}</span>
            {b === base && marks.map((m, i) => {
              const f = builtFloors(base.floors, m.percent), q = m.promise || m.source === 'company';
              return (
                <span key={m.date + m.percent} className={`lv${m.percent ? '' : ' zero'}${q ? ' claim' : ''}`} style={{ bottom: `calc(var(--fh) * ${f})` }}>
                  <Tag aria-pressed={marks.length > 1 ? i === cur : undefined} onClick={marks.length > 1 ? () => setCur(i) : undefined}><b>{fmtDate(m.date)}</b>{m.warn && <span className="wn">{m.warn}</span>}<span>{m.text}, {by[m.source]}</span></Tag>
                </span>
              );
            })}
          </Tower>
        ))}
      </div>
    </div>
  );
}
function summary(p, d) {
  const x = d.project, s = historySummary(p), h = factOf(p, 'handover');
  if (p.status === 'done') return t(x.sDone, { date: fmtDate(h.value) });
  if (!s.priceRises && !s.monthsLate) return x.sNone;
  return [s.priceRises && t(x.sRise, { n: s.priceRises, d: s.priceDelta }), s.monthsLate ? t(x.sLate, { n: s.monthsLate }) : x.sOnTime, h.source === 'estimate' && x.sEstimate].filter(Boolean).join(' ');
}
function Visit({ p, open, onClose }) {
  const { d, l, tr } = useL(), x = d.project, [sent, setSent] = useState(false), [home, setHome] = useState(''), [day, setDay] = useState('0');
  const close = () => { setSent(false); onClose(); };
  const room = (u) => `${u.rooms === 1 ? d.home.oneRoom : t(d.home.nRooms, { n: u.rooms })}, ${fmtArea(u.area, l)}`;
  return (
    <DemoDialog open={open} onClose={close}>
      {sent ? null : (
        <form className="in" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
          <h2 id="dlg-t">{x.visit}</h2><p className="mut">{tr(p.name)}</p>
          <label htmlFor="v-home">{x.homeType}</label><Select id="v-home" label={x.homeType} value={home} onChange={setHome} options={[['', x.any], ...p.units.map((u, i) => [String(i), room(u)])]} />
          <label htmlFor="v-day">{x.day}</label><Select id="v-day" label={x.day} value={day} onChange={setDay} options={visitDays.map((v, i) => [String(i), tr(v)])} />
          <button className="btn wide">{x.send}</button><button type="button" className="txt wide" onClick={close}>{x.cancel}</button>
        </form>
      )}
    </DemoDialog>
  );
}
export default function Project({ slug }) {
  const { l, d, href, tr } = useL(), x = d.project, p = getProject(slug), price = readFact(p, 'price', l, d);
  const [visit, setVisit] = useState(false), [dock, setDock] = useState(false), cta = useRef(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setDock(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(cta.current); return () => io.disconnect();
  }, []);
  const [list, save] = useSaved(SHORTLIST), [asked, setAsked] = useSaved(`smartger-asked-${slug}`), QS = ['q1', 'q2', 'q3', 'q5', 'q6', 'q7', 'q4'];
  const pair = list.includes(slug) ? list : list.length < 3 ? [...list, slug] : [slug];
  const need = missingProof(p).map((k) => d.fact[k]).join(', '), tick = (q) => setAsked(asked.includes(q) ? asked.filter((a) => a !== q) : [...asked, q]);
  const free = p.units.reduce((n, u) => n + u.available, 0), all = p.totalUnits.value, ph2 = p.phases[1], block2 = p.blocks.find((b) => b.phase === 2);
  const status = (u) => (u.available ? t(x.nFree, { n: u.available }) : { reserved: x.reserved, sold: x.soldOne, not_on_sale: x.notOnSale }[u.status]);
  const plain = (f, v) => ({ value: v, source: `${d.fact[f.source]}, ${fmtDate(f.date)}`, level: level(f) });
  const past = pastProjects(p);
  return (
    <div className="pj">
      <div className="w top"><a href={href('/')}>{d.site.projects}</a><Share title={tr(p.name)} label={d.share.label} /></div>
      <div className="w proj">
        <Elevation p={p} />
        <div className="info">
          <h1>{tr(p.name)}</h1><p className="mut">{tr(getCompany(p.companyId).name)}, {tr(p.district.name)}</p>
          <div className="fl">{KEYS.map((k) => <Fact key={k} p={p} k={k} label={d.fact[k]} note />)}</div>
          <div className="cta" ref={cta}><button className="btn" onClick={() => setVisit(true)}>{x.visit}</button><a className="b2" href={`${href('/compare/')}?p=${pair.join(',')}`} onClick={() => save(pair)}>{x.compare}</a></div>
        </div>
      </div>
      <div className="ground"><div className="w"><p className="note mut sm">
        {p.status !== 'done' && p.milestones.length > 0 && `${x.tap} `}{p.progress.source === 'company' && p.progress.value > 0 && `${x.said} `}
        {ph2 && t(ph2.current.state ? x.phase2lost : x.phase2, { block: t(d.building.block, { name: block2.name }), date: fmtDate(ph2.promised.value) })}
      </p></div></div>
      <nav className="jump" aria-label={x.jump}><div className="w">{[['units', x.jUnits], ['history', x.jHistory], ['docs', x.jDocs], ['past', x.jPast], ['ask', x.jAsk]].map(([i, s]) => <a key={i} href={`#${i}`}>{s}</a>)}</div></nav>
      <div className="w">
        <section className="band" id="units">
          <h2>{free ? t(x.free, { all, n: free }) : p.status === 'planning' ? x.notOnSale : x.sold}</h2>
          {free > 0 && <div className="free" aria-hidden="true"><i style={{ width: `${(free / all) * 100}%` }} /></div>}
          <table className="ut"><thead><tr><th>{x.type}</th><th>{x.area}</th><th>{d.fact.price}</th><th>{x.status}</th></tr></thead>
            <tbody>{p.units.map((u, i) => <tr key={i}><td><b>{u.rooms === 1 ? d.home.oneRoom : t(d.home.nRooms, { n: u.rooms })}</b></td><td className="mut">{fmtArea(u.area, l)}, {t(d.building.block, { name: u.block })}</td><td>{u.price.state ? d.fact.notPublished : fmtPrice(u.price.value, l)}</td><td>{status(u)}</td></tr>)}</tbody></table>
          <p className="mut sm">{d.fact.company}, {fmtDate(p.lastUpdate)}</p>
        </section>
        <section className="band" id="history">
          <h2>{x.history}</h2><p className="big">{summary(p, d)}</p>
          {p.status !== 'done' && <PromiseTrack p={p} />}
          {p.prices.length > 1 ? <><h3>{x.priceHistory}</h3><div className="steps">{p.prices.map((f) => <Plate key={f.date} {...plain(f, fmtPerM2(f.value, l))} />)}</div></>
            : p.prices.length === 1 && <p className="mut">{t(x.onePrice, { price: fmtPerM2(p.prices[0].value, l), date: fmtDate(p.prices[0].date) })}</p>}
        </section>
        <div className="half">
          <section className="band" id="docs"><h2>{x.docs}</h2><div className="fl">{['permit', 'escrow', 'totalUnits'].map((k) => <Fact key={k} p={p} k={k} label={d.fact[k]} />)}{p.amenities.map((a) => <Plate key={a.label.mn} label={tr(a.label)} {...plain(a.fact, tr(a.fact.value))} />)}</div></section>
          <section className="band" id="past"><h2>{x.past}</h2><div className="fl">{past.length ? past.map((c) => <Plate key={c.name.mn} label={fmtDate(c.handover)} value={tr(c.name)} href={c.slug && href(`/projects/${c.slug}/`)} note={c.units ? t(x.homes, { n: c.units }) : x.office} level={c.fact ? level(c.fact) : 'n'} source={c.fact ? d.fact[c.fact.source] : x.noSource} />) : <p className="mut">{x.noPast}</p>}</div></section>
        </div>
      </div>
      <section className="askb" id="ask"><div className="w">
        <div><h2>{x.ask}</h2><p className="mut">{x.askLead}</p><p className="need"><span className="mut">{x.proof}</span><b>{need}</b></p>
          <Share className="b2" label={x.sendQs} title={tr(p.name)} text={[tr(p.name), `${x.proof}: ${need}`, ...QS.map((q, i) => `${i + 1}. ${x[q]}`)].join('\n')} /></div>
        <div>{QS.map((q) => <label className="q" key={q}><input type="checkbox" checked={asked.includes(q)} onChange={() => tick(q)} /><span>{x[q]}</span></label>)}<p className="mut sm cnt" role="status">{asked.length > 0 && `${t(x.asked, { all: QS.length, n: asked.length })}. `}{x.saved}</p></div>
      </div></section>
      <div className={`dock${dock ? ' on' : ''}`}><span><b>{price.value}</b><span className="mut sm">{p.status === 'done' ? d.fact.handedOver : d.fact.handover} {fmtDate(factOf(p, 'handover').value)}</span></span><button className="btn" onClick={() => setVisit(true)}>{x.visit}</button></div>
      <Visit p={p} open={visit} onClose={() => setVisit(false)} />
    </div>
  );
}
