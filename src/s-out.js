/* =====================================================================
   Family: outranking. PROMETHEE I and II with the GAIA plane, ELECTRE I
   (concordance, discordance, kernel), ELECTRE III (credibility and
   distillation) and ELECTRE TRI (sorting into ordered categories)
   ===================================================================== */
const REL_T = { P: 'preferred', p: 'less preferred', I: 'indifferent', R: 'incomparable' };
function relTab(P, rel, o = {}) {
  const sym = { P: '≻', p: '≺', I: '∼', R: '‖' }, col = { P: COL.ok, p: COL.bad, I: COL.grey, R: COL.purple };
  return mtab(rel, P.alts.map((a, i) => an(P, i)), P.alts.map((a) => esc(short(a, 9))), { corner: o.corner || 'row vs column', cell: (v, i, j) => `<td class="v" style="color:${i === j ? 'inherit' : col[v]};font-weight:650" title="${esc(P.alts[i])} ${REL_T[v]} to ${esc(P.alts[j])}">${i === j ? '–' : sym[v]}</td>` });
}
const relLegend = '<span class="note2">≻ row preferred · ≺ column preferred · ∼ indifferent · ‖ incomparable</span>';

/* ---------- PROMETHEE ---------- */
scene({
  id: 'promethee', fam: 'out', name: 'PROMETHEE and GAIA', title: 'PROMETHEE: preference flows and the GAIA plane',
  kind: 'm', ed: ['dir', 'w', 'pf', 'q', 'p', 's'],
  blurb: 'Brans (1982) built <b>PROMETHEE</b> on pairwise comparisons: on each criterion a <b>preference function</b> turns the difference between two alternatives into a degree of preference between 0 and 1 (with an indifference threshold q and a preference threshold p). Weighted and summed, these give how strongly each alternative is preferred to the others (the positive flow φ⁺) and how strongly the others are preferred to it (the negative flow φ⁻). PROMETHEE I keeps both and allows incomparability; PROMETHEE II ranks by the net flow φ = φ⁺ − φ⁻. <b>GAIA</b> (Mareschal and Brans, 1988) shows the problem in the plane of its principal components.',
  params: [{ k: 'view', l: 'Picture', t: 'sel', o: [['gaia', 'GAIA: principal components of the flows'], ['flows', 'Net flow on each criterion (bars)']], def: 'gaia' }, { k: 'f', l: 'Criterion in the chart', t: 'sel', get o() { return critOpts(); }, def: '0' }],
  howto: 'Choose a preference function and its thresholds for each criterion in Fig. 2 (rows “Preference function”, q, p, s). In the GAIA view the alternatives are points, the criteria are axes (alternatives far along an axis are good on it; axes pointing the same way agree, opposite ways conflict) and the thick red stick is the direction of the weights: the further an alternative lies along it, the higher its net flow.',
  hint: 'Points: alternatives · thin arrows: criteria · red stick: the weights',
  init(p) { const P = pb('m'), R = MC.promethee(P); return Object.assign(R, { G: MC.gaia(R.U, R.w), sel: null }); },
  pick: (st, p, id) => selPick(st, id),
  hover3(st, p, id) { const P = pb('m'); let m = /^a:(\d+)/.exec(id || ''); if (m) { const i = +m[1]; return `<b>${esc(P.alts[i])}</b>: φ⁺ ${f3(st.fp[i])} · φ⁻ ${f3(st.fm[i])} · φ ${f3(st.phi[i])} (rank ${st.r[i]})`; } m = /^k:(\d+)/.exec(id || ''); if (m) { const j = +m[1]; return `<b>${esc(P.crit[j].n)}</b>: weight ${pct(st.w[j])} · ${MC.PFN.find((x) => x[0] === (P.crit[j].pf || 'usual'))[1]}`; } m = /^c:(\d+):(\d+)/.exec(id || ''); if (m) return `<b>${esc(P.alts[+m[1]])}</b> on ${esc(P.crit[+m[2]].n)}: unicriterion net flow ${f3(st.U[+m[1]][+m[2]])}`; return ''; },
  statement: (p, st) => { if (!st) return ''; const P = pb('m'), o = MC.order(st.phi); return `PROMETHEE II: ${o.map((i) => esc(P.alts[i])).join(' ≻ ')} · GAIA keeps ${pct(st.G.delta[0] + st.G.delta[1] + st.G.delta[2], 0)} of the information`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'The GAIA view', html: 'Flows, ranking and the PROMETHEE I relations' },
    html: {
      render(st, p) {
        const P = pb('m');
        return `${rankTab(P, st, { sh: 'Net flow φ', fmt: f3, extraH: ['φ⁺', 'φ⁻'], extra: (i) => [f3(st.fp[i]), f3(st.fm[i])], click: true })}<h4 class="sec">PROMETHEE I: the partial order</h4>${relTab(P, st.rel)}${relLegend}<p class="note2">a ≻ b in PROMETHEE I needs φ⁺(a) ≥ φ⁺(b) and φ⁻(a) ≤ φ⁻(b); when the two flows disagree the pair is incomparable.</p><h4 class="sec">Aggregated preference π(a, b)</h4>${mtab(st.pi, P.alts.map((a, i) => an(P, i)), P.alts.map((a) => esc(short(a, 9))), { skipDiag: true, lo: 0, hi: 1 })}`;
      },
      click: (st, p, el) => selClick(st, el),
    } }),
  cam: (p) => (p.view === 'flows' ? (() => { const P = pb('m'); return camBars(P.alts.length, P.crit.length); })() : { th: -0.9, ph: 0.85, r: 7.6, tz: 0 }),
  ax3: null,
  d3(V, st, p) {
    const P = pb('m'), n = P.crit.length; if (!V.setKey(mKey('promethee', st, p))) return;
    const g = V.stat;
    if (p.view === 'flows') { bars3(V, g, st.U, { rows: P.alts, cols: P.crit.map((c) => c.n), col: (i, j) => KC(j), dim: dimSel(st), pick: (i, j) => `c:${i}:${j}`, rowCol: (i) => AC(i), H: 1.4, hi: 1, val: (i, j) => (st.sel === i ? f2(st.U[i][j]) : '') }); return; }
    const L = 1.6, mxA = Math.max(1e-9, ...st.G.A.map((a) => norm(a))), sA = (1.45 * L) / mxA, K = st.G.K, kn = Math.max(1e-9, ...K.map((k) => norm(k)));
    const ax = ['PC1', 'PC2', 'PC3'].map((s, k) => `${s} ${pct(st.G.delta[k], 0)}`);
    V.segs(g, [-L, 0, 0, L, 0, 0, 0, -L, 0, 0, L, 0, 0, 0, -L, 0, 0, L], ink3Hex(), 0.4);
    V.disc(g, [0, 0, 0], L * 1.05, baseHex(), { opacity: 0.35 });
    ax.forEach((s, k) => V.label(g, s, [k === 0 ? L + 0.35 : 0, k === 1 ? L + 0.35 : 0, k === 2 ? L + 0.3 : 0], ink3(), { ui: true, size: 1.2 }));
    K.forEach((k, j) => { const e = vscale(k, (1.25 * L) / kn); V.arrow(g, [0, 0, 0], e, hexN(KC(j)), 0.014); V.label(g, short(P.crit[j].n, 14), vscale(e, 1.12), KC(j), { ui: true, size: 1.25 }); V.ball(g, e, 0.045, hexN(KC(j)), { pick: 'k:' + j }); });
    const wn = norm(st.w) || 1, stick = vscale(st.G.Wd, (1.5 * L) / wn);
    if (norm(stick) > 1e-6) { V.arrow(g, [0, 0, 0], stick, hexN(COL.bad), 0.03); V.label(g, 'π (weights)', vscale(stick, 1.13), COL.bad, { ui: true, size: 1.35 }); }
    st.G.A.forEach((a, i) => { const q = vscale(a, sA), on = st.sel === null || st.sel === i; V.node(g, q, on ? 0.11 : 0.07, hexN(AC(i)), { pick: 'a:' + i, glow: st.r[i] === 1, glowR: 2.4, opacity: on ? 1 : 0.35 }); V.card(g, [short(P.alts[i], 14), `φ ${f2(st.phi[i])}`], vadd(q, [0, 0, 0.36]), { size: 1.1, color: AC(i), border: AC(i), pick: 'a:' + i }); });
  },
  legend: (st, p) => `${p && p.view === 'flows' ? critLegend(pb('m')) : altLegend(pb('m'))}${p && p.view === 'flows' ? '' : swatches([[COL.bad, 'decision stick π']])}`,
  tiles(st) { const P = pb('m'), o = MC.order(st.phi), nR = st.rel.flat().filter((x) => x === 'R').length / 2; return [{ l: 'PROMETHEE II winner', v: esc(P.alts[o[0]]), s: `net flow ${f3(st.phi[o[0]])}` }, { l: 'Incomparable pairs', v: String(nR), s: 'in PROMETHEE I' }, { l: 'GAIA information', v: pct(st.G.delta[0] + st.G.delta[1], 0), s: `in the first plane (${pct(st.G.delta[0] + st.G.delta[1] + st.G.delta[2], 0)} in 3-D)` }, { l: 'Σ φ', v: fmtN(sum(st.phi), 3), s: 'net flows always sum to 0' }]; },
  charts(st, p) {
    const P = pb('m'), j = cj(p, 'f', P.crit.length), c = P.crit[j], col = MC.col(P.X, j), rg = Math.max(...col) - Math.min(...col) || 1, ds = range(61).map((q) => (q / 60) * rg * 1.05);
    return { c1: { title: 'Net flows (PROMETHEE II)', svg: barsSVG(MC.order(st.phi).map((i) => ({ l: P.alts[i], v: st.phi[i], c: AC(i), t: f3(st.phi[i]) }))) },
      c2: { title: `Preference function of ${c.n}: ${MC.PFN.find((x) => x[0] === (c.pf || 'usual'))[1]}`, series: [{ name: 'P(d)', color: KC(j), data: ds.map((d) => [d, MC.pref(d, c)]), w: 2.6 }], xlab: `difference d${c.u ? ' (' + c.u + ')' : ''}`, ylab: 'preference' } };
  },
  notes(st) {
    const P = pb('m'), o = MC.order(st.phi), K = st.G.K, n = P.crit.length; let best = null;
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const cs = dot(K[a], K[b]) / ((norm(K[a]) * norm(K[b])) || 1); if (!best || cs < best.cs) best = { a, b, cs }; }
    return `<p>${esc(P.alts[o[0]])} has the highest net flow. ${best && best.cs < -0.3 ? `In GAIA the axes of <b>${esc(P.crit[best.a].n)}</b> and <b>${esc(P.crit[best.b].n)}</b> point in nearly opposite directions: these criteria conflict, and no alternative is good on both.` : 'No two criteria are in strong conflict in the GAIA view.'} ${st.G.delta[0] + st.G.delta[1] < 0.6 ? 'The first plane keeps little of the information, so read GAIA with care (turn the 3-D view to see the third component).' : ''}</p><p>The thresholds carry meaning: a difference below q is not worth noticing, one above p is a clear preference. Unlike a weighted sum, PROMETHEE never adds a cost in dollars to a score in points; it adds only degrees of preference.</p>`;
  },
  theory(st) {
    const P = pb('m'), m = P.alts.length, top = MC.order(st.phi)[0], sp = Math.abs(sum(st.phi)), pir = st.pi.every((r, a) => r.every((v, b) => v >= -1e-12 && v + st.pi[b][a] <= 1 + 1e-9)), uok = Math.max(...st.phi.map((v, i) => Math.abs(v - sum(st.U[i].map((u, j) => st.w[j] * u))))) < 1e-9;
    return {
      def: 'For criterion j, d<sub>j</sub>(a, b) = (g<sub>j</sub>(a) − g<sub>j</sub>(b)) × direction and P<sub>j</sub>(a, b) = F<sub>j</sub>(d<sub>j</sub>) ∈ [0, 1]. π(a, b) = Σ<sub>j</sub> w<sub>j</sub> P<sub>j</sub>(a, b); φ⁺(a) = (1/(m − 1)) Σ<sub>b</sub> π(a, b), φ⁻(a) = (1/(m − 1)) Σ<sub>b</sub> π(b, a), φ(a) = φ⁺(a) − φ⁻(a). The unicriterion flows φ<sub>j</sub>(a) decompose φ(a) = Σ<sub>j</sub> w<sub>j</sub> φ<sub>j</sub>(a), and GAIA is the principal component analysis of the matrix (φ<sub>j</sub>(a)).',
      axTitle: 'Checks with your problem',
      ax: [['Net flows sum to 0', 'Σ φ(a) = 0', fmtN(sum(st.phi), 3), sp < 1e-9], ['π is a degree', '0 ≤ π(a, b) and π(a, b) + π(b, a) ≤ 1', pir ? 'yes' : 'no', pir], ['Decomposition', 'φ(a) = Σ w<sub>j</sub> φ<sub>j</sub>(a)', uok ? 'holds' : 'fails', uok], ['Flows bounded', '−1 ≤ φ ≤ 1', st.phi.every((v) => v >= -1 - 1e-12 && v <= 1 + 1e-12) ? 'yes' : 'no', st.phi.every((v) => v >= -1 - 1e-12 && v <= 1 + 1e-12)]],
      der: [{ h: `Flows of ${esc(P.alts[top])}`, li: [...P.alts.map((a, b) => (b === top ? '' : `π(${esc(P.alts[top])}, ${esc(a)}) = ${f3(st.pi[top][b])}; π(${esc(a)}, ${esc(P.alts[top])}) = ${f3(st.pi[b][top])}`)).filter(Boolean), `φ⁺ = ${f3(sum(st.pi[top]))} / ${m - 1} = ${f4(st.fp[top])}; φ⁻ = ${f4(st.fm[top])}; φ = <b>${f4(st.phi[top])}</b>.`] }],
      ex: [['Choosing among energy projects with real thresholds (a 2% cost difference is not noticed)', 'Rank reversal: removing an alternative can swap two others in PROMETHEE II'], ['Visual decision support: GAIA shows the conflicts at a glance', 'Thresholds chosen without thinking about the units']],
    };
  },
  csv(st) { const P = pb('m'); return ['alternative,phi_plus,phi_minus,phi,rank,' + P.crit.map((c) => `"flow ${c.n}"`).join(','), ...P.alts.map((a, i) => `"${a}",${st.fp[i].toFixed(6)},${st.fm[i].toFixed(6)},${st.phi[i].toFixed(6)},${st.r[i]},${st.U[i].map((v) => v.toFixed(6)).join(',')}`)].join('\n'); },
});

