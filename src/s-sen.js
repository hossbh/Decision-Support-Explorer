/* =====================================================================
   Family: sensitivity and robustness. Weight sensitivity with the most
   critical criterion and the weight triangle; a tornado of one-way
   swings; and SMAA, stochastic multicriteria acceptability analysis
   ===================================================================== */
const SEN_M = [['wsm', 'Weighted sum (min–max)'], ['wpm', 'Weighted product'], ['topsis', 'TOPSIS'], ['vikor', 'VIKOR (v = 0.5)'], ['promethee', 'PROMETHEE II']];
const senF = (id) => (id === 'wsm' ? (P) => MC.wsm(P, 'minmax') : (MC.METHODS.find((x) => x[0] === id) || MC.METHODS[0])[2]);
const topOf = (R) => R.r.indexOf(1) >= 0 ? R.r.indexOf(1) : MC.order(R.s, R.hi !== false)[0];
/* the margin of alternative a over the best of the others, in the method's own score (positive: a is ahead) */
const marginOf = (R, a) => { const sg = R.hi === false ? -1 : 1, o = R.s.filter((_, i) => i !== a); return o.length ? sg * (R.s[a] - (sg > 0 ? Math.max(...o) : Math.min(...o))) : 0; };
/* weights with criterion j set to t and the others rescaled in proportion */
const wSet = (W, j, t) => { const r = 1 - W[j]; return W.map((w, k) => (k === j ? t : r > 1e-12 ? (w * (1 - t)) / r : (1 - t) / (W.length - 1))); };

