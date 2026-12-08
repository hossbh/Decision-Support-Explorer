/* =====================================================================
   The methods library: weighting, AHP, value and utility models,
   scoring, distance and outranking methods, rank statistics.
   A problem P = { alts: [names], crit: [{ n, dir: 1 | -1, w, … }], X: [[m × n]] }.
   Every ranking method returns { s: scores, r: ranks (1 = best), hi: higher is better, … }.
   ===================================================================== */
const MC = {};
MC.wn = (w) => { const v = w.map((x) => (isNum(x) && x > 0 ? x : 0)), t = sum(v); return t > 0 ? v.map((x) => x / t) : w.map(() => 1 / w.length); };
MC.W = (P) => MC.wn(P.crit.map((c) => c.w));
MC.col = (X, j) => X.map((r) => r[j]);
MC.dims = (P) => [P.alts.length, P.crit.length];
/* ranks: 1 = best; ties share the better rank (1, 2, 2, 4) */
MC.rank = (s, hi = true) => s.map((v) => 1 + s.filter((u) => (hi ? u > v + 1e-12 : u < v - 1e-12)).length);
MC.order = (s, hi = true) => range(s.length).sort((a, b) => (hi ? s[b] - s[a] : s[a] - s[b]) || a - b);
MC.res = (s, hi = true, extra = {}) => Object.assign({ s, r: MC.rank(s, hi), hi }, extra);

/* ---------- normalisation (direction-aware unless noted) ---------- */
MC.norm = (P, kind = 'max') => {
  const [m, n] = MC.dims(P), R = range(m).map(() => new Array(n).fill(0));
  for (let j = 0; j < n; j++) {
    const c = MC.col(P.X, j), d = P.crit[j].dir, mx = Math.max(...c), mn = Math.min(...c);
    for (let i = 0; i < m; i++) {
      const x = c[i];
      if (kind === 'max') R[i][j] = d > 0 ? (mx ? x / mx : 0) : (x ? mn / x : 1);
      else if (kind === 'minmax') R[i][j] = mx === mn ? 1 : d > 0 ? (x - mn) / (mx - mn) : (mx - x) / (mx - mn);
      else if (kind === 'vec') { const q = Math.sqrt(sum(c.map((v) => v * v))); R[i][j] = q ? x / q : 0; }
      else if (kind === 'sum') { if (d > 0) { const t = sum(c); R[i][j] = t ? x / t : 0; } else { const t = sum(c.map((v) => (v ? 1 / v : 0))); R[i][j] = t && x ? 1 / x / t : 0; } }
    }
  }
  return R;
};
MC.NORMS = [['max', 'Linear: x / max (cost: min / x)'], ['minmax', 'Min–max: (x − min) / (max − min)'], ['vec', 'Vector: x / ‖x‖'], ['sum', 'Sum: x / Σx (cost: 1/x)']];