/* ---------- ELECTRE I ---------- */
scene({
  id: 'electre1', fam: 'out', name: 'ELECTRE I', title: 'ELECTRE I: concordance, discordance and the kernel',
  kind: 'm', ed: ['dir', 'w'],
  blurb: 'Roy’s <b>ELECTRE I</b> (1968), the first outranking method, asks a pairwise question: is there enough reason to say that a is <b>at least as good as</b> b? Enough criteria (by weight) must agree, the <b>concordance</b> C(a, b) ≥ ĉ, and no criterion may object too strongly, the <b>discordance</b> D(a, b) ≤ d̂. The result is a graph, not a ranking. Its <b>kernel</b> is the smallest set of alternatives that outranks everything outside it: the short list to study further.',
  params: [{ k: 'cT', l: 'Concordance threshold ĉ', t: 'num', min: 0.5, max: 1, step: 0.01, def: 0.6, live: true }, { k: 'dT', l: 'Discordance threshold d̂', t: 'num', min: 0, max: 1, step: 0.01, def: 0.7, live: true }],
  howto: 'Each arrow a → b says “a outranks b”. Raise the concordance threshold or lower the discordance threshold and arrows disappear; the kernel (glowing) grows. Nodes stand higher the more alternatives they outrank. Click an alternative to see its row of concordances and discordances.',
  hint: 'Arrows: “outranks” · glowing: the kernel · height: out-degree − in-degree',
  init(p) { return Object.assign(MC.electre1(pb('m'), p.cT, p.dT), { sel: null }); },
  update(st, p) { Object.assign(st, MC.electre1(pb('m'), p.cT, p.dT)); },
  pick: (st, p, id) => selPick(st, id),
  hover3(st, p, id) { const P = pb('m'), m = /^a:(\d+)/.exec(id || ''); if (!m) return ''; const i = +m[1]; return `<b>${esc(P.alts[i])}</b>: outranks ${st.outd[i]}, outranked by ${st.ind[i]}${st.kern.set.includes(i) ? ' · in the kernel' : ''}`; },
  statement: (p, st) => { if (!st) return ''; const P = pb('m'); return `ĉ = ${fmtN(p.cT, 2)}, d̂ = ${fmtN(p.dT, 2)}: kernel {${st.kern.set.map((i) => esc(P.alts[i])).join(', ') || '∅'}}${st.kern.open.length ? ' (a cycle leaves some undecided)' : ''}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'The outranking graph', html: 'Concordance and discordance' },
    html: {
      render(st, p) {
        const P = pb('m'), rn = P.alts.map((a, i) => an(P, i)), cn2 = P.alts.map((a) => esc(short(a, 9)));
        const cell = (M, ok) => (v, i, j) => `<td class="v" style="${i === j ? '' : ok(v) ? 'background:' + rgbCss(hexRGB(COL.ok), 0.25) : ''}${st.sel === i ? ';font-weight:700' : ''}">${i === j ? '–' : f2(v)}</td>`;
        return `<h4>Concordance C(a, b): weight of the criteria on which a is at least as good</h4>${mtab(st.C, rn, cn2, { cell: cell(st.C, (v) => v >= p.cT - 1e-12) })}<h4 class="sec">Discordance D(a, b): largest shortfall of a, as a share of the range</h4>${mtab(st.D, rn, cn2, { cell: cell(st.D, (v) => v <= p.dT + 1e-12) })}<p class="note2">Green: the test passes. a outranks b when both cells pass. Kernel: <b>${st.kern.set.map((i) => esc(P.alts[i])).join(', ') || '∅'}</b>.</p>`;
      },
      click: (st, p, el) => { const tr = el.closest('tr'); if (!tr || !tr.parentNode) return false; const i = [...tr.parentNode.children].indexOf(tr) - 1; if (i < 0) return false; st.sel = st.sel === i ? null : i; return true; },
    } }),
  cam: () => ({ th: -1.25, ph: 0.62, r: 9.5, tz: 0.4 }),
  ax3: null,
  d3(V, st, p) {
    const P = pb('m'), m = P.alts.length; if (!V.setKey(mKey('electre1', st, p, `${p.cT}|${p.dT}`))) return;
    const pos = layoutCircle(m, 2.7, 0).map((q, i) => [q[0], q[1], 0.35 * (st.outd[i] - st.ind[i]) + 1]), E = [];
    V.disc(V.stat, [0, 0, -0.02], 3.4, baseHex(), { opacity: 0.45 });
    for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) if (st.S[a][b]) { const on = st.sel === null || st.sel === a || st.sel === b; E.push([a, b, hexN(AC(a)), { w: 0.022, op: on ? 0.9 : 0.15, lift: 0.35 }]); }
    graph3(V, V.stat, pos.map((q, i) => ({ p: q, c: hexN(AC(i)), lab: short(P.alts[i], 16), sub: st.kern.set.includes(i) ? 'kernel' : `out ${st.outd[i]} · in ${st.ind[i]}`, pick: 'a:' + i, r: 0.2, glow: st.kern.set.includes(i), ring: st.sel === i ? hexN(COL.orange) : undefined })), E, { nr: 0.2, ls: 1.2 });
    pos.forEach((q) => V.curve(V.stat, [[q[0], q[1], 0], [q[0], q[1], q[2] - 0.2]], ink3Hex(), { opacity: 0.35, dash: 0.06 }));
  },
  legend: () => `${altLegend(pb('m'))}${swatches([[COL.gold, 'glow: kernel']])}`,
  tiles(st, p) { const P = pb('m'), arcs = st.S.flat().filter(Boolean).length; return [{ l: 'Kernel', v: st.kern.set.map((i) => esc(short(P.alts[i], 12))).join(', ') || '∅', s: `${st.kern.set.length} of ${P.alts.length}` }, { l: 'Outranking arcs', v: String(arcs), s: `of ${P.alts.length * (P.alts.length - 1)} possible` }, { l: 'Undecided', v: String(st.kern.open.length), s: st.kern.open.length ? 'a cycle in the graph' : 'none' }, { l: 'Most outranking', v: esc(P.alts[st.outd.indexOf(Math.max(...st.outd))]), s: `outranks ${Math.max(...st.outd)}` }]; },
  charts(st, p) { const P = pb('m'), cs = range(26).map((q) => 0.5 + q / 50), R = cs.map((c) => MC.electre1(P, c, p.dT)); return { c1: { title: `Kernel size and number of arcs as ĉ rises (d̂ = ${fmtN(p.dT, 2)})`, series: [{ name: 'kernel size', color: COL.gold, data: cs.map((c, q) => [c, R[q].kern.set.length]), w: 2.6, marks: true }, { name: 'arcs', color: COL.blue, data: cs.map((c, q) => [c, R[q].S.flat().filter(Boolean).length]), w: 2 }, { name: 'now', color: ink3(), data: [[p.cT, 0], [p.cT, P.alts.length * (P.alts.length - 1)]], dash: '4 4', w: 1.2 }], xlab: 'concordance threshold', ylab: 'count' } }; },
  notes(st, p) { const P = pb('m'); return `<p>The kernel {${st.kern.set.map((i) => esc(P.alts[i])).join(', ') || '∅'}} is not a ranking: its members may be incomparable to each other, and ELECTRE I says only that every alternative outside it is outranked by one inside. Strict thresholds give few arcs and a large kernel (little is ruled out); loose ones risk cycles, in which case no kernel exists and Roy merged the alternatives of a cycle into one.</p><p>The discordance test is non-compensatory: one very bad criterion vetoes the outranking however good the others are.</p>`; },
  theory(st, p) {
    const P = pb('m'), K = st.kern.set, indep = K.every((a) => K.every((b) => !st.S[a][b])), ext = range(P.alts.length).filter((b) => !K.includes(b)).every((b) => K.some((a) => st.S[a][b])), i = st.sel ?? MC.order(st.s)[0];
    return {
      def: 'C(a, b) = Σ { w<sub>j</sub> : g<sub>j</sub>(a) ≥ g<sub>j</sub>(b) }; D(a, b) = max<sub>j</sub> (g<sub>j</sub>(b) − g<sub>j</sub>(a))⁺ / range<sub>j</sub>. a S b ⇔ C(a, b) ≥ ĉ and D(a, b) ≤ d̂. A kernel K is <b>internally stable</b> (no member outranks another) and <b>externally stable</b> (every non-member is outranked by a member); a graph without cycles has exactly one kernel.',
      axTitle: 'Checks',
      ax: [['Internally stable', 'no member of the kernel outranks another', indep ? 'yes' : 'no', indep], ['Externally stable', 'every outsider is outranked by a member', ext ? 'yes' : 'no', st.kern.open.length ? 'text' : ext], ['Concordance in [0, 1]', '0 ≤ C ≤ 1', 'yes', st.C.flat().every((v) => v >= -1e-12 && v <= 1 + 1e-12)]],
      der: [{ h: `Row of ${esc(P.alts[i])}`, li: P.alts.map((b, k) => (k === i ? '' : `vs ${esc(b)}: C = ${f3(st.C[i][k])} ${st.C[i][k] >= p.cT - 1e-12 ? '≥' : '<'} ${fmtN(p.cT, 2)}, D = ${f3(st.D[i][k])} ${st.D[i][k] <= p.dT + 1e-12 ? '≤' : '>'} ${fmtN(p.dT, 2)} → ${st.S[i][k] ? '<b>outranks</b>' : 'does not outrank'}`)).filter(Boolean) }],
      ex: [['A first screening of many projects to a short list', 'A complete ranking: ELECTRE I does not give one'], ['Criteria on ordinal scales where adding scores makes no sense', 'Thresholds tuned until the kernel holds the favourite']],
    };
  },
  csv(st) { const P = pb('m'); return ['a,b,concordance,discordance,outranks', ...P.alts.flatMap((a, i) => P.alts.map((b, k) => (i === k ? null : `"${a}","${b}",${st.C[i][k].toFixed(6)},${st.D[i][k].toFixed(6)},${st.S[i][k] ? 1 : 0}`)).filter(Boolean))].join('\n'); },
});

/* ---------- ELECTRE III ---------- */
scene({
  id: 'electre3', fam: 'out', name: 'ELECTRE III', title: 'ELECTRE III: credibility, thresholds and distillation',
  kind: 'm', ed: ['dir', 'w', 'q', 'p', 'v'],
  blurb: 'ELECTRE III (Roy, 1978) makes outranking a matter of degree. With an indifference threshold q, a preference threshold p and a <b>veto</b> v on each criterion, it computes the <b>credibility</b> σ(a, b) ∈ [0, 1] of “a is at least as good as b”: the concordance, cut down by any criterion that strongly disagrees. Two <b>distillations</b>, one from the top and one from the bottom, then build two complete pre-orders; where they disagree the final order leaves alternatives incomparable.',
  params: [{ k: 'al', l: 'Distillation α in s(λ) = αλ + β', t: 'num', min: -0.3, max: 0, step: 0.01, def: -0.15 }, { k: 'be', l: 'Distillation β', t: 'num', min: 0, max: 0.5, step: 0.01, def: 0.3 }],
  howto: 'Set the thresholds in Fig. 2: q (differences that do not matter), p (a clear preference) and v (a veto: a difference so large that no outranking is credible). Each bar is σ(a, b) for row a over column b; tall bars are credible outrankings. The tables give the descending and ascending distillations and the final partial order.',
  hint: 'Bar height: credibility σ(a, b) · rows outrank columns',
  init(p) { return Object.assign(MC.electre3(pb('m'), p.al, p.be), { sel: null }); },
  pick: (st, p, id) => selPick(st, id),
  hover3(st, p, id) { const P = pb('m'), m = /^c:(\d+):(\d+)/.exec(id || ''); if (!m) return ''; const a = +m[1], b = +m[2]; if (a === b) return ''; const c = st.Cr[a][b]; return `<b>${esc(P.alts[a])}</b> S <b>${esc(P.alts[b])}</b>: concordance ${f3(c.C)} · credibility ${f3(c.s)}${c.d.some((d) => d > c.C) ? ' · cut by discordance on ' + P.crit.filter((_, j) => c.d[j] > c.C).map((x) => esc(x.n)).join(', ') : ''}`; },
  statement: (p, st) => { if (!st) return ''; const P = pb('m'), cls = (L) => L.map((c) => c.map((i) => esc(P.alts[i])).join(' ∼ ')).join(' ≻ '); return `descending: ${cls(st.dd)}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'Credibility σ(a, b)', html: 'Distillations and the final partial order' },
    html: {
      render(st, p) {
        const P = pb('m'), cls = (L) => `<ol class="steps">${L.map((c) => `<li>${c.map((i) => an(P, i)).join(' ∼ ')}</li>`).join('')}</ol>`;
        const rows = MC.order(st.s, false).map((i) => ({ cls: 'click' + (st.sel === i ? ' on' : ''), a: `data-alt="${i}"`, c: [an(P, i), `<span class="v">${st.r1[i]}</span>`, `<span class="v">${st.r2[i]}</span>`, `<b class="v">${fmtN(st.s[i], 3)}</b>`] }));
        return `<div class="f2row" style="gap:16px"><div><h4>Descending distillation (from the best)</h4>${cls(st.dd)}</div><div><h4>Ascending distillation (from the worst)</h4>${cls(st.da)}</div></div>${tab(['Alternative', 'Descending', 'Ascending', 'Median rank'], rows)}<h4 class="sec">Final partial order</h4>${relTab(P, st.rel)}${relLegend}`;
      },
      click: (st, p, el) => selClick(st, el),
    } }),
  cam: () => { const P = pb('m'); return camBars(P.alts.length, P.alts.length); },
  ax3: null,
  d3(V, st, p) {
    const P = pb('m'); if (!V.setKey(mKey('electre3', st, p))) return;
    const M = st.sig.map((r, a) => r.map((v, b) => (a === b ? NaN : v)));
    bars3(V, V.stat, M, { rows: P.alts, cols: P.alts, hi: 1, H: 2, col: (a, b) => (st.sig[a][b] >= 0.7 ? COL.ok : st.sig[a][b] >= 0.4 ? COL.warn : COL.grey), rowCol: (i) => AC(i), colCol: (j) => AC(j), pick: (a, b) => `c:${a}:${b}`, dim: (a) => st.sel !== null && a !== st.sel, val: (a, b) => (st.sel === a ? f2(st.sig[a][b]) : '') });
  },
  legend: () => swatches([[COL.ok, 'σ ≥ 0.7'], [COL.warn, '0.4 ≤ σ < 0.7'], [COL.grey, 'σ < 0.4']]),
  tiles(st) { const P = pb('m'), nR = st.rel.flat().filter((x) => x === 'R').length / 2, vetoes = st.Cr.flat().filter((c) => c && c.s < c.C - 1e-9).length; return [{ l: 'Top of the descending order', v: st.dd[0].map((i) => esc(short(P.alts[i], 12))).join(', '), s: '' }, { l: 'Top of the ascending order', v: st.da[0].map((i) => esc(short(P.alts[i], 12))).join(', '), s: '' }, { l: 'Incomparable pairs', v: String(nR), s: 'the distillations disagree' }, { l: 'Pairs cut by discordance', v: String(vetoes), s: 'credibility below concordance' }]; },
  charts(st) { const P = pb('m'); return { c1: { title: 'Descending against ascending rank (on the diagonal: they agree)', series: [...P.alts.map((a, i) => ({ name: a, color: AC(i), dots: true, r: 6, data: [[st.r1[i], st.r2[i]]] })), { name: 'agreement', color: ink3(), data: [[1, 1], [P.alts.length, P.alts.length]], dash: '4 4', w: 1.2 }], xlab: 'descending rank', ylab: 'ascending rank' } }; },
  notes(st) { const P = pb('m'), dis = P.alts.map((a, i) => i).filter((i) => st.r1[i] !== st.r2[i]); return `<p>${dis.length ? `${dis.map((i) => esc(P.alts[i])).join(', ')} ${dis.length > 1 ? 'are' : 'is'} placed differently by the two distillations: such an alternative is strong in some comparisons and weak in others, and ELECTRE III will not force it into a single place.` : 'The two distillations agree, so the final order is complete.'} The veto thresholds are what make ELECTRE non-compensatory: a credible outranking needs the concordance and the absence of a strong objection.</p>`; },
  theory(st) {
    const P = pb('m'), inR = st.sig.flat().every((v) => v >= -1e-12 && v <= 1 + 1e-12), cutOK = st.Cr.flat().every((c) => !c || c.s <= c.C + 1e-9), [a, b] = (() => { let best = [0, 1], bv = -1; st.Cr.forEach((r, i) => r.forEach((c, j) => { if (c && c.C - c.s > bv) { bv = c.C - c.s; best = [i, j]; } })); return best; })(), c = st.Cr[a][b];
    return {
      def: 'Partial concordance c<sub>j</sub>(a, b) = 1 if g<sub>j</sub>(b) − g<sub>j</sub>(a) ≤ q<sub>j</sub>, 0 if ≥ p<sub>j</sub>, linear between; C(a, b) = Σ w<sub>j</sub> c<sub>j</sub>. Discordance d<sub>j</sub>(a, b) = 0 up to p<sub>j</sub>, 1 from v<sub>j</sub>, linear between. Credibility σ(a, b) = C(a, b) × Π<sub>j: d<sub>j</sub> > C</sub> (1 − d<sub>j</sub>)/(1 − C). Distillation keeps, at each level λ, the alternatives with the best qualification (outranking minus outranked, counting only σ > λ − s(λ)).',
      axTitle: 'Checks',
      ax: [['Credibility in [0, 1]', '0 ≤ σ ≤ 1', inR ? 'yes' : 'no', inR], ['Discordance only lowers', 'σ(a, b) ≤ C(a, b)', cutOK ? 'yes' : 'no', cutOK], ['Every alternative is placed', 'both distillations cover all alternatives', `${st.dd.flat().length} and ${st.da.flat().length} of ${P.alts.length}`, st.dd.flat().length === P.alts.length && st.da.flat().length === P.alts.length]],
      der: [{ h: `σ(${esc(P.alts[a])}, ${esc(P.alts[b])})${c.C - c.s > 1e-9 ? ', the pair most cut by discordance' : ''}`, li: [...P.crit.map((k, j) => { const d = (P.X[b][j] - P.X[a][j]) * k.dir; return `${esc(k.n)}: shortfall ${fmtN(Math.max(0, d), 4)} (q ${fmtN(+k.q || 0, 3)}, p ${fmtN(+k.p || 0, 3)}, v ${isNum(+k.v) && +k.v > 0 ? fmtN(+k.v, 3) : '–'}) → discordance ${f3(c.d[j])}`; }), `C = ${f4(c.C)}; σ = <b>${f4(c.s)}</b>.`] }],
      ex: [['Ranking motorway routes or waste sites where a veto on one criterion is legitimate', 'Thresholds set to zero: ELECTRE III then behaves like a crude majority rule'], ['Pseudo-criteria: imprecise data with explicit thresholds', 'Expecting a complete ranking: incomparability is an answer']],
    };
  },
  csv(st) { const P = pb('m'); return ['a,b,concordance,credibility', ...P.alts.flatMap((a, i) => P.alts.map((b, k) => (i === k ? null : `"${a}","${b}",${st.Cr[i][k].C.toFixed(6)},${st.Cr[i][k].s.toFixed(6)}`)).filter(Boolean)), '', 'alternative,descending,ascending', ...P.alts.map((a, i) => `"${a}",${st.r1[i]},${st.r2[i]}`)].join('\n'); },
});

