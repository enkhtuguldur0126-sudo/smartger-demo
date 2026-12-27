import test from 'node:test';
import assert from 'node:assert/strict';
import { asOf, getProjects, getProject, allFacts } from '../../src/data/index.js';

test('five fictional projects with unique slugs', () => {
  assert.deepEqual(getProjects().map((p) => p.slug), ['khavryn-tuyaa', 'tsenkher-khundii', 'khukh-narsan-denj', 'sumber-3', 'sumber-2']);
});
test('every fact has a source and a real date, or says it was not found', () => {
  for (const p of getProjects()) for (const f of allFacts(p)) {
    if (f.state === 'not_published') continue;
    if (f.state === 'not_found') { assert.ok(f.searchedOn <= asOf, p.slug); continue; }
    assert.ok(['company', 'document', 'smartger', 'estimate'].includes(f.source), `${p.slug} ${JSON.stringify(f)}`);
    assert.match(f.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(f.date <= asOf);
  }
});
test('every localized text exists in both languages', () => {
  const walk = (o, at) => {
    if (!o || typeof o !== 'object') return;
    if ('mn' in o || 'en' in o) { assert.ok(o.mn && o.en, at); return; }
    for (const [k, v] of Object.entries(o)) walk(v, `${at}.${k}`);
  };
  walk(getProjects(), 'projects');
});
test('free homes add up', () => {
  const free = (s) => getProject(s).units.reduce((n, u) => n + u.available, 0);
  assert.equal(free('khavryn-tuyaa'), 62);
  assert.equal(free('tsenkher-khundii'), 20);
});