/* ---------- scoring ---------- */
MC.wsm = (P, nk = 'max') => { const R = MC.norm(P, nk), w = MC.W(P); return MC.res(R.map((r) => sum(r.map((v, j) => v * w[j]))), true, { R, w, C: R.map((r) => r.map((v, j) => v * w[j])) }); };
MC.wpm = (P) => { const R = MC.norm(P, 'max'), w = MC.W(P); return MC.res(R.map((r) => r.reduce((a, v, j) => a * Math.pow(Math.max(v, 1e-12), w[j]), 1)), true, { R, w }); };
MC.waspas = (P, lam = 0.5) => { const a = MC.wsm(P, 'max'), b = MC.wpm(P); return MC.res(a.s.map((v, i) => lam * v + (1 - lam) * b.s[i]), true, { wsm: a.s, wpm: b.s }); };
MC.topsis = (P, nk = 'vec') => {
  const R = MC.norm(P, nk), w = MC.W(P), [m, n] = MC.dims(P), V = R.map((r) => r.map((v, j) => v * w[j]));
  const dirn = nk === 'vec' ? P.crit.map((c) => c.dir) : P.crit.map(() => 1);
  const pis = range(n).map((j) => (dirn[j] > 0 ? Math.max(...MC.col(V, j)) : Math.min(...MC.col(V, j)))), nis = range(n).map((j) => (dirn[j] > 0 ? Math.min(...MC.col(V, j)) : Math.max(...MC.col(V, j))));
  const dp = V.map((r) => Math.sqrt(sum(r.map((v, j) => (v - pis[j]) ** 2)))), dn = V.map((r) => Math.sqrt(sum(r.map((v, j) => (v - nis[j]) ** 2))));
  const s = range(m).map((i) => (dp[i] + dn[i] ? dn[i] / (dp[i] + dn[i]) : 0));
  return MC.res(s, true, { R, V, w, pis, nis, dp, dn });
};
MC.vikor = (P, v = 0.5) => {
  const [m, n] = MC.dims(P), w = MC.W(P);
  const fb = range(n).map((j) => (P.crit[j].dir > 0 ? Math.max : Math.min)(...MC.col(P.X, j))), fw = range(n).map((j) => (P.crit[j].dir > 0 ? Math.min : Math.max)(...MC.col(P.X, j)));
  const L = P.X.map((r) => r.map((x, j) => (fb[j] === fw[j] ? 0 : (w[j] * (fb[j] - x)) / (fb[j] - fw[j]))));
  const S = L.map((r) => sum(r)), R = L.map((r) => Math.max(...r));
  const Ss = Math.min(...S), Sm = Math.max(...S), Rs = Math.min(...R), Rm = Math.max(...R);
  const Q = range(m).map((i) => v * (Sm > Ss ? (S[i] - Ss) / (Sm - Ss) : 0) + (1 - v) * (Rm > Rs ? (R[i] - Rs) / (Rm - Rs) : 0));
  const o = MC.order(Q, false), DQ = m > 1 ? 1 / (m - 1) : 0, a1 = o[0], a2 = o[1];
  const C1 = m < 2 || Q[a2] - Q[a1] >= DQ - 1e-12, C2 = MC.rank(S, false)[a1] === 1 || MC.rank(R, false)[a1] === 1;
  let comp = [a1];
  if (!C1) comp = o.filter((i) => Q[i] - Q[a1] < DQ - 1e-12); else if (!C2) comp = [a1, a2];
  return MC.res(Q, false, { S, R, Q, L, fb, fw, DQ, C1, C2, comp, w });
};
MC.moora = (P) => { const R = MC.norm(P, 'vec'), w = MC.W(P); return MC.res(R.map((r) => sum(r.map((x, j) => P.crit[j].dir * w[j] * x))), true, { R, w }); };
MC.copras = (P) => {
  const [m] = MC.dims(P), w = MC.W(P), D = P.X.map((r) => r.map((x, j) => { const t = sum(MC.col(P.X, j)); return t ? (w[j] * x) / t : 0; }));
  const Sp = D.map((r) => sum(r.filter((_, j) => P.crit[j].dir > 0))), Sm = D.map((r) => sum(r.filter((_, j) => P.crit[j].dir < 0)));
  const hasCost = P.crit.some((c) => c.dir < 0), mn = Math.min(...Sm), tot = sum(Sm), den = sum(Sm.map((x) => (x ? mn / x : 0)));
  const Q = range(m).map((i) => Sp[i] + (hasCost && Sm[i] > 0 && den ? (mn * tot) / (Sm[i] * den) : 0)), qm = Math.max(...Q);
  return MC.res(Q, true, { D, Sp, Sm, U: Q.map((q) => (qm ? (100 * q) / qm : 0)), w });
};
MC.edas = (P) => {
  const [m, n] = MC.dims(P), w = MC.W(P), AV = range(n).map((j) => mean(MC.col(P.X, j)));
  const PDA = P.X.map((r) => r.map((x, j) => (AV[j] ? Math.max(0, (P.crit[j].dir * (x - AV[j])) / Math.abs(AV[j])) : 0))), NDA = P.X.map((r) => r.map((x, j) => (AV[j] ? Math.max(0, (P.crit[j].dir * (AV[j] - x)) / Math.abs(AV[j])) : 0)));
  const SP = PDA.map((r) => sum(r.map((v, j) => v * w[j]))), SN = NDA.map((r) => sum(r.map((v, j) => v * w[j]))), mp = Math.max(...SP), mn = Math.max(...SN);
  const AS = range(m).map((i) => ((mp ? SP[i] / mp : 0) + (1 - (mn ? SN[i] / mn : 0))) / 2);
  return MC.res(AS, true, { AV, PDA, NDA, SP, SN, w });
};
MC.mabac = (P) => {
  const [m, n] = MC.dims(P), w = MC.W(P), T = MC.norm(P, 'minmax'), V = T.map((r) => r.map((t, j) => w[j] * (t + 1)));
  const G = range(n).map((j) => Math.pow(MC.col(V, j).reduce((a, v) => a * v, 1), 1 / m)), Q = V.map((r) => r.map((v, j) => v - G[j]));
  return MC.res(Q.map((r) => sum(r)), true, { T, V, G, Q, w });
};
MC.codas = (P, tau = 0.02) => {
  const [m] = MC.dims(P), w = MC.W(P), N = MC.norm(P, 'max'), Rw = N.map((r) => r.map((x, j) => x * w[j])), ns = range(P.crit.length).map((j) => Math.min(...MC.col(Rw, j)));
  const E = Rw.map((r) => Math.sqrt(sum(r.map((x, j) => (x - ns[j]) ** 2)))), T = Rw.map((r) => sum(r.map((x, j) => Math.abs(x - ns[j]))));
  const H = range(m).map((i) => sum(range(m).map((k) => E[i] - E[k] + (Math.abs(E[i] - E[k]) >= tau ? 1 : 0) * (T[i] - T[k]))));
  return MC.res(H, true, { E, T, ns, w });
};
MC.gra = (P, zeta = 0.5) => {
  const T = MC.norm(P, 'minmax'), w = MC.W(P), D = T.map((r) => r.map((x) => Math.abs(1 - x))), all = D.flat(), dmin = Math.min(...all), dmax = Math.max(...all);
  const Xi = D.map((r) => r.map((d) => (dmax ? (dmin + zeta * dmax) / (d + zeta * dmax) : 1)));
  return MC.res(Xi.map((r) => sum(r.map((x, j) => x * w[j]))), true, { T, D, Xi, w });
};
MC.aras = (P) => {
  const [m, n] = MC.dims(P), w = MC.W(P), x0 = range(n).map((j) => (P.crit[j].dir > 0 ? Math.max : Math.min)(...MC.col(P.X, j)));
  const Y = [x0, ...P.X].map((r) => r.map((x, j) => (P.crit[j].dir > 0 ? x : x ? 1 / x : 0))), cs = range(n).map((j) => sum(MC.col(Y, j)));
  const S = Y.map((r) => sum(r.map((x, j) => (cs[j] ? (x / cs[j]) * w[j] : 0))));
  return MC.res(range(m).map((i) => (S[0] ? S[i + 1] / S[0] : 0)), true, { S0: S[0], w });
};

