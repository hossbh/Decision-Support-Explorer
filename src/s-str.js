/* =====================================================================
   Family: structuring. The consequences table and normalisation,
   Pareto dominance and the efficient set, screening rules
   ===================================================================== */
/* shared helpers for the topics that work on a decision matrix */
const critOpts = () => pb('m').crit.map((c, j) => [String(j), c.n]);
const cj = (p, k, n, d = 0) => clamp(Number.isFinite(parseInt(p[k], 10)) ? parseInt(p[k], 10) : d, 0, Math.max(0, n - 1));
const altOpts = () => pb('m').alts.map((a, i) => [String(i), a]);
const mKey = (id, st, p, extra = '') => `${id}|${pbRev(['m'])}|${JSON.stringify(p)}|${st.sel ?? ''}|${extra}|${isDark()}`;
const unitOf = (c) => (c.u ? ' ' + c.u : '');
const valU = (P, i, j) => `${fmtN(P.X[i][j], 4)}${unitOf(P.crit[j])}`;
/* normalised table, 1 = best except for vector and sum normalisation of costs */
function normOf(P, nk) {
  if (nk === 'raw') return P.X.map((r) => r.map((x, j) => { const mx = Math.max(...MC.col(P.X, j).map(Math.abs)); return mx ? x / mx : 0; }));
  return MC.norm(P, nk);
}
/* clicking an alternative (in the picture or a table) selects it */
function selPick(st, id) {
  if (typeof id !== 'string') return false;
  const m = /^[ac]:(\d+)/.exec(id); if (!m) return false;
  st.sel = st.sel === +m[1] ? null : +m[1]; return true;
}
function selClick(st, el) { const tr = el.closest('[data-alt]'); if (!tr) return false; const i = +tr.dataset.alt; st.sel = st.sel === i ? null : i; return true; }
const dimSel = (st) => (i) => st.sel !== null && st.sel !== undefined && i !== st.sel;
function hoverCell(P, id, extra) {
  if (typeof id !== 'string') return '';
  const m = /^c:(\d+):(\d+)/.exec(id); if (m) { const i = +m[1], j = +m[2]; return `<b>${esc(P.alts[i])}</b> · ${esc(P.crit[j].n)}: ${valU(P, i, j)}${extra ? ' · ' + extra(i, j) : ''}`; }
  const a = /^a:(\d+)/.exec(id); if (a) return `<b>${esc(P.alts[+a[1]])}</b>${extra ? ' · ' + extra(+a[1], null) : ''}`;
  return '';
}
const NORM_O = [['minmax', 'Min–max: worst 0, best 1'], ['max', 'Linear: x / max (costs: min / x)'], ['vec', 'Vector: x / ‖x‖'], ['sum', 'Sum: x / Σx (costs: (1/x) / Σ 1/x)'], ['raw', 'None: each column over its largest value']];
const NORM_F = {
  minmax: 'r<sub>ij</sub> = (x<sub>ij</sub> − min<sub>i</sub> x<sub>ij</sub>) / (max − min) for a benefit, (max − x<sub>ij</sub>) / (max − min) for a cost',
  max: 'r<sub>ij</sub> = x<sub>ij</sub> / max<sub>i</sub> x<sub>ij</sub> for a benefit, min<sub>i</sub> x<sub>ij</sub> / x<sub>ij</sub> for a cost',
  vec: 'r<sub>ij</sub> = x<sub>ij</sub> / √(Σ<sub>k</sub> x<sub>kj</sub>²), the same for benefits and costs',
  sum: 'r<sub>ij</sub> = x<sub>ij</sub> / Σ<sub>k</sub> x<sub>kj</sub> for a benefit, (1/x<sub>ij</sub>) / Σ<sub>k</sub> (1/x<sub>kj</sub>) for a cost',
  raw: 'r<sub>ij</sub> = x<sub>ij</sub> / max<sub>k</sub> |x<sub>kj</sub>|, ignoring the direction',
};
/* the efficient (Pareto-optimal) alternatives and who dominates whom */
function paretoOf(P) {
  const m = P.alts.length, D = range(m).map((a) => range(m).map((b) => a !== b && MC.dominates(P, a, b)));
  const eff = range(m).filter((b) => !range(m).some((a) => D[a][b]));
  return { D, eff, by: range(m).map((b) => range(m).filter((a) => D[a][b])) };
}

