/* =====================================================================
   Family: value and utility. Additive value functions (MAVT), the
   multiplicative utility model of Keeney and Raiffa (MAUT) and single-
   attribute utility under risk, with prospect theory beside it
   ===================================================================== */
const rhoWord = (r) => (Math.abs(r) < 1e-6 ? 'linear' : r > 0 ? 'concave: diminishing returns' : 'convex: increasing returns');
/* the level whose value is one half (the mid-value point of the exponential value function) */
const midZ = (r) => (Math.abs(r) < 1e-6 ? 0.5 : -Math.log((1 + Math.exp(-r)) / 2) / r);

/* ---------- MAVT ---------- */
scene({
  id: 'mavt', fam: 'val', name: 'Value functions (MAVT)', title: 'Multi-attribute value theory: one value function per criterion',
  kind: 'm', ed: ['dir', 'lo', 'hi', 'rho', 'w'],
  blurb: 'Multi-attribute value theory (Keeney and Raiffa, 1976; von Winterfeldt and Edwards, 1986) builds the overall value as V(a) = Σ w<sub>j</sub> v<sub>j</sub>(x<sub>j</sub>), where each <b>value function</b> v<sub>j</sub> maps a criterion’s levels to 0 (worst) … 1 (best) and the weights are swing weights. A value function need not be straight: the first 100 litres of boot space may matter more than the next 100. Here each function is exponential, with a shape ρ set per criterion in Fig. 2.',
  params: [{ k: 'f', l: 'Criterion in the chart', t: 'sel', get o() { return critOpts(); }, def: '0' }],
  howto: 'Each lane is one criterion: its value function rises from the worst level (left) to the best (right), and the dots are the alternatives. Set the shape ρ in Fig. 2 (row “Value shape ρ”): positive bends the curve up (diminishing returns), negative bends it down. Change the low and high ends of a range to fix the scale independently of the table.',
  hint: 'Lanes: criteria · curve: value function · dots: alternatives',
  init(p) { const P = pb('m'); return Object.assign(MC.mavt(P), { sel: null }); },
  pick: (st, p, id) => selPick(st, id),
  hover3: (st, p, id) => hoverCell(pb('m'), id, (i, j) => (j === null ? `V = ${f3(st.s[i])}` : `value ${f3(st.V[i][j])} · contributes ${f3(st.C[i][j])}`)),
  statement: (p, st) => { if (!st) return ''; const P = pb('m'), o = MC.order(st.s); return `MAVT: ${esc(P.alts[o[0]])} first with V = ${f3(st.s[o[0]])}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'The value functions, one lane per criterion', html: 'Values, weights and the total' },
    html: {
      render(st, p) {
        const P = pb('m'), o = MC.order(st.s);
        const head = ['#', 'Alternative', ...P.crit.map((c, j) => `${cn(P, j)}<br><span class="note2">w ${pct(st.w[j], 0)} · ρ ${fmtN(c.rho || 0, 2)}</span>`), 'V'];
        const rows = o.map((i) => ({ cls: 'click' + (st.sel === i ? ' on' : ''), a: `data-alt="${i}"`, c: [`<span class="v">${st.r[i]}</span>`, an(P, i), ...P.crit.map((c, j) => `<span class="v" style="${heat(st.V[i][j], 0, 1, { col: KC(j) })};display:inline-block;min-width:46px;padding:0 3px" title="${esc(valU(P, i, j))}">${f3(st.V[i][j])}</span>`), `<b class="v">${f3(st.s[i])}</b>`] }));
        const rg = P.crit.map((c, j) => { const [lo, hi] = MC.range(P, j), mz = midZ(c.rho || 0), mid = c.dir > 0 ? lo + mz * (hi - lo) : hi - mz * (hi - lo); return [cn(P, j), `${fmtN(c.dir > 0 ? lo : hi, 4)} → ${fmtN(c.dir > 0 ? hi : lo, 4)}${esc(unitOf(c))}`, rhoWord(c.rho || 0), `<span class="v">${fmtN(mid, 4)}</span>`]; });
        return `${tab(head, rows)}<p class="note2">Cells: v<sub>j</sub>(x), 0 at the worst level and 1 at the best. V = Σ w<sub>j</sub> v<sub>j</sub>.</p><h4 class="sec">Ranges and shapes</h4>${tab(['Criterion', 'Worst → best', 'Shape', 'Mid-value level'], rg)}<p class="note2">The mid-value level is the one whose value is 0.5: going from the worst level to it is worth as much as going from it to the best.</p>`;
      },
      click: (st, p, el) => selClick(st, el),
    } }),
  cam: () => { const n = pb('m').crit.length; return { th: -1.12, ph: 0.55, r: 7.5 + n * 0.7, tz: 0.4 }; },
  ax3: null,
  d3(V, st, p) {
    const P = pb('m'), n = P.crit.length; if (!V.setKey(mKey('mavt', st, p))) return;
    const g = V.stat, Wd = 6, H = 2, dy = 1.15, y0 = (-(n - 1) * dy) / 2, X = (z) => -Wd / 2 + Wd * z;
    V.box(g, [0, 0, -0.03], [Wd + 0.8, n * dy + 0.5, 0.04], baseHex(), { opacity: 0.5 });
    P.crit.forEach((c, j) => {
      const y = y0 + j * dy, rho = c.rho || 0, [lo, hi] = MC.range(P, j), cc = hexN(KC(j));
      V.curve(g, range(41).map((q) => [X(q / 40), y, H * MC.vshape(q / 40, rho)]), cc, { r: 0.028 });
      V.curve(g, [[X(0), y, 0.01], [X(1), y, 0.01]], ink3Hex(), { opacity: 0.5 });
      V.curve(g, [[X(1), y, 0], [X(1), y, H]], ink3Hex(), { opacity: 0.25, dash: 0.08 });
      V.card(g, [short(c.n, 16), `w ${pct(st.w[j], 0)} · ρ ${fmtN(rho, 2)}`], [X(0) - 1.35, y, 0.3], { size: 1.5, color: KC(j), border: KC(j) });
      V.label(g, fmtN(c.dir > 0 ? lo : hi, 3), [X(0), y - 0.4, 0], ink3(), { ui: true, size: 1.25 });
      V.label(g, fmtN(c.dir > 0 ? hi : lo, 3), [X(1), y - 0.4, 0], ink3(), { ui: true, size: 1.25 });
      P.alts.forEach((a, i) => { const z = MC.zOf(P, j, P.X[i][j]), on = st.sel === null || st.sel === i; V.ball(g, [X(z), y, H * st.V[i][j]], on ? 0.1 : 0.06, hexN(AC(i)), { pick: `c:${i}:${j}`, opacity: on ? 1 : 0.3 }); if (st.sel === i) V.label(g, f2(st.V[i][j]), [X(z), y, H * st.V[i][j] + 0.32], AC(i), { ui: true, size: 1.25 }); });
    });
  },
  legend: () => altLegend(pb('m')),
  tiles(st) { const P = pb('m'), o = MC.order(st.s), w = o[0], jj = st.C[w].indexOf(Math.max(...st.C[w])), nc = P.crit.filter((c) => Math.abs(c.rho || 0) > 1e-6).length; return [{ l: 'Best value', v: esc(P.alts[w]), s: `V = ${f3(st.s[w])}` }, { l: 'Margin over the 2nd', v: f3(st.s[w] - st.s[o[1]]), s: esc(P.alts[o[1]]) }, { l: 'Its strongest criterion', v: esc(P.crit[jj].n), s: `contributes ${f3(st.C[w][jj])}` }, { l: 'Curved value functions', v: `${nc} of ${P.crit.length}`, s: 'ρ ≠ 0' }]; },
  charts(st, p) {
    const P = pb('m'), j = cj(p, 'f', P.crit.length), c = P.crit[j], [lo, hi] = MC.range(P, j), xs = range(41).map((q) => lo + ((hi - lo) * q) / 40);
    return { c1: { title: `Value function of ${c.n}${c.u ? ' (' + c.u + ')' : ''}`, series: [{ name: 'v(x)', color: KC(j), data: xs.map((x) => [x, MC.vOf(P, j, x)]), w: 2.6 }, ...P.alts.map((a, i) => ({ name: a, color: AC(i), dots: true, r: 5, data: [[P.X[i][j], st.V[i][j]]] }))], xlab: c.n, ylab: 'value' },
      c2: { title: 'Total value, built up from each criterion', svg: stackSVG(MC.order(st.s).map((i) => ({ l: `${st.r[i]}. ${P.alts[i]}`, parts: P.crit.map((cc, k) => ({ v: st.C[i][k], c: KC(k), t: `${cc.n}: ${f3(st.C[i][k])}` })) })), { w: 560, pl: 150, max: 1 }), leg: critLegend(P) } };
  },
  notes(st) { const P = pb('m'), cv = P.crit.filter((c) => (c.rho || 0) > 1e-6).map((c) => esc(c.n)); return `<p>The value functions are where the decision maker’s preferences enter, one criterion at a time: v<sub>j</sub> is elicited by asking for the mid-value level (bisection) or by rating a few levels directly, and the weights by swings over exactly the ranges shown. ${cv.length ? `${cv.join(', ')} ${cv.length > 1 ? 'have' : 'has'} diminishing returns here: once a good level is reached, more of it adds little.` : 'All value functions are linear here; try ρ = 2 for a criterion where “enough is enough”.'}</p><p>The additive form requires <b>mutual preferential independence</b>: the trade-off between any two criteria must not depend on the levels of the others. If it fails (comfort matters only if the car is safe), use a multiplicative or a non-additive model.</p>`; },
  theory(st, p) {
    const P = pb('m'), j = cj(p, 'f', P.crit.length), c = P.crit[j], rho = c.rho || 0, top = MC.order(st.s)[0], inR = st.s.every((v) => v >= -1e-12 && v <= 1 + 1e-12);
    const ends = P.crit.every((cc, k) => Math.abs(MC.vshape(0, cc.rho || 0)) < 1e-12 && Math.abs(MC.vshape(1, cc.rho || 0) - 1) < 1e-12), mono = P.crit.every((cc) => range(20).every((q) => MC.vshape((q + 1) / 20, cc.rho || 0) >= MC.vshape(q / 20, cc.rho || 0) - 1e-12));
    return {
      def: 'Additive value model V(a) = Σ<sub>j</sub> w<sub>j</sub> v<sub>j</sub>(x<sub>j</sub>(a)), with v<sub>j</sub>(worst) = 0, v<sub>j</sub>(best) = 1 and Σ w<sub>j</sub> = 1. Here v(z) = (1 − e<sup>−ρz</sup>) / (1 − e<sup>−ρ</sup>) of the position z ∈ [0, 1] between the worst and the best level (v(z) = z for ρ = 0). It represents preferences under certainty when the criteria are mutually preferentially independent (Debreu, 1960; Krantz et al., 1971).',
      axTitle: 'Checks with your problem',
      ax: [['Scaled ends', 'v(worst) = 0 and v(best) = 1 for every criterion', ends ? 'yes' : 'no', ends], ['Monotone', 'a better level never has a lower value', mono ? 'yes' : 'no', mono], ['Weights sum to 1', 'Σ w = 1', fmtN(sum(st.w), 6), Math.abs(sum(st.w) - 1) < 1e-9], ['Total in [0, 1]', '0 ≤ V ≤ 1', inR ? 'yes' : 'no', inR]],
      der: [{ h: `Value of ${esc(P.alts[top])}`, li: [...P.crit.map((cc, k) => `${esc(cc.n)}: x = ${valU(P, top, k)} → z = ${f3(MC.zOf(P, k, P.X[top][k]))} → v = ${f3(st.V[top][k])}; × w ${f3(st.w[k])} = ${f4(st.C[top][k])}`), `V = <b>${f4(st.s[top])}</b>.`] }, { h: `The mid-value point of ${esc(c.n)}`, li: [`ρ = ${fmtN(rho, 3)} (${rhoWord(rho)}).`, `v(z) = ½ at z = −(1/ρ) ln((1 + e<sup>−ρ</sup>)/2) = <b>${f3(midZ(rho))}</b> of the way from worst to best.`] }],
      ex: [['Boot space: 400 l is a must, beyond 550 l it hardly matters (concave)', 'Comfort that only counts if the car is safe: not preferentially independent'], ['Bisection: “which level is halfway in value between the worst and the best?”', 'Value functions read off the data range instead of asked']],
    };
  },
  csv(st) { const P = pb('m'); return ['alternative,' + P.crit.map((c) => `"v(${c.n})"`).join(',') + ',V,rank', ...P.alts.map((a, i) => `"${a}",${st.V[i].map((v) => v.toFixed(6)).join(',')},${st.s[i].toFixed(6)},${st.r[i]}`)].join('\n'); },
});

/* ---------- multiplicative utility (MAUT) ---------- */
function mautSlice(ks, k, a, b) {
  /* U restricted to two attributes, the others at their worst, rescaled to [0, 1] */
  const ka = ks[a], kb = ks[b], f = (ua, ub) => (Math.abs(k) < 1e-12 ? ka * ua + kb * ub : ((1 + k * ka * ua) * (1 + k * kb * ub) - 1) / k), top = f(1, 1) || 1;
  return (ua, ub) => f(ua, ub) / top;
}
scene({
  id: 'maut', fam: 'val', name: 'Multiplicative utility (MAUT)', title: 'Multi-attribute utility: when the criteria interact',
  kind: 'm', ed: ['dir', 'lo', 'hi', 'rho', 'w'],
  blurb: 'Under risk, Keeney and Raiffa (1976) showed that if each attribute is <b>utility independent</b> of the others, the utility function is either additive or <b>multiplicative</b>: 1 + k U = Π (1 + k k<sub>i</sub> u<sub>i</sub>). The scaling constants k<sub>i</sub> are the utilities of “best on i, worst on everything else”, and the master constant k follows from them. If Σ k<sub>i</sub> < 1 then k > 0 and the attributes are <b>complements</b> (doing well on all of them is worth extra); if Σ k<sub>i</sub> > 1 then k < 0 and they are <b>substitutes</b>.',
  params: [{ k: 'ks', l: 'Sum of the scaling constants Σ kᵢ', t: 'num', min: 0.2, max: 1.8, step: 0.05, def: 0.6, live: true }, { k: 'a', l: 'Surface: attribute x', t: 'sel', get o() { return critOpts(); }, def: '0' }, { k: 'b', l: 'Surface: attribute y', t: 'sel', get o() { return critOpts(); }, def: '2' }],
  howto: 'The surface is the utility of two attributes (the others at their worst), rescaled to [0, 1]; the wire grid is the additive model with the same constants. With Σ kᵢ below 1 the surface sags in the middle (complements: both must be good); above 1 it bulges (substitutes: one good attribute is enough). The k<sub>i</sub> are your weights scaled to the chosen sum.',
  hint: 'Surface: multiplicative utility · grid: additive · dots: alternatives',
  init(p) { const P = pb('m'), R = MC.maut(P, p.ks), A = MC.maut(P, 1); return Object.assign(R, { add: A, sel: null }); },
  update(st, p) { const P = pb('m'); Object.assign(st, MC.maut(P, p.ks)); },
  pick: (st, p, id) => selPick(st, id),
  hover3(st, p, id) { const P = pb('m'), m = /^a:(\d+)/.exec(id || ''); if (!m) return ''; const i = +m[1]; return `<b>${esc(P.alts[i])}</b>: U = ${f3(st.s[i])} (additive ${f3(st.add.s[i])})`; },
  statement: (p, st) => { if (!st) return ''; const P = pb('m'), o = MC.order(st.s); return `Σkᵢ = ${fmtN(p.ks, 2)} → k = ${f3(st.k)} (${Math.abs(st.k) < 1e-9 ? 'additive' : st.k > 0 ? 'complements' : 'substitutes'}) · ${esc(P.alts[o[0]])} first with U = ${f3(st.s[o[0]])}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'Utility of two attributes (others at their worst)', html: 'Single-attribute utilities and the total' },
    html: {
      render(st, p) {
        const P = pb('m'), o = MC.order(st.s), ra = MC.rank(st.add.s);
        const head = ['#', 'Alternative', ...P.crit.map((c, j) => `${cn(P, j)}<br><span class="note2">k = ${f3(st.ks[j])}</span>`), 'U', 'Additive'];
        const rows = o.map((i) => ({ cls: 'click' + (st.sel === i ? ' on' : ''), a: `data-alt="${i}"`, c: [`<span class="v">${st.r[i]}</span>`, an(P, i), ...P.crit.map((c, j) => `<span class="v" style="${heat(st.U[i][j], 0, 1, { col: KC(j) })};display:inline-block;min-width:44px;padding:0 3px">${f3(st.U[i][j])}</span>`), `<b class="v">${f3(st.s[i])}</b>`, `<span class="v">${f3(st.add.s[i])} (#${ra[i]})</span>`] }));
        return `${tab(head, rows)}<p class="note2">u<sub>j</sub>: single-attribute utilities (0 worst, 1 best, shape ρ from Fig. 2). k<sub>j</sub> = your weight × Σ k<sub>i</sub>. Master constant k = <b>${fmtN(st.k, 5)}</b>, from 1 + k = Π (1 + k k<sub>i</sub>). Additive: Σ w<sub>j</sub> u<sub>j</sub>.</p>`;
      },
      click: (st, p, el) => selClick(st, el),
    } }),
  cam: () => ({ th: -0.95, ph: 0.5, r: 8.2, tz: 0.6 }),
  ax3: null,
  d3(V, st, p) {
    const P = pb('m'), n = P.crit.length; if (!V.setKey(mKey('maut', st, p, fmtN(st.k, 6)))) return;
    const a = cj(p, 'a', n), b = cj(p, 'b', n, 1), g = V.stat, f = mautSlice(st.ks, st.k, a, b), fa = mautSlice(st.ks, 0, a, b);
    const pos = box3(V, g, 1.6, [`u(${P.crit[a].n})`, `u(${P.crit[b].n})`, 'U'], { ls: 1.35 });
    V.surface(g, (u, v) => pos([u, v, f(u, v)]), { nu: 32, nv: 32, color: st.k > 1e-9 ? 0x3d7dd8 : st.k < -1e-9 ? 0xe0892b : 0x3a9d5d, opacity: 0.55, wire: 8, wireOpacity: 0.25 });
    const L = []; for (let q = 0; q <= 8; q++) for (let r = 0; r < 8; r++) { L.push(...pos([q / 8, r / 8, fa(q / 8, r / 8)]), ...pos([q / 8, (r + 1) / 8, fa(q / 8, (r + 1) / 8)])); L.push(...pos([r / 8, q / 8, fa(r / 8, q / 8)]), ...pos([(r + 1) / 8, q / 8, fa((r + 1) / 8, q / 8)])); }
    V.segs(g, L, inkHex(), 0.35);
    P.alts.forEach((nm, i) => { const ua = st.U[i][a], ub = st.U[i][b], on = st.sel === null || st.sel === i, q = pos([ua, ub, f(ua, ub)]); V.ball(g, q, on ? 0.09 : 0.06, hexN(AC(i)), { pick: 'a:' + i, opacity: on ? 1 : 0.35 }); V.curve(g, [pos([ua, ub, 0]), q], hexN(AC(i)), { opacity: on ? 0.6 : 0.2 }); if (on) V.label(g, short(nm, 14), vadd(q, [0, 0, 0.28]), AC(i), { ui: true, size: 1.2 }); });
    V.label(g, `k = ${fmtN(st.k, 3)}`, pos([1, 1, 1.12]), inkC(), { ui: true, size: 1.5 });
  },
  legend: (st) => `${altLegend(pb('m'))}${swatches([[COL.blue, 'surface: k > 0 (complements)'], [COL.orange, 'k < 0 (substitutes)'], [COL.green, 'k = 0 (additive)']])}`,
  tiles(st, p) { const P = pb('m'), o = MC.order(st.s), oa = MC.order(st.add.s), tau = MC.kendall(st.s, st.add.s); return [{ l: 'Master constant k', v: fmtN(st.k, 4), s: Math.abs(st.k) < 1e-9 ? 'additive' : st.k > 0 ? 'complements' : 'substitutes' }, { l: 'Best (multiplicative)', v: esc(P.alts[o[0]]), s: `U = ${f3(st.s[o[0]])}` }, { l: 'Best (additive)', v: esc(P.alts[oa[0]]), s: o[0] === oa[0] ? 'the same' : 'a different winner' }, { l: 'Rank agreement', v: fmtN(tau, 3), s: 'Kendall τ with the additive ranking' }]; },
  charts(st, p) {
    const P = pb('m'), xs = range(33).map((q) => 0.2 + (1.6 * q) / 32), R = xs.map((x) => MC.maut(P, x).s);
    return { c1: { title: 'Utility of each alternative as Σ kᵢ varies (1 = additive)', series: [...P.alts.map((a, i) => ({ name: a, color: AC(i), data: xs.map((x, q) => [x, R[q][i]]), w: st.sel === i ? 3.4 : 2 })), { name: 'now', color: ink3(), data: [[p.ks, 0], [p.ks, 1]], dash: '4 4', w: 1.2 }], xlab: 'Σ kᵢ', ylab: 'U' } };
  },
  notes(st, p) { const P = pb('m'), o = MC.order(st.s), oa = MC.order(st.add.s); return `<p>${Math.abs(st.k) < 1e-9 ? 'With Σ kᵢ = 1 the model is additive.' : st.k > 0 ? `With Σ kᵢ = ${fmtN(p.ks, 2)} < 1 the attributes are complements: an alternative balanced across the criteria gains relative to one that is excellent on some and poor on others.` : `With Σ kᵢ = ${fmtN(p.ks, 2)} > 1 the attributes are substitutes: excelling on one criterion makes up for weakness on the others more easily than in the additive model.`} ${o[0] !== oa[0] ? `Here this changes the winner from ${esc(P.alts[oa[0]])} to <b>${esc(P.alts[o[0]])}</b>.` : `The winner, ${esc(P.alts[o[0]])}, is the same as with the additive model.`}</p><p>Utility independence is weaker than the additive independence needed for U = Σ k<sub>i</sub> u<sub>i</sub>: it allows the interaction measured by k. The k<sub>i</sub> are elicited with lotteries (“best on i, worst elsewhere, for sure, or a p chance of best on everything”), not as importance weights.</p>`; },
  theory(st, p) {
    const P = pb('m'), prod = st.ks.reduce((a, q) => a * (1 + st.k * q), 1), res = Math.abs(1 + st.k - prod), sg = (p.ks < 1 && st.k > 0) || (p.ks > 1 && st.k < 0) || (Math.abs(p.ks - 1) < 1e-9 && Math.abs(st.k) < 1e-9);
    const best = (() => { const u = st.ks.map(() => 1); return Math.abs(st.k) < 1e-12 ? sum(st.ks) : (u.reduce((a, v, j) => a * (1 + st.k * st.ks[j]), 1) - 1) / st.k; })(), top = MC.order(st.s)[0];
    return {
      def: 'Multiplicative form: 1 + k U(x) = Π<sub>i</sub> (1 + k k<sub>i</sub> u<sub>i</sub>(x<sub>i</sub>)), with u<sub>i</sub> ∈ [0, 1], k<sub>i</sub> ∈ (0, 1) and the master constant k > −1, k ≠ 0, the non-zero root of 1 + k = Π (1 + k k<sub>i</sub>). If Σ k<sub>i</sub> = 1 then k = 0 and U = Σ k<sub>i</sub> u<sub>i</sub>. Valid when every attribute is utility independent of the others and there are at least three of them (Keeney, 1974).',
      axTitle: 'Checks',
      ax: [['Master equation', '1 + k = Π (1 + k k<sub>i</sub>)', `residual ${fmtN(res, 2)}`, res < 1e-8], ['Sign of k', 'Σ k<sub>i</sub> < 1 ⇒ k > 0; Σ k<sub>i</sub> > 1 ⇒ −1 < k < 0', `Σ = ${fmtN(p.ks, 3)}, k = ${fmtN(st.k, 4)}`, sg], ['Best on everything', 'U(best, …, best) = 1', fmtN(best, 6), Math.abs(best - 1) < 1e-6], ['Worst on everything', 'U(worst, …, worst) = 0', '0 (every factor is 1)', true]],
      der: [{ h: 'Solving for the master constant', li: [`k<sub>i</sub> = ${st.ks.map(f3).join(', ')} (Σ = ${fmtN(sum(st.ks), 4)}).`, `f(k) = Π (1 + k k<sub>i</sub>) − 1 − k changes sign on ${p.ks < 1 ? '(0, ∞)' : '(−1, 0)'}; bisection gives k = <b>${fmtN(st.k, 6)}</b>.`] }, { h: `Utility of ${esc(P.alts[top])}`, li: [`Factors 1 + k k<sub>i</sub> u<sub>i</sub>: ${st.U[top].map((u, j) => f4(1 + st.k * st.ks[j] * u)).join(' × ')} = ${f4(st.U[top].reduce((a, u, j) => a * (1 + st.k * st.ks[j] * u), 1))}.`, `U = (product − 1) / k = <b>${f4(st.s[top])}</b>.`] }],
      ex: [['Siting an airport: Keeney’s Mexico City study (1973) used a multiplicative utility', 'Two attributes only: the multiplicative form then needs a separate check'], ['Health outcomes where survival and quality of life are complements', 'Using importance weights as the k<sub>i</sub> without lottery questions']],
    };
  },
  csv(st) { const P = pb('m'); return ['alternative,' + P.crit.map((c) => `"u(${c.n})"`).join(',') + ',U,additive', ...P.alts.map((a, i) => `"${a}",${st.U[i].map((v) => v.toFixed(6)).join(',')},${st.s[i].toFixed(6)},${st.add.s[i].toFixed(6)}`), 'k_i,' + st.ks.map((v) => v.toFixed(6)).join(',') + ',k=' + st.k.toFixed(6)].join('\n'); },
});

