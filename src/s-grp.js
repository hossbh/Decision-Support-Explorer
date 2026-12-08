/* =====================================================================
   Family: groups and conflict. Voting rules, aggregating a panel's
   weights with a consensus process, and two-player games
   ===================================================================== */
/* ---------- voting rules ---------- */
const VOTE = {
  /* each ballot as a full order of positions: listed candidates first, the rest tied at the bottom */
  prep(P) {
    const c = P.cands.length, V = sum(P.groups.map((g) => g.n));
    const G = P.groups.map((g) => { const pos = new Array(c).fill(g.ord.length); g.ord.forEach((k, r) => { pos[k] = r; }); return { n: g.n, ord: g.ord, pos }; });
    const N = range(c).map((a) => range(c).map((b) => (a === b ? 0 : sum(G.filter((g) => g.pos[a] < g.pos[b]).map((g) => g.n)))));
    return { c, V, G, N };
  },
  firsts(E, alive) { const f = new Array(E.c).fill(0); E.G.forEach((g) => { const k = g.ord.find((x) => alive[x]); if (k !== undefined) f[k] += g.n; }); return f; },
  plurality(E) { const f = VOTE.firsts(E, new Array(E.c).fill(true)); return { s: f, w: argMax(f), rounds: [f] }; },
  runoff(E) {
    const f = VOTE.firsts(E, new Array(E.c).fill(true)), o = range(E.c).sort((a, b) => f[b] - f[a] || a - b);
    if (f[o[0]] * 2 > E.V || E.c < 2) return { s: f, w: o[0], rounds: [f], fin: null };
    const [a, b] = o, r2 = new Array(E.c).fill(0); r2[a] = E.N[a][b]; r2[b] = E.N[b][a];
    return { s: f, w: r2[b] > r2[a] ? b : a, rounds: [f, r2], fin: [a, b] };
  },
  irv(E) {
    const alive = new Array(E.c).fill(true), rounds = [], out = [];
    for (let it = 0; it < E.c; it++) {
      const f = VOTE.firsts(E, alive), tot = sum(f); rounds.push(f.map((v, k) => (alive[k] ? v : 0)));
      const al = range(E.c).filter((k) => alive[k]), top = al.reduce((a, b) => (f[b] > f[a] ? b : a));
      if (f[top] * 2 > tot || al.length === 1) return { s: rounds[0], w: top, rounds, out };
      /* eliminate the fewest first preferences; ties broken by fewer first preferences in the first round, then by the list order */
      const low = al.reduce((a, b) => (f[b] < f[a] || (f[b] === f[a] && rounds[0][b] < rounds[0][a]) ? b : a)); alive[low] = false; out.push(low);
    }
    return { s: rounds[0], w: range(E.c).find((k) => alive[k]), rounds, out };
  },
  borda(E) { const s = new Array(E.c).fill(0); E.G.forEach((g) => { const L = g.ord.length, rest = E.c - L; g.ord.forEach((k, r) => { s[k] += g.n * (E.c - 1 - r); }); const avg = rest > 0 ? (rest - 1) / 2 : 0; range(E.c).forEach((k) => { if (g.pos[k] >= L) s[k] += g.n * avg; }); }); return { s, w: argMax(s), rounds: [s] }; },
  condorcet(E) { const w = range(E.c).find((a) => range(E.c).every((b) => a === b || E.N[a][b] > E.N[b][a])); return { s: range(E.c).map((a) => range(E.c).filter((b) => a !== b && E.N[a][b] > E.N[b][a]).length), w: w === undefined ? -1 : w }; },
  copeland(E) { const s = range(E.c).map((a) => sum(range(E.c).map((b) => (a === b ? 0 : E.N[a][b] > E.N[b][a] ? 1 : E.N[a][b] === E.N[b][a] ? 0.5 : 0)))); return { s, w: argMax(s) }; },
  schulze(E) {
    const c = E.c, p = range(c).map((a) => range(c).map((b) => (a !== b && E.N[a][b] > E.N[b][a] ? E.N[a][b] : 0)));
    for (let i = 0; i < c; i++) for (let j = 0; j < c; j++) if (i !== j) for (let k = 0; k < c; k++) if (i !== k && j !== k) p[j][k] = Math.max(p[j][k], Math.min(p[j][i], p[i][k]));
    const s = range(c).map((a) => range(c).filter((b) => a !== b && p[a][b] > p[b][a]).length);
    return { s, w: argMax(s), p };
  },
  kemeny(E) {
    const c = E.c; if (c > 8) return { s: new Array(c).fill(0), w: -1, ord: null };
    let best = -1, bo = null; const perm = (a, k) => { if (k === a.length) { let sc = 0; for (let i = 0; i < c; i++) for (let j = i + 1; j < c; j++) sc += E.N[a[i]][a[j]]; if (sc > best) { best = sc; bo = a.slice(); } return; } for (let i = k; i < a.length; i++) { [a[k], a[i]] = [a[i], a[k]]; perm(a, k + 1); [a[k], a[i]] = [a[i], a[k]]; } };
    perm(range(c), 0); const s = new Array(c).fill(0); bo.forEach((k, r) => { s[k] = c - 1 - r; }); return { s, w: bo[0], ord: bo, score: best };
  },
};
const VRULES = [['plurality', 'Plurality (first past the post)'], ['runoff', 'Two-round runoff'], ['irv', 'Instant runoff (alternative vote)'], ['borda', 'Borda count'], ['condorcet', 'Condorcet winner'], ['copeland', 'Copeland'], ['schulze', 'Schulze (beatpath)'], ['kemeny', 'Kemeny–Young']];
function voteRun(P) { const E = VOTE.prep(P), R = {}; VRULES.forEach(([k]) => { R[k] = VOTE[k](E); }); return { E, R }; }
scene({
  id: 'voting', fam: 'grp', name: 'Voting rules', title: 'Same ballots, different winners: how the voting rule decides',
  kind: 'vote',
  blurb: 'When a group must pick one option from ranked preferences, the <b>rule</b> can matter as much as the votes. Borda (1781) proposed scoring by rank; Condorcet (1785) insisted that an option beating every other in a head-to-head majority should win, and found that such an option need not exist (the <b>Condorcet paradox</b>). Arrow (1951) proved that no rule for three or more options satisfies a few mild fairness conditions at once. Plurality, runoffs, instant runoff, Borda and the Condorcet-consistent rules of Copeland, Schulze (2011) and Kemeny (1959) are compared here on the same ballots.',
  params: [{ k: 'rule', l: 'Rule', t: 'sel', o: VRULES, def: 'irv' }],
  anim: 'step', rate: 0.8,
  howto: 'For plurality, runoff and instant runoff each row of bars is a round of counting; press Play to run the instant-runoff rounds one by one, the last-placed candidate being eliminated and its ballots passed on. For Borda the bars are the points. For the Condorcet rules the picture is the majority graph: an arrow from A to B means more voters rank A above B, and a Condorcet winner has arrows to everyone.',
  hint: 'Bars: rounds of counting · graph: head-to-head majorities',
  init(p) { const X = voteRun(pb('vote')); return Object.assign(X, { k: p.rule === 'irv' ? 1 : 99, sel: null }); },
  update(st, p) { Object.assign(st, voteRun(pb('vote'))); },
  step(st, p) { if (p.rule !== 'irv') return false; const n = st.R.irv.rounds.length; if (st.k >= n) return false; st.k++; return st.k < n; },
  pick(st, p, id) { const m = /^k:(\d+)/.exec(id || ''); if (!m) return false; st.sel = st.sel === +m[1] ? null : +m[1]; return true; },
  hover3(st, p, id) { const P = pb('vote'), m = /^k:(\d+)/.exec(id || '') || /^c:(\d+):(\d+)/.exec(id || ''); if (!m) return ''; if (m[2] !== undefined) { const r = +m[1], k = +m[2], R = st.R[p.rule]; return `<b>${esc(P.cands[k])}</b>, ${p.rule === 'borda' ? 'Borda points' : `round ${r + 1}`}: ${fmtN(R.rounds[r][k], 4)}`; } const a = +m[1]; return `<b>${esc(P.cands[a])}</b> beats ${P.cands.map((c, b) => (b !== a && st.E.N[a][b] > st.E.N[b][a] ? `${esc(c)} (${st.E.N[a][b]}–${st.E.N[b][a]})` : null)).filter(Boolean).join(', ') || 'nobody'}`; },
  statement: (p, st) => { if (!st) return ''; const P = pb('vote'), w = st.R[p.rule].w; return `${VRULES.find((x) => x[0] === p.rule)[1]}: ${w >= 0 ? `<b>${esc(P.cands[w])}</b>` : 'no winner'} · ${st.E.V} voters`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'Counting the ballots', html: 'Every rule, and the head-to-head table' },
    html: { render(st, p) {
      const P = pb('vote'), c = P.cands.length, cand = (k) => (k >= 0 ? `${ldot(AC(k))}${esc(P.cands[k])}` : '<span class="note2">none</span>');
      const rows = VRULES.map(([k, nm]) => ({ cls: k === p.rule ? 'on' : '', c: [esc(nm), cand(st.R[k].w)] }));
      const N = st.E.N, mt = mtab(N.map((r, a) => r.map((v, b) => (a === b ? NaN : v))), P.cands.map((x, a) => `${ldot(AC(a))}${esc(short(x, 14))}`), P.cands.map((x) => esc(short(x, 10))), { cell: (v, a, b) => (a === b ? '<td class="dg">–</td>' : `<td class="v ${N[a][b] > N[b][a] ? 'ok-t' : N[a][b] < N[b][a] ? 'bad-t' : ''}">${v}</td>`), corner: 'prefers row to column' });
      const irv = st.R.irv, ir = `<h4 class="sec">Instant runoff, round by round</h4>${tab(['Round', ...P.cands.map((x, k) => cand(k)), 'Eliminated'], irv.rounds.map((r, q) => ({ cls: q < st.k ? '' : 'mute', c: [String(q + 1), ...r.map((v, k) => (q > 0 && irv.out.indexOf(k) >= 0 && irv.out.indexOf(k) < q ? '' : `<span class="v">${v}</span>`)), irv.out[q] !== undefined ? esc(P.cands[irv.out[q]]) : `<b>${esc(P.cands[irv.w])}</b> has a majority`] })))}`;
      const ws = new Set(VRULES.map(([k]) => st.R[k].w).filter((w) => w >= 0));
      return `${tab(['Rule', 'Winner'], rows)}<p class="note2">${ws.size} different winner${ws.size > 1 ? 's' : ''} from the same ${st.E.V} ballots.${c > 8 ? ' Kemeny–Young is computed for up to 8 candidates.' : ''}</p><h4 class="sec">Head to head: voters ranking the row above the column</h4>${mt}${p.rule === 'irv' || p.rule === 'runoff' || p.rule === 'plurality' ? ir : ''}`;
    } } }),
  cam: (p) => { const P = pb('vote'); return ['condorcet', 'copeland', 'schulze', 'kemeny'].includes(p.rule) ? { th: -1.5708, ph: 0.85, r: 8.2, tz: 0 } : camBars(Math.max(2, p.rule === 'irv' ? VOTE.irv(VOTE.prep(P)).rounds.length : 2), P.cands.length, 0.86); },
  ax3: null,
  d3(V, st, p) {
    const P = pb('vote'), c = P.cands.length; if (!V.setKey(`vote|${pbRev(['vote'])}|${p.rule}|${st.k}|${st.sel}|${isDark()}`)) return;
    const g = V.stat, R = st.R[p.rule], E = st.E;
    if (['condorcet', 'copeland', 'schulze', 'kemeny'].includes(p.rule)) {
      const pos = layoutCircle(c, 2.1, 0.3), nodes = P.cands.map((x, k) => ({ p: pos[k], c: hexN(AC(k)), lab: short(x, 14), sub: `${p.rule === 'kemeny' && R.ord ? 'place ' + (R.ord.indexOf(k) + 1) : 'wins ' + VOTE.copeland(E).s[k]}`, pick: 'k:' + k, r: 0.2, glow: R.w === k, ring: st.sel === k ? hexN(COL.gold) : undefined }));
      const mx = Math.max(1, ...E.N.flat()), edges = [];
      for (let a = 0; a < c; a++) for (let b = 0; b < c; b++) if (a !== b && E.N[a][b] > E.N[b][a]) { const on = st.sel === null || st.sel === a || st.sel === b; edges.push([a, b, hexN(AC(a)), { w: 0.012 + (0.03 * (E.N[a][b] - E.N[b][a])) / mx, op: on ? 0.9 : 0.15, lift: 0.35 }]); }
      graph3(V, g, nodes, edges, { nr: 0.2, ls: 1.1 });
      if (R.w < 0) V.card(g, ['No Condorcet winner: the majorities form a cycle'], [0, 0, 1.6], { size: 1.2, color: COL.bad, border: COL.bad });
      return;
    }
    const rows = p.rule === 'irv' ? R.rounds.slice(0, Math.max(1, st.k)) : R.rounds, lab = p.rule === 'borda' ? ['Borda points'] : p.rule === 'runoff' ? ['First round', 'Second round'].slice(0, rows.length) : rows.map((_, q) => `Round ${q + 1}`);
    const out = p.rule === 'irv' ? R.out : [];
    bars3(V, g, rows, { rows: lab, cols: P.cands, H: 2.1, hi: Math.max(1, ...rows.flat()), col: (q, k) => AC(k), colCol: (k) => AC(k), dim: (q, k) => (st.sel !== null && st.sel !== k) || (p.rule === 'irv' && out.indexOf(k) >= 0 && out.indexOf(k) < q), pick: (q, k) => `c:${q}:${k}`, val: (q, k) => (rows[q][k] > 0 ? fmtN(rows[q][k], 3) : ''), rowCol: (q) => (q === rows.length - 1 && (p.rule !== 'irv' || st.k >= R.rounds.length) ? COL.ok : inkC()) });
  },
  legend: () => altLegend({ alts: pb('vote').cands }),
  tiles(st, p) { const P = pb('vote'), w = st.R[p.rule].w, cw = st.R.condorcet.w, ws = new Set(VRULES.map(([k]) => st.R[k].w).filter((x) => x >= 0)); return [{ l: 'Winner', v: w >= 0 ? esc(P.cands[w]) : 'none', s: VRULES.find((x) => x[0] === p.rule)[1] }, { l: 'Condorcet winner', v: cw >= 0 ? esc(P.cands[cw]) : 'none', s: cw >= 0 ? 'beats every other head to head' : 'the majorities form a cycle' }, { l: 'Different winners', v: String(ws.size), s: `across ${VRULES.length} rules` }, { l: 'Voters', v: String(st.E.V), s: `${P.groups.length} kinds of ballot` }]; },
  charts(st, p) {
    const P = pb('vote'), f = st.R.plurality.s, b = st.R.borda.s, o = range(P.cands.length).sort((x, y) => b[y] - b[x]);
    return { c1: { title: 'First preferences', svg: barsSVG(o.map((k) => ({ l: P.cands[k], v: f[k], c: AC(k), t: `${f[k]} (${pct(f[k] / (st.E.V || 1), 0)})` }))) }, c2: { title: 'Borda points', svg: barsSVG(o.map((k) => ({ l: P.cands[k], v: b[k], c: AC(k) })), { w: 560, pl: 150 }) } };
  },
  notes(st) {
    const P = pb('vote'), cw = st.R.condorcet.w, pl = st.R.plurality.w, ws = new Set(VRULES.map(([k]) => st.R[k].w).filter((x) => x >= 0));
    return `<p>${cw >= 0 ? `<b>${esc(P.cands[cw])}</b> is the Condorcet winner${pl !== cw ? `, yet plurality elects ${esc(P.cands[pl])}: splitting the vote among similar candidates hurts them under plurality` : ''}.` : 'There is no Condorcet winner: every candidate loses to some other by a majority, so any rule must break a cycle somewhere.'} ${ws.size > 1 ? `The ${VRULES.length} rules elect ${ws.size} different candidates from the same ballots, which is Arrow’s message in practice: the choice of rule is itself a decision.` : 'All the rules agree here.'} Copeland, Schulze and Kemeny–Young always elect a Condorcet winner when there is one; plurality, runoffs and Borda may not.</p>`;
  },
  theory(st) {
    const P = pb('vote'), E = st.E, cw = st.R.condorcet.w, cons = cw < 0 || ['copeland', 'schulze', 'kemeny'].every((k) => st.R[k].w === cw), tot = E.N.every((r, a) => r.every((v, b) => a === b || v + E.N[b][a] <= E.V)), irvOK = st.R.irv.rounds.every((r) => sum(r) <= E.V);
    const w = st.R.borda.w;
    return {
      def: 'N(a, b) = number of voters ranking a above b. Condorcet winner: N(a, b) > N(b, a) for every b ≠ a. Copeland: wins minus losses in these contests. Schulze: the strength of the strongest path of majorities from a to b, p(a, b); a wins if p(a, b) ≥ p(b, a) for all b. Kemeny–Young: the order maximising Σ<sub>a before b</sub> N(a, b). Borda: m − 1 points for a first place, m − 2 for a second, and so on.',
      axTitle: 'Checks',
      ax: [['Condorcet consistency', 'Copeland, Schulze and Kemeny elect the Condorcet winner when there is one', cw >= 0 ? (cons ? 'all three do' : 'a rule fails') : 'no Condorcet winner here', cons], ['Head-to-head counts', 'N(a, b) + N(b, a) ≤ number of voters', tot ? 'yes' : 'no', tot], ['Instant runoff', 'no round counts more ballots than voters (exhausted ballots drop out)', irvOK ? 'yes' : 'no', irvOK]],
      der: [{ h: `Borda points of ${esc(P.cands[w])}`, li: E.G.map((g) => `${g.n} voter${g.n > 1 ? 's' : ''} rank it ${g.pos[w] < g.ord.length ? `${g.pos[w] + 1}${['st', 'nd', 'rd'][g.pos[w]] || 'th'}` : 'unlisted'} → ${fmtN(g.n * (g.pos[w] < g.ord.length ? E.c - 1 - g.pos[w] : (E.c - g.ord.length - 1) / 2), 4)}`).concat([`Total <b>${fmtN(st.R.borda.s[w], 4)}</b>.`]) }],
      ex: [['Committees choosing one option from several', 'Plurality with three or more similar candidates: the vote splits'], ['Condorcet methods when a broadly acceptable choice matters', 'Borda when candidates can be added strategically to shift the points']],
    };
  },
  csv(st) { const P = pb('vote'); return ['rule,winner', ...VRULES.map(([k, nm]) => `"${nm}","${st.R[k].w >= 0 ? P.cands[st.R[k].w] : ''}"`)].join('\n'); },
});