/* ---------- value and utility ---------- */
/* a single-attribute value: z in [0, 1] along the criterion's direction, shaped by vf = { sh: 'lin' | 'exp' | 'conc' …, rho } */
MC.range = (P, j) => { const c = MC.col(P.X, j), k = P.crit[j]; let lo = isNum(k.lo) ? k.lo : Math.min(...c), hi = isNum(k.hi) ? k.hi : Math.max(...c); if (hi === lo) hi = lo + 1; return [lo, hi]; };
MC.zOf = (P, j, x) => { const [lo, hi] = MC.range(P, j), z = (x - lo) / (hi - lo); return clamp(P.crit[j].dir > 0 ? z : 1 - z, 0, 1); };
MC.vshape = (z, rho = 0) => (Math.abs(rho) < 1e-6 ? z : (1 - Math.exp(-rho * z)) / (1 - Math.exp(-rho)));
MC.vOf = (P, j, x) => { const k = P.crit[j]; return MC.vshape(MC.zOf(P, j, x), k.rho || 0); };
MC.mavt = (P) => { const w = MC.W(P), V = P.X.map((r) => r.map((x, j) => MC.vOf(P, j, x))), C = V.map((r) => r.map((v, j) => v * w[j])); return MC.res(C.map((r) => sum(r)), true, { V, C, w }); };
/* the master scaling constant of the multiplicative model: 1 + k = Π (1 + k kᵢ) */
MC.masterK = (ks) => {
  const S = sum(ks); if (Math.abs(S - 1) < 1e-9) return 0;
  const f = (k) => ks.reduce((a, q) => a * (1 + k * q), 1) - 1 - k;
  let a, b; if (S < 1) { a = 1e-9; b = 1; while (f(b) < 0 && b < 1e9) b *= 2; } else { a = -1 + 1e-12; b = -1e-9; }
  for (let i = 0; i < 200; i++) { const c = (a + b) / 2; if (Math.sign(f(c)) === Math.sign(f(a))) a = c; else b = c; }
  return (a + b) / 2;
};
MC.maut = (P, ksum = 1) => {
  const w = MC.W(P), ks = w.map((x) => x * ksum), k = MC.masterK(ks), U = P.X.map((r) => r.map((x, j) => MC.vOf(P, j, x)));
  const s = U.map((u) => (Math.abs(k) < 1e-12 ? sum(u.map((v, j) => ks[j] * v)) : (u.reduce((a, v, j) => a * (1 + k * ks[j] * v), 1) - 1) / k));
  return MC.res(s, true, { U, ks, k, w });
};

