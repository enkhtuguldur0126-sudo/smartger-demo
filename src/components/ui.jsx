import { createContext, useContext, useEffect, useRef } from 'react';
import { asOf } from '../data/index.js';
import { getDict, path, t } from '../i18n/index.js';
import { fmtDate, fmtPerM2 } from '../lib/format.js';
import { KEYS, builtFloors, factOf, historySummary, lateBy, level, provenCount, warnings } from '../lib/rules.js';

export const Locale = createContext('mn');
/** l = хэл, d = бичвэр, href = тухайн хэлний хаяг, tr = {mn,en} утга */
export function useL() {
  const l = useContext(Locale);
  return { l, d: getDict(l), href: (p) => path(l, p), tr: (o) => o[l] };
}

const sourceText = (f, d) => (f.source ? `${d.fact[f.source]}, ${fmtDate(f.date)}` : f.state === 'not_found' ? t(d.fact.searched, { date: fmtDate(f.searchedOn) }) : d.fact.noPrice);

/** Төслийн нэг мэдээллийг уншигдах хэлбэрт оруулна: утга, анхааруулга, эх сурвалж, түвшин. */
export function readFact(p, key, l, d) {
  const f = factOf(p, key), w = warnings(p, key, asOf);
  let v = f.value;
  if (f.state) v = f.state === 'not_found' ? d.fact.notFound : d.fact.notPublished;
  else if (key === 'price') v = fmtPerM2(v, l);
  else if (key === 'handover' || key === 'promised') v = fmtDate(v);
  else if (key === 'progress') v = p.status === 'done' ? d.fact.finished : v ? t(d.fact.structure, { n: v }) : d.fact.notStarted;
  else if (v === true) v = d.fact.yes;
  else if (typeof v === 'object') v = v[l];
  const warn = w.map((x) => (x === 'late' ? t(d.fact.late, { n: lateBy(p) }) : d.fact.stale)).join(', ');
  let note;
  if (key === 'price' && !f.state) {
    const { priceDelta } = historySummary(p);
    note = priceDelta ? t(d.fact.risen, { n: priceDelta }) : d.fact.from;
  }
  if (key === 'handover' && !warn) note = p.status === 'done' ? d.fact.handedOver : d.fact.onTime;
  return { value: String(v), warn: warn && warn[0].toUpperCase() + warn.slice(1).toLowerCase(), note, source: sourceText(f, d), level: level(f) };
}

/** Гол дүрэм: дүүрсэн = нотлогдсон, тасархай = зөвхөн хэлсэн. */
export function Plate({ label, value, warn, note, source, level: lv, href }) {
  return (
    <div className={`p ${lv}`}>
      {label && <span className="lb">{label}</span>}
      <div className="v">{href ? <a href={href}>{value}</a> : value}{warn && <span className="wn">{warn}</span>}{note && <small>{note}</small>}</div>
      <small className="so">{source}</small>
    </div>
  );
}
export function Fact({ p, k, label, note }) {
  const { l, d } = useL(), f = readFact(p, k, l, d);
  return <Plate label={label} {...f} note={note ? f.note : undefined} />;
}
/** Утсанд: дөрвөн мэдээлэл нэг мөрөнд. Төслүүд доош нэг баганаар таарч, хооронд нь харьцуулахад амар. */
export function Strip({ p }) {
  const { l, d } = useL();
  return (
    <div className="sp">{KEYS.map((k) => {
      const f = readFact(p, k, l, d), raw = factOf(p, k);
      const v = raw.state ? f.value : k === 'price' ? t(d.fact.millions, { n: raw.value.toFixed(2) }) : k === 'progress' && raw.value && p.status !== 'done' ? `${raw.value}%` : f.value;
      return <div key={k} className={`p ${f.level}`}><span className="lb">{k === 'price' ? d.home.allPrices : d.fact[k]}</span><span className="v">{v}</span></div>;
    })}</div>
  );
}
export function Evidence({ p }) {
  const { d } = useL(), n = provenCount(p), lv = (k) => level(factOf(p, k));
  return (
    <div className="ev">
      <span className="pf4" role="img" aria-label={KEYS.map((k) => `${d.fact[k]}: ${d.fact[lv(k)]}`).join(', ')}>{KEYS.map((k) => <i key={k} className={lv(k)} />)}</span>
      <span>{n ? t(d.fact.proven, { n }) : d.fact.noProof}</span>
    </div>
  );
}

/** Нэг блок. checked хүртэлх давхар дүүрэн, түүнээс дээш built хүртэл тасархай (зөвхөн хэлсэн). */
export function Tower({ block, percent = block.percent, checked = percent, style, children }) {
  const built = builtFloors(block.floors, percent), sure = builtFloors(block.floors, Math.min(checked, percent));
  return (
    <div className="tw" style={{ '--r': block.ratio, '--m': Math.max(3, Math.round(block.ratio * 4)), ...style }}>
      {Array.from({ length: block.floors }, (_, i) => block.floors - 1 - i).map((i) => (
        <i key={i} className={i < sure ? 'on' : i < built ? 'on said' : undefined} style={i < built ? { '--i': i } : undefined} />
      ))}
      {children}
    </div>
  );
}
export const checkedOf = (p) => (p.progress.source === 'company' ? 0 : 100);
export const floorsLabel = (p, d, at = (b) => b.percent) =>
  p.blocks.map((b) => t(d.building.floors, { name: b.name, built: builtFloors(b.floors, at(b)), of: b.floors })).join(', ');

export function Select({ label, options, value, onChange, on, id, swap }) {
  return (
    <span className="sel" data-swap={swap}>
      <select id={id} aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={on ? 'on' : undefined}>
        {options.map(([v, text, off]) => <option key={v} value={v} disabled={off}>{text}</option>)}
      </select>
    </span>
  );
}

/** Загвар цонх. Юу ч илгээхгүй, хадгалахгүй. */
export function DemoDialog({ open, onClose, children }) {
  const { d } = useL(), ref = useRef(null);
  useEffect(() => { const e = ref.current; if (open && !e.open) e.showModal(); if (!open && e.open) e.close(); }, [open]);
  return (
    <dialog ref={ref} aria-labelledby="dlg-t" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      {open && (children || (
        <div className="in">
          <h2 id="dlg-t">{d.dialog.title}</h2>
          <p>{d.dialog.body}</p>
          <button className="btn wide" autoFocus onClick={onClose}>{d.dialog.ok}</button>
        </div>
      ))}
    </dialog>
  );
}
export function Rows({ items }) {
  return <dl className="rows">{items.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>;
}
export function Section({ id, title, lead, children }) {
  return <section className="sec" id={id}><div><h2>{title}</h2>{lead && <p className="mut">{lead}</p>}</div><div>{children}</div></section>;
}
