/* =====================================================================
   Family: AHP. The Analytic Hierarchy Process with pairwise judgments
   edited in Fig. 2, consistency and its repair, the Analytic Network
   Process (feedback through a supermatrix) and Buckley's fuzzy AHP
   ===================================================================== */
const SA_LIST = MC.SAATY.slice().reverse();
const SA_WORD = ['', 'equal', 'equal to moderate', 'moderate', 'moderate to strong', 'strong', 'strong to very strong', 'very strong', 'very strong to extreme', 'extreme'];
const saWord = (v) => { const s = MC.snap(v); return s >= 1 ? `${SA_WORD[Math.round(s)]} (${MC.sfmt(s)})` : `${SA_WORD[Math.round(1 / s)]} the other way (${MC.sfmt(s)})`; };
function saSel(path, v, al) {
  const cur = MC.sfmt(MC.snap(v));
  return `<select class="ei sl" data-e="${path}" data-t="saaty" aria-label="${esc(al)}" title="${esc(al)}">${SA_LIST.map((s) => { const f = MC.sfmt(s); return `<option value="${f}"${f === cur ? ' selected' : ''}>${f}</option>`; }).join('')}</select>`;
}
/* the judgment matrices of the problem: your own where you have edited them, otherwise built from the weights and the table */
function ahpMats(P) {
  const n = P.crit.length, m = P.alts.length, a = P.ahp || {};
  const ownC = !!(a.C && a.C.length === n), ownA = range(n).map((j) => !!(a.A && a.A[j] && a.A[j].length === m));
  return { C: ownC ? a.C : MC.pairFromW(MC.W(P)), A: range(n).map((j) => (ownA[j] ? a.A[j] : MC.pairFromCol(P, j))), ownC, ownA };
}
/* geometric consistency index (Aguarón and Moreno-Jiménez, 2003) */
function gci(M, w) { const n = M.length; if (n < 3) return 0; let s = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) s += Math.log((M[i][j] * w[j]) / w[i]) ** 2; return (2 * s) / ((n - 1) * (n - 2)); }
const GCI_T = (n) => (n <= 3 ? 0.31 : n === 4 ? 0.35 : 0.37);
function prio(M, how = 'eig') { const e = MC.eig(M), w = how === 'gm' ? MC.gm(M) : e.w; return { w, ew: e.w, lam: e.lam, CI: e.CI, CR: e.CR, RI: e.RI, gci: gci(M, w) }; }
function ahpRun(P, mode = 'dist', how = 'eig') {
  const X = ahpMats(P), n = P.crit.length, m = P.alts.length, ec = prio(X.C, how), ea = X.A.map((M) => prio(M, how));
  const L = ea.map((e) => (mode === 'ideal' ? e.w.map((v) => v / Math.max(...e.w)) : e.w));
  const part = range(m).map((i) => range(n).map((j) => ec.w[j] * L[j][i])), s0 = part.map(sum), t = mode === 'ideal' ? sum(s0) : 1;
  const s = s0.map((v) => v / t);
  return Object.assign(X, { ec, ea, L, s, parts: part.map((r) => r.map((v) => v / t)), r: MC.rank(s), hi: true, n, m });
}
const crCell = (cr) => `<span class="${cr <= 0.1 + 1e-12 ? 'ok-t' : 'bad-t'}">${f3(cr)}</span>`;
const matOpts = () => [['C', 'Criteria (for the goal)']].concat(pb('m').crit.map((c, j) => [String(j), 'Alternatives under ' + c.n]));
const matOf = (p, n) => (p.mat === undefined || p.mat === null || p.mat === 'C' || !(+p.mat >= 0 && +p.mat < n) ? 'C' : +p.mat);
const MATP = { k: 'mat', l: 'Judgments shown in Fig. 2', t: 'sel', get o() { return matOpts(); }, def: 'C', ed: true };
function ahpMatHTML(M, names, base, col, o = {}) {
  const n = M.length, w = o.w || MC.eig(M).w, wp = o.wp;
  const th = names.map((nm, j) => `<th class="kh" style="border-top-color:${col(j)}" title="${esc(nm)}">${esc(short(nm, 12))}</th>`).join('');
  const rows = range(n).map((i) => `<tr><th class="c0 ah"><i class="lg-dot" style="background:${col(i)}"></i>${esc(names[i])}</th>${range(n).map((j) => (i === j ? '<td class="dg">1</td>' : i < j ? `<td${wp && wp.i === i && wp.j === j ? ' class="worst"' : ''}>${o.ro ? MC.sfmt(MC.snap(M[i][j])) : saSel(`${base}.${i}.${j}`, M[i][j], `${names[i]} over ${names[j]}`)}</td>` : `<td class="rc">${MC.sfmt(MC.snap(M[i][j]))}</td>`)).join('')}<td class="v"><b>${pct(w[i])}</b></td></tr>`).join('');
  return `<div class="tscroll"><table class="edt ahpm"><tr><th class="c0">${o.corner || 'Row over column'}</th>${th}<th>Priority</th></tr>${rows}</table></div>`;
}
/* the editor of judgments shown under the decision matrix in Fig. 2 */
function ahpEdx(P) {
  const p = CUR.p || {}, n = P.crit.length, k = matOf(p, n), X = ahpMats(P), M = k === 'C' ? X.C : X.A[k], own = k === 'C' ? X.ownC : X.ownA[k];
  const e = prio(M, p.how || 'eig'), ok = e.CR <= 0.1 + 1e-12, wp = M.length > 2 ? MC.worstPair(M, e.w) : null;
  const tabs = `<div class="seg grid ahpt" role="group" aria-label="Matrix to edit">${matOpts().map(([v, l]) => `<button class="seg-b${String(k) === v ? ' on' : ''}" data-ed="ahpMat" data-m="${v}" title="${esc(l)}">${esc(short(v === 'C' ? 'Criteria' : l.replace('Alternatives under ', 'Under '), 18))}</button>`).join('')}</div>`;
  const names = k === 'C' ? P.crit.map((c) => c.n) : P.alts, col = k === 'C' ? KC : AC;
  const q = k === 'C' ? 'For the goal, how much more important is the row criterion than the column criterion?' : `Judged on <b>${esc(P.crit[k].n)}</b> alone: how much better is the row alternative than the column alternative?`;
  const tail = own ? eb('ahpReset', k === 'C' ? 'Rebuild from the weights' : 'Rebuild from the table', k === 'C' ? 'Replace these judgments by ratios of the current weights' : 'Replace these judgments by ratios of the values in the table', `data-m="${k}"`) : `<span class="hint">These judgments follow the ${k === 'C' ? 'weights' : 'values in the table'} until you change one.</span>`;
  return `<div class="edx"><h4>Pairwise judgments</h4>${tabs}<p class="edn">${q} 1 equal · 3 moderately · 5 strongly · 7 very strongly · 9 extremely more (2, 4, 6, 8 in between); 1/3 … 1/9 the same the other way. Only the upper half is asked: the lower half holds the reciprocals.</p>${ahpMatHTML(M, names, k === 'C' ? 'ahp.C' : `ahp.A.${k}`, col, { w: e.w, wp: !ok ? wp : null })}<p class="edn">λ<sub>max</sub> = ${f3(e.lam)} · CI = ${f3(e.CI)} · CR = <b class="${ok ? 'ok-t' : 'bad-t'}">${f3(e.CR)}</b> ${ok ? '(acceptable: at most 0.10)' : `(above 0.10: the outlined judgment, ${esc(names[wp.i])} over ${esc(names[wp.j])}, disagrees most with the priorities; about ${MC.sfmt(wp.sug)} would fit them)`} · ${tail}</p></div>`;
}
function ahpEdAct(op, P, d) {
  if (op === 'ahpMat') { CUR.p.mat = d.m; return 'view'; }
  if (op === 'ahpReset') { if (d.m === 'C') P.ahp.C = null; else if (P.ahp.A) P.ahp.A[+d.m] = null; return true; }
  return false;
}
/* clicking a criterion in a picture opens its judgments in Fig. 2 */
function matPick(p, id) {
  if (id === 'g') { p.mat = 'C'; edRender(); return 'setup'; }
  const m = /^k:(\d+)/.exec(id || ''); if (m) { p.mat = m[1]; edRender(); return 'setup'; }
  return null;
}