/* ---------- utility under risk and prospect theory ---------- */
const tkw = (q, g) => (q <= 0 ? 0 : q >= 1 ? 1 : Math.pow(q, g) / Math.pow(Math.pow(q, g) + Math.pow(1 - q, g), 1 / g));
const tkv = (x, a, lam) => (x >= 0 ? Math.pow(x, a) : -lam * Math.pow(-x, a));
const tkInv = (v, a, lam) => (v >= 0 ? Math.pow(v, 1 / a) : -Math.pow(-v / lam, 1 / a));
function cptOf(xs, ps, ref, a, lam, g) {
  const o = xs.map((x, s) => ({ x: x - ref, p: ps[s], s })), G = o.filter((q) => q.x > 0).sort((u, v) => v.x - u.x), L = o.filter((q) => q.x < 0).sort((u, v) => u.x - v.x), pi = new Array(xs.length).fill(0);
  let V = 0, c = 0;
  for (const q of G) { const w1 = tkw(c + q.p, g) - tkw(c, g); c += q.p; V += w1 * tkv(q.x, a, lam); pi[q.s] = w1; }
  c = 0; for (const q of L) { const w1 = tkw(c + q.p, g) - tkw(c, g); c += q.p; V += w1 * tkv(q.x, a, lam); pi[q.s] = w1; }
  return { V, pi, ce: ref + tkInv(V, a, lam) };
}
function utilRun(P, p) {
  const all = P.X.flat(), lo = Math.min(...all), hi = Math.max(...all) === lo ? lo + 1 : Math.max(...all), pr = MC.wn(P.pr.map((v) => Math.max(0, +v || 0)));
  const u = (x) => MC.vshape((x - lo) / (hi - lo), p.g), uinv = (e) => lo + (hi - lo) * (Math.abs(p.g) < 1e-6 ? e : -Math.log(1 - e * (1 - Math.exp(-p.g))) / p.g);
  const acts = P.acts.map((a, i) => {
    const xs = P.X[i], ev = sum(xs.map((x, s) => pr[s] * x)), eu = sum(xs.map((x, s) => pr[s] * u(x))), ce = uinv(eu), sd = Math.sqrt(sum(xs.map((x, s) => pr[s] * (x - ev) ** 2)));
    const c = cptOf(xs, pr, p.ref, p.al, p.lam, p.tg);
    const cl = (v) => (Math.abs(v) < 1e-9 * (hi - lo) ? 0 : v);
    return { ev: cl(ev), eu, ce: cl(ce), rp: cl(ev - ce), sd: cl(sd), cpt: cl(c.V), cce: cl(c.ce), pi: c.pi };
  });
  const by = (k) => acts.map((a) => a[k]).indexOf(Math.max(...acts.map((a) => a[k])));
  return { lo, hi, pr, u, uinv, acts, bEV: by('ev'), bEU: by('eu'), bCPT: by('cpt'), sel: null };
}
scene({
  id: 'utility', fam: 'val', name: 'Utility and attitude to risk', title: 'Expected utility, risk attitude and prospect theory',
  kind: 'pay',
  blurb: 'Bernoulli (1738) resolved the St Petersburg paradox by valuing money through a concave <b>utility</b>; von Neumann and Morgenstern (1944) showed that a decision maker obeying four axioms ranks risky acts by <b>expected utility</b>. The <b>certainty equivalent</b> is the sure amount worth as much as the gamble, and the <b>risk premium</b> what one gives up to avoid the risk. Kahneman and Tversky’s <b>prospect theory</b> (1979, 1992) describes how people actually choose: gains and losses from a reference point, losses weighing about twice as much, and small probabilities overweighted.',
  params: [{ k: 'model', l: 'Model', t: 'sel', o: [['eu', 'Expected utility (exponential)'], ['cpt', 'Cumulative prospect theory']], def: 'eu' },
    { k: 'g', l: 'Risk aversion γ (0 neutral, < 0 seeking)', t: 'num', min: -6, max: 8, step: 0.25, def: 2, live: true, vis: (p) => p.model === 'eu' },
    { k: 'ref', l: 'Reference point', t: 'num', min: -1000, max: 1000, step: 0.5, def: 0, vis: (p) => p.model === 'cpt' },
    { k: 'al', l: 'Curvature α of the value function', t: 'num', min: 0.2, max: 1, step: 0.02, def: 0.88, live: true, vis: (p) => p.model === 'cpt' },
    { k: 'lam', l: 'Loss aversion λ', t: 'num', min: 1, max: 4, step: 0.05, def: 2.25, live: true, vis: (p) => p.model === 'cpt' },
    { k: 'tg', l: 'Probability weighting γ', t: 'num', min: 0.3, max: 1, step: 0.01, def: 0.61, live: true, vis: (p) => p.model === 'cpt' }],
  howto: 'Each lane is one act of the payoff table in Fig. 2: the curve is the utility (or, under prospect theory, the value) of money, the dots are the possible outcomes sized by their probability, the dashed line is the expected utility and where it meets the curve sits the certainty equivalent. The red bar on the floor between the certainty equivalent and the expected value is the risk premium. Slide γ from negative (risk seeking) to positive (risk averse).',
  hint: 'Lanes: acts · dots: outcomes (size: probability) · red: risk premium',
  init(p) { return utilRun(pb('pay'), p); },
  update(st, p) { Object.assign(st, utilRun(pb('pay'), p), { sel: st.sel }); },
  pick(st, p, id) { const m = /^a:(\d+)/.exec(id || ''); if (!m) return false; st.sel = st.sel === +m[1] ? null : +m[1]; return true; },
  hover3(st, p, id) { const P = pb('pay'), m = /^o:(\d+):(\d+)/.exec(id || '') || /^a:(\d+)/.exec(id || ''); if (!m) return ''; const i = +m[1], A = st.acts[i]; if (m[2] !== undefined) { const s = +m[2]; return `<b>${esc(P.acts[i])}</b> if ${esc(P.states[s])}: ${fmtN(P.X[i][s], 4)} ${esc(P.u)} with p = ${f3(st.pr[s])}${p.model === 'cpt' ? ` · decision weight ${f3(A.pi[s])}` : ` · u = ${f3(st.u(P.X[i][s]))}`}`; } return `<b>${esc(P.acts[i])}</b>: EV ${fmtN(A.ev, 4)} · CE ${fmtN(p.model === 'cpt' ? A.cce : A.ce, 4)} ${esc(P.u)}`; },
  statement: (p, st) => { if (!st) return ''; const P = pb('pay'); return p.model === 'cpt' ? `prospect theory: ${esc(P.acts[st.bCPT])} (CE ${fmtN(st.acts[st.bCPT].cce, 4)} ${esc(P.u)}) · expected value: ${esc(P.acts[st.bEV])}` : `γ = ${fmtN(p.g, 2)}: ${esc(P.acts[st.bEU])} (CE ${fmtN(st.acts[st.bEU].ce, 4)} ${esc(P.u)}) · expected value: ${esc(P.acts[st.bEV])}`; },
  status: (st, p) => (p.model === 'cpt' ? 'prospect theory' : Math.abs(p.g) < 1e-6 ? 'risk neutral' : p.g > 0 ? 'risk averse' : 'risk seeking'),
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'Each act on the utility curve', html: 'Expected value, utility and certainty equivalents' },
    html: { render(st, p) {
      const P = pb('pay'), u = esc(P.u);
      const rows = P.acts.map((a, i) => { const A = st.acts[i]; return { cls: (p.model === 'cpt' ? st.bCPT : st.bEU) === i ? 'on' : '', c: [`${ldot(AC(i))}${esc(a)}`, `<span class="v">${fmtN(A.ev, 4)}</span>`, `<span class="v">${fmtN(A.sd, 4)}</span>`, `<span class="v">${f4(A.eu)}</span>`, `<b class="v">${fmtN(A.ce, 4)}</b>`, `<span class="v ${A.rp > 1e-9 ? 'bad-t' : ''}">${fmtN(A.rp, 4)}</span>`, `<span class="v">${fmtN(A.cpt, 4)}</span>`, `<b class="v">${fmtN(A.cce, 4)}</b>`] }; });
      return `${tab(['Act', `EV (${u})`, 'Std dev', 'EU', `CE (${u})`, 'Risk premium', 'CPT value', `CPT CE (${u})`], rows)}<p class="note2">Utility u(x) = (1 − e<sup>−γz</sup>)/(1 − e<sup>−γ</sup>) with z = (x − ${fmtN(st.lo, 4)})/(${fmtN(st.hi - st.lo, 4)}): exponential, constant absolute risk aversion. Prospect theory: v(x) = x<sup>α</sup> for gains and −λ(−x)<sup>α</sup> for losses relative to ${fmtN(p.ref, 4)}, decision weights from w(p) = p<sup>γ</sup>/(p<sup>γ</sup> + (1 − p)<sup>γ</sup>)<sup>1/γ</sup> applied to cumulative probabilities (Tversky and Kahneman, 1992; the same γ for gains and losses here).</p>`;
    } } }),
  cam: () => { const m = pb('pay').acts.length; return { th: -1.2, ph: 0.48, r: 12.6 + m * 0.9, tz: 0.9, tx: -0.8 }; },
  ax3: null,
  d3(V, st, p) {
    const P = pb('pay'), m = P.acts.length; if (!V.setKey(`utility|${pbRev(['pay'])}|${JSON.stringify(p)}|${st.sel}|${isDark()}`)) return;
    const g = V.stat, Wd = 6.4, H = 2.1, dy = 1.35, y0 = (-(m - 1) * dy) / 2, X = (x) => -Wd / 2 + (Wd * (x - st.lo)) / (st.hi - st.lo);
    const cpt = p.model === 'cpt', vv = (x) => tkv(x - p.ref, p.al, p.lam), xs = range(61).map((q) => st.lo + ((st.hi - st.lo) * q) / 60), vs = xs.map(vv), vlo = Math.min(...vs), vhi = Math.max(...vs), Zc = (v) => (H * (v - vlo)) / (vhi - vlo || 1);
    const Z = (x) => (cpt ? Zc(vv(x)) : H * st.u(x));
    V.box(g, [0, 0, -0.03], [Wd + 0.8, m * dy + 0.4, 0.04], baseHex(), { opacity: 0.5 });
    for (const t of niceTicks(st.lo, st.hi, 6)) V.label(g, fmtN(t, 4), [X(t), y0 - 0.9, 0], ink3(), { ui: true, size: 1.35 });
    P.acts.forEach((a, i) => {
      const y = y0 + i * dy, A = st.acts[i], c = hexN(AC(i)), dim = st.sel !== null && st.sel !== i, op = dim ? 0.25 : 1, ce = cpt ? A.cce : A.ce, lev = cpt ? Zc(A.cpt) : H * A.eu;
      V.curve(g, xs.map((x) => [X(x), y, Z(x)]), c, { r: 0.022, opacity: op });
      if (cpt && p.ref > st.lo && p.ref < st.hi) V.curve(g, [[X(p.ref), y, 0], [X(p.ref), y, H]], ink3Hex(), { dash: 0.07, opacity: 0.5 });
      P.X[i].forEach((x, s) => { if (st.pr[s] <= 0) return; V.ball(g, [X(x), y, Z(x)], 0.05 + 0.17 * Math.sqrt(cpt ? Math.max(0, A.pi[s]) : st.pr[s]), c, { pick: `o:${i}:${s}`, opacity: op }); });
      V.curve(g, [[X(st.lo), y, lev], [X(clamp(ce, st.lo, st.hi)), y, lev]], c, { dash: 0.09, opacity: 0.8 * op });
      V.curve(g, [[X(clamp(ce, st.lo, st.hi)), y, lev], [X(clamp(ce, st.lo, st.hi)), y, 0]], c, { dash: 0.06, opacity: 0.8 * op });
      const rp = A.ev - ce; if (Math.abs(rp) > 1e-9) V.cyl(g, [X(clamp(ce, st.lo, st.hi)), y, 0.04], [X(A.ev), y, 0.04], 0.05, rp > 0 ? hexN(COL.bad) : hexN(COL.ok), { opacity: 0.9 * op });
      V.box(g, [X(A.ev), y, 0.12], [0.06, 0.3, 0.22], inkHex(), { opacity: op });
      V.card(g, [short(a, 18), `EV ${fmtN(A.ev, 3)} · CE ${fmtN(ce, 3)}`], [X(st.lo) - 1.35, y, 0.4], { size: 1.55, color: AC(i), border: (cpt ? st.bCPT : st.bEU) === i ? COL.ok : AC(i), lw: (cpt ? st.bCPT : st.bEU) === i ? 6 : 3, pick: 'a:' + i });
    });
  },
  legend: () => `${altLegend({ alts: pb('pay').acts })}${swatches([[COL.bad, 'risk premium (EV above CE)'], [COL.ok, 'negative premium (risk seeking)'], [inkC(), 'tick: expected value']])}`,
  tiles(st, p) {
    const P = pb('pay'), b = p.model === 'cpt' ? st.bCPT : st.bEU, A = st.acts[b];
    return [{ l: 'Best by expected value', v: esc(P.acts[st.bEV]), s: `EV ${fmtN(st.acts[st.bEV].ev, 4)} ${esc(P.u)}` }, { l: p.model === 'cpt' ? 'Best by prospect theory' : 'Best by expected utility', v: esc(P.acts[b]), s: `CE ${fmtN(p.model === 'cpt' ? A.cce : A.ce, 4)} ${esc(P.u)}` }, { l: 'Its risk premium', v: fmtN(A.ev - (p.model === 'cpt' ? A.cce : A.ce), 4), s: esc(P.u) }, { l: 'Attitude changes the choice', v: b === st.bEV ? 'no' : 'yes', s: b === st.bEV ? 'same act as by expected value' : 'a safer or riskier act wins' }];
  },
  charts(st, p) {
    const P = pb('pay');
    if (p.model === 'cpt') { const qs = range(51).map((q) => q / 50); return { c1: { title: 'Probability weighting w(p) against p', series: [{ name: `w(p), γ = ${fmtN(p.tg, 2)}`, color: COL.purple, data: qs.map((q) => [q, tkw(q, p.tg)]), w: 2.6 }, { name: 'p', color: ink3(), data: [[0, 0], [1, 1]], dash: '5 4', w: 1.2 }], xlab: 'probability', ylab: 'decision weight' }, c2: { title: 'Value function: losses loom larger', series: [{ name: 'v(x)', color: COL.blue, data: range(61).map((q) => { const x = -100 + (200 * q) / 60; return [x, tkv(x, p.al, p.lam)]; }), w: 2.6 }], xlab: 'gain or loss', ylab: 'value' } }; }
    const gs = range(57).map((q) => -6 + (14 * q) / 56), R = gs.map((g) => utilRun(P, Object.assign({}, p, { g })).acts.map((a) => a.ce));
    return { c1: { title: 'Certainty equivalent of each act as risk aversion grows', series: [...P.acts.map((a, i) => ({ name: a, color: AC(i), data: gs.map((g, q) => [g, R[q][i]]), w: 2.2 })), { name: 'now', color: ink3(), data: [[p.g, Math.min(...R.flat())], [p.g, Math.max(...R.flat())]], dash: '4 4', w: 1.2 }], xlab: 'risk aversion γ', ylab: 'certainty equivalent' } };
  },
  notes(st, p) {
    const P = pb('pay'), gs = range(141).map((q) => -6 + q * 0.1), sw = [];
    let prev = null; for (const g of gs) { const b = utilRun(P, Object.assign({}, p, { g })).bEU; if (prev !== null && b !== prev) sw.push([g, prev, b]); prev = b; }
    return `<p>${sw.length ? `The choice depends on the attitude to risk: ${sw.map(([g, a, b]) => `at γ ≈ ${fmtN(g, 2)} the best act changes from ${esc(P.acts[a])} to ${esc(P.acts[b])}`).join('; ')}.` : 'Over the whole range of risk attitudes shown the same act stays best, so the decision does not hinge on the attitude to risk.'} An exponential utility has constant risk aversion: adding the same amount to every payoff changes no choice (Pratt, 1964).</p><p>Prospect theory is a description, not a prescription: it explains why people buy both insurance and lottery tickets, and why framing an outcome as a loss changes choices. Decision analysis uses it to spot biases in the judgments it elicits.</p>`;
  },
  theory(st, p) {
    const P = pb('pay'), b = st.bEU, A = st.acts[b], ordOK = (() => { const e = st.acts.map((a) => a.eu), c = st.acts.map((a) => a.ce); return range(e.length).every((i) => range(e.length).every((j) => (e[i] - e[j]) * (c[i] - c[j]) >= -1e-9)); })(), av = p.g > 1e-6 ? st.acts.every((a) => a.ce <= a.ev + 1e-9) : 'text';
    return {
      def: 'Expected utility: EU(a) = Σ<sub>s</sub> p<sub>s</sub> u(x<sub>as</sub>); certainty equivalent CE = u<sup>−1</sup>(EU); risk premium RP = EV − CE (positive for a risk-averse, concave u). The von Neumann–Morgenstern axioms (completeness, transitivity, continuity, independence) imply that such a u exists and is unique up to a positive affine change. Arrow–Pratt absolute risk aversion r(x) = −u″(x)/u′(x) is constant for the exponential utility.',
      axTitle: 'Checks with your payoffs',
      ax: [['Utility increasing', 'more money is never worse', 'yes for every γ', true], ['Risk aversion ⇒ CE ≤ EV', 'Jensen’s inequality for concave u', p.g > 1e-6 ? (av ? 'every act' : 'violated') : 'only applies when γ > 0', av], ['CE ranks like EU', 'u<sup>−1</sup> is increasing', ordOK ? 'yes' : 'no', ordOK], ['Probabilities', 'Σ p = 1 (rescaled if needed)', fmtN(sum(P.pr), 4), Math.abs(sum(P.pr) - 1) < 1e-6 ? true : 'text']],
      der: [{ h: `${esc(P.acts[b])} under expected utility (γ = ${fmtN(p.g, 2)})`, li: [...P.states.map((s, k) => `${esc(s)}: p = ${f3(st.pr[k])}, x = ${fmtN(P.X[b][k], 4)}, u = ${f4(st.u(P.X[b][k]))}`), `EU = Σ p u = <b>${f4(A.eu)}</b>; EV = ${fmtN(A.ev, 5)}.`, `CE = u<sup>−1</sup>(${f4(A.eu)}) = <b>${fmtN(A.ce, 5)}</b>; risk premium ${fmtN(A.rp, 5)} ${esc(P.u)}.`] }],
      ex: [['Insurance: paying a premium above the expected loss is rational for a risk-averse buyer', 'Choosing by expected value for a one-off bet that could ruin the firm'], ['The Allais paradox: most people violate the independence axiom', 'Framing the same outcome as a gain or a loss and getting different choices']],
    };
  },
  csv(st) { const P = pb('pay'); return ['act,EV,std,EU,CE,risk_premium,CPT_value,CPT_CE', ...P.acts.map((a, i) => { const A = st.acts[i]; return `"${a}",${[A.ev, A.sd, A.eu, A.ce, A.rp, A.cpt, A.cce].map((v) => v.toFixed(6)).join(',')}`; })].join('\n'); },
});