/* ---------- ELECTRE TRI ---------- */
const catCol = (h, K) => (K <= 1 ? COL.ok : ['#d24a3c', '#e0892b', '#e0c22b', '#8fbf3a', '#2f9e57', '#2b8a9e'][Math.round((h * 5) / (K - 1))] || COL.ok);
scene({
  id: 'etri', fam: 'out', name: 'ELECTRE TRI (sorting)', title: 'ELECTRE TRI: sorting into ordered categories',
  kind: 'm', ed: ['dir', 'w', 'q', 'p', 'v'],
  blurb: 'Many decisions are not about choosing but <b>sorting</b>: which suppliers are acceptable, which loans are risky, which buildings need repair first. <b>ELECTRE TRI</b> (Yu, 1992; Roy and Bouyssou, 1993) compares each alternative not with the others but with <b>reference profiles</b> that separate ordered categories. The pessimistic rule puts an alternative in the highest category whose lower profile it outranks; the optimistic rule in the lowest whose upper profile does not outrank it. Adding or removing an alternative never changes another’s category.',
  params: [{ k: 'lam', l: 'Cutting level λ', t: 'num', min: 0.5, max: 1, step: 0.01, def: 0.75, live: true }, { k: 'rule', l: 'Rule shown in the picture', t: 'sel', o: [['pess', 'Pessimistic (pseudo-conjunctive)'], ['opt', 'Optimistic (pseudo-disjunctive)']], def: 'pess' }],
  edx(P) {
    const K = P.cats.length;
    return `<div class="edx"><h4>Categories, worst to best, and the profiles between them</h4><div class="tscroll"><table class="edt"><tr><th class="c0">Profile ↓ · criterion →</th>${P.crit.map((c, j) => `<th class="kh" style="border-top-color:${KC(j)}">${esc(short(c.n, 14))}</th>`).join('')}</tr>${P.cats.map((c, h) => `<tr class="meta"><th class="c0"><i class="lg-dot" style="background:${catCol(h, K)}"></i>${inS(`cats.${h}`, c, { al: 'Category name' })}${K > 2 ? xb('delCat', `data-h="${h}"`, 'Remove the category ' + c) : ''}</th><td colspan="${P.crit.length}" class="hint">category ${h + 1} of ${K}</td></tr>${h < K - 1 ? `<tr><th class="c0">b<sub>${h + 1}</sub>: ${esc(c)} | ${esc(P.cats[h + 1])}</th>${P.crit.map((cc, j) => `<td>${inN(`prof.${h}.${j}`, P.prof[h][j], { al: `Profile ${h + 1}, ${cc.n}` })}</td>`).join('')}</tr>` : ''}`).join('')}</table></div><div class="row" style="gap:8px;margin-top:6px">${eb('addCat', '+ Category', 'Add a category at the top and respace the profiles')}${eb('respace', 'Respace profiles', 'Spread the profiles evenly over each criterion’s range')}</div></div>`;
  },
  edAct(op, P, d) {
    if (op === 'addCat') { P.cats.push('Category ' + (P.cats.length + 1)); P.prof = profDefault(P, P.cats.length); return true; }
    if (op === 'delCat') { P.cats.splice(+d.h, 1); P.prof = profDefault(P, P.cats.length); return true; }
    if (op === 'respace') { P.prof = profDefault(P, P.cats.length); return true; }
    return false;
  },
  howto: 'Each lane is one alternative drawn across the criteria (height: how good it is on each, from the worst to the best level in the table). The coloured ribbons are the profiles between categories; the alternative’s colour is its category. Edit the profiles and category names under the table in Fig. 2, and the cutting level λ in the setup.',
  hint: 'Lanes: alternatives · ribbons: category profiles · colour: assigned category',
  init(p) { const P = pb('m'); return Object.assign(MC.etri(P, P.prof, p.lam), { sel: null }); },
  update(st, p) { const P = pb('m'); Object.assign(st, MC.etri(P, P.prof, p.lam)); },
  pick: (st, p, id) => selPick(st, id),
  hover3(st, p, id) { const P = pb('m'), m = /^a:(\d+)/.exec(id || '') || /^c:(\d+):(\d+)/.exec(id || ''); if (!m) return ''; const i = +m[1]; return `<b>${esc(P.alts[i])}</b>: pessimistic ${esc(P.cats[st.pess[i]])} · optimistic ${esc(P.cats[st.opt[i]])}`; },
  statement: (p, st) => { if (!st) return ''; const P = pb('m'), K = st.K, A = p.rule === 'opt' ? st.opt : st.pess; return range(K).reverse().map((h) => `${esc(P.cats[h])}: ${A.map((c, i) => (c === h ? esc(P.alts[i]) : null)).filter(Boolean).join(', ') || '–'}`).join(' · '); },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'Alternatives against the category profiles', html: 'Credibility against each profile and the assignment' },
    html: {
      render(st, p) {
        const P = pb('m'), K = st.K, chip = (h) => `<span class="tag" style="background:${rgbCss(hexRGB(catCol(h, K)), 0.25)};border-color:${catCol(h, K)}">${esc(P.cats[h])}</span>`;
        const head = ['Alternative', ...range(K - 1).map((h) => `σ(a, b<sub>${h + 1}</sub>)<br><span class="note2">σ(b<sub>${h + 1}</sub>, a)</span>`), 'Pessimistic', 'Optimistic'];
        const rows = P.alts.map((a, i) => ({ cls: 'click' + (st.sel === i ? ' on' : ''), a: `data-alt="${i}"`, c: [an(P, i), ...range(K - 1).map((h) => `<span class="v ${st.sab[i][h] >= p.lam ? 'ok-t' : ''}">${f2(st.sab[i][h])}</span><br><span class="v note2 ${st.sba[i][h] >= p.lam ? 'ok-t' : ''}">${f2(st.sba[i][h])}</span>`), chip(st.pess[i]), chip(st.opt[i])] }));
        const ordered = range(K - 1).every((h) => h === 0 || P.crit.every((c, j) => (P.prof[h][j] - P.prof[h - 1][j]) * c.dir >= 0));
        return `${tab(head, rows)}<p class="note2">Green: credible at λ = ${fmtN(p.lam, 2)}. ${ordered ? '' : '<span class="bad-t">The profiles are not ordered: each one should be at least as good as the one below it on every criterion.</span>'}</p>`;
      },
      click: (st, p, el) => selClick(st, el),
    } }),
  cam: () => { const m = pb('m').alts.length; return { th: -1.05, ph: 0.5, r: 8 + m * 0.5, tz: 0.6 }; },
  ax3: null,
  d3(V, st, p) {
    const P = pb('m'), m = P.alts.length, n = P.crit.length, K = st.K; if (!V.setKey(mKey('etri', st, p, JSON.stringify(P.prof) + P.cats.join('|')))) return;
    const g = V.stat, Wd = 6, H = 2.2, dy = 0.75, y0 = (-(m - 1) * dy) / 2, X = (j) => -Wd / 2 + (Wd * j) / Math.max(1, n - 1), zq = (j, x) => H * MC.zOf(P, j, x), A = p.rule === 'opt' ? st.opt : st.pess;
    V.box(g, [0, 0, -0.03], [Wd + 0.8, m * dy + 0.8, 0.04], baseHex(), { opacity: 0.5 });
    P.crit.forEach((c, j) => { V.curve(g, [[X(j), y0 - 0.5, 0], [X(j), y0 - 0.5, H]], hexN(KC(j)), { r: 0.012 }); V.label(g, short(c.n, 14), [X(j), y0 - 0.85, 0], KC(j), { ui: true, size: 1.25 }); });
    P.prof.forEach((b, h) => {
      const f = (u) => { const t = u * (n - 1), j = Math.min(n - 2, Math.floor(t)), r = t - j; return n < 2 ? zq(0, b[0]) : (1 - r) * zq(j, b[j]) + r * zq(j + 1, b[j + 1]); };
      V.surface(g, (u, v) => [X(0) + u * (X(n - 1) - X(0)), y0 - 0.4 + v * ((m - 1) * dy + 0.8), f(u)], { nu: Math.max(2, (n - 1) * 6), nv: 2, color: hexN(catCol(h + 0.5, K)), opacity: 0.22 });
      V.curve(g, range(n).map((j) => [X(j), y0 - 0.45, zq(j, b[j])]), hexN(catCol(h + 0.5, K)), { r: 0.02 });
      V.label(g, `b${h + 1}`, [X(n - 1) + 0.35, y0 - 0.45, zq(n - 1, b[n - 1])], catCol(h + 0.5, K), { ui: true, size: 1.3 });
    });
    P.alts.forEach((a, i) => {
      const y = y0 + i * dy, c = hexN(catCol(A[i], K)), on = st.sel === null || st.sel === i, pts = range(n).map((j) => [X(j), y, zq(j, P.X[i][j])]);
      V.curve(g, pts, c, { r: on ? 0.03 : 0.015, opacity: on ? 1 : 0.3 });
      pts.forEach((q, j) => V.ball(g, q, 0.055, c, { pick: `c:${i}:${j}`, opacity: on ? 1 : 0.3 }));
      V.card(g, [short(a, 14), P.cats[A[i]]], [X(0) - 1.15, y, zq(0, P.X[i][0]) + 0.1], { size: 1.05, color: catCol(A[i], K), border: catCol(A[i], K), pick: 'a:' + i });
    });
  },
  legend: () => { const P = pb('m'); return swatches(P.cats.map((c, h) => [catCol(h, P.cats.length), esc(c)])); },
  tiles(st, p) { const P = pb('m'), K = st.K, A = p.rule === 'opt' ? st.opt : st.pess, diff = st.pess.filter((c, i) => c !== st.opt[i]).length, cnt = range(K).map((h) => A.filter((c) => c === h).length); return [{ l: `In “${esc(P.cats[K - 1])}”`, v: String(cnt[K - 1]), s: 'the best category' }, { l: `In “${esc(P.cats[0])}”`, v: String(cnt[0]), s: 'the worst category' }, { l: 'Rules disagree', v: String(diff), s: 'incomparable to a profile' }, { l: 'Categories', v: String(K), s: `${K - 1} profiles` }]; },
  charts(st, p) { const P = pb('m'), K = st.K; return { c1: { title: 'Credibility that each alternative outranks each profile', series: [...P.alts.map((a, i) => ({ name: a, color: AC(i), data: range(K - 1).map((h) => [h + 1, st.sab[i][h]]), marks: true, w: st.sel === i ? 3.4 : 2 })), { name: 'λ', color: COL.bad, data: [[1, p.lam], [Math.max(2, K - 1), p.lam]], dash: '5 4', w: 1.4 }], xlab: 'profile', ylab: 'σ(a, b)' } }; },
  notes(st, p) { const P = pb('m'), d = P.alts.map((a, i) => i).filter((i) => st.pess[i] !== st.opt[i]); return `<p>${d.length ? `${d.map((i) => esc(P.alts[i])).join(', ')} ${d.length > 1 ? 'are' : 'is'} assigned differently by the two rules: incomparable to a profile, strong on some criteria and weak on others. The pessimistic rule is the cautious one, demanding that the alternative outrank the profile.` : 'Both rules agree for every alternative: none is incomparable to a profile.'} Raising λ asks for more convincing outranking and moves alternatives down under the pessimistic rule.</p><p>The profiles are the heart of the method: they define what “Good” means, criterion by criterion, independently of the other alternatives. Inferring them from example assignments is a field of its own (preference disaggregation).</p>`; },
  theory(st, p) {
    const P = pb('m'), K = st.K, okPO = st.pess.every((c, i) => c <= st.opt[i]), ordered = range(K - 1).every((h) => h === 0 || P.crit.every((c, j) => (P.prof[h][j] - P.prof[h - 1][j]) * c.dir >= 0)), i = st.sel ?? 0;
    return {
      def: 'With profiles b<sub>1</sub> ≺ … ≺ b<sub>K−1</sub> between K categories and the ELECTRE III credibility σ, a S b<sub>h</sub> ⇔ σ(a, b<sub>h</sub>) ≥ λ. Pessimistic: compare a with b<sub>K−1</sub>, b<sub>K−2</sub>, … and assign it to the category above the first profile it outranks. Optimistic: compare with b<sub>1</sub>, b<sub>2</sub>, … and assign it to the category below the first profile that is preferred to it (b S a and not a S b).',
      axTitle: 'Checks',
      ax: [['Pessimistic ≤ optimistic', 'the cautious rule never assigns higher', okPO ? 'yes' : 'no', okPO], ['Profiles ordered', 'each profile at least as good as the one below', ordered ? 'yes' : 'no', ordered], ['Independence', 'an alternative’s category depends only on it and the profiles', 'by construction', true]],
      der: [{ h: `Assigning ${esc(P.alts[i])} (pessimistic)`, li: [...range(K - 1).reverse().map((h) => `σ(a, b<sub>${h + 1}</sub>) = ${f3(st.sab[i][h])} ${st.sab[i][h] >= p.lam ? '≥' : '<'} λ = ${fmtN(p.lam, 2)}${st.sab[i][h] >= p.lam ? ' → stop' : ''}`), `Category: <b>${esc(P.cats[st.pess[i]])}</b>.`] }],
      ex: [['Credit rating, supplier qualification, water-quality classes', 'Profiles copied from the best and worst alternatives in the table'], ['Sorting a growing list where new items must not disturb old ones', 'Treating the categories as a ranking within each category']],
    };
  },
  csv(st) { const P = pb('m'), K = st.K; return ['alternative,' + range(K - 1).map((h) => `sigma(a;b${h + 1}),sigma(b${h + 1};a)`).join(',') + ',pessimistic,optimistic', ...P.alts.map((a, i) => `"${a}",${range(K - 1).map((h) => `${st.sab[i][h].toFixed(6)},${st.sba[i][h].toFixed(6)}`).join(',')},"${P.cats[st.pess[i]]}","${P.cats[st.opt[i]]}"`)].join('\n'); },
});

