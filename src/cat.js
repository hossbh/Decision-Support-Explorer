/* =====================================================================
   The catalogue: families of methods, colours and shared drawing helpers
   (tables, bar charts, heat maps, 3-D bars, stacks, scatter boxes, graphs)
   ===================================================================== */
const FAMS = [
  { id: 'str', name: 'Structuring', full: 'Structuring the problem', blurb: 'Alternatives, criteria and the consequences table; Pareto dominance and the efficient set; screening with cut-offs, the lexicographic rule and elimination by aspects.' },
  { id: 'wgt', name: 'Weights', full: 'Eliciting weights', blurb: 'Weights from a ranking of the criteria (rank-order centroid, rank sum, reciprocal), swing weighting, objective weights from the data (entropy, CRITIC, standard deviation) and the Best–Worst Method.' },
  { id: 'ahp', name: 'AHP · ANP', full: 'Analytic hierarchy and network process', blurb: 'Saaty’s pairwise comparisons on the 1–9 scale: the principal eigenvector, the consistency ratio and how to repair judgments, the supermatrix of the ANP, and Buckley’s fuzzy AHP.' },
  { id: 'val', name: 'Value · utility', full: 'Multi-attribute value and utility theory', blurb: 'Value functions and the additive model (MAVT, SMART), the multiplicative utility model with scaling constants (MAUT), risk attitude, certainty equivalents and prospect theory.' },
  { id: 'out', name: 'Outranking', full: 'Outranking methods', blurb: 'PROMETHEE I and II with the GAIA plane, ELECTRE I (concordance, discordance and the kernel), ELECTRE III (credibility and distillation) and ELECTRE TRI-B for sorting into ordered categories.' },
  { id: 'sco', name: 'Scoring · distance', full: 'Scoring and distance-to-ideal methods', blurb: 'Weighted sum and weighted product (WASPAS), TOPSIS, VIKOR’s compromise solution, seven more ranking methods, and all sixteen methods side by side with rank correlations.' },
  { id: 'unc', name: 'Uncertainty · risk', full: 'Decisions under uncertainty and risk', blurb: 'Decision rules under ignorance (maximin, maximax, Hurwicz, minimax regret, Laplace), expected value, decision trees and rollback, the value of information with Bayes’ rule, and FMEA risk priorities.' },
  { id: 'sen', name: 'Sensitivity', full: 'Sensitivity and robustness', blurb: 'How the weights move the ranking (weight lines and the weight triangle), tornado diagrams, and stochastic multicriteria acceptability analysis (SMAA).' },
  { id: 'grp', name: 'Group · games', full: 'Group decisions, voting and games', blurb: 'Voting rules from plurality to Schulze and Arrow’s theorem, combining a panel’s weights and measuring consensus, and strategic decisions: dominance, Nash equilibria, mixed strategies and zero-sum games solved by linear programming.' },
  { id: 'sys', name: 'Systems · efficiency', full: 'Systems, efficiency and portfolios', blurb: 'DEMATEL cause-and-effect structure, data envelopment analysis (CCR and BCC) for the relative efficiency of units, and choosing a portfolio of projects under a budget.' },
];
const FAM = Object.fromEntries(FAMS.map((f) => [f.id, f]));
const addCases = (...a) => a.forEach((c) => { if (SCN[c.sid]) CASES.push(c); });
const COL = { ok: '#2f9e57', bad: '#d24a3c', warn: '#e0a32b', blue: '#3d7dd8', orange: '#e0892b', green: '#3a9d5d', red: '#d24a3c', purple: '#8b5fc7', teal: '#2ba3a1', gold: '#c9a227', grey: '#8a929c', pink: '#d15b9a', indigo: '#5c6bc0' };
/* alternatives take the categorical palette; criteria a second one, so the two never read as the same thing */
const AC = (i) => CATX[((i % CATX.length) + CATX.length) % CATX.length];
const KPAL = ['#4e79a7', '#f28e2b', '#59a14f', '#e15759', '#76b7b2', '#edc948', '#b07aa1', '#ff9da7', '#9c755f', '#6b8e23', '#17becf', '#bcbd22'];
const KC = (j) => KPAL[((j % KPAL.length) + KPAL.length) % KPAL.length];
const hexN = (c) => parseInt(css3(c).slice(1), 16);
const inkHex = () => (isDark() ? 0xeaf2ff : 0x18211b), ink2Hex = () => (isDark() ? 0xb9cbe8 : 0x445047), ink3Hex = () => (isDark() ? 0x8aa1c6 : 0x66726a);
const ink2 = () => (isDark() ? '#b9cbe8' : '#445047'), ink3 = () => (isDark() ? '#8aa1c6' : '#66726a'), inkC = () => (isDark() ? '#eaf2ff' : '#18211b');
const baseHex = () => (isDark() ? 0x123661 : 0xe6ece0);
const f2 = (v) => fmtN(v, 2), f3 = (v) => fmtN(v, 3), f4 = (v) => fmtN(v, 4);
const pct = (v, d = 1) => (Number.isFinite(v) ? (100 * v).toFixed(d) + '%' : '–');
const ldot = (c) => `<i class="lg-dot" style="background:${c}"></i>`;
const an = (P, i) => `${ldot(AC(i))}${esc(P.alts[i])}`;
const cn = (P, j) => `<span class="cn" style="border-color:${KC(j)}">${esc(P.crit[j].n)}</span>`;
const ord = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const short = (s, n = 14) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