/* ---------- AHP ---------- */
scene({
  id: 'ahp', fam: 'ahp', name: 'The Analytic Hierarchy Process', title: 'AHP: from pairwise judgments to priorities',
  kind: 'm', ed: ['dir'], wts: false,
  blurb: 'Saaty’s <b>Analytic Hierarchy Process</b> (1977, 1980) breaks a decision into a hierarchy (the goal, the criteria, the alternatives) and asks only for <b>pairwise comparisons</b>: “how much more important is safety than comfort?”, answered on a 1–9 scale. Each matrix of comparisons gives a vector of priorities, its principal eigenvector, and a consistency ratio. The global priority of an alternative is the weighted sum of its local priorities.',
  params: [MATP,
    { k: 'how', l: 'Priorities from', t: 'sel', o: [['eig', 'Principal eigenvector (Saaty)'], ['gm', 'Row geometric means (Crawford and Williams)']], def: 'eig', ed: true },
    { k: 'mode', l: 'Synthesis', t: 'sel', o: [['dist', 'Distributive: local priorities sum to 1'], ['ideal', 'Ideal: the best alternative scores 1 on each criterion']], def: 'dist' }],
  edx: ahpEdx, edAct: ahpEdAct,
  howto: 'Fill in the pairwise judgments under the table in Fig. 2: first the criteria (for the goal), then the alternatives under each criterion (use the tabs, or click a criterion in the picture). The hierarchy shows the result: the thickness of each link is the priority that flows down it, and the alternatives at the bottom carry their global priorities.',
  hint: 'Top: goal · middle: criteria · bottom: alternatives · click a criterion to edit its judgments',
  init(p) { return Object.assign(ahpRun(pb('m'), p.mode, p.how), { sel: null }); },
  pick(st, p, id) { const r = matPick(p, id); if (r) return r; return selPick(st, id); },
  hover3(st, p, id) {
    const P = pb('m'); if (id === 'g') return `<b>Goal</b>: ${esc(P.name)} · CR of the criteria ${f3(st.ec.CR)}`;
    let m = /^k:(\d+)/.exec(id || ''); if (m) { const j = +m[1]; return `<b>${esc(P.crit[j].n)}</b>: weight ${pct(st.ec.w[j])} · CR of its matrix ${f3(st.ea[j].CR)} · click to edit its judgments`; }
    m = /^a:(\d+)/.exec(id || ''); if (m) { const i = +m[1]; return `<b>${esc(P.alts[i])}</b>: global priority ${pct(st.s[i])} (rank ${st.r[i]})`; }
    return '';
  },
  statement: (p, st) => { if (!st) return ''; const P = pb('m'), o = MC.order(st.s); return `AHP: ${esc(P.alts[o[0]])} first with ${pct(st.s[o[0]])} · CR of the criteria ${f3(st.ec.CR)}`; },
  status: (st, p) => (p.mode === 'ideal' ? 'ideal mode' : 'distributive mode'),
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'The hierarchy: goal, criteria, alternatives', html: 'Synthesis: local and global priorities' },
    html: {
      render(st, p) {
        const P = pb('m'), o = MC.order(st.s);
        const head = ['#', 'Alternative', ...P.crit.map((c, j) => `${cn(P, j)}<br><span class="note2">w = ${pct(st.ec.w[j])}</span>`), 'Global'];
        const rows = o.map((i) => ({ cls: 'click' + (st.sel === i ? ' on' : ''), a: `data-alt="${i}"`, c: [`<span class="v">${st.r[i]}</span>`, an(P, i), ...range(st.n).map((j) => `<span class="v" style="${heat(st.L[j][i], 0, Math.max(...st.L[j]), { col: KC(j) })};display:inline-block;min-width:46px;padding:0 3px">${f3(st.L[j][i])}</span>`), `<b class="v">${f3(st.s[i])}</b>`] }));
        const cons = [['Criteria', st.n, f3(st.ec.lam), crCell(st.ec.CR), st.ownC ? 'your judgments' : 'from the weights'], ...P.crit.map((c, j) => [`Under ${cn(P, j)}`, st.m, f3(st.ea[j].lam), crCell(st.ea[j].CR), st.ownA[j] ? 'your judgments' : 'from the table'])];
        return `${tab(head, rows)}<p class="note2">Cells: local priority of each alternative under each criterion (${p.mode === 'ideal' ? 'ideal mode: divided by the best on that criterion' : 'distributive mode: each column sums to 1'}). Global = Σ<sub>j</sub> w<sub>j</sub> × local${p.mode === 'ideal' ? ', then rescaled to sum to 1' : ''}.</p><h4 class="sec">Consistency of each matrix</h4>${tab(['Matrix', 'Size', 'λ<sub>max</sub>', 'CR', 'Judgments'], cons)}`;
      },
      click: (st, p, el) => selClick(st, el),
    } }),
  cam: () => { const P = pb('m'), Wd = Math.max(P.crit.length, P.alts.length) * 1.35; return { th: -Math.PI / 2 + 0.2, ph: 0.2, r: 4 + Wd, tz: 1.3 }; },
  ax3: null,
  d3(V, st, p) {
    const P = pb('m'), n = st.n, m = st.m; if (!V.setKey(mKey('ahp', st, p))) return;
    const g = V.stat, k = matOf(p, n), Wd = Math.max(n, m) * 1.35, xc = (j) => -Wd / 2 + (Wd * (j + 0.5)) / n, xa = (i) => -Wd / 2 + (Wd * (i + 0.5)) / m;
    const zG = 3.6, zC = 1.9, zA = 0, mxS = Math.max(...st.s), G = [0, 0, zG], C = range(n).map((j) => [xc(j), 0, zC]), A = range(m).map((i) => [xa(i), 0, zA]);
    const rc = (j) => 0.1 + 0.3 * Math.sqrt(st.ec.w[j]), ra = (i) => 0.1 + 0.28 * Math.sqrt(st.s[i] / mxS), sel = st.sel;
    V.box(g, [0, 0, -1.25], [Wd + 1, 1.8, 0.04], baseHex(), { opacity: 0.45 });
    V.card(g, ['Goal', short(P.name, 28)], [0, 0, zG + 0.2], { size: 1.75, color: inkC(), border: k === 'C' ? COL.orange : ink3(), lw: k === 'C' ? 6 : 3, pick: 'g' });
    C.forEach((q, j) => V.cyl(g, [0, 0, zG - 0.2], [q[0], q[1], q[2] + rc(j)], 0.012 + 0.07 * st.ec.w[j], hexN(KC(j)), { opacity: k === 'C' || k === j ? 0.85 : 0.35, pick: 'k:' + j }));
    range(n).forEach((j) => range(m).forEach((i) => {
      const on = (sel === null || sel === i) && (k === 'C' || k === j), lp = st.ea[j].w[i];
      V.cyl(g, [C[j][0], 0, zC - rc(j)], [A[i][0], 0, zA + ra(i)], 0.006 + 0.045 * lp, hexN(KC(j)), { opacity: on ? 0.75 : 0.12 });
    }));
    C.forEach((q, j) => {
      V.node(g, q, rc(j), hexN(KC(j)), { pick: 'k:' + j, ring: k === j ? hexN(COL.orange) : undefined, ringN: [0, 1, 0] });
      V.card(g, [short(P.crit[j].n, 14), pct(st.ec.w[j])], [q[0], -0.45, q[2] + rc(j) + 0.42], { size: 1.6, color: KC(j), border: k === j ? COL.orange : KC(j), lw: k === j ? 6 : 3, pick: 'k:' + j });
    });
    A.forEach((q, i) => {
      V.node(g, q, ra(i), hexN(AC(i)), { pick: 'a:' + i, glow: st.r[i] === 1, glowR: 2.2, ring: sel === i ? hexN(COL.orange) : undefined, ringN: [0, 1, 0] });
      V.card(g, [short(P.alts[i], 15), `${pct(st.s[i])} · #${st.r[i]}`], [q[0], -0.3, zA - ra(i) - 0.62], { size: 1.65, color: AC(i), border: st.r[i] === 1 ? COL.ok : AC(i), lw: st.r[i] === 1 ? 6 : 3, pick: 'a:' + i });
    });
  },
  legend: () => `${critLegend(pb('m'))}${swatches([[COL.orange, 'the matrix shown in Fig. 2']])}`,
  tiles(st) {
    const P = pb('m'), o = MC.order(st.s), bad = st.ea.filter((e) => e.CR > 0.1 + 1e-12).length + (st.ec.CR > 0.1 + 1e-12 ? 1 : 0);
    return [{ l: 'Best alternative', v: esc(P.alts[o[0]]), s: `global priority ${pct(st.s[o[0]])}` }, { l: 'Margin over the 2nd', v: pct(st.s[o[0]] - st.s[o[1]]), s: esc(P.alts[o[1]]) }, { l: 'CR of the criteria', v: f3(st.ec.CR), s: st.ec.CR <= 0.1 + 1e-12 ? 'acceptable (≤ 0.10)' : 'too inconsistent (> 0.10)' }, { l: 'Matrices above 0.10', v: `${bad} of ${st.n + 1}`, s: 'consistency ratio' }];
  },
  charts(st) {
    const P = pb('m'), o = MC.order(st.s);
    return { c1: { title: 'Global priorities, built up from each criterion', svg: stackSVG(o.map((i) => ({ l: `${st.r[i]}. ${P.alts[i]}`, parts: range(st.n).map((j) => ({ v: st.parts[i][j], c: KC(j), t: `${P.crit[j].n}: ${f3(st.parts[i][j])}` })) }))), leg: critLegend(P) },
      c2: { title: 'Criteria weights from the judgments', svg: barsSVG(P.crit.map((c, j) => ({ l: c.n, v: st.ec.w[j], c: KC(j), t: pct(st.ec.w[j]) })), { w: 560, pl: 150 }) } };
  },
  notes(st, p) {
    const P = pb('m'), own = (st.ownC ? 1 : 0) + st.ownA.filter(Boolean).length;
    return `<p>The weights of the criteria come only from the judgments in the criteria matrix: AHP never asks for a weight directly. ${own ? `${own} of the ${st.n + 1} matrices hold your own judgments; the others are built from the weights and the table` : 'All the matrices are built from the weights and the table for now (each judgment is a ratio of two scores, rounded to the 1–9 scale); replace them by your own judgments to do a real AHP'}.</p><p>${p.mode === 'ideal' ? 'In the ideal mode each alternative is measured against the best one on every criterion, so adding a copy of an alternative, or a poor one, cannot change the order of the others (Saaty, 1994).' : 'In the distributive mode the local priorities under each criterion sum to 1, so adding a copy of an alternative splits the share of the original and can reverse the order of two others (Belton and Gear, 1983). The ideal mode avoids this.'}</p>`;
  },
  theory(st, p) {
    const P = pb('m'), C = st.C, n = st.n, cs = range(n).map((j) => sum(C.map((r) => r[j]))), approx = MC.wn(range(n).map((i) => mean(range(n).map((j) => C[i][j] / cs[j])))), Aw = mvec(C, st.ec.ew);
    const rec = [C, ...st.A].every((M) => M.every((r, i) => r.every((v, j) => Math.abs(v * M[j][i] - 1) < 1e-9))), top = MC.order(st.s)[0];
    return {
      def: 'For an n × n reciprocal matrix A (a<sub>ij</sub> > 0, a<sub>ji</sub> = 1/a<sub>ij</sub>) the priorities w solve A w = λ<sub>max</sub> w with Σ w = 1. By the Perron–Frobenius theorem λ<sub>max</sub> ≥ n, with equality exactly when A is consistent (a<sub>ik</sub> = a<sub>ij</sub> a<sub>jk</sub> for all i, j, k). The consistency index is CI = (λ<sub>max</sub> − n)/(n − 1) and the consistency ratio CR = CI / RI, RI being the mean CI of random matrices of the same size. The global priority is P(a) = Σ<sub>j</sub> w<sub>j</sub> ℓ<sub>j</sub>(a).',
      axTitle: 'Checks with your judgments',
      ax: [['Reciprocal', 'a<sub>ji</sub> = 1 / a<sub>ij</sub> in every matrix', rec ? 'yes' : 'no', rec], ['λ<sub>max</sub> ≥ n', 'Perron–Frobenius, for the criteria matrix', `${f4(st.ec.lam)} ≥ ${n}`, st.ec.lam >= n - 1e-9], ['Criteria consistent enough', 'CR ≤ 0.10 (Saaty)', f3(st.ec.CR), st.ec.CR <= 0.1 + 1e-12], ['Priorities sum to 1', 'Σ P(a) = 1', fmtN(sum(st.s), 6), Math.abs(sum(st.s) - 1) < 1e-9]],
      der: [
        { h: 'Criteria priorities from their matrix', li: [`Column sums of A: ${cs.map(f3).join(', ')}.`, `Quick approximation (average of the normalised columns): ${approx.map(f3).join(', ')}.`, `Power iteration w ← A w / Σ (A w) until it settles: <b>${st.ec.ew.map(f3).join(', ')}</b>.`, ...(p.how === 'gm' ? [`Row geometric means, normalised (used here): <b>${st.ec.w.map(f3).join(', ')}</b>; geometric consistency index ${f3(st.ec.gci)} (limit ${GCI_T(n)}).`] : []), `λ<sub>max</sub> = mean of (A w)<sub>i</sub> / w<sub>i</sub> = mean(${Aw.map((v, i) => f3(v / st.ec.ew[i])).join(', ')}) = ${f4(st.ec.lam)}.`, `CI = (${f4(st.ec.lam)} − ${n}) / ${n - 1} = ${f4(st.ec.CI)}; RI(${n}) = ${st.ec.RI}; CR = <b>${f4(st.ec.CR)}</b>.`] },
        { h: `Global priority of ${esc(P.alts[top])}`, li: [...P.crit.map((c, j) => `${esc(c.n)}: ${f3(st.ec.w[j])} × ${f3(st.L[j][top])} = ${f4(st.ec.w[j] * st.L[j][top])}`), `Sum${p.mode === 'ideal' ? ' (before rescaling)' : ''} = <b>${f4(sum(range(n).map((j) => st.ec.w[j] * st.L[j][top])))}</b>.`] },
      ],
      ex: [['Choosing a site, a supplier or a policy with a hierarchy of goal, criteria and sub-criteria', 'Asking “how important is price?” on its own: AHP only ever compares two things'], ['The judgments of a group combined by the geometric mean of each cell (Aczél and Saaty, 1983)', 'Criteria that depend on each other (use the network process, ANP)']],
    };
  },
  csv(st) { const P = pb('m'); return ['alternative,' + P.crit.map((c) => `"${c.n} (local)"`).join(',') + ',global,rank', ...P.alts.map((a, i) => `"${a}",${range(st.n).map((j) => st.L[j][i].toFixed(6)).join(',')},${st.s[i].toFixed(6)},${st.r[i]}`), 'weight,' + st.ec.w.map((v) => v.toFixed(6)).join(',') + ',,'].join('\n'); },
});

