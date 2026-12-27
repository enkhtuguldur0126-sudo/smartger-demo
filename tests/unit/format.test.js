import test from 'node:test';
import assert from 'node:assert/strict';
import { fmtDate, fmtPerM2, fmtPrice, fmtArea } from '../../src/lib/format.js';
import { t, getDict, path } from '../../src/i18n/index.js';

const plain = (s) => s.replace(/[\u2060]/g, '');
test('formats', () => {
  assert.equal(plain(fmtPerM2(4.8, 'mn')), '4.80 сая ₮/м²');
  assert.equal(plain(fmtPerM2(4.85, 'en')), '₮4.85M/m²');
  assert.equal(fmtPrice(290000000, 'mn'), '290 сая ₮');
  assert.equal(fmtPrice(290000000, 'en'), '₮290M');
  assert.equal(fmtPrice(268800000, 'mn'), '268.8 сая ₮');
  assert.equal(fmtDate('2027-06'), '2027.06');
  assert.equal(fmtDate('2026-11-01'), '2026.11.01');
  assert.equal(fmtArea(38, 'en'), '38.0 m²');
});
test('both languages have the same keys, none empty', () => {
  const flat = (o, at = '') => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? flat(v, `${at}${k}.`) : [[at + k, v]]));
  const mn = flat(getDict('mn')), en = flat(getDict('en'));
  assert.deepEqual(en.map((x) => x[0]).sort(), mn.map((x) => x[0]).sort());
  assert.deepEqual([...mn, ...en].filter((x) => !String(x[1]).trim()), []);
});
test('templates and paths', () => {
  assert.equal(t('{n} төсөл', { n: 3 }), '3 төсөл');
  assert.equal(path('mn', '/compare/', '/smartger-demo/'), '/smartger-demo/compare/');
  assert.equal(path('en', '/', '/smartger-demo/'), '/smartger-demo/en/');
});