addCases(
  { id: 'mavt-car', sid: 'mavt', pb: { m: 'car' }, prep: { m: (P) => { P.crit[3].rho = 2.5; P.crit[2].rho = 1.5; } }, p: { f: '3' }, title: 'Value functions for the family car', note: 'Boot space (ρ = 2.5) and safety (ρ = 1.5) show diminishing returns: the first litres and safety points matter most. The chart shows the value function of boot space with the cars on it.' },
  { id: 'mavt-energy', sid: 'mavt', pb: { m: 'energy' }, prep: { m: (P) => { P.crit[0].rho = -2; } }, p: { f: '0' }, xp: true, title: 'A convex value function', note: 'Life-cycle CO₂ with ρ = −2: cutting emissions from 820 to 400 g/kWh is worth little; most of the value lies in getting close to zero. Watch the ranking as you change ρ.' },
  { id: 'maut-car', sid: 'maut', pb: { m: 'car' }, p: { ks: 0.5, a: '0', b: '2' }, title: 'Complementary attributes', note: 'With Σ kᵢ = 0.5 price and safety are complements: the surface sags, so a car that is good on both gains relative to the additive grid.' },
  { id: 'maut-subst', sid: 'maut', pb: { m: 'flat' }, p: { ks: 1.6, a: '0', b: '1' }, xp: true, title: 'Substitutes', note: 'With Σ kᵢ = 1.6 the surface bulges: being excellent on one attribute is nearly enough. Compare the winner with the additive one in the tiles.' },
  { id: 'ut-wildcat', sid: 'utility', pb: { pay: 'wildcat' }, p: { model: 'eu', g: 2 }, title: 'The wildcatter’s attitude to risk', note: 'Drilling has the highest expected value, but a risk-averse wildcatter (γ = 2) prefers to sell the lease for a sure 15. The chart shows where the choice switches.' },
  { id: 'ut-invest', sid: 'utility', pb: { pay: 'invest' }, p: { model: 'eu', g: 4 }, xp: true, title: 'Shares, bonds or gold?', note: 'Raise γ from 0 and watch the certainty equivalents of the four investments cross. Which investor prefers gold?' },
  { id: 'ut-cpt', sid: 'utility', pb: { pay: 'launch' }, p: { model: 'cpt', ref: 0, al: 0.88, lam: 2.25, tg: 0.61 }, title: 'Prospect theory and a product launch', note: 'With Tversky and Kahneman’s parameters the possible loss of 8 M$ weighs 2.25 times as much as a gain, and the regional launch wins although the national one has the higher expected value. Set λ to 1 and the national launch wins. Or raise the reference point to 8 (a big success was expected): almost every outcome is now a loss, people take risks to avoid losses, and the national launch wins again.' },
);
