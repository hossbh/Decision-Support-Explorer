/* =====================================================================
   Family: decisions under uncertainty and risk. Rules under ignorance,
   decision trees rolled back, the value of information, and FMEA
   ===================================================================== */
const actsOf = (P) => ({ alts: P.acts });
const payPr = (P) => MC.wn(P.pr.map((v) => Math.max(0, +v || 0)));
const argMax = (a) => a.indexOf(Math.max(...a)), argMin = (a) => a.indexOf(Math.min(...a));

/* ---------- decision rules under ignorance ---------- */
const IGN_O = [['maximin', 'Maximin (Wald, pessimist)'], ['maximax', 'Maximax (optimist)'], ['hurwicz', 'Hurwicz (optimism α)'], ['regret', 'Minimax regret (Savage)'], ['laplace', 'Laplace (equal chances)'], ['ev', 'Expected value (with the probabilities)']];
function ignRun(P, p) {
  const X = P.X, m = X.length, s = P.states.length, pr = payPr(P), a = clamp(+p.al, 0, 1);
  const mn = X.map((r) => Math.min(...r)), mx = X.map((r) => Math.max(...r)), hur = X.map((r, i) => a * mx[i] + (1 - a) * mn[i]);
  const cmax = range(s).map((j) => Math.max(...X.map((r) => r[j]))), Rg = X.map((r) => r.map((v, j) => cmax[j] - v)), mr = Rg.map((r) => Math.max(...r));
  const lap = X.map((r) => mean(r)), ev = X.map((r) => sum(r.map((v, j) => pr[j] * v)));
  const S = { maximin: mn, maximax: mx, hurwicz: hur, regret: mr, laplace: lap, ev };
  const best = { maximin: argMax(mn), maximax: argMax(mx), hurwicz: argMax(hur), regret: argMin(mr), laplace: argMax(lap), ev: argMax(ev) };
  const hi = p.rule !== 'regret', sc = S[p.rule];
  /* where the Hurwicz choice switches as α runs from 0 to 1 */
  const sw = []; let prev = null;
  for (let q = 0; q <= 400; q++) { const al = q / 400, b = argMax(X.map((r, i) => al * mx[i] + (1 - al) * mn[i])); if (prev !== null && b !== prev) sw.push({ al, from: prev, to: b }); prev = b; }
  return { pr, mn, mx, hur, Rg, mr, lap, ev, cmax, S, best, s: sc, r: MC.rank(sc, hi), hi, sw, sel: null };
}
scene({
  id: 'ignorance', fam: 'unc', name: 'Rules under ignorance', title: 'Deciding without probabilities: maximin, maximax, Hurwicz, regret and Laplace',
  kind: 'pay',
  blurb: 'When nobody can say how likely the states of the world are, classical decision theory offers several rules, each a different attitude. <b>Maximin</b> (Wald, 1950) guards against the worst case; <b>maximax</b> bets on the best; <b>Hurwicz</b> (1951) blends the two with an optimism index α; <b>minimax regret</b> (Savage, 1951) minimises the largest shortfall from what hindsight would have chosen; <b>Laplace</b> treats every state as equally likely. Milnor (1954) showed that no rule satisfies every reasonable axiom. When probabilities are available, the <b>expected value</b> uses them.',
  params: [{ k: 'rule', l: 'Rule', t: 'sel', o: IGN_O, def: 'maximin' }, { k: 'al', l: 'Optimism α (0 pessimist, 1 optimist)', t: 'num', min: 0, max: 1, step: 0.05, def: 0.5, live: true, vis: (p) => p.rule === 'hurwicz' }],
  howto: 'Each row of bars is an act, each column a state of the world; the height is the payoff (below the floor: a loss). The bars the rule looks at are solid, the rest faded: maximin looks only at each row’s worst payoff, maximax at its best, Hurwicz at both. For minimax regret the bars become the regret: how much better the best act for that state would have done.',
  hint: 'Rows: acts · columns: states · solid: what the rule looks at',
  init(p) { return ignRun(pb('pay'), p); },
  update(st, p) { Object.assign(st, ignRun(pb('pay'), p), { sel: st.sel }); },
  pick(st, p, id) { const m = /^(?:a|c):(\d+)/.exec(id || ''); if (!m) return false; st.sel = st.sel === +m[1] ? null : +m[1]; return true; },
  hover3(st, p, id) { const P = pb('pay'), m = /^c:(\d+):(\d+)/.exec(id || ''); if (!m) return ''; const i = +m[1], j = +m[2]; return `<b>${esc(P.acts[i])}</b> if ${esc(P.states[j])}: ${fmtN(P.X[i][j], 4)} ${esc(P.u)} · regret ${fmtN(st.Rg[i][j], 4)}`; },
  statement: (p, st) => { if (!st) return ''; const P = pb('pay'); return `${IGN_O.find((x) => x[0] === p.rule)[1].split(' (')[0]}${p.rule === 'hurwicz' ? ` (α = ${fmtN(p.al, 2)})` : ''}: ${esc(P.acts[st.best[p.rule]])}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'The payoff table (or the regret table)', html: 'Every rule’s score' },
    html: { render(st, p) {
      const P = pb('pay'), K = IGN_O.map((x) => x[0]), u = esc(P.u);
      const rows = P.acts.map((a, i) => ({ cls: 'click' + (st.best[p.rule] === i ? ' on' : ''), a: `data-alt="${i}"`, c: [`${ldot(AC(i))}${esc(a)}`, ...K.map((k) => { const v = st.S[k][i], b = st.best[k] === i; return `<span class="v${k === p.rule ? ' hl' : ''}">${b ? '<b>' : ''}${fmtN(v, 4)}${b ? ' ★</b>' : ''}</span>`; })] }));
      const head = ['Act', 'Worst', 'Best', `Hurwicz α = ${fmtN(p.al, 2)}`, 'Largest regret', 'Mean', 'Expected value'];
      const reg = mtab(st.Rg, P.acts.map((a, i) => `${ldot(AC(i))}${esc(short(a, 18))}`), P.states.map((x) => esc(short(x, 12))), { lo: 0, col: COL.bad, corner: 'Regret' });
      return `${tab(head, rows)}<p class="note2">★ the act each rule chooses (lowest largest regret, highest otherwise). Payoffs in ${u}; probabilities are used only by the last column.</p>${p.rule === 'regret' ? `<h4 class="sec">Regret: best payoff in the state minus this act’s payoff</h4>${reg}` : ''}`;
    }, click(st, p, el) { const tr = el.closest('[data-alt]'); if (!tr) return false; st.sel = st.sel === +tr.dataset.alt ? null : +tr.dataset.alt; return true; } } }),
  cam: () => { const P = pb('pay'); return camBars(P.acts.length, P.states.length, 1.05); },
  ax3: null,
  d3(V, st, p) {
    const P = pb('pay'); if (!V.setKey(`ign|${pbRev(['pay'])}|${p.rule}|${fmtN(p.al, 3)}|${st.sel}|${isDark()}`)) return;
    const reg = p.rule === 'regret', M = reg ? st.Rg : P.X, mxA = Math.max(1e-9, ...M.flat().map(Math.abs));
    const on = (i, j) => { const v = P.X[i][j]; switch (p.rule) { case 'maximin': return v === st.mn[i]; case 'maximax': return v === st.mx[i]; case 'hurwicz': return v === st.mn[i] || v === st.mx[i]; case 'regret': return st.Rg[i][j] === st.mr[i]; default: return true; } };
    bars3(V, V.stat, M, { rows: P.acts, cols: P.states, H: 1.9, hi: mxA, col: (i, j) => (reg ? COL.bad : AC(i)), rowCol: (i) => (st.best[p.rule] === i ? COL.ok : AC(i)), colCol: () => inkC(), dim: (i, j) => !on(i, j) || (st.sel !== null && st.sel !== i), pick: (i, j) => `c:${i}:${j}`, val: (i, j) => (on(i, j) && (st.sel === null || st.sel === i) ? fmtN(M[i][j], 3) : ''), sx: 1.1, sy: 1.1 });
  },
  legend: (st, p) => (p && p.rule === 'regret' ? swatches([[COL.bad, 'regret (shortfall from the best act in that state)'], [COL.ok, 'card: the act chosen']]) : `${altLegend(actsOf(pb('pay')))}${swatches([[COL.ok, 'card: the act chosen']])}`),
  tiles(st, p) {
    const P = pb('pay'), K = IGN_O.map((x) => x[0]), b = st.best[p.rule], agree = K.filter((k) => st.best[k] === b).length;
    return [{ l: 'Chosen act', v: esc(P.acts[b]), s: IGN_O.find((x) => x[0] === p.rule)[1] }, { l: 'Rules agreeing', v: `${agree} of ${K.length}`, s: 'choose the same act' }, { l: 'Its worst and best', v: `${fmtN(st.mn[b], 3)} … ${fmtN(st.mx[b], 3)}`, s: esc(P.u) }, { l: 'Hurwicz switches at', v: st.sw.length ? st.sw.map((x) => 'α ≈ ' + fmtN(x.al, 2)).join(', ') : 'never', s: st.sw.length ? st.sw.map((x) => `${esc(short(P.acts[x.from], 10))} → ${esc(short(P.acts[x.to], 10))}`).join(', ') : 'one act wins for every α' }];
  },
  charts(st, p) {
    const P = pb('pay'), as = range(21).map((q) => q / 20);
    return { c1: { title: 'Hurwicz value of each act as the optimism α runs from 0 (maximin) to 1 (maximax)', series: [...P.acts.map((a, i) => ({ name: a, color: AC(i), data: as.map((al) => [al, al * st.mx[i] + (1 - al) * st.mn[i]]), w: st.best.hurwicz === i ? 3 : 1.8 })), ...(p.rule === 'hurwicz' ? [{ name: 'α now', color: ink3(), data: [[p.al, Math.min(...st.mn)], [p.al, Math.max(...st.mx)]], dash: '4 4', w: 1.2 }] : [])], xlab: 'α', ylab: P.u || 'payoff' },
      c2: { title: `Score of each act: ${IGN_O.find((x) => x[0] === p.rule)[1]}`, svg: barsSVG(P.acts.map((a, i) => ({ l: a, v: st.s[i], c: st.best[p.rule] === i ? COL.ok : AC(i) }))) } };
  },
  notes(st, p) {
    const P = pb('pay'), K = IGN_O.map((x) => x[0]), ws = [...new Set(K.map((k) => st.best[k]))];
    return `<p>${ws.length === 1 ? `Every rule chooses <b>${esc(P.acts[ws[0]])}</b>: the choice does not depend on the attitude to uncertainty.` : `The rules choose ${ws.length} different acts: ${ws.map((i) => `<b>${esc(P.acts[i])}</b> (${K.filter((k) => st.best[k] === i).map((k) => IGN_O.find((x) => x[0] === k)[1].split(' (')[0].toLowerCase()).join(', ')})`).join('; ')}. The choice is a matter of attitude, which is exactly what these rules make explicit.`} Minimax regret can change its choice when an irrelevant act is added (it violates independence of irrelevant alternatives), and Laplace depends on how the states are listed: splitting one state into two doubles its weight.</p>`;
  },
  theory(st, p) {
    const P = pb('pay'), m = P.acts.length, ok1 = range(m).every((i) => st.mn[i] <= st.hur[i] + 1e-12 && st.hur[i] <= st.mx[i] + 1e-12), ok2 = st.Rg.every((r) => r.every((v) => v >= -1e-12)) && P.states.every((_, j) => st.Rg.some((r) => Math.abs(r[j]) < 1e-12));
    let dom = true; for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) { if (a === b) continue; const d = P.X[a].every((v, j) => v >= P.X[b][j]) && P.X[a].some((v, j) => v > P.X[b][j]); if (d && IGN_O.some(([k]) => st.best[k] === b && st.S[k][a] !== st.S[k][b])) dom = false; }
    const b = st.best[p.rule];
    return {
      def: 'For act a with payoffs x<sub>a</sub>(s): maximin max<sub>a</sub> min<sub>s</sub> x<sub>a</sub>(s); maximax max<sub>a</sub> max<sub>s</sub> x<sub>a</sub>(s); Hurwicz max<sub>a</sub> [α max<sub>s</sub> + (1 − α) min<sub>s</sub>]; regret r<sub>a</sub>(s) = max<sub>b</sub> x<sub>b</sub>(s) − x<sub>a</sub>(s) and minimax regret min<sub>a</sub> max<sub>s</sub> r<sub>a</sub>(s); Laplace max<sub>a</sub> (1/n) Σ<sub>s</sub> x<sub>a</sub>(s).',
      axTitle: 'Checks',
      ax: [['Hurwicz between the extremes', 'min ≤ Hurwicz ≤ max for every act', ok1 ? 'yes' : 'no', ok1], ['Regret', 'never negative, and zero for the best act of each state', ok2 ? 'yes' : 'no', ok2], ['Dominance', 'no rule strictly prefers a dominated act', dom ? 'respected' : 'violated', dom]],
      der: [{ h: `${esc(P.acts[b])} by ${IGN_O.find((x) => x[0] === p.rule)[1].split(' (')[0].toLowerCase()}`, li: [`Payoffs: ${P.X[b].map((v, j) => `${esc(P.states[j])} ${fmtN(v, 4)}`).join(', ')}.`, `Worst ${fmtN(st.mn[b], 4)}, best ${fmtN(st.mx[b], 4)}, mean ${fmtN(st.lap[b], 4)}, largest regret ${fmtN(st.mr[b], 4)}.`, p.rule === 'hurwicz' ? `Hurwicz: ${fmtN(p.al, 2)} × ${fmtN(st.mx[b], 4)} + ${fmtN(1 - p.al, 2)} × ${fmtN(st.mn[b], 4)} = <b>${fmtN(st.hur[b], 4)}</b>.` : `Score: <b>${fmtN(st.s[b], 4)}</b>.`] }],
      ex: [['Maximin for irreversible, catastrophic downsides', 'Maximin when the worst case is very unlikely: it forgoes almost every opportunity'], ['Regret when the decision will be judged in hindsight', 'Laplace with an arbitrary list of states']],
    };
  },
  csv(st) { const P = pb('pay'); return ['act,worst,best,hurwicz,max_regret,mean,expected_value', ...P.acts.map((a, i) => `"${a}",${st.mn[i]},${st.mx[i]},${st.hur[i]},${st.mr[i]},${st.lap[i]},${st.ev[i]}`)].join('\n'); },
});

/* ---------- decision trees ---------- */
function treeSolve(P, att, rt) {
  const N = P.nodes, kids = {}, warn = [];
  N.forEach((x) => { kids[x.id] = []; });
  N.forEach((x, i) => { if (x.par !== null && x.par !== undefined && kids[x.par]) kids[x.par].push(i); });
  const order = [], depth = new Array(N.length).fill(0), seen = new Set();
  const walk = (i, d) => { if (seen.has(i)) return; seen.add(i); depth[i] = d; kids[N[i].id].forEach((j) => walk(j, d + 1)); order.push(i); };
  walk(0, 0);
  const tv = N.filter((x) => x.k === 't').map((x) => +x.v || 0), lo = Math.min(0, ...tv), hi = Math.max(lo + 1e-9, ...tv), R = Math.max(1e-9, rt * (hi - lo));
  const U = (x) => (att === 'eu' ? -Math.exp(-(x - lo) / R) : x), CEf = (u) => (att === 'eu' ? lo - R * Math.log(Math.max(1e-300, -u)) : u);
  const val = new Array(N.length).fill(NaN), ev = new Array(N.length).fill(NaN), best = new Array(N.length).fill(-1), prn = new Array(N.length).fill(null), calc = new Array(N.length).fill('');
  for (const i of order) {
    const x = N[i], ch = kids[x.id];
    if (x.k === 't') { val[i] = ev[i] = +x.v || 0; continue; }
    if (!ch.length) { val[i] = ev[i] = 0; warn.push(`“${x.lab}” has no branches (counted as 0)`); continue; }
    if (x.k === 'd') { let b = ch[0]; for (const j of ch) if (val[j] > val[b] + 1e-12) b = j; best[i] = b; val[i] = val[b]; ev[i] = ev[b]; calc[i] = `max(${ch.map((j) => fmtN(val[j], 4)).join(', ')}) = ${fmtN(val[i], 4)} → ${N[b].lab}`; continue; }
    const ps = ch.map((j) => Math.max(0, +N[j].pr || 0)), s = sum(ps);
    if (Math.abs(s - 1) > 5e-4) warn.push(`the branches of “${x.lab}” sum to ${fmtN(s, 4)} (rescaled to 1)`);
    const pn = ps.map((q) => (s > 0 ? q / s : 1 / ps.length)); ch.forEach((j, k) => { prn[j] = pn[k]; });
    val[i] = CEf(sum(ch.map((j, k) => pn[k] * U(val[j])))); ev[i] = sum(ch.map((j, k) => pn[k] * ev[j]));
    calc[i] = att === 'eu' ? `CE of {${ch.map((j, k) => `${fmtN(pn[k], 3)}: ${fmtN(val[j], 4)}`).join(', ')}} = ${fmtN(val[i], 4)} (EV ${fmtN(ev[i], 4)})` : `${ch.map((j, k) => `${fmtN(pn[k], 3)} × ${fmtN(val[j], 4)}`).join(' + ')} = ${fmtN(val[i], 4)}`;
  }
  /* the distribution of the final payoff when the best choice is made at every later decision */
  const dist = (i, q, out) => { const x = N[i]; if (x.k === 't' || !kids[x.id].length) { out.push({ v: val[i], p: q }); return out; } if (x.k === 'd') return dist(best[i], q, out); kids[x.id].forEach((j) => dist(j, q * prn[j], out)); return out; };
  const root = N[0], opts = root.k === 'd' ? kids[root.id] : [0], prof = opts.map((j) => { const d = dist(j, 1, []), m = {}; d.forEach((o) => { const k = o.v.toFixed(9); m[k] = (m[k] || 0) + o.p; }); return Object.keys(m).map((k) => ({ v: +k, p: m[k] })).sort((a, b) => a.v - b.v); });
  const internal = order.filter((i) => N[i].k !== 't');
  /* layout: depth along x (payoffs aligned at the right), leaves spread along y */
  const maxD = Math.max(...order.map((i) => depth[i])), leafY = {}, y = new Array(N.length).fill(0); let L = 0;
  const lay = (i) => { const ch = kids[N[i].id]; if (!ch.length || N[i].k === 't') { y[i] = L++; return; } ch.forEach(lay); y[i] = (y[ch[0]] + y[ch[ch.length - 1]]) / 2; };
  lay(0); void leafY;
  return { N, kids, order, internal, depth, maxD, y, nLeaf: L, val, ev, best, prn, calc, warn, lo, hi, R, opts, prof, U, CEf };
}
function treeOnPath(T) { const on = new Set(), go = (i) => { on.add(i); const x = T.N[i]; if (x.k === 't') return; if (x.k === 'd') { if (T.best[i] >= 0) go(T.best[i]); return; } T.kids[x.id].forEach(go); }; go(0); return on; }
scene({
  id: 'dtree', fam: 'unc', name: 'Decision trees', title: 'Decision trees: averaging out and folding back',
  kind: 'tree',
  blurb: 'A <b>decision tree</b> (Raiffa and Schlaifer, 1961; Raiffa, 1968) lays out a sequence of choices (squares) and chance events (circles) up to the final payoffs. It is solved backwards: at each chance node take the expected value of its branches, at each decision node keep the best branch and prune the others. The result is a <b>strategy</b>, a plan that says what to do at every decision that may be reached, and a <b>risk profile</b>, the distribution of the payoff it leads to. With a risk-averse utility the tree is rolled back in certainty equivalents instead.',
  params: [{ k: 'att', l: 'Roll back by', t: 'sel', o: [['ev', 'Expected value (risk neutral)'], ['eu', 'Expected utility (exponential, risk averse)']], def: 'ev' }, { k: 'rt', l: 'Risk tolerance (share of the payoff range)', t: 'num', min: 0.1, max: 5, step: 0.05, def: 1, live: true, vis: (p) => p.att === 'eu' }],
  anim: 'step', rate: 1.6,
  howto: 'Press Play to fold the tree back from the payoffs (right) to the first decision (left), one node at a time. The posts rise to each node’s value (below the floor: a loss). At a decision node the best branch stays bright and the others are cut (✕). When the rollback reaches the root, the green path is the optimal strategy. Edit the tree in Fig. 2: labels, probabilities, payoffs and branches.',
  hint: '■ decision · ● chance · posts: rolled-back values · green: the optimal strategy',
  init(p) { const T = treeSolve(pb('tree'), p.att, p.rt); return Object.assign(T, { k: 0, sel: null, onP: treeOnPath(T) }); },
  update(st, p) { const k = st.k, sel = st.sel; Object.assign(st, treeSolve(pb('tree'), p.att, p.rt)); st.k = Math.min(k, st.internal.length); st.sel = sel; st.onP = treeOnPath(st); },
  step(st) { if (st.k >= st.internal.length) return false; st.k++; return st.k < st.internal.length; },
  pick(st, p, id) { const m = /^n:(\d+)/.exec(id || ''); if (!m) return false; st.sel = st.sel === +m[1] ? null : +m[1]; return true; },
  hover3(st, p, id) { const m = /^n:(\d+)/.exec(id || ''); if (!m) return ''; const i = +m[1], x = st.N[i], done = x.k === 't' || st.internal.indexOf(i) < st.k; return `<b>${esc(x.lab)}</b> (${x.k === 'd' ? 'decision' : x.k === 'c' ? 'chance' : 'payoff'})${st.prn[i] !== null ? ` · p = ${f3(st.prn[i])}` : ''}${done ? ` · value ${fmtN(st.val[i], 4)}` : ' · not rolled back yet'}${done && st.calc[i] ? `<br>${esc(st.calc[i])}` : ''}`; },
  statement: (p, st) => { if (!st) return ''; const r = st.N[0]; return `${st.k >= st.internal.length ? `${r.k === 'd' && st.best[0] >= 0 ? `best first move: ${esc(st.N[st.best[0]].lab)} · ` : ''}value ${fmtN(st.val[0], 4)}${p.att === 'eu' ? ` (CE; EV ${fmtN(st.ev[0], 4)})` : ''}` : `rolling back: ${st.k} of ${st.internal.length} nodes`}`; },
  status: (st) => (st.k >= st.internal.length ? 'solved' : `${st.k}/${st.internal.length}`),
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'The tree, folded back from the right', html: 'Rollback, node by node' },
    html: { render(st, p) {
      const rows = st.internal.map((i, q) => { const x = st.N[i], done = q < st.k; return { cls: (done ? '' : 'mute') + (st.sel === i ? ' on' : '') + ' click', a: `data-n="${i}"`, c: [String(q + 1), `<span class="nk ${x.k}">${x.k === 'd' ? '■' : '●'}</span> ${esc(x.lab)}`, done ? `<span class="v">${esc(st.calc[i])}</span>` : '<span class="note2">…</span>', done ? `<b class="v">${fmtN(st.val[i], 4)}</b>` : ''] }; });
      return `${st.warn.length ? `<p class="note2 bad-t">${st.warn.map(esc).join('; ')}.</p>` : ''}${tab(['#', 'Node', p.att === 'eu' ? 'Certainty equivalent of the branches' : 'Expected value or best branch', 'Value'], rows)}<p class="note2">${p.att === 'eu' ? `Exponential utility u(x) = −e<sup>−x/R</sup> with risk tolerance R = ${fmtN(st.R, 4)} (${fmtN(p.rt, 2)} × the payoff range): CE = −R ln Σ p e<sup>−x/R</sup>.` : 'Chance node: Σ p × value. Decision node: the largest value; the other branches are pruned.'}</p>`;
    }, click(st, p, el) { const tr = el.closest('[data-n]'); if (!tr) return false; st.sel = st.sel === +tr.dataset.n ? null : +tr.dataset.n; return true; } } }),
  cam: () => { const T = treeSolve(pb('tree'), 'ev', 1), w = Math.max(T.nLeaf * 0.46 * 1.15, T.maxD * 2.3 + 3); return { th: -Math.PI / 2, ph: 1.05, r: 1 + w * 1.08, tz: 0, ty: -0.08 * w, tx: 0.4 }; },
  ax3: null,
  d3(V, st, p) {
    if (!V.setKey(`tree|${pbRev(['tree'])}|${p.att}|${fmtN(p.rt, 3)}|${st.k}|${st.sel}|${isDark()}`)) return;
    const g = V.stat, N = st.N, dx = 2.3, dy = 0.46, X0 = (-st.maxD * dx) / 2, Y0 = ((st.nLeaf - 1) * dy) / 2, H = 1.5, vm = Math.max(1e-9, ...st.val.filter(Number.isFinite).map(Math.abs));
    const done = new Set(st.internal.slice(0, st.k)), fin = st.k >= st.internal.length;
    const pos = N.map((x, i) => [X0 + (x.k === 't' ? st.maxD : st.depth[i]) * dx, Y0 - st.y[i] * dy, 0]);
    V.box(g, [0, 0, -0.02], [st.maxD * dx + 2.4, st.nLeaf * dy + 0.8, 0.02], baseHex(), { opacity: 0.35 });
    const cut = new Set(); N.forEach((x, i) => { if (x.k === 'd' && done.has(i)) st.kids[x.id].forEach((j) => { if (j !== st.best[i]) cut.add(j); }); });
    N.forEach((x, i) => {
      if (i === 0 || !st.order.includes(i)) return;
      const par = N.findIndex((y) => y.id === x.par); if (par < 0) return;
      const a = pos[par], b = pos[i], mid = [a[0] + dx * 0.35, b[1], 0], onp = fin && st.onP.has(i), dim = cut.has(i);
      const col = onp ? hexN(COL.ok) : dim ? ink3Hex() : ink2Hex();
      V.curve(g, [a, [a[0] + 0.15, a[1], 0], mid, b], col, { r: onp ? 0.03 : 0.013, opacity: dim ? 0.35 : 0.9 });
      if (dim) V.label(g, '✕', [mid[0] + 0.25, mid[1], 0.08], COL.bad, { ui: true, size: 1.5 });
      V.label(g, `${short(x.lab, 22)}${st.prn[i] !== null ? ` · ${fmtN(st.prn[i], 3)}` : ''}`, [mid[0] + dx * 0.32, mid[1] + 0.13, 0.05], dim ? ink3() : onp ? COL.ok : inkC(), { ui: true, size: st.nLeaf > 20 ? 1.05 : 1.25 });
    });
    N.forEach((x, i) => {
      if (!st.order.includes(i)) return;
      const q = pos[i], kc = x.k === 'd' ? hexN(COL.blue) : x.k === 'c' ? hexN(COL.orange) : hexN(COL.purple), sel = st.sel === i;
      if (x.k === 'd') V.box(g, [q[0], q[1], 0.09], [0.2, 0.2, 0.18], kc, { pick: 'n:' + i, edges: sel ? hexN(COL.gold) : undefined, edgeOp: 1 });
      else if (x.k === 'c') V.node(g, [q[0], q[1], 0.1], 0.11, kc, { pick: 'n:' + i, ring: sel ? hexN(COL.gold) : undefined });
      else V.cyl(g, [q[0] - 0.1, q[1], 0.06], [q[0] + 0.06, q[1], 0.06], 0.07, kc, { r2: 0.0, pick: 'n:' + i, seg: 3 });
      const shown = x.k === 't' || done.has(i);
      if (shown && Number.isFinite(st.val[i])) {
        const h = (H * st.val[i]) / vm, c = st.val[i] >= 0 ? hexN(COL.teal) : hexN(COL.bad);
        if (Math.abs(h) > 1e-3) V.cyl(g, [q[0], q[1], x.k === 't' ? 0 : 0.2], [q[0], q[1], (x.k === 't' ? 0 : 0.2) + h], x.k === 't' ? 0.035 : 0.05, c, { opacity: fin && !st.onP.has(i) && x.k !== 't' ? 0.4 : 0.85 });
        V.label(g, fmtN(st.val[i], 4), [q[0] + (x.k === 't' ? 0.42 : 0), q[1], (x.k === 't' ? 0.02 : 0.2) + Math.max(0, h) + 0.18], x.k === 't' ? ink2() : st.val[i] >= 0 ? COL.teal : COL.bad, { ui: true, size: x.k === 't' ? (st.nLeaf > 20 ? 1.1 : 1.3) : 1.4 });
      }
    });
    V.card(g, [short(N[0].lab, 28)], [pos[0][0] - 0.3, pos[0][1], 0.55], { size: 1.0, color: COL.blue, border: COL.blue, center: [1, 0.5] });
  },
  legend: () => swatches([[COL.blue, '■ decision'], [COL.orange, '● chance'], [COL.purple, '◀ payoff'], [COL.teal, 'post: value (gain)'], [COL.bad, 'post: loss · ✕ pruned'], [COL.ok, 'optimal strategy']]),
  tiles(st, p) {
    const r = st.N[0], b = r.k === 'd' ? st.best[0] : -1, k = Math.max(0, st.opts.indexOf(b)), pf = st.prof[k] || [], pl = sum(pf.filter((o) => o.v < 0).map((o) => o.p));
    return [{ l: 'Best first move', v: b >= 0 ? esc(short(st.N[b].lab, 24)) : '–', s: r.k === 'd' ? '' : 'the root is a chance node' }, { l: p.att === 'eu' ? 'Certainty equivalent' : 'Expected value', v: fmtN(st.val[0], 4), s: p.att === 'eu' ? `EV of the strategy ${fmtN(st.ev[0], 4)}` : 'of the optimal strategy' }, { l: 'Chance of a loss', v: pct(pl), s: 'under the optimal strategy' }, { l: 'Range of outcomes', v: pf.length ? `${fmtN(pf[0].v, 3)} … ${fmtN(pf[pf.length - 1].v, 3)}` : '–', s: `${st.internal.length} nodes to roll back` }];
  },
  charts(st) {
    const N = st.N, root = N[0];
    const series = st.opts.map((j, k) => { const pf = st.prof[k], pts = []; let c = 0; pts.push([pf[0].v - 1e-9, 0]); for (const o of pf) { pts.push([o.v, c]); c += o.p; pts.push([o.v, c]); } return { name: root.k === 'd' ? N[j].lab : 'strategy', color: AC(k), data: pts, w: root.k === 'd' && st.best[0] === j ? 3.2 : 1.8 }; });
    return { c1: { title: 'Risk profiles: cumulative probability of the payoff, for each first move followed optimally', series, xlab: 'payoff', ylab: 'P(payoff ≤ x)' }, c2: root.k === 'd' ? { title: 'Value of each first move', svg: barsSVG(st.opts.map((j, k) => ({ l: N[j].lab, v: st.val[j], c: st.best[0] === j ? COL.ok : AC(k) }))) } : null };
  },
  notes(st, p) {
    const N = st.N, b = N[0].k === 'd' ? st.best[0] : -1;
    if (b < 0) return '<p>The root is a chance node, so there is nothing to choose at the start.</p>';
    const k = st.opts.indexOf(b), others = st.opts.filter((j) => j !== b), dom = others.filter((j) => { const A = st.prof[k], B = st.prof[st.opts.indexOf(j)], xs = [...new Set([...A, ...B].map((o) => o.v))]; const F = (D, x) => sum(D.filter((o) => o.v <= x + 1e-12).map((o) => o.p)); return xs.every((x) => F(A, x) <= F(B, x) + 1e-12); });
    return `<p>The best first move is <b>${esc(N[b].lab)}</b>${p.att === 'eu' ? `, with a certainty equivalent of ${fmtN(st.val[b], 4)} against an expected value of ${fmtN(st.ev[b], 4)}` : ` with an expected value of ${fmtN(st.val[b], 4)}`}. ${dom.length === others.length && others.length ? 'Its risk profile lies to the right of every other (first-order stochastic dominance), so any decision maker who prefers more to less should agree.' : 'Its risk profile crosses another one, so a sufficiently risk-averse decision maker could prefer a different move: try rolling back by expected utility with a small risk tolerance.'} A tree assumes that every later decision will be made optimally and that the probabilities are right; sensitivity analysis on the uncertain probabilities is the natural next step.</p>`;
  },
  theory(st, p) {
    const pf = st.prof[Math.max(0, st.opts.indexOf(st.N[0].k === 'd' ? st.best[0] : 0))] || [], evp = sum(pf.map((o) => o.p * o.v)), ce = st.CEf(sum(pf.map((o) => o.p * st.U(o.v))));
    const evOK = Math.abs(evp - st.ev[0]) < 1e-6 * Math.max(1, Math.abs(evp)), ceOK = Math.abs(ce - st.val[0]) < 1e-6 * Math.max(1, Math.abs(ce)), avOK = p.att !== 'eu' || st.val[0] <= st.ev[0] + 1e-9;
    const r = st.N[0], li = r.k === 'd' ? st.kids[r.id].map((j) => `${esc(st.N[j].lab)}: ${fmtN(st.val[j], 4)}${j === st.best[0] ? ' ← best' : ''}`) : [esc(st.calc[0])];
    return {
      def: 'Fold back from the leaves: v(terminal) = payoff; v(chance) = Σ<sub>branches</sub> p · v (or, with utility u, the certainty equivalent u<sup>−1</sup>(Σ p · u(v))); v(decision) = max<sub>branches</sub> v. The optimal strategy keeps the maximising branch at every decision node (Bellman’s principle of optimality: whatever the past, the remaining decisions must be optimal for the situation they face).',
      axTitle: 'Checks',
      ax: [['Rolled back = averaged out', 'the root value equals the expected value of the optimal strategy’s risk profile', `${fmtN(st.ev[0], 4)} and ${fmtN(evp, 4)}`, evOK], ['Utility is consistent', 'the root CE equals the CE of the whole risk profile', p.att === 'eu' ? `${fmtN(st.val[0], 4)} and ${fmtN(ce, 4)}` : 'risk neutral', p.att === 'eu' ? ceOK : 'text'], ['Risk aversion costs', 'CE ≤ EV', p.att === 'eu' ? `${fmtN(st.val[0], 4)} ≤ ${fmtN(st.ev[0], 4)}` : 'risk neutral', avOK], ['Probabilities', 'the branches of every chance node sum to 1', st.warn.length ? `${st.warn.length} problem${st.warn.length > 1 ? 's' : ''}` : 'yes', !st.warn.length]],
      der: [{ h: 'At the root', li }],
      ex: [['Oil drilling, litigation, R&D and medical decisions with a sequence of choices and chance events', 'Trees with dozens of chance nodes: an influence diagram or simulation scales better'], ['Adding a test before the main decision to value information', 'Payoffs that ignore costs paid earlier on the path']],
    };
  },
  csv(st) { return ['node,kind,probability,value,expected_value,best_branch', ...st.N.map((x, i) => `"${x.lab}",${x.k},${st.prn[i] ?? ''},${st.val[i]},${st.ev[i]},"${st.best[i] >= 0 ? st.N[st.best[i]].lab : ''}"`)].join('\n'); },
});

/* ---------- value of information ---------- */
function voiRun(P, t) {
  const X = P.X, m = X.length, s = P.states.length, pr = payPr(P), K = P.test.sig.length;
  const emv = X.map((r) => sum(r.map((v, j) => pr[j] * v))), b0 = argMax(emv), EMV = emv[b0];
  const perf = range(s).map((j) => argMax(X.map((r) => r[j]))), EVwPI = sum(range(s).map((j) => pr[j] * X[perf[j]][j])), EVPI = EVwPI - EMV;
  const Lc = range(K).map((k) => range(s).map((j) => { const c = sum(P.test.L.map((r) => r[j])); return c > 0 ? P.test.L[k][j] / c : 1 / K; }));
  const L = Lc.map((r) => r.map((v) => t * v + (1 - t) / K));
  const ps = range(K).map((k) => sum(range(s).map((j) => pr[j] * L[k][j]))), post = range(K).map((k) => range(s).map((j) => (ps[k] > 0 ? (pr[j] * L[k][j]) / ps[k] : 0)));
  const evk = post.map((q) => X.map((r) => sum(r.map((v, j) => q[j] * v)))), bk = evk.map(argMax), EVwSI = sum(range(K).map((k) => ps[k] * evk[k][bk[k]]));
  const EVSI = EVwSI - EMV, ENGS = EVSI - P.test.cost;
  return { pr, emv, b0, EMV, perf, EVwPI, EVPI, L, ps, post, evk, bk, EVwSI, EVSI, ENGS, eff: EVPI > 1e-12 ? EVSI / EVPI : 0, sel: null };
}
scene({
  id: 'voi', fam: 'unc', name: 'Value of information', title: 'What is information worth? EVPI, EVSI and Bayes’ rule',
  kind: 'pay',
  blurb: 'Information is valuable only if it might change the decision. The <b>expected value of perfect information</b> (EVPI) is how much better one would do, on average, by learning the true state before choosing: an upper bound on what any test is worth. A real test is imperfect; <b>Bayes’ rule</b> turns each possible result into revised probabilities, and the <b>expected value of sample information</b> (EVSI) averages the best decision after each result (Raiffa and Schlaifer, 1961). Buy the test if EVSI exceeds its cost.',
  params: [{ k: 't', l: 'Accuracy of the test (0 useless … 1 as in Fig. 2)', t: 'num', min: 0, max: 1, step: 0.05, def: 1, live: true }],
  howto: 'Each row of bars is a probability distribution over the states: the prior (front) and the revised probabilities after each possible test result. The card at the end of each row names the best act given that distribution. If every row picks the same act, the test cannot change the decision and is worth nothing. Lower the accuracy to see the posteriors collapse onto the prior.',
  hint: 'Rows: prior and posteriors · card: best act after that result',
  init(p) { return voiRun(pb('pay'), p.t); },
  update(st, p) { Object.assign(st, voiRun(pb('pay'), p.t), { sel: st.sel }); },
  pick(st, p, id) { const m = /^r:(\d+)/.exec(id || ''); if (!m) return false; st.sel = st.sel === +m[1] ? null : +m[1]; return true; },
  hover3(st, p, id) { const P = pb('pay'), m = /^c:(\d+):(\d+)/.exec(id || ''); if (!m) return ''; const k = +m[1], j = +m[2]; return k === 0 ? `prior P(${esc(P.states[j])}) = ${f3(st.pr[j])}` : `P(${esc(P.states[j])} | ${esc(P.test.sig[k - 1])}) = ${f3(st.post[k - 1][j])} · P(result) = ${f3(st.ps[k - 1])}`; },
  statement: (p, st) => { if (!st) return ''; const P = pb('pay'); return `EVPI ${fmtN(st.EVPI, 4)} · EVSI ${fmtN(st.EVSI, 4)} · cost ${fmtN(P.test.cost, 4)} ${esc(P.u)} → ${st.ENGS > 1e-9 ? 'buy the test' : 'do not test'}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'Prior and revised probabilities', html: 'Decision before and after each result' },
    html: { render(st) {
      const P = pb('pay'), u = esc(P.u), K = P.test.sig.length;
      const head = ['Act', 'Prior EV', ...P.test.sig.map((g, k) => `EV | ${esc(short(g, 14))}`)];
      const rows = P.acts.map((a, i) => [`${ldot(AC(i))}${esc(a)}`, `<span class="v">${st.b0 === i ? '<b>' : ''}${fmtN(st.emv[i], 4)}${st.b0 === i ? ' ★</b>' : ''}</span>`, ...range(K).map((k) => `<span class="v">${st.bk[k] === i ? '<b>' : ''}${fmtN(st.evk[k][i], 4)}${st.bk[k] === i ? ' ★</b>' : ''}</span>`)]);
      rows.push({ cls: 'meta', c: ['<i>P(result)</i>', '', ...st.ps.map((q) => `<span class="v">${f3(q)}</span>`)] });
      return `${tab(head, rows)}<ol class="steps"><li>Without information: <b>${esc(P.acts[st.b0])}</b>, EMV = ${fmtN(st.EMV, 4)} ${u}.</li><li>With perfect information: ${P.states.map((s2, j) => `${esc(s2)} → ${esc(P.acts[st.perf[j]])}`).join(', ')}; EV = ${fmtN(st.EVwPI, 4)}, so <b>EVPI = ${fmtN(st.EVPI, 4)}</b>.</li><li>With the ${esc(P.test.name)}: EV = Σ P(result) × best EV after it = ${fmtN(st.EVwSI, 4)}, so <b>EVSI = ${fmtN(st.EVSI, 4)}</b> (${pct(st.eff)} of EVPI).</li><li>Net gain from testing: ${fmtN(st.EVSI, 4)} − ${fmtN(P.test.cost, 4)} = <b class="${st.ENGS > 1e-9 ? 'ok-t' : 'bad-t'}">${fmtN(st.ENGS, 4)}</b> ${u} → ${st.ENGS > 1e-9 ? 'test first' : 'decide without the test'}.</li></ol>`;
    } } }),
  cam: () => { const P = pb('pay'); return camBars(P.test.sig.length + 1, P.states.length, 1.05); },
  ax3: null,
  d3(V, st, p) {
    const P = pb('pay'); if (!V.setKey(`voi|${pbRev(['pay'])}|${fmtN(p.t, 3)}|${st.sel}|${isDark()}`)) return;
    const M = [st.pr, ...st.post], rows = ['Prior', ...P.test.sig], acts = [st.b0, ...st.bk], n = P.states.length;
    const B = bars3(V, V.stat, M, { rows, cols: P.states, H: 2, hi: 1, col: (k, j) => KC(j), colCol: (j) => KC(j), rowCol: (k) => (k === 0 ? inkC() : COL.purple), dim: (k) => st.sel !== null && k !== st.sel, pick: (k, j) => `c:${k}:${j}`, val: (k, j) => f2(M[k][j]), sx: 1.15, sy: 1.05 });
    M.forEach((_, k) => V.card(V.stat, [`→ ${short(P.acts[acts[k]], 18)}`, k === 0 ? `EMV ${fmtN(st.EMV, 3)}` : `P = ${f2(st.ps[k - 1])}`], [B.x0 + k * 1.15, B.y0 + (n - 1) * 1.05 + 0.95, 0.05], { size: 1.05, color: AC(acts[k]), border: acts[k] !== st.b0 ? COL.orange : AC(acts[k]), lw: acts[k] !== st.b0 ? 6 : 3, pick: 'r:' + k, center: [0.5, 0] }));
  },
  legend: () => `${swatches(pb('pay').states.map((s, j) => [KC(j), esc(s)]))}${swatches([[COL.orange, 'card border: the result changes the decision']])}`,
  tiles(st) { const P = pb('pay'), ch = st.bk.filter((b) => b !== st.b0).length; return [{ l: 'EVPI', v: fmtN(st.EVPI, 4), s: `${esc(P.u)}: the most any information is worth` }, { l: 'EVSI', v: fmtN(st.EVSI, 4), s: `efficiency ${pct(st.eff)}` }, { l: 'Net gain of the test', v: fmtN(st.ENGS, 4), s: st.ENGS > 1e-9 ? 'worth its cost' : 'not worth its cost' }, { l: 'Results that change the decision', v: `${ch} of ${st.bk.length}`, s: ch ? 'the test can make a difference' : 'the test never changes the act' }]; },
  charts(st, p) {
    const P = pb('pay'), ts = range(21).map((q) => q / 20), E = ts.map((t) => voiRun(P, t).EVSI);
    return { c1: { title: 'EVSI as the accuracy of the test grows', series: [{ name: 'EVSI', color: COL.purple, data: ts.map((t, q) => [t, E[q]]), w: 2.8 }, { name: 'EVPI (upper bound)', color: COL.ok, data: [[0, st.EVPI], [1, st.EVPI]], dash: '6 4', w: 1.6 }, { name: 'cost of the test', color: COL.bad, data: [[0, P.test.cost], [1, P.test.cost]], dash: '3 4', w: 1.4 }, { name: 'now', color: ink3(), data: [[p.t, 0], [p.t, Math.max(st.EVPI, P.test.cost)]], dash: '4 4', w: 1 }], xlab: 'accuracy', ylab: P.u || 'value' },
      c2: { title: 'Probabilities of the states: prior and after each result', svg: stackSVG([{ l: 'Prior', parts: st.pr.map((q, j) => ({ v: q, c: KC(j), t: `${P.states[j]} ${f3(q)}` })) }, ...P.test.sig.map((g, k) => ({ l: g, parts: st.post[k].map((q, j) => ({ v: q, c: KC(j), t: `${P.states[j]} ${f3(q)}` })) }))], { max: 1 }) } };
  },
  notes(st) { const P = pb('pay'), ch = st.bk.some((b) => b !== st.b0); return `<p>${ch ? `Some results of the ${esc(P.test.name.toLowerCase())} lead to a different act than ${esc(P.acts[st.b0])}, which is what gives the test its value (${fmtN(st.EVSI, 4)} ${esc(P.u)}).` : `Whatever the ${esc(P.test.name.toLowerCase())} says, the best act stays ${esc(P.acts[st.b0])}, so the test is worth nothing however accurate it sounds.`} ${st.ENGS > 1e-9 ? 'It is worth more than it costs.' : `At ${fmtN(P.test.cost, 4)} it costs more than it is worth.`} EVPI is a quick screen: if even perfect information is worth less than a test costs, no study is worth commissioning.</p>`; },
  theory(st) {
    const P = pb('pay'), s = P.states.length, tot = range(s).every((j) => Math.abs(sum(st.ps.map((q, k) => q * st.post[k][j])) - st.pr[j]) < 1e-9), bnd = st.EVSI >= -1e-9 && st.EVSI <= st.EVPI + 1e-9, ps1 = Math.abs(sum(st.ps) - 1) < 1e-9;
    const k = argMax(st.ps);
    return {
      def: 'EVPI = Σ<sub>s</sub> p(s) max<sub>a</sub> x<sub>a</sub>(s) − max<sub>a</sub> Σ<sub>s</sub> p(s) x<sub>a</sub>(s). Bayes: p(s | z) = p(z | s) p(s) / p(z) with p(z) = Σ<sub>s</sub> p(z | s) p(s). EVSI = Σ<sub>z</sub> p(z) max<sub>a</sub> Σ<sub>s</sub> p(s | z) x<sub>a</sub>(s) − max<sub>a</sub> Σ<sub>s</sub> p(s) x<sub>a</sub>(s).',
      axTitle: 'Checks',
      ax: [['0 ≤ EVSI ≤ EVPI', 'imperfect information is worth no more than perfect', `0 ≤ ${fmtN(st.EVSI, 4)} ≤ ${fmtN(st.EVPI, 4)}`, bnd], ['Total probability', 'the posteriors, weighted by P(result), give back the prior', tot ? 'yes' : 'no', tot], ['Results', 'the probabilities of the results sum to 1', fmtN(sum(st.ps), 6), ps1]],
      der: [{ h: `After “${esc(P.test.sig[k])}”`, li: [...P.states.map((x, j) => `p(${esc(x)} | ${esc(P.test.sig[k])}) = ${f3(st.L[k][j])} × ${f3(st.pr[j])} / ${f3(st.ps[k])} = <b>${f3(st.post[k][j])}</b>`), `Best act: ${esc(P.acts[st.bk[k]])} with EV ${fmtN(st.evk[k][st.bk[k]], 4)}.`] }],
      ex: [['Deciding whether to commission a survey, a pilot or a diagnostic test', 'Valuing a test that cannot change the decision'], ['EVPI as an upper bound before costing any study', 'Ignoring that tests are imperfect: EVSI, not EVPI, is what a test is worth']],
    };
  },
  csv(st) { const P = pb('pay'); return ['row,' + P.states.map((s) => `"${s}"`).join(',') + ',P(row),best_act', `prior,${st.pr.join(',')},1,"${P.acts[st.b0]}"`, ...P.test.sig.map((g, k) => `"${g}",${st.post[k].join(',')},${st.ps[k]},"${P.acts[st.bk[k]]}"`)].join('\n'); },
});

