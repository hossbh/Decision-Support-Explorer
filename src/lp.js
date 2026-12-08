/* =====================================================================
   A small linear-programming solver: two-phase simplex with Bland's rule.
   lp({ c, A, b, s, max }) with constraints A x (s = '<=' | '>=' | '=') b, x ≥ 0.
   Returns { ok, x, z, status }. Dense and exact enough for the Explorer's
   problems (BWM, DEA, zero-sum games): tens of variables and constraints.
   ===================================================================== */
function lp(o) {
  const n = o.c.length, m = o.A.length, EPS = 1e-10;
  const A = o.A.map((r) => r.slice()), b = o.b.slice(), s = (o.s || o.A.map(() => '<=')).slice();
  for (let i = 0; i < m; i++) if (b[i] < 0) { A[i] = A[i].map((v) => -v); b[i] = -b[i]; s[i] = s[i] === '<=' ? '>=' : s[i] === '>=' ? '<=' : '='; }
  /* columns: x (n), slack/surplus (one per inequality), artificial (one per >= or = row) */
  const nS = s.filter((t) => t !== '=').length, nA = s.filter((t) => t !== '<=').length, N = n + nS + nA;
  const T = range(m).map(() => new Array(N + 1).fill(0)), basis = new Array(m);
  let si = n, ai = n + nS;
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) T[i][j] = A[i][j];
    T[i][N] = b[i];
    if (s[i] === '<=') { T[i][si] = 1; basis[i] = si++; }
    else if (s[i] === '>=') { T[i][si++] = -1; T[i][ai] = 1; basis[i] = ai++; }
    else { T[i][ai] = 1; basis[i] = ai++; }
  }
  const pivot = (r, c) => {
    const pv = T[r][c]; for (let j = 0; j <= N; j++) T[r][j] /= pv;
    for (let i = 0; i < m; i++) if (i !== r && Math.abs(T[i][c]) > EPS) { const f = T[i][c]; for (let j = 0; j <= N; j++) T[i][j] -= f * T[r][j]; }
    basis[r] = c;
  };
  /* minimise cost·x over the tableau; allowed(j) limits entering columns */
  const run = (cost, allowed) => {
    for (let it = 0; it < 5000; it++) {
      const red = new Array(N).fill(0);
      for (let j = 0; j < N; j++) { if (!allowed(j)) continue; let z = cost[j]; for (let i = 0; i < m; i++) z -= cost[basis[i]] * T[i][j]; red[j] = z; }
      let c = -1; for (let j = 0; j < N; j++) if (allowed(j) && red[j] < -1e-9) { c = j; break; }
      if (c < 0) return 'optimal';
      let r = -1, best = Infinity;
      for (let i = 0; i < m; i++) if (T[i][c] > EPS) { const q = T[i][N] / T[i][c]; if (q < best - 1e-12 || (Math.abs(q - best) <= 1e-12 && basis[i] < basis[r])) { best = q; r = i; } }
      if (r < 0) return 'unbounded';
      pivot(r, c);
    }
    return 'iterations';
  };
  if (nA) {
    const c1 = new Array(N).fill(0); for (let j = n + nS; j < N; j++) c1[j] = 1;
    run(c1, () => true);
    let w = 0; for (let i = 0; i < m; i++) w += c1[basis[i]] * T[i][N];
    if (w > 1e-7) return { ok: false, status: 'infeasible' };
    /* drive artificial variables out of the basis */
    for (let i = 0; i < m; i++) if (basis[i] >= n + nS) { let c = -1; for (let j = 0; j < n + nS; j++) if (Math.abs(T[i][j]) > 1e-9) { c = j; break; } if (c >= 0) pivot(i, c); }
  }
  const c2 = new Array(N).fill(0); for (let j = 0; j < n; j++) c2[j] = o.max ? -o.c[j] : o.c[j];
  const st = run(c2, (j) => j < n + nS);
  if (st !== 'optimal') return { ok: false, status: st };
  const x = new Array(n).fill(0); for (let i = 0; i < m; i++) if (basis[i] < n) x[basis[i]] = T[i][N];
  const z = x.reduce((a, v, j) => a + v * o.c[j], 0);
  return { ok: true, x, z, status: 'optimal' };
}