/* ---------- consistency and its repair ---------- */
function pairsByError(M, w) { const out = []; for (let i = 0; i < M.length; i++) for (let j = i + 1; j < M.length; j++) out.push({ i, j, e: Math.abs(Math.log((M[i][j] * w[j]) / w[i])), sug: MC.snap(w[i] / w[j]) }); return out.sort((a, b) => b.e - a.e); }
const errCol = (e) => (e < Math.log(1.6) ? COL.ok : e < Math.log(2.6) ? COL.warn : COL.bad);
const RI_MC = {};
function riMC(n) {
  if (RI_MC[n] !== undefined) return RI_MC[n];
  const rng = makeRng(11 + n), N = n > 7 ? 160 : 320; let s = 0;
  for (let t = 0; t < N; t++) { const M = range(n).map(() => new Array(n).fill(1)); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const v = MC.SAATY[Math.min(16, Math.floor(rng.uni(0, 17)))]; M[i][j] = v; M[j][i] = 1 / v; } s += MC.eig(M).CI; }
  return (RI_MC[n] = s / N);
}
scene({
  id: 'ahpcons', fam: 'ahp', name: 'Consistency and its repair', title: 'How consistent are the judgments, and which one to revise?',
  kind: 'm', ed: ['dir'], wts: false,
  blurb: 'If A is twice as important as B and B three times as important as C, consistency demands that A be six times C. Real judgments are never perfectly consistent. Saaty’s <b>consistency ratio</b> compares the inconsistency (λ<sub>max</sub> − n)/(n − 1) with that of random matrices and accepts CR ≤ 0.10. When it is higher, the judgment that disagrees most with the priorities, the largest a<sub>ij</sub> w<sub>j</sub> / w<sub>i</sub> or its inverse, is the first to revisit (Harker, 1987; Saaty, 2003).',
  params: [MATP, { k: 'thr', l: 'Target CR', t: 'num', min: 0.02, max: 0.2, step: 0.01, def: 0.1 }],
  anim: 'step', rate: 1,
  edx: ahpEdx, edAct: ahpEdAct,
  objTitle: 'Use the result', extra: () => '<button class="btn sm" data-act="use" title="Write the revised judgments back into the matrix in Fig. 2">Use the revised judgments</button>',
  act(a, st) {
    if (a !== 'use') return;
    const P = pb('m'), M = st.M.map((r) => r.slice());
    if (st.k === 'C') P.ahp.C = M; else { if (!P.ahp.A) P.ahp.A = range(P.crit.length).map(() => null); P.ahp.A[st.k] = M; }
    pbTouch('m', 'struct'); toast(st.log.length ? `${st.log.length} judgment${st.log.length > 1 ? 's' : ''} revised` : 'The judgments were already consistent enough');
  },
  howto: 'Play to let the tool revise the worst judgment, one at a time, until the consistency ratio falls below the target. The bars are the judgments on a log scale (up: the row wins, down: the column wins); their colour says how far each one is from what the priorities imply. The revisions are only proposals: the button writes them back into your matrix.',
  hint: 'Bar height: the judgment on a log scale · colour: disagreement with the priorities',
  init(p) {
    const P = pb('m'), n = P.crit.length, k = matOf(p, n), X = ahpMats(P), M0 = (k === 'C' ? X.C : X.A[k]).map((r) => r.slice()), e = prio(M0);
    return { k, M0, M: M0.map((r) => r.slice()), e, e0: e, log: [], cr: [e.CR], sel: null };
  },
  step(st, p) {
    if (st.M.length < 3 || st.e.CR <= p.thr + 1e-12 || st.log.length >= 40) return false;
    const c = pairsByError(st.M, st.e.w).find((x) => Math.abs(Math.log(x.sug / st.M[x.i][x.j])) > 1e-9); if (!c) return false;
    const from = st.M[c.i][c.j]; st.M[c.i][c.j] = c.sug; st.M[c.j][c.i] = 1 / c.sug; const cr0 = st.e.CR; st.e = prio(st.M);
    st.log.push({ i: c.i, j: c.j, from, to: c.sug, cr0, cr: st.e.CR }); st.cr.push(st.e.CR);
    return st.e.CR > p.thr + 1e-12;
  },
  pick(st, p, id) { return matPick(p, id) || false; },
  hover3(st, p, id) { const P = pb('m'), m = /^p:(\d+):(\d+)/.exec(id || ''); if (!m) return ''; const i = +m[1], j = +m[2], nm = st.k === 'C' ? P.crit.map((c) => c.n) : P.alts, w = st.e.w; return `<b>${esc(nm[i])}</b> over <b>${esc(nm[j])}</b>: ${saWord(st.M[i][j])} · the priorities imply ${fmtN(w[i] / w[j], 3)} · off by a factor ${fmtN(Math.exp(Math.abs(Math.log((st.M[i][j] * w[j]) / w[i]))), 3)}`; },
  statement: (p, st) => { if (!st) return ''; return `CR ${f3(st.e0.CR)}${st.log.length ? ` → ${f3(st.e.CR)} after ${st.log.length} revision${st.log.length > 1 ? 's' : ''}` : ''} (target ${fmtN(p.thr, 2)})`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'The judgments as bars (log scale)', html: 'Judgment against what the priorities imply' },
    html: {
      render(st, p) {
        const P = pb('m'), nm = st.k === 'C' ? P.crit.map((c) => c.n) : P.alts, M = st.M, w = st.e.w, n = M.length;
        const cell = (v, i, j) => { if (i === j) return '<td class="dg">1</td>'; const e = Math.abs(Math.log((M[i][j] * w[j]) / w[i])), last = st.log.length && ((st.log[st.log.length - 1].i === i && st.log[st.log.length - 1].j === j) || (st.log[st.log.length - 1].i === j && st.log[st.log.length - 1].j === i)); return `<td class="v" style="background:${rgbCss(hexRGB(errCol(e)), 0.18 + Math.min(0.5, e * 0.35))}${last ? ';outline:2px solid ' + COL.orange : ''}" title="implied ${fmtN(w[i] / w[j], 3)}">${MC.sfmt(MC.snap(M[i][j]))}<br><span class="note2">${fmtN(w[i] / w[j], 2)}</span></td>`; };
        const mt = mtab(M, nm.map((x, i) => `${ldot(st.k === 'C' ? KC(i) : AC(i))}${esc(short(x, 16))}`), nm.map((x) => esc(short(x, 9))), { cell });
        const log = st.log.length ? `<ol class="steps">${st.log.map((x) => `<li>${esc(nm[x.i])} over ${esc(nm[x.j])}: ${MC.sfmt(MC.snap(x.from))} → <b>${MC.sfmt(x.to)}</b> · CR ${f3(x.cr0)} → ${f3(x.cr)}</li>`).join('')}</ol>` : `<p class="note2">${st.e.CR <= p.thr + 1e-12 ? 'Consistent enough: nothing to revise.' : 'Press Play or Step to revise the worst judgment.'}</p>`;
        return `${mt}<p class="note2">Each cell: your judgment, and below it the ratio w<sub>i</sub>/w<sub>j</sub> implied by the current priorities. Green: within a factor 1.6; amber: within 2.6; red: further apart. ${n < 3 ? 'With two items any judgment is consistent.' : ''}</p><h4 class="sec">Revisions</h4>${log}`;
      },
    } }),
  cam: () => { const P = pb('m'), n = matOf(CUR.p || {}, P.crit.length) === 'C' ? P.crit.length : P.alts.length; return camBars(n, n, 0.95); },
  ax3: null,
  d3(V, st, p) {
    const P = pb('m'), M = st.M, n = M.length, w = st.e.w; if (!V.setKey(mKey('ahpcons', st, p, st.log.length))) return;
    const nm = st.k === 'C' ? P.crit.map((c) => c.n) : P.alts, L9 = Math.log(9), last = st.log[st.log.length - 1];
    const LM = M.map((r, i) => r.map((v, j) => (i === j ? NaN : Math.log(v) / L9)));
    bars3(V, V.stat, LM, { rows: nm, cols: nm, H: 1.5, hi: 1, col: (i, j) => errCol(Math.abs(Math.log((M[i][j] * w[j]) / w[i]))), pick: (i, j) => `p:${i}:${j}`, rowCol: (i) => (st.k === 'C' ? KC(i) : AC(i)), colCol: (j) => (st.k === 'C' ? KC(j) : AC(j)), val: (i, j) => (i < j ? MC.sfmt(MC.snap(M[i][j])) + (last && last.i === i && last.j === j ? ' ✓' : '') : ''), base: true });
  },
  legend: () => swatches([[COL.ok, 'close to the priorities (within ×1.6)'], [COL.warn, 'within ×2.6'], [COL.bad, 'further apart']]),
  tiles(st, p) {
    const pr = st.M.length > 2 ? pairsByError(st.M, st.e.w)[0] : null;
    return [{ l: 'CR at the start', v: f3(st.e0.CR), s: st.e0.CR <= 0.1 + 1e-12 ? 'acceptable' : 'above 0.10' }, { l: 'CR now', v: f3(st.e.CR), s: st.e.CR <= p.thr + 1e-12 ? 'meets the target' : `target ${fmtN(p.thr, 2)}` }, { l: 'Judgments revised', v: String(st.log.length), s: `of ${(st.M.length * (st.M.length - 1)) / 2}` }, { l: 'Largest disagreement', v: pr ? '×' + fmtN(Math.exp(pr.e), 3) : '–', s: 'judgment against the implied ratio' }];
  },
  charts(st, p) { return { c1: { title: 'Consistency ratio after each revision', series: [{ name: 'CR', color: COL.blue, data: st.cr.map((v, k) => [k, v]), marks: true, w: 2.6 }, { name: 'target', color: COL.bad, data: [[0, p.thr], [Math.max(1, st.cr.length - 1), p.thr]], dash: '6 4', w: 1.4 }], xlab: 'revisions', ylab: 'CR' } }; },
  notes(st, p) {
    const P = pb('m'), nm = st.k === 'C' ? P.crit.map((c) => c.n) : P.alts, pr = st.M.length > 2 ? pairsByError(st.M0, st.e0.w)[0] : null;
    return `<p>${pr ? `In the original matrix the judgment that disagrees most is <b>${esc(nm[pr.i])} over ${esc(nm[pr.j])}</b> (${saWord(st.M0[pr.i][pr.j])}), while the priorities imply about ${fmtN(Math.exp(Math.log(st.e0.w[pr.i] / st.e0.w[pr.j])), 3)}. ` : ''}A revision proposed by the tool is a hint, not a correction: it may be the other judgments that are wrong, or the decision maker may simply hold intransitive views worth talking about. Change judgments only after reconsidering them.</p><p>The 0.10 threshold is a convention: Saaty suggested 0.05 for 3 × 3 and 0.08 for 4 × 4 matrices. Large matrices (more than 7 or 8 items) are hard to keep consistent, which is one reason to group criteria into a hierarchy.</p>`;
  },
  theory(st) {
    const n = st.M.length, ri = n > 2 ? riMC(n) : 0, Aw = mvec(st.M, st.e.ew);
    return {
      def: 'A reciprocal matrix is consistent when a<sub>ik</sub> = a<sub>ij</sub> a<sub>jk</sub> for all i, j, k; then a<sub>ij</sub> = w<sub>i</sub>/w<sub>j</sub> and λ<sub>max</sub> = n. Otherwise λ<sub>max</sub> > n and CI = (λ<sub>max</sub> − n)/(n − 1) measures the departure. The random index RI(n) is the mean CI of matrices whose upper half is drawn at random from the 1–9 scale; CR = CI / RI.',
      axTitle: 'Checks',
      ax: [['λ<sub>max</sub> ≥ n', 'with equality only for a consistent matrix', `${f4(st.e.lam)} ≥ ${n}`, st.e.lam >= n - 1e-9], ['RI is the CI of random matrices', `Monte Carlo for n = ${n}, against Saaty’s table`, n > 2 ? `simulated ${f3(ri)}, table ${MC.RI[n]}` : 'not defined for n ≤ 2', n > 2 ? Math.abs(ri - MC.RI[n]) < 0.09 : 'text'], ['Revisions help', 'each revision lowers the CR', st.log.length ? st.log.map((x) => `${f3(x.cr0)} → ${f3(x.cr)}`).join(', ') : 'none yet', st.log.length ? st.log.every((x) => x.cr <= x.cr0 + 1e-12) : 'text']],
      der: [{ h: `λ<sub>max</sub> and CR of the ${st.log.length ? 'revised' : 'current'} matrix`, li: [`Priorities (eigenvector): ${st.e.ew.map(f3).join(', ')}.`, `(A w)<sub>i</sub> / w<sub>i</sub>: ${Aw.map((v, i) => f3(v / st.e.ew[i])).join(', ')}; mean λ<sub>max</sub> = ${f4(st.e.lam)}.`, `CI = (${f4(st.e.lam)} − ${n}) / ${Math.max(1, n - 1)} = ${f4(st.e.CI)}; CR = ${f4(st.e.CI)} / ${st.e.RI} = <b>${f4(st.e.CR)}</b>.`] }],
      ex: [['“Safety 3 × comfort, comfort 2 × boot space, safety 6 × boot space”: consistent', '“Price 3 × safety, safety 3 × comfort, comfort 3 × price”: a cycle, CR far above 0.10'], ['Revising one judgment at a time with the decision maker', 'Letting software overwrite judgments until the CR passes']],
    };
  },
  csv(st) { const P = pb('m'), nm = st.k === 'C' ? P.crit.map((c) => c.n) : P.alts; return [',' + nm.map((x) => `"${x}"`).join(','), ...st.M.map((r, i) => `"${nm[i]}",${r.map((v) => MC.sfmt(MC.snap(v))).join(',')}`), '', 'priority,' + st.e.w.map((v) => v.toFixed(6)).join(','), 'CR,' + st.e.CR.toFixed(6)].join('\n'); },
});