/* ---------- weight sensitivity ---------- */
function wsensRun(P, p) {
  const f = senF(p.meth), W = MC.W(P), n = P.crit.length, m = P.alts.length, R0 = f(P), win = topOf(R0), j = cj(p, 'j', n);
  const ts = range(41).map((q) => q / 40), L = ts.map((t) => f(withW(P, wSet(W, j, t))).s);
  /* the most critical criterion: the smallest change of one weight that changes the winner */
  const crit = range(n).map((k) => {
    let best = null; const N = 200;
    let prev = null;
    for (let q = 0; q <= N; q++) { const t = q / N, w2 = topOf(f(withW(P, wSet(W, k, t)))); if (prev !== null && w2 !== prev.w) { const at = (t + prev.t) / 2, d = at - W[k]; if (!best || Math.abs(d) < Math.abs(best.d)) best = { at, d, to: Math.abs(at - W[k]) < 1e-9 ? w2 : (at > W[k] ? w2 : prev.w), from: at > W[k] ? prev.w : w2 }; } prev = { t, w: w2 }; }
    return best ? { k, at: best.at, d: best.d, rel: W[k] > 1e-9 ? best.d / W[k] : Infinity, to: best.d > 0 ? best.to : best.to } : { k, at: null, d: null, rel: Infinity, to: null };
  });
  /* who wins if the change happens: evaluate just past the switching point */
  crit.forEach((c) => { if (c.at === null) return; const t = clamp(c.at + Math.sign(c.d) * 0.004, 0, 1); c.to = topOf(f(withW(P, wSet(W, c.k, t)))); });
  const mc = crit.filter((c) => c.at !== null).sort((a, b) => Math.abs(a.rel) - Math.abs(b.rel))[0] || null;
  /* the weight triangle of three criteria: their joint share is spread over the triangle, the others stay fixed */
  const ax = [cj(p, 'a', n), cj(p, 'b', n, 1), cj(p, 'c', n, 2)], tri = new Set(ax).size === 3, G = 36, T = [];
  if (tri) {
    const S = ax.reduce((s, k) => s + W[k], 0) || 1;
    for (let jv = 0; jv <= G; jv++) for (let iu = 0; iu <= G; iu++) {
      const u = iu / G, v = jv / G, b = [1 - u, u * (1 - v), u * v], w2 = W.slice(); ax.forEach((k, q) => { w2[k] = S * b[q]; });
      const R = f(withW(P, w2)), t = topOf(R); T.push({ t, mg: marginOf(R, t) });
    }
  }
  const mgMax = Math.max(1e-12, ...T.map((x) => x.mg)), share = {}; T.forEach((x) => { share[x.t] = (share[x.t] || 0) + 1; });
  return { W, R0, win, j, ts, L, crit, mc, ax, tri, G, T, mgMax, share, s: R0.s, r: R0.r, hi: R0.hi !== false, sel: null };
}
scene({
  id: 'wsens', fam: 'sen', name: 'Weight sensitivity', title: 'How far can the weights move before the winner changes?',
  kind: 'm', ed: ['dir', 'w'],
  blurb: 'Weights are the least certain input of most analyses. <b>One-way sensitivity</b> moves one weight at a time, rescaling the others in proportion, and shows where the ranking changes. The <b>most critical criterion</b> is the one whose weight needs the smallest change to change the winner (Triantaphyllou and Sánchez, 1997). The <b>weight triangle</b> shows three weights at once: every point is a way of sharing their joint weight, coloured by the winner, so the area of each colour is how much of the weight space each alternative wins.',
  params: [{ k: 'meth', l: 'Method', t: 'sel', o: SEN_M, def: 'wsm' }, { k: 'j', l: 'Weight to vary (Fig. 4)', t: 'sel', get o() { return critOpts(); }, def: '0' }, { k: 'a', l: 'Triangle corner 1', t: 'sel', get o() { return critOpts(); }, def: '0' }, { k: 'b', l: 'Triangle corner 2', t: 'sel', get o() { return critOpts(); }, def: '1' }, { k: 'c', l: 'Triangle corner 3', t: 'sel', get o() { return critOpts(); }, def: '2' }],
  howto: 'Each corner of the triangle gives all the joint weight of the three chosen criteria to one of them; the other criteria keep their weights. The colour is the winner at that point and the height its lead over the runner-up, so the surface sinks to zero along every border where the winner changes. The ring marks your current weights: the farther it sits from a border, the more robust the choice.',
  hint: 'Colour: the winner · height: its lead · ring: your weights',
  init(p) { return wsensRun(pb('m'), p); },
  pick: (st, p, id) => selPick(st, id),
  hover3(st, p, id) { const P = pb('m'); if (id === 'now') return `your weights: ${st.ax.map((k) => `${esc(P.crit[k].n)} ${pct(st.W[k], 0)}`).join(' · ')} → ${esc(P.alts[st.win])}`; return ''; },
  statement: (p, st) => { if (!st) return ''; const P = pb('m'); return `winner ${esc(P.alts[st.win])} · most critical criterion: ${st.mc ? `${esc(P.crit[st.mc.k].n)} (a change of ${pct(Math.abs(st.mc.rel), 0)} in its weight)` : 'none: no single weight changes the winner'}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'The weight triangle of three criteria', html: 'The change in each weight that changes the winner' },
    html: { render(st) {
      const P = pb('m'), rows = st.crit.slice().sort((a, b) => Math.abs(a.rel) - Math.abs(b.rel)).map((c) => ({ cls: st.mc && st.mc.k === c.k ? 'on' : '', c: [cn(P, c.k), `<span class="v">${pct(st.W[c.k])}</span>`, c.at === null ? '<span class="note2">never</span>' : `<span class="v">${pct(c.at)}</span>`, c.at === null ? '–' : `<b class="v">${c.d > 0 ? '+' : '−'}${pct(Math.abs(c.d))}</b>`, c.at === null ? '–' : `<span class="v">${Number.isFinite(c.rel) ? (c.rel > 0 ? '+' : '−') + pct(Math.abs(c.rel), 0) : '–'}</span>`, c.at === null ? '' : an(P, c.to)] }));
      const sh = Object.keys(st.share).map(Number).sort((a, b) => st.share[b] - st.share[a]);
      return `${tab(['Criterion', 'Weight now', 'Winner changes at', 'Change', 'Relative', 'New winner'], rows)}<p class="note2">One weight moves, the others keep their proportions. The first row is the most critical criterion. “Never”: the winner stays ${esc(P.alts[st.win])} for every value of that weight.</p>${st.tri ? `<h4 class="sec">Share of the triangle won</h4><p>${sh.map((i) => `${an(P, i)} ${pct(st.share[i] / st.T.length, 0)}`).join(' · ')}</p>` : ''}`;
    } } }),
  cam: () => ({ th: -1.5708, ph: 0.88, r: 10.8, tz: 0.35, ty: 0.15 }),
  ax3: null,
  d3(V, st, p) {
    const P = pb('m'); if (!V.setKey(mKey('wsens', st, p))) return;
    const g = V.stat;
    if (!st.tri) { V.card(g, ['Choose three different criteria', 'for the corners of the triangle'], [0, 0, 0.5], { size: 1.6 }); return; }
    const L = 2.6, A = [-L, -L * 0.62, 0], B = [L, -L * 0.62, 0], C = [0, L * 1.1, 0], G = st.G, H = 1.2;
    const at = (u, v) => { const iu = Math.round(u * G), jv = Math.round(v * G); return st.T[jv * (G + 1) + iu]; };
    const pt = (u, v, z) => { const b = [1 - u, u * (1 - v), u * v]; return [b[0] * A[0] + b[1] * B[0] + b[2] * C[0], b[0] * A[1] + b[1] * B[1] + b[2] * C[1], z]; };
    V.surface(g, (u, v) => pt(u, v, (H * at(u, v).mg) / st.mgMax), { nu: G, nv: G, colorFn: (u, v) => { const c = hexRGB(AC(at(u, v).t)); return [c[0] / 255, c[1] / 255, c[2] / 255]; }, opacity: 0.93, shine: 20 });
    V.surface(g, (u, v) => pt(u, v, -0.01), { nu: 1, nv: 1, color: baseHex(), opacity: 0.5 });
    V.curve(g, [A, B, C, A], ink2Hex(), { r: 0.015 });
    [A, B, C].forEach((q, k) => V.card(g, [`all on ${short(P.crit[st.ax[k]].n, 16)}`], vadd(q, [k === 0 ? -0.2 : k === 1 ? 0.2 : 0, k === 2 ? 0.3 : -0.3, 0.1]), { size: 1.25, color: KC(st.ax[k]), border: KC(st.ax[k]) }));
    const S = st.ax.reduce((s, k) => s + st.W[k], 0) || 1, b = st.ax.map((k) => st.W[k] / S), u = 1 - b[0], v = u > 1e-9 ? b[2] / u : 0, q = pt(u, v, 0), z = (H * at(u, v).mg) / st.mgMax;
    V.cyl(g, q, [q[0], q[1], z + 0.5], 0.02, inkHex());
    V.node(g, [q[0], q[1], z + 0.5], 0.09, hexN(AC(st.win)), { pick: 'now', ring: hexN(COL.gold), glow: true, glowR: 2.6 });
    V.card(g, ['your weights', esc(P.alts[st.win])], [q[0], q[1], z + 0.95], { size: 1.15, color: AC(st.win), border: COL.gold, pick: 'now' });
  },
  legend: (st) => (st ? swatches(Object.keys(st.share).map(Number).map((i) => [AC(i), `${esc(pb('m').alts[i])} wins`])) : altLegend(pb('m'))),
  tiles(st) { const P = pb('m'), sh = st.tri ? st.share[st.win] / st.T.length : null; return [{ l: 'Winner now', v: esc(P.alts[st.win]), s: SEN_M.find((x) => x[0] === (CUR.p || {}).meth)?.[1] || '' }, { l: 'Most critical criterion', v: st.mc ? esc(P.crit[st.mc.k].n) : 'none', s: st.mc ? `${st.mc.d > 0 ? '+' : '−'}${pct(Math.abs(st.mc.rel), 0)} of its weight` : 'no single weight changes the winner' }, { l: 'Triangle won', v: sh === null ? '–' : pct(sh, 0), s: 'by the current winner' }, { l: 'Alternatives that can win', v: st.tri ? String(Object.keys(st.share).length) : '–', s: 'somewhere in the triangle' }]; },
  charts(st, p) { const P = pb('m'); return { c1: { title: `Scores as the weight of ${P.crit[st.j].n} runs from 0 to 1 (others in proportion)`, series: [...P.alts.map((a, i) => ({ name: a, color: AC(i), data: st.ts.map((t, q) => [t, st.L[q][i]]), w: st.win === i ? 3.2 : 1.8 })), { name: 'now', color: ink3(), data: [[st.W[st.j], Math.min(...st.L.flat())], [st.W[st.j], Math.max(...st.L.flat())]], dash: '4 4', w: 1.2 }], xlab: `weight of ${P.crit[st.j].n}`, ylab: st.hi ? 'score' : 'score (lower is better)' } }; },
  notes(st) { const P = pb('m'), sh = st.tri ? st.share[st.win] / st.T.length : null; return `<p>${st.mc ? `The choice is most sensitive to the weight of <b>${esc(P.crit[st.mc.k].n)}</b>: changing it from ${pct(st.W[st.mc.k])} to ${pct(st.mc.at)} hands the lead to ${esc(P.alts[st.mc.to])}.` : `No change of a single weight dethrones ${esc(P.alts[st.win])}.`} ${sh !== null ? `In the triangle of ${st.ax.map((k) => esc(P.crit[k].n)).join(', ')} it wins ${pct(sh, 0)} of the area.` : ''} A change of a few percentage points is well within the vagueness of most weight elicitations, so a criterion with a small critical change deserves a second look with the decision maker.</p>`; },
  theory(st) {
    const P = pb('m'), sumOK = st.crit.every((c) => c.at === null || (c.at >= 0 && c.at <= 1)), ws = wSet(st.W, st.j, 0.37), sOK = Math.abs(sum(ws) - 1) < 1e-9, prop = ws.every((w, k) => k === st.j || st.W[k] < 1e-12 || Math.abs(w / ws.find((_, q) => q !== st.j && st.W[q] > 1e-12) - st.W[k] / st.W.find((_, q) => q !== st.j && st.W[q] > 1e-12)) < 1e-9);
    return {
      def: 'Varying w<sub>j</sub> to t while the others keep their proportions: w<sub>k</sub>(t) = w<sub>k</sub>(1 − t)/(1 − w<sub>j</sub>). For the weighted sum every score is then linear in t, so the rankings change only where two lines cross. The critical change of w<sub>j</sub> is the smallest |t − w<sub>j</sub>| at which the winner changes; relative to w<sub>j</sub> it gives the most critical criterion (Triantaphyllou and Sánchez, 1997).',
      axTitle: 'Checks',
      ax: [['Rescaled weights sum to 1', 'Σ w(t) = 1 for any t', fmtN(sum(ws), 6), sOK], ['Proportions kept', 'the other weights keep their ratios', prop ? 'yes' : 'no', prop], ['Critical points are weights', '0 ≤ t ≤ 1', sumOK ? 'yes' : 'no', sumOK]],
      der: st.mc ? [{ h: `Most critical: ${esc(P.crit[st.mc.k].n)}`, li: [`Weight now ${pct(st.W[st.mc.k])}; the winner changes at ${pct(st.mc.at)}.`, `Change ${st.mc.d > 0 ? '+' : '−'}${pct(Math.abs(st.mc.d))} (absolute), ${Number.isFinite(st.mc.rel) ? pct(Math.abs(st.mc.rel), 0) : '–'} of the current weight; new winner ${esc(P.alts[st.mc.to])}.`] }] : [{ h: 'No critical criterion', li: ['No single weight, from 0 to 1, changes the winner.'] }],
      ex: [['Checking before presenting a result which weights matter', 'Varying one weight without rescaling the others: the total no longer sums to 1'], ['Showing a committee how much room for disagreement there is', 'Reading robustness from one weight at a time only: joint changes can matter more']],
    };
  },
  csv(st) { const P = pb('m'); return ['criterion,weight,changes_at,change,relative,new_winner', ...st.crit.map((c) => `"${P.crit[c.k].n}",${st.W[c.k]},${c.at ?? ''},${c.d ?? ''},${Number.isFinite(c.rel) ? c.rel : ''},"${c.to !== null ? P.alts[c.to] : ''}"`)].join('\n'); },
});

/* ---------- tornado ---------- */
function tornadoRun(P, p) {
  const f = senF(p.meth), R0 = f(P), win = topOf(R0), o = MC.order(R0.s, R0.hi !== false), run = o.find((i) => i !== win), base = marginOf(R0, win), d = p.d / 100, W = MC.W(P), n = P.crit.length;
  const inp = [];
  const mg = (Q) => marginOf(f(Q), win);
  P.crit.forEach((c, j) => { const lo = W.slice(), hi = W.slice(); lo[j] = W[j] * (1 - d); hi[j] = W[j] * (1 + d); inp.push({ l: `weight of ${c.n}`, k: 'w', j, lo: mg(withW(P, lo)), hi: mg(withW(P, hi)), vlo: pct(MC.wn(lo)[j]), vhi: pct(MC.wn(hi)[j]) }); });
  for (const a of [win, run]) if (a !== undefined) P.crit.forEach((c, j) => { const X = (k) => { const Q = Object.assign({}, P, { X: P.X.map((r, i) => (i === a ? r.map((v, q) => (q === j ? v * k : v)) : r)) }); return mg(Q); }; inp.push({ l: `${P.alts[a]}: ${c.n}`, k: 'x', a, j, lo: X(1 - d), hi: X(1 + d), vlo: fmtN(P.X[a][j] * (1 - d), 4), vhi: fmtN(P.X[a][j] * (1 + d), 4) }); });
  inp.forEach((x) => { x.sw = Math.abs(x.hi - x.lo); x.flip = Math.min(x.lo, x.hi) < 0; });
  inp.sort((a, b) => b.sw - a.sw);
  return { R0, win, run, base, inp, top: inp.slice(0, Math.min(14, inp.length)), s: R0.s, r: R0.r, hi: R0.hi !== false, sel: null };
}
scene({
  id: 'tornado', fam: 'sen', name: 'Tornado diagram', title: 'Which inputs could change the decision? A tornado of one-way swings',
  kind: 'm', ed: ['dir', 'w'],
  blurb: 'A <b>tornado diagram</b> (Howard, 1988; Clemen, 1996) swings each uncertain input in turn between a low and a high value, with everything else held at its base value, and draws the range of the result as a bar. Sorted by width, the bars form a funnel with the inputs that matter most at the top. Here the result is the <b>lead of the winner</b> over the best of the others: a bar that crosses zero marks an input whose plausible error alone could change the decision.',
  params: [{ k: 'meth', l: 'Method', t: 'sel', o: SEN_M, def: 'wsm' }, { k: 'd', l: 'Swing (± % of each input)', t: 'num', min: 5, max: 60, step: 5, def: 20, live: true }],
  howto: 'Each bar is one input: a weight, or a value of the winner or of the runner-up. Blue is the lead when the input is lowered by the swing, orange when it is raised; the grey wall is the base case and the red one a lead of zero, where the decision flips. Widen the swing to see when the first bar reaches the red wall.',
  hint: 'Blue: input lowered · orange: raised · red wall: the decision flips',
  init(p) { return tornadoRun(pb('m'), p); },
  update(st, p) { Object.assign(st, tornadoRun(pb('m'), p)); },
  pick(st, p, id) { const m = /^t:(\d+)/.exec(id || ''); if (!m) return false; st.sel = st.sel === +m[1] ? null : +m[1]; return true; },
  hover3(st, p, id) { const m = /^t:(\d+)/.exec(id || ''); if (!m) return ''; const x = st.top[+m[1]]; return `<b>${esc(x.l)}</b>: −${p.d}% (${x.vlo}) → lead ${fmtN(x.lo, 4)} · +${p.d}% (${x.vhi}) → lead ${fmtN(x.hi, 4)}${x.flip ? ' · <b>flips the decision</b>' : ''}`; },
  statement: (p, st) => { if (!st) return ''; const P = pb('m'), fl = st.inp.filter((x) => x.flip); return `lead of ${esc(P.alts[st.win])}: ${fmtN(st.base, 4)} · ${fl.length ? `${fl.length} input${fl.length > 1 ? 's' : ''} can flip it at ±${p.d}%` : `no single input flips it at ±${p.d}%`}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'The tornado (widest swings at the back)', html: 'Every input and its swing' },
    html: { render(st, p) {
      const rows = st.inp.map((x, k) => ({ cls: x.flip ? 'on' : '', c: [String(k + 1), esc(x.l), `<span class="v">${x.vlo}</span>`, `<span class="v ${x.lo < 0 ? 'bad-t' : ''}">${fmtN(x.lo, 4)}</span>`, `<span class="v">${x.vhi}</span>`, `<span class="v ${x.hi < 0 ? 'bad-t' : ''}">${fmtN(x.hi, 4)}</span>`, `<b class="v">${fmtN(x.sw, 4)}</b>`, x.flip ? '<span class="tag bad">flips</span>' : ''] }));
      return `${tab(['#', 'Input', `−${p.d}%`, 'Lead', `+${p.d}%`, 'Lead', 'Swing', ''], rows)}<p class="note2">Lead: the winner’s score minus the best other score (${st.hi ? 'higher' : 'lower'} is better for this method), base ${fmtN(st.base, 4)}. A weight swing changes one weight by ±${p.d}% and renormalises; a value swing changes one entry of the table.</p>`;
    } } }),
  cam: () => { const n = Math.min(14, pb('m').crit.length * 3); return { th: -1.5708, ph: 1.18, r: 8.5 + n * 0.32, tz: 0, ty: -0.3, tx: -1.1 }; },
  ax3: null,
  d3(V, st, p) {
    const P = pb('m'); if (!V.setKey(mKey('tornado', st, p))) return;
    const g = V.stat, T = st.top, n = T.length, dy = 0.42, y0 = ((n - 1) * dy) / 2, all = [st.base, 0, ...T.flatMap((x) => [x.lo, x.hi])], lo = Math.min(...all), hi = Math.max(...all), Wd = 6, X = (v) => -Wd / 2 + (Wd * (v - lo)) / (hi - lo || 1);
    V.box(g, [X(st.base), 0, 0.2], [0.025, n * dy + 0.4, 0.4], inkHex(), { opacity: 0.4 });
    if (lo < 0) V.box(g, [X(0), 0, 0.2], [0.04, n * dy + 0.4, 0.4], hexN(COL.bad), { opacity: 0.55 });
    V.label(g, `base ${fmtN(st.base, 3)}`, [X(st.base), -y0 - 0.55, 0.7], inkC(), { ui: true, size: 1.3 });
    if (lo < 0) V.label(g, 'flip', [X(0), -y0 - 0.55, 0.7], COL.bad, { ui: true, size: 1.3 });
    T.forEach((x, k) => {
      const y = y0 - k * dy, dim = st.sel !== null && st.sel !== k;
      for (const [v, c] of [[x.lo, COL.blue], [x.hi, COL.orange]]) { const a = Math.min(X(v), X(st.base)), b = Math.max(X(v), X(st.base)); if (b - a > 1e-3) V.box(g, [(a + b) / 2, y, 0.16], [b - a, dy * 0.7, 0.3], c, { pick: 't:' + k, opacity: dim ? 0.25 : 0.92 }); }
      V.card(g, [short(x.l, 30)], [-Wd / 2 - 0.15, y, 0.2], { box: false, size: 0.95, color: x.flip ? COL.bad : x.k === 'w' ? KC(x.j) : AC(x.a), center: [1, 0.5], pick: 't:' + k });
    });
    for (const t of niceTicks(lo, hi, 5)) V.label(g, fmtN(t, 3), [X(t), y0 + 0.55, 0], ink3(), { ui: true, size: 1.05 });
  },
  legend: () => swatches([[COL.blue, 'input lowered'], [COL.orange, 'input raised'], [COL.bad, 'lead of zero: the decision flips']]),
  tiles(st, p) { const P = pb('m'), fl = st.inp.filter((x) => x.flip), t = st.inp[0]; return [{ l: 'Winner and runner-up', v: `${esc(short(P.alts[st.win], 14))} · ${esc(short(P.alts[st.run] ?? '', 14))}`, s: `lead ${fmtN(st.base, 4)}` }, { l: 'Most influential input', v: esc(short(t.l, 26)), s: `swing ${fmtN(t.sw, 4)}` }, { l: 'Inputs that can flip it', v: `${fl.length} of ${st.inp.length}`, s: `at ±${p.d}%` }, { l: 'Weights vs values', v: `${st.inp.slice(0, 5).filter((x) => x.k === 'w').length} : ${st.inp.slice(0, 5).filter((x) => x.k === 'x').length}`, s: 'among the five widest bars' }]; },
  charts(st, p) {
    const P = pb('m'), f = senF(p.meth), ds = range(21).map((q) => -60 + 6 * q), top = st.inp.slice(0, 5);
    const series = top.map((x, k) => ({ name: x.l, color: x.k === 'w' ? KC(x.j) : AC(x.a), w: 2, data: ds.map((dd) => { const kk = 1 + dd / 100; let Q; if (x.k === 'w') { const W = MC.W(P); W[x.j] *= kk; Q = withW(P, W); } else Q = Object.assign({}, P, { X: P.X.map((r, i) => (i === x.a ? r.map((v, q) => (q === x.j ? v * kk : v)) : r)) }); return [dd, marginOf(f(Q), st.win)]; }), dash: x.k === 'x' && x.a !== st.win ? '6 4' : undefined }));
    return { c1: { title: 'Lead of the winner as each of the five most influential inputs changes', series: [...series, { name: 'flip', color: COL.bad, data: [[-60, 0], [60, 0]], w: 1.2, dash: '3 3' }], xlab: 'change of the input (%)', ylab: 'lead' } };
  },
  notes(st, p) { const P = pb('m'), fl = st.inp.filter((x) => x.flip); return `<p>${fl.length ? `At ±${p.d}%, ${fl.slice(0, 3).map((x) => `<b>${esc(x.l)}</b>`).join(', ')}${fl.length > 3 ? ` and ${fl.length - 3} more` : ''} could each change the winner on its own: these are the numbers to check first.` : `No single input moved by ±${p.d}% changes the winner, ${esc(P.alts[st.win])}: the decision is robust to one-at-a-time errors of that size.`} A tornado varies one input at a time; several inputs wrong together can matter more, which is what SMAA explores.</p>`; },
  theory(st, p) {
    const P = pb('m'), sorted = st.inp.every((x, k) => k === 0 || st.inp[k - 1].sw >= x.sw - 1e-12), posOK = st.base >= -1e-12, t = st.inp[0];
    return {
      def: 'For each input x<sub>k</sub> with base value x̄<sub>k</sub>: evaluate the result at x<sub>k</sub> = x̄<sub>k</sub>(1 − δ) and x̄<sub>k</sub>(1 + δ) with every other input at its base value. The swing |f(high) − f(low)| orders the bars. Here f is the lead of the base-case winner: f = s(winner) − max<sub>other</sub> s (reversed for methods where lower is better).',
      axTitle: 'Checks',
      ax: [['Base lead is not negative', 'the base-case winner leads', fmtN(st.base, 4), posOK], ['Bars sorted', 'widest swing first', sorted ? 'yes' : 'no', sorted], ['Flip ⇔ crossing zero', 'a bar flips the decision when it reaches a lead below zero', `${st.inp.filter((x) => x.flip).length} bars`, true]],
      der: [{ h: `Widest bar: ${esc(t.l)}`, li: [`−${p.d}% (${t.vlo}): lead ${fmtN(t.lo, 4)}; +${p.d}% (${t.vhi}): lead ${fmtN(t.hi, 4)}.`, `Swing = |${fmtN(t.hi, 4)} − ${fmtN(t.lo, 4)}| = <b>${fmtN(t.sw, 4)}</b>.`] }],
      ex: [['Deciding which estimates to refine before committing', 'Swinging every input by the same percentage when their uncertainties differ'], ['Presenting robustness to a board in one picture', 'Concluding robustness from one-way swings alone']],
    };
  },
  csv(st) { return ['input,low,lead_low,high,lead_high,swing,flips', ...st.inp.map((x) => `"${x.l}",${x.vlo},${x.lo},${x.vhi},${x.hi},${x.sw},${x.flip ? 1 : 0}`)].join('\n'); },
});

