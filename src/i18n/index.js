import mn from './mn.json' with { type: 'json' };
import en from './en.json' with { type: 'json' };

const BASE = import.meta.env?.BASE_URL ?? '/';
export const getDict = (l) => (l === 'en' ? en : mn);
export const t = (template, vars) => template.replace(/\{(\w+)\}/g, (_, k) => vars[k]);
export const path = (l, p, base = BASE) => base.replace(/\/$/, '') + (l === 'en' ? '/en' : '') + p;
export const asset = (f) => BASE + f;