/* ---------- the Analytic Network Process ---------- */
function anpBuild(P, beta) {
  const R = ahpRun(P, 'dist', 'eig'), n = R.n, m = R.m, N = 1 + n + m, W = range(N).map(() => new Array(N).fill(0));
  /* feedback: for each alternative, how its strengths spread over the criteria (its profile of local priorities) */
  const F = range(n).map((j) => range(m).map((i) => R.L[j][i] / (sum(range(n).map((q) => R.L[q][i])) || 1)));
  range(n).forEach((j) => (W[1 + j][0] = R.ec.w[j]));
  range(n).forEach((j) => range(m).forEach((i) => (W[1 + n + i][1 + j] = R.L[j][i])));
  range(m).forEach((i) => range(n).forEach((j) => (W[1 + j][1 + n + i] = (1 - beta) * R.ec.w[j] + beta * F[j][i])));
  return { R, F, W, N, n, m, beta };
}
/* the priorities read from the goal column of the averaged power (each cluster normalised) */
function anpRead(B, A) { const c = range(B.n).map((j) => A[1 + j][0]), a = range(B.m).map((i) => A[1 + B.n + i][0]); return { c: MC.wn(c), a: MC.wn(a) }; }
const avg2 = (A, B) => A.map((r, i) => r.map((v, j) => (v + B[i][j]) / 2));
function anpFixed(B) { let c = B.R.ec.w.slice(), a = []; for (let t = 0; t < 400; t++) { a = range(B.m).map((i) => sum(range(B.n).map((j) => B.R.L[j][i] * c[j]))); c = range(B.n).map((j) => (1 - B.beta) * B.R.ec.w[j] + B.beta * sum(range(B.m).map((i) => B.F[j][i] * a[i]))); } return { c: MC.wn(c), a: MC.wn(a) }; }
scene({
  id: 'anp', fam: 'ahp', name: 'The Analytic Network Process', title: 'ANP: when the alternatives feed back on the criteria',
  kind: 'm', ed: ['dir'], wts: false,
  blurb: 'A hierarchy assumes the importance of the criteria does not depend on the alternatives. Saaty’s <b>Analytic Network Process</b> (1996) drops that assumption: the elements form a network with feedback, their priorities are collected in a <b>supermatrix</b> whose columns sum to 1, and the final priorities are read from its <b>limit</b> as it is raised to higher and higher powers, a Markov chain on the network. Here the alternatives feed back on the criteria: what the available options are good at shifts weight towards those criteria.',
  params: [MATP, { k: 'beta', l: 'Feedback β (share of each alternative’s influence)', t: 'num', min: 0, max: 1, step: 0.05, def: 0.3 }],
  anim: 'step', rate: 2,
  edx: ahpEdx, edAct: ahpEdAct,
  howto: 'Each bar is one entry of the supermatrix raised to the power k (averaged over two powers, since the network alternates between the criteria and the alternatives). Play: as k grows every column becomes the same, the limit, and the goal column then holds the ANP priorities. Set β = 0 to get back the plain AHP result; raise it to let the alternatives pull the weights towards what they are good at.',
  hint: 'Rows and columns: goal, criteria, alternatives · bar height: entry of the averaged power',
  init(p) {
    const B = anpBuild(pb('m'), p.beta), W2 = mmul(B.W, B.W), A = avg2(B.W, W2);
    let Wk = B.W, Wk1 = W2, k = 1; for (; k < 400; k++) { const Wn = mmul(B.W, Wk1), d = Math.max(...Wn.flatMap((r, i) => r.map((v, j) => Math.abs(v - Wk[i][j])))); Wk = Wk1; Wk1 = Wn; if (d < 1e-12) break; }
    const lim = anpRead(B, avg2(Wk, Wk1));
    return { B, k: 1, Wk: B.W, Wk1: W2, A, hist: [anpRead(B, A).a], lim, kLim: k, fx: anpFixed(B), sel: null };
  },
  step(st) {
    const Wn = mmul(st.B.W, st.Wk1), A2 = avg2(st.Wk1, Wn), d = Math.max(...A2.flatMap((r, i) => r.map((v, j) => Math.abs(v - st.A[i][j]))));
    st.Wk = st.Wk1; st.Wk1 = Wn; st.A = A2; st.k++; st.hist.push(anpRead(st.B, A2).a);
    return d > 1e-7 && st.k < 200;
  },
  pick(st, p, id) { return matPick(p, id) || false; },
  hover3(st, p, id) { const m = /^c:(\d+):(\d+)/.exec(id || ''); if (!m) return ''; const nm = anpNames(), i = +m[1], j = +m[2]; return `from <b>${esc(nm[j])}</b> to <b>${esc(nm[i])}</b>: W = ${f4(st.B.W[i][j])} · averaged power k = ${st.k}: ${f4(st.A[i][j])}`; },
  statement: (p, st) => { if (!st) return ''; const P = pb('m'), o = MC.order(st.lim.a); return `ANP limit (β = ${fmtN(p.beta, 2)}): ${esc(P.alts[o[0]])} first with ${pct(st.lim.a[o[0]])} · power k = ${st.k}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'The supermatrix raised to the power k', html: 'Limit priorities against the hierarchy' },
    html: {
      render(st, p) {
        const P = pb('m'), B = st.B, now = anpRead(B, st.A), R = B.R, ra = MC.rank(st.lim.a), rh = MC.rank(R.s);
        const blk = `<table class="st mx bl"><tr><th>to ↓ · from →</th><th>Goal</th><th>Criteria</th><th>Alternatives</th></tr><tr><th>Goal</th><td>0</td><td>0</td><td>0</td></tr><tr><th>Criteria</th><td>w (AHP weights)</td><td>0</td><td>(1 − β) w + β F</td></tr><tr><th>Alternatives</th><td>0</td><td>L (local priorities)</td><td>0</td></tr></table>`;
        const ct = tab(['Criterion', 'AHP weight', `Now (k = ${st.k})`, 'ANP limit', 'Change'], P.crit.map((c, j) => [cn(P, j), `<span class="v">${pct(R.ec.w[j])}</span>`, `<span class="v">${pct(now.c[j])}</span>`, `<b class="v">${pct(st.lim.c[j])}</b>`, `<span class="v ${st.lim.c[j] >= R.ec.w[j] ? 'ok-t' : 'bad-t'}">${st.lim.c[j] >= R.ec.w[j] ? '+' : ''}${fmtN(100 * (st.lim.c[j] - R.ec.w[j]), 2)} pts</span>`]));
        const at = tab(['Alternative', 'AHP', 'ANP limit', 'Rank AHP → ANP'], MC.order(st.lim.a).map((i) => ({ cls: 'click' + (st.sel === i ? ' on' : ''), a: `data-alt="${i}"`, c: [an(P, i), `<span class="v">${pct(R.s[i])}</span>`, `<b class="v">${pct(st.lim.a[i])}</b>`, `<span class="v">${rh[i]} → ${ra[i]}</span>`] })));
        return `<h4>The supermatrix in blocks</h4>${blk}<p class="note2">F: for each alternative, its local priorities spread over the criteria (each column sums to 1). Every column of the supermatrix sums to 1.</p><h4 class="sec">Criteria</h4>${ct}<h4 class="sec">Alternatives</h4>${at}`;
      },
      click: (st, p, el) => selClick(st, el),
    } }),
  cam: () => { const P = pb('m'), N = 1 + P.crit.length + P.alts.length; return camBars(N, N, 0.82); },
  ax3: null,
  d3(V, st, p) {
    const P = pb('m'), B = st.B; if (!V.setKey(mKey('anp', st, p, st.k))) return;
    const nm = anpNames(), cl = (i) => (i === 0 ? ink2() : i <= B.n ? KC(i - 1) : AC(i - 1 - B.n));
    bars3(V, V.stat, st.A, { rows: nm, cols: nm, H: 2.4, col: (i) => cl(i), rowCol: cl, colCol: cl, pick: (i, j) => `c:${i}:${j}`, dim: (i) => st.sel !== null && i !== 1 + B.n + st.sel && i > B.n, ls: 1.05 });
  },
  legend: () => `${swatches([[ink2(), 'goal']])}${critLegend(pb('m'))}${altLegend(pb('m'))}`,
  tiles(st) {
    const P = pb('m'), R = st.B.R, oa = MC.order(st.lim.a), oh = MC.order(R.s), dj = st.lim.c.map((v, j) => Math.abs(v - R.ec.w[j])), j = dj.indexOf(Math.max(...dj));
    return [{ l: 'ANP winner', v: esc(P.alts[oa[0]]), s: `limit priority ${pct(st.lim.a[oa[0]])}` }, { l: 'AHP winner', v: esc(P.alts[oh[0]]), s: oa[0] === oh[0] ? 'the same' : 'the feedback changes the winner' }, { l: 'Largest weight shift', v: esc(P.crit[j].n), s: `${pct(R.ec.w[j])} → ${pct(st.lim.c[j])}` }, { l: 'Powers to converge', v: String(st.kLim), s: `now k = ${st.k}` }];
  },
  charts(st) {
    const P = pb('m'), R = st.B.R;
    return { c1: { title: 'Priorities of the alternatives in the goal column, power by power', series: P.alts.map((a, i) => ({ name: a, color: AC(i), data: st.hist.map((h, k) => [k + 1, h[i]]), marks: st.hist.length < 30, w: st.sel === i ? 3.4 : 2 })), xlab: 'power k', ylab: 'priority' },
      c2: { title: 'Criteria weights: hierarchy (thin) and network limit', svg: barsSVG(P.crit.flatMap((c, j) => [{ l: c.n + ' (ANP)', v: st.lim.c[j], c: KC(j), t: pct(st.lim.c[j]) }, { l: c.n + ' (AHP)', v: R.ec.w[j], c: KC(j), op: 0.35, t: pct(R.ec.w[j]) }]), { w: 560, pl: 150, rh: 16 }) } };
  },
  notes(st, p) {
    const P = pb('m'), R = st.B.R, dj = st.lim.c.map((v, j) => v - R.ec.w[j]), up = dj.indexOf(Math.max(...dj)), dn = dj.indexOf(Math.min(...dj));
    return `<p>With β = ${fmtN(p.beta, 2)}, ${pct(p.beta, 0)} of the influence of each alternative flows back to the criteria it is good at. The limit moves weight towards <b>${esc(P.crit[up].n)}</b> (${dj[up] >= 0 ? '+' : ''}${fmtN(100 * dj[up], 2)} points) and away from <b>${esc(P.crit[dn].n)}</b> (${fmtN(100 * dj[dn], 2)} points). Whether that is wanted is a judgment: in ANP the feedback should come from real questions (“for this alternative, which criterion matters more?”), not from a formula; here it is derived from the local priorities to show the mechanics.</p><p>The criteria–alternatives loop is periodic (it alternates between the two clusters), so the powers W<sup>k</sup> oscillate; their average over two consecutive powers (the Cesàro sum) converges. This is the case Saaty’s <i>SuperDecisions</i> software handles the same way.</p>`;
  },
  theory(st, p) {
    const B = st.B, W = B.W, cs = range(B.N).map((j) => sum(W.map((r) => r[j]))), b0 = anpFixed(anpBuild(pb('m'), 0)), d0 = Math.max(...b0.a.map((v, i) => Math.abs(v - B.R.s[i]))), dl = Math.max(...st.lim.a.map((v, i) => Math.abs(v - st.fx.a[i])));
    return {
      def: 'Number the elements goal, criteria c<sub>1</sub> … c<sub>n</sub>, alternatives a<sub>1</sub> … a<sub>m</sub>. The weighted supermatrix W has in column j the influence of element j on every element; each column sums to 1 (a column-stochastic matrix). Its powers W<sup>k</sup> collect influence along all paths of length k; the limit lim (1/2)(W<sup>k</sup> + W<sup>k+1</sup>) has identical columns, the ANP priorities. Here the limit satisfies c = (1 − β) w + β F a and a = L c.',
      axTitle: 'Checks with your problem',
      ax: [['Column-stochastic', 'every column of W sums to 1', cs.map((v) => fmtN(v, 4)).join(', '), cs.every((v) => Math.abs(v - 1) < 1e-9)], ['No feedback is AHP', 'β = 0 gives the distributive AHP result', `largest difference ${fmtN(d0, 2)}`, d0 < 1e-9], ['Limit = fixed point', 'the supermatrix limit solves the fixed-point equations', `largest difference ${fmtN(dl, 2)}`, dl < 1e-6], ['Converged', `after ${st.kLim} powers`, `now k = ${st.k}`, st.k >= st.kLim ? true : 'text']],
      der: [{ h: 'Reading the limit from the goal column', li: [`Averaged power k = ${st.k}: criteria part ${range(B.n).map((j) => f3(st.A[1 + j][0])).join(', ')}; alternatives part ${range(B.m).map((i) => f3(st.A[1 + B.n + i][0])).join(', ')}.`, 'Each cluster holds half of the mass; normalising each to 1 gives the priorities.', `Limit criteria weights: <b>${st.lim.c.map(f3).join(', ')}</b>.`, `Limit priorities of the alternatives: <b>${st.lim.a.map(f3).join(', ')}</b>.`] }],
      ex: [['Market share estimates, where the products shape which attributes buyers care about (Saaty’s classic validation)', 'A strict hierarchy with independent criteria: AHP is simpler and gives the same answer'], ['Clusters with inner dependence: criteria that reinforce one another', 'Feedback judgments made up rather than asked']],
    };
  },
  csv(st) { const nm = anpNames(); return [',' + nm.map((x) => `"${x}"`).join(','), ...st.B.W.map((r, i) => `"${nm[i]}",${r.map((v) => v.toFixed(6)).join(',')}`), '', 'limit criteria,' + st.lim.c.map((v) => v.toFixed(6)).join(','), 'limit alternatives,' + st.lim.a.map((v) => v.toFixed(6)).join(',')].join('\n'); },
});
function anpNames() { const P = pb('m'); return ['Goal', ...P.crit.map((c) => c.n), ...P.alts]; }

/* ---------- fuzzy AHP ---------- */
/* fuzzy weights as intervals with a triangle: items { l, lo, m, hi, d, c, t } */
function ivSVG(items, o = {}) {
  const W = o.w || 760, rh = o.rh || 26, pl = o.pl || 170, pr = 110, pt = 8, H = pt + items.length * rh + 26, hi = o.max ?? Math.max(...items.map((x) => x.hi)) * 1.04, X = (v) => pl + (v / hi) * (W - pl - pr);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img">`;
  for (const t of niceTicks(0, hi, 5)) s += `<line x1="${X(t)}" x2="${X(t)}" y1="${pt}" y2="${pt + items.length * rh}" class="gl"/><text x="${X(t)}" y="${pt + items.length * rh + 15}" text-anchor="middle" class="mt tick">${fmtN(t, 3)}</text>`;
  items.forEach((x, i) => {
    const y = pt + i * rh + rh / 2;
    s += `<text x="${pl - 8}" y="${y + 4}" text-anchor="end" class="mt bl">${esc(short(x.l, 24))}</text><polygon points="${X(x.lo)},${y + 8} ${X(x.m)},${y - 9} ${X(x.hi)},${y + 8}" fill="${x.c}" opacity=".3"/><line x1="${X(x.lo)}" x2="${X(x.hi)}" y1="${y + 8}" y2="${y + 8}" stroke="${x.c}" stroke-width="2.5"/><circle cx="${X(x.d)}" cy="${y + 2}" r="4" fill="${x.c}"/><text x="${X(x.hi) + 6}" y="${y + 6}" class="mt tick">${x.t}</text>`;
  });
  return s + '</svg>';
}
function fzRun(P, p) {
  const n = P.crit.length, k = matOf(p, n), X = ahpMats(P), M = k === 'C' ? X.C : X.A[k], Fz = MC.fahp(M, p.dl);
  const d = Fz.W.map((t) => (p.dz === 'grd' ? (t[0] + 4 * t[1] + t[2]) / 6 : (t[0] + t[1] + t[2]) / 3)), w = MC.wn(d), g = MC.gm(M), o = MC.order(w);
  /* possibility that the next in the ranking is at least as large as the one above it (Chang, 1996) */
  const poss = o.slice(1).map((b, q) => { const a = o[q], A = Fz.W[a], Bt = Fz.W[b]; return Bt[1] >= A[1] ? 1 : A[0] >= Bt[2] ? 0 : (A[0] - Bt[2]) / (Bt[1] - Bt[2] - (A[1] - A[0])); });
  return { k, M, Fz, d, w, g, o, poss, names: k === 'C' ? P.crit.map((c) => c.n) : P.alts, col: k === 'C' ? KC : AC, sel: null };
}
scene({
  id: 'fahp', fam: 'ahp', name: 'Fuzzy AHP', title: 'Fuzzy AHP: judgments as triangular fuzzy numbers',
  kind: 'm', ed: ['dir'], wts: false,
  blurb: 'A judgment of “3” is rarely meant as exactly 3. <b>Fuzzy AHP</b> replaces each judgment by a triangular fuzzy number (l, m, u), such as (2, 3, 4). <b>Buckley (1985)</b> takes the fuzzy geometric mean of each row and divides by their sum, so every item gets a fuzzy weight: a triangle that shows how firm the priority is. Chang’s extent analysis (1996) is more often used but can give a criterion zero weight for no good reason (Wang, Luo and Hua, 2008), so Buckley’s method is shown here.',
  params: [MATP, { k: 'dl', l: 'Fuzziness δ: each judgment a ± δ', t: 'num', min: 0, max: 3, step: 0.25, def: 1, live: true }, { k: 'dz', l: 'Defuzzify by', t: 'sel', o: [['cen', 'Centroid (l + m + u) / 3'], ['grd', 'Graded mean (l + 4m + u) / 6']], def: 'cen' }],
  edx: ahpEdx, edAct: ahpEdAct,
  howto: 'Each triangle is the fuzzy weight of one item of the matrix chosen in Fig. 2: it rises from the lowest plausible weight to the most plausible one and falls to the highest. The dot on the stem is the crisp (defuzzified) weight. Widen δ and watch the triangles overlap: where they overlap a lot, the ranking is not firm.',
  hint: 'Each triangle: one fuzzy weight (l, m, u) · stem: the defuzzified weight',
  init(p) { return fzRun(pb('m'), p); },
  update(st, p) { Object.assign(st, fzRun(pb('m'), p)); },
  pick(st, p, id) { return matPick(p, id) || selPick(st, id); },
  hover3(st, p, id) { const m = /^[ak]:(\d+)/.exec(id || ''); if (!m) return ''; const i = +m[1], t = st.Fz.W[i]; return `<b>${esc(st.names[i])}</b>: fuzzy weight (${f3(t[0])}, ${f3(t[1])}, ${f3(t[2])}) · crisp ${pct(st.w[i])} · AHP (geometric mean) ${pct(st.g[i])}`; },
  statement: (p, st) => { if (!st) return ''; const a = st.o[0]; return `fuzzy AHP (δ = ${fmtN(p.dl, 2)}): ${esc(st.names[a])} first with ${pct(st.w[a])} · possibility the 2nd is as large: ${st.poss.length ? pct(st.poss[0], 0) : '–'}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'Fuzzy weights as triangles', html: 'Fuzzy judgments, fuzzy means and weights' },
    html: {
      render(st, p) {
        const nm = st.names, n = nm.length, tf = (t) => `(${fmtN(t[0], 2)}, ${fmtN(t[1], 2)}, ${fmtN(t[2], 2)})`;
        const F = mtab(st.Fz.F.map((r) => r.map(() => 0)), nm.map((x, i) => `${ldot(st.col(i))}${esc(short(x, 14))}`), nm.map((x) => esc(short(x, 9))), { cell: (v, i, j) => `<td class="v" style="font-size:11px">${i === j ? '1' : tf(st.Fz.F[i][j])}</td>` });
        const rows = st.o.map((i, q) => [`${ldot(st.col(i))}${esc(nm[i])}`, `<span class="v">${tf(st.Fz.r[i])}</span>`, `<span class="v">${tf(st.Fz.W[i])}</span>`, `<b class="v">${pct(st.w[i])}</b>`, `<span class="v">${pct(st.g[i])}</span>`, q ? `<span class="v">${pct(st.poss[q - 1], 0)}</span>` : '']);
        return `<h4>Fuzzy judgments (δ = ${fmtN(p.dl, 2)})</h4>${F}<h4 class="sec">Fuzzy geometric means and weights</h4>${tab(['Item', 'r<sub>i</sub> = (Π l, Π m, Π u)<sup>1/n</sup>', 'Weight (l, m, u)', 'Crisp', 'AHP', 'Possibility ≥ the one above'], rows)}<p class="note2">n = ${n}. Weight = (l<sub>i</sub>/Σu, m<sub>i</sub>/Σm, u<sub>i</sub>/Σl); crisp = ${p.dz === 'grd' ? 'graded mean' : 'centroid'}, normalised. AHP: row geometric means of the crisp judgments (the case δ = 0).</p>`;
      },
    } }),
  cam: () => { const P = pb('m'), n = matOf(CUR.p || {}, P.crit.length) === 'C' ? P.crit.length : P.alts.length; return { th: -1.2, ph: 0.42, r: 8.5 + n * 0.75, tz: 0.6 }; },
  ax3: null,
  d3(V, st, p) {
    const n = st.names.length; if (!V.setKey(mKey('fahp', st, p, n))) return;
    const g = V.stat, hi = Math.max(...st.Fz.W.map((t) => t[2])) * 1.05, Wd = 7, X = (v) => -Wd / 2 + (Wd * v) / hi, H = 1.6, dy = 1.05, y0 = (-(n - 1) * dy) / 2, pk = st.k === 'C' ? 'k:' : 'a:';
    V.box(g, [0, 0, -0.03], [Wd + 1.2, n * dy + 0.6, 0.04], baseHex(), { opacity: 0.5 });
    for (const t of niceTicks(0, hi, 5)) { V.curve(g, [[X(t), y0 - 0.6, 0.01], [X(t), y0 + (n - 1) * dy + 0.5, 0.01]], ink3Hex(), { opacity: 0.35 }); V.label(g, fmtN(t, 2), [X(t), y0 - 0.85, 0], ink3(), { ui: true, size: 1.1 }); }
    st.Fz.W.forEach((t, i) => {
      const y = y0 + i * dy, c = hexN(st.col(i)), mu = (x) => (x <= t[1] ? (t[1] > t[0] ? (x - t[0]) / (t[1] - t[0]) : 1) : t[2] > t[1] ? (t[2] - x) / (t[2] - t[1]) : 1), dim = st.sel !== null && st.sel !== i;
      V.surface(g, (u, v) => { const x = t[0] + u * (t[2] - t[0]); return [X(x), y, v * H * mu(x)]; }, { nu: 40, nv: 2, color: c, opacity: dim ? 0.15 : 0.5 });
      V.curve(g, [[X(t[0]), y, 0], [X(t[1]), y, H], [X(t[2]), y, 0]], c, { r: 0.018 });
      const xd = X(st.d[i]), zd = H * clamp(mu(st.d[i]), 0, 1);
      V.cyl(g, [xd, y, 0], [xd, y, Math.max(0.05, zd)], 0.02, c, { opacity: 0.9 });
      V.ball(g, [xd, y, Math.max(0.05, zd)], 0.07, c, { pick: pk + i });
      V.ball(g, [X(st.g[i]), y, 0.02], 0.045, inkHex());
      V.card(g, [short(st.names[i], 16), pct(st.w[i])], [X(0) - 1.05, y, 0.3], { size: 0.95, color: st.col(i), border: st.col(i), pick: pk + i });
    });
  },
  legend: (st) => `${st ? swatches(st.names.map((x, i) => [st.col(i), esc(x)])) : ''}${swatches([[ink2(), 'small dot: crisp AHP weight (δ = 0), under each apex']])}`,
  tiles(st, p) {
    const a = st.o[0], t = st.Fz.W[a], sp = st.Fz.W.map((q) => q[2] - q[0]), wi = sp.indexOf(Math.max(...sp)), dd = Math.max(...st.w.map((v, i) => Math.abs(v - st.g[i])));
    return [{ l: 'First', v: esc(st.names[a]), s: `crisp ${pct(st.w[a])}` }, { l: 'Its fuzzy weight', v: `${f2(t[0])}–${f2(t[2])}`, s: `most plausible ${f3(t[1])}` }, { l: 'Possibility 2nd ≥ 1st', v: st.poss.length ? pct(st.poss[0], 0) : '–', s: st.poss.length ? esc(st.names[st.o[1]]) : '' }, { l: 'Largest change from AHP', v: fmtN(100 * dd, 2) + ' pts', s: `widest triangle: ${esc(st.names[wi])}` }];
  },
  charts(st) { return { c1: { title: 'Fuzzy weights (l, m, u) and the crisp weight', svg: ivSVG(st.o.map((i) => ({ l: st.names[i], lo: st.Fz.W[i][0], m: st.Fz.W[i][1], hi: st.Fz.W[i][2], d: st.d[i], c: st.col(i), t: `${pct(st.w[i])} (${f2(st.Fz.W[i][0])}–${f2(st.Fz.W[i][2])})` }))) } }; },
  notes(st, p) {
    const lo = st.poss.findIndex((v) => v > 0.5);
    return `<p>The fuzzy weights do not sum to exactly 1, and their supports overlap: ${lo >= 0 ? `the possibility that <b>${esc(st.names[st.o[lo + 1]])}</b> is at least as heavy as <b>${esc(st.names[st.o[lo]])}</b> is ${pct(st.poss[lo], 0)}, so their order is not firm` : 'every item is clearly ahead of the next one, so the order is firm even with this much fuzziness'}. With δ = 0 the triangles collapse to points and Buckley’s method becomes the geometric-mean AHP.</p><p>Critics (Saaty and Tran, 2007; Zhü, 2014) point out that AHP judgments are already approximate, so fuzzifying them adds parameters (δ, the defuzzification rule) without adding information. A sensitivity analysis on the crisp judgments tells much the same story.</p>`;
  },
  theory(st, p) {
    const n = st.names.length, F = st.Fz.F, ord = F.every((r) => r.every((t) => t[0] <= t[1] + 1e-12 && t[1] <= t[2] + 1e-12)), rec = F.every((r, i) => r.every((t, j) => Math.abs(t[0] * F[j][i][2] - 1) < 1e-9 && Math.abs(t[1] * F[j][i][1] - 1) < 1e-9));
    const z = MC.fahp(st.M, 0), dz = Math.max(...z.w.map((v, i) => Math.abs(v - st.g[i]))), r0 = F[0], i0 = st.o[0];
    return {
      def: 'A triangular fuzzy number ã = (l, m, u) has membership rising linearly from l to m and falling to u. Fuzzy judgments ã<sub>ij</sub>, with ã<sub>ji</sub> = (1/u, 1/m, 1/l). Buckley: r̃<sub>i</sub> = (ã<sub>i1</sub> ⊗ … ⊗ ã<sub>in</sub>)<sup>1/n</sup>, computed end by end; w̃<sub>i</sub> = r̃<sub>i</sub> ⊗ (r̃<sub>1</sub> ⊕ … ⊕ r̃<sub>n</sub>)<sup>−1</sup> = (l<sub>i</sub>/Σu, m<sub>i</sub>/Σm, u<sub>i</sub>/Σl). The crisp weights defuzzify each w̃<sub>i</sub> and normalise.',
      axTitle: 'Checks',
      ax: [['Ordered ends', 'l ≤ m ≤ u for every fuzzy judgment', ord ? 'yes' : 'no', ord], ['Fuzzy reciprocal', 'ã<sub>ji</sub> = (1/u<sub>ij</sub>, 1/m<sub>ij</sub>, 1/l<sub>ij</sub>)', rec ? 'yes' : 'no', rec], ['No fuzziness is AHP', 'δ = 0 gives the geometric-mean AHP weights', `largest difference ${fmtN(dz, 2)}`, dz < 1e-9], ['Crisp weights sum to 1', 'Σ w = 1', fmtN(sum(st.w), 6), Math.abs(sum(st.w) - 1) < 1e-9]],
      der: [{ h: `Row of ${esc(st.names[0])}`, li: [`Fuzzy judgments: ${r0.map((t) => `(${f2(t[0])}, ${f2(t[1])}, ${f2(t[2])})`).join(' · ')}.`, `Geometric mean of each end over ${n} entries: r̃ = (${f3(st.Fz.r[0][0])}, ${f3(st.Fz.r[0][1])}, ${f3(st.Fz.r[0][2])}).`, `Sums of the r̃: (${f3(sum(st.Fz.r.map((x) => x[0])))}, ${f3(sum(st.Fz.r.map((x) => x[1])))}, ${f3(sum(st.Fz.r.map((x) => x[2])))}); the fuzzy weight divides the low end by the high sum and vice versa: (${f3(st.Fz.W[0][0])}, ${f3(st.Fz.W[0][1])}, ${f3(st.Fz.W[0][2])}).`, `Defuzzified and normalised: <b>${pct(st.w[0])}</b>${i0 === 0 ? ' (the largest)' : ''}.`] }],
      ex: [['Judgments given as ranges by a panel (“between 2 and 4”)', 'Treating the fuzzy weights as probabilities'], ['Supplier and site selection under vague judgments', 'Chang’s extent analysis giving a criterion weight 0 although it was judged relevant']],
    };
  },
  csv(st) { return ['item,l,m,u,crisp,ahp', ...st.names.map((x, i) => `"${x}",${st.Fz.W[i].map((v) => v.toFixed(6)).join(',')},${st.w[i].toFixed(6)},${st.g[i].toFixed(6)}`)].join('\n'); },
});

addCases(
  { id: 'ahp-car', sid: 'ahp', pb: { m: 'car' }, p: { mat: 'C', how: 'eig', mode: 'dist' }, title: 'AHP for the family car', note: 'The criteria matrix holds fifteen judgments, such as “price is twice as important as running cost”. The judgments of the cars under each criterion follow the table; replace them with your own under the table in Fig. 2.' },
  { id: 'ahp-site', sid: 'ahp', pb: { m: 'site' }, p: { mat: '0', mode: 'dist' }, title: 'AHP for a wind farm', note: 'The five sites judged on the first criterion. Click another criterion in the hierarchy to see and edit its judgments.' },
  { id: 'ahp-rr', sid: 'ahp', pb: { m: 'car' }, prep: { m: (P) => { const o = MC.order(MC.ahpOf(P).s), i = o[1]; P.alts.push(P.alts[i] + ' (copy)'); P.X.push(P.X[i].slice()); P.ahp.A = null; } }, p: { mode: 'dist' }, xp: true, title: 'Rank reversal: add a copy', note: 'A copy of the SUV, the runner-up, has been added. In the distributive mode the copy halves the SUV’s share on every criterion, and the SUV falls from second to fourth, behind the Electric compact and the Estate, although nothing about those cars has changed. Switch the synthesis to Ideal: the original order comes back.' },
  { id: 'cons-car', sid: 'ahpcons', pb: { m: 'car' }, prep: { m: (P) => { const C = P.ahp.C; C[0][3] = 1 / 5; C[3][0] = 5; C[1][2] = 5; C[2][1] = 1 / 5; } }, p: { mat: 'C', thr: 0.1 }, play: true, title: 'Repairing inconsistent judgments', note: 'Two judgments of the criteria were turned around (boot space now beats price, running cost beats safety strongly). CR is far above 0.10; each step revises the judgment that disagrees most.' },
  { id: 'cons-alts', sid: 'ahpcons', pb: { m: 'supplier' }, prep: { m: (P) => { const M = MC.pairFromCol(P, 1); let best = null; for (let a = 0; a < M.length; a++) for (let b = a + 1; b < M.length; b++) { const e = Math.abs(Math.abs(Math.log(M[a][b])) - Math.log(4)); if (!best || e < best.e) best = { a, b, e }; } M[best.a][best.b] = 1 / M[best.a][best.b]; M[best.b][best.a] = 1 / M[best.b][best.a]; P.ahp.A = P.crit.map(() => null); P.ahp.A[1] = M; } }, p: { mat: '1', thr: 0.1 }, xp: true, title: 'A judgment entered the wrong way round', note: 'One judgment of the suppliers on defect rate was entered the wrong way round. Step through the repair: does the first revision find it?' },
  { id: 'anp-car', sid: 'anp', pb: { m: 'car' }, p: { beta: 0.3 }, play: true, title: 'ANP: feedback from the cars', note: 'Thirty per cent of each car’s influence flows back to the criteria it is good at. Play to raise the supermatrix to higher powers until its columns agree.' },
  { id: 'anp-strong', sid: 'anp', pb: { m: 'site' }, p: { beta: 0.8 }, xp: true, title: 'Strong feedback', note: 'With β = 0.8 the criteria weights are mostly set by what the sites are good at. Compare the limit with the AHP weights in the table, then set β = 0.' },
  { id: 'fahp-car', sid: 'fahp', pb: { m: 'car' }, p: { mat: 'C', dl: 1 }, title: 'Fuzzy weights for the family car', note: 'Every judgment of the criteria is taken as a ± 1. The triangles are the fuzzy weights; the stems the crisp weights.' },
  { id: 'fahp-wide', sid: 'fahp', pb: { m: 'car' }, p: { mat: 'C', dl: 2.5 }, xp: true, title: 'How much fuzziness can the ranking take?', note: 'With δ = 2.5 the triangles overlap heavily: read the possibility that each criterion is at least as heavy as the one above it.' },
);