/* ---------- SMAA ---------- */
function smaaInit(P, p) {
  const m = P.alts.length, n = P.crit.length;
  return { m, n, N: 0, B: range(m).map(() => new Array(m).fill(0)), Wc: range(m).map(() => new Array(n).fill(0)), conv: [], rng: makeRng(17 + Math.round(p.u * 10) + n * 7 + m), W0: MC.W(P), pts: [], sel: null };
}
function smaaStep(st, P, p, k = 100) {
  const { m, n, W0 } = st, rk = P.crit.map((c) => c.rk), u = p.u / 100, sp = p.sp / 100, ord = range(n).sort((a, b) => W0[b] - W0[a] || a - b);
  for (let q = 0; q < k && st.N < p.N; q++) {
    let w = range(n).map(() => -Math.log(Math.max(1e-12, st.rng.uni(0, 1)))); const t = sum(w); w = w.map((v) => v / t);
    if (p.wm === 'ord') { const s = w.slice().sort((a, b) => b - a), w2 = new Array(n); ord.forEach((j, r) => { w2[j] = s[r]; }); w = w2; }
    else if (p.wm === 'near') { w = MC.wn(W0.map((v) => v * (1 + st.rng.uni(-sp, sp)))); }
    const X = P.X.map((r) => r.map((v) => v * (1 + (u ? st.rng.uni(-u, u) : 0))));
    const R = MC.wsm(Object.assign({}, P, { X, crit: P.crit.map((c, j) => Object.assign({}, c, { w: w[j] })) }), 'minmax'), o = MC.order(R.s);
    o.forEach((i, r) => { st.B[i][r]++; }); const b = o[0]; for (let j = 0; j < n; j++) st.Wc[b][j] += w[j];
    if (st.pts.length < 600 && n >= 3) st.pts.push({ w, b });
    st.N++;
  }
  void rk;
  st.conv.push([st.N, st.B.map((r) => r[0] / st.N)]);
  return st.N < p.N;
}
scene({
  id: 'smaa', fam: 'sen', name: 'SMAA', title: 'SMAA: who wins, and how often, when the weights and the values are uncertain?',
  kind: 'm', ed: ['dir', 'w'],
  blurb: '<b>Stochastic multicriteria acceptability analysis</b> (Lahdelma, Hokkanen and Salminen, 1998; SMAA-2, Lahdelma and Salminen, 2001) does not ask for exact weights. It draws thousands of weight vectors (from the whole set of weights, or only those that respect a given order of importance) and perturbs the values within their uncertainty, then counts how often each alternative takes each rank. The <b>rank acceptability index</b> b<sub>i</sub><sup>r</sup> is that share; the <b>central weight vector</b> is the average weight vector that makes an alternative win, a typical supporter’s view.',
  params: [{ k: 'wm', l: 'What is known about the weights', t: 'sel', o: [['free', 'Nothing: any weights'], ['ord', 'Their order (from the weights in Fig. 2)'], ['near', 'Roughly the weights in Fig. 2']], def: 'ord' }, { k: 'sp', l: 'Spread around the weights (± %)', t: 'num', min: 5, max: 90, step: 5, def: 40, vis: (p) => p.wm === 'near' }, { k: 'u', l: 'Uncertainty of the values (± %)', t: 'num', min: 0, max: 40, step: 1, def: 5 }, { k: 'N', l: 'Samples', t: 'num', min: 500, max: 20000, step: 500, def: 4000 }],
  anim: 'step', rate: 3,
  howto: 'Press Play to draw weight vectors and perturbed values in batches of 100. Each row of bars is an alternative, each column a rank (first at the front); the height is the share of samples in which the alternative takes that rank, so a tall first bar is a robust winner. The bars settle as the samples accumulate (Fig. 4, left).',
  hint: 'Rows: alternatives · columns: ranks · height: share of samples',
  init(p) { return smaaInit(pb('m'), p); },
  step(st, p) { return smaaStep(st, pb('m'), p); },
  pick: (st, p, id) => selPick(st, id),
  hover3(st, p, id) { const P = pb('m'), m = /^c:(\d+):(\d+)/.exec(id || ''); if (!m) return ''; const i = +m[1], r = +m[2]; return `<b>${esc(P.alts[i])}</b> takes rank ${r + 1} in ${pct(st.N ? st.B[i][r] / st.N : 0)} of ${st.N} samples`; },
  statement: (p, st) => { if (!st) return ''; const P = pb('m'); if (!st.N) return 'no samples yet: press Play'; const a = st.B.map((r) => r[0] / st.N), o = MC.order(a); return `after ${st.N} samples: ${o.filter((i) => a[i] > 0).slice(0, 3).map((i) => `${esc(P.alts[i])} first in ${pct(a[i], 0)}`).join(' · ')}`; },
  status: (st, p) => `${st.N}/${p.N}`,
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'Rank acceptability indices', html: 'Acceptabilities and central weights' },
    html: { render(st) {
      const P = pb('m'), m = P.alts.length, N = st.N || 1, a1 = st.B.map((r) => r[0] / N), o = MC.order(a1);
      const rows = o.map((i) => ({ cls: 'click' + (st.sel === i ? ' on' : ''), a: `data-alt="${i}"`, c: [an(P, i), ...range(m).map((r) => `<span class="v" style="${heat(st.B[i][r] / N, 0, 1, { col: AC(i) })};display:inline-block;min-width:40px;text-align:center">${st.N ? pct(st.B[i][r] / N, 0) : '–'}</span>`), `<span class="v">${st.N ? fmtN(sum(st.B[i].map((c, r) => (c / N) * (m - r - 1) / Math.max(1, m - 1))), 3) : '–'}</span>`] }));
      const cw = o.filter((i) => st.B[i][0] > 0).map((i) => [an(P, i), ...st.Wc[i].map((v) => `<span class="v">${pct(v / st.B[i][0], 0)}</span>`)]);
      return `${tab(['Alternative', ...range(m).map((r) => `Rank ${r + 1}`), 'Holistic'], rows)}<p class="note2">Holistic acceptability: Σ<sub>r</sub> b<sup>r</sup> (m − r)/(m − 1), one number per alternative (1 = always first).</p>${cw.length ? `<h4 class="sec">Central weights: the average weights of the samples each alternative wins</h4>${tab(['Alternative', ...P.crit.map((c, j) => cn(P, j))], cw)}` : ''}`;
    }, click: (st, p, el) => selClick(st, el) } }),
  cam: () => { const P = pb('m'); return camBars(P.alts.length, P.alts.length, 0.95); },
  ax3: null,
  d3(V, st, p) {
    const P = pb('m'), m = P.alts.length; if (!V.setKey(mKey('smaa', st, p, st.N))) return;
    const N = st.N || 1, M = st.B.map((r) => r.map((c) => c / N));
    bars3(V, V.stat, M, { rows: P.alts, cols: range(m).map((r) => `rank ${r + 1}`), H: 2.2, hi: 1, col: (i) => AC(i), rowCol: (i) => AC(i), colCol: () => inkC(), dim: (i) => st.sel !== null && st.sel !== i, pick: (i, r) => `c:${i}:${r}`, val: (i, r) => (st.N && M[i][r] >= 0.05 ? pct(M[i][r], 0) : '') });
  },
  legend: () => altLegend(pb('m')),
  tiles(st, p) { const P = pb('m'), N = st.N || 1, a1 = st.B.map((r) => r[0] / N), o = MC.order(a1), cnt = a1.filter((v) => v > 0).length; return [{ l: 'Most often first', v: st.N ? esc(P.alts[o[0]]) : '–', s: st.N ? `in ${pct(a1[o[0]])} of samples` : 'press Play' }, { l: 'Can win at all', v: st.N ? `${cnt} of ${P.alts.length}` : '–', s: 'alternatives with b¹ > 0' }, { l: 'Samples', v: `${st.N}`, s: `of ${p.N}` }, { l: 'Never better than last two', v: st.N ? String(range(P.alts.length).filter((i) => st.B[i].slice(0, Math.max(0, P.alts.length - 2)).every((c) => c === 0)).length) : '–', s: 'alternatives' }]; },
  charts(st, p) {
    const P = pb('m');
    const c1 = { title: 'First-rank acceptability as the samples accumulate', series: P.alts.map((a, i) => ({ name: a, color: AC(i), data: st.conv.map(([N, v]) => [N, v[i]]), w: 2 })), xlab: 'samples', ylab: 'share first' };
    const o = MC.order(st.B.map((r) => r[0])), c2 = { title: 'Central weights of each alternative that can win', svg: stackSVG(o.filter((i) => st.B[i][0] > 0).map((i) => ({ l: P.alts[i], parts: st.Wc[i].map((v, j) => ({ v: v / st.B[i][0], c: KC(j), t: `${P.crit[j].n} ${pct(v / st.B[i][0], 0)}` })) })), { max: 1 }) };
    return { c1, c2: st.N ? c2 : null };
  },
  notes(st, p) {
    const P = pb('m'); if (!st.N) return '<p>Press Play to start sampling.</p>';
    const a1 = st.B.map((r) => r[0] / st.N), o = MC.order(a1), sm = o.filter((i) => a1[i] > 0);
    return `<p>${a1[o[0]] > 0.95 ? `<b>${esc(P.alts[o[0]])}</b> wins in almost every sample: the choice does not hinge on the exact weights.` : `${sm.length} alternatives can win. <b>${esc(P.alts[o[0]])}</b> wins most often (${pct(a1[o[0]], 0)}), ${sm[1] !== undefined ? `followed by ${esc(P.alts[sm[1]])} (${pct(a1[sm[1]], 0)})` : ''}; their central weights in Fig. 4 show what a supporter of each would have to believe.`} ${p.wm === 'free' ? 'With no information on the weights every weight vector counts equally; telling SMAA the order of importance usually sharpens the result a lot.' : ''} Alternatives with zero first-rank acceptability can be dropped from the shortlist whatever the weights${p.wm === 'free' ? '' : ' consistent with what is known'}.</p>`;
  },
  theory(st, p) {
    const m = pb('m').alts.length, N = st.N || 1, rowOK = st.B.every((r) => sum(r) === st.N), colOK = range(m).every((r) => sum(st.B.map((x) => x[r])) === st.N), se = Math.sqrt(0.25 / N);
    return {
      def: 'With weights w drawn from a distribution f(w) on the feasible set W and values ξ from f(ξ): b<sub>i</sub><sup>r</sup> = ∫ f(ξ) ∫<sub>W<sub>i</sub><sup>r</sup>(ξ)</sub> f(w) dw dξ, the share of the weight space for which alternative i takes rank r. Central weight w<sub>i</sub><sup>c</sup> = E[w | i first]. Uniform weights on the simplex are drawn as normalised exponential variables; an order of importance sorts each draw.',
      axTitle: 'Checks',
      ax: [['Each alternative takes some rank', 'Σ<sub>r</sub> b<sub>i</sub><sup>r</sup> = 1', rowOK ? 'yes' : 'no', rowOK || !st.N], ['Each rank is taken', 'Σ<sub>i</sub> b<sub>i</sub><sup>r</sup> = 1', colOK ? 'yes' : 'no', colOK || !st.N], ['Accuracy', 'standard error of an acceptability index ≤ √(0.25/N)', `±${pct(se, 1)}`, st.N >= 1000 ? true : 'text']],
      der: [{ h: 'Sampling', li: [`${st.N} samples of ${pb('m').crit.length} weights${p.wm === 'ord' ? ', each sorted into the order of the weights in Fig. 2' : p.wm === 'near' ? ` within ±${p.sp}% of the weights in Fig. 2` : ' from the whole simplex'}; values within ±${p.u}%.`, 'Each sample ranks the alternatives by a weighted sum of min–max scores; the counts give b<sub>i</sub><sup>r</sup>.'] }],
      ex: [['Group and public decisions where weights cannot be agreed', 'Reading a 40% acceptability as a 40% chance of being right'], ['Screening out alternatives that never win', 'Too few samples: the indices are noisy below a few thousand']],
    };
  },
  csv(st) { const P = pb('m'), N = st.N || 1; return ['alternative,' + P.alts.map((_, r) => `rank_${r + 1}`).join(',') + ',' + P.crit.map((c) => `"central_${c.n}"`).join(','), ...P.alts.map((a, i) => `"${a}",${st.B[i].map((c) => (c / N).toFixed(5)).join(',')},${st.Wc[i].map((v) => (st.B[i][0] ? v / st.B[i][0] : 0).toFixed(5)).join(',')}`)].join('\n'); },
});

