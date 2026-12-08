/* =====================================================================
   Family: weights. From a ranking of the criteria (ROC, rank sum,
   reciprocal, exponent), swing weighting, objective weights from the
   data (entropy, CRITIC, spread) and the Best–Worst Method
   ===================================================================== */
const withW = (P, w) => Object.assign({}, P, { crit: P.crit.map((c, j) => Object.assign({}, c, { w: w[j] })) });
/* write a weight vector into the problem (scaled so the largest is 100) */
function useW(w, msg) { const P = pb('m'), mx = Math.max(...w) || 1; P.crit.forEach((c, j) => (c.w = +((100 * w[j]) / mx).toFixed(1))); pbTouch('m', 'struct'); toast(msg || 'Weights updated'); }
const useBtn = (l = 'Use these weights in every topic') => `<button class="btn sm" data-act="use" title="Copy these weights into the decision matrix (Fig. 2)">${l}</button>`;
/* how a weight vector ranks the alternatives with a weighted sum of min–max values */
const rankWith = (P, w) => MC.wsm(withW(P, w), 'minmax');
function wTable(P, rows) {
  return `<table class="st mx"><tr><th>Weights</th>${P.crit.map((c, j) => `<th>${cn(P, j)}</th>`).join('')}<th>Winner</th></tr>${rows.map(([nm, w, on]) => { const R = rankWith(P, w), top = R.r.indexOf(1); return `<tr class="${on ? 'on' : ''}"><th>${nm}</th>${w.map((v, j) => `<td class="v" style="${heat(v, 0, Math.max(...rows.flatMap((r) => r[1])), { col: KC(j) })}">${pct(v)}</td>`).join('')}<td>${an(P, top)}</td></tr>`; }).join('')}</table>`;
}

