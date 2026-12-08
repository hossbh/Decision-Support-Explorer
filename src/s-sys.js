/* =====================================================================
   Family: systems and resources. DEMATEL cause and effect, data
   envelopment analysis, and choosing a portfolio within a budget
   ===================================================================== */
function matInv(M) {
  const n = M.length, A = M.map((r, i) => [...r, ...range(n).map((j) => (i === j ? 1 : 0))]);
  for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; if (Math.abs(A[p][c]) < 1e-14) return null; [A[c], A[p]] = [A[p], A[c]]; const d = A[c][c]; for (let k = 0; k < 2 * n; k++) A[c][k] /= d; for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c]; if (f) for (let k = 0; k < 2 * n; k++) A[r][k] -= f * A[c][k]; } }
  return A.map((r) => r.slice(n));
}

/* ---------- DEMATEL ---------- */
function demRun(P, p) {
  const n = P.f.length, M = P.M, rs = M.map((r) => sum(r)), cs = range(n).map((j) => sum(M.map((r) => r[j]))), s = Math.max(1e-9, ...rs, ...cs), N = M.map((r) => r.map((v) => v / s));
  const IN = matInv(range(n).map((i) => range(n).map((j) => (i === j ? 1 : 0) - N[i][j]))), T = IN ? mmul(N, IN) : N.map((r) => r.slice());
  return { n, s, N, T, ok: !!IN };
}
function demStats(S) { const n = S.length, D = S.map((r) => sum(r)), R = range(n).map((j) => sum(S.map((r) => r[j]))); return { D, R, pro: D.map((d, i) => d + R[i]), rel: D.map((d, i) => d - R[i]) }; }
scene({
  id: 'dematel', fam: 'sys', name: 'DEMATEL', title: 'DEMATEL: which factors are causes and which are effects?',
  kind: 'dem',
  blurb: 'The <b>Decision-Making Trial and Evaluation Laboratory</b> (Gabus and Fontela, Battelle Geneva, 1972–73) untangles a system of interdependent factors. Experts rate how strongly each factor directly influences each other; the <b>total relation matrix</b> T = N + N² + N³ + … = N(I − N)⁻¹ adds every indirect chain of influence. A factor’s <b>prominence</b> D + R (influence given plus received) says how central it is; its <b>relation</b> D − R says whether it is a net <b>cause</b> (positive) or a net <b>effect</b>. Acting on the causes moves the whole system.',
  params: [{ k: 'view', l: 'Picture', t: 'sel', o: [['map', 'Cause-and-effect map'], ['mat', 'Total relation matrix']], def: 'map' }, { k: 'th', l: 'Show influences above (× the mean of T)', t: 'num', min: 0.5, max: 3, step: 0.1, def: 1.2, live: true }],
  anim: 'step', rate: 1.2,
  howto: 'The map places each factor by its prominence (to the right: more central) and its relation (up: a cause, down: an effect, across the red line). Arrows show the influences stronger than the threshold. Press Play to add the indirect influences one chain length at a time: N, then N², N³ and so on, until the series has converged to T.',
  hint: 'Right: central · up: cause · down: effect · arrows: strong influences',
  init(p) { const X = demRun(pb('dem'), p); return Object.assign(X, { k: 1, S: X.N.map((r) => r.slice()), Pk: X.N.map((r) => r.slice()), sel: null }); },
  update(st, p) { const k = st.k, sel = st.sel; Object.assign(st, demRun(pb('dem'), p)); st.k = 1; st.S = st.N.map((r) => r.slice()); st.Pk = st.N.map((r) => r.slice()); while (st.k < k) { st.Pk = mmul(st.Pk, st.N); st.S = st.S.map((r, i) => r.map((v, j) => v + st.Pk[i][j])); st.k++; } st.sel = sel; },
  step(st) { const rest = Math.max(...st.T.flat().map((v, q) => Math.abs(v - st.S.flat()[q]))); if (rest < 1e-4 || st.k >= 40) return false; st.Pk = mmul(st.Pk, st.N); st.S = st.S.map((r, i) => r.map((v, j) => v + st.Pk[i][j])); st.k++; return Math.max(...st.T.flat().map((v, q) => Math.abs(v - st.S.flat()[q]))) >= 1e-4; },
  pick(st, p, id) { const m = /^f:(\d+)/.exec(id || ''); if (!m) return false; st.sel = st.sel === +m[1] ? null : +m[1]; return true; },
  hover3(st, p, id) { const P = pb('dem'), Q = demStats(st.S), m = /^f:(\d+)/.exec(id || ''); if (m) { const i = +m[1]; return `<b>${esc(P.f[i])}</b>: D ${f3(Q.D[i])} · R ${f3(Q.R[i])} · D + R ${f3(Q.pro[i])} · D − R ${f3(Q.rel[i])} (${Q.rel[i] > 0 ? 'cause' : 'effect'})`; } const c = /^c:(\d+):(\d+)/.exec(id || ''); if (!c) return ''; const i = +c[1], j = +c[2]; return `${esc(P.f[i])} → ${esc(P.f[j])}: direct ${P.M[i][j]} · total ${f3(st.S[i][j])}`; },
  statement: (p, st) => { if (!st) return ''; const P = pb('dem'), Q = demStats(st.T), c = range(st.n).filter((i) => Q.rel[i] > 0).sort((a, b) => Q.rel[b] - Q.rel[a]); return `causes: ${c.map((i) => esc(P.f[i])).join(', ') || 'none'} · most central: ${esc(P.f[argMax(Q.pro)])}`; },
  status: (st) => `N^${st.k}`,
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'Cause and effect', html: 'Prominence, relation and the total relation matrix' },
    html: { render(st, p) {
      const P = pb('dem'), Q = demStats(st.S), o = range(st.n).sort((a, b) => Q.rel[b] - Q.rel[a]), al = mean(st.S.flat()) * p.th;
      const rows = o.map((i) => ({ cls: 'click' + (st.sel === i ? ' on' : ''), a: `data-f="${i}"`, c: [esc(P.f[i]), `<span class="v">${f3(Q.D[i])}</span>`, `<span class="v">${f3(Q.R[i])}</span>`, `<b class="v">${f3(Q.pro[i])}</b>`, `<b class="v ${Q.rel[i] > 0 ? 'ok-t' : 'bad-t'}">${Q.rel[i] > 0 ? '+' : ''}${f3(Q.rel[i])}</b>`, Q.rel[i] > 0 ? '<span class="tag ok">cause</span>' : '<span class="tag bad">effect</span>'] }));
      const mt = mtab(st.S, P.f.map((f) => esc(short(f, 18))), P.f.map((f) => esc(short(f, 8))), { skipDiag: false, lo: 0, cell: (v, i, j) => `<td class="v" style="${heat(v, 0, Math.max(...st.S.flat()), { col: COL.purple })}${v > al ? ';font-weight:700' : ''}">${f3(v)}</td>` });
      return `${tab(['Factor', 'D (gives)', 'R (receives)', 'D + R', 'D − R', ''], rows)}<h4 class="sec">${st.k >= 40 || Math.max(...st.T.flat().map((v, q) => Math.abs(v - st.S.flat()[q]))) < 1e-4 ? 'Total relation matrix T' : `Influence through chains of up to ${st.k} steps (N + … + N<sup>${st.k}</sup>)`}</h4>${mt}<p class="note2">Bold: above the threshold ${f3(al)} (${fmtN(p.th, 2)} × the mean). Normalised by s = ${fmtN(st.s, 4)}, the largest row or column sum of the direct matrix.</p>`;
    }, click(st, p, el) { const tr = el.closest('[data-f]'); if (!tr) return false; st.sel = st.sel === +tr.dataset.f ? null : +tr.dataset.f; return true; } } }),
  cam: (p) => (p.view === 'mat' ? camBars(pb('dem').f.length, pb('dem').f.length, 1) : { th: -1.5708, ph: 0.78, r: 9.2, tz: 0.2 }),
  ax3: null,
  d3(V, st, p) {
    const P = pb('dem'), n = st.n; if (!V.setKey(`dem|${pbRev(['dem'])}|${p.view}|${fmtN(p.th, 2)}|${st.k}|${st.sel}|${isDark()}`)) return;
    const g = V.stat, S = st.S, al = mean(S.flat()) * p.th;
    if (p.view === 'mat') { bars3(V, g, S, { rows: P.f, cols: P.f, H: 2, hi: Math.max(...st.T.flat()), col: (i, j) => (S[i][j] > al ? COL.purple : COL.grey), rowCol: (i) => AC(i), colCol: (j) => AC(j), dim: (i, j) => st.sel !== null && i !== st.sel && j !== st.sel, pick: (i, j) => `c:${i}:${j}`, ls: 1.1 }); return; }
    const Q = demStats(S), QT = demStats(st.T), pl = Math.min(...QT.pro), ph = Math.max(...QT.pro), rl = Math.max(1e-9, ...QT.rel.map(Math.abs)), W = 2.6, X = (v) => -W + (2 * W * (v - pl)) / (ph - pl || 1), Y = (v) => (W * 0.85 * v) / rl;
    V.box(g, [0, 0, -0.02], [2 * W + 0.8, 2 * W * 0.85 + 0.8, 0.02], baseHex(), { opacity: 0.45 });
    V.box(g, [0, 0, 0.005], [2 * W + 0.8, 0.03, 0.01], hexN(COL.bad), { opacity: 0.7 });
    V.label(g, 'causes ↑', [-W - 0.2, 0.45, 0.05], COL.ok, { ui: true, size: 1.4 }); V.label(g, 'effects ↓', [-W - 0.2, -0.45, 0.05], COL.bad, { ui: true, size: 1.4 }); V.label(g, 'more central →', [W - 0.6, -W * 0.85 - 0.35, 0.05], inkC(), { ui: true, size: 1.3 });
    const pos = range(n).map((i) => [X(Q.pro[i]), Y(Q.rel[i]), 0.35 + 0.9 * (Q.pro[i] - pl) / (ph - pl || 1)]);
    const nodes = P.f.map((f, i) => ({ p: pos[i], c: hexN(Q.rel[i] > 0 ? COL.ok : COL.bad), lab: short(f, 22), sub: `D−R ${Q.rel[i] > 0 ? '+' : ''}${f2(Q.rel[i])}`, pick: 'f:' + i, r: 0.13, ring: st.sel === i ? hexN(COL.gold) : undefined }));
    const mx = Math.max(...S.flat()), edges = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j && S[i][j] > al) { const on = st.sel === null || st.sel === i || st.sel === j; edges.push([i, j, hexN(COL.purple), { w: 0.006 + (0.02 * S[i][j]) / mx, op: on ? 0.8 : 0.1, lift: 0.3 }]); }
    pos.forEach((q) => V.curve(g, [[q[0], q[1], 0], q], ink3Hex(), { opacity: 0.4 }));
    graph3(V, g, nodes, edges, { nr: 0.13, ls: 0.95 });
  },
  legend: () => swatches([[COL.ok, 'net cause (D − R > 0)'], [COL.bad, 'net effect'], [COL.purple, 'influence above the threshold']]),
  tiles(st) { const P = pb('dem'), Q = demStats(st.T), c = argMax(Q.rel), e = argMin(Q.rel); return [{ l: 'Strongest cause', v: esc(short(P.f[c], 24)), s: `D − R = +${f3(Q.rel[c])}` }, { l: 'Strongest effect', v: esc(short(P.f[e], 24)), s: `D − R = ${f3(Q.rel[e])}` }, { l: 'Most central', v: esc(short(P.f[argMax(Q.pro)], 24)), s: `D + R = ${f3(Math.max(...Q.pro))}` }, { l: 'Causes : effects', v: `${Q.rel.filter((v) => v > 0).length} : ${Q.rel.filter((v) => v <= 0).length}`, s: `${st.n} factors` }]; },
  charts(st) {
    const P = pb('dem'), Q = demStats(st.T), conv = []; let S = st.N.map((r) => r.slice()), Pk = st.N.map((r) => r.slice());
    for (let k = 1; k <= 25; k++) { conv.push([k, sum(S.flat()) / (sum(st.T.flat()) || 1)]); Pk = mmul(Pk, st.N); S = S.map((r, i) => r.map((v, j) => v + Pk[i][j])); }
    return { c1: { title: 'Share of the total influence captured by chains of up to k steps', series: [{ name: 'Σ (N + … + N^k) / Σ T', color: COL.purple, data: conv, marks: true, w: 2.4 }, { name: 'now', color: ink3(), data: [[st.k, 0], [st.k, 1]], dash: '4 4', w: 1 }], xlab: 'k', ylab: 'share' }, c2: { title: 'Relation D − R: causes (right) and effects (left)', svg: barsSVG(range(st.n).sort((a, b) => Q.rel[b] - Q.rel[a]).map((i) => ({ l: P.f[i], v: Q.rel[i], c: Q.rel[i] > 0 ? COL.ok : COL.bad }))) } };
  },
  notes(st) { const P = pb('dem'), Q = demStats(st.T), N1 = demStats(st.N), flip = range(st.n).filter((i) => Math.sign(Q.rel[i]) !== Math.sign(N1.rel[i]) && Math.abs(N1.rel[i]) > 1e-9); const c = argMax(Q.rel); return `<p><b>${esc(P.f[c])}</b> is the strongest net cause: improving it should propagate through the system. ${flip.length ? `Counting indirect chains changes the role of ${flip.map((i) => esc(P.f[i])).join(', ')} compared with the direct ratings alone, which is the point of the total relation matrix.` : 'The direct ratings alone already give the same causes and effects; the indirect chains change the strengths, not the roles.'} DEMATEL rests on expert ratings and a threshold chosen by the analyst; vary the threshold to see which links are robust.</p>`; },
  theory(st) {
    const n = st.n, Q = demStats(st.T), chk = mmul(st.T, range(n).map((i) => range(n).map((j) => (i === j ? 1 : 0) - st.N[i][j]))), err = Math.max(...chk.flat().map((v, q) => Math.abs(v - st.N.flat()[q]))), bal = Math.abs(sum(Q.D) - sum(Q.R)), rho = (() => { let v = range(n).map(() => 1); let l = 0; for (let k = 0; k < 200; k++) { const w = mvec(st.N, v), m = Math.max(...w.map(Math.abs)); if (m < 1e-15) return 0; l = m; v = w.map((x) => x / m); } return l; })();
    const c = argMax(Q.rel);
    return {
      def: 'N = M / s with s = max(max<sub>i</sub> Σ<sub>j</sub> m<sub>ij</sub>, max<sub>j</sub> Σ<sub>i</sub> m<sub>ij</sub>). T = N + N² + … = N (I − N)⁻¹, which converges because the spectral radius of N is below 1. D<sub>i</sub> = Σ<sub>j</sub> t<sub>ij</sub> (influence given), R<sub>i</sub> = Σ<sub>j</sub> t<sub>ji</sub> (received). Prominence D + R, relation D − R.',
      axTitle: 'Checks',
      ax: [['Series converges', 'spectral radius of N < 1', f4(rho), rho < 1], ['T solves T (I − N) = N', 'largest error', fmtN(err, 3), err < 1e-9], ['Influence balances', 'Σ D = Σ R (what is given is received)', fmtN(bal, 3), bal < 1e-9]],
      der: [{ h: `${esc(pb('dem').f[c])}`, li: [`D = ${f3(Q.D[c])}, R = ${f3(Q.R[c])}.`, `D + R = ${f3(Q.pro[c])}; D − R = <b>+${f3(Q.rel[c])}</b>: a net cause.`] }],
      ex: [['Barriers, risks or success factors that feed each other', 'Treating D − R as a probability or a weight'], ['Choosing where to intervene in a system', 'Rating a factor’s influence on itself (the diagonal is zero)']],
    };
  },
  csv(st) { const P = pb('dem'), Q = demStats(st.T); return ['factor,D,R,D_plus_R,D_minus_R,' + P.f.map((f) => `"T_${f}"`).join(','), ...P.f.map((f, i) => `"${f}",${Q.D[i]},${Q.R[i]},${Q.pro[i]},${Q.rel[i]},${st.T[i].join(',')}`)].join('\n'); },
});