/* ---------- group aggregation and consensus ---------- */
function grpW(G, n) { return G.dms.map((d) => MC.wn(range(n).map((j) => (isNum(d.w[j]) ? d.w[j] : mean(d.w.filter(isNum)) || 1)))); }
function grpAgg(W, imp, how) {
  const n = W[0].length, t = sum(imp) || 1, a = imp.map((v) => v / t);
  if (how === 'geo') return MC.wn(range(n).map((j) => Math.exp(sum(W.map((w, k) => a[k] * Math.log(Math.max(1e-9, w[j])))))));
  return range(n).map((j) => sum(W.map((w, k) => a[k] * w[j])));
}
const avgRank = (s) => s.map((v) => 1 + s.filter((u) => u > v + 1e-12).length + (s.filter((u) => Math.abs(u - v) <= 1e-12).length - 1) / 2);
function kendallW(Rk) { const K = Rk.length, n = Rk[0].length; if (K < 2 || n < 2) return 1; const Rs = range(n).map((i) => sum(Rk.map((r) => r[i]))), mR = mean(Rs), S = sum(Rs.map((v) => (v - mR) ** 2)); return (12 * S) / (K * K * (n ** 3 - n)); }
function grpEval(P, W, imp, how) {
  const Rd = W.map((w) => rankWith(P, w)), Wg = grpAgg(W, imp, how), Rg = rankWith(P, Wg), t = sum(imp) || 1;
  const aip = P.alts.map((_, i) => sum(Rd.map((R, k) => (imp[k] / t) * R.s[i]))), borda = P.alts.map((_, i) => sum(Rd.map((R, k) => (imp[k] / t) * (P.alts.length - R.r[i]))));
  const Kw = kendallW(Rd.map((R) => avgRank(R.s))), dist = W.map((w) => 0.5 * sum(w.map((v, j) => Math.abs(v - Wg[j])))), cons = 1 - sum(dist.map((d, k) => (imp[k] / t) * d));
  return { Rd, Wg, Rg, aip, borda, Kw, dist, cons };
}
scene({
  id: 'group', fam: 'grp', name: 'Group decisions and consensus', title: 'A panel with different weights: aggregating, measuring agreement, converging',
  kinds: ['m', 'grp'], ed: ['dir'], wts: false,
  blurb: 'A decision made by a group needs a way to combine its members’ views. One can <b>aggregate the judgments</b> (combine the weights, then rank once) or <b>aggregate the priorities</b> (let each member rank, then combine the results); Forman and Peniwati (1998) showed that for AHP-like ratio judgments the weighted <b>geometric</b> mean is the one that respects reciprocity. <b>Kendall’s W</b> (1939) measures how far the members’ rankings agree, from 0 to 1. A <b>consensus process</b>, in the spirit of Delphi (Dalkey and Helmer, 1963), lets each member move part of the way towards the group in rounds until the views are close enough.',
  params: [{ k: 'how', l: 'Combine the weights by', t: 'sel', o: [['arith', 'Weighted arithmetic mean'], ['geo', 'Weighted geometric mean']], def: 'geo' }, { k: 'al', l: 'Step towards the group per round', t: 'num', min: 0.05, max: 0.8, step: 0.05, def: 0.25 }, { k: 'thr', l: 'Target consensus', t: 'num', min: 0.8, max: 0.99, step: 0.01, def: 0.95 }],
  anim: 'step', rate: 1.5,
  howto: 'Each row of bars is a member’s weights over the criteria of the decision matrix (the front row is the group). Press Play to run consensus rounds: every member moves part of the way towards the group weights, the bars converge and the agreement indices rise. Edit the members, their importance and their weights in Fig. 2.',
  hint: 'Rows: members (front: the group) · columns: criteria · height: weight',
  init(p) { const P = pb('m'), G = pb('grp'), n = P.crit.length, W = grpW(G, n), imp = G.dms.map((d) => d.imp), e = grpEval(P, W, imp, p.how); return { W0: W, W, imp, e, e0: e, k: 0, hist: [[0, e.cons, e.Kw]], sel: null, s: e.Rg.s, r: e.Rg.r, hi: true }; },
  step(st, p) { if (st.e.cons >= p.thr - 1e-12 || st.k >= 60) return false; const P = pb('m'), Wg = st.e.Wg; st.W = st.W.map((w) => MC.wn(w.map((v, j) => (1 - p.al) * v + p.al * Wg[j]))); st.e = grpEval(P, st.W, st.imp, p.how); st.k++; st.s = st.e.Rg.s; st.r = st.e.Rg.r; st.hist.push([st.k, st.e.cons, st.e.Kw]); return st.e.cons < p.thr - 1e-12; },
  pick(st, p, id) { const m = /^d:(\d+)/.exec(id || ''); if (!m) return false; st.sel = st.sel === +m[1] ? null : +m[1]; return true; },
  hover3(st, p, id) { const P = pb('m'), G = pb('grp'), m = /^c:(\d+):(\d+)/.exec(id || ''); if (!m) return ''; const r = +m[1], j = +m[2]; return r === 0 ? `group weight of <b>${esc(P.crit[j].n)}</b>: ${pct(st.e.Wg[j])}` : `<b>${esc(G.dms[r - 1].n)}</b>: ${esc(P.crit[j].n)} ${pct(st.W[r - 1][j])} (started at ${pct(st.W0[r - 1][j])})`; },
  statement: (p, st) => { if (!st) return ''; const P = pb('m'); return `group choice: ${esc(P.alts[st.e.Rg.r.indexOf(1)])} · Kendall’s W ${f3(st.e.Kw)} · consensus ${pct(st.e.cons, 1)}${st.k ? ` after ${st.k} round${st.k > 1 ? 's' : ''}` : ''}`; },
  status: (st) => `round ${st.k}`,
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'The members’ weights converging', html: 'Each member’s choice and the group’s' },
    html: { render(st, p) {
      const P = pb('m'), G = pb('grp'), m = P.alts.length;
      const rows = G.dms.map((d, k) => { const R = st.e.Rd[k], top = R.r.indexOf(1); return { cls: 'click' + (st.sel === k ? ' on' : ''), a: `data-d="${k}"`, c: [esc(d.n), `<span class="v">${fmtN(d.imp, 3)}</span>`, an(P, top), `<span class="v">${MC.order(R.s).map((i) => esc(short(P.alts[i], 10))).join(' ≻ ')}</span>`, `<span class="v">${pct(1 - st.e.dist[k], 0)}</span>`] }; });
      const ga = MC.order(st.e.Rg.s), gp = MC.order(st.e.aip), gb = MC.order(st.e.borda);
      return `${tab(['Member', 'Importance', 'First choice', 'Ranking', 'Agreement with group'], rows)}<h4 class="sec">The group’s ranking, three ways</h4>${tab(['Method', 'Ranking'], [['Combine the weights, then rank (AIJ)', ga.map((i) => an(P, i)).join(' ≻ ')], ['Rank, then average the scores (AIP)', gp.map((i) => an(P, i)).join(' ≻ ')], ['Rank, then a weighted Borda count', gb.map((i) => an(P, i)).join(' ≻ ')]])}<p class="note2">Each member ranks the alternatives of the decision matrix by a weighted sum of min–max scores with their own weights. Agreement with the group: 1 − ½ Σ |w − w<sub>group</sub>|. ${m < 3 ? 'With two alternatives Kendall’s W is crude.' : ''}</p>`;
    }, click(st, p, el) { const tr = el.closest('[data-d]'); if (!tr) return false; st.sel = st.sel === +tr.dataset.d ? null : +tr.dataset.d; return true; } } }),
  cam: () => { const G = pb('grp'), P = pb('m'); return camBars(G.dms.length + 1, P.crit.length, 1); },
  ax3: null,
  d3(V, st, p) {
    const P = pb('m'), G = pb('grp'); if (!V.setKey(`grp|${pbRev(['m', 'grp'])}|${p.how}|${st.k}|${st.sel}|${isDark()}`)) return;
    const M = [st.e.Wg, ...st.W], hi = Math.max(...st.W0.flat(), ...M.flat());
    bars3(V, V.stat, M, { rows: ['Group', ...G.dms.map((d) => d.n)], cols: P.crit.map((c) => c.n), H: 2.2, hi, col: (r, j) => KC(j), colCol: (j) => KC(j), rowCol: (r) => (r === 0 ? COL.orange : inkC()), rowPick: (r) => (r ? 'd:' + (r - 1) : undefined), dim: (r) => st.sel !== null && r !== 0 && r - 1 !== st.sel, pick: (r, j) => `c:${r}:${j}`, val: (r, j) => (r === 0 ? pct(M[r][j], 0) : '') });
  },
  legend: () => critLegend(pb('m')),
  tiles(st) { const P = pb('m'), tops = new Set(st.e.Rd.map((R) => R.r.indexOf(1))); return [{ l: 'Group choice', v: esc(P.alts[st.e.Rg.r.indexOf(1)]), s: 'combined weights' }, { l: 'Kendall’s W', v: f3(st.e.Kw), s: `started at ${f3(st.e0.Kw)}` }, { l: 'Consensus', v: pct(st.e.cons, 1), s: `started at ${pct(st.e0.cons, 1)}` }, { l: 'Different first choices', v: String(tops.size), s: `among ${st.W.length} members` }]; },
  charts(st, p) { return { c1: { title: 'Agreement over the consensus rounds', series: [{ name: 'consensus index', color: COL.blue, data: st.hist.map(([k, c]) => [k, c]), marks: true, w: 2.6 }, { name: 'Kendall’s W', color: COL.purple, data: st.hist.map(([k, , w]) => [k, w]), marks: true, w: 2.2 }, { name: 'target', color: COL.bad, data: [[0, p.thr], [Math.max(1, st.k), p.thr]], dash: '6 4', w: 1.2 }], xlab: 'round', ylab: 'agreement' } }; },
  notes(st) {
    const P = pb('m'), G = pb('grp'), far = st.e0.dist.indexOf(Math.max(...st.e0.dist)), ga = MC.order(st.e.Rg.s)[0], gp = MC.order(st.e.aip)[0], gb = MC.order(st.e.borda)[0];
    return `<p>${ga === gp && gp === gb ? `All three ways of combining give <b>${esc(P.alts[ga])}</b>.` : `Combining the weights gives ${esc(P.alts[ga])}, averaging the scores ${esc(P.alts[gp])} and a Borda count ${esc(P.alts[gb])}: with this much disagreement the aggregation rule matters.`} At the start ${esc(G.dms[far].n)} is farthest from the group. In a real consensus process members revise their views after discussion, not by formula; the rounds here show how quickly the result stabilises once they are willing to move, and the starting Kendall’s W of ${f3(st.e0.Kw)} says how much there is to discuss.</p>`;
  },
  theory(st, p) {
    const G = pb('grp'), n = st.W[0].length, sOK = Math.abs(sum(st.e.Wg) - 1) < 1e-9, wOK = st.e.Kw >= -1e-9 && st.e.Kw <= 1 + 1e-9, mono = st.hist.every((h, k) => k === 0 || h[1] >= st.hist[k - 1][1] - 1e-9);
    const t = sum(st.imp) || 1;
    return {
      def: 'Arithmetic: w<sub>j</sub> = Σ<sub>k</sub> α<sub>k</sub> w<sub>kj</sub>; geometric: w<sub>j</sub> ∝ Π<sub>k</sub> w<sub>kj</sub><sup>α<sub>k</sub></sup> (α<sub>k</sub>: normalised importance). Kendall’s W = 12 S / (K² (m³ − m)) with S the squared deviations of the alternatives’ rank sums over K members. Consensus round: w<sub>k</sub> ← (1 − λ) w<sub>k</sub> + λ w<sub>group</sub>.',
      axTitle: 'Checks',
      ax: [['Group weights sum to 1', 'Σ w<sub>group</sub> = 1', fmtN(sum(st.e.Wg), 6), sOK], ['W in [0, 1]', '0 = no agreement, 1 = identical rankings', f3(st.e.Kw), wOK], ['Rounds help', 'the consensus index never falls', mono ? 'yes' : 'no', mono]],
      der: [{ h: `Group weight of the first criterion (${p.how === 'geo' ? 'geometric' : 'arithmetic'})`, li: [G.dms.map((d, k) => `${esc(d.n)} ${pct(st.W[k][0])} × ${fmtN(st.imp[k] / t, 3)}`).join(' · '), `→ <b>${pct(st.e.Wg[0])}</b>${p.how === 'geo' ? ' after normalising the geometric means' : ''}.`, `${n} criteria, ${G.dms.length} members.`] }],
      ex: [['Panels, boards and expert groups weighting criteria', 'Averaging weights of members who define the criteria differently'], ['Measuring agreement before deciding whether to discuss further', 'Forcing consensus by formula instead of by discussion']],
    };
  },
  csv(st) { const P = pb('m'), G = pb('grp'); return ['member,' + P.crit.map((c) => `"${c.n}"`).join(','), ...G.dms.map((d, k) => `"${d.n}",${st.W[k].join(',')}`), 'group,' + st.e.Wg.join(',')].join('\n'); },
});

