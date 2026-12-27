import { useCallback, useEffect, useState } from 'react';

const EVENT = 'smartger-saved', memory = {};
const read = (key) => {
  try { const v = JSON.parse(localStorage.getItem(key)); if (Array.isArray(v)) return v; } catch { /* санах ой хаалттай */ }
  return memory[key] ?? [];
};
/** Зөвхөн энэ төхөөрөмжид хадгалах жагсаалт. Серверт юу ч очихгүй. Эхний зураглалд үргэлж хоосон (бэлэн HTML-тэй таарна). */
export function useSaved(key) {
  const [list, setList] = useState([]);
  useEffect(() => {
    const sync = () => setList(read(key));
    sync(); addEventListener(EVENT, sync); addEventListener('storage', sync); addEventListener('pageshow', sync);
    return () => { removeEventListener(EVENT, sync); removeEventListener('storage', sync); removeEventListener('pageshow', sync); };
  }, [key]);
  const save = useCallback((next) => {
    memory[key] = next;
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* энэ хуудсан дотор л санана */ }
    dispatchEvent(new Event(EVENT));
  }, [key]);
  return [list, save];
}
export const SHORTLIST = 'smartger-compare';
