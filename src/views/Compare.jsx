import { useEffect, useState } from 'react';
import { PromiseChart } from '../components/Dates.jsx';
import { Evidence, Plate, Select, Tower, checkedOf, floorsLabel, readFact, useL } from '../components/ui.jsx';
import { getProject, getProjects } from '../data/index.js';
import { t } from '../i18n/index.js';
import { parseSelection } from '../lib/lists.js';
import { SHORTLIST, useSaved } from '../lib/saved.js';
import { missingProof } from '../lib/rules.js';

const ALL = getProjects().map((p) => p.slug);
const ROWS = ['price', 'promised', 'handover', 'permit', 'progress', 'escrow', 'totalUnits'];

export default function Compare() {
  const { l, d, href, tr } = useL(), c = d.compare;
  const [sel, setSel] = useState(() => parseSelection(null, ALL)), [diff, setDiff] = useState(false), [list, save] = useSaved(SHORTLIST);
  useEffect(() => { const q = new URLSearchParams(location.search).get('p'); if (q) setSel(parseSelection(q, ALL)); else if (list.length) setSel(parseSelection(list.join(','), ALL)); }, [list]);
  const choose = (next) => { setSel(next); history.replaceState(null, '', `?p=${next.join(',')}`); save(next); };
  const ps = sel.map(getProject), n = ps.length;
  const rows = ROWS.map((k) => [k, ps.map((p) => readFact(p, k, l, d))]);
  const shown = rows.filter(([, fs]) => !diff || new Set(fs.map((f) => f.value + f.level + (f.warn ?? ''))).size > 1);
  const sum = Math.max(...ps.map((p) => p.blocks.reduce((a, b) => a + b.ratio, 0)));
  const label = (k) => (k === 'handover' ? d.fact.current : d.fact[k]);
  return (
    <div className={n > 2 ? 't3' : undefined} style={{ '--n': n }}>
      <section className="w hm cm"><h1>{c.title}</h1><p className="mut">{c.lead}</p></section>
      <div className="cb w" style={{ '--top': Math.max(...ps.flatMap((p) => p.blocks.map((b) => b.floors))), '--sum': sum }}>
        <div className="cmp"><span className="l" />{ps.map((p) => <div key={p.slug} className="st" role="img" aria-label={`${tr(p.short)}: ${floorsLabel(p, d)}`}>{p.blocks.map((b) => <Tower key={b.name} block={b} checked={checkedOf(p)} />)}</div>)}</div>
        <div className="ground" />
        <div className="cmp"><span className="l mut sm">{c.proof}</span>{ps.map((p) => <Evidence key={p.slug} p={p} />)}</div>
      </div>
      <div className="ch"><div className="w"><div className="cmp"><span className="l" />{ps.map((p, i) => (
        <div key={i}><span className="nm">{tr(p.short)}</span><Select id={`c${i}`} swap={c.swap} label={t(c.nth, { n: i + 1 })} value={p.slug} onChange={(v) => choose(sel.map((s, j) => (j === i ? v : s)))} options={getProjects().map((q) => [q.slug, tr(q.short), sel.includes(q.slug) && q !== p])} /></div>
      ))}</div></div></div>
      <div className="w">
        <PromiseChart ps={ps} />
        <div className="bar"><label className="chk"><input type="checkbox" checked={diff} onChange={(e) => setDiff(e.target.checked)} />{c.diff}</label>
          <button className="b2" onClick={() => choose(n < 3 ? [...sel, ALL.find((s) => !sel.includes(s))] : sel.slice(0, 2))}>{n < 3 ? c.add : c.remove}</button></div>
        {shown.map(([k, fs]) => <div className="cmp cr" key={k}><span className="mut l">{label(k)}</span>{fs.map((f, i) => <Plate key={i} {...f} note={undefined} />)}</div>)}
        {shown.length < rows.length && <p className="mut hid" role="status">{t(c.hid, { n: rows.length - shown.length })}</p>}
        <div className="cmp cr last"><b className="l">{c.ask}</b>{ps.map((p) => <ul key={p.slug}>{missingProof(p).map((k) => <li key={k}>{d.fact[k]}</li>)}{!missingProof(p).length && <li>{c.nothing}</li>}<li><a href={href(`/projects/${p.slug}/`)}>{tr(p.short)}</a></li></ul>)}</div>
      </div>
    </div>
  );
}