/* ---------- outranking ---------- */
MC.PFN = [['usual', 'Usual (any difference)'], ['u', 'U-shape (q)'], ['v', 'V-shape (p)'], ['level', 'Level (q, p)'], ['lin', 'Linear (q, p)'], ['gauss', 'Gaussian (s)']];
MC.pref = (d, c) => {
  const q = +c.q || 0, p = Math.max(+c.p || 0, q + 1e-12), s2 = Math.max(1e-12, +c.s || 1);
  switch (c.pf || 'usual') {
    case 'u': return d > q ? 1 : 0;
    case 'v': return d <= 0 ? 0 : d >= p ? 1 : d / p;
    case 'level': return d <= q ? 0 : d <= p ? 0.5 : 1;
    case 'lin': return d <= q ? 0 : d >= p ? 1 : (d - q) / (p - q);
    case 'gauss': return d <= 0 ? 0 : 1 - Math.exp(-(d * d) / (2 * s2 * s2));
    default: return d > 0 ? 1 : 0;
  }
};
MC.promethee = (P) => {
  const [m, n] = MC.dims(P), w = MC.W(P), Pj = range(n).map((j) => range(m).map((a) => range(m).map((b) => (a === b ? 0 : MC.pref((P.X[a][j] - P.X[b][j]) * P.crit[j].dir, P.crit[j])))));
  const pi = range(m).map((a) => range(m).map((b) => sum(range(n).map((j) => w[j] * Pj[j][a][b]))));
  const k = Math.max(1, m - 1), fp = pi.map((r) => sum(r) / k), fm = range(m).map((a) => sum(range(m).map((b) => pi[b][a])) / k), phi = fp.map((v, i) => v - fm[i]);
  const U = range(m).map((a) => range(n).map((j) => sum(range(m).map((b) => Pj[j][a][b] - Pj[j][b][a])) / k));
  /* PROMETHEE I: P (preferred), I (indifferent), R (incomparable) */
  const rel = range(m).map((a) => range(m).map((b) => {
    if (a === b) return 'I'; const e = 1e-12, gp = fp[a] - fp[b], gm = fm[b] - fm[a];
    if (Math.abs(gp) < e && Math.abs(gm) < e) return 'I';
    if (gp >= -e && gm >= -e) return 'P'; if (gp <= e && gm <= e) return 'p'; return 'R';
  }));
  return MC.res(phi, true, { Pj, pi, fp, fm, phi, U, rel, w });
};
/* GAIA: principal components of the unicriterion net flows */
MC.gaia = (U, w) => {
  const m = U.length, n = U[0].length, mu = range(n).map((j) => mean(U.map((r) => r[j]))), Z = U.map((r) => r.map((v, j) => v - mu[j]));
  const C = range(n).map((a) => range(n).map((b) => sum(Z.map((r) => r[a] * r[b])) / Math.max(1, m)));
  const E = eigSym(C), idx = range(n).sort((a, b) => E.vals[b] - E.vals[a]), vec = (k) => E.vecs[idx[k]];
  const axes = [0, 1, 2].map((k) => (k < n ? vec(k) : new Array(n).fill(0))), tot = sum(E.vals.map((v) => Math.max(0, v))) || 1;
  const proj = (x) => axes.map((a) => dot(a, x));
  return { A: Z.map(proj), K: range(n).map((j) => axes.map((a) => a[j])), Wd: axes.map((a) => dot(a, w)), delta: idx.slice(0, 3).map((k) => Math.max(0, E.vals[k]) / tot) };
};
MC.electre1 = (P, cT = 0.65, dT = 0.35) => {
  const [m, n] = MC.dims(P), w = MC.W(P), rg = range(n).map((j) => { const c = MC.col(P.X, j); return Math.max(...c) - Math.min(...c) || 1; });
  const C = range(m).map((a) => range(m).map((b) => (a === b ? 1 : sum(range(n).map((j) => ((P.X[a][j] - P.X[b][j]) * P.crit[j].dir >= 0 ? w[j] : 0))))));
  const D = range(m).map((a) => range(m).map((b) => (a === b ? 0 : Math.max(0, ...range(n).map((j) => ((P.X[b][j] - P.X[a][j]) * P.crit[j].dir) / rg[j])))));
  const S = range(m).map((a) => range(m).map((b) => a !== b && C[a][b] >= cT - 1e-12 && D[a][b] <= dT + 1e-12));
  const kern = MC.kernel(S), outd = range(m).map((a) => S[a].filter(Boolean).length), ind = range(m).map((b) => range(m).filter((a) => S[a][b]).length);
  return MC.res(range(m).map((a) => outd[a] - ind[a]), true, { C, D, S, kern, outd, ind, w });
};
/* the kernel of an outranking graph: independent, and every outsider is outranked by a member (unique when the graph has no cycles) */
MC.kernel = (S) => {
  const m = S.length, inK = new Array(m).fill(null); let ch = true, guard = 0;
  while (ch && guard++ < 4 * m) {
    ch = false;
    for (let b = 0; b < m; b++) {
      if (inK[b] !== null) continue; const preds = range(m).filter((a) => a !== b && S[a][b]);
      if (preds.every((a) => inK[a] === false)) { inK[b] = true; ch = true; } else if (preds.some((a) => inK[a] === true)) { inK[b] = false; ch = true; }
    }
  }
  return { set: range(m).filter((i) => inK[i] === true), open: range(m).filter((i) => inK[i] === null) };
};
MC.cred = (P, w, ga, gb) => {
  const n = P.crit.length; let Cc = 0; const dj = [];
  for (let j = 0; j < n; j++) {
    const k = P.crit[j], d = (gb[j] - ga[j]) * k.dir, q = +k.q || 0, p = Math.max(+k.p || 0, q), v = isNum(+k.v) && +k.v > 0 ? Math.max(+k.v, p) : Infinity;
    Cc += w[j] * (d <= q ? 1 : d >= p ? 0 : (p - d) / (p - q || 1));
    dj.push(d <= p ? 0 : d >= v ? 1 : (d - p) / (v - p || 1));
  }
  let s = Cc; for (const d of dj) if (d > Cc) s *= (1 - d) / (1 - Cc || 1e-12);
  return { C: Cc, d: dj, s: clamp(s, 0, 1) };
};
MC.electre3 = (P, alpha = -0.15, beta = 0.3) => {
  const [m] = MC.dims(P), w = MC.W(P), Cr = range(m).map((a) => range(m).map((b) => (a === b ? null : MC.cred(P, w, P.X[a], P.X[b]))));
  const sig = Cr.map((r) => r.map((c) => (c ? c.s : 1))), sl = (l) => alpha * l + beta;
  const distill = (set0, desc) => {
    let rest = set0.slice(); const out = [];
    while (rest.length) {
      let D = rest.slice(), lam = Math.max(0, ...D.flatMap((a) => D.filter((b) => b !== a).map((b) => sig[a][b])));
      while (D.length > 1) {
        const cut = lam - sl(lam), vals = D.flatMap((a) => D.filter((b) => b !== a).map((b) => sig[a][b])).filter((x) => x < cut);
        const l1 = vals.length ? Math.max(...vals) : 0;
        const SR = (a, b) => sig[a][b] > l1 && sig[a][b] - sig[b][a] > sl(sig[a][b]);
        const qf = D.map((a) => D.filter((b) => b !== a && SR(a, b)).length - D.filter((b) => b !== a && SR(b, a)).length);
        const best = desc ? Math.max(...qf) : Math.min(...qf), D2 = D.filter((_, i) => qf[i] === best);
        if (D2.length === D.length && l1 <= 0) break;
        D = D2; lam = l1; if (l1 <= 0 && D.length > 1) break;
      }
      out.push(D); rest = rest.filter((a) => !D.includes(a));
    }
    return desc ? out : out.reverse();
  };
  const all = range(m), dd = distill(all, true), da = distill(all, false), pos = (L) => { const r = new Array(m); L.forEach((cl, i) => cl.forEach((a) => (r[a] = i + 1))); return r; };
  const r1 = pos(dd), r2 = pos(da), final = range(m).map((a) => (r1[a] + r2[a]) / 2);
  const rel = range(m).map((a) => range(m).map((b) => (a === b ? 'I' : (r1[a] <= r1[b] && r2[a] <= r2[b]) ? (r1[a] === r1[b] && r2[a] === r2[b] ? 'I' : 'P') : (r1[a] >= r1[b] && r2[a] >= r2[b]) ? 'p' : 'R')));
  return MC.res(final, false, { Cr, sig, dd, da, r1, r2, rel, w });
};
/* ELECTRE TRI-B: profiles B[h][j] (h = 0 … k−2) between k ordered categories */
MC.etri = (P, B, lam = 0.75) => {
  const [m] = MC.dims(P), w = MC.W(P), K = B.length + 1;
  const sab = range(m).map((a) => B.map((b) => MC.cred(P, w, P.X[a], b).s)), sba = range(m).map((a) => B.map((b) => MC.cred(P, w, b, P.X[a]).s));
  const S = (a, h) => sab[a][h] >= lam, Sb = (a, h) => sba[a][h] >= lam;
  const pess = range(m).map((a) => { for (let h = K - 2; h >= 0; h--) if (S(a, h)) return h + 1; return 0; });
  const opt = range(m).map((a) => { for (let h = 0; h < K - 1; h++) if (Sb(a, h) && !S(a, h)) return h; return K - 1; });
  return { pess, opt, sab, sba, K, w, s: pess.map((c, i) => c + opt[i]), r: MC.rank(pess.map((c, i) => c + opt[i])), hi: true };
};