/* ---------- FMEA ---------- */
const RPN_DISTINCT = (() => { const s = new Set(); for (let a = 1; a <= 10; a++) for (let b = 1; b <= 10; b++) for (let c = 1; c <= 10; c++) s.add(a * b * c); return s.size; })();
const zoneCol = (S, O) => (S * O >= 40 || S >= 9 && O >= 3 ? COL.bad : S * O >= 16 ? COL.warn : COL.ok);
function fmeaRun(P, p) {
  const R = P.rows.map((r) => ({ S: r.S, O: r.O, D: r.D, rpn: r.S * r.O * r.D, S2: r.S2, O2: r.O2, D2: r.D2, rpn2: r.S2 * r.O2 * r.D2 }));
  const aft = p.view === 'after', s = R.map((r) => (aft ? r.rpn2 : r.rpn));
  const flag = R.map((r) => (aft ? r.rpn2 >= p.thr || r.S2 >= p.sev : r.rpn >= p.thr || r.S >= p.sev));
  return { R, s, r: MC.rank(s), hi: true, flag, tot: sum(R.map((r) => r.rpn)), tot2: sum(R.map((r) => r.rpn2)), sel: null };
}
scene({
  id: 'fmea', fam: 'unc', name: 'FMEA and risk priority', title: 'Failure mode and effects analysis: severity, occurrence, detection',
  kind: 'risk',
  blurb: '<b>Failure mode and effects analysis</b> (US military procedure MIL-P-1629, 1949; NASA and the automotive industry from the 1960s and 1970s) lists how a product or process can fail, what each failure does, and rates it 1–10 for <b>severity</b> S, <b>occurrence</b> O and <b>detection</b> D (10: almost impossible to detect in time). The <b>risk priority number</b> RPN = S × O × D ranks the failure modes for action. The RPN is popular and criticised: it multiplies ordinal scales, and very different risks can share the same number, so the AIAG–VDA handbook (2019) replaced it with an action-priority table that looks at severity first.',
  params: [{ k: 'view', l: 'Ratings', t: 'sel', o: [['before', 'Before the actions'], ['after', 'After the actions']], def: 'before' }, { k: 'thr', l: 'Act when RPN ≥', t: 'num', min: 10, max: 500, step: 10, def: 100, live: true }, { k: 'sev', l: 'Act when severity ≥', t: 'num', min: 1, max: 10, step: 1, def: 9, live: true }],
  howto: 'The floor is the risk matrix: occurrence to the right, severity to the back, coloured from green (low) to red (high). Each failure mode stands on its cell as a column whose height is the detection rating, so a tall column in a red cell is a serious, likely failure that is hard to catch. Switch to “after” to see the planned actions move the modes; the arrows show where each came from.',
  hint: 'Floor: severity × occurrence · height: detection · number: failure mode',
  init(p) { return fmeaRun(pb('risk'), p); },
  update(st, p) { Object.assign(st, fmeaRun(pb('risk'), p), { sel: st.sel }); },
  pick: (st, p, id) => selPick(st, id),
  hover3(st, p, id) { const P = pb('risk'), m = /^a:(\d+)/.exec(id || ''); if (!m) return ''; const i = +m[1], r = P.rows[i], R = st.R[i]; return `<b>${i + 1}. ${esc(r.n)}</b> → ${esc(r.e)}<br>before: S ${r.S} · O ${r.O} · D ${r.D} = RPN ${R.rpn}<br>after “${esc(r.a)}”: S ${r.S2} · O ${r.O2} · D ${r.D2} = RPN ${R.rpn2}`; },
  statement: (p, st) => { if (!st) return ''; return `total RPN ${st.tot} → ${st.tot2} (−${pct(1 - st.tot2 / (st.tot || 1), 0)}) · ${st.flag.filter(Boolean).length} mode${st.flag.filter(Boolean).length === 1 ? '' : 's'} need action ${p.view === 'after' ? 'after' : 'before'} the actions`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'The risk matrix (height: detection)', html: 'The FMEA worksheet' },
    html: { render(st, p) {
      const P = pb('risk'), mx = 1000, o = MC.order(st.s);
      const rows = o.map((i) => { const r = P.rows[i], R = st.R[i]; return { cls: 'click' + (st.sel === i ? ' on' : ''), a: `data-alt="${i}"`, c: [String(i + 1), `${esc(r.n)}<br><span class="note2">${esc(r.e)}</span>`, String(r.S), String(r.O), String(r.D), `<span class="v" style="${heat(R.rpn, 0, 400, { col: COL.bad })}">${R.rpn >= p.thr || r.S >= p.sev ? '<b>' + R.rpn + '</b>' : R.rpn}</span>`, `<span class="note2">${esc(r.a)}</span>`, `${r.S2} · ${r.O2} · ${r.D2}`, `<span class="v" style="${heat(R.rpn2, 0, 400, { col: COL.bad })}">${R.rpn2}</span>`, `<span class="v ok-t">−${pct(1 - R.rpn2 / (R.rpn || 1), 0)}</span>`] }; });
      void mx;
      return `${tab(['#', 'Failure mode → effect', 'S', 'O', 'D', 'RPN', 'Recommended action', 'S · O · D after', 'RPN after', 'Change'], rows)}<p class="note2">Sorted by the ${p.view === 'after' ? 'RPN after the actions' : 'RPN before the actions'}. Bold: needs action (RPN ≥ ${p.thr} or severity ≥ ${p.sev}). Severity usually stays the same: actions lower occurrence or improve detection unless the design itself changes.</p>`;
    }, click: (st, p, el) => selClick(st, el) } }),
  cam: () => ({ th: -1.05, ph: 0.62, r: 12.6, tz: 0.5 }),
  ax3: null,
  d3(V, st, p) {
    const P = pb('risk'); if (!V.setKey(`fmea|${pbRev(['risk'])}|${p.view}|${p.thr}|${p.sev}|${st.sel}|${isDark()}`)) return;
    const g = V.stat, c = 0.5, X = (o) => (o - 5.5) * c, Y = (s) => (s - 5.5) * c, aft = p.view === 'after';
    for (let s = 1; s <= 10; s++) for (let o = 1; o <= 10; o++) V.box(g, [X(o), Y(s), -0.02], [c * 0.96, c * 0.96, 0.03], zoneCol(s, o), { opacity: 0.32 });
    for (let k = 1; k <= 10; k++) { V.label(g, String(k), [X(k), Y(0.2), 0], ink3(), { ui: true, size: 1.2 }); V.label(g, String(k), [X(0.2), Y(k), 0], ink3(), { ui: true, size: 1.2 }); }
    V.label(g, 'occurrence →', [X(5.5), Y(-0.6), 0], inkC(), { ui: true, size: 1.5 }); V.label(g, 'severity →', [X(-0.9), Y(5.5), 0], inkC(), { ui: true, size: 1.5 });
    const used = {};
    P.rows.forEach((r, i) => {
      const S = aft ? r.S2 : r.S, O = aft ? r.O2 : r.O, D = aft ? r.D2 : r.D, key = S + ':' + O, n = (used[key] = (used[key] || 0) + 1) - 1, off = [((n % 2) - 0.5) * (n ? 0.2 : 0), (Math.floor(n / 2) - 0) * 0.16 * (n ? 1 : 0)];
      const q = [X(O) + off[0], Y(S) + off[1], 0], h = (D / 10) * 2.2, dim = st.sel !== null && st.sel !== i, col = st.flag[i] ? COL.bad : COL.blue;
      V.box(g, [q[0], q[1], h / 2], [0.17, 0.17, h], col, { pick: 'a:' + i, opacity: dim ? 0.25 : 0.92, edges: st.sel === i ? hexN(COL.gold) : undefined, edgeOp: 1 });
      if (!dim) V.card(g, [`${i + 1}`], [q[0], q[1], h + 0.22], { size: 1.05, color: col, border: col, pick: 'a:' + i });
      if (aft && (r.S !== r.S2 || r.O !== r.O2)) V.arc(g, [X(r.O), Y(r.S), 0.04], [q[0], q[1], 0.04], ink2Hex(), { lift: 0.35, r: 0.012, opacity: dim ? 0.15 : 0.7 });
    });
  },
  legend: () => swatches([[COL.ok, 'low (S × O < 16)'], [COL.warn, 'medium'], [COL.bad, 'high (S × O ≥ 40, or S ≥ 9 with O ≥ 3)'], [COL.blue, 'column: below the action limits'], [COL.bad, 'column: needs action']]),
  tiles(st, p) { const P = pb('risk'), o = MC.order(st.s), hs = P.rows.filter((r) => (p.view === 'after' ? r.S2 : r.S) >= p.sev).length; return [{ l: 'Highest RPN', v: String(st.s[o[0]]), s: `${o[0] + 1}. ${esc(short(P.rows[o[0]].n, 26))}` }, { l: 'Total RPN', v: `${st.tot} → ${st.tot2}`, s: `−${pct(1 - st.tot2 / (st.tot || 1), 0)} with the actions` }, { l: 'Need action', v: `${st.flag.filter(Boolean).length} of ${P.rows.length}`, s: p.view === 'after' ? 'after the actions' : 'before the actions' }, { l: `Severity ≥ ${p.sev}`, v: String(hs), s: 'act whatever the RPN' }]; },
  charts(st, p) {
    const P = pb('risk'), o = MC.order(st.s), tot = sum(st.s) || 1; let c = 0;
    const pareto = o.map((i, k) => { c += st.s[i]; return [k + 1, c / tot]; });
    const ob = MC.order(st.R.map((r) => r.rpn)); let cb = 0; const totb = st.tot || 1, par0 = ob.map((i, k) => { cb += st.R[i].rpn; return [k + 1, cb / totb]; });
    return { c1: { title: `Risk priority numbers ${p.view === 'after' ? 'after' : 'before'} the actions (red: needs action)`, svg: barsSVG(o.map((i) => ({ l: `${i + 1}. ${P.rows[i].n}`, v: st.s[i], c: st.flag[i] ? COL.bad : COL.blue, t: String(st.s[i]) }))) }, c2: { title: 'Pareto: cumulative share of the total RPN', series: [{ name: 'before', color: COL.bad, data: par0, marks: true, w: 2.2 }, ...(p.view === 'after' ? [{ name: 'after (own order)', color: COL.blue, data: pareto, marks: true, w: 2.2 }] : []), { name: '80 %', color: ink3(), data: [[1, 0.8], [P.rows.length, 0.8]], dash: '4 4', w: 1 }], xlab: 'failure modes, largest RPN first', ylab: 'share of total RPN' } };
  },
  notes(st, p) {
    const P = pb('risk'), pairs = []; for (let a = 0; a < P.rows.length; a++) for (let b = a + 1; b < P.rows.length; b++) { const A = st.R[a], B = st.R[b]; if (A.rpn === B.rpn && A.S !== B.S) pairs.push([a, b]); }
    const lex = P.rows.map((r) => r.S * 100 + r.O * 10 + (11 - r.D)), tau = MC.kendall(st.R.map((r) => r.rpn), lex);
    return `<p>${pairs.length ? `Modes ${pairs[0][0] + 1} and ${pairs[0][1] + 1} share an RPN of ${st.R[pairs[0][0]].rpn} although their severities are ${P.rows[pairs[0][0]].S} and ${P.rows[pairs[0][1]].S}: the RPN cannot tell them apart. ` : ''}Ranking by severity first, then occurrence (closer to the AIAG–VDA action priority) agrees with the RPN ranking at Kendall τ = ${fmtN(tau, 2)}. Of the 1 000 combinations of three ratings only ${RPN_DISTINCT} distinct RPN values exist, and gaps between them are not proportional to risk (Bowles, 2003). Use the RPN to sort the worksheet, not as a measure of risk, and treat every high-severity mode on its own.</p>`;
  },
  theory(st, p) {
    const P = pb('risk'), o = MC.order(st.s), i = o[0], r = P.rows[i], noS = P.rows.every((x) => x.S2 <= x.S), down = st.R.every((x) => x.rpn2 <= x.rpn);
    return {
      def: 'RPN = S × O × D, each rated 1–10 (detection: 1 = almost certain to be detected, 10 = almost impossible). Criticality S × O ignores detection. AIAG–VDA (2019) action priority: high, medium or low from a table that ranks severity first, then occurrence, then detection.',
      axTitle: 'Checks',
      ax: [['Distinct RPN values', 'products of three ratings from 1 to 10', `${RPN_DISTINCT} of 1 000 combinations`, RPN_DISTINCT === 120], ['Actions do not raise risk', 'RPN after ≤ RPN before for every mode', down ? 'yes' : 'no', down], ['Severity', 'actions rarely lower severity (only a design change does)', noS ? 'never raised' : 'raised for some mode', noS]],
      der: [{ h: `Highest: ${i + 1}. ${esc(r.n)}`, li: [`${p.view === 'after' ? `${r.S2} × ${r.O2} × ${r.D2}` : `${r.S} × ${r.O} × ${r.D}`} = <b>${st.s[i]}</b>${st.flag[i] ? ' → needs action' : ''}.`, `Action: ${esc(r.a)}; RPN ${st.R[i].rpn} → ${st.R[i].rpn2}.`] }],
      ex: [['Design and process FMEA in automotive, aerospace and medical devices', 'Comparing RPNs across different teams’ rating scales'], ['Sorting failure modes for a review meeting', 'Treating an RPN of 200 as twice as risky as 100']],
    };
  },
  csv(st) { const P = pb('risk'); return ['mode,effect,S,O,D,RPN,action,S2,O2,D2,RPN2', ...P.rows.map((r, i) => `"${r.n}","${r.e}",${r.S},${r.O},${r.D},${st.R[i].rpn},"${r.a}",${r.S2},${r.O2},${r.D2},${st.R[i].rpn2}`)].join('\n'); },
});

