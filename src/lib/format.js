// U+2060: «₮/м²» хоёр мөрөнд тасрахаас хамгаална.
export const fmtDate = (iso) => iso.replaceAll('-', '.');
export const fmtPerM2 = (millions, l) => (l === 'mn' ? `${millions.toFixed(2)} сая ₮/\u2060м²` : `₮${millions.toFixed(2)}M/\u2060m²`);
export const fmtPrice = (tugrik, l) => { const m = Math.round(tugrik / 1e5) / 10; return l === 'mn' ? `${m} сая ₮` : `₮${m}M`; };
export const fmtArea = (m2, l) => `${m2.toFixed(1)} ${l === 'mn' ? 'м²' : 'm²'}`;
