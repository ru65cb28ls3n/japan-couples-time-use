{
const C = {h:'#2E8C88', w:'#3C4A78', paid:'#788C5D', house:'#918BD6', child:'#E9A84F', sleep:'#BDBAAE', free:'#E8E6DC', ref:'#87867F', off:'#DDDAD0', ink:'#141413', mut:'#4D4C48', acc:'#A8564A'};
const GOAL = 150; // Target set by the government in 2015: 2 hours 30 minutes a day by 2020
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rowsOf = id => { const d = dash.data(id); return d.status === 'ok' && Array.isArray(d.data) && d.data.length ? d.data : null; };
const hm = m => { m = Math.round(m); const s = m < 0 ? '−' : ''; m = Math.abs(m); if (m < 60) return s + m + 'm'; const h = Math.floor(m / 60), r = m % 60; return s + h + 'h' + (r ? ' ' + r + 'm' : ''); };
const shortT = str => {
const s = String(str == null ? '' : str), hh = /(\d+) hours?/.exec(s), mm = /(\d+) minutes?/.exec(s);
if (!hh && !mm) return s;
const sign = /^[+−-]/.test(s) ? s[0] : '', h = hh ? +hh[1] : 0, m = mm ? +mm[1] : 0;
return sign + (h ? h + 'h' : '') + (h && m ? ' ' : '') + (m || !h ? m + 'm' : '');
};
const P = {'夫': 'Husband', '妻': 'Wife'};
const PS = {'夫': 'Husbands', '妻': 'Wives'};
const AGE = {'0歳': 'Under 1', '1〜2歳': '1–2', '3〜5歳': '3–5', '6〜8歳': '6–8', '9〜11歳': '9–11', '12〜14歳': '12–14', '15〜17歳': '15–17', '18歳以上': '18+'};
const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function wait(el, id) {
const st = dash.data(id).status; el.replaceChildren();
const p = document.createElement('p'); p.className = 'ph';
p.textContent = st === 'error' ? 'This chart’s data could not be loaded.' : (st === 'loading' ? 'Loading…' : '—');
el.append(p);
}
function svgIn(el, W, H, label) {
el.replaceChildren();
return d3.select(el).append('svg').attr('width', W).attr('height', H).attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img').attr('aria-label', label).style('display', 'block').style('overflow', 'visible');
}
function tipIn(el) { const t = document.createElement('div'); t.className = 'tip'; t.hidden = true; el.append(t); return t; }
function showTip(tip, el, x, y, lines) {
tip.replaceChildren(...lines.map(l => { const d = document.createElement('div'); d.textContent = l; return d; }));
tip.hidden = false;
const w = tip.offsetWidth, W = el.clientWidth;
tip.style.left = Math.max(0, Math.min(W - w, x + 12)) + 'px'; tip.style.top = Math.max(0, y - 10) + 'px';
}
const txtScale = () => Math.max(1, Math.min(1.3, (window.innerWidth || 1440) / 1440));
const txt = (g, x, y, s, o = {}) => g.append('text').attr('x', x).attr('y', y).text(s)
.attr('font-size', ((o.size || 12) * txtScale()).toFixed(1)).attr('fill', o.fill || C.ink).attr('text-anchor', o.anchor || 'start')
.attr('dominant-baseline', o.base || 'middle').attr('font-weight', o.weight || 400);
function frameRoom(el) {
const fig = el.parentElement;
if (!fig || !fig.classList.contains('sfig') || !(fig.clientHeight > 0) || getComputedStyle(fig).position !== 'sticky') return null;
let used = 0;
[...fig.children].forEach(c => { if (c === el || c.hidden) return; const cs = getComputedStyle(c); if (cs.display === 'none') return; used += c.offsetHeight + (parseFloat(cs.marginTop) || 0) + (parseFloat(cs.marginBottom) || 0); });
const fs = getComputedStyle(fig);
return fig.clientHeight - (parseFloat(fs.paddingTop) || 0) - (parseFloat(fs.paddingBottom) || 0) - used - 12;
}

function findRow(R, el) {
if (el.dataset.row != null) return R[+el.dataset.row];
const conds = (el.dataset.where || '').split('&').map(p => p.split('=').map(decodeURIComponent));
return R.find(r => conds.every(([k, v]) => String(r[k]) === v));
}
dash.draw('v', el => {
const d = dash.data(el.dataset.source);
if (d.status !== 'ok') { el.textContent = '—'; return; }
const r = findRow(d.data, el); const v = r ? r[el.dataset.field] : null;
let s = v == null ? '—' : String(v);
if (el.dataset.abs != null) s = s.replace(/^[+−-]/, '');
el.textContent = s;
});

$$('.go').forEach(b => b.addEventListener('click', () => { const t = document.getElementById(b.dataset.go); if (t) t.scrollIntoView({behavior: reduce ? 'auto' : 'smooth'}); }));

window.S = {trend: 0, day: 0, clock: 0, job: 0, age: 0, cond: 0, empjob: 0};
const LAST = {trend: 2, day: 4, clock: 2, job: 4, age: 1, cond: 1, empjob: 1};
const FIGS = Object.keys(LAST);
const SEEN = {};
$$('.scrolly').forEach(sc => {
const fig = sc.dataset.fig;
const steps = $$('.step', sc);
const io = new IntersectionObserver(es => {
es.forEach(e => {
if (!e.isIntersecting) return;
const i = +e.target.dataset.i;
steps.forEach(s => s.classList.toggle('on', s === e.target));
if (S[fig] !== i) { S[fig] = i; dash.draw(fig); }
});
}, {root: document, rootMargin: '-45% 0px -45% 0px', threshold: 0});
steps.forEach(s => io.observe(s));
const ch = sc.querySelector('.chart');
if (ch) {
const seenIo = new IntersectionObserver(es => {
const e = es[es.length - 1];
if (e.intersectionRatio >= 0.69 && !SEEN[fig]) { SEEN[fig] = true; dash.draw(fig); }
else if (!e.isIntersecting && SEEN[fig]) { SEEN[fig] = false; dash.draw(fig); }
}, {root: document, threshold: [0, 0.7]});
seenIo.observe(ch);
}
if (steps[0]) steps[0].classList.add('on');
});
let saved = null;
window.addEventListener('beforeprint', () => { if (!saved) { saved = {...S}; Object.assign(S, LAST); JOBANIM.t0 = 1; JOBANIM.st = 3; TRENDANIM.t0 = 1; TRENDANIM.st = LAST.trend; AGEANIM.t0 = 1; FIGS.forEach(f => { SEEN[f] = true; }); CONDANIM.st = LAST.cond; CONDANIM.t0 = 1; EMPANIM.t = [1, 1]; GRIDANIM.t = [1, 1, 1, 1, 1, 1]; FIGS.forEach(f => dash.draw(f)); } });
window.addEventListener('afterprint', () => { if (saved) { Object.assign(S, saved); saved = null; FIGS.forEach(f => dash.draw(f)); } });

dash.draw('hero', el => {
const R = rowsOf('day'); if (!R) { wait(el, 'day'); return; }
const W = el.clientWidth || 600;
const cols = W < 520 ? 12 : 16, gap = W < 520 ? 4 : 6, cell = (W - gap * (cols - 1)) / cols;
const sq = [];
const keys = [['仕事・通勤', C.paid], ['家事など', C.house], ['育児', C.child], ['睡眠など', C.sleep], ['自由時間など', '#D6D2C4']];
R.forEach(r => { let n = 0; keys.forEach(([k, c]) => { const m = Math.round(+r[k] / 15); for (let i = 0; i < m && n < 96; i++, n++) sq.push(c); }); while (n++ < 96) sq.push('#D6D2C4'); });
let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
for (let i = sq.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [sq[i], sq[j]] = [sq[j], sq[i]]; }
const rows = Math.ceil(sq.length / cols), H = rows * (cell + gap);
const fs = Math.max(0.6, Math.min(1.1, W / 560)), fcy = H + 96 * fs, Htot = fcy + 116 * fs;
const svg = svgIn(el, W, Htot, 'A pattern of 15-minute tiles showing a dual-earner couple’s day, and a drawing of two pairs of hands holding a baby together');
sq.forEach((c, i) => {
const x = (i % cols) * (cell + gap), y = Math.floor(i / cols) * (cell + gap), o = 0.5 + rnd() * 0.45;
const g = svg.append('g').attr('class', 'sq').style('animation-delay', (rnd() * 1.2).toFixed(2) + 's').append('g').attr('class', 'tile');
g.append('rect').attr('class', 'tile-c').attr('x', x).attr('y', y).attr('width', cell).attr('height', cell).attr('rx', 2).attr('fill', c).attr('opacity', o);
g.append('rect').attr('x', x + cell * 0.18).attr('y', y + cell * 0.14).attr('width', cell * 0.6).attr('height', cell * 0.62).attr('rx', 2).attr('fill', '#fff').attr('opacity', 0.12 + rnd() * 0.12);
});
drawFamily(svg.append('g').attr('class', 'sq').style('animation-delay', '0.9s'), W / 2, fcy, fs);
const A = (window.__heroAnim = window.__heroAnim || {run: 0}), token = A.run = A.run + 1;
const tiles = [...el.querySelectorAll('.tile')], fills = tiles.map(t => t.querySelector('.tile-c'));
if (!A.color || A.color.length !== fills.length) A.color = fills.map(f => f.getAttribute('fill'));
const color = A.color; fills.forEach((f, i) => f.setAttribute('fill', color[i]));
const swaps = []; let next = performance.now() + (A.started ? 200 : 1200); A.started = true;
const FADE = 900, HOLD = 250;
const frame = now => {
if (A.run !== token || !el.isConnected) return;
const r = el.getBoundingClientRect(), vis = r.bottom > 0 && r.top < (window.innerHeight || 800);
if (vis && now >= next) {
next = now + 320;
for (let n = 0; n < 2; n++) {
const a = Math.floor(Math.random() * tiles.length), b = Math.floor(Math.random() * tiles.length);
if (a === b || color[a] === color[b] || swaps.some(s => s.a === a || s.b === a || s.a === b || s.b === b)) continue;
swaps.push({a, b, t0: now, done: false});
}
}
for (let k = swaps.length - 1; k >= 0; k--) {
const s = swaps[k], dt = now - s.t0;
let op;
if (dt < FADE) op = 1 - 0.95 * (dt / FADE);
else if (dt < FADE + HOLD) { op = 0.05; if (!s.done) { s.done = true; const c = color[s.a]; color[s.a] = color[s.b]; color[s.b] = c; fills[s.a].setAttribute('fill', color[s.a]); fills[s.b].setAttribute('fill', color[s.b]); } }
else if (dt < 2 * FADE + HOLD) op = 0.05 + 0.95 * ((dt - FADE - HOLD) / FADE);
else { op = 1; swaps.splice(k, 1); }
tiles[s.a].setAttribute('opacity', op.toFixed(3)); tiles[s.b].setAttribute('opacity', op.toFixed(3));
}
requestAnimationFrame(frame);
};
requestAnimationFrame(frame);
});
function drawFamily(g, cx, cy, s) {
const svg = d3.select(g.node().ownerSVGElement), id = 'fam' + Math.round(Math.random() * 1e6);
const wob = svg.append('defs').append('filter').attr('id', id + 'w').attr('x', '-20%').attr('y', '-20%').attr('width', '140%').attr('height', '140%');
wob.append('feTurbulence').attr('type', 'fractalNoise').attr('baseFrequency', 0.035).attr('numOctaves', 2).attr('seed', 4).attr('result', 'n');
wob.append('feDisplacementMap').attr('in', 'SourceGraphic').attr('in2', 'n').attr('scale', 5);
const k = g.append('g').attr('transform', `translate(${cx},${cy}) scale(${s})`);
const paint = k.append('g').attr('filter', `url(#${id}w)`);
paint.append('path').attr('d', 'M-112,-4 C-116,-70 -56,-116 4,-112 C72,-108 116,-62 112,6 C108,74 60,112 -4,114 C-70,116 -108,60 -112,-4 Z').attr('fill', '#F1ECE0');
const fills = paint.append('g').attr('transform', 'translate(2,2)');
fills.append('path').attr('d', 'M-140,62 C-110,52 -70,46 -42,50 L-36,78 C-70,78 -110,84 -140,96 Z').attr('fill', '#A9B996');
fills.append('path').attr('d', 'M140,40 C110,40 72,42 44,48 L40,76 C72,74 110,74 140,78 Z').attr('fill', '#D7B59A');
fills.append('path').attr('d', 'M-62,4 C-60,-26 -24,-38 14,-34 C52,-30 72,-8 66,18 C60,42 24,52 -8,50 C-40,48 -64,32 -62,4 Z').attr('fill', '#F3E1BF');
fills.append('circle').attr('cx', -34).attr('cy', -6).attr('r', 21).attr('fill', '#EFD3BA');
fills.append('path').attr('d', 'M-46,52 C-48,40 -30,34 -8,40 C10,46 14,58 4,64 C-12,70 -40,66 -46,52 Z').attr('fill', '#E9C8AC');
fills.append('path').attr('d', 'M50,46 C52,34 34,30 12,38 C-6,46 -6,58 6,62 C22,68 46,62 50,46 Z').attr('fill', '#E2BEA0');
const ink = paint.append('g').attr('fill', 'none').attr('stroke', '#3B3732').attr('stroke-width', 2.3).attr('stroke-linecap', 'round').attr('stroke-linejoin', 'round');
ink.append('path').attr('d', 'M-140,62 C-110,52 -70,46 -44,50 M-140,96 C-110,84 -72,78 -42,78');
ink.append('path').attr('d', 'M140,40 C110,40 72,42 46,48 M140,78 C110,74 72,74 42,76');
ink.append('path').attr('d', 'M-62,4 C-60,-26 -24,-38 14,-34 C52,-30 72,-8 66,18 C60,42 24,52 -8,50');
ink.append('path').attr('d', 'M-14,-8 C6,-4 26,4 40,18 M-6,14 C12,20 28,28 36,40').attr('stroke-width', 1.6).attr('opacity', 0.55);
ink.append('circle').attr('cx', -34).attr('cy', -6).attr('r', 21);
ink.append('path').attr('d', 'M-46,52 C-48,40 -30,34 -8,40 C10,46 14,58 4,64 C-12,70 -40,66 -46,52 Z');
ink.append('path').attr('d', 'M-36,44 C-32,50 -26,52 -18,52 M-24,40 C-20,46 -14,48 -6,48').attr('stroke-width', 1.6);
ink.append('path').attr('d', 'M50,46 C52,34 34,30 12,38 C-6,46 -6,58 6,62 C22,68 46,62 50,46 Z');
ink.append('path').attr('d', 'M36,38 C32,44 26,46 18,46 M26,34 C22,40 16,42 8,42').attr('stroke-width', 1.6);
ink.append('path').attr('d', 'M-42,-6 q3,3 6,0 M-30,-6 q3,3 6,0').attr('stroke-width', 1.8);
k.append('circle').attr('cx', -44).attr('cy', 2).attr('r', 3.2).attr('fill', '#E7A08C').attr('opacity', 0.55);
k.append('circle').attr('cx', -22).attr('cy', 2).attr('r', 3.2).attr('fill', '#E7A08C').attr('opacity', 0.55);
}

dash.draw('trend', el => {
const R = rowsOf('trend'); if (!R) { wait(el, 'trend'); return; }
const st = S.trend, W = el.clientWidth || 640, H = Math.max(300, Math.min(el.clientHeight || 420, 560));
const narrow = W < 520, m = {t: 32, r: narrow ? 120 : Math.round(180 * txtScale()), b: 32, l: Math.round(54 * txtScale())};
const ymax = st < 2 ? 180 : 480;
const x = d3.scaleLinear([1996, 2021], [m.l, W - m.r]), y = d3.scaleLinear([0, ymax], [H - m.b, m.t]);
const svg = svgIn(el, W, H, 'Housework and childcare of husbands and wives with a child under 6, 1996–2021');
const step = ymax <= 240 ? 30 : 60;
const ax = svg.append('g').attr('class', 'ax');
d3.range(0, ymax + 1, step).forEach(v => {
ax.append('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', y(v)).attr('y2', y(v));
txt(ax, m.l - 8, y(v), v === 0 ? '0' : hm(v), {anchor: 'end', size: 12, fill: C.mut});
});
R.forEach(r => txt(ax, x(+r['年']), H - m.b + 12, String(r['年']), {anchor: 'middle', size: 12, fill: C.mut, base: 'hanging'}));
const line = k => d3.line().x(r => x(+r['年'])).y(r => y(+r[k]))(R);
const last = R[R.length - 1], first = R[0];
if (st >= 1) {
svg.append('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', y(GOAL)).attr('y2', y(GOAL)).attr('stroke', C.ref).attr('stroke-width', 1.5).attr('stroke-dasharray', '6 4');
txt(svg, m.l + 6, y(GOAL) - 14, narrow ? 'Target 2h 30m' : 'Government target: 2h 30m (by 2020)', {size: narrow ? 14 : 16, fill: C.mut});
const xx = x(2021) + 14;
svg.append('path').attr('d', `M${xx - 5},${y(GOAL)}H${xx}V${y(+last['夫_分'])}H${xx - 5}`).attr('fill', 'none').attr('stroke', C.ink).attr('stroke-width', 1.5);
txt(svg, xx + 8, (y(GOAL) + y(+last['夫_分'])) / 2, `${shortT(last['目標との差_表示'])} short`, {size: 17, weight: 600});
}
if (st >= 2) {
const cid = 'tclip' + Math.round(Math.random() * 1e6);
svg.append('defs').append('clipPath').attr('id', cid).append('rect').attr('class', 't-clip').attr('x', m.l - 2).attr('y', 0).attr('height', H).attr('width', 0);
svg.insert('path', '.ax').attr('d', d3.area().x(r => x(+r['年'])).y0(r => y(+r['夫_分'])).y1(r => y(+r['妻_分']))(R)).attr('fill', '#E9E5D8').attr('clip-path', `url(#${cid})`);
txt(svg, x(1996) + 12, y(+first['妻_分']) + 24 * txtScale(), shortT(first['妻_表示']), {fill: C.w, size: 17, weight: 600}).attr('class', 't-dot').attr('data-p', 0);
svg.append('path').attr('class', 't-line').attr('d', line('妻_分')).attr('fill', 'none').attr('stroke', C.w).attr('stroke-width', 4);
R.forEach((r, i) => svg.append('circle').attr('class', 't-dot').attr('data-p', i / (R.length - 1)).attr('cx', x(+r['年'])).attr('cy', y(+r['妻_分'])).attr('r', 5.5).attr('fill', C.w));
txt(svg, x(2021) + 10, y(+last['妻_分']), `Wife ${shortT(last['妻_表示'])}`, {fill: C.w, size: 17, weight: 600}).attr('class', 't-dot').attr('data-p', 1);
const gapAt = (r, strong) => {
const xx = x(+r['年']), top = y(+r['妻_分']) + 3, bot = y(+r['夫_分']) - 3, col = C.acc;
const g = svg.append('g').attr('class', strong ? 't-late' : 't-dot').attr('data-p', 0).append('g');
g.append('line').attr('x1', xx).attr('x2', xx).attr('y1', top + 6).attr('y2', bot - 6).attr('stroke', col).attr('stroke-width', 2);
g.append('path').attr('d', `M${xx},${top}l-5,9h10z`).attr('fill', col);
g.append('path').attr('d', `M${xx},${bot}l-5,-9h10z`).attr('fill', col);
const ym = (top + bot) / 2, dx = strong ? -12 : 12, an = strong ? 'end' : 'start';
txt(g, xx + dx, ym - 13 * txtScale(), `Gap in ${r['年']}`, {size: 15, fill: C.mut, anchor: an});
txt(g, xx + dx, ym + 10 * txtScale(), shortT(r['妻と夫の差_表示']), {size: narrow ? 17 : 20, weight: 600, fill: col, anchor: an});
};
gapAt(first, false);
gapAt(last, true);
}
svg.append('path').attr('class', 't-line').attr('d', line('夫_分')).attr('fill', 'none').attr('stroke', C.h).attr('stroke-width', 4);
R.forEach((r, i) => svg.append('circle').attr('class', 't-dot').attr('data-p', i / (R.length - 1)).attr('cx', x(+r['年'])).attr('cy', y(+r['夫_分'])).attr('r', 5.5).attr('fill', C.h));
txt(svg, x(1996) + 8, y(+first['夫_分']) + (st >= 2 ? -18 * txtScale() : 22), shortT(first['夫_表示']), {fill: C.h, size: 17, weight: 600, anchor: 'start'}).attr('class', 't-dot').attr('data-p', 0);
if (st === 0) {
const y0 = y(+first['夫_分']), y1 = y(+last['夫_分']), xa = x(2021);
const lg = svg.append('g').attr('class', 't-late');
lg.append('line').attr('x1', x(1996) + 10).attr('x2', xa + 6).attr('y1', y0).attr('y2', y0).attr('stroke', C.h).attr('stroke-width', 2).attr('stroke-dasharray', '5 4').attr('opacity', 0.8);
lg.append('line').attr('x1', xa).attr('x2', xa).attr('y1', y0).attr('y2', y1 + 14).attr('stroke', C.acc).attr('stroke-width', 2);
lg.append('path').attr('d', `M${xa},${y1 + 7}l-5,9h10z`).attr('fill', C.acc);
const ym = (y0 + y1) / 2;
txt(lg, xa + 12, ym - 13 * txtScale(), 'In 25 years', {size: 15, fill: C.mut});
txt(lg, xa + 12, ym + 10 * txtScale(), `${last['夫_1996年比']}×`, {size: narrow ? 17 : 20, weight: 600, fill: C.acc});
txt(svg, x(2021) - 10, y1 - 20, `Husband ${shortT(last['夫_表示'])}`, {fill: C.h, size: 17, weight: 600, anchor: 'end'}).attr('class', 't-dot').attr('data-p', 1);
} else {
txt(svg, x(2021) + 10, y(+last['夫_分']) + (st >= 2 ? 36 : 18) * txtScale(), `Husband ${shortT(last['夫_表示'])}`, {fill: C.h, size: 17, weight: 600}).attr('class', 't-dot').attr('data-p', 1);
}
{
const A = TRENDANIM, anim = st === 0 || st === 2;
if (!anim) { A.st = st; A.t0 = 0; }
else if (!SEEN.trend) { A.st = st; A.t0 = 0; }
else if (!A.t0 || A.st !== st) { A.st = st; A.t0 = performance.now(); }
if (anim) {
const paths = [...el.querySelectorAll('.t-line')].map(p => { const L = p.getTotalLength ? p.getTotalLength() : 0; p.setAttribute('stroke-dasharray', `${L} ${L}`); return [p, L]; });
const token = A.run = A.run + 1;
const frame = () => {
if (A.run !== token || !el.isConnected) return;
const now = performance.now(); let busy = false;
const pr = (dur, extra) => { if (!A.t0) return 0; const p = Math.max(0, Math.min(1, (now - A.t0 - extra) / dur)); if (p < 1) busy = true; return p; };
const e = easeIO(pr(1600, 0));
paths.forEach(([p, L]) => p.setAttribute('stroke-dashoffset', (L * (1 - e)).toFixed(1)));
el.querySelectorAll('.t-clip').forEach(r => r.setAttribute('width', ((W - m.r - m.l + 4) * e).toFixed(1)));
el.querySelectorAll('.t-dot').forEach(n => n.setAttribute('opacity', A.t0 && e >= +n.dataset.p - 0.001 ? 1 : 0));
el.querySelectorAll('.t-late').forEach(n => n.setAttribute('opacity', pr(500, 1700).toFixed(2)));
if (busy) requestAnimationFrame(frame);
};
frame();
}
}
const tip = tipIn(el), guide = svg.append('line').attr('y1', m.t).attr('y2', H - m.b).attr('stroke', '#C2C0B6').attr('opacity', 0);
svg.append('rect').attr('x', m.l).attr('y', m.t).attr('width', W - m.l - m.r).attr('height', H - m.t - m.b).attr('fill', 'transparent')
.on('mousemove', ev => {
const [px, py] = d3.pointer(ev), yr = x.invert(px);
const r = R.reduce((a, b) => Math.abs(+b['年'] - yr) < Math.abs(+a['年'] - yr) ? b : a);
guide.attr('x1', x(+r['年'])).attr('x2', x(+r['年'])).attr('opacity', 1);
showTip(tip, el, px, py, [`${r['年']}`, `Husband ${shortT(r['夫_表示'])}`, ...(st >= 2 ? [`Wife ${shortT(r['妻_表示'])}`] : [])]);
})
.on('mouseleave', () => { tip.hidden = true; guide.attr('opacity', 0); });
});

const TRENDANIM = {t0: 0, st: -1, run: 0};

dash.draw('day', el => {
const st = S.day, FT = rowsOf('fulltime');
const R = st === 4 && FT ? FT.filter(r => r['区分'] === '夫婦とも週35時間以上') : rowsOf('day'); if (!R || !R.length) { wait(el, 'day'); return; }
const W = el.clientWidth || 640, narrow = W < 520;
const H = Math.max(260, Math.min(el.clientHeight || 320, 380));
const m = {t: 30, r: narrow ? 84 : 130, b: 36, l: Math.round(78 * txtScale())};
const x = d3.scaleLinear([0, 720], [m.l, W - m.r]);
const bh = narrow ? 40 : 52, ys = [m.t + (H - m.t - m.b) * 0.28 - bh / 2, m.t + (H - m.t - m.b) * 0.72 - bh / 2];
const svg = svgIn(el, W, H, 'Paid work and commuting, housework and childcare in a day, husbands and wives in dual-earner couples');
const ax = svg.append('g').attr('class', 'ax');
for (let v = 0; v <= 720; v += 120) {
ax.append('line').attr('x1', x(v)).attr('x2', x(v)).attr('y1', m.t - 10).attr('y2', H - m.b);
txt(ax, x(v), H - m.b + 16, v ? (v / 60) + 'h' : '0', {anchor: 'middle', size: 12, fill: C.mut});
}
const K = [['仕事・通勤', C.paid], ['家事など', C.house], ['育児', C.child]];
txt(svg, m.l, 10, st === 4 ? 'Couples who both work 35+ hours a week' : 'Dual-earner couples (average)', {size: 15, weight: 700});
R.forEach((r, i) => {
const y0 = ys[i], who = r['人'];
txt(svg, m.l - 10, y0 + bh / 2, P[who] || who, {anchor: 'end', size: 15, fill: who === '夫' ? C.h : C.w});
let acc = 0;
K.forEach(([k, c], j) => {
const v = +r[k], on = st >= 3 || st === j;
svg.append('rect').attr('x', x(acc) + 1).attr('y', y0).attr('width', Math.max(0, x(acc + v) - x(acc) - 2)).attr('height', bh).attr('rx', 2).attr('fill', on ? c : C.off);
const wpx = x(acc + v) - x(acc);
if (on && wpx > 64) txt(svg, x(acc) + 8, y0 + bh / 2, shortT(r[k + '_表示']), {size: 13, fill: '#fff'});
else if (on && st === j) txt(svg, x(acc + v) + 6, y0 - 9, shortT(r[k + '_表示']), {size: 13});
acc += v;
});
if (st >= 3) {
svg.append('line').attr('x1', x(acc)).attr('x2', x(acc)).attr('y1', y0 - 6).attr('y2', y0 + bh + 6).attr('stroke', C.ink).attr('stroke-width', 1.5);
txt(svg, x(acc) + 8, y0 + bh / 2, shortT(r['総労働_表示']), {size: 14});
}
});
});

dash.draw('age', el => {
const R = rowsOf('age'); if (!R) { wait(el, 'age'); return; }
const ages = [...new Set(R.slice().sort((a, b) => +a['順'] - +b['順']).map(r => r['末子の年齢']))];
const s = txtScale();
const W = el.clientWidth || 600, rh = Math.round(Math.max(52, Math.min(96, ((window.innerHeight || 900) * 0.8 - 230) / ages.length))), m = {t: 16, r: Math.round(120 * s), b: 30, l: Math.round(96 * s)}, H = m.t + m.b + rh * ages.length;
const x = d3.scaleLinear([0, 660], [m.l + 70 * s, W - m.r]);
const svg = svgIn(el, W, H, 'Housework and childcare of husbands and wives by age of youngest child');
svg.append('rect').attr('x', 0).attr('y', m.t + 2).attr('width', W).attr('height', rh - 4).attr('rx', 6).attr('fill', C.acc).attr('opacity', 0.08);
const ax = svg.append('g').attr('class', 'ax');
for (let v = 0; v <= 660; v += (W < 520 ? 240 : 120)) { ax.append('line').attr('x1', x(v)).attr('x2', x(v)).attr('y1', m.t).attr('y2', H - m.b); txt(ax, x(v), H - m.b + 16, v ? v / 60 + 'h' : '0', {anchor: 'middle', size: 12, fill: C.mut}); }
ages.forEach((a, i) => {
const y = m.t + rh * i + rh / 2, h = R.find(r => r['末子の年齢'] === a && r['人'] === '夫'), w = R.find(r => r['末子の年齢'] === a && r['人'] === '妻');
if (!h || !w) return;
const top = i === 0;
txt(svg, m.l - 12, y, AGE[a] || a, {anchor: 'end', size: 18, weight: top ? 700 : 400, fill: top ? C.acc : C.ink});
const hx = x(+h['家事・育児']), wx = x(+w['家事・育児']);
svg.append('line').attr('class', 'a-line').attr('data-i', i).attr('data-x0', hx).attr('data-x1', wx).attr('x1', hx).attr('x2', wx).attr('y1', y).attr('y2', y).attr('stroke', '#ADAA9E').attr('stroke-width', 7);
svg.append('circle').attr('cx', hx).attr('cy', y).attr('r', 10).attr('fill', C.h);
svg.append('circle').attr('class', 'a-dot').attr('data-i', i).attr('data-dx', hx - wx).attr('cx', wx).attr('cy', y).attr('r', 10).attr('fill', C.w);
txt(svg, hx - 18, y, shortT(h['家事・育児_表示']), {anchor: 'end', size: 17, weight: top ? 700 : 400, fill: C.ink});
txt(svg, wx + 18, y, shortT(w['家事・育児_表示']), {size: 17, weight: top ? 700 : 400, fill: C.ink}).attr('class', 'a-late').attr('data-i', i);
txt(svg, (hx + wx) / 2, y - (W < 520 ? 21 : 18) * s, `Gap ${hm(+w['家事・育児'] - +h['家事・育児'])}`, {anchor: 'middle', size: top ? 17 : 15, weight: top ? 700 : 400, fill: top ? C.acc : C.mut}).attr('class', 'a-late').attr('data-i', i);
});
const st = S.age || 0, A = AGEANIM;
if (st === 0) A.t0 = 0; else if (!A.t0) A.t0 = performance.now();
const token = A.run = A.run + 1;
const frame = () => {
if (A.run !== token || !el.isConnected) return;
const now = performance.now(); let busy = false;
const prog = (node, dur, extra) => { if (st === 0) return 0; const p = Math.max(0, Math.min(1, (now - A.t0 - (+node.dataset.i) * 110 - extra) / dur)); if (p < 1) busy = true; return p; };
el.querySelectorAll('.a-line').forEach(l => { const e = easeIO(prog(l, 1300, 0)); l.setAttribute('x2', (+l.dataset.x0 + (+l.dataset.x1 - +l.dataset.x0) * e).toFixed(1)); });
el.querySelectorAll('.a-dot').forEach(c => { const e = easeIO(prog(c, 1300, 0)); c.setAttribute('transform', `translate(${(+c.dataset.dx * (1 - e)).toFixed(1)},0)`); c.setAttribute('opacity', st === 0 ? 0 : 1); });
el.querySelectorAll('.a-late').forEach(t => t.setAttribute('opacity', prog(t, 400, 1100).toFixed(2)));
if (st > 0 && busy) requestAnimationFrame(frame);
};
frame();
});
const AGEANIM = {t0: 0, run: 0};

dash.draw('clock', el => {
const R = rowsOf('clock'); if (!R) { wait(el, 'clock'); return; }
const D = R.slice().sort((a, b) => +a['順'] - +b['順']);
const st = S.clock, W = el.clientWidth || 640, H = Math.max(300, Math.min(el.clientHeight || 420, 540));
const narrow = W < 520, m = {t: 24, r: narrow ? 16 : 28, b: 32, l: 44};
const x = d3.scaleLinear([0, 96], [m.l, W - m.r]), y = d3.scaleLinear([0, 100], [H - m.b, m.t]);
const svg = svgIn(el, W, H, 'Share of husbands and wives caring for children in each 15-minute slot on weekdays');
const ax = svg.append('g').attr('class', 'ax');
[0, 25, 50, 75, 100].forEach(v => { ax.append('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', y(v)).attr('y2', y(v)); txt(ax, m.l - 8, y(v), v + '%', {anchor: 'end', size: 12, fill: C.mut}); });
for (let h = 0; h <= 24; h += (narrow ? 6 : 3)) txt(ax, x(h * 4), H - m.b + 12, h + ':00', {anchor: 'middle', size: 12, fill: C.mut, base: 'hanging'});
const stepX = (k) => { let d = ''; D.forEach((r, i) => { d += i === 0 ? `M${x(0)},${y(+r[k])}` : `H${x(i)}V${y(+r[k])}`; }); return d + `H${x(96)}`; };
if (st >= 1) {
let d = `M${x(0)},${y(0)}`; D.forEach((r, i) => { d += `V${y(+r['夫_仕事・通勤'])}H${x(i + 1)}`; }); d += `V${y(0)}Z`;
svg.append('path').attr('d', d).attr('fill', '#DAD7CC').attr('opacity', 0.75);
txt(svg, x(50), y(70), 'Husbands at work or commuting', {anchor: 'middle', size: 13, fill: C.mut});
}
svg.append('path').attr('d', stepX('妻_育児')).attr('fill', 'none').attr('stroke', C.w).attr('stroke-width', 3.5);
svg.append('path').attr('d', stepX('夫_育児')).attr('fill', 'none').attr('stroke', C.h).attr('stroke-width', 3.5);
const halo = t => t.attr('stroke', '#FAF9F5').attr('stroke-width', 5).attr('stroke-linejoin', 'round').attr('paint-order', 'stroke');
if (st === 0) { [['妻_育児', 'Wives', C.w], ['夫_育児', 'Husbands', C.h]].forEach(([k, lab, c]) => { let bi = 0; D.forEach((r, i) => { if (+r[k] > +D[bi][k]) bi = i; }); halo(txt(svg, x(bi + 0.5), y(+D[bi][k]) - 14 * txtScale(), lab, {fill: c, size: 14, anchor: 'middle', weight: 700})); }); }
const mark = (i, lines, when) => {
const r = D[i], xx = x(i + 0.5);
svg.append('line').attr('x1', xx).attr('x2', xx).attr('y1', m.t + 6).attr('y2', H - m.b).attr('stroke', C.ink).attr('stroke-width', 1.5).attr('stroke-dasharray', '5 4');
if (when) txt(svg, xx, m.t - 6, when, {anchor: 'middle', size: 14, weight: 700, fill: C.ink});
lines.forEach(([k, c, lab], j) => { svg.append('circle').attr('cx', xx).attr('cy', y(+r[k])).attr('r', 4.5).attr('fill', c); halo(txt(svg, narrow ? xx - 8 : xx + 8, y(+r[k]) - 12 * txtScale(), lab + ' ' + r[k] + '%', {size: 13, fill: C.ink, anchor: narrow ? 'end' : 'start'})); });
};
const at = t => D.findIndex(r => r['時刻'] === t);
if (st === 1 && at('19:00') >= 0) mark(at('19:00'), [['夫_仕事・通勤', C.ref, 'Husbands at work or commuting']], '7 p.m.');
if (st === 2 && at('20:30') >= 0) mark(at('20:30'), [['夫_育児', C.h, 'Husbands'], ['妻_育児', C.w, 'Wives']], '8:30 p.m.');
const tip = tipIn(el), guide = svg.append('line').attr('y1', m.t).attr('y2', H - m.b).attr('stroke', '#C2C0B6').attr('opacity', 0);
svg.append('rect').attr('x', m.l).attr('y', m.t).attr('width', W - m.l - m.r).attr('height', H - m.t - m.b).attr('fill', 'transparent')
.on('mousemove', ev => { const [px, py] = d3.pointer(ev), i = Math.max(0, Math.min(95, Math.floor(x.invert(px)))), r = D[i];
guide.attr('x1', x(i + 0.5)).attr('x2', x(i + 0.5)).attr('opacity', 1);
showTip(tip, el, px, py, [`From ${r['時刻']}`, `Husbands caring for children ${r['夫_育児']}%`, `Wives caring for children ${r['妻_育児']}%`, `Husbands at work or commuting ${r['夫_仕事・通勤']}%`]); })
.on('mouseleave', () => { tip.hidden = true; guide.attr('opacity', 0); });
});

const GRIDANIM = {t: [0, 0, 0, 0, 0, 0], run: 0};
dash.draw('job', el => {
const R = rowsOf('jobtotal'); if (!R) { wait(el, 'jobtotal'); return; }
const get = (g, p) => R.find(r => r['区分'] === g && r['人'] === p);
const st = S.job || 0, seen = !!SEEN.job, A = GRIDANIM;
const sc = el.closest('.scrolly'); if (sc) sc.querySelectorAll('.job-t').forEach(p => { p.hidden = (p.dataset.tot === '1') !== (st >= 4); });
if (st >= 4) { drawJobTotal(el); return; }
JOBANIM.t0 = 0; JOBANIM.st = -1;
const CATS = [['仕事・通勤', C.paid], ['家事など', C.house], ['育児', C.child], ['睡眠・自由時間など', '#D6D2C4']];
const GROUPS = [['妻が仕事をもたない', 'Wife not employed'], ['共働き', 'Dual earners'], ['夫婦とも週35時間以上', 'Both work 35+ hours a week']];
const PEOPLE = [['妻', C.w], ['夫', C.h]];
const showAt = (pi, bi) => bi === 0 ? 0 : bi === 1 ? (pi === 0 ? 1 : 2) : 3;
const now0 = performance.now();
PEOPLE.forEach((_, pi) => GROUPS.forEach((_, bi) => { const k = pi * 3 + bi, v = seen && st >= showAt(pi, bi); if (v) { if (!A.t[k]) A.t[k] = now0; } else A.t[k] = 0; }));
const W = el.clientWidth || 900, narrow = W < 640;
const s = txtScale();
const L = (narrow ? 64 : 112) * s, G = narrow ? 14 : 30, head = 42 * s, textW = 36 * s, textH = 36 * s, gapP = 18;
let vh = (window.innerHeight || 900) * 0.8 - 190 * s;
const room = narrow ? null : frameRoom(el); if (room != null) vh = room;
const pitch = Math.max(6, Math.min(44, (W - L - 2 * G) / 36, (vh - head - textW - textH - gapP) / 16)), cs = pitch - 2;
const bw = 12 * pitch, bh = 8 * pitch;
const H = head + 2 * bh + textW + textH + gapP;
const svg = svgIn(el, W, H, 'A day for husbands and wives in couples where the wife is not employed, dual-earner couples, and couples who both work 35+ hours a week');
const bx = bi => L + bi * (bw + G);
const fit = (t, maxW) => { const n = t.node(), len = n.getComputedTextLength ? n.getComputedTextLength() : 0; if (len > maxW) t.attr('font-size', (parseFloat(t.attr('font-size')) * maxW / len).toFixed(1)); return t; };
GROUPS.forEach(([g, lab], bi) => {
fit(txt(svg, bx(bi), 12 * s, lab, {size: narrow ? 12 : 16, weight: 700, fill: C.ink}), bw + G - 10);
[0, 12, 24].forEach(h => txt(svg, bx(bi) + (h / 2) * pitch - (h === 24 ? 2 : 0), 32 * s, h ? h + 'h' : '0', {size: 12, fill: C.mut, anchor: h === 0 ? 'start' : h === 24 ? 'end' : 'middle'}));
});
const cnt = r => { const n = CATS.slice(0, 3).map(([k]) => Math.round(+r[k] / 15)); return [...n, 96 - n[0] - n[1] - n[2]]; };
PEOPLE.forEach(([p, pc], pi) => {
const y0 = head + pi * (bh + textW + gapP);
txt(svg, 0, y0 + 14, P[p], {size: narrow ? 15 : 22, weight: 700, fill: pc});
const base = get('妻が仕事をもたない', p); if (!base) return;
const n0 = cnt(base);
GROUPS.forEach(([g], bi) => {
const r = get(g, p); if (!r) return;
const n1 = cnt(r), x0 = bx(bi), k = pi * 3 + bi;
const cells = []; n0.forEach((n, ci) => { for (let q = 0; q < n; q++) cells.push({c0: ci, c1: ci, from: -1}); });
if (bi > 0) {
const seg = ci => { let s = 0; for (let j = 0; j < ci; j++) s += n0[j]; return [s, s + n0[ci]]; };
const pool = [];
[1, 2, 3, 0].forEach(ci => { const d = n0[ci] - n1[ci]; if (d <= 0) return; const [a, b] = seg(ci); (ci === 3 ? d3.range(a, a + d) : d3.range(b - d, b)).forEach(i => pool.push(i)); });
[0, 1, 2, 3].forEach(ci => { let d = n1[ci] - n0[ci]; while (d-- > 0 && pool.length) { const i = pool.shift(); cells[i].from = cells[i].c0; cells[i].c1 = ci; } });
}
const gb = svg.append('g').attr('class', 'jg-row').attr('data-k', k).attr('data-b', bi);
cells.forEach((cl, i) => {
const col = Math.floor(i / 8), row = i % 8, x = x0 + col * pitch, y = y0 + row * pitch;
const cell = gb.append('g').attr('class', 'jg-cell').attr('data-col', col).attr('data-grp', cl.from < 0 ? -1 : [1, 2, 3, 0].indexOf(cl.from));
cell.append('rect').attr('class', 'jg-fill').attr('x', x).attr('y', y).attr('width', cs).attr('height', cs).attr('rx', 2).attr('fill', CATS[cl.c0][1]).attr('data-c0', CATS[cl.c0][1]).attr('data-c1', CATS[cl.c1][1]);
if (cl.from >= 0) {
cell.append('rect').attr('class', 'jg-mark').attr('x', x + cs * 0.3).attr('y', y + cs * 0.3).attr('width', cs * 0.4).attr('height', cs * 0.4).attr('rx', 1).attr('fill', CATS[cl.from][1]).attr('stroke', '#fff').attr('stroke-width', 1).attr('opacity', 0);
cell.append('rect').attr('class', 'jg-mark').attr('x', x - 1).attr('y', y - 1).attr('width', cs + 2).attr('height', cs + 2).attr('rx', 3).attr('fill', 'none').attr('stroke', C.ink).attr('stroke-width', 1.4).attr('opacity', 0);
}
});
const ty = y0 + bh + 17 * s, lines = [];
if (bi > 0) {
if (p === '妻') lines.push([`${narrow ? 'Work' : 'Paid work'} ${shortT(r['仕事・通勤_差_表示'])}`, 15, 700, C.ink], [`Housework ${shortT(r['家事など_差_表示'])}`, 14, 400, C.ink], [`Childcare ${shortT(r['育児_差_表示'])}`, 14, 400, C.ink], [`${narrow ? 'Sleep etc.' : 'Sleep, free time'} ${shortT(r['睡眠・自由時間など_差_表示'])}`, 14, 400, C.ink]);
else lines.push([`${narrow ? 'Work' : 'Paid work'} ${shortT(r['仕事・通勤_差_表示'])}`, 14, 400, C.ink], [`Housework ${shortT(r['家事など_差_表示'])}`, 14, 400, C.ink], [`Childcare ${shortT(r['育児_差_表示'])}`, 14, 400, C.ink], ['Barely changes', 14, 400, C.mut]);
}
const tg = gb.append('g').attr('class', 'jg-tot');
fit(txt(tg, x0, ty, `Total ${shortT(r['合計_表示'])}`, {size: narrow ? 14 : 17, weight: 700, fill: C.ink}), bw + G - 10);
[].forEach(([t, sz, w, c], li) => fit(txt(gb.append('g').attr('class', 'jg-leg').attr('data-grp', Math.min(li, 2)), x0, ty + (23 + li * 19) * s, t, {size: narrow ? sz - 2 : sz, weight: w, fill: c}), bw + G - 10));
});
});
const token = A.run = A.run + 1;
const frame = () => {
if (A.run !== token || !el.isConnected) return;
const now = performance.now(); let busy = false;
const pr = (t0, dur, extra) => { if (!t0) return 0; const p = Math.max(0, Math.min(1, (now - t0 - extra) / dur)); if (p < 1) busy = true; return p; };
el.querySelectorAll('.jg-row').forEach(g => {
const t0 = A.t[+g.dataset.k], later = +g.dataset.b > 0;
g.querySelectorAll('.jg-cell').forEach(c => {
const col = +c.dataset.col, grp = +c.dataset.grp;
c.setAttribute('opacity', pr(t0, 250, later ? 0 : col * 30).toFixed(2));
if (grp >= 0) {
const f = pr(t0, 300, 600 + grp * 600);
const fill = c.querySelector('.jg-fill'); fill.setAttribute('fill', f >= 0.5 ? fill.dataset.c1 : fill.dataset.c0);
c.querySelectorAll('.jg-mark').forEach(m => m.setAttribute('opacity', f.toFixed(2)));
}
});
g.querySelectorAll('.jg-leg').forEach(l => l.setAttribute('opacity', pr(t0, 300, later ? 600 + (+l.dataset.grp) * 600 : 0).toFixed(2)));
g.querySelectorAll('.jg-tot').forEach(l => l.setAttribute('opacity', pr(t0, 300, later ? 2400 : 500).toFixed(2)));
});
if (busy) requestAnimationFrame(frame);
};
frame();
});
const JOBANIM = {t0: 0, run: 0, st: 0};
function drawJobTotal(el) {
const R = rowsOf('jobtotal'); if (!R) { wait(el, 'jobtotal'); return; }
const groups = [...new Set(R.slice().sort((a, b) => +a['順'] - +b['順']).map(r => r['区分']))];
const LAB = {'妻が仕事をもたない': ['Wife not', 'employed'], '共働き': ['Dual earners', '(average)'], '夫婦とも週35時間以上': ['Both work', '35+ hours a week']};
const get = (g, p) => R.find(r => r['区分'] === g && r['人'] === p);
const W = el.clientWidth || 640, narrow = W < 520, s = txtScale();
let H = narrow ? 380 : 520;
const room = narrow ? null : frameRoom(el); if (room != null) H = Math.max(480, Math.min(1000, room));
const m = {t: Math.round(44 * s), r: narrow ? 64 : Math.round(190 * s), b: Math.round(64 * s), l: narrow ? 62 : Math.round(270 * s)};
const x = d3.scalePoint(groups, [m.l, W - m.r]);
const y = d3.scaleLinear([540, 675], [H - m.b, m.t]);
const svg = svgIn(el, W, H, 'Total work of husbands and wives by the wife’s work status');
const ax = svg.append('g').attr('class', 'ax');
for (let v = 540; v <= 660; v += 30) { ax.append('line').attr('x1', narrow ? 0 : Math.round(80 * s)).attr('x2', W - m.r + 30).attr('y1', y(v)).attr('y2', y(v)); if (!narrow) txt(ax, 0, y(v), hm(v), {anchor: 'start', size: 13, fill: C.mut}); }
const LABN = {'妻が仕事をもたない': ['Wife not', 'employed'], '共働き': ['Dual', 'earners'], '夫婦とも週35時間以上': ['Both', '35+ hrs']};
groups.forEach(g => ((narrow ? LABN : LAB)[g] || [g]).forEach((t, li) => txt(ax, x(g), H - m.b + (22 + li * 21) * s, t, {anchor: 'middle', size: narrow ? 12 : 15, fill: C.ink})));
const ser = [['夫', C.h], ['妻', C.w]].map(([p, c]) => ({p, c, pts: groups.map(g => { const r = get(g, p); return r && {g, v: +r['合計'], t: shortT(r['合計_表示'])}; })}));
if (ser.some(s => s.pts.some(v => !v))) { wait(el, 'jobtotal'); return; }
ser.forEach(s => {
svg.append('path').attr('class', 'jt-line').attr('d', d3.line().x(d => x(d.g)).y(d => y(d.v))(s.pts)).attr('fill', 'none').attr('stroke', s.c).attr('stroke-width', 4).attr('stroke-linejoin', 'round');
});
ser.forEach(s => s.pts.forEach((d, i) => {
const other = ser.find(o => o !== s).pts[i], above = d.v >= other.v;
svg.append('circle').attr('class', 'jt-dot').attr('data-p', i / (groups.length - 1)).attr('cx', x(d.g)).attr('cy', y(d.v)).attr('r', 6).attr('fill', s.c);
const first = i === 0, last = i === groups.length - 1;
const midUp = !first && !last && above;
const tight = first && Math.abs(y(d.v) - y(other.v)) < 110 * txtScale();
txt(svg, x(d.g) + (first ? -16 : last ? 16 : midUp ? -14 : 14), y(d.v) + (first ? (tight ? (above ? -10 : 10) * txtScale() : 0) : last ? 0 : above ? -16 : 24 * txtScale()), narrow ? d.t : `${P[s.p]} ${d.t}`, {anchor: first || midUp ? 'end' : 'start', size: narrow ? 13 : 17, fill: s.c, weight: 700}).attr('class', 'jt-dot').attr('data-p', i / (groups.length - 1));
}));
const [h, w] = ser, x0 = x(groups[0]), x1 = x(groups[1]);
const d0 = w.pts[0].v - h.pts[0].v, d1 = w.pts[1].v - h.pts[1].v;
if (d0 < 0 && d1 > 0) {
const t = d0 / (d0 - d1), cx = x0 + (x1 - x0) * t, cy = y(h.pts[0].v + (h.pts[1].v - h.pts[0].v) * t);
const g = svg.append('g').attr('class', 'jt-late');
g.append('circle').attr('cx', cx).attr('cy', cy).attr('r', 13).attr('fill', 'none').attr('stroke', C.acc).attr('stroke-width', 2.5);
txt(g, cx + 20, cy + 40 * s, 'The order flips', {anchor: 'start', size: narrow ? 14 : 18, weight: 700, fill: C.acc});
}
groups.forEach((gname, i) => {
const hv = h.pts[i].v, wv = w.pts[i].v, hiV = Math.max(hv, wv), loV = Math.min(hv, wv);
const xx = x(gname), top = y(hiV) + 9, bot = y(loV) - 9, last = i === groups.length - 1;
if (bot - top < 24) return;
const g = svg.append('g').attr('class', last ? 'jt-late' : 'jt-dot').attr('data-p', i / (groups.length - 1));
g.append('line').attr('x1', xx).attr('x2', xx).attr('y1', top + 6).attr('y2', bot - 6).attr('stroke', C.acc).attr('stroke-width', 2);
g.append('path').attr('d', `M${xx},${top}l-5,9h10z`).attr('fill', C.acc);
g.append('path').attr('d', `M${xx},${bot}l-5,-9h10z`).attr('fill', C.acc);
const ym = (top + bot) / 2, right = i === 1, dx = right ? 12 : -12, an = right ? 'start' : 'end';
if (!narrow) txt(g, xx + dx, ym - 13 * s, 'Gap', {anchor: an, size: 15, fill: C.mut});
txt(g, xx + dx, narrow ? ym : ym + 10 * s, hm(hiV - loV), {anchor: an, size: narrow ? 13 : 20, weight: 700, fill: C.acc});
});
const A = JOBANIM;
if (A.st !== 3 || !A.t0) { A.st = 3; A.t0 = performance.now(); }
const paths = [...el.querySelectorAll('.jt-line')].map(p => { const L = p.getTotalLength ? p.getTotalLength() : 0; p.setAttribute('stroke-dasharray', `${L} ${L}`); return [p, L]; });
const token = A.run = A.run + 1;
const frame = () => {
if (A.run !== token || !el.isConnected) return;
const now = performance.now(); let busy = false;
const pr = (dur, extra) => { const p = Math.max(0, Math.min(1, (now - A.t0 - extra) / dur)); if (p < 1) busy = true; return p; };
const e = pr(1800, 0);
paths.forEach(([p, L]) => p.setAttribute('stroke-dashoffset', (L * (1 - e)).toFixed(1)));
el.querySelectorAll('.jt-dot').forEach(n => n.setAttribute('opacity', e >= +n.dataset.p - 0.001 ? 1 : 0));
el.querySelectorAll('.jt-late').forEach(n => n.setAttribute('opacity', pr(500, 1900).toFixed(2)));
if (busy) requestAnimationFrame(frame);
};
frame();
}
const easeIO = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;

const sexC = s => s === '女' ? C.w : C.h;
const SEX = {'女': 'Women', '男': 'Men'};
const CONDANIM = {st: -1, t0: 0, run: 0};
dash.draw('cond', el => {
const R = rowsOf('conditions'); if (!R) { wait(el, 'conditions'); return; }
const st = S.cond || 0, A = CONDANIM, seen = !!SEEN.cond;
const sc = el.closest('.scrolly'); if (sc) sc.querySelectorAll('.cond-t').forEach(p => { p.hidden = +p.dataset.st !== st; });
if (!seen) A.st = -1; else if (A.st !== st) { A.st = st; A.t0 = performance.now(); }
const byYear = rows => rows.slice().sort((a, b) => +a['年'] - +b['年']);
const ser = st === 0
? ['女', '男'].map(s => ({s, c: sexC(s), rows: byYear(R.filter(r => r['指標'] === '非正規の割合' && r['性'] === s))}))
: [{s: '女', c: C.w, rows: byYear(R.filter(r => r['指標'] === '賃金格差'))}];
if (ser.some(z => !z.rows.length)) { wait(el, 'conditions'); return; }
const W = el.clientWidth || 640, narrow = W < 520, H = Math.max(300, Math.min(el.clientHeight || 400, 480));
const m = {t: 24, r: narrow ? 104 : 170, b: 32, l: 62};
const x = d3.scaleLinear([1996, 2025], [m.l, W - m.r]);
const [y0v, y1v, stepv] = st === 0 ? [0, 60, 10] : [50, 100, 10];
const y = d3.scaleLinear([y0v, y1v], [H - m.b, m.t]);
const fmt = st === 0 ? v => v + '%' : v => String(v);
const svg = svgIn(el, W, H, st === 0 ? 'Share of employees in non-regular jobs, women and men, 1996–2025' : 'Women’s wages (men = 100), 1996–2025');
const ax = svg.append('g').attr('class', 'ax');
d3.range(y0v, y1v + 1, stepv).forEach(v => { ax.append('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', y(v)).attr('y2', y(v)); txt(ax, m.l - 8, y(v), fmt(v), {anchor: 'end', size: 12, fill: C.mut}); });
(narrow ? [1996, 2005, 2015, 2025] : [1996, 2000, 2005, 2010, 2015, 2020, 2025]).forEach(yr => txt(ax, x(yr), H - m.b + 12, String(yr), {anchor: 'middle', size: 12, fill: C.mut, base: 'hanging'}));
const late = [];
{
const loRows = st === 0 ? ser[1].rows : ser[0].rows;
const hiAt = yr => st === 0 ? +((ser[0].rows.find(q => +q['年'] === yr) || {})['値']) : 100;
const pts = loRows.map(r => [+r['年'], hiAt(+r['年']), +r['値']]).filter(p => Number.isFinite(p[1]) && Number.isFinite(p[2]));
const cid = 'cclip' + Math.round(Math.random() * 1e6);
svg.append('defs').append('clipPath').attr('id', cid).append('rect').attr('class', 'c-clip').attr('x', m.l - 2).attr('y', 0).attr('height', H).attr('width', 0);
svg.insert('path', '.ax').attr('d', d3.area().x(p => x(p[0])).y0(p => y(p[2])).y1(p => y(p[1]))(pts)).attr('fill', '#F1E2DB').attr('clip-path', `url(#${cid})`);
}
if (st === 1) {
svg.append('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', y(100)).attr('y2', y(100)).attr('stroke', C.h).attr('stroke-width', 2.5).attr('stroke-dasharray', '6 4');
txt(svg, W - m.r + 10, y(100), 'Men = 100', {size: 14, fill: C.h});
}
ser.forEach(({s, c, rows}) => {
const f = rows[0], l = rows[rows.length - 1];
svg.append('path').attr('class', 'c-line').attr('d', d3.line().x(r => x(+r['年'])).y(r => y(+r['値']))(rows)).attr('fill', 'none').attr('stroke', c).attr('stroke-width', 4).attr('stroke-linejoin', 'round');
late.push(svg.append('circle').attr('cx', x(+f['年'])).attr('cy', y(+f['値'])).attr('r', 5.5).attr('fill', c));
late.push(svg.append('circle').attr('cx', x(+l['年'])).attr('cy', y(+l['値'])).attr('r', 5.5).attr('fill', c));
const up = 20 * txtScale();
late.push(txt(svg, x(+f['年']) + 8, y(+f['値']) + up, f['表示'], {size: 14, fill: c}));
late.push(txt(svg, x(+l['年']) + 10, y(+l['値']) - (st === 0 ? 8 : 0), st === 0 ? `${SEX[s]} ${l['表示']}` : `Women ${l['表示']}`, {size: 14, fill: c}));
if (st === 0 && l['1996年からの変化_表示']) late.push(txt(svg, x(+l['年']) + 10, y(+l['値']) + 12, `${l['1996年からの変化_表示']} since 1996`, {size: 12, fill: C.mut}));
});
[[1996, false], [2025, true]].forEach(([yr, strong]) => {
const at = z => z && z.rows.find(r => +r['年'] === yr);
const fv = at(ser[0]); if (!fv) return;
const hiV = st === 0 ? +fv['値'] : 100, loV = st === 0 ? +(at(ser[1]) || {})['値'] : +fv['値'];
if (!Number.isFinite(loV)) return;
const xx = x(yr), top = y(hiV) + 3, bot = y(loV) - 3;
const gg = svg.append('g');
if (strong) late.push(gg); else gg.attr('class', 'c-early');
gg.append('line').attr('x1', xx).attr('x2', xx).attr('y1', top + 6).attr('y2', bot - 6).attr('stroke', C.acc).attr('stroke-width', 2);
gg.append('path').attr('d', `M${xx},${top}l-5,9h10z`).attr('fill', C.acc);
gg.append('path').attr('d', `M${xx},${bot}l-5,-9h10z`).attr('fill', C.acc);
const ym = (top + bot) / 2, dx = strong ? -12 : 12, an = strong ? 'end' : 'start';
txt(gg, xx + dx, ym - 11 * txtScale(), `Gap in ${yr}`, {size: 13, fill: C.mut, anchor: an});
txt(gg, xx + dx, ym + 9 * txtScale(), (hiV - loV).toFixed(1) + ' pts', {size: narrow ? 16 : 18, weight: 600, fill: C.acc, anchor: an});
});
late.forEach(n => n.attr('class', ((n.attr('class') || '') + ' c-late').trim()).attr('opacity', 0));
const paths = [...el.querySelectorAll('.c-line')].map(p => { const L = p.getTotalLength ? p.getTotalLength() : 0; p.setAttribute('stroke-dasharray', `${L} ${L}`); return [p, L]; });
const token = A.run = A.run + 1;
const frame = () => {
if (A.run !== token || !el.isConnected) return;
const now = performance.now(); let busy = false;
const prog = (dur, extra) => { if (A.st < 0) return 0; const p = Math.max(0, Math.min(1, (now - A.t0 - extra) / dur)); if (p < 1) busy = true; return p; };
const e = easeIO(prog(1500, 0));
paths.forEach(([p, L]) => p.setAttribute('stroke-dashoffset', (L * (1 - e)).toFixed(1)));
el.querySelectorAll('.c-clip').forEach(r => r.setAttribute('width', ((W - m.r - m.l + 4) * e).toFixed(1)));
el.querySelectorAll('.c-early').forEach(t => t.setAttribute('opacity', A.st < 0 ? 0 : 1));
el.querySelectorAll('.c-late').forEach(t => t.setAttribute('opacity', prog(450, 1300).toFixed(2)));
if (busy) requestAnimationFrame(frame);
};
frame();
const tip = tipIn(el), guide = svg.append('line').attr('y1', m.t).attr('y2', H - m.b).attr('stroke', '#C2C0B6').attr('opacity', 0);
svg.append('rect').attr('x', m.l).attr('y', m.t).attr('width', W - m.l - m.r).attr('height', H - m.t - m.b).attr('fill', 'transparent')
.on('mousemove', ev => {
const [px, py] = d3.pointer(ev), yr = Math.round(x.invert(px));
const vals = ser.map(z => [z.s, z.rows.find(r => +r['年'] === yr)]);
if (vals.some(([, r]) => !r)) return;
guide.attr('x1', x(yr)).attr('x2', x(yr)).attr('opacity', 1);
showTip(tip, el, px, py, [`${yr}`, ...(st === 0 ? vals.map(([s, r]) => `${SEX[s]} ${r['表示']}`) : [`Women’s wages (men = 100) ${vals[0][1]['表示']}`])]);
})
.on('mouseleave', () => { tip.hidden = true; guide.attr('opacity', 0); });
});

const EMPANIM = {t: [0, 0], run: 0};
dash.draw('empjob', el => {
const R = rowsOf('empjob'); if (!R) { wait(el, 'empjob'); return; }
const D = ['妻が非正規', '妻が正規'].map(k => R.find(r => r['妻の働き方'] === k)).filter(Boolean);
const LAB = {'妻が正規': ['Wife', 'regular'], '妻が非正規': ['Wife', 'non-regular']};
const st = SEEN.empjob ? (S.empjob || 0) : -1, A = EMPANIM;
D.forEach((_, i) => { if (st >= i) { if (!A.t[i]) A.t[i] = performance.now(); } else A.t[i] = 0; });
const W = el.clientWidth || 700, narrow = W < 560, rh = 104, bh = 44, m = {t: 26, r: 24, b: 10, l: narrow ? 100 : 130};
const H = m.t + m.b + rh * D.length;
const x = d3.scaleLinear([0, 100], [m.l, W - m.r]);
const svg = svgIn(el, W, H, 'Each spouse’s share of the couple’s housework and childcare (couple = 100)');
[0, 25, 50, 75, 100].forEach(v => txt(svg, x(v), 10, String(v), {size: 13, fill: C.mut, anchor: v === 0 ? 'start' : v === 100 ? 'end' : 'middle'}));
D.forEach((r, i) => {
const y = m.t + rh * i, hs = +r['夫の分担'], ws = +r['妻の分担'];
const lab = LAB[r['妻の働き方']];
txt(svg, m.l - 14, y + bh / 2 - 10 * txtScale(), lab[0], {anchor: 'end', size: 15, weight: 700});
txt(svg, m.l - 14, y + bh / 2 + 10 * txtScale(), lab[1], {anchor: 'end', size: 15, weight: 700});
const g = svg.append('g').attr('class', 'es-row').attr('data-i', i);
const from = i === 0 ? 0 : +D[i - 1]['夫の分担'];
g.append('rect').attr('x', x(0)).attr('y', y).attr('width', x(100) - x(0)).attr('height', bh).attr('rx', 3).attr('fill', C.w);
g.append('rect').attr('class', 'es-h').attr('data-from', from).attr('data-to', hs).attr('x', x(0)).attr('y', y).attr('width', x(from) - x(0)).attr('height', bh).attr('rx', 3).attr('fill', C.h);
g.append('line').attr('class', 'es-h-edge').attr('y1', y - 4).attr('y2', y + bh + 4).attr('stroke', '#FAF9F5').attr('stroke-width', 3);
const hl = txt(g, x(0) + 10, y + bh / 2, `Husband ${hs}`, {size: 16, weight: 700, fill: '#fff'}).attr('class', 'es-late');
if (hl.node().getComputedTextLength && hl.node().getComputedTextLength() + 24 > x(hs) - x(0)) hl.text(String(hs));
txt(g, x(100) - 10, y + bh / 2, `Wife ${ws}`, {anchor: 'end', size: 16, weight: 700, fill: '#fff'}).attr('class', 'es-late');
txt(g, x(0), y + bh + 19, `In time: husband ${shortT(r['夫_表示'])}, wife ${shortT(r['妻_表示'])}`, {size: 15, fill: C.mut}).attr('class', 'es-late');
if (i > 0) {
g.append('line').attr('x1', x(from)).attr('x2', x(from)).attr('y1', y - 10).attr('y2', y + bh + 4).attr('stroke', C.ink).attr('stroke-width', 1.5).attr('stroke-dasharray', '3 3');
txt(g, x(from) - 6, y - 15, `Wife non-regular: ${from}`, {size: 14, fill: C.mut, anchor: 'end'});
txt(g, (x(from) + x(hs)) / 2, y - 15, r['夫の分担の差_表示'] || '', {size: 17, weight: 700, fill: C.acc, anchor: 'middle'}).attr('class', 'es-late');
}
});
const token = A.run = A.run + 1;
const frame = () => {
if (A.run !== token || !el.isConnected) return;
const now = performance.now(); let busy = false;
el.querySelectorAll('.es-row').forEach(g => {
const t0 = A.t[+g.dataset.i];
const pr = (dur, extra) => { if (!t0) return 0; const p = Math.max(0, Math.min(1, (now - t0 - extra) / dur)); if (p < 1) busy = true; return p; };
g.setAttribute('opacity', pr(300, 0).toFixed(2));
const e = easeIO(pr(1100, 300));
g.querySelectorAll('.es-h').forEach(b => { const v = +b.dataset.from + (+b.dataset.to - +b.dataset.from) * e; b.setAttribute('width', Math.max(0, x(v) - x(0)).toFixed(1)); g.querySelectorAll('.es-h-edge').forEach(l => { l.setAttribute('x1', x(v)); l.setAttribute('x2', x(v)); }); });
g.querySelectorAll('.es-late').forEach(t => t.setAttribute('opacity', pr(400, 1300).toFixed(2)));
});
if (busy) requestAnimationFrame(frame);
};
frame();
});

const MYK = ['paid', 'house', 'child', 'sleep'];
const MYBASE = {paid: '仕事・通勤', house: '家事など', child: '育児', sleep: '睡眠など'};
const DEFN = ['Husband', 'Wife'];
window.MY = window.MY || {mode: 'now', work: '共働き', age: '3〜5歳', names: DEFN.slice(), now: null, ideal: null, init: false, loaded: false, touched: false};
const myAvg = () => {
const R = rowsOf('base'); if (!R) return null;
const pick = p => { const r = R.find(r => r['働き方'] === MY.work && r['末子の年齢'] === MY.age && r['人'] === p); if (!r) return null; const o = {}; MYK.forEach(k => { o[k] = Math.round(+r[MYBASE[k]] / 15) * 15; }); return o; };
const a = pick('夫'), b = pick('妻'); return a && b ? {a, b} : null;
};
const myClone = s => s && {a: {...s.a}, b: {...s.b}};
const myCur = () => MY[MY.mode];
const myWork = v => v.paid + v.house + v.child;
const myRedraw = () => ['myval', 'mytitle', 'mychart', 'mysum'].forEach(n => dash.draw(n));
function okNum(v, lo, hi) { v = Number(v); return Number.isFinite(v) && v >= lo && v <= hi ? Math.round(v) : null; }
function readSaved() {
const d = dash.data('myplan'); if (d.status !== 'ok' || !Array.isArray(d.data) || !d.data[0]) return null;
try {
const o = JSON.parse(String(d.data[0].state || '')); const out = {};
if (!['共働き', '夫のみ有業', '妻のみ有業', 'すべての夫婦'].includes(o.work)) return null;
if (!['0歳', '1〜2歳', '3〜5歳', '6〜8歳', '9〜11歳', '12〜14歳', '15〜17歳', '18歳以上'].includes(o.age)) return null;
out.work = o.work; out.age = o.age;
out.names = (Array.isArray(o.names) ? o.names : []).slice(0, 2).map(n => String(n).slice(0, 12));
for (const md of ['now', 'ideal']) {
if (!o[md]) { out[md] = null; continue; }
out[md] = {};
for (const p of ['a', 'b']) { out[md][p] = {}; for (const k of MYK) { const v = okNum(o[md][p] && o[md][p][k], 0, 1440); if (v == null) return null; out[md][p][k] = v; } }
}
return out.now ? out : null;
} catch (e) { return null; }
}
function mySync() {
$$('#tool .chips button').forEach(b => b.setAttribute('aria-pressed', String(MY[b.parentElement.dataset.q] === b.dataset.v)));
$$('#tool .tabs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === MY.mode)));
['my-na', 'my-nb'].forEach((id, i) => { const e = document.getElementById(id); if (e && document.activeElement !== e) e.value = MY.names[i]; });
}
function myReset() { const a = myAvg(); if (a) { MY.now = myClone(a); MY.ideal = null; MY.mode = 'now'; MY.init = true; } }
dash.onData(() => {
if (!MY.loaded) { const sv = readSaved(); if (sv) { Object.assign(MY, sv, {loaded: true, init: true, touched: true}); if (MY.names.length < 2) MY.names = DEFN.slice(); } }
if (!MY.init) myReset();
mySync();
});
$$('#tool .chips button').forEach(b => b.addEventListener('click', () => {
MY[b.parentElement.dataset.q] = b.dataset.v;
if (!MY.touched) myReset();
mySync(); myRedraw();
}));
$$('#tool .tabs button').forEach(b => b.addEventListener('click', () => {
MY.mode = b.dataset.mode; if (MY.mode === 'ideal' && !MY.ideal) MY.ideal = myClone(MY.now);
mySync(); myRedraw();
}));
$$('#tool .stp').forEach(b => b.addEventListener('click', () => {
const s = myCur(); if (!s) return;
const v = s[b.dataset.p], k = b.dataset.k, others = MYK.filter(x => x !== k).reduce((t, x) => t + v[x], 0);
v[k] = Math.max(0, Math.min(1440 - others, v[k] + (+b.dataset.d)));
MY.touched = true; myRedraw();
}));
['my-na', 'my-nb'].forEach((id, i) => { const e = document.getElementById(id); if (e) e.addEventListener('input', () => { MY.names[i] = e.value.trim().slice(0, 12) || DEFN[i]; myRedraw(); }); });
$$('#tool [data-my]').forEach(b => b.addEventListener('click', async () => {
const act = b.dataset.my, s = myCur();
if (act === 'avg') { const a = myAvg(); if (a) MY[MY.mode] = myClone(a); }
if (act === 'swap' && s) { MY[MY.mode] = {a: {...s.b}, b: {...s.a}}; MY.touched = true; }
if (act === 'even' && s) { ['house', 'child'].forEach(k => { const t = s.a[k] + s.b[k], h = Math.round(t / 30) * 15; s.a[k] = h; s.b[k] = t - h; }); MY.touched = true; }
if (act === 'save') {
let ok = true;
try {
const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
const state = JSON.stringify({work: MY.work, age: MY.age, names: MY.names, now: MY.now, ideal: MY.ideal});
await db.doc(`data/users/${await user.id()}/plan`).set({state, at: new Date().toISOString()});
MY.loaded = true;
} catch (e) { ok = false; }
$$('#my-saved').forEach(p => { p.hidden = !ok; }); $$('#my-unsaved').forEach(p => { p.hidden = ok; });
return;
}
mySync(); myRedraw();
}));
dash.draw('myval', el => { const s = myCur(); el.textContent = s ? hm(s[el.dataset.p][el.dataset.k]) : '—'; });
dash.draw('mytitle', el => { el.textContent = MY.mode === 'ideal' ? 'Your ideal day' : 'Your day now'; });
dash.draw('mychart', el => {
const A0 = myAvg(), s = myCur(); if (!A0 || !s) { wait(el, 'base'); return; }
dash.data('myplan');
const W = el.clientWidth || 560, sc = Math.max(1, Math.min(1.3, (window.innerWidth || 1440) / 1440)), mctx = document.createElement('canvas').getContext('2d'), ff = getComputedStyle(el).fontFamily, tw = (t, sz, wt) => { mctx.font = `${wt} ${sz * sc}px ${ff}`; return mctx.measureText(t).width; };
const L = Math.ceil(Math.max(...MY.names.map(n => tw(n, 17, 700)))) + 16, RrW = Math.ceil(Math.max(tw('Total 24h 45m', 16, 700), tw('Paid work + housework & childcare', 12, 400))) + 24; const narrow = W < 460 || (W - L - RrW) / 24 < 11; const Rr = narrow ? 0 : RrW, pitch = Math.max(8, Math.min(22, (W - L - Rr) / 24)), cs = pitch - 2, bh = pitch * 4;
const rowH = bh + (narrow ? 58 : 44), H = 22 + rowH * 2;
const svg = svgIn(el, W, H, 'The two of you: a day in tiles');
[0, 6, 12, 18, 24].forEach(h => txt(svg, L + h * pitch - (h === 24 ? 2 : 0), 8, h ? h + 'h' : '0', {size: 12, fill: C.mut, anchor: h === 0 ? 'start' : h === 24 ? 'end' : 'middle'}));
const CAT = [['paid', C.paid], ['house', C.house], ['child', C.child]];
['a', 'b'].forEach((p, pi) => {
const v = s[p], av = A0[p], y0 = 22 + pi * rowH;
txt(svg, 0, y0 + bh / 2, MY.names[pi], {size: 17, weight: 700, fill: C.ink});
const n = CAT.map(([k]) => Math.round(v[k] / 15)); let i = 0;
CAT.forEach(([, c], ci) => { for (let q = 0; q < n[ci] && i < 96; q++, i++) svg.append('rect').attr('x', L + Math.floor(i / 4) * pitch).attr('y', y0 + (i % 4) * pitch).attr('width', cs).attr('height', cs).attr('rx', 2).attr('fill', c); });
for (; i < 96; i++) svg.append('rect').attr('x', L + Math.floor(i / 4) * pitch).attr('y', y0 + (i % 4) * pitch).attr('width', cs).attr('height', cs).attr('rx', 2).attr('fill', '#D6D2C4');
const ac = Math.round(myWork(av) / 15), ax = L + Math.ceil(ac / 4) * pitch - 1;
svg.append('line').attr('x1', ax).attr('x2', ax).attr('y1', y0 - 4).attr('y2', y0 + bh + 4).attr('stroke', C.ink).attr('stroke-width', 2).attr('stroke-dasharray', '3 3');
txt(svg, ax, y0 + bh + 14, `National average ${hm(myWork(av))}`, {size: 12, fill: C.mut, anchor: 'middle'});
const tx = narrow ? L : L + 24 * pitch + 14, ty = narrow ? y0 + bh + 34 : y0 + bh / 2;
txt(svg, tx, ty - (narrow ? 0 : 9), `Total ${hm(myWork(v))}`, {size: 16, weight: 700, fill: C.ink});
if (!narrow) txt(svg, tx, ty + 10, 'Paid work + housework & childcare', {size: 12, fill: C.mut});
});
});
dash.draw('mysum', el => {
const A0 = myAvg(); if (!A0 || !MY.now) { el.textContent = '—'; return; }
const [na, nb] = MY.names;
const m = s => { const d = myWork(s.b) - myWork(s.a), ch = s.a.child + s.b.child; return {d, child: ch ? Math.round(100 * s.a.child / ch) : 50}; };
const longer = d => d === 0 ? 'the same for both of you' : `${d > 0 ? nb : na} works ${hm(Math.abs(d))} longer`;
const n = m(MY.now), a = m(A0);
if (MY.mode === 'now' || !MY.ideal) {
el.textContent = `Total work: ${longer(n.d)} (national average: ${a.d === 0 ? 'the same' : `${a.d > 0 ? 'the wife' : 'the husband'} works ${hm(Math.abs(a.d))} longer`}). Childcare split: ${na} ${n.child} : ${nb} ${100 - n.child} (national average: husband ${a.child} : wife ${100 - a.child}).`;
} else {
const i = m(MY.ideal);
el.textContent = `In your ideal day, total work goes from “${longer(n.d)}” to “${longer(i.d)}”, and the childcare split from ${n.child} : ${100 - n.child} to ${i.child} : ${100 - i.child}.`;
}
});
}
