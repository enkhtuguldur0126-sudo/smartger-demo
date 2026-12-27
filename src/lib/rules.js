// Итгэлийн дүрмүүд: эх сурвалжийн түвшин, хуучирсан эсэх, хойшилсон сар.
export const STALE_DAYS = 60;
export const KEYS = ['price', 'handover', 'permit', 'progress'];

const day = (iso) => Date.parse(`${iso}T00:00:00Z`) / 864e5;
export const daysBetween = (from, to) => Math.round(day(to) - day(from));
export const isStale = (date, asOf) => daysBetween(date, asOf) > STALE_DAYS;
export const daysLeft = (date, asOf) => Math.max(0, STALE_DAYS - daysBetween(date, asOf));

export const monthIndex = (iso) => +iso.slice(0, 4) * 12 + +iso.slice(5, 7) - 1;
export const monthsLate = (promised, current) => Math.max(0, monthIndex(current) - monthIndex(promised));

/** k = Smartger шалгасан, d = баримттай, c = зөвхөн хэлсэн, n = олдоогүй */
export const level = (fact) => ({ smartger: 'k', document: 'd', company: 'c', estimate: 'c' })[fact.source] ?? 'n';
export const isProven = (fact) => 'kd'.includes(level(fact));

export const factOf = (p, key) => (key === 'handover' ? p.phases[0].current : key === 'promised' ? p.phases[0].promised : p[key]);
export const lateBy = (p) => monthsLate(p.phases[0].promised.value, p.phases[0].current.value);

export function warnings(p, key, asOf) {
  const out = [], f = factOf(p, key);
  if (key === 'handover' && lateBy(p) > 0) out.push('late');
  if (['price', 'handover', 'progress'].includes(key) && p.status !== 'done' && f.date && isStale(f.date, asOf)) out.push('stale');
  return out;
}
export function historySummary(p) {
  const v = p.prices.map((x) => x.value);
  const rises = v.filter((x, i) => i && x > v[i - 1]).length;
  return { priceRises: rises, priceDelta: rises ? Math.round((v.at(-1) - v[0]) * 100) / 100 : 0, monthsLate: lateBy(p) };
}
export const builtFloors = (floors, percent) => Math.round((floors * percent) / 100);
export const provenCount = (p) => KEYS.filter((k) => isProven(factOf(p, k))).length;
/** Худалдан авагч баримтыг нь нэхэх ёстой зүйлс. */
export const missingProof = (p) =>
  ['price', 'handover', 'permit', 'progress', 'escrow'].filter((k) => !(k === 'progress' && p.status === 'planning') && !isProven(factOf(p, k)));
