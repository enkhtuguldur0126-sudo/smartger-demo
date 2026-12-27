import { Plate, Rows, Section, Tower, readFact, useL } from '../components/ui.jsx';
import { getProject } from '../data/index.js';
import { fmtDate } from '../lib/format.js';

const pair = (o, ...ks) => ks.map((k) => [o[k], o[`${k}b`]]);

export function How() {
  const { l, d, href } = useL(), h = d.how, kt = getProject('khavryn-tuyaa'), kn = getProject('khukh-narsan-denj');
  const ex = [['k', kt, 'progress'], ['d', kt, 'permit'], ['c', kt, 'handover'], ['n', kn, 'permit']];
  return (
    <>
      <section className="w hm"><h1>{h.title}</h1><p className="lead">{h.lead}</p>
        <div className="lvs">{ex.map(([k, p, f]) => <div key={k}><Plate label={d.fact[f]} {...readFact(p, f, l, d)} note={undefined} /><div><h2>{h[`${k}T`]}</h2><p className="mut">{h[`${k}B`]}</p></div></div>)}</div>
      </section>
      <div className="w">
        <Section title={h.steps} lead={h.stepsLead}><ol className="ol">{['s1', 's2', 's3', 's4'].map((s) => <li key={s}>{h[s]}</li>)}</ol></Section>
        <Section title={h.words}><Rows items={pair(h, 'w1', 'w2', 'w3')} /></Section>
        <Section title={h.cannot}><Rows items={pair(h, 'c1', 'c2', 'c3')} /></Section>
        <Section title={h.money}><Rows items={pair(h, 'm1', 'm2', 'm3')} /><a className="btn" href={href('/')}>{h.cta}</a></Section>
      </div>
    </>
  );
}
export function Developers() {
  const { l, d, href } = useL(), v = d.dev, kt = getProject('khavryn-tuyaa'), f = readFact(kt, 'progress', l, d);
  const side = (title, note, checked, fact) => <div><h2>{title}</h2><div className="st" aria-hidden="true">{kt.blocks.slice(0, 2).map((b) => <Tower key={b.name} block={b} checked={checked} />)}</div><Plate label={d.fact.progress} {...fact} /><p className="mut">{note}</p></div>;
  return (
    <>
      <section className="w hm dv"><div><h1>{v.title}</h1><p className="lead">{v.lead}</p><div className="cta"><a className="btn" href={href('/for-developers/dashboard/')}>{v.try}</a><a className="b2" href={href('/projects/khavryn-tuyaa/')}>{v.see}</a></div></div>
        <div className="ba">{side(v.before, v.beforeNote, 0, { ...f, level: 'c', source: `${d.fact.company}, ${fmtDate(kt.progress.date)}` })}{side(v.after, v.afterNote, 100, f)}</div></section>
      <div className="w">
        <Section title={v.get}><Rows items={pair(v, 'g1', 'g2', 'g3')} /></Section>
        <Section title={v.give}><Rows items={pair(v, 'v1', 'v2', 'v3')} /></Section>
        <Section title={v.never}><Rows items={pair(v, 'n1', 'n2', 'n3')} /></Section>
        <Section title={v.pilot}><p className="big">{v.pilotB}</p><a className="btn" href={href('/for-developers/dashboard/')}>{v.try}</a></Section>
      </div>
    </>
  );
}
export function NotFound() {
  const { d, href } = useL();
  return <section className="w hm nf"><h1>{d.missing.title}</h1><p className="lead">{d.missing.body}</p><a className="btn" href={href('/')}>{d.missing.home}</a></section>;
}