/* ---------- DEA ---------- */
function deaRun(P, model) {
  const ins = P.crit.map((c, j) => j).filter((j) => P.crit[j].dir < 0), outs = P.crit.map((c, j) => j).filter((j) => P.crit[j].dir > 0), K = P.alts.length;
  if (!ins.length || !outs.length) return { bad: true, ins, outs };
  const solve = (o, vrs) => {
    const A = [], b = [], s = [];
    ins.forEach((j) => { A.push([-P.X[o][j], ...range(K).map((k) => P.X[k][j])]); b.push(0); s.push('<='); });
    outs.forEach((j) => { A.push([0, ...range(K).map((k) => P.X[k][j])]); b.push(P.X[o][j]); s.push('>='); });
    if (vrs) { A.push([0, ...range(K).map(() => 1)]); b.push(1); s.push('='); }
    const R = lp({ c: [1, ...range(K).map(() => 0)], A, b, s });
    return R.ok ? { th: R.x[0], lam: R.x.slice(1) } : { th: NaN, lam: new Array(K).fill(0) };
  };
  const C = range(K).map((o) => solve(o, false)), B = range(K).map((o) => solve(o, true)), U = model === 'bcc' ? B : C;
  const th = U.map((r) => Math.min(1, r.th)), peers = U.map((r, o) => r.lam.map((l, k) => [k, l]).filter(([k, l]) => l > 1e-7 && k !== o));
  return { ins, outs, C, B, th, peers, scale: C.map((r, o) => (B[o].th > 1e-12 ? r.th / B[o].th : NaN)), s: th, r: MC.rank(th), hi: true, sel: null };
}
scene({
  id: 'dea', fam: 'sys', name: 'Data envelopment analysis', title: 'Data envelopment analysis: who is efficient, and who should learn from whom?',
  kind: 'm', ed: ['dir'], wts: false,
  blurb: 'Charnes, Cooper and Rhodes (1978) measured the relative <b>efficiency</b> of decision-making units (branches, schools, hospitals) that turn several inputs into several outputs, without asking for weights or prices. For each unit a linear program asks: could a mix of other units produce at least its outputs with only a fraction θ of its inputs? θ = 1 means the unit is on the <b>efficient frontier</b>; θ &lt; 1 says by how much its inputs could shrink, and the units in the mix are its <b>peers</b> to learn from. The CCR model assumes constant returns to scale; Banker, Charnes and Cooper’s BCC model (1984) allows variable returns, and the ratio of the two is <b>scale efficiency</b>.',
  params: [{ k: 'model', l: 'Returns to scale', t: 'sel', o: [['ccr', 'Constant (CCR)'], ['bcc', 'Variable (BCC)']], def: 'ccr' }, { k: 'a', l: 'Axis x', t: 'sel', get o() { return critOpts(); }, def: '0' }, { k: 'b', l: 'Axis y', t: 'sel', get o() { return critOpts(); }, def: '2' }],
  howto: 'Each unit stands at its values of two chosen criteria, at a height equal to its efficiency θ: the efficient units reach the gold plane at θ = 1. The lines run from each inefficient unit to its peers, the efficient units whose mix outperforms it. Inputs are the criteria marked “less is better”, outputs the others; change them in Fig. 2.',
  hint: 'Height: efficiency θ · gold plane: the frontier · lines: peers',
  init(p) { return deaRun(pb('m'), p.model); },
  pick: (st, p, id) => selPick(st, id),
  hover3(st, p, id) { const P = pb('m'), m = /^a:(\d+)/.exec(id || ''); if (!m || st.bad) return ''; const i = +m[1]; return `<b>${esc(P.alts[i])}</b>: θ = ${f3(st.th[i])}${st.peers[i].length ? ` · peers ${st.peers[i].map(([k, l]) => `${esc(P.alts[k])} (${f2(l)})`).join(', ')}` : ' · efficient'}`; },
  statement: (p, st) => { if (!st || st.bad) return 'needs at least one input (less is better) and one output (more is better)'; const P = pb('m'), e = range(P.alts.length).filter((i) => st.th[i] > 1 - 1e-6); return `${p.model.toUpperCase()}: ${e.length} efficient of ${P.alts.length} (${e.map((i) => esc(P.alts[i])).join(', ')})`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'Efficiency and peers', html: 'Scores, peers and targets' },
    html: { render(st, p) {
      const P = pb('m'); if (st.bad) return '<p class="bad-t">DEA needs at least one input (a criterion marked “less is better”) and one output (“more is better”). Open the “Bank branches (DEA)” example in Fig. 2.</p>';
      const o = MC.order(st.th), u = (j) => esc(P.crit[j].u || '');
      const rows = o.map((i) => ({ cls: 'click' + (st.sel === i ? ' on' : ''), a: `data-alt="${i}"`, c: [an(P, i), `<b class="v ${st.th[i] > 1 - 1e-6 ? 'ok-t' : ''}">${f3(st.th[i])}</b>`, `<span class="v">${f3(Math.min(1, st.C[i].th))}</span>`, `<span class="v">${f3(Math.min(1, st.B[i].th))}</span>`, `<span class="v">${Number.isFinite(st.scale[i]) ? f3(Math.min(1, st.scale[i])) : '–'}</span>`, st.peers[i].length ? st.peers[i].map(([k, l]) => `${esc(short(P.alts[k], 10))} ${f2(l)}`).join(', ') : '<span class="note2">efficient</span>'] }));
      const i = st.sel !== null ? st.sel : o[o.length - 1];
      const tg = st.ins.map((j) => `${esc(P.crit[j].n)}: ${fmtN(P.X[i][j], 4)} → <b>${fmtN(st.th[i] * P.X[i][j], 4)}</b> ${u(j)}`).join('; ');
      return `${tab(['Unit', `θ (${p.model.toUpperCase()})`, 'CCR', 'BCC', 'Scale', 'Peers (λ)'], rows)}<p class="note2">Inputs: ${st.ins.map((j) => esc(P.crit[j].n)).join(', ')}. Outputs: ${st.outs.map((j) => esc(P.crit[j].n)).join(', ')}. Input-oriented envelopment model; slacks are not shown.</p><h4 class="sec">Targets for ${esc(P.alts[i])}</h4><p>${st.th[i] > 1 - 1e-6 ? 'Efficient: no radial reduction of the inputs is possible.' : `To be efficient with its present outputs: ${tg}.`}</p>`;
    }, click: (st, p, el) => selClick(st, el) } }),
  cam: () => ({ th: -1.05, ph: 0.46, r: 13.4, tz: 1.0, tx: 0.45, ty: 0.15 }),
  ax3: null,
  d3(V, st, p) {
    const P = pb('m'), n = P.crit.length; if (!V.setKey(mKey('dea', st, p))) return;
    const g = V.stat; if (st.bad) { V.card(g, ['Needs an input and an output', 'mark costs “less is better”'], [0, 0, 0.5], { size: 1.5, color: COL.bad }); return; }
    const a = cj(p, 'a', n), b = cj(p, 'b', n, 1), L = 2.2, H = 2.4, nx = (j, v) => { const c = P.X.map((r) => r[j]), lo = Math.min(...c), hi = Math.max(...c); return -L + (2 * L * (v - lo)) / (hi - lo || 1); };
    const pos = P.alts.map((_, i) => [nx(a, P.X[i][a]), nx(b, P.X[i][b]), H * st.th[i]]);
    V.box(g, [0, 0, -0.02], [2 * L + 0.8, 2 * L + 0.8, 0.02], baseHex(), { opacity: 0.45 });
    V.box(g, [0, 0, H], [2 * L + 0.8, 2 * L + 0.8, 0.01], hexN(COL.gold), { opacity: 0.16 });
    V.label(g, 'θ = 1: efficient', [L + 0.5, L + 0.4, H + 0.1], COL.gold, { ui: true, size: 1.3 });
    V.label(g, `${short(P.crit[a].n, 20)} →`, [0, -L - 0.75, 0], KC(a), { ui: true, size: 1.4 }); V.label(g, `${short(P.crit[b].n, 20)} →`, [-L - 0.9, 0, 0], KC(b), { ui: true, size: 1.4 });
    P.alts.forEach((nm, i) => {
      const q = pos[i], ef = st.th[i] > 1 - 1e-6, dim = st.sel !== null && st.sel !== i && !st.peers[st.sel].some(([k]) => k === i);
      V.curve(g, [[q[0], q[1], 0], q], hexN(AC(i)), { opacity: dim ? 0.15 : 0.5 });
      V.node(g, q, ef ? 0.14 : 0.1, hexN(AC(i)), { pick: 'a:' + i, glow: ef, glowR: 2.4, ring: st.sel === i ? hexN(COL.orange) : undefined, opacity: dim ? 0.3 : 1 });
      if (!dim) V.label(g, `${short(nm, 10)} ${f2(st.th[i])}`, vadd(q, [0, 0, 0.28]), AC(i), { ui: true, size: 1.1 });
      if (!ef && (st.sel === null || st.sel === i)) st.peers[i].forEach(([k, l]) => V.arc(g, q, pos[k], hexN(AC(k)), { lift: 0.25, r: 0.006 + 0.02 * Math.min(1, l), opacity: 0.7, trim: 0.12 }));
    });
  },
  legend: () => `${altLegend(pb('m'))}${swatches([[COL.gold, 'the efficient frontier (θ = 1)']])}`,
  tiles(st, p) { const P = pb('m'); if (st.bad) return [{ l: 'DEA', v: '–', s: 'needs inputs and outputs' }]; const e = st.th.filter((t) => t > 1 - 1e-6).length, w = argMin(st.th), cnt = new Array(P.alts.length).fill(0); st.peers.forEach((ps) => ps.forEach(([k]) => cnt[k]++)); const ref = argMax(cnt); return [{ l: 'Efficient units', v: `${e} of ${P.alts.length}`, s: p.model === 'bcc' ? 'variable returns to scale' : 'constant returns to scale' }, { l: 'Least efficient', v: esc(P.alts[w]), s: `θ = ${f3(st.th[w])}` }, { l: 'Mean efficiency', v: f3(mean(st.th)), s: '' }, { l: 'Most cited peer', v: cnt[ref] ? esc(P.alts[ref]) : '–', s: cnt[ref] ? `benchmark for ${cnt[ref]} unit${cnt[ref] > 1 ? 's' : ''}` : '' }]; },
  charts(st) { const P = pb('m'); if (st.bad) return {}; const o = MC.order(st.th); return { c1: { title: 'Efficiency under constant and variable returns to scale', series: [{ name: 'CCR', color: COL.blue, data: o.map((i, k) => [k + 1, Math.min(1, st.C[i].th)]), marks: true, w: 2.4 }, { name: 'BCC', color: COL.orange, data: o.map((i, k) => [k + 1, Math.min(1, st.B[i].th)]), marks: true, w: 2.4 }], xlab: 'units, most efficient first', ylab: 'θ' }, c2: { title: 'Efficiency score θ', svg: barsSVG(o.map((i) => ({ l: P.alts[i], v: st.th[i], c: st.th[i] > 1 - 1e-6 ? COL.ok : AC(i), t: f3(st.th[i]) })), { max: 1 }) } }; },
  notes(st, p) { const P = pb('m'); if (st.bad) return ''; const w = argMin(st.th), e = st.th.filter((t) => t > 1 - 1e-6).length; return `<p>${e} of ${P.alts.length} units are efficient. <b>${esc(P.alts[w])}</b> is the least efficient: a combination of ${st.peers[w].map(([k]) => esc(P.alts[k])).join(' and ')} produces at least its outputs with ${pct(st.th[w], 0)} of its inputs. Efficiency is relative to the units in the data: adding a strong unit lowers everyone else, and with few units and many inputs and outputs almost everyone looks efficient (a rule of thumb asks for at least three times as many units as inputs plus outputs). ${p.model === 'bcc' ? 'BCC compares each unit only with units of similar size, so more units are efficient than under CCR.' : ''}</p>`; },
  theory(st, p) {
    const P = pb('m'); if (st.bad) return { def: 'DEA needs inputs and outputs.', ax: [] };
    const K = P.alts.length, inR = st.th.every((t) => t >= -1e-9 && t <= 1 + 1e-9), ord = range(K).every((i) => st.B[i].th >= st.C[i].th - 1e-7), one = st.th.some((t) => t > 1 - 1e-6), i = argMin(st.th), lam = (model) => (model === 'bcc' ? st.B : st.C)[i].lam;
    return {
      def: 'Input-oriented CCR for unit o: min θ subject to Σ<sub>k</sub> λ<sub>k</sub> x<sub>ik</sub> ≤ θ x<sub>io</sub> for every input i, Σ<sub>k</sub> λ<sub>k</sub> y<sub>rk</sub> ≥ y<sub>ro</sub> for every output r, λ ≥ 0. BCC adds Σ λ<sub>k</sub> = 1. By duality θ equals the best ratio Σ u<sub>r</sub> y<sub>ro</sub> / Σ v<sub>i</sub> x<sub>io</sub> the unit can achieve with weights that keep every unit’s ratio ≤ 1.',
      axTitle: 'Checks',
      ax: [['Scores in [0, 1]', '0 < θ ≤ 1', inR ? 'yes' : 'no', inR], ['BCC ≥ CCR', 'variable returns are never stricter', ord ? 'yes' : 'no', ord], ['A frontier exists', 'at least one unit has θ = 1', one ? 'yes' : 'no', one]],
      der: [{ h: `${esc(P.alts[i])}`, li: [`θ = ${f4(st.th[i])} with λ: ${lam(p.model).map((l, k) => (l > 1e-7 ? `${esc(P.alts[k])} ${f3(l)}` : null)).filter(Boolean).join(', ')}.`, ...st.outs.map((j) => `${esc(P.crit[j].n)}: Σ λ y = ${fmtN(sum(lam(p.model).map((l, k) => l * P.X[k][j])), 4)} ≥ ${fmtN(P.X[i][j], 4)}`), ...st.ins.map((j) => `${esc(P.crit[j].n)}: Σ λ x = ${fmtN(sum(lam(p.model).map((l, k) => l * P.X[k][j])), 4)} ≤ θ × ${fmtN(P.X[i][j], 4)} = ${fmtN(st.th[i] * P.X[i][j], 4)}`)] }],
      ex: [['Benchmarking branches, hospitals, schools or power plants', 'Mixing units of very different kinds in one analysis'], ['Finding peers and input targets for an inefficient unit', 'Ranking the efficient units against each other: they all score 1']],
    };
  },
  csv(st) { const P = pb('m'); if (st.bad) return ''; return ['unit,theta,ccr,bcc,scale,peers', ...P.alts.map((a, i) => `"${a}",${st.th[i]},${st.C[i].th},${st.B[i].th},${st.scale[i]},"${st.peers[i].map(([k, l]) => `${P.alts[k]}:${l.toFixed(4)}`).join(' ')}"`)].join('\n'); },
});

