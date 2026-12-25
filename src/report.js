/* =====================================================================
   Fig. 6: the report of the analysis on screen (HTML, Markdown, JSON, CSV)
   ===================================================================== */
const REPORT_CSS = `@import url("https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&family=STIX+Two+Text:ital,wght@0,400;0,600;1,400&display=swap");body{font:15px/1.55 "Archivo","Segoe UI",system-ui,-apple-system,Arial,sans-serif;color:#18211b;max-width:900px;margin:32px auto;padding:0 24px;background:#fff}
h1{font-size:26px;margin:0 0 2px;letter-spacing:.01em}h2{font-size:17px;margin:28px 0 8px;padding-bottom:4px;border-bottom:1.5px solid #18211b;text-transform:uppercase;letter-spacing:.06em}h3,h4{font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:#445047;margin:14px 0 4px}
.meta{color:#66726a;font-size:13px;margin-bottom:18px}.kick{color:#1b4f9c;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase}
table{border-collapse:collapse;width:auto;max-width:100%;font-size:13px;margin:6px 0 10px}th,td{border-bottom:1px solid #d5ddd0;padding:4px 8px;text-align:left;vertical-align:top}th{font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:#66726a}
td.v,.v,.num{font-family:"STIX Two Text","Cambria Math",Georgia,serif;font-variant-numeric:tabular-nums}.mathbox{font-family:"STIX Two Text","Cambria Math",Georgia,serif;font-size:15px;background:#f5f8f2;border:1px solid #d5ddd0;padding:8px 12px;margin:6px 0}
.rc{border-left:3px solid #3d7dd8;padding:2px 10px;margin:8px 0}.rc-h{font-weight:700;font-size:13px}ol.der{margin:4px 0;padding-left:20px}
img.fig{width:100%;border:1px solid #d5ddd0}.cap{color:#66726a;font-size:12.5px;margin:4px 0 0}svg{max-width:100%;height:auto;display:block}
.ok-t,.yes-t{color:#26743f;font-weight:700}.bad-t,.no-t{color:#b0361f;font-weight:700}.warn-t{color:#94620a;font-weight:700}.notes{white-space:pre-wrap;background:#fffbea;border-left:3px solid #c48400;padding:8px 12px}
.hint{color:#66726a}.lg-dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px}.sbar{display:inline-block;width:60px;height:7px;background:#eef3e8;border-radius:4px;margin-right:6px;overflow:hidden}.sbar i{display:block;height:100%}
.cn{border-left:4px solid;padding-left:5px}.tag{font-size:11px;border:1px solid #9eae98;border-radius:8px;padding:0 5px;margin-left:4px}.ktab td{border-bottom:1px solid #d5ddd0}.ax td.ok{color:#26743f}.ax td.bad{color:#b0361f}
.foot{margin-top:30px;color:#66726a;font-size:12px;border-top:1px solid #d5ddd0;padding-top:8px}.tiles{display:none}
@media print{body{margin:0;max-width:none}h2{break-after:avoid}table,svg,img{break-inside:avoid}}`;
function snapshotURL() {
  try {
    const cv = composite('#ffffff'); if (!cv) return null;
    const t = document.createElement('canvas'), k = Math.min(1, 1400 / cv.width); t.width = cv.width * k; t.height = cv.height * k;
    const g = t.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, t.width, t.height); g.drawImage(cv, 0, 0, t.width, t.height); return t.toDataURL('image/jpeg', 0.88);
  } catch (e) { return null; }
}
function buildRepForm() {
  const saved = (() => { try { return JSON.parse(lsGet('dse-rep') || '{}'); } catch (e) { return {}; } })();
  $('repForm').innerHTML = `<label class="f">Title<input class="fld-i" id="repTitle" value="${esc(saved.title || '')}" placeholder="Decision analysis report"></label>
    <label class="f">Author<input class="fld-i" id="repAuthor" value="${esc(saved.author || '')}" placeholder="Your name"></label>
    <label class="f">Recommendation and notes<textarea class="ed" id="repNotes" placeholder="Which alternative do you recommend, and why? How robust is it?">${esc(saved.notes || '')}</textarea></label>
    <span class="lbl">Include</span>
    <div class="tgls">${[['data', 'The problem and its data', 1], ['res', 'Results', 1], ['calc', 'Step-by-step calculation', 1], ['img', 'Picture of the current view', 1], ['cmp', 'All ranking methods compared (decision matrices)', 1]].map(([k, l, d]) => `<label class="tgl"><input type="checkbox" data-rep="${k}"${(saved[k] ?? d) ? ' checked' : ''}><span class="tgl-box"></span>${l}</label>`).join('')}</div>
    <button class="btn" id="repPrev">Refresh preview</button>
    <div class="row"><button class="btn primary grow" id="repHTML">Download HTML</button><button class="btn grow" id="repPrint">Print / PDF</button></div>
    <div class="row"><button class="btn grow" id="repMD">Markdown</button><button class="btn grow" id="repJSON">JSON</button><button class="btn grow" id="repCSV">CSV</button></div>
    <p class="hint">The HTML file is self-contained, with the picture embedded. Title, author and notes are kept in this browser.</p>`;
  const save = () => { const o = { title: $('repTitle').value, author: $('repAuthor').value, notes: $('repNotes').value }; $('repForm').querySelectorAll('[data-rep]').forEach((c) => (o[c.dataset.rep] = c.checked)); lsSet('dse-rep', JSON.stringify(o)); };
  $('repForm').addEventListener('input', save); $('repForm').addEventListener('change', save);
  const fn = (ext) => `decision-${CUR.sc.id}-${(pb(scKinds(CUR.sc)[0] || 'm').name || 'problem').replace(/[^\w-]+/g, '-').toLowerCase()}.${ext}`;
  $('repPrev').onclick = previewReport;
  $('repHTML').onclick = () => download(fn('html'), reportHTML(), 'text/html');
  $('repPrint').onclick = () => { previewReport(); setTimeout(() => { try { $('repFrame').contentWindow.focus(); $('repFrame').contentWindow.print(); } catch (e) { toast('Printing is blocked here: download the HTML and print it'); } }, 300); };
  $('repMD').onclick = () => download(fn('md'), reportMD(), 'text/markdown');
  $('repJSON').onclick = () => download(fn('json'), JSON.stringify(reportJSON(), null, 1), 'application/json');
  $('repCSV').onclick = () => $('csvBtn').click();
  const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) previewReport(); }); io.observe($('fig6'));
}
const repOpt = (k) => { const c = $('repForm').querySelector(`[data-rep="${k}"]`); return !c || c.checked; };
function previewReport() { if (CUR.sc) $('repFrame').srcdoc = reportHTML(); }
/* a plain copy of a piece of the page: no inputs, buttons or event hooks */
function plainHTML(el) { const c = el.cloneNode(true); c.querySelectorAll('button, input, select, textarea, .xb').forEach((x) => { if (x.tagName === 'INPUT' || x.tagName === 'SELECT' || x.tagName === 'TEXTAREA') x.replaceWith(document.createTextNode(x.tagName === 'SELECT' ? (x.options[x.selectedIndex] || {}).text || '' : x.value)); else x.remove(); }); return c.innerHTML; }
function problemHTML(kind) {
  const P = pb(kind);
  if (kind === 'm') return tab(['Alternative', ...P.crit.map((c) => `${esc(c.n)}${c.u ? ` (${esc(c.u)})` : ''}<br>${c.dir > 0 ? 'max ↑' : 'min ↓'} · w ${pct(MC.W(P)[P.crit.indexOf(c)], 1)}`)], P.alts.map((a, i) => [esc(a), ...P.X[i].map((v) => `<span class="v">${fmtN(v, 5)}</span>`)]));
  if (kind === 'pay') return tab(['Act', ...P.states.map((s, j) => `${esc(s)}<br>p = ${fmtN(P.pr[j], 3)}`)], P.acts.map((a, i) => [esc(a), ...P.X[i].map((v) => `<span class="v">${fmtN(v, 5)}</span>`)])) + `<p class="cap">Payoffs in ${esc(P.u || 'units')}. ${esc(P.test.name)} (cost ${fmtN(P.test.cost, 4)}): ${P.test.sig.map((g, k) => `${esc(g)} [${P.test.L[k].map((v) => fmtN(v, 3)).join(', ')}]`).join('; ')}.</p>`;
  if (kind === 'tree') return `<ul>${P.nodes.map((x) => `<li>${'— '.repeat(treeDepth(P, x))}${x.k === 'd' ? '■' : x.k === 'c' ? '●' : '◀'} ${esc(x.lab)}${isNum(+x.pr) && x.pr !== undefined && x.pr !== null && P.nodes.find((y) => y.id === x.par && y.k === 'c') ? ` (p = ${fmtN(+x.pr, 3)})` : ''}${x.k === 't' ? ` → ${fmtN(+x.v, 5)}` : ''}</li>`).join('')}</ul>`;
  if (kind === 'vote') return tab(['Voters', 'Ballot (best first)'], P.groups.map((g) => [g.n, g.ord.map((k) => esc(P.cands[k])).join(' &gt; ')]));
  if (kind === 'grp') { const M = pb('m'); return tab(['Member', 'Importance', ...M.crit.map((c) => esc(c.n))], P.dms.map((d) => [esc(d.n), d.imp, ...M.crit.map((_, j) => fmtN(d.w[j] ?? 0, 4))])); }
  if (kind === 'game') return tab(['', ...P.C.map(esc)], P.R.map((r, i) => [esc(r), ...P.C.map((_, j) => `(${fmtN(P.A[i][j], 4)}, ${fmtN(P.B[i][j], 4)})`)]));
  if (kind === 'dem') return tab(['Drives →', ...P.f.map(esc)], P.f.map((f, i) => [esc(f), ...P.M[i].map((v, j) => (i === j ? '–' : v))]));
  if (kind === 'risk') return tab(['Failure mode', 'Effect', 'S', 'O', 'D', 'RPN', 'Action', 'RPN after'], P.rows.map((r) => [esc(r.n), esc(r.e), r.S, r.O, r.D, r.S * r.O * r.D, esc(r.a), r.S2 * r.O2 * r.D2]));
  return '';
}
function treeDepth(P, x) { let d = 0, y = x; while (y && y.par) { y = P.nodes.find((z) => z.id === y.par); d++; } return d; }
function paramsText() { const sc = CUR.sc, p = CUR.p; return sc.params.filter((q) => !q.vis || q.vis(p)).map((q) => `${q.l}: ${q.t === 'sel' ? (q.o.find((o) => o[0] === p[q.k]) || [, p[q.k]])[1] : q.t === 'bool' ? (p[q.k] ? 'yes' : 'no') : fmtN(+p[q.k], 5)}`); }
function reportHTML() {
  const sc = CUR.sc, ks = scKinds(sc), P0 = ks.length ? pb(ks[0]) : null;
  render(); updFig2(); updFig3();
  const title = ($('repTitle') && $('repTitle').value.trim()) || `${sc.name}${P0 ? ': ' + P0.name : ''}`;
  const author = ($('repAuthor') && $('repAuthor').value.trim()) || '', notes = ($('repNotes') && $('repNotes').value.trim()) || '';
  const date = new Date().toLocaleString(undefined, { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  let body = `<div class="kick">Decision Support Explorer · ${esc(FAM[sc.fam].full)}</div><h1>${esc(title)}</h1><div class="meta">${author ? esc(author) + ' · ' : ''}${esc(date)}</div>`;
  body += `<p><b>Result:</b> ${$('tbRule').innerHTML}</p>`;
  if (notes) body += `<h2>Recommendation and notes</h2><div class="notes">${esc(notes)}</div>`;
  if (repOpt('data')) for (const k of ks) body += `<h2>The problem: ${esc(pb(k).name)}</h2>${problemHTML(k)}`;
  body += `<h2>Method: ${esc(sc.name)}</h2><p>${sc.blurb}</p>${paramsText().length ? `<p class="cap">Settings: ${paramsText().map(esc).join(' · ')}</p>` : ''}`;
  if (repOpt('res')) {
    body += `<h2>Results</h2>${tab(['Quantity', 'Value', 'Detail'], [...$('tiles').querySelectorAll('.tile')].map((t) => [t.querySelector('.tile-l').innerHTML, `<span class="v">${t.querySelector('.tile-v').innerHTML}</span>`, t.querySelector('.tile-s').innerHTML]))}`;
    if (CUR.panes.includes('html')) body += `<div>${plainHTML($('htmlBox'))}</div>`;
    const svg1 = $('ch1').innerHTML, svg2 = $('ch2').innerHTML;
    if (svg1) body += `<h3>${esc($('c1t').textContent)}</h3><div class="cap">${$('cleg').innerHTML}</div>${svg1.replace(/class="(gl|axis|mt[^"]*)"/g, (m, c) => (c === 'gl' ? 'stroke="#dfe6da"' : c === 'axis' ? 'stroke="#66726a"' : 'fill="#445047" font-size="11"'))}`;
    if (svg2) body += `<h3>${esc($('c2t').textContent)}</h3><div class="cap">${$('cleg2').innerHTML}</div>${svg2.replace(/class="(gl|axis|mt[^"]*)"/g, (m, c) => (c === 'gl' ? 'stroke="#dfe6da"' : c === 'axis' ? 'stroke="#66726a"' : 'fill="#445047" font-size="11"'))}`;
    body += `<div class="cap">${$('notes').innerHTML}</div>`;
  }
  if (repOpt('calc')) body += `<h2>The calculation</h2>${plainHTML($('f3'))}`;
  if (repOpt('img')) { const u = snapshotURL(); if (u) body += `<h2>Picture</h2><img class="fig" src="${u}" alt="Current view"><p class="cap">${esc($('f1title').textContent)}. ${esc($('legend').innerText.replace(/\s+/g, ' ').slice(0, 300))}</p>`; }
  if (repOpt('cmp') && ks.includes('m')) { const P = pb('m'), R = MC.METHODS.map(([id, nm, f]) => { try { return [nm, f(P)]; } catch (e) { return [nm, null]; } }).filter((x) => x[1]); body += `<h2>All ranking methods compared</h2>${tab(['Method', ...P.alts.map(esc)], R.map(([nm, r]) => [esc(nm), ...r.r.map((k) => `<span class="v">${k}</span>`)]))}<p class="cap">Rank of each alternative (1 = best) under each method, with the weights and data above.</p>`; }
  body += `<div class="foot">Generated by the Decision Support Explorer. Reopen this analysis: ${esc(location.href.split('#')[0])}#${esc((location.hash || '').slice(1))}</div>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>${REPORT_CSS}</style></head><body>${body}</body></html>`;
}
const mdTab = (head, rows) => `| ${head.join(' | ')} |\n|${head.map(() => '---').join('|')}|\n${rows.map((r) => '| ' + r.join(' | ') + ' |').join('\n')}\n`;
const txt = (h) => String(h).replace(/<br>/g, ' ').replace(/<[^>]+>/g, '').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
function reportMD() {
  const sc = CUR.sc, ks = scKinds(sc), P0 = ks.length ? pb(ks[0]) : null;
  const title = ($('repTitle') && $('repTitle').value.trim()) || `${sc.name}${P0 ? ': ' + P0.name : ''}`;
  let md = `# ${title}\n\n*Decision Support Explorer · ${FAM[sc.fam].full} · ${new Date().toISOString().slice(0, 10)}*\n\n**Result:** ${txt($('tbRule').innerHTML)}\n\n`;
  const notes = $('repNotes') && $('repNotes').value.trim(); if (notes) md += `## Recommendation and notes\n\n${notes}\n\n`;
  for (const k of ks) { const P = pb(k); md += `## The problem: ${P.name}\n\n`; if (k === 'm') md += mdTab(['Alternative', ...P.crit.map((c, j) => `${c.n}${c.u ? ' (' + c.u + ')' : ''} ${c.dir > 0 ? 'max' : 'min'} w=${fmtN(MC.W(P)[j], 3)}`)], P.alts.map((a, i) => [a, ...P.X[i].map((v) => fmtN(v, 5))])) + '\n'; else md += txt(problemHTML(k)) + '\n\n'; }
  md += `## Method: ${sc.name}\n\n${txt(sc.blurb)}\n\n${paramsText().length ? 'Settings: ' + paramsText().join(' · ') + '\n\n' : ''}`;
  md += `## Results\n\n${mdTab(['Quantity', 'Value', 'Detail'], [...$('tiles').querySelectorAll('.tile')].map((t) => [txt(t.querySelector('.tile-l').innerHTML), txt(t.querySelector('.tile-v').innerHTML), txt(t.querySelector('.tile-s').innerHTML)]))}\n${txt($('notes').innerHTML)}\n\n`;
  md += `## The calculation\n\n${[...$('f3').querySelectorAll('.mathbox, .rc')].map((e) => (e.classList.contains('rc') ? `**${txt(e.querySelector('.rc-h').innerHTML)}**\n\n${[...e.querySelectorAll('li')].map((l, i) => `${i + 1}. ${txt(l.innerHTML)}`).join('\n')}` : txt(e.innerHTML))).join('\n\n')}\n\nReopen: ${location.href}\n`;
  return md;
}
function reportJSON() {
  const sc = CUR.sc, res = {};
  if (scKinds(sc).includes('m')) { const P = pb('m'); for (const [id, , f] of MC.METHODS) { try { const r = f(P); res[id] = { scores: r.s, ranks: r.r }; } catch (e) { /* skip */ } } }
  return { tool: 'Decision Support Explorer', date: new Date().toISOString(), topic: sc.id, method: sc.name, parameters: CUR.p, problems: Object.fromEntries(scKinds(sc).map((k) => [k, pb(k)])), result: txt($('tbRule').innerHTML), tiles: [...$('tiles').querySelectorAll('.tile')].map((t) => ({ quantity: txt(t.querySelector('.tile-l').innerHTML), value: txt(t.querySelector('.tile-v').innerHTML), detail: txt(t.querySelector('.tile-s').innerHTML) })), allMethods: Object.keys(res).length ? res : undefined, link: location.href };
}
