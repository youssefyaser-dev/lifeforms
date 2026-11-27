// Life-like cellular automata on a wrapping grid. A rule is written "B3/S23".
export const parseRule = (s) => {
  const m = /^B([0-8]*)\/S([0-8]*)$/i.exec(String(s).trim());
  if (!m) throw new Error('rule must look like B3/S23');
  return { birth: [...m[1]].map(Number), survive: [...m[2]].map(Number) };
};

export const create = (w, h) => ({ w, h, cells: new Uint8Array(w * h), gen: 0 });
export const get = (g, x, y) => g.cells[((y + g.h) % g.h) * g.w + ((x + g.w) % g.w)];
export function set(g, x, y, v) { g.cells[((y + g.h) % g.h) * g.w + ((x + g.w) % g.w)] = v ? 1 : 0; }
export const population = (g) => g.cells.reduce((a, b) => a + b, 0);

export function neighbours(g, x, y) {
  let n = 0;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) n += get(g, x + dx, y + dy);
  return n;
}

export function step(g, rule) {
  const next = create(g.w, g.h); next.gen = g.gen + 1;
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    const n = neighbours(g, x, y), alive = g.cells[y * g.w + x];
    next.cells[y * g.w + x] = (alive ? rule.survive : rule.birth).includes(n) ? 1 : 0;
  }
  return next;
}

// Run Length Encoded patterns, the format used by pattern collections.
export function parseRle(text) {
  const lines = text.split('\n').filter((l) => !l.startsWith('#'));
  const head = /x\s*=\s*(\d+).*y\s*=\s*(\d+)/i.exec(lines[0]);
  if (!head) throw new Error('missing header');
  const w = +head[1], h = +head[2], cells = [];
  let x = 0, y = 0, run = '';
  for (const ch of lines.slice(1).join('')) {
    if (/\d/.test(ch)) run += ch;
    else if (ch === 'b' || ch === 'o') { const n = +run || 1; if (ch === 'o') for (let i = 0; i < n; i++) cells.push([x + i, y]); x += n; run = ''; }
    else if (ch === '$') { y += +run || 1; x = 0; run = ''; }
    else if (ch === '!') break;
  }
  return { w, h, cells };
}

export function stamp(g, pattern, ox, oy) { for (const [x, y] of pattern.cells) set(g, ox + x, oy + y, 1); }

export const PATTERNS = {
  Glider: 'x = 3, y = 3\nbob$2bo$3o!',
  'Gosper gun': 'x = 36, y = 9\n24bo11b$22bobo11b$12b2o6b2o12b2o$11bo3bo4b2o12b2o$2o8bo5bo3b2o14b$2o8bo3bob2o4bobo11b$10bo5bo7bo11b$11bo3bo20b$12b2o!',
  Pulsar: 'x = 13, y = 13\n2b3o3b3o2b2$o4bobo4bo$o4bobo4bo$o4bobo4bo$2b3o3b3o2b2$2b3o3b3o2b$o4bobo4bo$o4bobo4bo$o4bobo4bo2$2b3o3b3o!',
  'R-pentomino': 'x = 3, y = 3\nb2o$2ob$bo!',
};

// Elementary one dimensional automata (Wolfram rules 0 to 255). Returns rows, top to bottom.
export function elementary(rule, width, rows, seed = null) {
  const first = Array(width).fill(0);
  if (seed) seed.forEach((i) => { first[i] = 1; }); else first[Math.floor(width / 2)] = 1;
  const out = [first];
  for (let r = 1; r < rows; r++) {
    const p = out[r - 1];
    out.push(p.map((_, i) => (rule >> ((p[(i - 1 + width) % width] << 2) | (p[i] << 1) | p[(i + 1) % width])) & 1));
  }
  return out;
}
