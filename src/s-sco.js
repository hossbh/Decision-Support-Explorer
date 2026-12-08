/* =====================================================================
   Family: scoring and distance methods. Weighted sum, weighted product
   and WASPAS; TOPSIS; VIKOR; seven more scoring methods; and all sixteen
   ranking methods side by side with a consensus
   ===================================================================== */
const SCO_O = [['wsm', 'Weighted sum (SAW)'], ['wpm', 'Weighted product (WPM)'], ['waspas', 'WASPAS: a blend of both']];
function wsmRun(P, p) { const a = MC.wsm(P, p.nk || 'max'), b = MC.wpm(P), c = MC.waspas(P, p.lam); const pick = { wsm: a, wpm: b, waspas: c }[p.how]; return { A: a, B: b, Cw: c, s: pick.s, r: pick.r, hi: true, w: a.w, sel: null }; }
scene({
  id: 'wsm', fam: 'sco', name: 'Weighted sum and product', title: 'Weighted sum, weighted product and WASPAS',
  kind: 'm', ed: ['dir', 'w'],
  blurb: 'The <b>weighted sum</b> (simple additive weighting, SAW; Churchman and Ackoff, 1954) is the method everyone invents: normalise each column, multiply by the weights, add. It is fully compensatory and depends on the normalisation. The <b>weighted product</b> (Bridgman, 1922; Miller and Starr, 1969) multiplies the ratios raised to the weights instead, so it needs no normalisation at all and punishes a very poor score harder. <b>WASPAS</b> (Zavadskas et al., 2012) blends the two with a parameter λ.',
  params: [{ k: 'how', l: 'Method', t: 'sel', o: SCO_O, def: 'wsm' }, { k: 'lam', l: 'WASPAS λ (1 = sum, 0 = product)', t: 'num', min: 0, max: 1, step: 0.05, def: 0.5, live: true, vis: (p) => p.how === 'waspas' }, { k: 'nk', l: 'Normalisation (weighted sum)', t: 'sel', o: NORM_O.filter((o) => o[0] !== 'raw'), def: 'max', vis: (p) => p.how === 'wsm' }],
  howto: 'For the weighted sum each column of bars is one alternative, built up from the weighted, normalised score on each criterion. For the product and WASPAS the rows compare the three scores (each scaled to its best). Change a weight with the sliders, or make one value very poor in Fig. 2, and see how much more the product punishes it.',
  hint: 'Weighted sum: stacked contributions · others: the three scores side by side',
  init(p) { return wsmRun(pb('m'), p); },
  update(st, p) { Object.assign(st, wsmRun(pb('m'), p), { sel: st.sel }); },
  pick: (st, p, id) => selPick(st, id),
  hover3(st, p, id) { const P = pb('m'); let m = /^p:(\d+):(\d+)/.exec(id || ''); if (m) { const i = +m[1], j = +m[2]; return `<b>${esc(P.alts[i])}</b> · ${esc(P.crit[j].n)}: ${valU(P, i, j)} → ${f3(st.A.R[i][j])} × ${f3(st.w[j])} = ${f4(st.A.C[i][j])}`; } m = /^c:(\d+):(\d+)/.exec(id || ''); if (m) { const i = +m[1], k = +m[2]; return `<b>${esc(P.alts[k])}</b>: ${SCO_O[i][1]} ${f4([st.A.s, st.B.s, st.Cw.s][i][k])}`; } m = /^a:(\d+)/.exec(id || ''); return m ? `<b>${esc(P.alts[+m[1]])}</b>: WSM ${f4(st.A.s[+m[1]])} · WPM ${f4(st.B.s[+m[1]])}` : ''; },
  statement: (p, st) => { if (!st) return ''; const P = pb('m'), o = MC.order(st.s); return `${SCO_O.find((x) => x[0] === p.how)[1]}: ${o.map((i) => esc(P.alts[i])).join(' ≻ ')}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'Scores, built up criterion by criterion', html: 'The ranking and the three scores' },
    html: { render(st, p) { const P = pb('m'), rW = MC.rank(st.A.s), rP = MC.rank(st.B.s); return `${rankTab(P, st, { sh: SCO_O.find((x) => x[0] === p.how)[1], fmt: f4, extraH: ['WSM (rank)', 'WPM (rank)'], extra: (i) => [`${f4(st.A.s[i])} (${rW[i]})`, `${f4(st.B.s[i])} (${rP[i]})`], click: true })}<p class="note2">WSM: Σ w<sub>j</sub> r<sub>ij</sub> with ${esc(NORM_O.find((o) => o[0] === (p.nk || 'max'))[1])}. WPM: Π r<sub>ij</sub><sup>w<sub>j</sub></sup> with linear normalisation (any ratio normalisation gives the same ranking). WASPAS: λ WSM + (1 − λ) WPM.</p>`; }, click: (st, p, el) => selClick(st, el) } }),
  cam: (p) => { const P = pb('m'); return p.how === 'wsm' ? { th: -1.25, ph: 0.42, r: 6 + 0.9 * P.alts.length, tz: 1 } : camBars(3, P.alts.length); },
  ax3: null,
  d3(V, st, p) {
    const P = pb('m'); if (!V.setKey(mKey('wsm', st, p))) return;
    if (p.how === 'wsm') { stacks3(V, V.stat, P.alts.map((a, i) => P.crit.map((c, j) => ({ v: st.A.C[i][j], c: KC(j), pick: `p:${i}:${j}` }))), { names: P.alts, nameCol: (i) => AC(i), lab: (i) => f3(st.A.s[i]), dim: dimSel(st), pick: (i) => 'a:' + i, H: 2.8, sx: 1.15 }); return; }
    const M = [st.A.s, st.B.s, st.Cw.s].map((s) => { const mx = Math.max(...s) || 1; return s.map((v) => v / mx); });
    bars3(V, V.stat, M, { rows: SCO_O.map((x) => x[1].split(' (')[0].split(':')[0]), cols: P.alts, col: (i, j) => AC(j), colCol: (j) => AC(j), dim: (i) => SCO_O[i][0] !== p.how, pick: (i, j) => `c:${i}:${j}`, H: 2.2, hi: 1, val: (i, j) => (SCO_O[i][0] === p.how ? f3([st.A.s, st.B.s, st.Cw.s][i][j]) : '') });
  },
  legend: (st, p) => (p && p.how === 'wsm' ? critLegend(pb('m')) : altLegend(pb('m'))),
  tiles(st) { const P = pb('m'), o = MC.order(st.s), tau = MC.kendall(st.A.s, st.B.s), lo = P.alts.map((a, i) => MC.rank(st.B.s)[i] - MC.rank(st.A.s)[i]), k = lo.indexOf(Math.max(...lo)); return [{ l: 'Winner', v: esc(P.alts[o[0]]), s: `score ${f4(st.s[o[0]])}` }, { l: 'Margin over the 2nd', v: pct((st.s[o[0]] - st.s[o[1]]) / (st.s[o[0]] || 1)), s: esc(P.alts[o[1]]) }, { l: 'Sum and product agree', v: fmtN(tau, 3), s: 'Kendall τ of the two rankings' }, { l: 'Hurt most by the product', v: lo[k] > 0 ? esc(P.alts[k]) : '–', s: lo[k] > 0 ? `drops ${lo[k]} place${lo[k] > 1 ? 's' : ''}` : 'no alternative drops' }]; },
  charts(st, p) { const P = pb('m'), ls = range(21).map((q) => q / 20), R = ls.map((l) => MC.waspas(P, l).s); return { c1: { title: 'WASPAS score as λ moves from the product (0) to the sum (1)', series: [...P.alts.map((a, i) => ({ name: a, color: AC(i), data: ls.map((l, q) => [l, R[q][i]]), w: st.sel === i ? 3.4 : 2 })), ...(p.how === 'waspas' ? [{ name: 'now', color: ink3(), data: [[p.lam, Math.min(...R.flat())], [p.lam, Math.max(...R.flat())]], dash: '4 4', w: 1.2 }] : [])], xlab: 'λ', ylab: 'score' } }; },
  notes(st) { const P = pb('m'), oA = MC.order(st.A.s), oB = MC.order(st.B.s); return `<p>${oA[0] === oB[0] ? `Both the sum and the product put <b>${esc(P.alts[oA[0]])}</b> first.` : `The sum puts <b>${esc(P.alts[oA[0]])}</b> first, the product <b>${esc(P.alts[oB[0]])}</b>: the product favours balanced alternatives, because one weak score multiplies everything down.`} The weighted sum is only meaningful if the normalised scores are on interval scales and the weights are scaling constants for those exact scales (the swing question); otherwise its result changes with the normalisation (try switching it).</p>`; },
  theory(st, p) {
    const P = pb('m'), m = P.alts.length, a = 0, b = Math.min(1, m - 1), raw = Math.exp(sum(P.crit.map((c, j) => st.w[j] * Math.log(c.dir > 0 ? P.X[a][j] / P.X[b][j] : P.X[b][j] / P.X[a][j])))), rt = st.B.s[a] / st.B.s[b], between = st.Cw.s.every((v, i) => v >= Math.min(st.A.s[i], st.B.s[i]) - 1e-12 && v <= Math.max(st.A.s[i], st.B.s[i]) + 1e-12), top = MC.order(st.s)[0];
    return {
      def: 'WSM: S(a) = Σ<sub>j</sub> w<sub>j</sub> r<sub>j</sub>(a), with r a normalised score. WPM: P(a) = Π<sub>j</sub> r<sub>j</sub>(a)<sup>w<sub>j</sub></sup>; the ratio P(a)/P(b) = Π (x<sub>aj</sub>/x<sub>bj</sub>)<sup>±w<sub>j</sub></sup> needs no normalisation. WASPAS: Q(a) = λ S(a) + (1 − λ) P(a).',
      axTitle: 'Checks with your table',
      ax: [['WPM is unit-free', `P(${esc(P.alts[a])})/P(${esc(P.alts[b])}) from raw values equals the ratio of the scores`, `${f4(raw)} and ${f4(rt)}`, Number.isFinite(raw) && Math.abs(raw - rt) < 1e-6 * Math.max(1, raw)], ['WASPAS lies between', 'min(S, P) ≤ Q ≤ max(S, P)', between ? 'yes' : 'no', between], ['Weights sum to 1', 'Σ w = 1', fmtN(sum(st.w), 6), Math.abs(sum(st.w) - 1) < 1e-9]],
      der: [{ h: `${esc(P.alts[top])}`, li: [...P.crit.map((c, j) => `${esc(c.n)}: r = ${f4(st.A.R[top][j])} · w = ${f3(st.w[j])} → sum term ${f4(st.A.C[top][j])}, product factor ${f4(Math.pow(Math.max(st.B.R[top][j], 1e-12), st.w[j]))}`), `S = <b>${f4(st.A.s[top])}</b>; P = <b>${f4(st.B.s[top])}</b>; Q(λ = ${fmtN(p.lam, 2)}) = ${f4(p.lam * st.A.s[top] + (1 - p.lam) * st.B.s[top])}.`] }],
      ex: [['Scoring tenders on price and quality with a published formula', 'Adding raw dollars to raw scores without normalising'], ['The product for ratio-scale data such as costs and efficiencies', 'A zero value in the product: it wipes out every other criterion']],
    };
  },
  csv(st) { const P = pb('m'); return ['alternative,WSM,WPM,WASPAS,rank', ...P.alts.map((a, i) => `"${a}",${st.A.s[i].toFixed(6)},${st.B.s[i].toFixed(6)},${st.Cw.s[i].toFixed(6)},${st.r[i]}`)].join('\n'); },
});

/* ---------- TOPSIS ---------- */
scene({
  id: 'topsis', fam: 'sco', name: 'TOPSIS', title: 'TOPSIS: close to the ideal, far from the anti-ideal',
  kind: 'm', ed: ['dir', 'w'],
  blurb: 'Hwang and Yoon’s <b>TOPSIS</b> (1981) pictures the alternatives as points in a space with one axis per criterion. The <b>positive ideal</b> takes the best value on every criterion, the <b>negative ideal</b> the worst. The best alternative is the one with the highest <b>relative closeness</b> C = d⁻ / (d⁺ + d⁻): near the ideal and far from the anti-ideal at the same time. Distances are Euclidean in the weighted, vector-normalised table.',
  params: [{ k: 'nk', l: 'Normalisation', t: 'sel', o: [['vec', 'Vector (Hwang and Yoon)'], ['minmax', 'Min–max'], ['max', 'Linear: x / max']], def: 'vec' }, { k: 'a', l: 'Axis x', t: 'sel', get o() { return critOpts(); }, def: '0' }, { k: 'b', l: 'Axis y', t: 'sel', get o() { return critOpts(); }, def: '1' }, { k: 'c', l: 'Axis z', t: 'sel', get o() { return critOpts(); }, def: '2' }],
  howto: 'Three criteria at a time span the box: each point is an alternative in the weighted, normalised space; the green star is the ideal, the red one the anti-ideal. Click an alternative to draw its distances to both (the full distances use all the criteria, not only the three shown).',
  hint: 'Green: ideal · red: anti-ideal · click a point for its distances',
  init(p) { return Object.assign(MC.topsis(pb('m'), p.nk), { sel: 0 }); },
  pick: (st, p, id) => selPick(st, id),
  hover3(st, p, id) { const P = pb('m'), m = /^a:(\d+)/.exec(id || ''); if (!m) return id === 'pis' ? 'positive ideal' : id === 'nis' ? 'negative ideal' : ''; const i = +m[1]; return `<b>${esc(P.alts[i])}</b>: d⁺ ${f4(st.dp[i])} · d⁻ ${f4(st.dn[i])} · C = ${f4(st.s[i])}`; },
  statement: (p, st) => { if (!st) return ''; const P = pb('m'), o = MC.order(st.s); return `TOPSIS: ${o.map((i) => `${esc(P.alts[i])} ${f3(st.s[i])}`).join(' ≻ ')}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'The weighted, normalised space (three criteria)', html: 'Distances and closeness' },
    html: { render(st) { const P = pb('m'); return `${rankTab(P, st, { sh: 'Closeness C', fmt: f4, extraH: ['d⁺ (to ideal)', 'd⁻ (to anti-ideal)'], extra: (i) => [f4(st.dp[i]), f4(st.dn[i])], click: true })}<h4 class="sec">Ideal and anti-ideal (weighted, normalised)</h4>${mtab([st.pis, st.nis], ['<b class="ok-t">Ideal A⁺</b>', '<b class="bad-t">Anti-ideal A⁻</b>'], P.crit.map((c) => esc(short(c.n, 10))), { noHeat: true, fmt: f4 })}`; }, click: (st, p, el) => selClick(st, el) } }),
  cam: () => ({ th: -0.85, ph: 0.42, r: 8.2, tz: 0 }),
  ax3: null,
  d3(V, st, p) {
    const P = pb('m'), n = P.crit.length; if (!V.setKey(mKey('topsis', st, p))) return;
    const ax = [cj(p, 'a', n), cj(p, 'b', n, 1), cj(p, 'c', n, 2)], g = V.stat, all = [...st.V, st.pis, st.nis];
    const lo = ax.map((j) => Math.min(...all.map((r) => r[j]))), hi = ax.map((j) => Math.max(...all.map((r) => r[j]))), u = (r) => ax.map((j, k) => (hi[k] > lo[k] ? (r[j] - lo[k]) / (hi[k] - lo[k]) : 0.5));
    const pos = box3(V, g, 1.6, ax.map((j) => `${P.crit[j].n}${P.crit[j].dir < 0 ? ' (cost)' : ''}`), { ls: 1.3 });
    const PI = pos(u(st.pis)), NI = pos(u(st.nis));
    V.node(g, PI, 0.17, hexN(COL.ok), { pick: 'pis', glow: true, glowR: 2.6 }); V.label(g, 'ideal A⁺', vadd(PI, [0, 0, 0.36]), COL.ok, { ui: true, size: 1.4 });
    V.node(g, NI, 0.17, hexN(COL.bad), { pick: 'nis', glow: true, glowR: 2.6 }); V.label(g, 'anti-ideal A⁻', vadd(NI, [0, 0, 0.36]), COL.bad, { ui: true, size: 1.4 });
    st.V.forEach((r, i) => { const q = pos(u(r)), on = st.sel === null || st.sel === i; V.node(g, q, on ? 0.12 : 0.08, hexN(AC(i)), { pick: 'a:' + i, opacity: on ? 1 : 0.4, ring: st.r[i] === 1 ? hexN(COL.gold) : undefined }); V.label(g, `${short(P.alts[i], 12)} ${f2(st.s[i])}`, vadd(q, [0, 0, 0.3]), AC(i), { ui: true, size: 1.15 });
      if (st.sel === i) { V.cyl(g, q, PI, 0.012, hexN(COL.ok), { opacity: 0.8 }); V.cyl(g, q, NI, 0.012, hexN(COL.bad), { opacity: 0.8 }); V.label(g, `d⁺ ${f3(st.dp[i])}`, vscale(vadd(q, PI), 0.5), COL.ok, { ui: true, size: 1.2 }); V.label(g, `d⁻ ${f3(st.dn[i])}`, vscale(vadd(q, NI), 0.5), COL.bad, { ui: true, size: 1.2 }); } });
  },
  legend: () => `${altLegend(pb('m'))}${swatches([[COL.ok, 'ideal'], [COL.bad, 'anti-ideal']])}`,
  tiles(st) { const P = pb('m'), o = MC.order(st.s), cl = st.dp.indexOf(Math.min(...st.dp)), fa = st.dn.indexOf(Math.max(...st.dn)); return [{ l: 'Winner', v: esc(P.alts[o[0]]), s: `closeness ${f4(st.s[o[0]])}` }, { l: 'Closest to the ideal', v: esc(P.alts[cl]), s: `d⁺ ${f4(st.dp[cl])}` }, { l: 'Farthest from the anti-ideal', v: esc(P.alts[fa]), s: `d⁻ ${f4(st.dn[fa])}` }, { l: 'The two agree', v: cl === fa ? 'yes' : 'no', s: cl === fa ? '' : 'closeness balances them' }]; },
  charts(st) { const P = pb('m'), mx = Math.max(...st.dp, ...st.dn) * 1.1, iso = [0.3, 0.5, 0.7].map((c) => ({ name: `C = ${c}`, color: ink3(), dash: '3 4', w: 1, data: [[0, 0], [mx, (mx * c) / (1 - c)]].map(([x, y]) => (y > mx ? [(mx * (1 - c)) / c, mx] : [x, y])) })); return { c1: { title: 'Each alternative by its two distances (lines: equal closeness)', series: [...iso, ...P.alts.map((a, i) => ({ name: a, color: AC(i), dots: true, r: 6, data: [[st.dp[i], st.dn[i]]] }))], xlab: 'd⁺ (to the ideal, smaller is better)', ylab: 'd⁻ (to the anti-ideal, larger is better)' } }; },
  notes(st) { const P = pb('m'), cl = st.dp.indexOf(Math.min(...st.dp)), fa = st.dn.indexOf(Math.max(...st.dn)); return `<p>${cl === fa ? `${esc(P.alts[cl])} is both the closest to the ideal and the farthest from the anti-ideal.` : `${esc(P.alts[cl])} is closest to the ideal but ${esc(P.alts[fa])} is farthest from the anti-ideal; the closeness coefficient weighs the two.`} Because the ideals are built from the alternatives on the table, adding or removing an alternative can move them and reverse the order of two others (rank reversal, García-Cascales and Lamata, 2012). Vector normalisation also makes the result depend on the other alternatives.</p>`; },
  theory(st) {
    const P = pb('m'), top = MC.order(st.s)[0], inR = st.s.every((v) => v >= -1e-12 && v <= 1 + 1e-12), cons = st.s.every((c, i) => Math.abs(c * (st.dp[i] + st.dn[i]) - st.dn[i]) < 1e-9);
    return {
      def: 'r<sub>ij</sub> = x<sub>ij</sub> / ‖x<sub>·j</sub>‖ (vector normalisation), v<sub>ij</sub> = w<sub>j</sub> r<sub>ij</sub>. A⁺ = (best v<sub>·j</sub>), A⁻ = (worst v<sub>·j</sub>) by each criterion’s direction. d<sub>i</sub>⁺ = ‖v<sub>i</sub> − A⁺‖, d<sub>i</sub>⁻ = ‖v<sub>i</sub> − A⁻‖, C<sub>i</sub> = d<sub>i</sub>⁻ / (d<sub>i</sub>⁺ + d<sub>i</sub>⁻).',
      axTitle: 'Checks',
      ax: [['Closeness in [0, 1]', '0 ≤ C ≤ 1', inR ? 'yes' : 'no', inR], ['Definition', 'C (d⁺ + d⁻) = d⁻', cons ? 'holds' : 'fails', cons], ['Ideal dominates', 'A⁺ is at least as good as every alternative', 'by construction', true]],
      der: [{ h: `${esc(P.alts[top])}`, li: [`v = (${st.V[top].map(f4).join(', ')}).`, `d⁺ = √Σ (v − A⁺)² = ${f4(st.dp[top])}; d⁻ = √Σ (v − A⁻)² = ${f4(st.dn[top])}.`, `C = ${f4(st.dn[top])} / (${f4(st.dp[top])} + ${f4(st.dn[top])}) = <b>${f4(st.s[top])}</b>.`] }],
      ex: [['Ranking suppliers, sites or designs where “close to an ideal” is the natural question', 'Criteria measured on ordinal scales: Euclidean distance assumes interval scales'], ['Fuzzy and grey extensions for vague data', 'Adding an alternative just to see whether the order changes']],
    };
  },
  csv(st) { const P = pb('m'); return ['alternative,d_plus,d_minus,closeness,rank', ...P.alts.map((a, i) => `"${a}",${st.dp[i].toFixed(6)},${st.dn[i].toFixed(6)},${st.s[i].toFixed(6)},${st.r[i]}`)].join('\n'); },
});

