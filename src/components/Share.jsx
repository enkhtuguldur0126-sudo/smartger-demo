import { useEffect, useState } from 'react';
import { useL } from './ui.jsx';

/** Утасны хуваалцах цонхыг нээнэ. Байхгүй бол хуулна. */
export default function Share({ title, text, label, className = 'txt' }) {
  const { d } = useL(), [note, setNote] = useState('');
  useEffect(() => { if (!note) return; const id = setTimeout(() => setNote(''), 4000); return () => clearTimeout(id); }, [note]);
  const go = async () => {
    const url = location.href.split('#')[0];
    if (navigator.share) {
      try { await navigator.share({ title, text, url }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText([text, url].filter(Boolean).join('\n\n')); setNote(d.share.copied); } catch { setNote(d.share.failed); }
  };
  return <button type="button" className={className} onClick={go}><span aria-live="polite">{note || label}</span></button>;
}