/* ---------- weights ---------- */
MC.rankW = (rk, how = 'roc', z = 2) => {
  const n = rk.length, f = { roc: (r) => sum(range(n - r + 1).map((i) => 1 / (r + i))) / n, rs: (r) => (2 * (n + 1 - r)) / (n * (n + 1)), rr: (r) => 1 / r, re: (r) => Math.pow(n + 1 - r, z), eq: () => 1 }[how];
  return MC.wn(rk.map((r) => f(clamp(Math.round(r) || 1, 1, n))));
};
MC.entropyW = (P) => {
  const [m, n] = MC.dims(P), R = MC.norm(P, 'sum'), k = m > 1 ? 1 / Math.log(m) : 1;
  const E = range(n).map((j) => { const c = MC.col(R, j), t = sum(c); return -k * sum(c.map((v) => { const p = t ? v / t : 0; return p > 0 ? p * Math.log(p) : 0; })); });
  return { w: MC.wn(E.map((e) => Math.max(0, 1 - e))), E, d: E.map((e) => 1 - e) };
};
MC.corr = (a, b) => { const ma = mean(a), mb = mean(b); let s = 0, sa = 0, sb = 0; for (let i = 0; i < a.length; i++) { s += (a[i] - ma) * (b[i] - mb); sa += (a[i] - ma) ** 2; sb += (b[i] - mb) ** 2; } return sa && sb ? s / Math.sqrt(sa * sb) : 0; };
MC.criticW = (P) => {
  const n = P.crit.length, R = MC.norm(P, 'minmax'), cols = range(n).map((j) => MC.col(R, j)), sg = cols.map((c) => sd(c)), rho = range(n).map((a) => range(n).map((b) => MC.corr(cols[a], cols[b])));
  const Cj = range(n).map((j) => sg[j] * sum(range(n).map((k) => 1 - rho[j][k])));
  return { w: MC.wn(Cj), sg, rho, Cj };
};
MC.sdW = (P) => { const R = MC.norm(P, 'minmax'), sg = range(P.crit.length).map((j) => sd(MC.col(R, j))); return { w: MC.wn(sg), sg }; };
/* Best–Worst Method, linear model (Rezaei 2016): min ξ with |w_B − a_Bj w_j| ≤ ξ and |w_j − a_jW w_W| ≤ ξ */
MC.bwm = (best, worst, bo, ow) => {
  const n = bo.length, A = [], b = [], s = [];
  const row = (coef, xi) => { const r = new Array(n + 1).fill(0); for (const [j, v] of coef) r[j] += v; r[n] = xi; return r; };
  for (let j = 0; j < n; j++) {
    if (j !== best) { A.push(row([[best, 1], [j, -bo[j]]], -1)); b.push(0); s.push('<='); A.push(row([[best, -1], [j, bo[j]]], -1)); b.push(0); s.push('<='); }
    if (j !== worst) { A.push(row([[j, 1], [worst, -ow[j]]], -1)); b.push(0); s.push('<='); A.push(row([[j, -1], [worst, ow[j]]], -1)); b.push(0); s.push('<='); }
  }
  A.push(row(range(n).map((j) => [j, 1]), 0)); b.push(1); s.push('=');
  const c = new Array(n + 1).fill(0); c[n] = 1;
  const R = lp({ c, A, b, s });
  if (!R.ok) return { ok: false, w: new Array(n).fill(1 / n), xi: NaN };
  const aBW = bo[worst], cr = aBW > 1 ? Math.max(...range(n).map((j) => Math.abs(bo[j] * ow[j] - aBW))) / (aBW * aBW - aBW) : 0;
  return { ok: true, w: R.x.slice(0, n), xi: R.x[n], crI: cr };
};

