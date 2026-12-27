import { factOf } from './rules.js';

export const byHandover = (ps) => [...ps].sort((a, b) => (factOf(a, 'handover').value < factOf(b, 'handover').value ? -1 : 1));
const inBand = { low: (v) => v < 4.5, mid: (v) => v >= 4.5 && v <= 5, high: (v) => v > 5 };

export function applyFilters(ps, { district, rooms, price } = {}) {
  let hiddenNoPrice = 0;
  const shown = ps.filter((p) => {
    if (district && p.district.id !== district) return false;
    if (rooms && !p.units.some((u) => u.rooms === +rooms)) return false;
    if (!price || !inBand[price]) return true;
    if (p.price.value === undefined) { hiddenNoPrice++; return false; }
    return inBand[price](p.price.value);
  });
  return { shown, hiddenNoPrice };
}
/** Хуучин (v1) хуваалцсан холбоосыг шинэ хаяг руу шилжүүлнэ. */
export function legacyPath(hash, ps) {
  const [, view, id] = hash.replace(/^#/, '').split('/');
  if (view === 'project') { const p = ps.find((x) => x.legacyId === id); return p ? `/projects/${p.slug}/` : null; }
  return { compare: '/compare/', 'how-it-works': '/how-it-works/' }[view] ?? null;
}
/** Харьцуулах холбоос: танигдах төслийг үлдээж, давхардлыг хасаад, хоёр хүртэл нөхнө. */
export function parseSelection(param, all) {
  const out = [...new Set((param ?? '').split(','))].filter((s) => all.includes(s)).slice(0, 3);
  for (const s of all) if (out.length < 2 && !out.includes(s)) out.push(s);
  return out;
}
/** Харьцуулах жагсаалтад нэмж хасна. Гурваас хэтрэхэд сонгосныг нь чимээгүй хасахгүй, full гэж мэдэгдэнэ. */
export function toggleSelection(list, slug) {
  if (list.includes(slug)) return { list: list.filter((s) => s !== slug), full: false };
  return list.length < 3 ? { list: [...list, slug], full: false } : { list, full: true };
}