/* ---------- weights from ranks ---------- */
const RANKW = [['roc', 'Rank-order centroid (ROC)'], ['rs', 'Rank sum (RS)'], ['rr', 'Rank reciprocal (RR)'], ['re', 'Rank exponent (RE)'], ['eq', 'Equal weights']];
scene({
  id: 'ranks', fam: 'wgt', name: 'Weights from a ranking', title: 'Weights from a ranking of the criteria',
  kind: 'm', ed: ['rk', 'w'], wts: false,
  blurb: 'People find it easier to say which criterion matters most than by how much. <b>Surrogate weights</b> turn a ranking into numbers. The <b>rank-order centroid</b> (Barron and Barrett, 1996) is the average of all weight vectors consistent with the ranking: the centre of the region w₁ ≥ w₂ ≥ … ≥ wₙ of the weight simplex. Rank-sum and reciprocal weights are older rules of thumb (Stillwell, Seaver and Edwards, 1981).',
  params: [{ k: 'how', l: 'Rule', t: 'sel', o: RANKW, def: 'roc' }, { k: 'z', l: 'Exponent z (RE)', t: 'num', min: 0, max: 5, step: 0.1, def: 2, vis: (p) => p.how === 're' }],
  objTitle: 'Use the result', extra: () => useBtn(),
  act(a, st) { if (a === 'use') useW(st.w, 'Weights from the ranking copied to the decision matrix'); },
  howto: 'Set the importance ranks in Fig. 2 (1 = most important; ties allowed). Each row of bars is one rule, each colour a criterion: compare how steeply the rules fall from the first criterion to the last. The table shows which alternative each rule would pick with a weighted sum.',
  hint: 'Rows: weighting rules · colours: criteria · height: weight',
  init(p) { const P = pb('m'), rk = P.crit.map((c) => c.rk); return { rk, w: MC.rankW(rk, p.how, p.z), all: RANKW.map(([k]) => MC.rankW(rk, k, p.z)), sel: null }; },
  hover3(st, p, id) { const P = pb('m'), m = /^c:(\d+):(\d+)/.exec(id || ''); return m ? `${RANKW[+m[1]][1]} · ${esc(P.crit[+m[2]].n)} (rank ${st.rk[+m[2]]}): <b>${pct(st.all[+m[1]][+m[2]])}</b>` : ''; },
  statement: (p, st) => { const P = pb('m'); if (!st) return ''; return `${RANKW.find((r) => r[0] === p.how)[1]}: ${P.crit.map((c, j) => `${esc(c.n)} ${pct(st.w[j], 0)}`).join(' · ')}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'Weights under each rule', html: 'Weights and the winner they give' },
    html: { render(st, p) { const P = pb('m'); return `${wTable(P, [['Your weights', MC.W(P), false], ...RANKW.map(([k, nm], i) => [nm.replace(/ \(.*\)/, ''), st.all[i], k === p.how])])}<p class="note2">Ranks used: ${P.crit.map((c, j) => `${esc(c.n)} ${st.rk[j]}`).join(' · ')}. The winner is the alternative with the highest weighted sum of min–max scores.</p>`; } } }),
  cam: () => { const P = pb('m'); return camBars(5, P.crit.length); },
  ax3: null,
  d3(V, st, p) {
    const P = pb('m'); if (!V.setKey(mKey('ranks', st, p))) return;
    bars3(V, V.stat, st.all, { rows: RANKW.map((r) => r[1].replace(/ \(.*\)/, '')), cols: P.crit.map((c, j) => `${c.n} (#${st.rk[j]})`), col: (i, j) => KC(j), dim: (i) => RANKW[i][0] !== p.how, pick: (i, j) => `c:${i}:${j}`, H: 2.4, val: (i, j) => (RANKW[i][0] === p.how ? pct(st.all[i][j], 0) : '') });
  },
  legend: () => critLegend(pb('m')),
  tiles(st, p) { const P = pb('m'), j = st.rk.indexOf(Math.min(...st.rk)), R = rankWith(P, st.w), top = R.r.indexOf(1); return [{ l: 'Top criterion', v: esc(P.crit[j].n), s: `weight ${pct(st.w[j])}` }, { l: 'Bottom criterion', v: pct(Math.min(...st.w)), s: 'smallest weight' }, { l: 'Ratio top / bottom', v: fmtN(Math.max(...st.w) / Math.max(1e-9, Math.min(...st.w)), 3), s: '' }, { l: 'Winner', v: esc(P.alts[top]), s: 'weighted sum of min–max scores' }]; },
  charts(st, p) {
    const n = st.rk.length;
    return { c1: { title: `Weight against rank position (n = ${n})`, series: RANKW.map(([k, nm], i) => ({ name: nm, color: CATX[i], data: range(n).map((r) => [r + 1, MC.rankW(range(n).map((x) => x + 1), k, p.z)[r]]), marks: true, w: k === p.how ? 3.2 : 1.8 })), xlab: 'rank', ylab: 'weight' } };
  },
  notes(st, p) { return `<p>ROC gives the steepest fall among the classic rules: with ${st.rk.length} criteria the first gets ${pct(MC.rankW(range(st.rk.length).map((x) => x + 1), 'roc')[0])} and the last ${pct(MC.rankW(range(st.rk.length).map((x) => x + 1), 'roc')[st.rk.length - 1])}. In simulations it picks the same best alternative as the “true” weights more often than the other rules (Barron and Barrett, 1996), which is why SMARTER (Edwards and Barron, 1994) uses it. Rank-sum weights are flatter; reciprocal weights fall fastest at the top.</p>`; },
  theory(st, p) {
    const n = st.rk.length, rng = makeRng(7), N = 4000, acc = new Array(n).fill(0);
    for (let s = 0; s < N; s++) { const e = range(n).map(() => -Math.log(1 - rng.uni(0, 1))), t = sum(e); const w = e.map((x) => x / t).sort((a, b) => b - a); w.forEach((v, j) => (acc[j] += v / N)); }
    const roc = MC.rankW(range(n).map((x) => x + 1), 'roc'), err = Math.max(...roc.map((v, j) => Math.abs(v - acc[j]))), wd = MC.rankW(range(n).map((x) => x + 1), p.how, p.z);
    return {
      def: `With the criteria ranked 1 (most important) to n = ${n}: ROC w<sub>r</sub> = (1/n) Σ<sub>k=r</sub><sup>n</sup> 1/k · rank sum w<sub>r</sub> = 2(n + 1 − r) / (n(n + 1)) · reciprocal w<sub>r</sub> = (1/r) / Σ<sub>k</sub> 1/k · exponent w<sub>r</sub> ∝ (n + 1 − r)<sup>z</sup>. Tied criteria each take the weight of their shared rank, and the vector is then renormalised.`,
      axTitle: 'Checks with your numbers',
      ax: [['Sum to one', 'Σ w = 1', fmtN(sum(st.w), 6), Math.abs(sum(st.w) - 1) < 1e-9], ['Order kept', 'a better rank never gets a smaller weight', 'checked', range(n).every((a) => range(n).every((b) => !(st.rk[a] < st.rk[b]) || st.w[a] >= st.w[b] - 1e-12))], ['ROC is a centroid', 'the mean of random weights sorted in decreasing order', `Monte Carlo (4 000 samples) within ${fmtN(err, 2)}`, err < 0.02]],
      der: [{ h: `${RANKW.find((r) => r[0] === p.how)[1]}, n = ${n}`, li: range(n).map((r) => `rank ${r + 1}: w = ${p.how === 'roc' ? `(1/${n})(${range(n - r).map((k) => '1/' + (r + 1 + k)).join(' + ')})` : p.how === 'rs' ? `2·${n + 1 - (r + 1)} / (${n}·${n + 1})` : p.how === 'rr' ? `(1/${r + 1}) / ${fmtN(sum(range(n).map((k) => 1 / (k + 1))), 4)}` : p.how === 're' ? `${n - r}^${p.z} / Σ` : '1/' + n} = <b>${f4(wd[r])}</b>`) }],
      ex: [['SMARTER: rank the swings, then use ROC weights', 'Ranks with ties: “price and safety matter equally, then comfort”'], ['Asking for ranks only loses the information of how strongly one criterion outweighs another', 'Ranks of criteria whose ranges are tiny: a top-ranked criterion may not separate the alternatives at all']],
    };
  },
});

/* ---------- swing weighting ---------- */
scene({
  id: 'swing', fam: 'wgt', name: 'Swing weighting', title: 'Swing weights: what is it worth to move from worst to best?',
  kind: 'm', ed: ['dir', 'sw', 'lo', 'hi', 'w'], wts: false,
  blurb: 'A weight only means something together with the range it applies to: the weight of price depends on whether the cars differ by $1 000 or $20 000. <b>Swing weighting</b> (von Winterfeldt and Edwards, 1986) asks: imagine an alternative that is worst on everything; which single criterion would you most like to swing from its worst to its best level? That swing scores 100; every other swing is rated against it. The weights are the normalised swing scores.',
  params: [{ k: 'smarter', l: 'Also show SMARTER (ROC from the order of the swings)', t: 'bool', def: true }],
  objTitle: 'Use the result', extra: () => useBtn('Use the swing weights'),
  act(a, st) { if (a === 'use') useW(st.w, 'Swing weights copied to the decision matrix'); },
  howto: 'Rate each swing in Fig. 2 (row “Swing”): 100 for the swing you value most, less for the others. Each arrow rises from the worst level of a criterion to its best, its height being the swing score. Change the range (low and high ends) and see why the score should change with it.',
  hint: 'Arrow height: the swing score · from the worst level to the best',
  init() {
    const P = pb('m'), sw = P.crit.map((c) => Math.max(0, +c.sw || 0)), t = sum(sw) || 1, w = sw.map((v) => v / t);
    const rk = sw.map((v) => 1 + sw.filter((u) => u > v).length);
    return { sw, w, roc: MC.rankW(rk, 'roc'), rg: P.crit.map((_, j) => MC.range(P, j)), sel: null };
  },
  hover3(st, p, id) { const P = pb('m'), m = /^k:(\d+)/.exec(id || ''); if (!m) return ''; const j = +m[1], c = P.crit[j], [lo, hi] = st.rg[j]; return `<b>${esc(c.n)}</b>: from ${fmtN(c.dir > 0 ? lo : hi, 4)} to ${fmtN(c.dir > 0 ? hi : lo, 4)}${unitOf(c)} · swing ${st.sw[j]} · weight ${pct(st.w[j])}`; },
  pick: () => false,
  statement: (p, st) => { if (!st) return ''; const P = pb('m'); return `swing weights: ${P.crit.map((c, j) => `${esc(c.n)} ${pct(st.w[j], 0)}`).join(' · ')}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'Swings from the worst level to the best', html: 'From swings to weights' },
    html: { render(st, p) {
      const P = pb('m'), rows = P.crit.map((c, j) => { const [lo, hi] = st.rg[j]; return [cn(P, j), `${fmtN(c.dir > 0 ? lo : hi, 4)} → ${fmtN(c.dir > 0 ? hi : lo, 4)}${esc(unitOf(c))}`, `<span class="v">${st.sw[j]}</span>`, `<b class="v">${pct(st.w[j])}</b>`, p.smarter ? `<span class="v">${pct(st.roc[j])}</span>` : '', `<span class="v">${pct(MC.W(P)[j])}</span>`]; });
      return `${tab(['Criterion', 'Swing (worst → best)', 'Score', 'Swing weight', p.smarter ? 'SMARTER' : '', 'Current'], rows)}<p class="note2">w<sub>j</sub> = s<sub>j</sub> / Σ s<sub>k</sub>. The hypothetical worst alternative scores 0 on every value scale; the best swing defines 100.</p>${wTable(P, [['Swing weights', st.w, true], ['SMARTER (ROC)', st.roc, false], ['Current weights', MC.W(P), false]])}`;
    } } }),
  cam: () => ({ th: -1.25, ph: 0.45, r: 13, tz: 1.1 }),
  ax3: null,
  d3(V, st, p) {
    const P = pb('m'), n = P.crit.length; if (!V.setKey(mKey('swing', st, p))) return;
    const g = V.stat, mx = Math.max(1, ...st.sw), H = 3.2, x0 = (-(n - 1) * 1.15) / 2;
    V.box(g, [0, 0, -0.03], [n * 1.15 + 0.6, 2.2, 0.05], baseHex(), { opacity: 0.5 });
    V.card(g, ['worst on everything', 'value 0'], [x0 - 1.3, 0, 0.1], { size: 1.1, color: COL.bad, border: COL.bad });
    P.crit.forEach((c, j) => {
      const x = x0 + j * 1.15, h = (st.sw[j] / mx) * H;
      V.cyl(g, [x, 0, 0], [x, 0, Math.max(0.02, h)], 0.2, hexN(KC(j)), { opacity: 0.9, pick: 'k:' + j });
      if (h > 0.05) V.arrow(g, [x + 0.34, 0, 0], [x + 0.34, 0, h], hexN(KC(j)), 0.025);
      V.label(g, String(st.sw[j]), [x, 0, h + 0.3], inkC(), { ui: true, size: 1.5 });
      V.label(g, pct(st.w[j], 0), [x, 0, h + 0.62], KC(j), { ui: true, size: 1.2 });
      V.card(g, [short(c.n, 16), `${fmtN(c.dir > 0 ? st.rg[j][0] : st.rg[j][1], 3)} → ${fmtN(c.dir > 0 ? st.rg[j][1] : st.rg[j][0], 3)}`], [x, -1.1, 0.05], { size: 0.95, color: KC(j), border: KC(j), center: [0.5, 1], pick: 'k:' + j });
    });
    V.curve(g, [[x0 - 0.7, 0, H], [x0 + (n - 1) * 1.15 + 0.7, 0, H]], ink3Hex(), { dash: 0.1, opacity: 0.6 });
    V.label(g, '100', [x0 + (n - 1) * 1.15 + 1.0, 0, H], ink3(), { ui: true, size: 1.3 });
  },
  legend: () => critLegend(pb('m')),
  tiles(st) { const P = pb('m'), j = st.sw.indexOf(Math.max(...st.sw)), R = rankWith(P, st.w), top = R.r.indexOf(1); return [{ l: 'Most valued swing', v: esc(P.crit[j].n), s: `weight ${pct(st.w[j])}` }, { l: 'Sum of swing scores', v: fmtN(sum(st.sw), 4), s: 'normalised to 1' }, { l: 'Winner (swing weights)', v: esc(P.alts[top]), s: 'weighted sum of min–max scores' }, { l: 'Largest change from current', v: pct(Math.max(...st.w.map((v, k) => Math.abs(v - MC.W(P)[k])))), s: 'weight points' }]; },
  charts(st) { const P = pb('m'); return { c1: { title: 'Swing weights (bars) compared with the current weights (thin)', svg: barsSVG(P.crit.flatMap((c, j) => [{ l: c.n + ' (swing)', v: st.w[j], c: KC(j), t: pct(st.w[j]) }, { l: c.n + ' (current)', v: MC.W(P)[j], c: KC(j), op: 0.35, t: pct(MC.W(P)[j]) }]), { rh: 16 }) } }; },
  notes(st) { const P = pb('m'), j = st.sw.indexOf(Math.max(...st.sw)); return `<p>The question “how important is price?” has no answer without a range. Swing weighting makes the range explicit: <b>${esc(P.crit[j].n)}</b> gets the largest weight here because moving from its worst to its best level is the swing you value most, not because it is abstractly “important”. If an alternative with a much worse price were added, the price swing would grow and should be rated again. Ignoring this is the most common error in practice (Keeney, 2002).</p>`; },
  theory(st) {
    const P = pb('m'), t = sum(st.sw), ok = st.sw.some((v) => v === 100);
    return {
      def: 'With value functions v<sub>j</sub> scaled from 0 at the worst level to 1 at the best, the additive value V(a) = Σ w<sub>j</sub> v<sub>j</sub>(a) makes w<sub>j</sub> the value of swinging criterion j from worst to best. If swing j is judged worth s<sub>j</sub> points (the best swing 100), then w<sub>j</sub> = s<sub>j</sub> / Σ<sub>k</sub> s<sub>k</sub>.',
      axTitle: 'Checks',
      ax: [['Anchor', 'the most valued swing scores 100', ok ? 'yes' : 'no swing scores 100 (the weights are still fine)', ok ? true : 'text'], ['Sum to one', 'Σ w = 1', fmtN(sum(st.w), 6), Math.abs(sum(st.w) - 1) < 1e-9], ['Range matters', 'changing a range should change its swing score', 'edit the low or high end in Fig. 2', 'text']],
      der: [{ h: 'Normalising the swing scores', li: [`Σ s = ${st.sw.join(' + ')} = ${fmtN(t, 5)}`, ...P.crit.map((c, j) => `${esc(c.n)}: ${st.sw[j]} / ${fmtN(t, 5)} = <b>${f4(st.w[j])}</b>`)] }],
      ex: [['“Going from a $42k to a $24k price is the swing I want most: 100. From 340 to 650 litres of boot: 40.”', 'Direct rating of “importance” on a 1–10 scale without saying over which range'], ['SMARTS: swing weights with value functions (Edwards and Barron, 1994)', 'Weights copied from another study whose ranges were different']],
    };
  },
});

/* ---------- objective weights ---------- */
const OBJW = [['ent', 'Entropy (information in each column)'], ['critic', 'CRITIC (contrast and conflict)'], ['sd', 'Standard deviation'], ['mix', 'Your weights blended with entropy']];
function objAll(P, a) { const e = MC.entropyW(P), c = MC.criticW(P), s = MC.sdW(P), u = MC.W(P), mix = MC.wn(u.map((v, j) => a * v + (1 - a) * e.w[j])); return { e, c, s, u, mix, rows: [['Your weights', u], ['Entropy', e.w], ['CRITIC', c.w], ['Std deviation', s.w], [`Blend (α = ${fmtN(a, 2)})`, mix]] }; }
scene({
  id: 'objw', fam: 'wgt', name: 'Objective weights', title: 'Objective weights from the data: entropy and CRITIC',
  kind: 'm', ed: ['dir', 'w'],
  blurb: 'When no decision maker is at hand, weights are sometimes taken from the data. The <b>entropy method</b> (after Shannon, used by Zeleny, 1982) gives more weight to criteria on which the alternatives differ a lot, since a column of equal values carries no information. <b>CRITIC</b> (Diakoulaki, Mavrotas and Papayannakis, 1995) also rewards criteria that conflict with the others. They measure how much a criterion <i>discriminates</i>, not how much it <i>matters</i>.',
  params: [{ k: 'how', l: 'Method', t: 'sel', o: OBJW, def: 'ent' }, { k: 'a', l: 'Blend α (your weights)', t: 'num', min: 0, max: 1, step: 0.05, def: 0.5, vis: (p) => p.how === 'mix', live: true }],
  objTitle: 'Use the result', extra: () => useBtn(),
  act(a, st, p) { if (a === 'use') useW(st.w, 'Objective weights copied to the decision matrix'); },
  howto: 'Rows of bars: your weights, entropy, CRITIC, standard deviation and a blend; colours are criteria. Make a column of the table in Fig. 2 nearly constant and watch its entropy weight collapse; make two criteria move together and watch CRITIC split their weight.',
  hint: 'Rows: weighting methods · colours: criteria',
  init(p) { const P = pb('m'), o = objAll(P, p.a); return Object.assign(o, { w: { ent: o.e.w, critic: o.c.w, sd: o.s.w, mix: o.mix }[p.how], sel: null }); },
  update(st, p) { const o = objAll(pb('m'), p.a); Object.assign(st, o, { w: { ent: o.e.w, critic: o.c.w, sd: o.s.w, mix: o.mix }[p.how] }); },
  hover3(st, p, id) { const P = pb('m'), m = /^c:(\d+):(\d+)/.exec(id || ''); return m ? `${st.rows[+m[1]][0]} · ${esc(P.crit[+m[2]].n)}: <b>${pct(st.rows[+m[1]][1][+m[2]])}</b>` : ''; },
  statement: (p, st) => { if (!st) return ''; const P = pb('m'); return `${OBJW.find((o) => o[0] === p.how)[1].split(' (')[0]}: ${P.crit.map((c, j) => `${esc(c.n)} ${pct(st.w[j], 0)}`).join(' · ')}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'Subjective and objective weights', html: 'How they are computed' },
    html: { render(st, p) {
      const P = pb('m'), n = P.crit.length;
      const ent = tab(['Criterion', 'Entropy E<sub>j</sub>', 'Diversity 1 − E<sub>j</sub>', 'Weight'], P.crit.map((c, j) => [cn(P, j), `<span class="v">${f4(st.e.E[j])}</span>`, `<span class="v">${f4(st.e.d[j])}</span>`, `<b class="v">${pct(st.e.w[j])}</b>`]));
      const cr = `<h4 class="sec">CRITIC: correlations between criteria (min–max scores)</h4>${mtab(st.c.rho, P.crit.map((c, j) => cn(P, j)), P.crit.map((c) => esc(short(c.n, 9))), { div: true, lo: -1, hi: 1, fmt: f2 })}${tab(['Criterion', 'σ<sub>j</sub>', 'Σ (1 − r<sub>jk</sub>)', 'C<sub>j</sub>', 'Weight'], P.crit.map((c, j) => [cn(P, j), `<span class="v">${f3(st.c.sg[j])}</span>`, `<span class="v">${f3(sum(range(n).map((k) => 1 - st.c.rho[j][k])))}</span>`, `<span class="v">${f3(st.c.Cj[j])}</span>`, `<b class="v">${pct(st.c.w[j])}</b>`]))}`;
      return `${wTable(P, st.rows.map(([nm, w], i) => [nm, w, (p.how === 'ent' && i === 1) || (p.how === 'critic' && i === 2) || (p.how === 'sd' && i === 3) || (p.how === 'mix' && i === 4)]))}<h4 class="sec">Entropy</h4>${ent}${cr}`;
    } } }),
  cam: () => { const P = pb('m'); return camBars(5, P.crit.length); },
  ax3: null,
  d3(V, st, p) {
    const P = pb('m'); if (!V.setKey(mKey('objw', st, p))) return;
    const on = { ent: 1, critic: 2, sd: 3, mix: 4 }[p.how];
    bars3(V, V.stat, st.rows.map((r) => r[1]), { rows: st.rows.map((r) => r[0]), cols: P.crit.map((c) => c.n), col: (i, j) => KC(j), dim: (i) => i !== on && i !== 0, pick: (i, j) => `c:${i}:${j}`, H: 2.6, val: (i, j) => (i === on ? pct(st.rows[i][1][j], 0) : '') });
  },
  legend: () => critLegend(pb('m')),
  tiles(st, p) { const P = pb('m'), d = sum(st.w.map((v, j) => Math.abs(v - st.u[j]))) / 2, R1 = rankWith(P, st.u), R2 = rankWith(P, st.w); return [{ l: 'Most discriminating', v: esc(P.crit[st.w.indexOf(Math.max(...st.w))].n), s: `weight ${pct(Math.max(...st.w))}` }, { l: 'Least', v: esc(P.crit[st.w.indexOf(Math.min(...st.w))].n), s: pct(Math.min(...st.w)) }, { l: 'Distance to your weights', v: pct(d), s: 'share of weight that moves' }, { l: 'Winner', v: esc(P.alts[R2.r.indexOf(1)]), s: `yours: ${esc(P.alts[R1.r.indexOf(1)])}` }]; },
  notes(st) { const P = pb('m'), j = st.e.w.indexOf(Math.max(...st.e.w)); return `<p>Entropy weights depend only on how spread out each column is (relative to its total). <b>${esc(P.crit[j].n)}</b> gets the most because its values differ the most in relative terms. That is a statement about the data, not about what the decision maker cares about: a criterion with tiny differences can still be decisive for a person. Objective weights are best used as a check, or blended with stated preferences.</p>`; },
  theory(st) {
    const P = pb('m'), m = P.alts.length, j = 0, col = MC.col(P.X, j), Rs = MC.norm(P, 'sum'), pj = MC.col(Rs, j), t = sum(pj);
    return {
      def: `Entropy: p<sub>ij</sub> = r<sub>ij</sub> / Σ<sub>i</sub> r<sub>ij</sub>, E<sub>j</sub> = −(1/ln m) Σ<sub>i</sub> p<sub>ij</sub> ln p<sub>ij</sub>, w<sub>j</sub> ∝ 1 − E<sub>j</sub>. CRITIC: with min–max scores, σ<sub>j</sub> their standard deviation and r<sub>jk</sub> the correlation between criteria, C<sub>j</sub> = σ<sub>j</sub> Σ<sub>k</sub> (1 − r<sub>jk</sub>) and w<sub>j</sub> ∝ C<sub>j</sub>.`,
      axTitle: 'Checks with your table',
      ax: [['Entropy in [0, 1]', '0 ≤ E<sub>j</sub> ≤ 1', st.e.E.map((e) => f3(e)).join(', '), st.e.E.every((e) => e >= -1e-9 && e <= 1 + 1e-9)], ['Constant column', 'a column of equal values gets weight 0', 'try it in Fig. 2', 'text'], ['Sum to one', 'every vector sums to 1', 'checked', st.rows.every(([, w]) => Math.abs(sum(w) - 1) < 1e-9)]],
      der: [{ h: `Entropy of ${esc(P.crit[j].n)} (m = ${m})`, li: [`Values ${col.map((v) => fmtN(v, 4)).join(', ')}${P.crit[j].dir < 0 ? ' (a cost: 1/x is used)' : ''}.`, `Shares p<sub>i</sub>: ${pj.map((v) => f3(v / t)).join(', ')}.`, `E = −(1/ln ${m}) Σ p ln p = <b>${f4(st.e.E[j])}</b>; diversity 1 − E = ${f4(st.e.d[j])}.`, `Weight = ${f4(st.e.d[j])} / ${f4(sum(st.e.d))} = <b>${f4(st.e.w[j])}</b>.`] }],
      ex: [['A screening study with no stakeholders available', 'A criterion that varies by 1% between alternatives but is legally decisive'], ['Blending: w = α w<sub>stated</sub> + (1 − α) w<sub>entropy</sub>', 'Two near-duplicate criteria: entropy counts the information twice, CRITIC discounts it']],
    };
  },
});

