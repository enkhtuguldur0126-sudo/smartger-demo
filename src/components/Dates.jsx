import { asOf } from '../data/index.js';
import { t } from '../i18n/index.js';
import { fmtDate } from '../lib/format.js';
import { factOf, lateBy, monthIndex } from '../lib/rules.js';
import { useL } from './ui.jsx';

// Шошгыг өөрийн хувиар нь буцааж шилжүүлнэ: хаана ч байсан зурвасаасаа хальдаггүй.
const at = (x) => ({ left: `${x}%`, transform: `translateX(-${x}%)` });
const now = () => monthIndex(asOf) + asOf.slice(8) / 31;

function Marks({ a, b, n, late, done }) {
  return (
    <>
      <i className="ax" />
      {late > 0 && <i className="g" style={{ left: `${a}%`, width: `${b - a}%` }} />}
      {!done && <i className="pq" style={{ left: `${a}%` }} />}
      <i className="mk" style={{ left: `calc(${b}% + ${late || done ? 0 : 4}px)` }} />
      <i className="td" style={{ left: `${n}%` }} />
    </>
  );
}
function DateLabel({ p, at: x }) {
  const { d } = useL(), late = lateBy(p), a = fmtDate(factOf(p, 'promised').value), b = fmtDate(factOf(p, 'handover').value);
  return <span className="lb" style={at(x)}>{late ? t(d.project.was, { a, b }) : p.status === 'done' ? b : t(d.project.first, { date: b })}</span>;
}
/** Нэг төслийн амлалтын шугам. */
export function PromiseTrack({ p }) {
  const { d } = useL(), a = factOf(p, 'promised'), b = factOf(p, 'handover');
  const z0 = Math.min(monthIndex(a.date), now() - 3), z1 = monthIndex(b.value) + 4, pos = (m) => ((m - z0) / (z1 - z0)) * 100;
  const A = pos(monthIndex(a.value)), B = pos(monthIndex(b.value)), N = pos(now());
  return (
    <div className="gt one" role="img" aria-label={t(d.project.track, { a: fmtDate(a.value), b: fmtDate(b.value), today: fmtDate(asOf) })}>
      <span className="tl" style={at(N)}>{d.building.today}</span>
      <Marks a={A} b={B} n={N} late={lateBy(p)} />
      <DateLabel p={p} at={lateBy(p) ? (A + B) / 2 : B} />
    </div>
  );
}
/** Хэд хэдэн төслийн амлалт нэг тэнхлэг дээр. */
export function PromiseChart({ ps }) {
  const { d, tr } = useL(), v = ps.flatMap((p) => [monthIndex(factOf(p, 'promised').value), monthIndex(factOf(p, 'handover').value)]).concat(now());
  const z0 = Math.min(...v) - 4, z1 = Math.max(...v) + 4, pos = (m) => ((m - z0) / (z1 - z0)) * 100, N = pos(now());
  const years = []; for (let y = Math.ceil(z0 / 12); y * 12 < z1; y++) years.push([y, pos(y * 12)]);
  const near = (x) => (Math.abs(x - N) < 6 ? 'yy hide' : Math.abs(x - N) < 17 ? 'yy near' : 'yy');
  return (
    <section className="gap">
      <h2>{d.compare.gap}</h2><p className="mut">{d.compare.gapLead}</p>
      <div className="gx">
        <div className="hd0" />
        <div className="gt hd" aria-hidden="true">{years.map(([y, x]) => <span key={y} className={near(x)} style={at(x)}>{y}</span>)}<span className="tl" style={at(N)}>{d.building.today}</span></div>
        {ps.map((p) => {
          const late = lateBy(p), A = pos(monthIndex(factOf(p, 'promised').value)), B = pos(monthIndex(factOf(p, 'handover').value));
          return (
            <div className="gr1" key={p.slug}>
              <div className="nx"><b>{tr(p.short)}</b><small className={late ? 'wn' : 'mut'}>{late ? t(d.fact.late, { n: late }) : p.status === 'done' ? d.fact.handedOver : d.compare.same}</small></div>
              <div className="gt">{years.map(([y, x]) => <i key={y} className="yl" style={{ left: `${x}%` }} />)}<Marks a={A} b={B} n={N} late={late} done={p.status === 'done'} /><DateLabel p={p} at={late ? (A + B) / 2 : B} /></div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