/* ---------- games ---------- */
function gauss(M, b) {
  const n = b.length, A = M.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; if (Math.abs(A[p][c]) < 1e-12) return null; [A[c], A[p]] = [A[p], A[c]]; for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k <= n; k++) A[r][k] -= f * A[c][k]; } }
  return A.map((r, i) => r[n] / r[i]);
}
const subsets = (n, k) => { const out = [], rec = (s, a) => { if (a.length === k) { out.push(a.slice()); return; } for (let i = s; i < n; i++) { a.push(i); rec(i + 1, a); a.pop(); } }; rec(0, []); return out; };
function gameSolve(P) {
  const A = P.A, B = P.B, m = A.length, n = A[0].length, eps = 1e-9;
  const pure = []; for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) if (A[i][j] >= Math.max(...A.map((r) => r[j])) - eps && B[i][j] >= Math.max(...B[i]) - eps) pure.push([i, j]);
  /* support enumeration (equal-size supports) for every equilibrium of a nondegenerate game */
  const eq = [];
  for (let k = 1; k <= Math.min(m, n, 5); k++) for (const S of subsets(m, k)) for (const T of subsets(n, k)) {
    const My = [...S.map((i) => [...T.map((j) => A[i][j]), -1]), [...T.map(() => 1), 0]], y = gauss(My, [...S.map(() => 0), 1]);
    const Mx = [...T.map((j) => [...S.map((i) => B[i][j]), -1]), [...S.map(() => 1), 0]], x = gauss(Mx, [...T.map(() => 0), 1]);
    if (!x || !y) continue; const xs = x.slice(0, k), ys = y.slice(0, k), u = y[k], v = x[k];
    if (xs.some((q) => q < -eps) || ys.some((q) => q < -eps)) continue;
    const X = new Array(m).fill(0), Y = new Array(n).fill(0); S.forEach((i, q) => { X[i] = Math.max(0, xs[q]); }); T.forEach((j, q) => { Y[j] = Math.max(0, ys[q]); });
    const ra = range(m).map((i) => sum(Y.map((q, j) => q * A[i][j]))), cb = range(n).map((j) => sum(X.map((q, i) => q * B[i][j])));
    if (Math.max(...ra) > u + 1e-7 || Math.max(...cb) > v + 1e-7) continue;
    if (!eq.some((e) => e.X.every((q, i) => Math.abs(q - X[i]) < 1e-6) && e.Y.every((q, j) => Math.abs(q - Y[j]) < 1e-6))) eq.push({ X, Y, u, v, pure: k === 1 });
  }
  /* iterated elimination of strictly dominated pure strategies */
  const aliveR = new Array(m).fill(true), aliveC = new Array(n).fill(true), elim = [];
  for (let it = 0; it < m + n; it++) {
    let done = false;
    for (let i = 0; i < m && !done; i++) if (aliveR[i]) for (let i2 = 0; i2 < m; i2++) if (i2 !== i && aliveR[i2] && range(n).every((j) => !aliveC[j] || A[i2][j] > A[i][j] + eps)) { aliveR[i] = false; elim.push({ who: 'R', k: i, by: i2 }); done = true; break; }
    for (let j = 0; j < n && !done; j++) if (aliveC[j]) for (let j2 = 0; j2 < n; j2++) if (j2 !== j && aliveC[j2] && range(m).every((i) => !aliveR[i] || B[i][j2] > B[i][j] + eps)) { aliveC[j] = false; elim.push({ who: 'C', k: j, by: j2 }); done = true; break; }
    if (!done) break;
  }
  /* zero-sum: the value and optimal mixtures by linear programming */
  const zs = A.every((r, i) => r.every((v, j) => Math.abs(v + B[i][j]) < 1e-9));
  let Z = null;
  if (zs) {
    const sh = 1 - Math.min(...A.flat()), Ap = A.map((r) => r.map((v) => v + sh));
    const r1 = lp({ c: new Array(m).fill(1), A: range(n).map((j) => range(m).map((i) => Ap[i][j])), b: new Array(n).fill(1), s: new Array(n).fill('>=') });
    const r2 = lp({ c: new Array(n).fill(1), A: Ap.map((r) => r.slice()), b: new Array(m).fill(1), s: new Array(m).fill('<='), max: true });
    if (r1.ok && r2.ok) { const s1 = sum(r1.x), s2 = sum(r2.x); Z = { val: 1 / s1 - sh, X: r1.x.map((q) => q / s1), Y: r2.x.map((q) => q / s2), val2: 1 / s2 - sh }; }
  }
  const pareto = []; for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { let dom = false; for (let a = 0; a < m && !dom; a++) for (let b = 0; b < n; b++) if ((A[a][b] >= A[i][j] && B[a][b] >= B[i][j]) && (A[a][b] > A[i][j] || B[a][b] > B[i][j])) { dom = true; break; } if (!dom) pareto.push([i, j]); }
  return { pure, eq, elim, zs, Z, pareto, m, n };
}
scene({
  id: 'games', fam: 'grp', name: 'Game theory', title: 'Two decision makers whose payoffs depend on each other: Nash equilibria',
  kind: 'game',
  blurb: 'When the outcome depends on what another decision maker does, the question becomes strategic. Von Neumann (1928) solved two-person <b>zero-sum</b> games with the minimax theorem, and von Neumann and Morgenstern (1944) founded game theory. <b>Nash</b> (1950) showed that every finite game has an <b>equilibrium</b>, possibly in mixed strategies: a pair of strategies from which neither player gains by deviating alone. The prisoner’s dilemma shows that an equilibrium can be worse for both than an outcome they cannot reach without trust.',
  params: [{ k: 'show', l: 'Picture', t: 'sel', o: [['pay', 'Payoffs of both players'], ['dom', 'Iterated elimination of dominated strategies']], def: 'pay' }],
  anim: 'step', rate: 1,
  howto: 'Each cell of the table carries two bars: blue for the row player’s payoff, orange for the column player’s. Gold rings mark pure Nash equilibria, green bases the Pareto-efficient outcomes. In the dominance picture press Play: a strategy that is worse than another whatever the opponent does is removed, one at a time, until none is left.',
  hint: 'Blue: row player · orange: column player · gold: Nash equilibrium',
  init(p) { const S = gameSolve(pb('game')); return Object.assign(S, { k: p.show === 'dom' ? 0 : S.elim.length, sel: null }); },
  update(st, p) { const k = st.k; Object.assign(st, gameSolve(pb('game'))); st.k = Math.min(k, st.elim.length); },
  step(st) { if (st.k >= st.elim.length) return false; st.k++; return st.k < st.elim.length; },
  pick() { return false; },
  hover3(st, p, id) { const P = pb('game'), m = /^g:(\d+):(\d+)/.exec(id || ''); if (!m) return ''; const i = +m[1], j = +m[2]; return `<b>${esc(P.R[i])}</b> against <b>${esc(P.C[j])}</b>: row player ${fmtN(P.A[i][j], 4)}, column player ${fmtN(P.B[i][j], 4)}${st.pure.some(([a, b]) => a === i && b === j) ? ' · Nash equilibrium' : ''}`; },
  statement: (p, st) => { if (!st) return ''; const P = pb('game'), mx = st.eq.filter((e) => !e.pure).length; return `${st.pure.length ? `pure equilibri${st.pure.length > 1 ? 'a' : 'um'}: ${st.pure.map(([i, j]) => `(${esc(P.R[i])}, ${esc(P.C[j])})`).join(', ')}` : 'no pure equilibrium'}${mx ? ` · ${mx} mixed` : ''}${st.Z ? ` · value of the game ${fmtN(st.Z.val, 4)}` : ''}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'The payoff table in 3-D', html: 'Equilibria, dominance and the value of the game' },
    html: { render(st, p) {
      const P = pb('game'), eqC = (i, j) => st.pure.some(([a, b]) => a === i && b === j);
      const head = [`<span class="note2">row ↓ · column →</span>`, ...P.C.map((c) => esc(c))];
      const rows = P.R.map((r, i) => [esc(r), ...P.C.map((c, j) => `<span class="v${eqC(i, j) ? ' ok-t' : ''}">${eqC(i, j) ? '<b>' : ''}(${fmtN(P.A[i][j], 3)}, ${fmtN(P.B[i][j], 3)})${eqC(i, j) ? ' ★</b>' : ''}</span>`)]);
      const pr = (v, L) => v.map((q, k) => (q > 1e-9 ? `${esc(L[k])} ${fmtN(q, 3)}` : null)).filter(Boolean).join(', ');
      const eqs = st.eq.map((e) => `<li>${e.pure ? 'Pure' : 'Mixed'}: row plays ${pr(e.X, P.R)}; column plays ${pr(e.Y, P.C)} → expected payoffs (${fmtN(e.u, 4)}, ${fmtN(e.v, 4)})</li>`).join('');
      const el = st.elim.length ? `<ol class="steps">${st.elim.map((x, q) => `<li class="${q < st.k ? '' : 'mute'}">${x.who === 'R' ? 'Row' : 'Column'} player drops <b>${esc((x.who === 'R' ? P.R : P.C)[x.k])}</b>: always worse than ${esc((x.who === 'R' ? P.R : P.C)[x.by])}</li>`).join('')}</ol>` : '<p class="note2">No strategy is strictly dominated.</p>';
      return `${tab(head, rows)}<p class="note2">(row payoff, column payoff); ★ pure Nash equilibrium.</p><h4 class="sec">All equilibria</h4>${eqs ? `<ol class="steps">${eqs}</ol>` : '<p class="note2">None found by support enumeration (the game may be degenerate).</p>'}<h4 class="sec">Iterated dominance</h4>${el}${st.Z ? `<h4 class="sec">Zero-sum: minimax by linear programming</h4><p>Value <b>${fmtN(st.Z.val, 4)}</b> for the row player. Row: ${pr(st.Z.X, P.R)}; column: ${pr(st.Z.Y, P.C)}.</p>` : ''}`;
    } } }),
  cam: () => { const P = pb('game'); return camBars(P.R.length, P.C.length, 1.25); },
  ax3: null,
  d3(V, st, p) {
    const P = pb('game'), m = P.R.length, n = P.C.length; if (!V.setKey(`game|${pbRev(['game'])}|${p.show}|${st.k}|${isDark()}`)) return;
    const g = V.stat, s = 1.5, x0 = (-(m - 1) * s) / 2, y0 = (-(n - 1) * s) / 2, mx = Math.max(1e-9, ...P.A.flat().map(Math.abs), ...P.B.flat().map(Math.abs)), H = 1.8;
    const goneR = new Set(st.elim.slice(0, p.show === 'dom' ? st.k : 0).filter((x) => x.who === 'R').map((x) => x.k)), goneC = new Set(st.elim.slice(0, p.show === 'dom' ? st.k : 0).filter((x) => x.who === 'C').map((x) => x.k));
    V.box(g, [0, 0, -0.03], [m * s + 0.3, n * s + 0.3, 0.04], baseHex(), { opacity: 0.55 });
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
      const x = x0 + i * s, y = y0 + j * s, gone = goneR.has(i) || goneC.has(j), op = gone ? 0.15 : 0.92, isEq = st.pure.some(([a, b]) => a === i && b === j), par = st.pareto.some(([a, b]) => a === i && b === j);
      V.box(g, [x, y, 0.005], [s * 0.86, s * 0.86, 0.02], par ? hexN(COL.ok) : baseHex(), { opacity: gone ? 0.1 : par ? 0.35 : 0.6, pick: `g:${i}:${j}` });
      [[P.A[i][j], COL.blue, -0.22], [P.B[i][j], COL.orange, 0.22]].forEach(([v, c, dx]) => { const h = (H * v) / mx, hh = Math.max(0.02, Math.abs(h)); V.box(g, [x + dx, y, h >= 0 ? hh / 2 : -hh / 2], [0.34, 0.34, hh], c, { opacity: op, pick: `g:${i}:${j}` }); if (!gone) V.label(g, fmtN(v, 3), [x + dx, y, (h >= 0 ? h : 0) + 0.22], c, { ui: true, size: 1.3 }); });
      if (isEq && !gone) V.torus(g, [x, y, 0.03], s * 0.42, 0.03, hexN(COL.gold));
    }
    P.R.forEach((r, i) => V.card(g, [short(r, 14)], [x0 + i * s, y0 - s * 0.85, 0.05], { size: 1.2, color: goneR.has(i) ? ink3() : COL.blue, border: COL.blue, center: [0.5, 1] }));
    P.C.forEach((c, j) => V.label(g, short(c, 14), [x0 + (m - 1) * s + s * 0.95, y0 + j * s, 0], goneC.has(j) ? ink3() : COL.orange, { ui: true, size: 1.6 }));
  },
  legend: () => swatches([[COL.blue, 'row player’s payoff'], [COL.orange, 'column player’s payoff'], [COL.gold, 'ring: pure Nash equilibrium'], [COL.ok, 'base: Pareto-efficient outcome']]),
  tiles(st) { const P = pb('game'), mx = st.eq.filter((e) => !e.pure).length, nE = st.pure.filter(([i, j]) => !st.pareto.some(([a, b]) => a === i && b === j)).length; return [{ l: 'Pure equilibria', v: String(st.pure.length), s: st.pure.map(([i, j]) => `${esc(short(P.R[i], 8))}/${esc(short(P.C[j], 8))}`).join(', ') || 'none' }, { l: 'Mixed equilibria', v: String(mx), s: 'by support enumeration' }, { l: 'Inefficient equilibria', v: String(nE), s: nE ? 'both could do better' : 'every pure equilibrium is Pareto-efficient' }, { l: st.zs ? 'Value of the game' : 'Dominated strategies', v: st.zs && st.Z ? fmtN(st.Z.val, 4) : String(st.elim.length), s: st.zs ? 'zero-sum: guaranteed to the row player' : 'removed by iterated dominance' }]; },
  charts(st) {
    const P = pb('game'); if (P.R.length !== 2 || P.C.length !== 2) return { c1: null };
    const A = P.A, B = P.B;
    const brR = range(101).map((t) => { const q = t / 100, a = q * A[0][0] + (1 - q) * A[0][1], b = q * A[1][0] + (1 - q) * A[1][1]; return [q, a > b + 1e-12 ? 1 : a < b - 1e-12 ? 0 : 0.5]; });
    const brC = range(101).map((t) => { const pp = t / 100, a = pp * B[0][0] + (1 - pp) * B[1][0], b = pp * B[0][1] + (1 - pp) * B[1][1]; return [a > b + 1e-12 ? 1 : a < b - 1e-12 ? 0 : 0.5, pp]; });
    return { c1: { title: `Best responses: P(row plays ${P.R[0]}) against P(column plays ${P.C[0]}); equilibria where they cross`, series: [{ name: 'row player’s best response', color: COL.blue, data: brR, w: 2.6 }, { name: 'column player’s best response', color: COL.orange, data: brC, w: 2.6, dash: '6 4' }, ...st.eq.map((e, k) => ({ name: k ? '' : 'equilibria', color: COL.gold, dots: true, r: 6, data: [[e.Y[0], e.X[0]]] }))], xlab: `P(column plays ${P.C[0]})`, ylab: `P(row plays ${P.R[0]})` } };
  },
  notes(st) {
    const P = pb('game'), ineff = st.pure.filter(([i, j]) => !st.pareto.some(([a, b]) => a === i && b === j));
    return `<p>${st.pure.length === 0 ? 'There is no equilibrium in pure strategies: each player must keep the other guessing, and the mixed equilibrium says how often to play each strategy.' : st.pure.length > 1 ? `There are ${st.pure.length} pure equilibria: the players face a coordination problem, and communication, convention or a focal point decides which one they reach (Schelling, 1960).` : `The unique pure equilibrium is (${esc(P.R[st.pure[0][0]])}, ${esc(P.C[st.pure[0][1]])}).`} ${ineff.length ? 'At least one equilibrium is Pareto-inefficient: another outcome would be better for both, but neither can reach it alone. Contracts, repetition or reputation are the usual ways out.' : ''} ${st.zs ? 'In a zero-sum game the equilibrium mixtures are also the minimax strategies, and every equilibrium gives the same value.' : ''}</p>`;
  },
  theory(st) {
    const P = pb('game'), A = P.A, B = P.B, ok = st.eq.every((e) => { const ra = range(st.m).map((i) => sum(e.Y.map((q, j) => q * A[i][j]))), cb = range(st.n).map((j) => sum(e.X.map((q, i) => q * B[i][j]))); return Math.max(...ra) <= e.u + 1e-7 && Math.max(...cb) <= e.v + 1e-7; }), odd = st.eq.length % 2 === 1, mm = st.Z ? Math.abs(st.Z.val - st.Z.val2) < 1e-6 : null;
    const e = st.eq[0];
    return {
      def: 'A mixed strategy pair (x, y) is a Nash equilibrium if x<sup>T</sup>Ay ≥ x′<sup>T</sup>Ay for every x′ and x<sup>T</sup>By ≥ x<sup>T</sup>By′ for every y′. In equilibrium each player is indifferent among the strategies they mix. Zero-sum (B = −A): max<sub>x</sub> min<sub>y</sub> x<sup>T</sup>Ay = min<sub>y</sub> max<sub>x</sub> x<sup>T</sup>Ay (von Neumann, 1928), computed here by two linear programs.',
      axTitle: 'Checks',
      ax: [['No profitable deviation', 'every equilibrium found passes the best-response test', ok ? 'yes' : 'no', ok], ['Odd number of equilibria', 'a nondegenerate game has an odd number (Wilson, 1971)', String(st.eq.length), odd ? true : 'text'], ['Minimax theorem', 'max-min value = min-max value', st.Z ? `${fmtN(st.Z.val, 6)} and ${fmtN(st.Z.val2, 6)}` : 'not a zero-sum game', st.Z ? mm : 'text']],
      der: e ? [{ h: 'First equilibrium found', li: [`Row: ${e.X.map((q, i) => `${esc(P.R[i])} ${fmtN(q, 4)}`).join(', ')}; column: ${e.Y.map((q, j) => `${esc(P.C[j])} ${fmtN(q, 4)}`).join(', ')}.`, `Row player’s payoff from each pure strategy against y: ${range(st.m).map((i) => fmtN(sum(e.Y.map((q, j) => q * A[i][j])), 4)).join(', ')}; the mixed ones are equal (${fmtN(e.u, 4)}).`] }] : [],
      ex: [['Pricing, bidding, negotiation and arms races', 'Assuming the other side is a passive state of nature'], ['Mixed strategies in inspection, auditing and penalties', 'Reading a mixed equilibrium as a forecast of a single play']],
    };
  },
  csv(st) { const P = pb('game'); return ['row,column,row_payoff,column_payoff,nash,pareto', ...P.R.flatMap((r, i) => P.C.map((c, j) => `"${r}","${c}",${P.A[i][j]},${P.B[i][j]},${st.pure.some(([a, b]) => a === i && b === j) ? 1 : 0},${st.pareto.some(([a, b]) => a === i && b === j) ? 1 : 0}`))].join('\n'); },
});

addCases(
  { id: 'vote-capital', sid: 'voting', pb: { vote: 'tennessee' }, p: { rule: 'irv' }, play: true, title: 'Choosing a capital', note: 'Watch instant runoff eliminate the weakest city round by round. Then switch to plurality and to a Condorcet rule: three different capitals.' },
  { id: 'vote-five', sid: 'voting', pb: { vote: 'five' }, p: { rule: 'plurality' }, xp: true, title: 'Five rules, five winners', note: 'Fifty-five ballots and five candidates. Step through the rules in the setup: the table in Fig. 1 lists every winner.' },
  { id: 'vote-cycle', sid: 'voting', pb: { vote: 'cycle' }, p: { rule: 'condorcet' }, title: 'Condorcet’s paradox', note: 'A beats B, B beats C and C beats A, each by two votes to one: the majority graph is a cycle and there is no Condorcet winner.' },
  { id: 'grp-family', sid: 'group', pb: { m: 'car', grp: 'family' }, p: { how: 'geo', al: 0.25, thr: 0.95 }, play: true, title: 'A family choosing a car', note: 'At the start nobody puts the Sedan first (two pick the SUV, one the electric compact, one the estate), yet the Sedan is the group’s choice: a compromise. Watch the weights converge round by round and Kendall’s W rise from 0.20.' },
  { id: 'grp-board', sid: 'group', pb: { m: 'supplier', grp: 'board' }, p: { how: 'arith', al: 0.2, thr: 0.95 }, xp: true, title: 'A sourcing committee', note: 'Three departments put Everfield first and Castell second; procurement, which counts double, puts Castell first. With the arithmetic mean every way of combining gives Castell. Switch to the geometric mean: combining the weights now gives Everfield.' },
  { id: 'game-pd', sid: 'games', pb: { game: 'pd' }, p: { show: 'pay' }, title: 'The prisoner’s dilemma', note: 'Defecting is best whatever the other does, so (Defect, Defect) is the only equilibrium, yet (Cooperate, Cooperate) is better for both.' },
  { id: 'game-dom', sid: 'games', pb: { game: 'pd' }, p: { show: 'dom' }, play: true, title: 'Dominance in the prisoner’s dilemma', note: 'Defect pays more than Cooperate whatever the other player does, so iterated dominance removes Cooperate for both players and leaves only (Defect, Defect).' },
  { id: 'game-ads', sid: 'games', pb: { game: 'ads' }, p: { show: 'pay' }, xp: true, title: 'An advertising war', note: 'A zero-sum game with no pure equilibrium. Linear programming finds the minimax mixtures: firm A advertises on TV 4/9 of the time and online 5/9, and wins a third of a point on average. Change a payoff and watch the value move.' },
  { id: 'game-bos', sid: 'games', pb: { game: 'bos' }, p: { show: 'pay' }, title: 'Battle of the sexes', note: 'Two pure equilibria and a mixed one: in Fig. 4 the best-response lines cross three times.' },
);