/* ---------- Best–Worst Method ---------- */
scene({
  id: 'bwm', fam: 'wgt', name: 'Best–Worst Method', title: 'The Best–Worst Method: two vectors of comparisons',
  kind: 'm', ed: ['bo', 'ow', 'w'], wts: false,
  blurb: 'Rezaei (2015) asked for only 2n − 3 comparisons instead of AHP’s n(n − 1)/2: pick the <b>best</b> (most important) and the <b>worst</b> criterion, then say on a 1–9 scale how much the best beats each other criterion and how much each beats the worst. The weights are those that fit the comparisons best, here by the linear model (Rezaei, 2016): minimise ξ subject to |w<sub>B</sub> − a<sub>Bj</sub> w<sub>j</sub>| ≤ ξ and |w<sub>j</sub> − a<sub>jW</sub> w<sub>W</sub>| ≤ ξ, a small linear programme.',
  params: [],
  objTitle: 'Use the result', extra: () => useBtn('Use the BWM weights'),
  act(a, st) { if (a === 'use' && st.R.ok) useW(st.R.w, 'BWM weights copied to the decision matrix'); },
  edx(P) { return `<div class="edx"><h4>Best and worst criterion</h4><div class="row" style="gap:12px">Best: ${selE('bw.0', P.bw[0], P.crit.map((c, j) => [j, c.n]), 'n', { al: 'Best criterion' })} Worst: ${selE('bw.1', P.bw[1], P.crit.map((c, j) => [j, c.n]), 'n', { al: 'Worst criterion' })}</div><p class="edn">“Best over this”: how much more important the best criterion is than each one (1 for the best itself). “This over worst”: how much more important each criterion is than the worst (1 for the worst itself).</p></div>`; },
  howto: 'Choose the best and worst criteria under the table in Fig. 2 and fill in the two rows of comparisons. The columns stand on a circle with heights equal to the weights; orange arcs carry the best-to-others judgments, blue arcs the others-to-worst. Fig. 3 shows the linear programme and the consistency check.',
  hint: 'Column height: weight · orange: best → others · blue: others → worst',
  init() { const P = pb('m'), [b, w] = P.bw, bo = P.crit.map((c, j) => (j === b ? 1 : clamp(+c.bo || 1, 1, 9))), ow = P.crit.map((c, j) => (j === w ? 1 : clamp(+c.ow || 1, 1, 9))); bo[w] = Math.max(bo[w], 1); return { b, w, bo, ow, R: MC.bwm(b, w, bo, ow), sel: null }; },
  hover3(st, p, id) { const P = pb('m'), m = /^k:(\d+)/.exec(id || ''); if (!m) return ''; const j = +m[1]; return `<b>${esc(P.crit[j].n)}</b>: weight ${pct(st.R.w[j])} · best over it ${st.bo[j]} · it over worst ${st.ow[j]}`; },
  statement: (p, st) => { if (!st) return ''; const P = pb('m'); return st.R.ok ? `BWM weights: ${P.crit.map((c, j) => `${esc(c.n)} ${pct(st.R.w[j], 0)}`).join(' · ')} · ξ* = ${f3(st.R.xi)}` : 'the linear programme has no solution'; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'Weights and the two vectors of comparisons', html: 'The comparisons and how well the weights fit them' },
    html: { render(st) {
      const P = pb('m'), w = st.R.w, aBW = st.bo[st.w];
      const rows = P.crit.map((c, j) => [cn(P, j), `<span class="v">${st.bo[j]}</span>`, `<span class="v">${st.ow[j]}</span>`, `<b class="v">${pct(w[j])}</b>`, `<span class="v">${f3(Math.abs(w[st.b] - st.bo[j] * w[j]))}</span>`, `<span class="v">${f3(Math.abs(w[j] - st.ow[j] * w[st.w]))}</span>`]);
      const cr = st.R.crI, thr = [0, 0, 0.1667, 0.1898, 0.2306, 0.2643, 0.3165, 0.3462, 0.3505, 0.3631][Math.min(9, aBW)] || 0.36;
      return `<p>Best: <b>${esc(P.crit[st.b].n)}</b> · worst: <b>${esc(P.crit[st.w].n)}</b> · a<sub>BW</sub> = ${aBW}</p>${tab(['Criterion', 'a<sub>Bj</sub>', 'a<sub>jW</sub>', 'Weight', '|w<sub>B</sub> − a<sub>Bj</sub>w<sub>j</sub>|', '|w<sub>j</sub> − a<sub>jW</sub>w<sub>W</sub>|'], rows)}<p>ξ* = <b>${f4(st.R.xi)}</b>: the largest misfit. Input consistency ratio CR = <b>${f3(cr)}</b> ${aBW > 1 ? (cr <= thr ? `<span class="ok-t">acceptable</span> (threshold ${thr} for a<sub>BW</sub> = ${aBW}, Liang et al. 2020)` : `<span class="bad-t">too inconsistent</span> (threshold ${thr})`) : ''}.</p><p class="note2">Consistent judgments satisfy a<sub>Bj</sub> × a<sub>jW</sub> = a<sub>BW</sub> for every j; the ratio measures the worst violation.</p>`;
    } } }),
  cam: () => ({ th: -1.3, ph: 0.55, r: 11, tz: 0.9 }),
  ax3: null,
  d3(V, st, p) {
    const P = pb('m'), n = P.crit.length; if (!V.setKey(mKey('bwm', st, p))) return;
    const g = V.stat, pos = layoutCircle(n, 2.6, 0, Math.PI / 2), mx = Math.max(...st.R.w, 1e-9), H = 3;
    V.disc(g, [0, 0, -0.02], 3.3, baseHex(), { opacity: 0.5 });
    P.crit.forEach((c, j) => {
      const h = (st.R.w[j] / mx) * H, q = pos[j];
      V.cyl(g, q, [q[0], q[1], Math.max(0.02, h)], j === st.b || j === st.w ? 0.3 : 0.24, hexN(KC(j)), { opacity: 0.92, pick: 'k:' + j });
      V.card(g, [short(c.n, 16), `${pct(st.R.w[j])}${j === st.b ? ' · best' : j === st.w ? ' · worst' : ''}`], [q[0] * 1.32, q[1] * 1.32, h + 0.25], { size: 0.95, color: KC(j), border: j === st.b ? COL.orange : j === st.w ? COL.blue : KC(j), lw: j === st.b || j === st.w ? 6 : 3, pick: 'k:' + j });
    });
    P.crit.forEach((c, j) => {
      if (j !== st.b) V.arc(g, [pos[st.b][0], pos[st.b][1], 0.05], [pos[j][0], pos[j][1], 0.05], 0xe0892b, { lift: 0.6, trim: 0.3, r: 0.016, up: [0, 0, 1] });
      if (j !== st.w) V.arc(g, [pos[j][0], pos[j][1], 0.05], [pos[st.w][0], pos[st.w][1], 0.05], 0x3d7dd8, { lift: -0.35, trim: 0.3, r: 0.012, up: [0, 0, 1] });
      if (j !== st.b) V.label(g, String(st.bo[j]), vadd(vscale(vadd(pos[st.b], pos[j]), 0.5), [0, 0, 0.75]), COL.orange, { ui: true, size: 1.2 });
    });
  },
  legend: () => `${critLegend(pb('m'))}${swatches([[COL.orange, 'best over others'], [COL.blue, 'others over worst']])}`,
  tiles(st) { const P = pb('m'), R = rankWith(P, st.R.w); return [{ l: 'Best criterion', v: esc(P.crit[st.b].n), s: `weight ${pct(st.R.w[st.b])}` }, { l: 'ξ*', v: f4(st.R.xi), s: 'smaller is a better fit' }, { l: 'Consistency ratio', v: f3(st.R.crI), s: 'input-based (Liang et al. 2020)' }, { l: 'Winner', v: esc(P.alts[R.r.indexOf(1)]), s: 'weighted sum with BWM weights' }]; },
  charts(st) { const P = pb('m'); return { c1: { title: 'BWM weights', svg: barsSVG(P.crit.map((c, j) => ({ l: c.n, v: st.R.w[j], c: KC(j), t: pct(st.R.w[j]) }))) } }; },
  notes(st) { return `<p>Only ${2 * st.bo.length - 3} judgments were needed, against ${(st.bo.length * (st.bo.length - 1)) / 2} for a full AHP matrix. Because every comparison involves the best or the worst criterion, the judgments are anchored at both ends, which Rezaei found makes them more consistent. The linear model gives a unique solution; the original non-linear model (min ξ with |w<sub>B</sub>/w<sub>j</sub> − a<sub>Bj</sub>| ≤ ξ) can have several.</p>`; },
  theory(st) {
    const P = pb('m'), n = P.crit.length, b = st.b, w = st.w, W = st.R.w;
    return {
      def: 'Linear BWM: minimise ξ over (w, ξ) subject to |w<sub>B</sub> − a<sub>Bj</sub> w<sub>j</sub>| ≤ ξ and |w<sub>j</sub> − a<sub>jW</sub> w<sub>W</sub>| ≤ ξ for every j, Σ w<sub>j</sub> = 1, w ≥ 0. Each absolute value becomes two linear inequalities, so this is a linear programme with n + 1 variables, solved here by the simplex method.',
      axTitle: 'Checks',
      ax: [['Feasible', 'the linear programme has a solution', st.R.ok ? 'solved' : 'no solution', st.R.ok], ['Sum to one', 'Σ w = 1', fmtN(sum(W), 6), Math.abs(sum(W) - 1) < 1e-6], ['Best is largest', 'w<sub>B</sub> ≥ w<sub>j</sub> for all j', `w<sub>B</sub> = ${f3(W[b])}`, W.every((v) => v <= W[b] + 1e-9)], ['Worst is smallest', 'w<sub>W</sub> ≤ w<sub>j</sub> for all j', `w<sub>W</sub> = ${f3(W[w])}`, W.every((v) => v >= W[w] - 1e-9)]],
      der: [{ h: 'The linear programme', li: [`Variables w<sub>1</sub> … w<sub>${n}</sub>, ξ; objective min ξ.`, ...P.crit.map((c, j) => (j === b ? '' : `${esc(P.crit[b].n)} vs ${esc(c.n)}: −ξ ≤ w<sub>B</sub> − ${st.bo[j]} w<sub>${j + 1}</sub> ≤ ξ → ${f4(W[b] - st.bo[j] * W[j])}`)).filter(Boolean), ...P.crit.map((c, j) => (j === w ? '' : `${esc(c.n)} vs ${esc(P.crit[w].n)}: −ξ ≤ w<sub>${j + 1}</sub> − ${st.ow[j]} w<sub>W</sub> ≤ ξ → ${f4(W[j] - st.ow[j] * W[w])}`)).filter(Boolean), `Optimum ξ* = <b>${f4(st.R.xi)}</b>.`] }],
      ex: [['Supplier selection, logistics and energy planning (hundreds of applications since 2015)', 'Choosing a “best” criterion that is not actually the most important'], ['Rezaei’s car example: price best, style worst', 'Judgments with a<sub>Bj</sub> × a<sub>jW</sub> far from a<sub>BW</sub>: inconsistent']],
    };
  },
  edAct() {},
});