addCases(
  { id: 'sen-car', sid: 'wsens', pb: { m: 'car' }, p: { meth: 'wsm', j: '0', a: '0', b: '2', c: '5' }, title: 'How robust is the family car choice?', note: 'The triangle shares the joint weight of price, safety and acceleration. The table shows the smallest change of each weight that changes the winner.' },
  { id: 'sen-energy', sid: 'wsens', pb: { m: 'energy' }, p: { meth: 'topsis', j: '1', a: '0', b: '1', c: '2' }, xp: true, title: 'Cost against carbon', note: 'Under TOPSIS onshore wind leads. Vary the weight of life-cycle CO₂ (Fig. 4): how far must it fall before gas takes over? Then switch the method and compare the triangles.' },
  { id: 'tor-supplier', sid: 'tornado', pb: { m: 'supplier' }, p: { meth: 'wsm', d: 20 }, title: 'Which supplier numbers matter?', note: 'Each bar swings one weight or one value of the two leading suppliers by ±20%. The bars that reach the red wall could change the choice on their own.' },
  { id: 'tor-flat', sid: 'tornado', pb: { m: 'flat' }, p: { meth: 'wsm', d: 30 }, xp: true, title: 'Renting a flat: what if I am wrong?', note: 'Widen and narrow the swing. At what size of error does the first input flip the choice of flat?' },
  { id: 'smaa-car', sid: 'smaa', pb: { m: 'car' }, p: { wm: 'ord', u: 5, N: 4000 }, play: true, title: 'SMAA for the family car', note: 'Only the order of the weights is assumed. Watch the rank acceptabilities settle as the samples come in.' },
  { id: 'smaa-free', sid: 'smaa', pb: { m: 'site' }, p: { wm: 'free', u: 10, N: 4000 }, play: true, xp: true, title: 'Siting a wind farm with no weights at all', note: 'Any weights are allowed. Which sites can win, and how often? Then switch to “their order” and see how much a ranking of the criteria sharpens the picture.' },
);