/* ---------- VIKOR ---------- */
scene({
  id: 'vikor', fam: 'sco', name: 'VIKOR', title: 'VIKOR: a compromise between group utility and individual regret',
  kind: 'm', ed: ['dir', 'w'],
  blurb: 'Opricovic’s <b>VIKOR</b> (1998; Opricovic and Tzeng, 2004) looks for a <b>compromise</b> solution. For each alternative it measures the weighted total distance from the best values, S (the “group utility”), and the largest single weighted distance, R (the “individual regret”). Q blends them with a weight v on the majority. The best Q is accepted only if it beats the second by enough (<b>acceptable advantage</b>) and is also best by S or R (<b>acceptable stability</b>); otherwise a set of compromise solutions is proposed.',
  params: [{ k: 'v', l: 'Weight of the majority v', t: 'num', min: 0, max: 1, step: 0.05, def: 0.5, live: true }],
  howto: 'Each alternative is a point: S (total distance) to the right, R (worst single distance) to the back, Q (lower is better) upwards, so the best compromise sits lowest. The blue plane is Q for the current v. Slide v: towards 1 the majority rule (S) dominates, towards 0 the veto of the most dissatisfied (R).',
  hint: 'Lower is better: S (total), R (worst single), Q (blend)',
  init(p) { return Object.assign(MC.vikor(pb('m'), p.v), { sel: null }); },
  update(st, p) { Object.assign(st, MC.vikor(pb('m'), p.v)); },
  pick: (st, p, id) => selPick(st, id),
  hover3(st, p, id) { const P = pb('m'), m = /^a:(\d+)/.exec(id || ''); if (!m) return ''; const i = +m[1]; return `<b>${esc(P.alts[i])}</b>: S ${f4(st.S[i])} · R ${f4(st.R[i])} · Q ${f4(st.Q[i])}`; },
  statement: (p, st) => { if (!st) return ''; const P = pb('m'); return `VIKOR (v = ${fmtN(p.v, 2)}): compromise {${st.comp.map((i) => esc(P.alts[i])).join(', ')}} · advantage ${st.C1 ? 'yes' : 'no'}, stability ${st.C2 ? 'yes' : 'no'}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'S, R and Q (lower is better)', html: 'The three rankings and the two conditions' },
    html: { render(st, p) { const P = pb('m'), rS = MC.rank(st.S, false), rR = MC.rank(st.R, false), o = MC.order(st.Q, false), a1 = o[0], a2 = o[1];
      const rows = o.map((i) => ({ cls: 'click' + (st.comp.includes(i) ? ' on' : ''), a: `data-alt="${i}"`, c: [an(P, i), `<span class="v">${f4(st.S[i])} (${rS[i]})</span>`, `<span class="v">${f4(st.R[i])} (${rR[i]})</span>`, `<b class="v">${f4(st.Q[i])} (${st.r[i]})</b>`] }));
      return `${tab(['Alternative', 'S (rank)', 'R (rank)', 'Q (rank)'], rows)}<ol class="steps"><li><b>Acceptable advantage</b>: Q(${esc(P.alts[a2] ?? '')}) − Q(${esc(P.alts[a1])}) = ${f4((st.Q[a2] ?? 0) - st.Q[a1])} ${st.C1 ? '≥' : '<'} DQ = 1/(m − 1) = ${f4(st.DQ)} → ${st.C1 ? '<span class="ok-t">met</span>' : '<span class="bad-t">not met</span>'}</li><li><b>Acceptable stability</b>: ${esc(P.alts[a1])} is also first by S or by R → ${st.C2 ? '<span class="ok-t">met</span>' : '<span class="bad-t">not met</span>'}</li><li>Compromise solution${st.comp.length > 1 ? 's' : ''}: <b>${st.comp.map((i) => esc(P.alts[i])).join(', ')}</b></li></ol>`; }, click: (st, p, el) => selClick(st, el) } }),
  cam: () => ({ th: -0.75, ph: 0.38, r: 8, tz: 0 }),
  ax3: null,
  d3(V, st, p) {
    const P = pb('m'); if (!V.setKey(mKey('vikor', st, p, fmtN(p.v, 3)))) return;
    const g = V.stat, n1 = (a) => { const lo = Math.min(...a), hi = Math.max(...a); return a.map((x) => (hi > lo ? (x - lo) / (hi - lo) : 0.5)); }, sS = n1(st.S), sR = n1(st.R);
    const pos = box3(V, g, 1.6, ['S: total distance', 'R: worst distance', 'Q'], { ls: 1.3 });
    V.surface(g, (u, w) => pos([u, w, p.v * u + (1 - p.v) * w]), { nu: 2, nv: 2, color: 0x3d7dd8, opacity: 0.18, wire: 4, wireOpacity: 0.25 });
    P.alts.forEach((a, i) => { const q = pos([sS[i], sR[i], st.Q[i]]), c = st.comp.includes(i); V.node(g, q, c ? 0.15 : 0.1, hexN(AC(i)), { pick: 'a:' + i, glow: c, glowR: 2.4, ring: st.sel === i ? hexN(COL.orange) : undefined }); V.curve(g, [pos([sS[i], sR[i], 0]), q], hexN(AC(i)), { opacity: 0.5, dash: 0.05 }); V.label(g, `${short(a, 12)} Q ${f2(st.Q[i])}`, vadd(q, [0, 0, 0.3]), AC(i), { ui: true, size: 1.15 }); });
  },
  legend: () => `${altLegend(pb('m'))}${swatches([[COL.blue, 'plane: Q for the current v'], [COL.gold, 'glow: compromise set']])}`,
  tiles(st, p) { const P = pb('m'), o = MC.order(st.Q, false); return [{ l: 'Best Q', v: esc(P.alts[o[0]]), s: `Q = ${f4(st.Q[o[0]])}` }, { l: 'Compromise set', v: String(st.comp.length), s: st.comp.map((i) => esc(short(P.alts[i], 12))).join(', ') }, { l: 'Acceptable advantage', v: st.C1 ? 'yes' : 'no', s: `DQ = ${f3(st.DQ)}` }, { l: 'Acceptable stability', v: st.C2 ? 'yes' : 'no', s: 'also best by S or R' }]; },
  charts(st, p) { const P = pb('m'), vs = range(21).map((q) => q / 20), R = vs.map((v) => MC.vikor(P, v).Q); return { c1: { title: 'Q of each alternative as the weight of the majority v changes', series: [...P.alts.map((a, i) => ({ name: a, color: AC(i), data: vs.map((v, q) => [v, R[q][i]]), w: st.comp.includes(i) ? 3 : 1.8 })), { name: 'now', color: ink3(), data: [[p.v, 0], [p.v, 1]], dash: '4 4', w: 1.2 }], xlab: 'v', ylab: 'Q (lower is better)' } }; },
  notes(st, p) { const P = pb('m'); return `<p>${st.comp.length === 1 ? `<b>${esc(P.alts[st.comp[0]])}</b> is a stable compromise: it beats the runner-up by enough and is also best by S or R.` : `No single alternative passes both tests, so VIKOR proposes the set {${st.comp.map((i) => esc(P.alts[i])).join(', ')}}: ${!st.C1 ? 'the best Q does not beat the others by the advantage threshold' : 'the best Q is neither best by S nor by R'}.`} VIKOR shares TOPSIS’s idea of distance to an ideal but treats it with an L¹ norm (S) and an L∞ norm (R), and never asks the alternative to be far from the anti-ideal (Opricovic and Tzeng, 2004).</p>`; },
  theory(st, p) {
    const P = pb('m'), top = MC.order(st.Q, false)[0], qR = st.Q.every((q) => q >= -1e-12 && q <= 1 + 1e-12), sr = st.S.every((s, i) => s >= st.R[i] - 1e-12);
    return {
      def: 'With f<sub>j</sub>* the best and f<sub>j</sub>⁻ the worst value of criterion j: S<sub>i</sub> = Σ<sub>j</sub> w<sub>j</sub>(f<sub>j</sub>* − f<sub>ij</sub>)/(f<sub>j</sub>* − f<sub>j</sub>⁻) and R<sub>i</sub> = max<sub>j</sub> of the same terms. Q<sub>i</sub> = v (S<sub>i</sub> − S*)/(S⁻ − S*) + (1 − v)(R<sub>i</sub> − R*)/(R⁻ − R*). Rank by Q (ascending); accept the first if Q(a″) − Q(a′) ≥ 1/(m − 1) and a′ is also first by S or R.',
      axTitle: 'Checks',
      ax: [['Q in [0, 1]', '0 ≤ Q ≤ 1', qR ? 'yes' : 'no', qR], ['R ≤ S', 'the largest term never exceeds the sum', sr ? 'yes' : 'no', sr], ['Both conditions', 'advantage and stability', `${st.C1 ? 'advantage' : 'no advantage'}, ${st.C2 ? 'stable' : 'not stable'}`, st.C1 && st.C2 ? true : 'text']],
      der: [{ h: `${esc(P.alts[top])}`, li: [...P.crit.map((c, j) => `${esc(c.n)}: w (f* − f)/(f* − f⁻) = ${f4(st.L[top][j])}`), `S = Σ = ${f4(st.S[top])}; R = max = ${f4(st.R[top])}.`, `Q = ${fmtN(p.v, 2)} × ${f4((Math.max(...st.S) - Math.min(...st.S)) ? (st.S[top] - Math.min(...st.S)) / (Math.max(...st.S) - Math.min(...st.S)) : 0)} + ${fmtN(1 - p.v, 2)} × ${f4((Math.max(...st.R) - Math.min(...st.R)) ? (st.R[top] - Math.min(...st.R)) / (Math.max(...st.R) - Math.min(...st.R)) : 0)} = <b>${f4(st.Q[top])}</b>.`] }],
      ex: [['Water resources and public projects where a compromise acceptable to all parties is sought', 'Reporting only the best Q when the conditions fail'], ['v = 0.5 for consensus, v > 0.5 for a majority vote, v < 0.5 for veto', 'Expecting the compromise to be far from the anti-ideal: VIKOR does not check that']],
    };
  },
  csv(st) { const P = pb('m'); return ['alternative,S,R,Q,rank,compromise', ...P.alts.map((a, i) => `"${a}",${st.S[i].toFixed(6)},${st.R[i].toFixed(6)},${st.Q[i].toFixed(6)},${st.r[i]},${st.comp.includes(i) ? 1 : 0}`)].join('\n'); },
});

/* ---------- more scoring methods ---------- */
const MORE = [['moora', 'MOORA', 'Brauers and Zavadskas (2006)'], ['copras', 'COPRAS', 'Zavadskas, Kaklauskas and Šarka (1994)'], ['edas', 'EDAS', 'Keshavarz Ghorabaee et al. (2015)'], ['mabac', 'MABAC', 'Pamučar and Ćirović (2015)'], ['codas', 'CODAS', 'Keshavarz Ghorabaee et al. (2016)'], ['gra', 'Grey relational analysis', 'Deng (1982)'], ['aras', 'ARAS', 'Zavadskas and Turskis (2010)']];
const MORE_F = { moora: (P) => MC.moora(P), copras: (P) => MC.copras(P), edas: (P) => MC.edas(P), mabac: (P) => MC.mabac(P), codas: (P) => MC.codas(P), gra: (P) => MC.gra(P), aras: (P) => MC.aras(P) };
const MORE_DEF = {
  moora: 'Ratio system: r<sub>ij</sub> = x<sub>ij</sub>/‖x<sub>·j</sub>‖ and y<sub>i</sub> = Σ<sub>benefits</sub> w<sub>j</sub>r<sub>ij</sub> − Σ<sub>costs</sub> w<sub>j</sub>r<sub>ij</sub>. Higher y is better.',
  copras: 'd<sub>ij</sub> = w<sub>j</sub>x<sub>ij</sub>/Σ<sub>i</sub>x<sub>ij</sub>; S<sub>+i</sub> sums the benefits, S<sub>−i</sub> the costs; Q<sub>i</sub> = S<sub>+i</sub> + (min S<sub>−</sub> · Σ S<sub>−</sub>)/(S<sub>−i</sub> Σ (min S<sub>−</sub>/S<sub>−k</sub>)). The utility degree U = 100 Q/Q<sub>max</sub>.',
  edas: 'Distances from the average solution AV<sub>j</sub>: positive PDA<sub>ij</sub> = max(0, ±(x<sub>ij</sub> − AV<sub>j</sub>))/AV<sub>j</sub> and negative NDA<sub>ij</sub>. SP<sub>i</sub> = Σ w PDA, SN<sub>i</sub> = Σ w NDA; appraisal AS<sub>i</sub> = ½ (SP<sub>i</sub>/max SP + 1 − SN<sub>i</sub>/max SN).',
  mabac: 'Min–max scores t<sub>ij</sub>, weighted v<sub>ij</sub> = w<sub>j</sub>(t<sub>ij</sub> + 1); border approximation area G<sub>j</sub> = (Π<sub>i</sub> v<sub>ij</sub>)<sup>1/m</sup>; distance q<sub>ij</sub> = v<sub>ij</sub> − G<sub>j</sub>; score Σ<sub>j</sub> q<sub>ij</sub>: above the border is good.',
  codas: 'Weighted linear scores; distances from the negative-ideal point, Euclidean E<sub>i</sub> and taxicab T<sub>i</sub>; relative assessment H<sub>i</sub> = Σ<sub>k</sub> [(E<sub>i</sub> − E<sub>k</sub>) + ψ(E<sub>i</sub> − E<sub>k</sub>)(T<sub>i</sub> − T<sub>k</sub>)], ψ = 1 when |E<sub>i</sub> − E<sub>k</sub>| ≥ τ = 0.02.',
  gra: 'Min–max scores, deviation Δ<sub>ij</sub> = |1 − t<sub>ij</sub>| from the reference (ideal) sequence; grey relational coefficient ξ<sub>ij</sub> = (Δ<sub>min</sub> + ζΔ<sub>max</sub>)/(Δ<sub>ij</sub> + ζΔ<sub>max</sub>) with ζ = 0.5; grade Γ<sub>i</sub> = Σ w<sub>j</sub>ξ<sub>ij</sub>.',
  aras: 'An optimal alternative x<sub>0</sub> (best of each column) is added; costs are inverted (1/x); columns are normalised by their sums and weighted; S<sub>i</sub> is the row sum and the utility degree K<sub>i</sub> = S<sub>i</sub>/S<sub>0</sub> ∈ (0, 1].',
};
function moreDetail(P, id, R) {
  const rn = P.alts.map((a, i) => an(P, i)), cn2 = P.crit.map((c) => esc(short(c.n, 10)));
  switch (id) {
    case 'moora': return `<h4 class="sec">Vector-normalised values (costs subtracted)</h4>${mtab(R.R, rn, cn2, { lo: 0 })}`;
    case 'copras': return tab(['Alternative', 'S₊ (benefits)', 'S₋ (costs)', 'Q', 'Utility U'], P.alts.map((a, i) => [an(P, i), `<span class="v">${f4(R.Sp[i])}</span>`, `<span class="v">${f4(R.Sm[i])}</span>`, `<b class="v">${f4(R.s[i])}</b>`, `<span class="v">${fmtN(R.U[i], 4)}%</span>`]));
    case 'edas': return `<p class="note2">Average solution: ${P.crit.map((c, j) => `${esc(c.n)} ${fmtN(R.AV[j], 4)}`).join(' · ')}</p>${tab(['Alternative', 'SP', 'SN', 'AS'], P.alts.map((a, i) => [an(P, i), `<span class="v">${f4(R.SP[i])}</span>`, `<span class="v">${f4(R.SN[i])}</span>`, `<b class="v">${f4(R.s[i])}</b>`]))}`;
    case 'mabac': return `<p class="note2">Border approximation area G: ${R.G.map(f4).join(', ')}</p><h4 class="sec">Distance from the border q<sub>ij</sub></h4>${mtab(R.Q, rn, cn2, { div: true })}`;
    case 'codas': return tab(['Alternative', 'Euclidean E', 'Taxicab T', 'H'], P.alts.map((a, i) => [an(P, i), `<span class="v">${f4(R.E[i])}</span>`, `<span class="v">${f4(R.T[i])}</span>`, `<b class="v">${f4(R.s[i])}</b>`]));
    case 'gra': return `<h4 class="sec">Grey relational coefficients ξ<sub>ij</sub></h4>${mtab(R.Xi, rn, cn2, { lo: 0, hi: 1 })}`;
    case 'aras': return `<p class="note2">Optimal alternative S<sub>0</sub> = ${f4(R.S0)}; K<sub>i</sub> = S<sub>i</sub>/S<sub>0</sub>.</p>`;
    default: return '';
  }
}
scene({
  id: 'more', fam: 'sco', name: 'Seven more scoring methods', title: 'MOORA, COPRAS, EDAS, MABAC, CODAS, GRA and ARAS',
  kind: 'm', ed: ['dir', 'w'],
  blurb: 'Since the 1990s dozens of scoring methods have been proposed, mostly from Lithuanian and Iranian schools of operations research. They differ in how they normalise and what they measure the alternatives against: the <b>average</b> solution (EDAS), a <b>border</b> between good and bad (MABAC), the <b>negative ideal</b> (CODAS), an added <b>optimal</b> alternative (ARAS) or a <b>reference sequence</b> (grey relational analysis). They often agree on the winner and disagree further down.',
  params: [{ k: 'how', l: 'Method', t: 'sel', o: MORE.map(([k, n, c]) => [k, `${n} (${c})`]), def: 'edas' }],
  howto: 'Each row of bars is one method, each colour an alternative; the height is the method’s score, rescaled so that its best is 1 and its worst 0. The highlighted row is the method chosen in the setup. Its intermediate numbers are on the right and its formula in Fig. 3.',
  hint: 'Rows: methods · colours: alternatives · height: rescaled score',
  init(p) { const P = pb('m'), all = MORE.map(([k]) => MORE_F[k](P)), R = all[MORE.findIndex((x) => x[0] === p.how)]; return Object.assign({}, R, { all, sel: null }); },
  pick: (st, p, id) => selPick(st, id),
  hover3(st, p, id) { const P = pb('m'), m = /^c:(\d+):(\d+)/.exec(id || ''); if (!m) return ''; const k = +m[1], i = +m[2]; return `${MORE[k][1]} · <b>${esc(P.alts[i])}</b>: score ${f4(st.all[k].s[i])} (rank ${st.all[k].r[i]})`; },
  statement: (p, st) => { if (!st) return ''; const P = pb('m'), o = MC.order(st.s); return `${MORE.find((x) => x[0] === p.how)[1]}: ${o.map((i) => esc(P.alts[i])).join(' ≻ ')}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'Seven methods side by side', html: 'The chosen method in detail' },
    html: { render(st, p) { const P = pb('m'); return `${rankTab(P, st, { sh: 'Score', fmt: f4, click: true })}${moreDetail(P, p.how, st)}`; }, click: (st, p, el) => selClick(st, el) } }),
  cam: () => { const P = pb('m'); return camBars(MORE.length, P.alts.length, 0.9); },
  ax3: null,
  d3(V, st, p) {
    const P = pb('m'); if (!V.setKey(mKey('more', st, p))) return;
    const M = st.all.map((R) => { const lo = Math.min(...R.s), hi = Math.max(...R.s); return R.s.map((v) => (hi > lo ? 0.08 + (0.92 * (v - lo)) / (hi - lo) : 0.5)); });
    bars3(V, V.stat, M, { rows: MORE.map((x) => x[1].replace('Grey relational analysis', 'GRA')), cols: P.alts, col: (k, i) => AC(i), colCol: (i) => AC(i), rowCol: (k) => (MORE[k][0] === p.how ? COL.orange : inkC()), dim: (k, i) => MORE[k][0] !== p.how || (st.sel !== null && i !== st.sel), pick: (k, i) => `c:${k}:${i}`, H: 2, hi: 1, val: (k, i) => (MORE[k][0] === p.how ? String(st.all[k].r[i]) : '') });
  },
  legend: () => altLegend(pb('m')),
  tiles(st) { const P = pb('m'), o = MC.order(st.s), firsts = st.all.map((R) => R.r.indexOf(1)), agree = firsts.filter((f) => f === o[0]).length, w = MC.wsm(P, 'max'); return [{ l: 'Winner', v: esc(P.alts[o[0]]), s: `score ${f4(st.s[o[0]])}` }, { l: 'Methods agreeing on it', v: `${agree} of ${MORE.length}`, s: 'same winner' }, { l: 'Agreement with the weighted sum', v: fmtN(MC.kendall(st.s, w.s), 3), s: 'Kendall τ' }, { l: 'Last', v: esc(P.alts[o[o.length - 1]]), s: '' }]; },
  charts(st) { const P = pb('m'); return { c1: { title: 'Rank of each alternative by the seven methods (1 = best)', series: P.alts.map((a, i) => ({ name: a, color: AC(i), data: st.all.map((R, k) => [k + 1, R.r[i]]), marks: true, w: st.sel === i ? 3.4 : 2 })), xlab: MORE.map((x, k) => `${k + 1} ${x[1].split(' ')[0]}`).join(' · '), ylab: 'rank' } }; },
  notes(st, p) { const P = pb('m'), K = st.all.map((R) => R.r), tau = []; for (let a = 0; a < K.length; a++) for (let b = a + 1; b < K.length; b++) tau.push(MC.kendall(K[a].map((r) => -r), K[b].map((r) => -r))); return `<p>Across the seven methods the average rank agreement is τ = ${fmtN(mean(tau), 3)}. When methods built on different ideas agree, the choice is robust to the method; when they disagree, the disagreement points to alternatives whose standing depends on how strengths and weaknesses are traded off. Choosing a method because it gives the preferred answer is the danger; the comparison topic puts all sixteen side by side.</p>`; },
  theory(st, p) { const P = pb('m'), top = MC.order(st.s)[0], fin = st.s.every(Number.isFinite), M = MORE.find((x) => x[0] === p.how); return { def: `<b>${M[1]}</b> (${M[2]}). ${MORE_DEF[p.how]}`, axTitle: 'Checks', ax: [['Scores defined', 'every score is a finite number', fin ? 'yes' : 'no', fin], ['Dominance respected', 'a dominated alternative never ranks above its dominator', (() => { const m = P.alts.length; for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) if (MC.dominates(P, a, b) && st.r[b] < st.r[a]) return 'violated'; return 'yes'; })(), (() => { const m = P.alts.length; for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) if (MC.dominates(P, a, b) && st.r[b] < st.r[a]) return false; return true; })()]], der: [{ h: `Winner: ${esc(P.alts[top])}`, li: [`Score ${f4(st.s[top])}; runner-up ${esc(P.alts[MC.order(st.s)[1]])} with ${f4(st.s[MC.order(st.s)[1]])}.`] }], ex: [['Engineering and supply-chain studies that report several methods side by side', 'Inventing a new method by changing the normalisation'], ['A check of robustness to the choice of method', 'Treating agreement between methods as proof that the weights are right']] }; },
  csv(st) { const P = pb('m'); return ['alternative,' + MORE.map((x) => x[1]).join(','), ...P.alts.map((a, i) => `"${a}",${st.all.map((R) => R.s[i].toFixed(6)).join(',')}`)].join('\n'); },
});