/* ---------- AHP ---------- */
MC.RI = [0, 0, 0, 0.58, 0.9, 1.12, 1.24, 1.32, 1.41, 1.45, 1.49, 1.51, 1.48, 1.56, 1.57, 1.59];
MC.SAATY = [1 / 9, 1 / 8, 1 / 7, 1 / 6, 1 / 5, 1 / 4, 1 / 3, 1 / 2, 1, 2, 3, 4, 5, 6, 7, 8, 9];
MC.sfmt = (v) => (v >= 1 - 1e-9 ? String(Math.round(v)) : '1/' + Math.round(1 / v));
MC.snap = (v) => { if (!(v > 0)) return 1; let b = 1, e = Infinity; for (const s of MC.SAATY) { const d = Math.abs(Math.log(s / v)); if (d < e) { e = d; b = s; } } return b; };
MC.eig = (M) => {
  const n = M.length; let w = new Array(n).fill(1 / n), lam = n;
  for (let it = 0; it < 500; it++) { const y = mvec(M, w), t = sum(y); const w2 = y.map((v) => v / t); lam = t; if (Math.max(...w2.map((v, i) => Math.abs(v - w[i]))) < 1e-13) { w = w2; break; } w = w2; }
  lam = mean(mvec(M, w).map((v, i) => v / w[i]));
  const CI = n > 2 ? (lam - n) / (n - 1) : 0, RI = MC.RI[Math.min(n, 15)] || 1.59;
  return { w, lam, CI, CR: n > 2 ? CI / RI : 0, RI };
};
MC.gm = (M) => MC.wn(M.map((r) => Math.pow(r.reduce((a, v) => a * v, 1), 1 / r.length)));
MC.pairFromW = (w, snap = true) => w.map((a) => w.map((b) => (snap ? MC.snap(a / b) : a / b)));
/* judgments of the alternatives under one criterion, from the data: ratio of values (inverted for costs), mapped to 1…9 */
MC.pairFromCol = (P, j) => {
  const c = MC.col(P.X, j), d = P.crit[j].dir, mn = Math.min(...c), mx = Math.max(...c), sp = mx - mn || 1;
  const sc = c.map((x) => 1 + (8 * (d > 0 ? x - mn : mx - x)) / sp);
  return sc.map((a) => sc.map((b) => MC.snap(a / b)));
};
MC.ahp = (C, A, mode = 'dist') => {
  const ec = MC.eig(C), ea = A.map(MC.eig), m = A[0] ? A[0].length : 0, n = C.length;
  const L = ea.map((e) => (mode === 'ideal' ? e.w.map((v) => v / Math.max(...e.w)) : e.w));
  const s0 = range(m).map((i) => sum(range(n).map((j) => ec.w[j] * L[j][i]))), s = mode === 'ideal' ? MC.wn(s0) : s0;
  return MC.res(s, true, { ec, ea, L, w: ec.w });
};
/* the judgment that most disagrees with the derived weights: max of a_ij · w_j / w_i (or its inverse) */
MC.worstPair = (M, w) => { let best = null; for (let i = 0; i < M.length; i++) for (let j = i + 1; j < M.length; j++) { const e = Math.abs(Math.log((M[i][j] * w[j]) / w[i])); if (!best || e > best.e) best = { i, j, e, sug: MC.snap(w[i] / w[j]) }; } return best; };
/* Buckley's fuzzy AHP: triangular judgments (a − δ, a, a + δ) on the 1…9 scale, reciprocals for a < 1 */
MC.tfn = (a, dl) => { if (Math.abs(a - 1) < 1e-9) return [1 / (1 + dl), 1, 1 + dl]; if (a > 1) return [Math.max(1, a - dl), a, Math.min(9, a + dl)]; const t = MC.tfn(1 / a, dl); return [1 / t[2], 1 / t[1], 1 / t[0]]; };
MC.tinv = (t) => [1 / t[2], 1 / t[1], 1 / t[0]];
MC.fahp = (M, dl = 1) => {
  /* the upper half is fuzzified and the lower half holds the fuzzy reciprocals, so the fuzzy matrix stays reciprocal */
  const n = M.length, F = M.map((r, i) => r.map(() => [1, 1, 1]));
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { F[i][j] = MC.tfn(M[i][j], dl); F[j][i] = MC.tinv(F[i][j]); }
  const r = F.map((row) => [0, 1, 2].map((k) => Math.pow(row.reduce((p, t) => p * t[k], 1), 1 / n))), S = [0, 1, 2].map((k) => sum(r.map((x) => x[k])));
  const W = r.map((x) => [x[0] / S[2], x[1] / S[1], x[2] / S[0]]), crisp = MC.wn(W.map((t) => (t[0] + t[1] + t[2]) / 3));
  return { F, r, W, w: crisp };
};

