/* =====================================================================
   Fig. 7: learn: how to make a good decision
   ===================================================================== */
const LEARN = [
  ['What makes a decision good?', '<p>A good decision can have a bad outcome: you can choose well and be unlucky. Decision analysts judge a decision by its <b>quality</b> when it is made: a clear frame (what is being decided, and what is not), creative <b>alternatives</b>, reliable <b>information</b>, explicit <b>values</b> and trade-offs, sound reasoning, and the commitment to act.</p><p>The methods in the Explorer support the middle steps. None of them can repair a badly framed problem or a missing alternative.</p>'],
  ['The consequences table', '<p>Write the <b>alternatives</b> as rows and the <b>criteria</b> (objectives you can measure) as columns, and fill each cell with the consequence expected. Mark whether more is better (a <b>benefit</b>) or worse (a <b>cost</b>). This table, with its units and ranges, is the input of nearly every method.</p><p>Check the criteria: complete (nothing important missing), not redundant (no double counting), and about ends rather than means.</p>'],
  ['Dominance first', '<p>If an alternative is at least as good as another on every criterion and better on one, it <b>dominates</b> it, and the other can be dropped whatever the weights. The survivors are the <b>efficient</b> (Pareto) set.</p><p>Only the efficient alternatives involve real trade-offs, and only there do weights matter. Screening rules (cut-offs, the lexicographic rule) can shorten the list further, but they are non-compensatory: one failed requirement eliminates an option.</p>'],
  ['Scores on one scale', '<p>To add or compare criteria measured in euros, litres and stars they must be put on one scale. <b>Normalisation</b> does it: min–max (worst = 0, best = 1), vector (divide by the length of the column), sum or max (divide by the total or the best).</p><p>The choice matters. Min–max scores depend on the alternatives present, so adding or removing one can reverse the ranking of the others. <b>Value functions</b> do the same job with judgment: how much is each level worth to you?</p>'],
  ['What a weight means', '<p>In an additive model the weight of a criterion is the value of moving it from its worst to its best level, the <b>swing</b>. So weights depend on the ranges: if every car costs between 24 000 and 25 000 euros, price deserves little weight, however much money matters in general.</p><p>Weights can be judged (swing, AHP, Best–Worst), derived from a ranking (rank-order centroid) or read from the data (entropy, CRITIC). They are the least certain input of most models, so always test how much they matter.</p>'],
  ['Compensation', '<p>A <b>compensatory</b> method lets a strength make up for a weakness: in a weighted sum, a cheap car can be unsafe and still win. Value and utility models, AHP and TOPSIS are compensatory.</p><p>Outranking methods (ELECTRE, PROMETHEE) and VIKOR limit compensation: a strong objection on one criterion (a <b>veto</b>) or a large individual <b>regret</b> can stop an option that wins on average. Screening rules allow no compensation at all.</p>'],
  ['Pairwise judgments', '<p>Comparing two things at a time is easier than scoring them all at once. AHP asks “how many times more important is A than B?” on a 1–9 scale and takes the principal eigenvector of the matrix as the priorities.</p><p>The <b>consistency ratio</b> checks the judgments: if A = 2B and B = 3C, then A should be about 6C. A ratio above 10 per cent is a reason to revisit some judgments. ANP adds feedback, fuzzy AHP uncertainty and the Best–Worst Method fewer questions.</p>'],
  ['Value, utility and risk', '<p>A <b>value function</b> says how much each level of a criterion is worth, from 0 (worst) to 1 (best); it can be curved, showing diminishing returns. A <b>utility function</b> also captures attitude to risk: a concave utility prefers a sure amount to a gamble with the same expected value.</p><p>The <b>certainty equivalent</b> is the sure amount you would accept instead of a gamble. Prospect theory describes how people actually choose: from a reference point, with losses weighing about twice as much as gains.</p>'],
  ['Outranking', '<p>Instead of a score for each alternative, outranking methods compare every pair: “a is at least as good as b” when enough criteria agree (<b>concordance</b>) and none objects too strongly (<b>discordance</b>).</p><p>Some pairs can be <b>incomparable</b>, which is information, not failure. ELECTRE I finds a short list (the kernel), ELECTRE III ranks with thresholds, ELECTRE TRI sorts into classes, and PROMETHEE ranks by net flows.</p>'],
  ['Uncertainty', '<p>Under <b>risk</b> the probabilities of the states are known: weigh each outcome by its probability (expected value) or by its utility. Under <b>ignorance</b> they are not: choose a rule that fits your attitude (maximin, Hurwicz, minimax regret, Laplace).</p><p><b>Decision trees</b> handle choices that come in sequence, and the <b>value of information</b> says how much a test is worth before you pay for it: only as much as it can change your decision.</p>'],
  ['How robust is the answer?', '<p>Every model has uncertain inputs. <b>Sensitivity analysis</b> moves one input at a time and asks when the winner changes; a <b>tornado diagram</b> ranks the inputs by their influence. <b>SMAA</b> varies all the weights at once and reports how often each alternative wins.</p><p>Different methods can also disagree. If the same alternative wins across methods and weights, the choice is robust; if not, the analysis has found where the real judgment lies.</p>'],
  ['Groups, votes and games', '<p>When several people decide, their judgments must be combined: the geometric mean for ratio judgments, or a <b>voting rule</b> for rankings. The rule can decide the winner, and Arrow’s theorem shows that no ranking rule is perfect.</p><p>When others choose too, the outcome depends on their choices: <b>game theory</b> finds the equilibria, where nobody gains by changing alone, and shows when rational players end up worse off.</p>'],
  ['Systems, efficiency and budgets', '<p><b>DEMATEL</b> maps which factors drive others, to find where to act first. <b>DEA</b> measures the relative efficiency of similar units, each judged with the weights most favourable to it.</p><p>When a budget funds several projects, choose the best <b>portfolio</b>, not the best projects one by one: the optimum can include a modest project that fits the remaining money.</p>'],
  ['Common mistakes', '<p>Weighting criteria by “importance” without looking at their ranges; counting the same concern twice (cost and price); mixing means with ends; using a proxy without saying so; anchoring on the first alternative; trusting a method’s ranking without testing its robustness; and treating a number as more precise than the judgments behind it.</p><p>The Explorer shows each of these on real numbers: change the table, the ranges or the weights and watch what moves.</p>'],
];
const GUIDE = [
  ['shorten a long list of options', 'Dominance, then screening (cut-offs, lexicographic, elimination by aspects)', 'Removes what no one should choose before any weighting.'],
  ['rank options on several measurable criteria', 'Value functions (MAVT, SMART) or a weighted sum', 'Transparent, with weights tied to ranges.'],
  ['score criteria that have no natural measure', 'AHP (or fuzzy AHP for uncertain judgments)', 'Pairwise comparisons in words, with a consistency check.'],
  ['get weights with few questions', 'Best–Worst Method, or rank-order centroid weights', '2n − 3 comparisons, or a ranking alone.'],
  ['set weights without a decision maker', 'Entropy or CRITIC', 'Weights from how much the data discriminate.'],
  ['respect vetoes and incomparability', 'ELECTRE I or III, PROMETHEE I', 'Outranking limits compensation.'],
  ['assign options to ordered classes', 'ELECTRE TRI-B', 'Each option is judged against fixed profiles.'],
  ['find a compromise a majority accepts', 'VIKOR', 'Balances group utility and individual regret.'],
  ['rank by distance to the best and worst', 'TOPSIS (or EDAS, CODAS, MABAC, GRA)', 'Simple geometry, widely used.'],
  ['decide with risky outcomes', 'Expected utility; MAUT for several attributes', 'Captures attitude to risk.'],
  ['decide without any probabilities', 'Maximin, Hurwicz, minimax regret or Laplace', 'Make the attitude to uncertainty explicit.'],
  ['plan a sequence of choices and chances', 'Decision tree', 'Folding back gives the best strategy and its risk profile.'],
  ['decide whether to pay for a test or study', 'Value of information (EVPI, EVSI)', 'Information is worth what it can change.'],
  ['prioritise failure risks', 'FMEA (with severity first)', 'Systematic, auditable lists of what can go wrong.'],
  ['test how robust a ranking is', 'Weight sensitivity, tornado diagram, SMAA', 'Shows which inputs can change the answer.'],
  ['combine a panel’s views', 'Geometric mean (AIJ or AIP), Kendall’s W', 'Keeps ratio judgments reciprocal and measures agreement.'],
  ['elect or choose by ballots', 'A Condorcet method (Schulze, Copeland) or Borda', 'The rule can decide the winner: choose it first.'],
  ['anticipate a competitor’s response', 'Game theory: dominance, Nash equilibria', 'Finds the stable outcomes.'],
  ['find which factors drive the others', 'DEMATEL', 'Separates causes from effects.'],
  ['benchmark similar units', 'DEA (CCR or BCC)', 'Efficiency without prices, with peers and targets.'],
  ['fund the best set of projects', 'Portfolio optimisation (knapsack)', 'Beats funding down a ranked list.'],
];
const SYMS = [
  ['Alternative', 'one of the options being compared (a row of the table)', 'Fig. 2, every topic'],
  ['Criterion', 'a measurable objective (a column); a <b>benefit</b> if more is better, a <b>cost</b> if less is better', 'Fig. 2'],
  ['w<sub>j</sub>', 'the weight of criterion j; weights are usually scaled to sum to 1', 'Weights, scoring, outranking'],
  ['Normalisation', 'putting criteria on one scale: min–max, vector, sum or max', 'Weighted sum, TOPSIS, more methods'],
  ['Swing', 'the move of one criterion from its worst to its best level', 'Swing weighting, MAVT'],
  ['Dominance', 'a is at least as good on every criterion and better on one', 'Dominance, all methods'],
  ['Efficient set', 'the alternatives no other dominates (the Pareto set)', 'Dominance, DEA, portfolios'],
  ['Compensatory', 'a strength can make up for a weakness', 'Fig. 4 table'],
  ['v(x), u(x)', 'value function (no risk), utility function (with risk), from 0 at worst to 1 at best', 'MAVT, MAUT, utility'],
  ['CE', 'certainty equivalent: the sure amount worth as much as a gamble', 'Utility, decision trees'],
  ['λ<sub>max</sub>, CR', 'largest eigenvalue of a judgment matrix; consistency ratio CR = CI/RI, acceptable below 0.10', 'AHP, consistency'],
  ['C, D', 'concordance and discordance indices of a pair of alternatives', 'ELECTRE'],
  ['q, p, v', 'indifference, preference and veto thresholds', 'ELECTRE III and TRI, PROMETHEE'],
  ['φ<sup>+</sup>, φ<sup>−</sup>, φ', 'positive, negative and net outranking flows', 'PROMETHEE'],
  ['D<sup>+</sup>, D<sup>−</sup>, C', 'distance to the ideal and to the anti-ideal; relative closeness', 'TOPSIS'],
  ['S, R, Q', 'group utility, individual regret and their blend with weight v', 'VIKOR'],
  ['EV, EU', 'expected value, expected utility', 'Uncertainty, trees'],
  ['EVPI, EVSI', 'expected value of perfect and of sample information', 'Value of information'],
  ['RPN', 'risk priority number = severity × occurrence × detection', 'FMEA'],
  ['b<sub>ik</sub>', 'rank acceptability: the share of weights for which alternative i takes rank k', 'SMAA'],
  ['τ, W', 'Kendall’s rank correlation of two rankings; Kendall’s concordance of many', 'Compare, group'],
  ['Nash equilibrium', 'strategies from which no player gains by changing alone', 'Game theory'],
  ['θ', 'DEA efficiency: 1 for efficient units, below 1 for the others', 'DEA'],
  ['T = N(I − N)<sup>−1</sup>', 'DEMATEL total-influence matrix; D + R prominence, D − R relation', 'DEMATEL'],
];
const rl = (label, url, title) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" title="${esc(title || url)}">${esc(label)} ↗</a>`;
const doi = (d, who) => rl(`${who ? who + ': ' : ''}DOI ${d}`, `https://doi.org/${d}`);
const wc = (ti, au) => rl('find in a library', `https://search.worldcat.org/search?q=${encodeURIComponent('ti:' + ti + ' au:' + au)}`, 'Search WorldCat, the catalogue of the world’s libraries');
const gs = (q) => rl('Google Scholar', `https://scholar.google.com/scholar?q=${encodeURIComponent(q)}`, 'Search for this paper on Google Scholar');
const sep = (slug, label) => rl(label || 'Stanford Encyclopedia', `https://plato.stanford.edu/entries/${slug}/`);
const REFS = [
  ['R. L. Keeney and H. Raiffa, <i>Decisions with Multiple Objectives: Preferences and Value Tradeoffs</i>. Wiley, 1976; Cambridge University Press, 1993.', [doi('10.1017/CBO9781139174084')]],
  ['R. L. Keeney, <i>Value-Focused Thinking: A Path to Creative Decisionmaking</i>. Harvard University Press, 1992.', [wc('Value-Focused Thinking', 'Keeney')]],
  ['J. S. Hammond, R. L. Keeney and H. Raiffa, <i>Smart Choices: A Practical Guide to Making Better Decisions</i>. Harvard Business School Press, 1999.', [wc('Smart Choices', 'Hammond')]],
  ['V. Belton and T. J. Stewart, <i>Multiple Criteria Decision Analysis: An Integrated Approach</i>. Kluwer, 2002.', [doi('10.1007/978-1-4615-1495-4')]],
  ['S. Greco, M. Ehrgott and J. R. Figueira (eds), <i>Multiple Criteria Decision Analysis: State of the Art Surveys</i>, 2nd ed. Springer, 2016.', [doi('10.1007/978-1-4939-3094-4')]],
  ['A. Ishizaka and P. Nemery, <i>Multi-Criteria Decision Analysis: Methods and Software</i>. Wiley, 2013.', [doi('10.1002/9781118644898')]],
  ['R. T. Clemen and T. Reilly, <i>Making Hard Decisions with DecisionTools</i>. Cengage.', [wc('Making Hard Decisions', 'Clemen')]],
  ['D. von Winterfeldt and W. Edwards, <i>Decision Analysis and Behavioral Research</i>. Cambridge University Press, 1986.', [wc('Decision Analysis and Behavioral Research', 'Winterfeldt')]],
  ['T. L. Saaty, “A scaling method for priorities in hierarchical structures”. <i>Journal of Mathematical Psychology</i> 15 (1977).', [doi('10.1016/0022-2496(77)90033-5')]],
  ['T. L. Saaty, “How to make a decision: the analytic hierarchy process”. <i>European Journal of Operational Research</i> 48 (1990).', [doi('10.1016/0377-2217(90)90057-I')]],
  ['J. Rezaei, “Best-worst multi-criteria decision-making method”. <i>Omega</i> 53 (2015).', [doi('10.1016/j.omega.2014.11.009')]],
  ['J. J. Buckley, “Fuzzy hierarchical analysis”. <i>Fuzzy Sets and Systems</i> 17 (1985).', [doi('10.1016/0165-0114(85)90090-9')]],
  ['J. P. Brans and Ph. Vincke, “A preference ranking organisation method”. <i>Management Science</i> 31 (1985).', [doi('10.1287/mnsc.31.6.647')]],
  ['B. Roy, “The outranking approach and the foundations of ELECTRE methods”. <i>Theory and Decision</i> 31 (1991).', [doi('10.1007/BF00134132')]],
  ['C.-L. Hwang and K. Yoon, <i>Multiple Attribute Decision Making: Methods and Applications</i>. Springer, 1981.', [doi('10.1007/978-3-642-48318-9')]],
  ['S. Opricovic and G.-H. Tzeng, “Compromise solution by MCDM methods: a comparative analysis of VIKOR and TOPSIS”. <i>European Journal of Operational Research</i> 156 (2004).', [doi('10.1016/S0377-2217(03)00020-1')]],
  ['D. Diakoulaki, G. Mavrotas and L. Papayannakis, “Determining objective weights in multiple criteria problems: the CRITIC method”. <i>Computers &amp; Operations Research</i> 22 (1995).', [doi('10.1016/0305-0548(94)00059-H')]],
  ['F. H. Barron and B. E. Barrett, “Decision quality using ranked attribute weights”. <i>Management Science</i> 42 (1996).', [doi('10.1287/mnsc.42.11.1515')]],
  ['R. Lahdelma and P. Salminen, “SMAA-2: stochastic multicriteria acceptability analysis for group decision making”. <i>Operations Research</i> 49 (2001).', [gs('SMAA-2 stochastic multicriteria acceptability analysis for group decision making Lahdelma Salminen')]],
  ['H. Raiffa, <i>Decision Analysis: Introductory Lectures on Choices under Uncertainty</i>. Addison-Wesley, 1968.', [wc('Decision Analysis: Introductory Lectures on Choices under Uncertainty', 'Raiffa')]],
  ['R. A. Howard, “Information value theory”. <i>IEEE Transactions on Systems Science and Cybernetics</i> 2 (1966).', [doi('10.1109/TSSC.1966.300074')]],
  ['D. Kahneman and A. Tversky, “Prospect theory: an analysis of decision under risk”. <i>Econometrica</i> 47 (1979).', [doi('10.2307/1914185')]],
  ['R. D. Luce and H. Raiffa, <i>Games and Decisions</i>. Wiley, 1957.', [wc('Games and Decisions', 'Luce')]],
  ['M. J. Osborne, <i>An Introduction to Game Theory</i>. Oxford University Press, 2004.', [wc('An Introduction to Game Theory', 'Osborne')]],
  ['K. J. Arrow, <i>Social Choice and Individual Values</i>. Wiley, 1951.', [wc('Social Choice and Individual Values', 'Arrow')]],
  ['Stanford Encyclopedia of Philosophy: decision theory, voting methods, Arrow’s theorem, game theory.', [sep('decision-theory', 'decision theory'), sep('voting-methods', 'voting methods'), sep('arrows-theorem', 'Arrow’s theorem'), sep('game-theory', 'game theory')]],
  ['A. Charnes, W. W. Cooper and E. Rhodes, “Measuring the efficiency of decision making units”. <i>European Journal of Operational Research</i> 2 (1978).', [doi('10.1016/0377-2217(78)90138-8')]],
  ['W. W. Cooper, L. M. Seiford and K. Tone, <i>Data Envelopment Analysis</i>, 2nd ed. Springer, 2007.', [doi('10.1007/978-0-387-45283-8')]],
  ['A. Salo, J. Keisler and A. Morton (eds), <i>Portfolio Decision Analysis</i>. Springer, 2011.', [doi('10.1007/978-1-4419-9943-6')]],
  ['A. Gabus and E. Fontela, <i>World Problems, an Invitation to Further Thought within the Framework of DEMATEL</i>. Battelle Geneva Research Centre, 1972.', [gs('Gabus Fontela DEMATEL Battelle Geneva Research Centre 1972')]],
  ['D. H. Stamatis, <i>Failure Mode and Effect Analysis: FMEA from Theory to Execution</i>, 2nd ed. ASQ Quality Press, 2003.', [wc('Failure Mode and Effect Analysis: FMEA from Theory to Execution', 'Stamatis')]],
];
function buildLearn() {
  $('learnLead').innerHTML = 'A decision support method turns what you know (the alternatives and their consequences) and what you want (your objectives and trade-offs) into a recommendation you can explain. The Explorer covers the field in ten families: structuring, weights, AHP and ANP, value and utility, outranking, scoring and distance, uncertainty and risk, sensitivity, group decisions and games, and systems and efficiency. Every problem can be edited in Fig. 2; the family tree (Fig. 4) tells the history of each method; the cards below give the essentials.';
  $('learn').innerHTML = LEARN.map(([h, b]) => `<div class="lc"><h3>${h}</h3>${b}</div>`).join('');
  $('guide').innerHTML = '<tr><th>If you need to…</th><th>Use</th><th>Why</th></tr>' + GUIDE.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('');
  $('symtab').innerHTML = '<tr><th>Word or symbol</th><th>Meaning</th><th>Where</th></tr>' + SYMS.map((r) => `<tr><td class="sym">${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('');
  $('xps').innerHTML = CASES.filter((c) => c.xp && SCN[c.sid]).map((c) => `<div class="xp"><h4>${esc(c.title)}</h4><p>${c.note}</p><div class="row"><span class="chip info">${esc(FAM[SCN[c.sid].fam].name)}</span><button class="btn sm" data-case="${c.id}">Open</button></div></div>`).join('');
  $('xps').onclick = (e) => { const b = e.target.closest('[data-case]'); if (b) { applyCase(CASES.find((c) => c.id === b.dataset.case)); $('fig1').scrollIntoView({ behavior: 'smooth' }); } };
  $('refs').innerHTML = REFS.map(([t, links]) => `<li>${t} <span class="rlinks">${links.join('')}</span></li>`).join('');
}