/* ---------- portfolio within a budget ---------- */
function portRun(P, p) {
  const n = P.alts.length, cjx = cj(p, 'cost', P.crit.length), cost = P.X.map((r) => Math.max(0, r[cjx])), tot = sum(cost);
  const w = MC.W(P).map((v, j) => (j === cjx ? 0 : v)), R = MC.norm(P, 'max'), val = p.val === 'score' ? R.map((r) => sum(r.map((v, j) => v * w[j])) / (sum(w) || 1)) : P.X.map((r) => r[cj(p, 'val', P.crit.length)]);
  const B = (p.bud / 100) * tot;
  const best = (Bud) => {
    if (n <= 18) { let bv = -Infinity, bm = 0; for (let m = 0; m < 1 << n; m++) { let c = 0, v = 0; for (let i = 0; i < n; i++) if (m & (1 << i)) { c += cost[i]; v += val[i]; } if (c <= Bud + 1e-9 && v > bv + 1e-12) { bv = v; bm = m; } } return { z: range(n).map((i) => !!(bm & (1 << i))), v: bv }; }
    /* larger problems: dynamic programming on costs rounded to 1/200 of the total */
    const S = 200 / (tot || 1), ci = cost.map((c) => Math.ceil(c * S)), Cap = Math.floor(Bud * S), dp = new Array(Cap + 1).fill(0), keep = range(n).map(() => new Uint8Array(Cap + 1));
    for (let i = 0; i < n; i++) for (let c = Cap; c >= ci[i]; c--) if (dp[c - ci[i]] + val[i] > dp[c]) { dp[c] = dp[c - ci[i]] + val[i]; keep[i][c] = 1; }
    let c = Cap; const z = new Array(n).fill(false); for (let i = n - 1; i >= 0; i--) if (keep[i][c]) { z[i] = true; c -= ci[i]; } return { z, v: dp[Cap] };
  };
  const opt = best(B), sel = opt.z;
  const ratio = val.map((v, i) => (cost[i] > 0 ? v / cost[i] : Infinity)), go = range(n).sort((a, b) => ratio[b] - ratio[a]); let gc = 0, gv = 0; const gsel = new Array(n).fill(false);
  go.forEach((i) => { if (gc + cost[i] <= B + 1e-9) { gsel[i] = true; gc += cost[i]; gv += val[i]; } });
  const front = range(21).map((q) => { const b = (q / 20) * tot, r = best(b); return [b, r.v < 0 ? 0 : r.v]; });
  const cloud = []; if (n <= 12) for (let m = 0; m < 1 << n; m++) { let c = 0, v = 0; for (let i = 0; i < n; i++) if (m & (1 << i)) { c += cost[i]; v += val[i]; } cloud.push([c, v]); }
  return { cost, val, tot, B, sel, used: sum(cost.filter((_, i) => sel[i])), V: opt.v, gsel, gv, gc, ratio, front, cloud, cjx, s: val, r: MC.rank(val), hi: true };
}
scene({
  id: 'portfolio', fam: 'sys', name: 'Portfolio selection', title: 'Choosing a portfolio of projects within a budget',
  kind: 'm', ed: ['dir', 'w'],
  blurb: 'Often the decision is not one alternative but a <b>set</b>: which projects to fund, which sites to open, which features to build. If each project has a cost and a value and the values add up, the best set within a budget is a <b>0–1 knapsack problem</b> (Dantzig, 1957). Ranking the projects by value for money and funding down the list is intuitive but can waste budget; the exact optimum is found here by enumeration or dynamic programming. <b>Multi-criteria portfolio decision analysis</b> (Phillips and Bana e Costa, 2007; Salo, Keisler and Morton, 2011) uses an additive multi-criteria value as the value of each project.',
  params: [{ k: 'bud', l: 'Budget (% of the cost of all projects)', t: 'num', min: 0, max: 100, step: 1, def: 40, live: true }, { k: 'cost', l: 'Cost criterion', t: 'sel', get o() { return critOpts(); }, def: '0' }, { k: 'val', l: 'Value of a project', t: 'sel', get o() { return [['score', 'Weighted score of the other criteria'], ...critOpts()]; }, def: 'score' }],
  howto: 'Each project is a column: its height is its value, its depth its cost. Green columns are in the optimal portfolio; outlined grey ones are left out. The label is the value per unit of cost. Slide the budget and watch projects enter and leave the optimal set: it is not simply the best value-for-money projects added one by one.',
  hint: 'Height: value · depth: cost · green: funded',
  init(p) { return portRun(pb('m'), p); },
  update(st, p) { Object.assign(st, portRun(pb('m'), p)); },
  pick() { return false; },
  hover3(st, p, id) { const P = pb('m'), m = /^a:(\d+)/.exec(id || ''); if (!m) return ''; const i = +m[1]; return `<b>${esc(P.alts[i])}</b>: cost ${fmtN(st.cost[i], 4)} · value ${fmtN(st.val[i], 4)} · ratio ${fmtN(st.ratio[i], 3)} · ${st.sel[i] ? 'funded' : 'not funded'}${st.gsel[i] !== st.sel[i] ? ` (value-for-money ranking would ${st.gsel[i] ? 'fund' : 'not fund'} it)` : ''}`; },
  statement: (p, st) => { if (!st) return ''; const P = pb('m'); return `budget ${fmtN(st.B, 4)} ${esc(P.crit[st.cjx].u || '')}: fund ${st.sel.filter(Boolean).length} projects, value ${fmtN(st.V, 4)}, cost ${fmtN(st.used, 4)}${st.V > st.gv + 1e-9 ? ` · value for money alone reaches only ${fmtN(st.gv, 4)}` : ''}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'The projects (green: funded)', html: 'The optimal portfolio against value for money' },
    html: { render(st) {
      const P = pb('m'), o = range(P.alts.length).sort((a, b) => st.ratio[b] - st.ratio[a]), u = esc(P.crit[st.cjx].u || '');
      const rows = o.map((i) => ({ cls: st.sel[i] ? 'on' : '', c: [an(P, i), `<span class="v">${fmtN(st.cost[i], 4)}</span>`, `<span class="v">${fmtN(st.val[i], 4)}</span>`, `<span class="v">${fmtN(st.ratio[i], 3)}</span>`, st.sel[i] ? '<span class="tag ok">funded</span>' : '', st.gsel[i] ? '✓' : ''] }));
      return `${tab(['Project (best value for money first)', `Cost (${u})`, 'Value', 'Value / cost', 'Optimal', 'Value for money'], rows)}<p>Optimal: value <b>${fmtN(st.V, 4)}</b> for ${fmtN(st.used, 4)} of ${fmtN(st.B, 4)} ${u}. Funding down the value-for-money list: value ${fmtN(st.gv, 4)} for ${fmtN(st.gc, 4)} ${u}${st.V > st.gv + 1e-9 ? ` (<b class="bad-t">${pct(1 - st.gv / (st.V || 1), 1)} less</b>)` : ' (the same here)'}.</p>`;
    } } }),
  cam: () => { const n = pb('m').alts.length; return { th: -1.3, ph: 0.5, r: 5.5 + n * 0.75, tz: 0.6 }; },
  ax3: null,
  d3(V, st, p) {
    const P = pb('m'), n = P.alts.length; if (!V.setKey(mKey('port', st, p))) return;
    const g = V.stat, sx = 0.95, x0 = (-(n - 1) * sx) / 2, vm = Math.max(1e-9, ...st.val.map(Math.abs)), cm = Math.max(1e-9, ...st.cost), H = 2.4;
    V.box(g, [0, 0, -0.03], [n * sx + 0.4, 2.2, 0.04], baseHex(), { opacity: 0.5 });
    P.alts.forEach((a, i) => {
      const x = x0 + i * sx, h = Math.max(0.03, (H * Math.max(0, st.val[i])) / vm), d = 0.15 + (1.6 * st.cost[i]) / cm, on = st.sel[i];
      V.box(g, [x, 0, h / 2], [0.6, d, h], on ? COL.ok : COL.grey, { pick: 'a:' + i, opacity: on ? 0.92 : 0.28, edges: on ? undefined : ink3Hex(), edgeOp: 0.6 });
      V.label(g, fmtN(st.ratio[i], 2), [x, 0, h + 0.25], on ? COL.ok : ink3(), { ui: true, size: 1.25 });
      V.card(g, [short(a, 14)], [x, -1.25, 0.05], { size: 0.95, color: AC(i), border: st.gsel[i] !== on ? COL.orange : AC(i), center: [0.5, 1], pick: 'a:' + i });
    });
    V.card(g, [`budget used ${pct(st.used / (st.B || 1), 0)}`, `value ${fmtN(st.V, 3)}`], [x0 + (n - 1) * sx + 1.1, 0.9, 1.2], { size: 1.1, color: COL.ok, border: COL.ok });
  },
  legend: () => swatches([[COL.ok, 'funded in the optimal portfolio'], [COL.grey, 'not funded'], [COL.orange, 'card border: value for money would decide otherwise']]),
  tiles(st) { return [{ l: 'Projects funded', v: `${st.sel.filter(Boolean).length} of ${st.sel.length}`, s: `cost ${fmtN(st.used, 4)}` }, { l: 'Portfolio value', v: fmtN(st.V, 4), s: `budget ${fmtN(st.B, 4)}` }, { l: 'Value-for-money list', v: fmtN(st.gv, 4), s: st.V > st.gv + 1e-9 ? `${pct(1 - st.gv / (st.V || 1), 1)} below the optimum` : 'as good as the optimum here' }, { l: 'Budget left unused', v: fmtN(st.B - st.used, 4), s: pct((st.B - st.used) / (st.B || 1), 0) }]; },
  charts(st) {
    const cl = st.cloud.length ? [{ name: 'every possible portfolio', color: COL.grey, dots: true, r: 1.6, data: st.cloud.filter(([c]) => c <= st.tot + 1e-9) }] : [];
    return { c1: { title: 'Best value for each budget (the efficient frontier) and the budget now', series: [...cl, { name: 'optimal value', color: COL.ok, data: st.front.flatMap(([b, v], q) => (q ? [[b, st.front[q - 1][1]], [b, v]] : [[b, v]])), w: 2.6 }, { name: 'budget now', color: COL.bad, data: [[st.B, 0], [st.B, Math.max(...st.front.map((f) => f[1]))]], dash: '4 4', w: 1.4 }], xlab: 'budget', ylab: 'portfolio value' } };
  },
  notes(st) { const P = pb('m'), d = range(st.sel.length).filter((i) => st.sel[i] !== st.gsel[i]); return `<p>${d.length ? `The optimum differs from funding down the value-for-money list in ${d.length} project${d.length > 1 ? 's' : ''} (${d.map((i) => esc(P.alts[i])).join(', ')}): a large project with a good ratio can block the budget, or a smaller one can fill the gap left at the end.` : 'Here funding down the value-for-money list happens to give the optimal portfolio.'} The additive value assumes the projects are independent; synergies, mutually exclusive options or minimum quotas per area need extra constraints, which portfolio decision analysis adds to the same knapsack model.</p>`; },
  theory(st) {
    const P = pb('m'), feas = st.used <= st.B + 1e-9, ge = st.V >= st.gv - 1e-9, mono = st.front.every((f, q) => q === 0 || f[1] >= st.front[q - 1][1] - 1e-9);
    return {
      def: 'max Σ<sub>i</sub> v<sub>i</sub> z<sub>i</sub> subject to Σ<sub>i</sub> c<sub>i</sub> z<sub>i</sub> ≤ B, z<sub>i</sub> ∈ {0, 1}. With up to 18 projects every subset is checked (2<sup>n</sup>); beyond that a dynamic program over rounded costs is used. The value of a project is its weighted score on the criteria other than cost (x / max scaling, so that values add up).',
      axTitle: 'Checks',
      ax: [['Within budget', 'Σ c z ≤ B', `${fmtN(st.used, 4)} ≤ ${fmtN(st.B, 4)}`, feas], ['Optimum ≥ greedy', 'no heuristic beats the exact optimum', `${fmtN(st.V, 4)} ≥ ${fmtN(st.gv, 4)}`, ge], ['Frontier rises', 'more budget never lowers the best value', mono ? 'yes' : 'no', mono]],
      der: [{ h: 'Optimal portfolio', li: [P.alts.map((a, i) => (st.sel[i] ? `${esc(a)} (${fmtN(st.cost[i], 3)}, ${fmtN(st.val[i], 3)})` : null)).filter(Boolean).join(' + ') || 'nothing fits', `Cost ${fmtN(st.used, 4)}; value <b>${fmtN(st.V, 4)}</b>.`] }],
      ex: [['R&D, capital budgeting and maintenance programmes', 'Ranking projects one by one and funding down the list'], ['Showing a board how the best portfolio changes with the budget', 'Adding values of projects that depend on each other']],
    };
  },
  csv(st) { const P = pb('m'); return ['project,cost,value,ratio,optimal,greedy', ...P.alts.map((a, i) => `"${a}",${st.cost[i]},${st.val[i]},${st.ratio[i]},${st.sel[i] ? 1 : 0},${st.gsel[i] ? 1 : 0}`)].join('\n'); },
});

addCases(
  { id: 'dem-barriers', sid: 'dematel', pb: { dem: 'barriers' }, p: { view: 'map', th: 1.2 }, play: true, title: 'Barriers to adopting a technology', note: 'Which barriers drive the others? Watch the indirect chains of influence add up, then read the causes above the red line.' },
  { id: 'dem-delays', sid: 'dematel', pb: { dem: 'delays' }, p: { view: 'mat', th: 1 }, play: true, xp: true, title: 'Causes of project delays', note: 'The total relation matrix grows as longer chains are added. Switch to the map: which cause would you tackle first?' },
  { id: 'dea-bank', sid: 'dea', pb: { m: 'bank' }, p: { model: 'ccr', a: '1', b: '2' }, title: 'Benchmarking bank branches', note: 'Ten branches, two inputs (staff and operating cost) and two outputs (transactions and loans). Click a branch to see its peers and its input targets.' },
  { id: 'dea-bcc', sid: 'dea', pb: { m: 'bank' }, p: { model: 'bcc', a: '0', b: '3' }, xp: true, title: 'Constant or variable returns to scale?', note: 'Switch between CCR and BCC: under variable returns small and large branches are compared only with branches of similar size, and more of them become efficient.' },
  { id: 'port-rnd', sid: 'portfolio', pb: { m: 'rnd' }, p: { bud: 40, cost: '0', val: 'score' }, title: 'An R&D portfolio', note: 'Ten projects, a budget of 40% of their total cost. The green projects are the optimal portfolio; compare it with simply funding the best value for money first.' },
  { id: 'port-npv', sid: 'portfolio', pb: { m: 'rnd' }, p: { bud: 30, cost: '0', val: '1' }, xp: true, title: 'Maximising net present value', note: 'The value is now the NPV alone. Slide the budget: at which budgets does the value-for-money list fall short of the optimum?' },
);