/* ---------- the consequences table ---------- */
scene({
  id: 'values', fam: 'str', name: 'The consequences table', title: 'Alternatives × criteria: the consequences table',
  kind: 'm', ed: ['u', 'dir', 'w'],
  blurb: 'Every multi-criteria decision starts from a table: the alternatives in the rows, the criteria in the columns, and in each cell how the alternative performs. Keeney and Raiffa called it the <b>consequences table</b>. Before the columns can be combined they must be put on a common scale: <b>normalisation</b> turns dollars, kilograms and scores into numbers between 0 and 1, usually with 1 for the best value.',
  params: [{ k: 'nk', l: 'Normalisation', t: 'sel', o: NORM_O, def: 'minmax' }, { k: 'vals', l: 'Show values on the bars', t: 'bool', def: false, g: 'disp' }],
  howto: 'Each bar is one cell of the table: one row of bars per alternative, one colour per criterion. The height is the normalised value, so a tall bar is a good performance. Click a bar or a row of the table to pick out one alternative. Edit any number in Fig. 2 and the bars follow.',
  hint: 'Bar height: normalised value (1 = best) · click a bar to pick an alternative',
  init(p) { const P = pb('m'); return { R: normOf(P, p.nk), sel: null }; },
  pick: (st, p, id) => selPick(st, id),
  hover3: (st, p, id) => hoverCell(pb('m'), id, (i, j) => (j === null ? '' : `normalised ${f3(st.R[i][j])}`)),
  statement: (p, st) => { const P = pb('m'), pe = paretoOf(P); return `${P.alts.length} alternatives × ${P.crit.length} criteria · ${pe.eff.length} efficient (not dominated)`; },
  status: (st, p) => NORM_O.find((o) => o[0] === p.nk)[1].split(':')[0],
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'The table as bars: rows are alternatives, colours are criteria', html: 'Normalised table' },
    html: {
      render(st, p) {
        const P = pb('m'), R = st.R, best = P.crit.map((_, j) => { const c = MC.col(P.X, j); return P.crit[j].dir > 0 ? Math.max(...c) : Math.min(...c); });
        const head = P.crit.map((c, j) => `${cn(P, j)}<br><span class="note2">${c.dir > 0 ? 'max ↑' : 'min ↓'}${c.u ? ' · ' + esc(c.u) : ''}</span>`);
        const rows = P.alts.map((a, i) => ({ cls: 'click' + (st.sel === i ? ' on' : ''), a: `data-alt="${i}"`, c: [an(P, i), ...P.crit.map((_, j) => `<span class="v" style="${heat(R[i][j], 0, 1, { col: KC(j) })};display:inline-block;min-width:54px;padding:0 4px">${f3(R[i][j])}</span>${P.X[i][j] === best[j] ? ' <span class="tag ok">best</span>' : ''}`)] }));
        return `<h4>Normalised values (${esc(NORM_O.find((o) => o[0] === p.nk)[1])})</h4>${tab(['Alternative', ...head], rows)}<p class="note2">${NORM_F[p.nk]}.${p.nk === 'vec' || p.nk === 'sum' || p.nk === 'raw' ? ' <b>Careful:</b> for a cost criterion a larger normalised number is not better here unless the method treats costs separately.' : ''}</p>`;
      },
      click: (st, p, el) => selClick(st, el),
    } }),
  cam: () => { const P = pb('m'); return camBars(P.alts.length, P.crit.length); },
  ax3: null,
  d3(V, st, p) {
    const P = pb('m'); if (!V.setKey(mKey('values', st, p))) return;
    bars3(V, V.stat, st.R, { rows: P.alts, cols: P.crit.map((c) => c.n), col: (i, j) => KC(j), dim: dimSel(st), pick: (i, j) => `c:${i}:${j}`, rowCol: (i) => AC(i), H: 2.2, hi: 1, val: p.vals || st.sel !== null ? (i, j) => (p.vals || i === st.sel ? fmtN(P.X[i][j], 3) : '') : null });
  },
  legend: () => critLegend(pb('m')),
  tiles(st, p) {
    const P = pb('m'), pe = paretoOf(P), nb = P.crit.filter((c) => c.dir > 0).length, wins = P.alts.map((_, i) => P.crit.filter((c, j) => P.X[i][j] === (c.dir > 0 ? Math.max : Math.min)(...MC.col(P.X, j))).length), top = wins.indexOf(Math.max(...wins));
    return [{ l: 'Alternatives', v: String(P.alts.length), s: esc(P.name) }, { l: 'Criteria', v: String(P.crit.length), s: `${nb} benefit, ${P.crit.length - nb} cost` }, { l: 'Efficient', v: String(pe.eff.length), s: 'not dominated by another alternative' }, { l: 'Best on most criteria', v: esc(P.alts[top]), s: `best on ${wins[top]} of ${P.crit.length}` }];
  },
  charts(st, p) {
    const P = pb('m');
    return { c1: { title: 'Profiles: normalised value on each criterion (x = criterion 1 … n)', series: P.alts.map((a, i) => ({ name: a, color: AC(i), data: P.crit.map((_, j) => [j + 1, st.R[i][j]]), marks: true, w: st.sel === i ? 3.4 : 2, op: st.sel !== null && st.sel !== i ? 0.3 : 1 })), xlab: 'criterion', ylab: 'normalised value', fmtX: (x) => esc(P.crit[clamp(Math.round(x) - 1, 0, P.crit.length - 1)].n) },
      c2: { title: 'Weights (normalised)', svg: barsSVG(P.crit.map((c, j) => ({ l: c.n, v: MC.W(P)[j], c: KC(j), t: pct(MC.W(P)[j]) })), { w: 560, pl: 150 }) } };
  },
  notes(st, p) {
    const P = pb('m'), sp = P.crit.map((c, j) => { const col = MC.col(P.X, j), mx = Math.max(...col), mn = Math.min(...col); return mn > 0 ? mx / mn : Infinity; }), j = sp.indexOf(Math.max(...sp.filter(Number.isFinite)));
    return `<p>The table is the whole problem: the methods in the other topics differ only in how they combine its columns. A criterion on which all alternatives perform alike cannot separate them, however large its weight; a criterion with a wide spread can dominate a weighted sum unless it is normalised. Here <b>${esc(P.crit[Math.max(0, j)].n)}</b> varies the most, by a factor of ${fmtN(sp[Math.max(0, j)], 3)} from worst to best.</p><p>Min–max scaling uses the range of the table, so adding or removing an alternative can rescale every column (and, in some methods, reverse a ranking). Value functions (MAVT) fix the range by judgment instead of by the data.</p>`;
  },
  theory(st, p) {
    const P = pb('m'), j = 0, c = P.crit[j], col = MC.col(P.X, j), R = st.R;
    const inR = R.flat().every((v) => v >= -1e-12 && v <= 1 + 1e-12), bestOne = P.crit.every((_, k) => Math.abs(Math.max(...MC.col(R, k)) - 1) < 1e-9), worstZero = P.crit.every((_, k) => Math.abs(Math.min(...MC.col(R, k))) < 1e-9);
    const orderOK = P.crit.every((cc, k) => range(P.alts.length).every((a) => range(P.alts.length).every((b) => { const dx = (P.X[a][k] - P.X[b][k]) * (p.nk === 'vec' || p.nk === 'raw' ? 1 : cc.dir), dr = R[a][k] - R[b][k]; return dx * dr >= -1e-12; })));
    return {
      def: `A decision matrix X = (x<sub>ij</sub>) lists the performance of alternative a<sub>i</sub> (i = 1 … ${P.alts.length}) on criterion g<sub>j</sub> (j = 1 … ${P.crit.length}). Each criterion has a direction: more is better (a benefit) or less is better (a cost). Normalisation maps each column to a common scale: ${NORM_F[p.nk]}.`,
      axTitle: 'Properties of this normalisation, checked on your table',
      ax: [['Bounded', 'every normalised value lies in [0, 1]', inR ? 'all in [0, 1]' : 'some outside', inR], ['Best scores 1', 'the best value in each column becomes 1', bestOne ? 'yes, in every column' : 'not in every column', bestOne], ['Worst scores 0', 'the worst value in each column becomes 0', worstZero ? 'yes' : 'no: ratios are kept instead', worstZero], ['Order kept', p.nk === 'vec' || p.nk === 'raw' ? 'larger raw value, larger normalised value' : 'better raw value, larger normalised value', orderOK ? 'kept in every column' : 'reversed somewhere', orderOK]],
      der: [{ h: `${esc(c.n)} (${c.dir > 0 ? 'benefit' : 'cost'}${c.u ? ', ' + esc(c.u) : ''})`, li: [`Column: ${col.map((v) => fmtN(v, 4)).join(', ')}; min ${fmtN(Math.min(...col), 4)}, max ${fmtN(Math.max(...col), 4)}${p.nk === 'vec' ? ', ‖x‖ = ' + fmtN(Math.sqrt(sum(col.map((v) => v * v))), 5) : p.nk === 'sum' ? ', Σx = ' + fmtN(sum(col), 5) : ''}.`, ...P.alts.map((a, i) => `${esc(a)}: ${fmtN(col[i], 4)} → <b>${f4(R[i][j])}</b>`)] }],
      ex: [['Keeney’s properties of a good set of criteria: complete, operational, decomposable, non-redundant and concise', 'A cost criterion entered as “more is better” turns the ranking upside down on that column'], ['Natural scales (dollars, kilograms) and constructed scales (1–10 ratings with defined levels)', 'Two criteria measuring the same thing (price and price including tax) count it twice']],
    };
  },
  csv(st, p) { const P = pb('m'); return ['alternative,' + P.crit.map((c) => `"${c.n}"`).join(',') + ',' + P.crit.map((c) => `"${c.n} (normalised)"`).join(','), ...P.alts.map((a, i) => `"${a}",${P.X[i].join(',')},${st.R[i].map((v) => v.toFixed(6)).join(',')}`)].join('\n'); },
});