/* ---------- rank statistics ---------- */
MC.kendall = (a, b) => { const n = a.length; let c = 0, d = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const x = Math.sign(a[i] - a[j]) * Math.sign(b[i] - b[j]); if (x > 0) c++; else if (x < 0) d++; } return c + d ? (c - d) / (n * (n - 1) / 2) : 1; };
MC.spearman = (a, b) => MC.corr(a, b);
/* Pareto dominance: a dominates b if it is at least as good on every criterion and better on one */
MC.dominates = (P, a, b) => { let strict = false; for (let j = 0; j < P.crit.length; j++) { const d = (P.X[a][j] - P.X[b][j]) * P.crit[j].dir; if (d < -1e-12) return false; if (d > 1e-12) strict = true; } return strict; };
/* the ranking methods offered side by side */
MC.METHODS = [
  ['wsm', 'Weighted sum (SAW)', (P) => MC.wsm(P, 'max')], ['wpm', 'Weighted product (WPM)', MC.wpm], ['waspas', 'WASPAS', (P) => MC.waspas(P)],
  ['mavt', 'MAVT (value functions)', MC.mavt], ['ahp', 'AHP (judgments from data)', (P) => MC.ahpOf(P)], ['topsis', 'TOPSIS', (P) => MC.topsis(P)],
  ['vikor', 'VIKOR (v = 0.5)', (P) => MC.vikor(P)], ['promethee', 'PROMETHEE II', MC.promethee], ['electre3', 'ELECTRE III', (P) => MC.electre3(P)],
  ['moora', 'MOORA', MC.moora], ['copras', 'COPRAS', MC.copras], ['edas', 'EDAS', MC.edas], ['mabac', 'MABAC', MC.mabac], ['codas', 'CODAS', (P) => MC.codas(P)],
  ['gra', 'Grey relational analysis', (P) => MC.gra(P)], ['aras', 'ARAS', MC.aras],
];
MC.ahpOf = (P) => { const n = P.crit.length, C = P.ahp && P.ahp.C && P.ahp.C.length === n ? P.ahp.C : MC.pairFromW(MC.W(P)), A = range(n).map((j) => (P.ahp && P.ahp.A && P.ahp.A[j] && P.ahp.A[j].length === P.alts.length ? P.ahp.A[j] : MC.pairFromCol(P, j))); return MC.ahp(C, A, P.ahp && P.ahp.mode || 'dist'); };
