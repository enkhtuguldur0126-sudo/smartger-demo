import test from 'node:test';
import assert from 'node:assert/strict';
import { asOf, getProject, getProjects } from '../../src/data/index.js';
import { isStale, daysLeft, monthsLate, level, warnings, historySummary, builtFloors, missingProof, provenCount } from '../../src/lib/rules.js';

const kt = getProject('khavryn-tuyaa'), tk = getProject('tsenkher-khundii'), kn = getProject('khukh-narsan-denj'), s2 = getProject('sumber-2');

test('60 days is fresh, 61 is stale', () => {
  assert.equal(isStale('2026-10-24', asOf), false);
  assert.equal(isStale('2026-10-23', asOf), true);
});
test('days left until a fact goes stale', () => {
  assert.equal(daysLeft('2026-11-01', asOf), 8);
  assert.equal(daysLeft('2026-11-10', asOf), 17);
  assert.equal(daysLeft('2026-01-01', asOf), 0);
});
test('late months', () => {
  assert.equal(monthsLate('2026-10', '2027-05'), 7);
  assert.equal(monthsLate('2027-06', '2027-06'), 0);
  assert.equal(monthsLate('2027-06', '2027-01'), 0);
});
test('filled means proven, dashed means only said', () => {
  assert.equal(level({ source: 'smartger' }), 'k');
  assert.equal(level({ source: 'document' }), 'd');
  assert.equal(level({ source: 'company' }), 'c');
  assert.equal(level({ source: 'estimate' }), 'c');
  assert.equal(level({ state: 'not_found' }), 'n');
});
test('warnings', () => {
  assert.deepEqual(warnings(kt, 'price', asOf), []);
  assert.deepEqual(warnings(tk, 'handover', asOf), ['late', 'stale']);
  assert.deepEqual(warnings(kn, 'progress', asOf), ['stale']);
  assert.deepEqual(warnings(kt, 'permit', asOf), [], 'documents do not expire');
  assert.deepEqual(warnings(s2, 'progress', asOf), [], 'finished projects do not go stale');
});
test('history summary', () => {
  assert.deepEqual(historySummary(kt), { priceRises: 2, priceDelta: 0.35, monthsLate: 0 });
  assert.deepEqual(historySummary(tk), { priceRises: 0, priceDelta: 0, monthsLate: 7 });
});
test('floors', () => {
  assert.equal(builtFloors(16, 62), 10);
  assert.equal(builtFloors(12, 62), 7);
  assert.equal(builtFloors(12, 40), 5);
  assert.equal(builtFloors(16, 100), 16);
});
test('what to ask proof for', () => {
  assert.deepEqual(missingProof(kt), ['price', 'handover']);
  assert.deepEqual(missingProof(kn), ['price', 'handover', 'permit', 'escrow'], 'no progress to prove before building starts');
  assert.equal(provenCount(kt), 2);
  assert.equal(provenCount(tk), 0);
  assert.equal(getProjects().length, 5);
});