/* ---------- all methods compared ---------- */
function compareRun(P) {
  const L = MC.METHODS.map(([id, nm, f]) => { let R; try { R = f(P); } catch (e) { R = null; } return { id, nm, R }; }).filter((x) => x.R && x.R.r && x.R.r.every(Number.isFinite));
  const m = P.alts.length, borda = range(m).map((i) => sum(L.map((x) => m - x.R.r[i]))), firsts = range(m).map((i) => L.filter((x) => x.R.r[i] === 1).length);
  const T = L.map((a) => L.map((b) => MC.kendall(a.R.r.map((r) => -r), b.R.r.map((r) => -r)))), dis = T.map((r) => mean(r));
  return { L, borda, firsts, T, dis, s: borda, r: MC.rank(borda), hi: true, sel: null };
}
scene({
  id: 'compare', fam: 'sco', name: 'All methods compared', title: 'Sixteen methods, one problem: how much does the method matter?',
  kind: 'm', ed: ['dir', 'w'],
  blurb: 'Different methods can give different rankings of the same alternatives with the same weights (Zanakis et al., 1998). Here sixteen methods from every family rank your problem: the weighted sum and product, WASPAS, value functions, AHP, TOPSIS, VIKOR, PROMETHEE II, ELECTRE III and the seven newer scoring methods. A <b>Borda count</b> over the methods gives a consensus, and Kendall’s τ measures how alike two rankings are.',
  params: [{ k: 'view', l: 'Picture', t: 'sel', o: [['rank', 'Ranks: each method a row'], ['tau', 'Agreement between methods (Kendall τ)']], def: 'rank' }],
  howto: 'In the ranks view each row is a method and each colour an alternative; a tall bar is a high rank (the first place is the tallest). Look down a colour: if its bars are all tall, the alternative is good whatever the method. In the agreement view tall bars mean two methods rank alike.',
  hint: 'Rows: methods · height: rank (first is tallest)',
  init() { return compareRun(pb('m')); },
  pick: (st, p, id) => selPick(st, id),
  hover3(st, p, id) { const P = pb('m'), m = /^c:(\d+):(\d+)/.exec(id || ''); if (!m) return ''; const k = +m[1], i = +m[2]; if (p.view === 'tau') return `${st.L[k].nm} and ${st.L[i].nm}: τ = ${f3(st.T[k][i])}`; return `${st.L[k].nm} · <b>${esc(P.alts[i])}</b>: rank ${st.L[k].R.r[i]}`; },
  statement: (p, st) => { if (!st) return ''; const P = pb('m'), o = MC.order(st.borda); return `consensus (Borda over ${st.L.length} methods): ${o.map((i) => esc(P.alts[i])).join(' ≻ ')}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'Every method’s ranking', html: 'Ranks and the consensus' },
    html: { render(st) {
      const P = pb('m'), m = P.alts.length, o = MC.order(st.borda);
      const head = ['Method', ...o.map((i) => an(P, i)), 'τ with others'];
      const rows = st.L.map((x, k) => [esc(x.nm), ...o.map((i) => `<span class="v" style="${heat(m - x.R.r[i], 0, m - 1, { col: AC(i) })};display:inline-block;min-width:28px;text-align:center">${x.R.r[i]}</span>`), `<span class="v">${f2(st.dis[k])}</span>`]);
      rows.push({ cls: 'on', c: ['<b>Consensus (Borda)</b>', ...o.map((i) => `<b class="v">${st.r[i]}</b>`), ''] });
      return `${tab(head, rows)}<p class="note2">AHP uses the judgments in the problem (or ratios of the weights and the table); ELECTRE III and PROMETHEE use the thresholds of Fig. 2. Borda: each method gives m − rank points.</p>`;
    } } }),
  cam: (p) => { const P = pb('m'), N = MC.METHODS.length; return p.view === 'tau' ? camBars(N, N, 0.78) : camBars(N, P.alts.length, 0.78); },
  ax3: null,
  d3(V, st, p) {
    const P = pb('m'), m = P.alts.length; if (!V.setKey(mKey('compare', st, p))) return;
    const nm = st.L.map((x) => x.nm.split(' (')[0].replace('Grey relational analysis', 'GRA').replace('Weighted ', 'W. '));
    if (p.view === 'tau') { bars3(V, V.stat, st.T.map((r) => r.map((v) => Math.max(0.02, (v + 1) / 2))), { rows: nm, cols: nm, H: 1.8, hi: 1, col: (a, b) => (st.T[a][b] > 0.7 ? COL.ok : st.T[a][b] > 0.3 ? COL.warn : COL.bad), pick: (a, b) => `c:${a}:${b}`, ls: 1.05 }); return; }
    const M = st.L.map((x) => x.R.r.map((r) => (m + 1 - r) / m));
    bars3(V, V.stat, [...M, st.r.map((r) => (m + 1 - r) / m)], { rows: [...nm, 'Consensus'], cols: P.alts, col: (k, i) => AC(i), colCol: (i) => AC(i), rowCol: (k) => (k === M.length ? COL.orange : inkC()), dim: (k, i) => st.sel !== null && i !== st.sel, pick: (k, i) => (k < M.length ? `c:${k}:${i}` : 'a:' + i), H: 1.8, hi: 1, ls: 1.05 });
  },
  legend: (st, p) => (p && p.view === 'tau' ? swatches([[COL.ok, 'τ > 0.7'], [COL.warn, '0.3 < τ ≤ 0.7'], [COL.bad, 'τ ≤ 0.3']]) : altLegend(pb('m'))),
  tiles(st) { const P = pb('m'), o = MC.order(st.borda), k = st.dis.indexOf(Math.min(...st.dis)); return [{ l: 'Consensus winner', v: esc(P.alts[o[0]]), s: `${st.borda[o[0]]} Borda points` }, { l: 'Methods ranking it first', v: `${st.firsts[o[0]]} of ${st.L.length}`, s: '' }, { l: 'Mean agreement', v: fmtN(mean(st.T.flatMap((r, a) => r.filter((_, b) => b > a))), 3), s: 'Kendall τ over all pairs of methods' }, { l: 'Most different method', v: esc(st.L[k].nm.split(' (')[0]), s: `mean τ ${f2(st.dis[k])}` }]; },
  charts(st) { const P = pb('m'), o = MC.order(st.borda); return { c1: { title: 'Consensus: Borda points over all methods', svg: barsSVG(o.map((i) => ({ l: P.alts[i], v: st.borda[i], c: AC(i), t: String(st.borda[i]) }))) }, c2: { title: 'How many methods put each alternative first', svg: barsSVG(o.map((i) => ({ l: P.alts[i], v: st.firsts[i], c: AC(i), t: String(st.firsts[i]) })), { w: 560, pl: 150 }) } }; },
  notes(st) { const P = pb('m'), o = MC.order(st.borda), w = st.firsts.filter((f) => f > 0).length; return `<p>${w === 1 ? `Every method puts <b>${esc(P.alts[o[0]])}</b> first: the choice does not depend on the method.` : `${w} different alternatives are placed first by at least one method; ${esc(P.alts[o[0]])} wins the consensus with ${st.firsts[o[0]]} first places.`} Disagreement usually comes from how a method treats a poor score (compensated in a sum, punished in a product, vetoed in ELECTRE) and from normalisation. Rather than picking the method that gives the preferred answer, decide which treatment matches the decision maker’s preferences, and use the comparison as a robustness check.</p>`; },
  theory(st) {
    const sym = st.T.every((r, a) => r.every((v, b) => Math.abs(v - st.T[b][a]) < 1e-12)), inR = st.T.flat().every((v) => v >= -1 - 1e-12 && v <= 1 + 1e-12), P = pb('m'), m = P.alts.length, o = MC.order(st.borda);
    return {
      def: 'Kendall’s τ between two rankings = (concordant pairs − discordant pairs)/(m(m − 1)/2): 1 for identical rankings, −1 for reversed ones. The Borda consensus gives each alternative Σ<sub>methods</sub> (m − rank) points (Borda, 1781). Each method is applied with its standard settings and the weights in force.',
      axTitle: 'Checks',
      ax: [['τ symmetric', 'τ(A, B) = τ(B, A)', sym ? 'yes' : 'no', sym], ['τ bounded', '−1 ≤ τ ≤ 1', inR ? 'yes' : 'no', inR], ['Methods run', `${st.L.length} of ${MC.METHODS.length} methods gave a ranking`, String(st.L.length), st.L.length === MC.METHODS.length]],
      der: [{ h: `Borda points of ${esc(P.alts[o[0]])}`, li: [st.L.map((x) => `${esc(x.nm.split(' (')[0])} ${m - x.R.r[o[0]]}`).join(' + ') + ` = <b>${st.borda[o[0]]}</b>`] }],
      ex: [['Reporting the consensus and the spread of ranks as a robustness check', 'Choosing the method that gives the preferred answer'], ['Aggregating methods that share the same weights', 'Counting near-duplicate methods (WSM and MOORA) as independent votes']],
    };
  },
  csv(st) { const P = pb('m'); return ['method,' + P.alts.map((a) => `"${a}"`).join(','), ...st.L.map((x) => `"${x.nm}",${x.R.r.join(',')}`), 'consensus,' + st.r.join(',')].join('\n'); },
});

addCases(
  { id: 'wsm-car', sid: 'wsm', pb: { m: 'car' }, p: { how: 'wsm', nk: 'max' }, title: 'The weighted sum for the family car', note: 'Each column is one car built up from its weighted, normalised scores. Switch the normalisation and see whether the ranking survives.' },
  { id: 'wsm-zero', sid: 'wsm', pb: { m: 'material' }, p: { how: 'waspas', lam: 0.5 }, xp: true, title: 'Sum against product', note: 'Materials that are excellent on most criteria but poor on one are punished by the product. Slide λ from 1 (sum) to 0 (product) and watch the order change.' },
  { id: 'top-car', sid: 'topsis', pb: { m: 'car' }, p: { nk: 'vec', a: '0', b: '2', c: '4' }, title: 'TOPSIS for the family car', note: 'Price, safety and comfort span the box. The green star is the ideal car, the red one the anti-ideal. Click a car to see its distances.' },
  { id: 'top-energy', sid: 'topsis', pb: { m: 'energy' }, p: { nk: 'vec', a: '0', b: '1', c: '2' }, xp: true, title: 'Ideal electricity', note: 'Which source is closest to an ideal that is cheap, clean and reliable at once? Change the axes to see other criteria.' },
  { id: 'vik-car', sid: 'vikor', pb: { m: 'car' }, p: { v: 0.5 }, title: 'VIKOR for the family car', note: 'Is there a compromise that is both good overall (S) and not too bad on any criterion (R)? Read the two conditions in the table.' },
  { id: 'vik-v', sid: 'vikor', pb: { m: 'site' }, p: { v: 0.9 }, xp: true, title: 'Majority against veto', note: 'With v = 0.9 the total distance S dominates: High Plateau has the best Q but not by enough, so Coastal Flats joins it in the compromise set. Lower v towards 0 and the worst single distance R takes over: Ridge North replaces Coastal Flats.' },
  { id: 'more-edas', sid: 'more', pb: { m: 'supplier' }, p: { how: 'edas' }, title: 'EDAS: distance from the average', note: 'Each supplier is measured above and below the average supplier on every criterion.' },
  { id: 'more-gra', sid: 'more', pb: { m: 'material' }, p: { how: 'gra' }, xp: true, title: 'Grey relational analysis', note: 'How closely does each material follow the ideal sequence (best on everything)? Compare the seven rows: which material moves most between methods?' },
  { id: 'cmp-car', sid: 'compare', pb: { m: 'car' }, p: { view: 'rank' }, title: 'Sixteen methods for the family car', note: 'Every method ranks the five cars with the same weights. The consensus row (orange) is the Borda count over all of them.' },
  { id: 'cmp-tau', sid: 'compare', pb: { m: 'energy' }, p: { view: 'tau' }, xp: true, title: 'Which methods agree?', note: 'Each bar is the agreement τ between two methods. Methods from the same family form blocks of tall green bars; the outliers stand out in red.' },
);