/* ---------- Pareto dominance ---------- */
scene({
  id: 'dominance', fam: 'str', name: 'Dominance and the efficient set', title: 'Pareto dominance: which alternatives can be ruled out?',
  kind: 'm', ed: ['dir', 'w'], wts: false,
  blurb: 'An alternative <b>dominates</b> another if it is at least as good on every criterion and strictly better on one. A dominated alternative can be discarded whatever the weights, so the first step of any analysis is to find the <b>efficient</b> (Pareto-optimal) set. Pareto (1906) used the idea for economic welfare; Koopmans (1951) and Kuhn and Tucker brought it to optimisation with several objectives.',
  params: [
    { k: 'x', l: 'Axis x', t: 'sel', get o() { return critOpts(); }, def: '0' },
    { k: 'y', l: 'Axis y', t: 'sel', get o() { return critOpts(); }, def: '1' },
    { k: 'z', l: 'Axis z', t: 'sel', get o() { return critOpts(); }, def: '2' },
    { k: 'arrows', l: 'Draw dominance arrows', t: 'bool', def: true, g: 'disp' },
  ],
  howto: 'Each ball is an alternative placed by three criteria of your choice, scaled so that the far corner (1, 1, 1) is best on all three. Glowing balls are efficient on <b>all</b> criteria; faded ones are dominated, with an arrow from each alternative that dominates them. An alternative can look dominated in three dimensions and still be efficient because of a criterion that is not drawn. Click a ball to pick it out.',
  hint: 'Far corner = best on the three criteria shown · glow = efficient on all criteria',
  init() { const P = pb('m'); return { pe: paretoOf(P), sel: null }; },
  pick: (st, p, id) => selPick(st, id),
  hover3(st, p, id) { const P = pb('m'); return hoverCell(P, id, (i) => (st.pe.eff.includes(i) ? 'efficient' : 'dominated by ' + st.pe.by[i].map((a) => esc(P.alts[a])).join(', '))); },
  statement: (p, st) => { const P = pb('m'), pe = st ? st.pe : paretoOf(P); return `efficient set: {${pe.eff.map((i) => esc(P.alts[i])).join(', ')}} · ${P.alts.length - pe.eff.length} dominated`; },
  status: (st) => `${st.pe.eff.length} efficient`,
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'Alternatives in criterion space (1 = best)', html: 'Who dominates whom' },
    html: {
      render(st) {
        const P = pb('m'), pe = st.pe, m = P.alts.length;
        const M = `<table class="st mx"><tr><th>dominates →</th>${P.alts.map((a, b) => `<th>${esc(short(a, 10))}</th>`).join('')}</tr>${P.alts.map((a, i) => `<tr class="click${st.sel === i ? ' on' : ''}" data-alt="${i}"><th>${an(P, i)}</th>${range(m).map((b) => `<td class="v" style="text-align:center">${i === b ? '–' : pe.D[i][b] ? '<span class="ok-t">●</span>' : ''}</td>`).join('')}</tr>`).join('')}</table>`;
        const why = (b) => { const a = pe.by[b][0], k = P.crit.map((c, j) => (P.X[a][j] - P.X[b][j]) * c.dir).map((d, j) => [d, j]).filter(([d]) => d > 1e-12); return `${esc(P.alts[a])} is at least as good everywhere and better on ${k.map(([, j]) => esc(P.crit[j].n)).join(', ')}`; };
        return `${M}<h4 class="sec">Efficient alternatives</h4><p>${pe.eff.map((i) => `<span class="tag ok">${esc(P.alts[i])}</span>`).join(' ')}</p>${pe.eff.length < m ? `<h4>Ruled out</h4><ul>${range(m).filter((b) => !pe.eff.includes(b)).map((b) => `<li><b>${esc(P.alts[b])}</b>: ${why(b)}.</li>`).join('')}</ul>` : '<p class="note2">Nothing is dominated: every alternative is best on some criterion or trades off against the others. Weights (or another way of comparing) are needed to choose.</p>'}`;
      },
      click: (st, p, el) => selClick(st, el),
    } }),
  cam: () => ({ th: -0.85, ph: 0.42, r: 9.5, tz: 0 }),
  ax3: null,
  d3(V, st, p) {
    const P = pb('m'), n = P.crit.length, J = [cj(p, 'x', n, 0), cj(p, 'y', n, 1), cj(p, 'z', n, 2)]; if (!V.setKey(mKey('dom', st, p))) return;
    const R = MC.norm(P, 'minmax'), g = V.stat, pos = box3(V, g, 1.6, J.map((j) => P.crit[j].n + ' →'));
    const pts = P.alts.map((_, i) => pos(J.map((j) => R[i][j])));
    V.ball(g, pos([1, 1, 1]), 0.06, 0x2f9e57, { opacity: 0.6 }); V.label(g, 'ideal', vadd(pos([1, 1, 1]), [0, 0, 0.3]), COL.ok, { ui: true, size: 1.3 });
    if (p.arrows) for (let a = 0; a < P.alts.length; a++) for (let b = 0; b < P.alts.length; b++) if (st.pe.D[a][b] && !range(P.alts.length).some((c) => st.pe.D[a][c] && st.pe.D[c][b])) V.arc(g, pts[a], pts[b], ink3Hex(), { lift: 0.15, trim: 0.18, r: 0.01, opacity: 0.7 });
    P.alts.forEach((a, i) => {
      const eff = st.pe.eff.includes(i), dim = st.sel !== null && st.sel !== i;
      V.node(g, pts[i], eff ? 0.13 : 0.09, hexN(AC(i)), { pick: 'a:' + i, glow: eff && !dim, opacity: eff ? 1 : 0.45 });
      V.card(g, [a, eff ? 'efficient' : 'dominated'], vadd(pts[i], [0, 0, 0.42]), { size: 1.05, color: AC(i), border: AC(i), opacity: dim ? 0.35 : 1, pick: 'a:' + i });
      V.curve(g, [pts[i], [pts[i][0], pts[i][1], -1.6]], ink3Hex(), { opacity: 0.25, dash: 0.05 });
    });
  },
  legend: (st) => `${altLegend(pb('m'))}<span>glow: efficient · faded: dominated · arrow: dominates</span>`,
  tiles(st) {
    const P = pb('m'), pe = st.pe, m = P.alts.length, pairs = sum(pe.D.flat().map(Number)), inc = m * (m - 1) / 2 - pairs;
    return [{ l: 'Efficient', v: String(pe.eff.length), s: `of ${m} alternatives` }, { l: 'Dominated', v: String(m - pe.eff.length), s: 'can be dropped whatever the weights' }, { l: 'Dominance pairs', v: String(pairs), s: `${inc} pairs trade off against each other` }, { l: 'Criteria', v: String(P.crit.length), s: 'more criteria, fewer dominated alternatives' }];
  },
  charts(st) {
    const P = pb('m'), R = MC.norm(P, 'minmax');
    return { c1: { title: 'Profiles of the efficient alternatives (solid) and the dominated ones (dashed)', series: P.alts.map((a, i) => ({ name: a, color: AC(i), data: P.crit.map((_, j) => [j + 1, R[i][j]]), marks: true, dash: st.pe.eff.includes(i) ? null : '5 4', op: st.pe.eff.includes(i) ? 1 : 0.55 })), xlab: 'criterion', ylab: 'normalised (1 = best)', fmtX: (x) => esc(P.crit[clamp(Math.round(x) - 1, 0, P.crit.length - 1)].n) } };
  },
  notes(st) { const P = pb('m'); return `<p>Dominance needs no weights and no common scale, only the direction of each criterion, so it is the one conclusion every decision maker can agree on. ${st.pe.eff.length === P.alts.length ? 'Here no alternative is dominated, which is common: with several criteria almost every alternative is best at something.' : `Here ${P.alts.length - st.pe.eff.length} alternative${P.alts.length - st.pe.eff.length > 1 ? 's are' : ' is'} dominated and can be removed before weighting.`}</p><p>Watch out: removing dominated alternatives can change the result of methods that normalise by the range of the table (min–max, TOPSIS) even though they could never win. That is one source of <b>rank reversal</b>.</p>`; },
  theory(st) {
    const P = pb('m'), pe = st.pe, m = P.alts.length, irr = range(m).every((a) => !pe.D[a][a]), asym = range(m).every((a) => range(m).every((b) => !(pe.D[a][b] && pe.D[b][a]))), trans = range(m).every((a) => range(m).every((b) => range(m).every((c) => !(pe.D[a][b] && pe.D[b][c]) || pe.D[a][c])));
    const a0 = pe.eff[0], b0 = range(m).find((b) => pe.D[a0] && pe.D[a0][b]);
    return {
      def: 'a dominates b (a ≻ b) when g<sub>j</sub>(a) ≽ g<sub>j</sub>(b) on every criterion j, in each criterion’s own direction, and g<sub>k</sub>(a) ≻ g<sub>k</sub>(b) on at least one criterion k. The <b>efficient set</b> (Pareto set) is {a : no b dominates a}. Every weighted sum with positive weights is maximised by an efficient alternative.',
      axTitle: 'Dominance is a strict partial order (checked on your table)',
      ax: [['Irreflexive', 'no alternative dominates itself', 'checked', irr], ['Asymmetric', 'a ≻ b excludes b ≻ a', 'checked', asym], ['Transitive', 'a ≻ b and b ≻ c give a ≻ c', 'checked on every triple', trans], ['Not complete', 'some pairs are incomparable', `${m * (m - 1) / 2 - sum(pe.D.flat().map(Number))} incomparable pairs`, m * (m - 1) / 2 - sum(pe.D.flat().map(Number)) > 0 ? true : 'all comparable']],
      der: [{ h: 'Testing a pair', li: b0 !== undefined ? [`a = ${esc(P.alts[a0])}, b = ${esc(P.alts[b0])}.`, ...P.crit.map((c, j) => `${esc(c.n)} (${c.dir > 0 ? 'max' : 'min'}): ${fmtN(P.X[a0][j], 4)} vs ${fmtN(P.X[b0][j], 4)} → ${(P.X[a0][j] - P.X[b0][j]) * c.dir > 0 ? 'a better' : (P.X[a0][j] - P.X[b0][j]) * c.dir < 0 ? 'b better' : 'equal'}`), 'Never worse and better at least once: a dominates b.'] : ['No efficient alternative dominates another here; take any two efficient alternatives: each is better than the other on some criterion.'] }],
      ex: [['A cheaper car that is also safer, roomier and faster than another dominates it', 'The efficient frontier of a portfolio: no other portfolio has higher return and lower risk'], ['A car that is cheaper but less safe does not dominate a dearer, safer one: they trade off', 'Dominance with a tolerance (“practically as good”) is no longer transitive']],
    };
  },
});