addCases(
  { id: 'pr-car', sid: 'promethee', pb: { m: 'car' }, p: { view: 'gaia' }, title: 'PROMETHEE and GAIA for the family car', note: 'Price and acceleration pull in different directions in the GAIA view; the red stick shows where the weights point. Turn the view to see the third component.' },
  { id: 'pr-energy', sid: 'promethee', pb: { m: 'energy' }, prep: { m: (P) => { P.crit.forEach((c, j) => { const col = MC.col(P.X, j), rg = Math.max(...col) - Math.min(...col); c.pf = 'gauss'; c.s = +(0.25 * rg).toPrecision(2); }); } }, p: { view: 'gaia', f: '1' }, title: 'Electricity with Gaussian preference functions', note: 'Every criterion uses a Gaussian preference function with its inflection at a quarter of the range: small differences count a little, large ones almost fully. The chart shows the function for life-cycle CO₂.' },
  { id: 'pr-flows', sid: 'promethee', pb: { m: 'supplier' }, p: { view: 'flows' }, xp: true, title: 'Unicriterion flows', note: 'Each bar is how much better (up) or worse (down) a supplier is than the others on one criterion. The net flow is their weighted sum.' },
  { id: 'el1-car', sid: 'electre1', pb: { m: 'car' }, p: { cT: 0.6, dT: 0.7 }, title: 'ELECTRE I for the family car', note: 'An arrow means “at least as good as”, backed by 60% of the weight and with no shortfall above 70% of a range. The glowing cars form the kernel: the short list.' },
  { id: 'el1-strict', sid: 'electre1', pb: { m: 'site' }, p: { cT: 0.8, dT: 0.3 }, xp: true, title: 'From strict to loose thresholds', note: 'With strict thresholds nothing outranks anything and the kernel holds all five sites. Lower ĉ to 0.5 and raise d̂ to 0.7 step by step: arcs appear and the kernel shrinks to two.' },
  { id: 'el1-cycle', sid: 'electre1', pb: { m: 'car' }, p: { cT: 0.5, dT: 0.6 }, xp: true, title: 'A cycle and no kernel', note: 'With ĉ = 0.5 the outranking graph of the cars has a cycle, and four cars are left undecided: no kernel exists. Raise ĉ a little and the cycle breaks.' },
  { id: 'el3-supplier', sid: 'electre3', pb: { m: 'supplier' }, prep: { m: (P) => { P.crit.forEach((c, j) => { const col = MC.col(P.X, j); c.v = +(0.6 * (Math.max(...col) - Math.min(...col))).toPrecision(2); }); } }, title: 'ELECTRE III for the suppliers', note: 'Indifference at 5% and preference at 35% of each range, with a veto at 60%. Some pairs lose credibility to a veto; compare the two distillations.' },
  { id: 'el3-veto', sid: 'electre3', pb: { m: 'energy' }, prep: { m: (P) => { const j = 1, col = MC.col(P.X, j), rg = Math.max(...col) - Math.min(...col); P.crit[j].v = +(0.25 * rg).toPrecision(2); } }, xp: true, title: 'A strict veto on emissions', note: 'The veto on life-cycle CO₂ is set to a quarter of its range: no high-emission source can outrank a clean one, however cheap. Compare the distillations with and without it.' },
  { id: 'tri-supplier', sid: 'etri', pb: { m: 'supplier' }, prep: { m: (P) => { P.cats = ['Reject', 'Conditional', 'Approved']; P.prof = profDefault(P, 3); } }, p: { lam: 0.75 }, title: 'Qualifying suppliers', note: 'Three categories: Reject, Conditional and Approved. Each supplier is compared with the two profiles only, never with the other suppliers.' },
  { id: 'tri-lambda', sid: 'etri', pb: { m: 'bank' }, prep: { m: (P) => { P.cats = ['Under review', 'Adequate', 'Strong']; P.prof = profDefault(P, 3); } }, p: { lam: 0.6 }, xp: true, title: 'How demanding is λ?', note: 'Raise λ from 0.6 to 0.9: under the pessimistic rule branches drop to lower categories as more convincing outranking is required.' },
);
