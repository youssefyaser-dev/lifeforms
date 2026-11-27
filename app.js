import { parseRule, create, set, get, step, population, parseRle, stamp, PATTERNS, elementary } from './src/life.js';

const $ = (id) => document.getElementById(id), cv = $('cv'), ctx = cv.getContext('2d'), CELL = 8, W = 90, H = 60;
const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const NAMES = { 'B3/S23': "Conway's Life", 'B36/S23': 'HighLife, has a small replicator', 'B2/S': 'Seeds, every cell dies each turn', 'B3678/S34678': 'Day and Night, symmetric' };
let g = create(W, H), rule = parseRule('B3/S23'), timer = null, mode = '2d';
$('pat').innerHTML = Object.keys(PATTERNS).map((n) => `<option>${n}</option>`).join('');
$('quick').innerHTML = [30, 90, 110, 184].map((n) => `<button data-n="${n}">${n}</button>`).join('');

function grid() { ctx.strokeStyle = css('--grid'); ctx.lineWidth = 1; ctx.beginPath(); for (let x = 0; x <= W; x++) { ctx.moveTo(x * CELL + .5, 0); ctx.lineTo(x * CELL + .5, H * CELL); } for (let y = 0; y <= H; y++) { ctx.moveTo(0, y * CELL + .5); ctx.lineTo(W * CELL, y * CELL + .5); } ctx.stroke(); }
function draw() {
  cv.width = W * CELL; cv.height = H * CELL; ctx.clearRect(0, 0, cv.width, cv.height);
  if (mode === '2d') {
    grid(); ctx.fillStyle = css('--cell');
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (get(g, x, y)) ctx.fillRect(x * CELL + 1, y * CELL + 1, CELL - 1, CELL - 1);
    $('stat').textContent = `generation ${g.gen}, ${population(g)} alive, rule ${$('rule').value}`;
  } else {
    const rows = elementary(+$('num').value, W * 2, H * 2); ctx.fillStyle = css('--cell');
    rows.forEach((r, y) => r.forEach((v, x) => { if (v) ctx.fillRect(x * 4, y * 4, 4, 4); }));
    $('stat').textContent = `rule ${$('num').value}, ${W * 2} cells wide, ${H * 2} generations`;
  }
}
const stop = () => { clearInterval(timer); timer = null; $('play').textContent = 'Play'; };
$('play').onclick = () => { if (timer) return stop(); $('play').textContent = 'Pause'; timer = setInterval(() => { g = step(g, rule); draw(); }, 1000 / $('spd').value); };
$('spd').oninput = () => { if (timer) { stop(); $('play').click(); } };
$('stepb').onclick = () => { g = step(g, rule); draw(); };
$('rand').onclick = () => { g = create(W, H); for (let i = 0; i < W * H * 0.28; i++) set(g, Math.floor(Math.random() * W), Math.floor(Math.random() * H), 1); draw(); };
$('clr').onclick = () => { g = create(W, H); draw(); };
$('place').onclick = () => { const p = parseRle(PATTERNS[$('pat').value]); stamp(g, p, Math.floor((W - p.w) / 2), Math.floor((H - p.h) / 2)); draw(); };
$('rule').onchange = () => { rule = parseRule($('rule').value); $('rn').textContent = NAMES[$('rule').value]; draw(); };
cv.onclick = (e) => { if (mode !== '2d') return; const r = cv.getBoundingClientRect(); const x = Math.floor(((e.clientX - r.left) / r.width) * W), y = Math.floor(((e.clientY - r.top) / r.height) * H); set(g, x, y, !get(g, x, y)); draw(); };
const tab = (m) => { mode = m; stop(); $('t2d').classList.toggle('on', m === '2d'); $('t1d').classList.toggle('on', m === '1d'); $('p2d').hidden = m !== '2d'; $('p1d').hidden = m !== '1d'; draw(); };
$('t2d').onclick = () => tab('2d'); $('t1d').onclick = () => tab('1d');
$('num').oninput = draw; $('quick').onclick = (e) => { if (e.target.dataset.n) { $('num').value = e.target.dataset.n; draw(); } };
$('theme').onclick = () => { const d = document.documentElement; d.dataset.theme = d.dataset.theme === 'dark' ? '' : 'dark'; draw(); };
$('place').click(); $('pat').value = 'Gosper gun'; $('place').click(); window.__ready = true;
window.__run = (n) => { for (let i = 0; i < n; i++) g = step(g, rule); draw(); }; window.__tab = tab;