/* ---------- screening ---------- */
const SCR_O = [['conj', 'Conjunctive: meet every cut-off'], ['disj', 'Disjunctive: excel on at least one'], ['lex', 'Lexicographic: most important criterion first'], ['eba', 'Elimination by aspects']];
/* the screening steps; each step: { j, out: [eliminated], left: [remaining], why } */
function screenRun(P, how, tol) {
  const m = P.alts.length, n = P.crit.length, ok = (i, j, lev) => lev === null || lev === undefined || (P.crit[j].dir > 0 ? P.X[i][j] >= lev - 1e-12 : P.X[i][j] <= lev + 1e-12);
  const order = range(n).sort((a, b) => P.crit[a].rk - P.crit[b].rk || MC.W(P)[b] - MC.W(P)[a]);
  let left = range(m); const steps = [];
  if (how === 'conj') for (const j of order) { const out = left.filter((i) => !ok(i, j, P.crit[j].cut)); left = left.filter((i) => !out.includes(i)); steps.push({ j, out, left: left.slice(), why: P.crit[j].cut === null ? 'no cut-off' : `cut-off ${P.crit[j].dir > 0 ? '≥' : '≤'} ${fmtN(P.crit[j].cut, 4)}` }); }
  else if (how === 'disj') { const pass = range(m).filter((i) => order.some((j) => P.crit[j].asp !== null && ok(i, j, P.crit[j].asp))); for (const j of order) steps.push({ j, out: [], left: range(m).filter((i) => order.slice(0, order.indexOf(j) + 1).some((k) => P.crit[k].asp !== null && ok(i, k, P.crit[k].asp))), why: P.crit[j].asp === null ? 'no aspiration' : `aspiration ${P.crit[j].dir > 0 ? '≥' : '≤'} ${fmtN(P.crit[j].asp, 4)}` }); left = pass; }
  else if (how === 'lex') for (const j of order) { if (left.length <= 1) break; const c = left.map((i) => P.X[i][j] * P.crit[j].dir), b = Math.max(...c), sp = (Math.max(...MC.col(P.X, j)) - Math.min(...MC.col(P.X, j))) || 1; const out = left.filter((i, k) => b - c[k] > (tol / 100) * sp + 1e-12); left = left.filter((i) => !out.includes(i)); steps.push({ j, out, left: left.slice(), why: tol > 0 ? `keep those within ${tol}% of the range of the best` : 'keep the best' }); }
  else { const w = MC.W(P), ord2 = range(n).sort((a, b) => w[b] - w[a]); for (const j of ord2) { if (left.length <= 1) break; const lev = P.crit[j].asp; const out = left.filter((i) => !ok(i, j, lev)); if (out.length === left.length) { steps.push({ j, out: [], left: left.slice(), why: 'nobody meets the aspiration: skipped' }); continue; } left = left.filter((i) => !out.includes(i)); steps.push({ j, out, left: left.slice(), why: lev === null ? 'no aspiration' : `aspiration ${P.crit[j].dir > 0 ? '≥' : '≤'} ${fmtN(lev, 4)}` }); } }
  return { steps, left, order };
}
scene({
  id: 'screen', fam: 'str', name: 'Screening and satisficing', title: 'Screening: cut-offs, aspirations and lexicographic order',
  kind: 'm', ed: ['dir', 'cut', 'asp', 'rk', 'w'],
  blurb: 'Before weighing anything, people <b>screen</b>: they drop alternatives that fail a must-have (conjunctive rule), keep those that shine somewhere (disjunctive rule), go through the criteria in order of importance (lexicographic rule) or, as Tversky (1972) described, eliminate by aspects. Simon (1955) called stopping at the first good-enough option <b>satisficing</b>. These rules are <b>non-compensatory</b>: a strength cannot make up for a failed cut-off.',
  params: [{ k: 'how', l: 'Rule', t: 'sel', o: SCR_O, def: 'conj' }, { k: 'tol', l: 'Lexicographic tolerance', t: 'num', min: 0, max: 50, step: 1, def: 0, s: '% of range', vis: (p) => p.how === 'lex' }],
  anim: 'step', rate: 1.2,
  howto: 'Set the cut-offs (worst acceptable levels), aspirations and importance ranks in Fig. 2. <b>Play</b> applies the rule one criterion at a time: tiles turn red where an alternative fails, and eliminated alternatives sink. Rows of tiles are alternatives, columns are criteria in the order the rule visits them.',
  hint: 'Green: passes · red: fails · Play: one criterion at a time',
  init(p) { const P = pb('m'); return { run: screenRun(P, p.how, p.tol), k: 0, sel: null }; },
  step(st) { if (st.k >= st.run.steps.length) return false; st.k++; return st.k < st.run.steps.length; },
  pick: (st, p, id) => selPick(st, id),
  hover3: (st, p, id) => hoverCell(pb('m'), id),
  statement: (p, st) => { const P = pb('m'), r = st ? st.run : screenRun(P, p.how, p.tol), done = st ? st.k >= r.steps.length : true, left = st && st.k ? r.steps[st.k - 1].left : range(P.alts.length); return `${SCR_O.find((o) => o[0] === p.how)[1].split(':')[0]}: ${done ? 'survivors' : 'still in'} {${(done ? r.left : left).map((i) => esc(P.alts[i])).join(', ') || '∅'}}`; },
  status: (st) => `criterion ${st.k} of ${st.run.steps.length}`,
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'Pass (green) or fail (red), criterion by criterion', html: 'The screening, step by step' },
    html: {
      render(st, p) {
        const P = pb('m'), r = st.run;
        const rows = r.steps.map((s, k) => ({ cls: k < st.k ? (k === st.k - 1 ? 'on' : '') : 'dim', c: [String(k + 1), cn(P, s.j), esc(s.why), s.out.length ? s.out.map((i) => esc(P.alts[i])).join(', ') : '–', s.left.map((i) => esc(P.alts[i])).join(', ') || '<span class="bad-t">none</span>'] }));
        const fin = st.k >= r.steps.length;
        return `${tab(['#', 'Criterion', 'Test', p.how === 'disj' ? '' : 'Eliminated', p.how === 'disj' ? 'Accepted so far' : 'Still in'], rows)}<p>${fin ? (r.left.length ? `<b>Result:</b> ${r.left.map((i) => `<span class="tag ok">${esc(P.alts[i])}</span>`).join(' ')}` : '<span class="bad-t">No alternative survives.</span> Relax a cut-off or aspiration in Fig. 2.') : 'Press <b>Play</b> or <b>Step</b> to apply the rule.'}</p><p class="note2">${{ conj: 'Conjunctive: keep an alternative only if it meets every cut-off. Used to shortlist (job applicants must have the licence and the degree).', disj: 'Disjunctive: accept an alternative that reaches the aspiration on at least one criterion. Used to find specialists (a striker who scores or a defender who tackles).', lex: 'Lexicographic: compare on the most important criterion; only ties (within the tolerance) go on to the next. A tolerance turns it into a lexicographic semiorder, which can be intransitive (Tversky 1969).', eba: 'Elimination by aspects: take criteria in order of weight and drop the alternatives that miss the aspiration, until one is left (Tversky 1972).' }[p.how]}</p>`;
      },
    } }),
  cam: () => { const P = pb('m'); return camBars(P.alts.length, P.crit.length, 0.95); },
  ax3: null,
  d3(V, st, p) {
    const P = pb('m'), r = st.run, m = P.alts.length; if (!V.setKey(mKey('scr', st, p, st.k))) return;
    const ord = r.steps.map((s) => s.j), seen = new Set(ord.slice(0, st.k)), gone = new Set(), outAt = {};
    r.steps.slice(0, st.k).forEach((s, k) => s.out.forEach((i) => { gone.add(i); outAt[i] = k; }));
    const accepted = p.how === 'disj' && st.k ? new Set(r.steps[st.k - 1].left) : null;
    const g = V.stat, sx = 1, sy = 1, x0 = (-(m - 1) * sx) / 2, y0 = (-(ord.length - 1) * sy) / 2;
    V.box(g, [0, 0, -0.04], [m * sx + 0.5, ord.length * sy + 0.5, 0.05], baseHex(), { opacity: 0.55 });
    const pass = (i, j) => { const c = P.crit[j], lev = p.how === 'conj' ? c.cut : p.how === 'lex' ? null : c.asp; if (p.how === 'lex') { const s = r.steps.find((x) => x.j === j); return s ? !s.out.includes(i) : true; } return lev === null || (c.dir > 0 ? P.X[i][j] >= lev - 1e-12 : P.X[i][j] <= lev + 1e-12); };
    for (let i = 0; i < m; i++) {
      const z = gone.has(i) ? -0.45 : 0;
      ord.forEach((j, k) => {
        const on = seen.has(j), ok = pass(i, j), col = !on ? (isDark() ? 0x3a5f92 : 0xc9d4c3) : ok ? 0x2f9e57 : 0xd24a3c;
        V.box(g, [x0 + i * sx, y0 + k * sy, z + 0.09], [0.78, 0.78, 0.18], col, { opacity: gone.has(i) ? 0.35 : 0.95, pick: `c:${i}:${j}` });
      });
      const win = st.k >= r.steps.length && (p.how === 'disj' ? r.left.includes(i) : r.left.includes(i));
      V.card(g, [P.alts[i], gone.has(i) ? `out at step ${outAt[i] + 1}` : accepted ? (accepted.has(i) ? 'accepted' : '—') : win ? 'survives' : ''], [x0 + i * sx, y0 - 1.05, z + 0.2], { size: 1.1, color: gone.has(i) ? ink3() : AC(i), border: win ? COL.ok : gone.has(i) ? ink3() : AC(i), lw: win ? 6 : 3, pick: 'a:' + i });
      if (win) V.glow(g, [x0 + i * sx, y0 + ((ord.length - 1) * sy) / 2, 0.4], 0.9, COL.ok, { opacity: 0.35 });
    }
    ord.forEach((j, k) => V.label(g, short(P.crit[j].n, 16), [x0 + (m - 1) * sx + 1.05, y0 + k * sy, 0], seen.has(j) ? KC(j) : ink3(), { ui: true, size: 1.6 }));
  },
  legend: () => swatches([[COL.ok, 'passes'], [COL.bad, 'fails'], ['#9eae98', 'not yet tested']]) + '<span>sunk: eliminated</span>',
  tiles(st, p) {
    const P = pb('m'), r = st.run, m = P.alts.length, fin = st.k >= r.steps.length;
    const cut = P.crit.filter((c) => (p.how === 'conj' ? c.cut : c.asp) !== null).length;
    return [{ l: fin ? 'Survivors' : 'Still in', v: String(fin ? r.left.length : st.k ? r.steps[st.k - 1].left.length : m), s: `of ${m}` }, { l: 'Criteria used', v: `${st.k} / ${r.steps.length}`, s: p.how === 'lex' ? 'stops when one is left' : '' }, { l: p.how === 'conj' ? 'Cut-offs set' : p.how === 'lex' ? 'Tolerance' : 'Aspirations set', v: p.how === 'lex' ? p.tol + '%' : String(cut), s: p.how === 'lex' ? 'of each criterion’s range' : `of ${P.crit.length} criteria` }, { l: 'Compensatory?', v: 'no', s: 'a strength cannot offset a failed test' }];
  },
  notes(st, p) { const P = pb('m'), r = st.run; return `<p>${r.left.length === 0 ? 'No alternative survives: the requirements are inconsistent with what is on offer. Relaxing the tightest cut-off is the usual remedy, and the table on the right shows which one bit.' : r.left.length === 1 ? `Only <b>${esc(P.alts[r.left[0]])}</b> survives, without any weighting.` : `${r.left.length} alternatives survive; a compensatory method (weighted sum, AHP, MAVT) can rank them.`}</p><p>Screening is fast and easy to explain, and it matches how people actually choose when there are many options (Payne, Bettman and Johnson, 1993). Its weakness: an alternative that just misses one cut-off is dropped even if it is outstanding on everything else.</p>`; },
  theory(st, p) {
    const P = pb('m'), r = st.run, conjFree = p.how === 'conj' ? r.left.every((i) => P.crit.every((c, j) => c.cut === null || (c.dir > 0 ? P.X[i][j] >= c.cut : P.X[i][j] <= c.cut))) : true;
    return {
      def: { conj: 'Conjunctive rule: keep a if g<sub>j</sub>(a) meets the cut-off c<sub>j</sub> for every criterion j.', disj: 'Disjunctive rule: accept a if g<sub>j</sub>(a) reaches the aspiration level α<sub>j</sub> for some criterion j.', lex: 'Lexicographic rule: a ≻ b if a is better on the most important criterion; if they tie (within the tolerance), compare on the next, and so on.', eba: 'Elimination by aspects: take the criteria in decreasing order of weight; at each one remove every remaining alternative that misses the aspiration level, unless that would remove them all; stop when one remains.' }[p.how],
      axTitle: 'Properties',
      ax: [['Non-compensatory', 'a weakness cannot be bought back by strengths', 'by construction', true], ['Needs weights?', 'only an order of importance (lexicographic, EBA) or none', p.how === 'conj' || p.how === 'disj' ? 'no weights at all' : 'an order of importance', true], ['Survivors meet the test', 'every survivor passes every cut-off', conjFree ? 'checked' : 'fails', conjFree], ['Order-dependent', 'the result can depend on the order of the criteria', p.how === 'lex' || p.how === 'eba' ? 'yes' : 'no', p.how === 'lex' || p.how === 'eba' ? 'text' : true]],
      der: [{ h: 'The steps with your data', li: r.steps.map((s, k) => `${k + 1}. ${esc(P.crit[s.j].n)} (${esc(s.why)}): ${s.out.length ? 'drop ' + s.out.map((i) => esc(P.alts[i])).join(', ') : 'nobody dropped'}; ${s.left.length} left.`) }],
      ex: [['Shortlisting job applicants who hold the required licence and degree', 'Ranking universities by research first and teaching only to break ties'], ['A lexicographic order can rank a car that is $1 cheaper above one that is far safer', 'Weighted sums let excellent comfort make up for a high price: compensatory']],
    };
  },
});

