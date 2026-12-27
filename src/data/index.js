// Хуудсууд өгөгдлийг зөвхөн эндээс уншина. Дараа нь сантай болбол ганц энэ файлыг солино.
import projects from './projects.json' with { type: 'json' };
import companies from './companies.json' with { type: 'json' };
import meta from './meta.json' with { type: 'json' };

// Жишээ өгөгдлийн «өнөөдөр». Зочны цагаас хамаарахгүй, ингэснээр шошго хугацаа өнгөрөхөд хуурамчаар хуучрахгүй.
export const asOf = meta.asOf;
export const { visitDays, requests, question } = meta;
export const getProjects = () => projects;
export const getProject = (slug) => projects.find((p) => p.slug === slug);
export const getCompany = (id) => companies.find((c) => c.id === id);
export const allFacts = (p) => [
  p.price, p.permit, p.escrow, p.totalUnits, p.progress,
  ...p.phases.flatMap((x) => [x.promised, x.current]),
  ...p.units.map((u) => u.price), ...p.prices, ...p.milestones, ...p.amenities.map((a) => a.fact)
];
/** Компанийн бусад хүлээлгэн өгсөн төсөл, шинэ нь эхэнд. Баримтгүй бол fact нь null. */
export function pastProjects(p) {
  const own = projects.filter((x) => x.companyId === p.companyId && x.slug !== p.slug && x.status === 'done')
    .map((x) => ({ slug: x.slug, name: x.short, units: x.totalUnits.value, handover: x.phases[0].current.value, fact: x.phases[0].current }));
  return [...own, ...getCompany(p.companyId).past.map((x) => ({ ...x, fact: null }))].sort((a, b) => (a.handover < b.handover ? 1 : -1));
}
