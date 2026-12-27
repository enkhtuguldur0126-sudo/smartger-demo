import test from 'node:test';
import assert from 'node:assert/strict';
import { getProjects } from '../../src/data/index.js';
import { applyFilters, legacyPath, parseSelection, toggleSelection, byHandover } from '../../src/lib/lists.js';
import { parseRoute, allRoutes } from '../../src/routes.js';

const ps = getProjects(), slugs = (r) => r.map((p) => p.slug), all = slugs(ps);
test('projects stand in order of handover', () => {
  assert.deepEqual(slugs(byHandover(ps)), ['sumber-2', 'sumber-3', 'tsenkher-khundii', 'khavryn-tuyaa', 'khukh-narsan-denj']);
});
test('price filter reports unpublished prices', () => {
  const r = applyFilters(ps, { price: 'mid' });
  assert.deepEqual(slugs(r.shown), ['khavryn-tuyaa', 'sumber-3']);
  assert.equal(r.hiddenNoPrice, 3);
});
test('hidden count ignores projects that fail another filter', () => {
  assert.equal(applyFilters(ps, { price: 'mid', district: 'khan-uul' }).hiddenNoPrice, 1);
});
test('rooms and district combine', () => {
  assert.deepEqual(slugs(applyFilters(ps, { rooms: '2', district: 'bayanzurkh' }).shown), ['khavryn-tuyaa', 'sumber-3']);
});
test('old links', () => {
  assert.equal(legacyPath('#/project/p-khavryn-tuyaa', ps), '/projects/khavryn-tuyaa/');
  assert.equal(legacyPath('#/project/p-sumber-3/x', ps), '/projects/sumber-3/');
  assert.equal(legacyPath('#/compare', ps), '/compare/');
  assert.equal(legacyPath('#/admin', ps), null);
  assert.equal(legacyPath('', ps), null);
});
test('compare link: unknown, repeated or too many projects', () => {
  assert.deepEqual(parseSelection(null, all), ['khavryn-tuyaa', 'tsenkher-khundii']);
  assert.deepEqual(parseSelection('sumber-3', all), ['sumber-3', 'khavryn-tuyaa']);
  assert.deepEqual(parseSelection('x,sumber-3,sumber-3', all), ['sumber-3', 'khavryn-tuyaa']);
  assert.deepEqual(parseSelection('sumber-2,sumber-3,khavryn-tuyaa,tsenkher-khundii', all), ['sumber-2', 'sumber-3', 'khavryn-tuyaa']);
});
test('routes', () => {
  assert.equal(allRoutes().length, 20);
  assert.deepEqual(parseRoute('/en/projects/sumber-3/'), { locale: 'en', view: 'project', slug: 'sumber-3', path: '/projects/sumber-3/' });
  assert.equal(parseRoute('/compare').view, 'compare');
  assert.equal(parseRoute('/projects/nope/').view, 'notfound');
  assert.equal(parseRoute('/').view, 'home');
});

test('shortlist: adds, removes, stops at three without dropping a choice', () => {
  assert.deepEqual(toggleSelection([], 'a'), { list: ['a'], full: false });
  assert.deepEqual(toggleSelection(['a', 'b'], 'a'), { list: ['b'], full: false });
  assert.deepEqual(toggleSelection(['a', 'b', 'c'], 'd'), { list: ['a', 'b', 'c'], full: true });
  assert.deepEqual(toggleSelection(['a', 'b', 'c'], 'c'), { list: ['a', 'b'], full: false });
});