addCases(
  { id: 'val-car', sid: 'values', pb: { m: 'car' }, title: 'The family car: the table as bars', note: 'Five cars on six criteria. Tall bars are good performances; the SUV is tall on safety and boot space but short on price and running cost.' },
  { id: 'val-energy', sid: 'values', pb: { m: 'energy' }, p: { nk: 'max' }, title: 'Electricity: costs and emissions on one scale', note: 'Life-cycle CO₂ ranges from 11 to 820 g/kWh. Linear normalisation (min / x for costs) squeezes the fossil options close to zero.' },
  { id: 'val-vec', sid: 'values', pb: { m: 'material' }, p: { nk: 'vec' }, xp: true, title: 'Vector normalisation ignores direction', note: 'With vector normalisation a heavy, expensive material gets tall bars on density and cost: the method using it (TOPSIS) must treat costs separately. Switch to min–max to compare.' },
  { id: 'dom-car', sid: 'dominance', pb: { m: 'car' }, p: { x: '0', y: '2', z: '3' }, title: 'The family car: nothing is dominated', note: 'Price, safety and boot space on the axes. Every car is best at something, so all five are efficient and weights will be needed.' },
  { id: 'dom-supplier', sid: 'dominance', pb: { m: 'supplier' }, p: { x: '0', y: '1', z: '2' }, xp: true, title: 'Suppliers: one is dominated', note: 'Price, defects and on-time delivery on the axes. Look for the faded ball and its arrow: the supplier that dominates it is at least as good on all six criteria.' },
  { id: 'dom-bank', sid: 'dominance', pb: { m: 'bank' }, p: { x: '0', y: '2', z: '3' }, title: 'Bank branches: several dominated', note: 'With two inputs and two outputs, several branches use more staff and cost to produce fewer transactions and loans than another branch.' },
  { id: 'scr-flat', sid: 'screen', pb: { m: 'flat' }, p: { how: 'conj' }, play: true, title: 'Renting a flat: must-haves first', note: 'Rent at most 1 800, at least 35 m², commute at most 40 minutes. Play to see which flats survive the cut-offs.' },
  { id: 'scr-lex', sid: 'screen', pb: { m: 'car' }, p: { how: 'lex', tol: 0 }, title: 'Lexicographic: price decides everything', note: 'With price ranked first and no tolerance, the cheapest car wins outright, however unsafe or slow. Raise the tolerance to let near-ties go on to safety.' },
  { id: 'scr-eba', sid: 'screen', pb: { m: 'supplier' }, p: { how: 'eba' }, play: true, xp: true, title: 'Elimination by aspects', note: 'Criteria are taken in order of weight; suppliers that miss an aspiration drop out until one is left. Change an aspiration in Fig. 2 and play again.' },
);
