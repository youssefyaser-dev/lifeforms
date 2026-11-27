import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRule, create, get, set, population, neighbours, step, parseRle, stamp, PATTERNS, elementary } from '../src/life.js';

const LIFE = parseRule('B3/S23');
const pts = (g) => { const o = []; for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (get(g, x, y)) o.push(`${x},${y}`); return o.sort(); };

test('rule parsing', () => {
  assert.deepEqual(parseRule('B3/S23'), { birth: [3], survive: [2, 3] });
  assert.deepEqual(parseRule('b36/s23'), { birth: [3, 6], survive: [2, 3] });
  assert.throws(() => parseRule('23/3'));
});

test('grid wraps around the edges', () => {
  const g = create(5, 5); set(g, -1, -1, 1);
  assert.equal(get(g, 4, 4), 1);
  assert.equal(neighbours(g, 0, 0), 1);
});

test('a block never changes', () => {
  const g = create(6, 6); [[2, 2], [3, 2], [2, 3], [3, 3]].forEach(([x, y]) => set(g, x, y, 1));
  assert.deepEqual(pts(step(g, LIFE)), pts(g));
});

test('a blinker has period two', () => {
  const g = create(5, 5); [[1, 2], [2, 2], [3, 2]].forEach(([x, y]) => set(g, x, y, 1));
  const a = step(g, LIFE);
  assert.deepEqual(pts(a), ['2,1', '2,2', '2,3']);
  assert.deepEqual(pts(step(a, LIFE)), pts(g));
  assert.equal(a.gen, 1);
});

test('a glider moves one cell diagonally every four steps', () => {
  let g = create(12, 12); stamp(g, parseRle(PATTERNS.Glider), 1, 1);
  const start = pts(g);
  for (let i = 0; i < 4; i++) g = step(g, LIFE);
  assert.deepEqual(pts(g), start.map((p) => p.split(',').map(Number)).map(([x, y]) => `${x + 1},${y + 1}`).sort());
});

test('the R-pentomino grows', () => {
  let g = create(40, 40); stamp(g, parseRle(PATTERNS['R-pentomino']), 18, 18);
  assert.equal(population(g), 5);
  for (let i = 0; i < 30; i++) g = step(g, LIFE);
  assert.ok(population(g) > 20);
});

test('RLE parsing', () => {
  const p = parseRle(PATTERNS.Glider);
  assert.deepEqual([p.w, p.h, p.cells.length], [3, 3, 5]);
  assert.deepEqual(parseRle(PATTERNS['Gosper gun']).cells.length, 36);
  assert.throws(() => parseRle('nonsense'));
});

test('the Gosper gun emits a glider every 30 generations', () => {
  let g = create(60, 30); stamp(g, parseRle(PATTERNS['Gosper gun']), 2, 2);
  const p0 = population(g);
  for (let i = 0; i < 30; i++) g = step(g, LIFE);
  assert.equal(population(g), p0 + 5);
});

test('other rules: a lone cell dies and Seeds births', () => {
  const g = create(5, 5); set(g, 2, 2, 1);
  assert.equal(population(step(g, parseRule('B2/S'))), 0);
  const seeds = create(5, 5); set(seeds, 1, 2, 1); set(seeds, 2, 2, 1);
  assert.ok(population(step(seeds, parseRule('B2/S'))) > 0);
});

test('elementary rule 90 draws a Sierpinski triangle', () => {
  const rows = elementary(90, 9, 4);
  assert.deepEqual(rows[0], [0, 0, 0, 0, 1, 0, 0, 0, 0]);
  assert.deepEqual(rows[1], [0, 0, 0, 1, 0, 1, 0, 0, 0]);
  assert.deepEqual(rows[2], [0, 0, 1, 0, 0, 0, 1, 0, 0]);
  assert.deepEqual(rows[3], [0, 1, 0, 1, 0, 1, 0, 1, 0]);
});

test('rule 30 and rule 0', () => {
  assert.deepEqual(elementary(30, 7, 2)[1], [0, 0, 1, 1, 1, 0, 0]);
  assert.ok(elementary(0, 7, 3)[2].every((v) => v === 0));
});
