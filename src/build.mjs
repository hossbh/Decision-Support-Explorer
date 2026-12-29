// Assembles index.html from the parts in this folder:  node src/build.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const R = (f) => readFileSync(join(here, f), 'utf8');
const js = ['core.js', 'v3x.js', 'lp.js', 'mc.js', 'explain.js', 'refs.js', 'ctl.js', 'cat.js', 'pb.js', 's-str.js', 's-wgt.js', 's-ahp.js', 's-val.js', 's-out.js', 's-sco.js', 's-unc.js', 's-sen.js', 's-grp.js', 's-sys.js', 'story.js', 'hist.js', 'tree.js', 'report.js', 'learn.js', 'boot.js']
  .filter((f) => existsSync(join(here, f)));
const head = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<!-- Decision Support Explorer · Copyright (c) 2026 Hossein Basereh · All rights reserved -->
<title>Decision Support Explorer</title>
<meta name="description" content="Interactive 3-D explorer of decision support methods with editable problems: the consequences table, dominance and screening, weights (ranks, swing, entropy, CRITIC, Best–Worst), AHP, ANP and fuzzy AHP, MAVT, MAUT, utility and prospect theory, PROMETHEE and GAIA, ELECTRE I, III and TRI, weighted sum and product, TOPSIS, VIKOR and more, decision rules under uncertainty, decision trees, the value of information, FMEA, sensitivity analysis and SMAA, voting rules, group decisions, game theory, DEMATEL, data envelopment analysis and project portfolios.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&family=STIX+Two+Text:ital,wght@0,400;0,600;1,400&display=swap">
<style>
${R('base.css')}
${R('app.css')}
</style>
</head>
`;
const body = R('body.html');
const script = `<script src="https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js"></script>
<script>
(() => {
'use strict';
${js.map((f) => `/* ===== ${f} ===== */\n` + R(f)).join('\n')}
})();
</script>
</body>
</html>
`;
const out = head + body + script;
writeFileSync(join(here, '..', 'index.html'), out);
console.log('index.html', (out.length / 1024).toFixed(0) + ' KB from', js.length, 'scripts');
