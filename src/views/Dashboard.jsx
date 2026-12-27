import { useState } from 'react';
import { DemoDialog, Section, Tower, floorsLabel, readFact, useL } from '../components/ui.jsx';
import { asOf, getCompany, getProject, question, requests } from '../data/index.js';
import { t } from '../i18n/index.js';
import { fmtDate } from '../lib/format.js';
import { daysLeft, factOf } from '../lib/rules.js';

/** Самбарын загвар. Төлөв зөвхөн санах ойд, хуудсыг дахин ачаалахад буцна. */
export default function Dashboard() {
  const { l, d, tr } = useL(), x = d.dash, p = getProject('khavryn-tuyaa'), checked = p.progress.value;
  const [n, setN] = useState(checked), [ok, setOk] = useState([]), [photo, setPhoto] = useState(false), [dlg, setDlg] = useState(false);
  const move = (by) => setN((v) => Math.min(100, Math.max(0, v + by))), at = (b) => (b.phase === 1 ? n : 0);
  const waiting = requests.length - ok.length;
  const due = ['price', 'progress', 'handover'].map((k) => ({ k, left: daysLeft(factOf(p, k).date, asOf), value: readFact(p, k, l, d).value })).sort((a, b) => a.left - b.left);
  return (
    <>
      <section className="w hm"><h1>{t(x.title, { name: tr(p.short) })}</h1><p className="mut">{t(x.lead, { company: tr(getCompany(p.companyId).name) })}</p></section>
      <div className="w ds">
        <div className="ed"><h2>{x.progress}</h2>
          <div className="stp"><button aria-label={x.less} disabled={n === 0} onClick={() => move(-1)}>−</button><output aria-live="polite"><b>{n}%</b><span className="mut sm">{x.phase}</span></output><button aria-label={x.more} disabled={n === 100} onClick={() => move(1)}>+</button></div>
          <button className={`up ${photo ? 'd' : ''}`} aria-pressed={photo} onClick={() => setPhoto(!photo)}><b>{photo ? x.photoDone : x.photo}</b><span className="mut sm">{x.photoNote}</span></button>
          <button className="btn wide" onClick={() => setDlg(true)}>{x.update}</button>
        </div>
        <div className="pv"><h2>{x.preview}</h2><div className="st" role="img" aria-label={floorsLabel(p, d, at)}>{p.blocks.map((b) => <Tower key={b.name} block={b} percent={at(b)} checked={checked} />)}</div><div className="ground" /><p className="mut sm">{x.previewNote}</p></div>
      </div>
      <div className="w">
        <Section title={x.due} lead={x.dueLead}><ul className="ls">{due.map((u) => <li key={u.k}><b>{d.fact[u.k]}</b><span>{u.value}</span><span className={u.left < 14 ? 'wn' : 'mut'}>{t(x.left, { n: u.left })}</span><button className="b2" aria-label={`${x.renew}: ${d.fact[u.k]}`} onClick={() => setDlg(true)}>{x.renew}</button></li>)}</ul></Section>
        <Section title={x.requests} lead={waiting ? t(x.requestsLead, { n: waiting }) : x.allDone}><ul className="ls">{requests.map((r) => { const done = ok.includes(r.n); return <li key={r.n}><b>{t(x.buyer, { n: r.n })}</b><span>{t(d.home.nRooms, { n: r.rooms })}, {t(d.building.block, { name: r.block })}</span><span className="mut">{r.when}</span><button className="b2" disabled={done} aria-label={`${done ? x.confirmed : x.confirm}: ${t(x.buyer, { n: r.n })}`} onClick={() => { setOk([...ok, r.n]); setDlg(true); }}>{done ? x.confirmed : x.confirm}</button></li>; })}</ul></Section>
        <Section title={x.question}><p className="big">{tr(question.text)}</p><p className="mut">{t(x.questionNote, { date: fmtDate(question.date) })}</p><button className="b2" onClick={() => setDlg(true)}>{x.answer}</button></Section>
      </div>
      <DemoDialog open={dlg} onClose={() => setDlg(false)} />
    </>
  );
}