/* ---------- HTML tables ---------- */
/* rows: arrays of cells, or { c: [cells], cls, a: 'extra attributes' } */
function tab(head, rows, o = {}) {
  const tr = (r) => (Array.isArray(r) ? `<tr>${r.map((x) => `<td>${x}</td>`).join('')}</tr>` : `<tr${r.cls ? ` class="${r.cls}"` : ''}${r.a ? ' ' + r.a : ''}>${r.c.map((x) => `<td>${x}</td>`).join('')}</tr>`);
  return `<table class="st${o.cls ? ' ' + o.cls : ''}">${head ? `<tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr>` : ''}${rows.map(tr).join('')}</table>`;
}
/* a background colour for a value between lo and hi: sequential (one hue) or diverging around 0 */
function heat(v, lo, hi, o = {}) {
  if (!Number.isFinite(v)) return '';
  if (o.div) { const m = Math.max(Math.abs(lo), Math.abs(hi)) || 1, t = 0.5 + v / (2 * m); return `background:${rgbCss(DIVR(t), 0.55)}`; }
  const t = hi > lo ? clamp((v - lo) / (hi - lo), 0, 1) : 0.5, c = hexRGB(o.col || '#3d7dd8');
  return `background:rgba(${c[0]},${c[1]},${c[2]},${(0.06 + 0.42 * t).toFixed(3)})`;
}
/* a matrix as a table with row and column names and a heat map */
function mtab(M, rn, cn2, o = {}) {
  const flat = M.flat().filter((v) => typeof v === 'number' && Number.isFinite(v)), lo = o.lo ?? Math.min(...flat), hi = o.hi ?? Math.max(...flat), fm = o.fmt || f3;
  return `<table class="st mx${o.cls ? ' ' + o.cls : ''}"><tr><th>${o.corner || ''}</th>${cn2.map((c) => `<th>${c}</th>`).join('')}</tr>${M.map((r, i) => `<tr${o.rowCls ? ` class="${o.rowCls(i)}"` : ''}><th>${rn[i]}</th>${r.map((v, j) => (o.cell ? o.cell(v, i, j) : `<td class="v" style="${o.noHeat || (o.skipDiag && i === j) ? '' : heat(v, lo, hi, o)}">${typeof v === 'number' ? (o.skipDiag && i === j ? '–' : fm(v)) : v}</td>`)).join('')}</tr>`).join('')}</table>`;
}
/* the ranking of a result as a table: rank, alternative, score with a bar */
function rankTab(P, R, o = {}) {
  const ordr = range(P.alts.length).sort((a, b) => R.r[a] - R.r[b] || a - b), s = R.s, lo = Math.min(0, ...s), hi = Math.max(...s.map(Math.abs)) || 1;
  const fm = o.fmt || f4;
  return `<table class="st rk"><tr><th>#</th><th>Alternative</th><th>${o.sh || 'Score'}</th>${o.extraH ? o.extraH.map((h) => `<th>${h}</th>`).join('') : ''}</tr>${ordr.map((i) => {
    const w = R.hi === false ? 100 * (1 - (s[i] - Math.min(...s)) / ((Math.max(...s) - Math.min(...s)) || 1)) * 0.9 + 10 : 100 * Math.abs(s[i]) / hi;
    return `<tr class="${R.r[i] === 1 ? 'on ' : ''}${o.click ? 'click' : ''}" data-alt="${i}"><td class="v">${R.r[i]}</td><td>${an(P, i)}</td><td class="v"><span class="sbar"><i style="width:${clamp(w, 0, 100).toFixed(1)}%;background:${AC(i)}${s[i] < 0 && R.hi !== false ? ';opacity:.45' : ''}"></i></span>${fm(s[i])}</td>${o.extra ? o.extra(i).map((x) => `<td class="v">${x}</td>`).join('') : ''}</tr>`;
  }).join('')}</table>`;
  void lo;
}
/* a horizontal bar chart as SVG, for Fig. 2 (items: { l, v, c, t }) */
function barsSVG(items, o = {}) {
  const W = o.w || 760, rh = o.rh || 24, pl = o.pl || 170, pr = 70, pt = o.title ? 22 : 8, H = pt + items.length * rh + 26;
  const vs = items.map((x) => x.v).filter(Number.isFinite), lo = Math.min(0, o.min ?? Math.min(...vs)), hi = Math.max(o.max ?? Math.max(...vs), lo + 1e-9);
  const X = (v) => pl + ((v - lo) / (hi - lo)) * (W - pl - pr);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img">`;
  if (o.title) s += `<text x="${pl}" y="14" class="mt lab">${esc(o.title)}</text>`;
  for (const t of niceTicks(lo, hi, 5)) s += `<line x1="${X(t)}" x2="${X(t)}" y1="${pt}" y2="${pt + items.length * rh}" class="gl"/><text x="${X(t)}" y="${pt + items.length * rh + 15}" text-anchor="middle" class="mt tick">${fmtN(t, 3)}</text>`;
  items.forEach((x, i) => {
    const y = pt + i * rh, a = X(Math.min(0, x.v)), b = X(Math.max(0, x.v));
    s += `<text x="${pl - 8}" y="${y + rh / 2 + 4}" text-anchor="end" class="mt bl">${esc(short(x.l, 24))}</text>`;
    if (Number.isFinite(x.v)) s += `<rect x="${a}" y="${y + 4}" width="${Math.max(1, b - a)}" height="${rh - 8}" rx="2" fill="${x.c || '#3d7dd8'}" opacity="${x.op ?? 0.85}"/><text x="${b + 5}" y="${y + rh / 2 + 4}" class="mt tick">${x.t ?? fmtN(x.v, 3)}</text>`;
  });
  if (lo < 0) s += `<line x1="${X(0)}" x2="${X(0)}" y1="${pt}" y2="${pt + items.length * rh}" class="axis"/>`;
  return s + '</svg>';
}
/* stacked horizontal bars (rows of parts) */
function stackSVG(rows, o = {}) {
  const W = o.w || 760, rh = o.rh || 24, pl = o.pl || 170, pr = 70, pt = 8, H = pt + rows.length * rh + 26;
  const tot = rows.map((r) => sum(r.parts.map((p) => Math.max(0, p.v)))), hi = o.max ?? Math.max(...tot, 1e-9), X = (v) => pl + (v / hi) * (W - pl - pr);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img">`;
  for (const t of niceTicks(0, hi, 5)) s += `<line x1="${X(t)}" x2="${X(t)}" y1="${pt}" y2="${pt + rows.length * rh}" class="gl"/><text x="${X(t)}" y="${pt + rows.length * rh + 15}" text-anchor="middle" class="mt tick">${fmtN(t, 3)}</text>`;
  rows.forEach((r, i) => {
    const y = pt + i * rh; let x = 0;
    s += `<text x="${pl - 8}" y="${y + rh / 2 + 4}" text-anchor="end" class="mt bl">${esc(short(r.l, 24))}</text>`;
    for (const p of r.parts) { const v = Math.max(0, p.v); if (v > 0) s += `<rect x="${X(x)}" y="${y + 4}" width="${Math.max(0.5, X(x + v) - X(x))}" height="${rh - 8}" fill="${p.c}" opacity=".88"><title>${esc(p.t || '')}</title></rect>`; x += v; }
    s += `<text x="${X(x) + 5}" y="${y + rh / 2 + 4}" class="mt tick">${fmtN(tot[i], 3)}</text>`;
  });
  return s + '</svg>';
}
const swatches = (list) => list.map(([c, l]) => `<span><i class="lg-dot" style="background:${c}"></i>${l}</span>`).join('');
const altLegend = (P) => swatches(P.alts.map((a, i) => [AC(i), esc(a)]));
const critLegend = (P) => swatches(P.crit.map((c, j) => [KC(j), esc(c.n)]));