addCases(
  { id: 'ign-invest', sid: 'ignorance', pb: { pay: 'invest' }, p: { rule: 'maximin' }, title: 'Investing without a forecast', note: 'The pessimist buys bonds: their worst year (4%) beats the sure 3% of the savings account and every other worst case. Switch the rule and watch the choice change with the attitude.' },
  { id: 'ign-hurwicz', sid: 'ignorance', pb: { pay: 'invest' }, p: { rule: 'hurwicz', al: 0.3 }, xp: true, title: 'How optimistic are you?', note: 'Slide the optimism α from 0 to 1. At what values does the choice switch from a safe to a risky investment? The chart in Fig. 4 shows the crossings.' },
  { id: 'ign-news', sid: 'ignorance', pb: { pay: 'news' }, p: { rule: 'regret' }, title: 'The newsvendor’s regret', note: 'The regret table: how many dollars each stocking level leaves on the table in each demand state. Minimax regret stocks 30, whose largest regret is 40; maximin would stock only 10.' },
  { id: 'tree-wildcat', sid: 'dtree', pb: { tree: 'wildcat' }, p: { att: 'ev' }, play: true, title: 'The wildcatter’s tree', note: 'Should the wildcatter pay for a seismic test before deciding to drill? Watch the tree fold back from the payoffs to the first decision.' },
  { id: 'tree-court', sid: 'dtree', pb: { tree: 'court' }, p: { att: 'ev' }, play: true, title: 'Settle or sue?', note: 'Mediation has the highest expected value (405), only just above the sure 400. Going to court is worth 312 on average and carries a 40% chance of losing 150: compare the risk profiles in Fig. 4.' },
  { id: 'tree-averse', sid: 'dtree', pb: { tree: 'court' }, p: { att: 'eu', rt: 0.3 }, play: true, xp: true, title: 'A risk-averse claimant', note: 'With a small risk tolerance every gamble is worth less than its expected value: mediation’s certainty equivalent drops to about 395 and the claimant accepts the sure 400. Increase the risk tolerance: from about 0.6 mediation takes over again, while court never does.' },
  { id: 'voi-wildcat', sid: 'voi', pb: { pay: 'wildcat' }, p: { t: 1 }, title: 'Is the seismic test worth 10?', note: 'Each test result revises the chances of dry, wet and soaking. An open or closed structure says drill; no structure tips the choice to selling the lease. Compare EVSI with the cost of 10.' },
  { id: 'voi-acc', sid: 'voi', pb: { pay: 'launch' }, p: { t: 0.5 }, xp: true, title: 'How good must a test market be?', note: 'Slide the accuracy of the test market. Below some accuracy no result changes the decision and the test is worthless; find it in Fig. 4.' },
  { id: 'fmea-joint', sid: 'fmea', pb: { risk: 'joint' }, p: { view: 'before', thr: 100, sev: 9 }, title: 'FMEA of a bolted flange joint', note: 'Eight failure modes of a gasketed flange. Which need action first? Switch to “after” to see where the recommended actions move them on the risk matrix.' },
  { id: 'fmea-web', sid: 'fmea', pb: { risk: 'web' }, p: { view: 'after', thr: 60, sev: 10 }, xp: true, title: 'Releasing a web service', note: 'After the safeguards, data corruption keeps severity 10 and still needs attention whatever its RPN. Lower the RPN limit and see which modes come back.' },
);