addCases(
  { id: 'rk-car', sid: 'ranks', pb: { m: 'car' }, p: { how: 'roc' }, title: 'The family car: ROC from a ranking', note: 'Price first, then safety, running cost, comfort, acceleration and boot space. ROC turns the ranking into weights; the table shows each rule’s winner.' },
  { id: 'rk-flat', sid: 'ranks', pb: { m: 'flat' }, p: { how: 'rr' }, xp: true, title: 'Reciprocal weights fall fastest', note: 'With reciprocal weights the top-ranked criterion (rent) gets a large share. Compare the winners of the five rules in the table.' },
  { id: 'sw-car', sid: 'swing', pb: { m: 'car' }, prep: { m: (P) => { [100, 45, 80, 30, 50, 40].forEach((v, j) => (P.crit[j].sw = v)); } }, title: 'Swing weights for the family car', note: 'The price swing from $42k to $24k is worth 100; the safety swing 80; the boot-space swing only 30. The weights follow.' },
  { id: 'sw-range', sid: 'swing', pb: { m: 'material' }, prep: { m: (P) => { [70, 100, 60, 40, 20, 30].forEach((v, j) => (P.crit[j].sw = v)); } }, xp: true, title: 'Why ranges matter', note: 'Strength swings from 160 to 880 MPa and scores 100. Set the high end of strength to 400 MPa in Fig. 2: the swing is smaller and deserves a lower score.' },
  { id: 'ow-energy', sid: 'objw', pb: { m: 'energy' }, p: { how: 'ent' }, title: 'Entropy weights for electricity', note: 'Life-cycle CO₂ spans 11 to 820 g/kWh, so entropy gives it a large weight; capacity factor and costs vary less in relative terms.' },
  { id: 'ow-critic', sid: 'objw', pb: { m: 'supplier' }, p: { how: 'critic' }, xp: true, title: 'CRITIC: conflict earns weight', note: 'CRITIC rewards criteria that disagree with the others. Defect rate and price pull in different directions here; see the correlation matrix on the right.' },
  { id: 'bwm-car', sid: 'bwm', pb: { m: 'car' }, prep: { m: (P) => { P.bw = [0, 3]; [1, 2, 2, 5, 3, 3].forEach((v, j) => (P.crit[j].bo = v)); [5, 3, 4, 1, 2, 2].forEach((v, j) => (P.crit[j].ow = v)); } }, title: 'BWM for the family car', note: 'Price is best and boot space worst. Ten judgments give six weights; ξ* and the consistency ratio say how well they fit.' },
  { id: 'bwm-incons', sid: 'bwm', pb: { m: 'supplier' }, prep: { m: (P) => { P.bw = [0, 3]; [1, 2, 3, 8, 4, 5].forEach((v, j) => (P.crit[j].bo = v)); [8, 6, 2, 1, 5, 3].forEach((v, j) => (P.crit[j].ow = v)); } }, xp: true, title: 'Inconsistent BWM judgments', note: 'Price is 3 times on-time delivery, and delivery is only 2 times lead time, yet price is 8 times lead time: 3 × 2 ≠ 8. ξ* grows and the consistency ratio fails.' },
);