/* ---------- 3-D helpers ---------- */
/* a 3-D bar chart of a matrix: rows along x, columns along y, heights along z.
   o: rows, cols (labels), col(i, j) colour, H (max height), lo/hi value range, pick(i, j), dim(i, j), gap, labels */
function bars3(V, g, M, o = {}) {
  const m = M.length, n = M[0] ? M[0].length : 0, sx = o.sx || 1, sy = o.sy || 1, H = o.H || 2.2, bw = (o.bw || 0.62) * Math.min(sx, sy);
  const flat = M.flat().filter(Number.isFinite), hi = o.hi ?? Math.max(1e-9, ...flat.map(Math.abs)), lo = o.lo ?? 0;
  const x0 = (-(m - 1) * sx) / 2, y0 = (-(n - 1) * sy) / 2;
  const P = (i, j) => [x0 + i * sx, y0 + j * sy];
  if (o.base !== false) V.box(g, [0, 0, -0.03], [m * sx + 0.4, n * sy + 0.4, 0.05], baseHex(), { opacity: 0.6 });
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
    const v = M[i][j]; if (!Number.isFinite(v)) continue;
    const h = (Math.max(lo, Math.abs(v)) / hi) * H * Math.sign(v || 1), [x, y] = P(i, j), hh = Math.max(0.015, Math.abs(h));
    V.box(g, [x, y, h >= 0 ? hh / 2 : -hh / 2], [bw, bw, hh], o.col ? o.col(i, j) : KC(j), { opacity: o.dim && o.dim(i, j) ? 0.22 : o.op ?? 0.92, pick: o.pick ? o.pick(i, j) : undefined, edges: o.edges, shine: 60 });
    if (o.val && o.val(i, j)) V.label(g, o.val(i, j), [x, y, h + (h >= 0 ? 0.25 : -0.25)], inkC(), { ui: true, size: 1.35 });
  }
  if (o.rows) o.rows.forEach((t, i) => V.card(g, [short(t, 18)], [x0 + i * sx, y0 - sy * 0.95, 0.05], { size: o.ls || 1.25, color: o.rowCol ? o.rowCol(i) : inkC(), border: o.rowCol ? o.rowCol(i) : undefined, pick: o.rowPick ? o.rowPick(i) : undefined, center: [0.5, 1] }));
  if (o.cols) o.cols.forEach((t, j) => V.label(g, short(t, 18), [x0 + (m - 1) * sx + sx * 1.1, y0 + j * sy, 0], o.colCol ? o.colCol(j) : KC(j), { ui: true, size: (o.ls || 1.25) * 1.45 }));
  return { P, x0, y0, H, hi };
}
/* stacked bars, one per item along x (parts[i] = [{ v, c, pick }]), sorted as given */
function stacks3(V, g, parts, o = {}) {
  const m = parts.length, sx = o.sx || 0.9, H = o.H || 2.6, bw = o.bw || 0.55, x0 = (-(m - 1) * sx) / 2;
  const tot = parts.map((p) => sum(p.map((q) => Math.max(0, q.v)))), hi = o.hi ?? Math.max(1e-9, ...tot);
  if (o.base !== false) V.box(g, [0, 0, -0.03], [m * sx + 0.4, 1.4, 0.05], baseHex(), { opacity: 0.6 });
  parts.forEach((p, i) => {
    let z = 0; const x = x0 + i * sx;
    for (const q of p) { const h = (Math.max(0, q.v) / hi) * H; if (h > 1e-4) V.box(g, [x, 0, z + h / 2], [bw, bw, h], q.c, { pick: q.pick, opacity: o.dim && o.dim(i) ? 0.25 : 0.93, shine: 60 }); z += h; }
    if (o.lab) V.label(g, o.lab(i), [x, 0, z + 0.3], o.labCol ? o.labCol(i) : inkC(), { ui: true, size: 1.5 });
    if (o.names) V.card(g, [short(o.names[i], 16)], [x, -0.9, 0.05], { size: 1.15, color: o.nameCol ? o.nameCol(i) : inkC(), border: o.nameCol ? o.nameCol(i) : undefined, center: [0.5, 1], pick: o.pick ? o.pick(i) : undefined });
  });
  return { x0, sx, H, hi };
}
/* a box frame [−L, L]³ with axis names, and points inside it (each { p: [0..1]³, c, r, lab, pick }) */
function box3(V, g, L = 1.6, names = ['', '', ''], o = {}) {
  const c = ink3Hex(), a = -L, b = L, E = [];
  const C = [[a, a, a], [b, a, a], [b, b, a], [a, b, a], [a, a, b], [b, a, b], [b, b, b], [a, b, b]];
  for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]) E.push(...C[i], ...C[j]);
  V.segs(g, E, c, 0.35);
  if (o.floor !== false) V.box(g, [0, 0, a - 0.01], [2 * L, 2 * L, 0.01], baseHex(), { opacity: 0.45 });
  const kc = o.axCol || [0xd24a3c, 0x3a9d5d, 0x3d7dd8];
  V.arrow(g, [a, a, a], [b + 0.25, a, a], kc[0], 0.012); V.arrow(g, [a, a, a], [a, b + 0.25, a], kc[1], 0.012); V.arrow(g, [a, a, a], [a, a, b + 0.25], kc[2], 0.012);
  if (names[0]) V.label(g, short(names[0], 22), [b + 0.45, a, a], css3(kc[0]), { ui: true, size: o.ls || 1.5 });
  if (names[1]) V.label(g, short(names[1], 22), [a, b + 0.45, a], css3(kc[1]), { ui: true, size: o.ls || 1.5 });
  if (names[2]) V.label(g, short(names[2], 22), [a, a, b + 0.42], css3(kc[2]), { ui: true, size: o.ls || 1.5 });
  return (u) => [a + 2 * L * u[0], a + 2 * L * u[1], a + 2 * L * u[2]];
}
/* a directed graph: nodes { p, c, lab, sub, pick, r }, edges [a, b, colour, { w, dash, lift }] */
function graph3(V, g, nodes, edges, o = {}) {
  for (const [a, b, col, eo = {}] of edges) {
    if (a === b) continue;
    const pa = nodes[a].p, pb = nodes[b].p;
    V.arc(g, pa, pb, col ?? ink2Hex(), Object.assign({ lift: eo.lift ?? 0.18 * dist(pa, pb), trim: (o.nr || 0.2) + 0.06, r: eo.w || 0.014, up: o.up || [0, 0, 1], opacity: eo.op ?? 0.9 }, eo));
  }
  nodes.forEach((nd) => {
    V.node(g, nd.p, nd.r || o.nr || 0.2, nd.c, { pick: nd.pick, glow: nd.glow, ring: nd.ring });
    if (nd.lab) V.card(g, nd.sub ? [nd.lab, nd.sub] : [nd.lab], vadd(nd.p, o.labOff || [0, 0, (nd.r || o.nr || 0.2) + 0.32]), { size: o.ls || 0.85, color: nd.c, border: nd.c, pick: nd.pick });
  });
}
/* where the 3-D view looks from, for a problem of m × n bars */
const camBars = (m, n, k = 1) => ({ th: -1.22, ph: 0.58, r: (5 + 1.55 * Math.max(m, n)) * k, tz: 0.5 });
/* the case the page opens on */
const LANDING = 'ahp-car';
