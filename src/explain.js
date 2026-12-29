/* =====================================================================
   Explanations: every case answers three questions (what it is, why it
   happens, what to keep in mind) and every topic gives its mathematics and
   its assumptions. Text between backticks is mathematics: _ and ^ start a
   subscript or superscript, with {} around more than one character.
   ===================================================================== */
const XPL_ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const xplEsc = (s) => String(s).replace(/[&<>"]/g, (c) => XPL_ESC[c]);
function xplMath(s) {
  let h = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if ((c === '_' || c === '^') && i + 1 < s.length) {
      const tag = c === '_' ? 'sub' : 'sup';
      let body;
      if (s[i + 1] === '{') {
        let d = 1, j = i + 2;
        while (j < s.length && d) { if (s[j] === '{') d++; else if (s[j] === '}') d--; j++; }
        body = s.slice(i + 2, j - 1); i = j - 1;
      } else { body = s[i + 1]; i++; }
      h += `<${tag}>${xplMath(body)}</${tag}>`;
    } else if (/[A-Za-z]/.test(c)) {
      let j = i; while (j < s.length && /[A-Za-z]/.test(s[j])) j++;
      const w = s.slice(i, j); h += w.length === 1 ? `<i>${w}</i>` : w; i = j - 1;
    } else h += xplEsc(c);
  }
  return h;
}
const xplText = (s) => s.split('`').map((t, i) => (i % 2 ? `<span class="xpl-m">${xplMath(t)}</span>` : xplEsc(t))).join('');
const xplCols = (heads, texts) => `<div class="xpl">${heads.map((t, i) => `<div><b class="xpl-h">${t}</b><p>${xplText(texts[i])}</p></div>`).join('')}</div>`;
const xplTopicCols = (id, head = 'The math') => (XPL_TOPICS[id] ? xplCols([head, 'Assumptions and limits'], XPL_TOPICS[id]) : '');
// The background of a topic, folded away: name and blurb come from the page, the rest from XPL_TOPICS.
const xplFold = (id, title, blurb, head) => (XPL_TOPICS[id] ? `<details class="xpl-t"><summary>${xplEsc(title)}</summary>${blurb ? `<p>${blurb}</p>` : ''}${xplTopicCols(id, head)}</details>` : '');
const xplCase = (id) => (XPL_CASES[id] ? xplCols(['What it is', 'Why it happens', 'Keep in mind'], XPL_CASES[id]) : '');
const XPL_CASES = {
  'val-car': [
    'The raw material of a decision: five cars described by six properties in different units.',
    'Dollars and litres cannot be added. After normalisation every column runs on the same scale, so the strengths and weaknesses of one car can be read side by side.',
    'A bar shows performance and not importance. A tall bar on a criterion you do not care about means nothing yet; weights come later.',
  ],
  'val-energy': [
    'Six kinds of numbers for sources of electricity, one of them spread by a factor of 75.',
    'With min/x a value twice as large is worth half as much. From 11 g/kWh, a plant with 820 g gets about 0.01, and so does nearly every other fossil source.',
    'Min–max would keep a visible difference between coal and gas. Whether that difference matters is a question of value, and the choice of formula has quietly answered it.',
  ],
  'val-vec': [
    'Materials divided by the length of their column. High is high, whether that is good or bad.',
    'The formula only shortens the column to length 1. It keeps all ratios, but does not know that low density is desirable.',
    'Reading these bars as “taller is better” is therefore wrong. TOPSIS solves it by choosing the ideal separately for costs and benefits.',
  ],
  'dom-car': [
    'Five cars, compared in pairs on all six criteria.',
    'To be dominated a car must be no better anywhere. Since each car leads somewhere, no pair fulfils this condition, and dominance eliminates nothing.',
    'That is typical: markets remove products that are worse at everything. The hard part of a decision begins where dominance ends.',
  ],
  'dom-supplier': [
    'Suppliers, one of which is no better than another on any of the six criteria.',
    'Whatever weights you choose, the other gets at least the same score on every criterion. So this supplier can go without any discussion of priorities.',
    'Keep it on the list if values are uncertain or if you may need a second source. Dominance holds only for the criteria in the table.',
  ],
  'dom-bank': [
    'Bank branches judged by what they use and what they produce.',
    'Less staff and cost together with more transactions and loans is better in every respect. A dominated branch has a specific role model to learn from.',
    'The comparison assumes equal conditions. A branch in a poor area may be efficient and still look dominated. DEA continues from this point.',
  ],
  'scr-flat': [
    'Three must-haves and a list of flats.',
    'Each condition removes candidates, whatever their other qualities. That is how most people really use a property website.',
    'The conditions are applied without compensation. A bright flat for 1 810 disappears unseen, so it is worth loosening each limit slightly once and looking at what appears.',
  ],
  'scr-lex': [
    'Choosing by the most important criterion, as words are sorted in a dictionary.',
    'Price differs for every car, so the comparison ends there and the other five criteria are never looked at.',
    'It is quick and easy to justify, but it means that one dollar outweighs any amount of safety. Hardly anyone means that literally.',
  ],
  'scr-eba': [
    'Tversky’s description of how people narrow down a choice, step by step.',
    'At each step one aspect is considered and everyone who falls short is dropped. The order matters: another order can leave another supplier.',
    'In Tversky’s original version the aspect is drawn at random, in proportion to its importance. Here the order is fixed so that you can follow the steps.',
  ],
  'rk-car': [
    'Six criteria in order of importance, turned into weights.',
    'Many sets of weights fit this order. ROC takes their average: for six criteria that gives 0.41, 0.24, 0.16, 0.10, 0.06, 0.03.',
    'Studies find ROC the most accurate of these simple rules on average. If two criteria are nearly equal in importance, though, it exaggerates the difference.',
  ],
  'rk-flat': [
    'Another formula for the same ranking: weights proportional to 1, 1/2, 1/3, …',
    'The first criterion is worth twice the second and three times the third. The steps at the top are large, those at the bottom small.',
    'Compared with ROC, the last criteria keep more influence. If the five rules agree on the winner, the exact weights hardly matter.',
  ],
  'sw-car': [
    'Weights obtained by asking about concrete improvements.',
    '“From 42 000 to 24 000 dollars” is something you can imagine and compare with “from the worst to the best boot”. The scores 100, 80, 30 say how the improvements compare.',
    'People tend to give round numbers and to spread the scores too evenly. A cross-check with direct trade-offs shows how reliable they are.',
  ],
  'sw-range': [
    'The same criterion with a different range.',
    'If the strongest material reached only 400 MPa, the step from worst to best would be a third as large. It would be odd to value it as much as before.',
    'Many tools keep the weights fixed when alternatives are added or removed. With min–max scaling this silently changes what the weights mean.',
  ],
  'ow-energy': [
    'Weights calculated only from how unevenly the numbers are distributed.',
    'CO₂ varies by a factor of 75 and the capacity factor by much less. So the formula sees more information in CO₂.',
    'Add another very dirty source and the weight of CO₂ grows, although your values did not change. That is hard to defend in front of the people affected.',
  ],
  'ow-critic': [
    'Weights that reward criteria for telling you something the others do not.',
    'If two criteria always rise together, they largely measure the same thing, and each gets less. A criterion that goes against the rest gets more.',
    'That avoids double counting to some extent. It still says nothing about whether the criterion matters for your goal.',
  ],
  'bwm-car': [
    'Weights for six criteria from nine comparisons and a choice of best and worst.',
    'Each criterion is measured twice: from the top and from the bottom. The linear program looks for weights that violate none of the statements badly.',
    'A pure ranking of the criteria would be even less work. The comparisons additionally supply the distances.',
  ],
  'bwm-incons': [
    'Statements that cannot all be true at the same time.',
    'If A is three times B and B twice C, then A must be six times C and not eight. No weights satisfy all three, so a deviation remains.',
    'The method still returns weights. It is up to you to look at the ratio and to correct the statement you are least sure of.',
  ],
  'ahp-car': [
    'A decision broken down into small questions, always about just two things.',
    'Fifteen comparisons yield six weights. That is more than necessary, and the surplus balances out small errors and shows contradictions.',
    'The criteria are compared without a range (“price against safety”), which is just what swing weighting warns against. Say which differences you have in mind.',
  ],
  'ahp-site': [
    'Five possible sites for a wind farm, compared in pairs under one criterion.',
    'For criteria without numbers, such as acceptance by neighbours, pairwise judgments are often the only way. They become priorities through the same eigenvector.',
    'If measured values exist, use them instead. Asking people to estimate ratios that are known only adds errors.',
  ],
  'ahp-rr': [
    'A copy of an existing alternative is added, and the order of the others changes.',
    'In distributive mode the priorities under each criterion add up to 1. Two identical cars share what one had before, so it loses on all criteria where it was strong.',
    'Critics see this as a fatal flaw, defenders as realistic when scarcity matters. Ideal mode divides by the best and avoids the effect for copies.',
  ],
  'cons-car': [
    'Two judgments were reversed, so the matrix contradicts itself.',
    'For each judgment the method compares what was said with what the weights imply. The largest discrepancy points to the most likely mistake.',
    'Every correction changes the weights, and with them the next suspect. The algorithm only makes suggestions; changing judgments just to pass the test defeats the purpose.',
  ],
  'cons-alts': [
    'A typical input error: 1/5 instead of 5.',
    'One reversed entry contradicts all the chains that run through the two suppliers. It therefore produces a much larger deviation than an ordinary imprecision.',
    'With few items the error can spoil the weights so much that another judgment looks guilty. Always check the wording before changing the number.',
  ],
  'anp-car': [
    'Criteria rate the cars, and the cars in turn influence the weights of the criteria.',
    'If the leading cars stand out in safety, safety gets more weight. Raising to powers follows this influence through longer and longer chains until nothing changes.',
    'That can be the opposite of what you want: the options then help to set the standard by which they are judged.',
  ],
  'anp-strong': [
    'Feedback so strong that the options practically set the standards themselves.',
    'With β = 0.8 only a fifth of the influence comes from the original weights. The limit then mostly reflects the profile of the sites.',
    'Useful as a warning: a sophisticated method can bury the preferences of the decision maker. Compare with β = 0 to see how much of the result is yours.',
  ],
  'fahp-car': [
    'Each judgment becomes a range: “3” means somewhere between 2 and 4.',
    'The width is carried through to the weights. Triangles that hardly overlap indicate an order you can rely on.',
    'The same ± 1 is assumed for all judgments. In reality you are quite sure of some and unsure of others.',
  ],
  'fahp-wide': [
    'How vague may the judgments become before the ranking of the criteria is lost?',
    'With growing δ the triangles overlap, and the possibility that a lower criterion is really higher approaches 1. Then the order is no more than a guess.',
    '“Possibility 0.9” does not mean “probability 90%”. If you want probabilities, draw random judgments and count.',
  ],
  'mavt-car': [
    'What is an extra litre of boot worth? The answer depends on how many you already have.',
    'With ρ = 2.5 the first half of the range already gives 78% of the value. A medium boot therefore scores nearly as well as a large one.',
    'A straight line would be a choice too, and just as much in need of justification. The shape is found by asking, for example, for the level that is worth exactly half.',
  ],
  'mavt-energy': [
    'A value function that rewards only very low emissions.',
    'Convex means that the last steps count most. Gas removes 41% of the emissions between worst and best but gets only 20% of the value.',
    'A climate model would argue differently: every tonne avoided does the same good, so the line would be straight. The shape carries the policy.',
  ],
  'maut-car': [
    'Two properties that reinforce each other.',
    'With Σk = 0.5, “best on one, worst on the other” is worth little. Only the combination of both brings the full value, so balanced cars win.',
    'The additive model cannot express this. In that model, one good property always compensates for a bad one at the same rate.',
  ],
  'maut-subst': [
    'Two properties that can replace each other.',
    'Being excellent at one already gives most of the value, and the second adds little. An alternative with one clear strength therefore wins against a balanced one.',
    'Two safeguards against the same failure behave like this. Which case applies follows from questions about lotteries, not from the data.',
  ],
  'ut-wildcat': [
    'An oil well with 50% chance of loss, or a sure sale of the rights.',
    'Drilling brings 20 on average, the sale 15. But the loss of 70 weighs more than the average shows, so a cautious person sells.',
    'A large company with a hundred such wells should drill, because the risks average out. The right γ depends on how much the stake matters relative to your wealth.',
  ],
  'ut-invest': [
    'Four investments and an investor whose caution you can adjust.',
    'γ = 0 looks only at the average and takes gold, although its result ranges from −2% to 28%. With growing γ bad years count more, and bonds overtake.',
    'Realistic values for γ are about 1 to 5. The probabilities are assumed to be known here, which is the weakest point for shares.',
  ],
  'ut-cpt': [
    'A launch decision seen through human psychology instead of expected values.',
    'A loss hurts about twice as much as an equal gain pleases. So the option with a possible loss appears worse than it is on average.',
    'The reference point decides what counts as a loss. The same figures, presented differently, lead to another choice. That is framing, and advisers should know about it.',
  ],
  'pr-car': [
    'Five cars compared in pairs, then drawn as a map.',
    'Cars that lie close together have similar profiles. Criteria pointing in the same direction agree, opposite ones conflict. The red stick is the weighted compromise.',
    'A map in two or three dimensions loses information. The percentage shown says how much is preserved; below about 70% be careful with conclusions.',
  ],
  'pr-energy': [
    'A preference function without sharp thresholds.',
    '`P(d) = 1 − e^{−d²/2s²}` for a difference d: almost zero for tiny differences, close to 1 for large ones, with s as the turning point.',
    'Smooth functions avoid jumps, since a small measuring error never changes much. In exchange, s is harder to explain than “from here on it matters”.',
  ],
  'pr-flows': [
    'The profile of each supplier, criterion by criterion.',
    'Up means better than most of the others here, down means worse. You see where a supplier earns its rank and where it is vulnerable.',
    'The bars are relative to this group. A supplier may be “good” here and poor by the standards of the industry.',
  ],
  'el1-car': [
    'A vote among the criteria: is there a sufficient majority for “at least as good”?',
    '60% of the weight must agree and no criterion may protest loudly. If both hold in one direction only, there is an arrow; otherwise the pair stays incomparable.',
    'The kernel is a short list and not a ranking. Two cars in it are not equally good; there is simply no strong enough argument for either.',
  ],
  'el1-strict': [
    'Very strict conditions for claiming that one site is better than another.',
    'With 80% agreement and hardly any objection allowed, no claim succeeds. As you loosen the thresholds, more and more arrows appear.',
    'An empty graph is an honest answer: the data do not support a clear preference. Methods with a total score never tell you that.',
  ],
  'el1-cycle': [
    'A outranks B, B outranks C, C outranks A.',
    'With a majority threshold of 50% different majorities can support each arrow. That is the Condorcet paradox with criteria instead of voters.',
    'In practice the cars in a cycle are treated as equivalent, or the threshold is raised. The cycle is not an arithmetical error.',
  ],
  'el3-supplier': [
    'Suppliers compared with tolerance for small differences.',
    'Differences under 5% of the range do not count and those over 35% count fully. A deficit of 60% on one criterion blocks the claim entirely.',
    'If the two distillations put a supplier in very different places, it is hard to compare: strong in some ways, weak in others. That is information, not a defect.',
  ],
  'el3-veto': [
    'One criterion gets the right to say no.',
    'As soon as a source emits far more than its rival, the credibility of “at least as good” falls to zero, whatever its price.',
    'A veto expresses that some disadvantages cannot be bought off. A weighted sum cannot do that, however large you make the weight.',
  ],
  'tri-supplier': [
    'Sorting instead of ranking: does this supplier meet our standard?',
    'Two profiles describe the boundaries between the three categories. Each supplier is measured only against them, like an exam with fixed pass marks.',
    'So all may pass, or none. If you need exactly three suppliers, this is the wrong method.',
  ],
  'tri-lambda': [
    'How large must the agreement be before a branch may enter a category?',
    'λ is the share of the weight that has to support it. Raising it makes the pessimistic rule stricter, so branches slip down.',
    'The optimistic rule moves the other way. A large gap between the two shows which branches have an uneven profile.',
  ],
  'wsm-car': [
    'The method almost everybody uses in a spreadsheet.',
    'Each layer of a column is weight times normalised value. You see at once which criteria support a car.',
    'If the ranking changes with the normalisation, it was not a property of the cars but of your formula. That is a warning sign and not a detail.',
  ],
  'wsm-zero': [
    'Materials with one serious weakness, judged by two kinds of average.',
    'In a sum a low value costs only its own share. In a product it scales down the whole result; a zero makes everything zero.',
    'Neither is correct in general. The product suits cases in which each property is indispensable, the sum those in which strengths can compensate.',
  ],
  'top-car': [
    'Each car is a point, and so are the best and the worst imaginable car.',
    'The closeness C compares the two distances. A car right at the ideal would get 1, one at the anti-ideal 0.',
    'The two distances do not always favour the same car. TOPSIS combines them by a formula with no deeper justification than being plausible.',
  ],
  'top-energy': [
    'Which source of electricity is nearest to a perfect one that does not exist?',
    'The ideal combines the lowest cost, the lowest emissions and the highest reliability, each from a different source.',
    'Euclidean distance punishes one large deviation more than several small ones. Wind and coal can also be equally far away for quite different reasons, and C does not show that.',
  ],
  'vik-car': [
    'Looking for a car that is good overall and has no serious flaw.',
    'S adds up all shortfalls, R looks at the worst one only. A car with a low S and a high R would be good on average but bad in one respect.',
    'If one of the two conditions fails, VIKOR names several cars. That is more honest than a winner by a hair’s breadth.',
  ],
  'vik-v': [
    'The same decision with emphasis on the total.',
    'At v = 0.9 a single bad point hardly counts, at v near 0 it decides everything. Here High Plateau leads either way, but the site that comes closest to it changes.',
    'v expresses an attitude: does the majority of the criteria rule, or should no one be badly off? Fix it before you look at the result.',
  ],
  'more-edas': [
    'Better or worse than the average supplier, and by how much?',
    'The average is a more natural reference than an ideal that nobody reaches. Distances above and below are weighted and scaled separately.',
    'A new, very weak supplier lowers the average and makes all others look better. Whether their order changes as well has to be checked.',
  ],
  'more-gra': [
    'How similar is the profile of a material to a perfect one?',
    'On each criterion the deviation is turned into a grade between about 1/3 and 1, and the grades are averaged. Large deviations hardly make a further difference.',
    'The constant ζ = 0.5 is tradition. The name “grey” refers to incomplete information, although the formula itself does not contain any uncertainty.',
  ],
  'cmp-car': [
    'The same car data passed through sixteen procedures.',
    'Where all put the same car first, the choice does not depend on the method. Where they disagree, the profiles are so different that the way of compensating decides.',
    'Do not choose the method after seeing the results. Ask first whether weaknesses may be compensated, and that already excludes half of them.',
  ],
  'cmp-tau': [
    'A table of how similarly the methods rank.',
    'Methods with the same idea, such as distance from an ideal, form blocks. Outliers usually treat costs or extreme values differently.',
    'With few alternatives τ jumps in large steps: for six, a single swapped pair makes a difference of 0.13. So do not read too much into small differences.',
  ],
  'ign-invest': [
    'Four investments and no idea how likely a good year is.',
    'Maximin looks only at the worst outcome of each and takes the best of these. Everything that could go well is ignored.',
    'The rule assumes in effect that the world is against you. That is sensible against an opponent, and too gloomy for the weather or the stock market.',
  ],
  'ign-hurwicz': [
    'A dial between pessimism and optimism.',
    'Each investment gives a straight line in α, from its worst to its best result. The highest line wins, and the choice switches where lines cross.',
    'Only the extremes count. An investment that is good in nine out of ten states and bad in one looks the same as the reverse.',
  ],
  'ign-news': [
    'How many newspapers should be ordered if the demand is unknown?',
    'Regret measures what you missed compared with the best decision in hindsight. Too many and too few both hurt, so a middle quantity comes out.',
    'Regret depends on which actions are on the list. If an option nobody would choose is removed, the recommendation may still change.',
  ],
  'tree-wildcat': [
    'First decide whether to test, then whether to drill, knowing the result.',
    'Working backwards, you know at each point what you would do later. So the value of the test already contains the right reaction to each result.',
    'The strategy is a plan with conditions: “test; if there is no structure sell, otherwise drill”. A single recommendation such as “drill” would be incomplete.',
  ],
  'tree-court': [
    'A dispute with three ways out: accept, mediate or sue.',
    'The averages of settlement and mediation are almost equal. The difference lies in the spread, and the risk profile shows it better than any average.',
    'The probabilities come from the lawyers’ estimate. A shift of a few percentage points would reverse the narrow lead, so test it.',
  ],
  'tree-averse': [
    'The same dispute for someone who cannot afford a loss.',
    'Each gamble is replaced by the sure amount that is worth the same to the person. The wider the spread, the larger the deduction.',
    'The deduction grows about like variance/(2R). With R twice as large it halves, and mediation comes out ahead again.',
  ],
  'voi-wildcat': [
    'Would a seismic test for 10 improve the decision enough?',
    'Without a test drilling is best, worth 20. With the test you would sell after “no structure” and drill otherwise, which gives about 38.7. The difference of about 18.7 exceeds the cost.',
    'Perfect information would be worth 42.5. No test, however good, may cost more than that.',
  ],
  'voi-acc': [
    'A market test whose reliability you can adjust.',
    'As long as you would launch after a bad result too, the test changes nothing and is worth nothing. Only above a certain accuracy does it have an effect.',
    'So “more data” is not a goal in itself. Before any study, ask which result would lead you to act differently.',
  ],
  'fmea-joint': [
    'Eight ways in which a bolted flange with a gasket can fail.',
    'Each cause gets three ratings. A common cause that is hard to detect may rank ahead of a severe but rare one.',
    'Improve severity and occurrence first, through the design. Better inspection lowers D but does not remove the failure.',
  ],
  'fmea-web': [
    'The release of a web service, after protective measures.',
    'Backups and tests lower the probability and improve detection. The severity of data loss remains 10, since it would be just as bad if it happened.',
    'That is why there is a rule for severity in addition to the RPN limit. A low product must not hide a catastrophic failure.',
  ],
  'sen-car': [
    'How much would your priorities have to change for another car to win?',
    'The triangle shows all divisions of the joint weight among three criteria, each colour being a winner. If your point is well inside an area, the choice is safe.',
    'Areas assume that all weights are equally plausible. A large area far from your point is of no importance to you.',
  ],
  'sen-energy': [
    'Does onshore wind win only because of the weight given to CO₂?',
    'Lowering the weight of CO₂ makes the cost count more, and at some value the leader changes. The distance from the current weight measures the robustness.',
    'TOPSIS is not linear in the weights, so the curves are bent. Under another method the change occurs at another point.',
  ],
  'tor-supplier': [
    'Which numbers in the supplier table deserve a second look?',
    'Wide bars belong to inputs that act through a large weight. Only those reaching the red wall can change the choice by themselves.',
    'Effort in data collection should go to the top of the diagram. The bottom bars can be off without any consequence.',
  ],
  'tor-flat': [
    'How wrong may the estimates be before another flat is better?',
    'Increase the swing and watch when the first bar crosses zero. That percentage is your safety margin.',
    'It applies to single errors. If rent and travel time are both underestimated, the decision can flip earlier.',
  ],
  'smaa-car': [
    'The importance of the criteria is known only as an order. What follows from that?',
    'Thousands of weight sets that respect the order are drawn, and the values vary by ±5%. If a car wins in nearly all of them, exact weights are unnecessary.',
    'The method turns the question around: not “which car is best?” but “what would you have to believe for this car to be best?”.',
  ],
  'smaa-free': [
    'No statement about priorities at all.',
    'Sites that never win even so can be removed, because no preferences would justify them. For the others you see what kind of person would choose them.',
    'With complete freedom, extreme alternatives do well, since weights near a corner of the simplex favour them. An order of the criteria quickly narrows this down.',
  ],
  'vote-capital': [
    'Four cities in Tennessee vote for the capital, each preferring what is nearest.',
    'Memphis has the most first places (42%) but is last for everybody else. Nashville beats every other city head to head, yet drops out early under instant runoff, so Knoxville wins.',
    'No votes were changed, only the counting rule. “The will of the voters” is not defined without a rule.',
  ],
  'vote-five': [
    'Fifty-five ballots constructed so that each rule elects somebody else.',
    'Plurality sees only first places, runoffs also second choices, Borda all ranks, and Condorcet the pairwise duels. Each uses different information from the same ballots.',
    'Such extreme cases are rare. In real elections the rules often agree, and the dispute is about the close cases.',
  ],
  'vote-cycle': [
    'Three voters, three candidates, and no winner.',
    'Each voter has a clear order, but the majority does not: A before B, B before C, C before A. Whoever is chosen, two of three would prefer somebody else.',
    'The order of the votes on the agenda then decides the result. For random preferences the paradox becomes more frequent with more candidates.',
  ],
  'grp-family': [
    'Four family members with different favourites, and a result that was nobody’s first choice.',
    'The Sedan has no serious weakness for anyone. If weights are averaged, extreme wishes balance out and a compromise moves up.',
    'Whether a common second choice is a good solution is up to the family. It is acceptable to all and exciting to none.',
  ],
  'grp-board': [
    'Four departments, one with double weight, and a result that depends on the type of average.',
    'The arithmetic mean gives extreme weights more influence, the geometric mean dampens them. When the race is close, that is enough for another winner.',
    'Agree on the rule before looking at the numbers. Otherwise the debate about the average is a debate about the supplier in disguise.',
  ],
  'game-pd': [
    'Two people who cannot make binding agreements.',
    'For each of them, defecting is better in both columns, regardless of the other. So both defect and both do worse than if they had cooperated.',
    'If the game is repeated without a fixed end, cooperation can be an equilibrium. The single game does not prove that people are selfish.',
  ],
  'game-dom': [
    'Solving a game by deleting actions no reasonable player would choose.',
    'An action that is worse against every reply can go. In the smaller game, further actions may become dominated.',
    'For strict dominance the order of deletion does not matter; for weak dominance it may. In most games nothing is dominated, and you need equilibria.',
  ],
  'game-ads': [
    'Two competitors whose gains and losses cancel exactly.',
    'Whoever is predictable is exploited. So both mix, and with probabilities that make the other indifferent between the actions.',
    'Your own mixture therefore depends on the payoffs of the opponent, not on your own preferences. This often surprises people.',
  ],
  'game-bos': [
    'Two people want to spend the evening together but prefer different places.',
    'Both meeting points are equilibria, since nobody wants to go alone. In the mixed equilibrium they often miss each other, and both do worse than in either pure one.',
    'The problem is coordination and not conflict. A simple convention or a phone call helps more than strategy.',
  ],
  'dem-barriers': [
    'What stands in the way of a new technology, and which obstacles produce the others?',
    'A obstructs B, B obstructs C: such chains are added up, with each longer chain counting less. High on the map are the drivers, low the symptoms.',
    'Starting with causes sounds obvious, but they may be the hardest to change. Combine influence with feasibility.',
  ],
  'dem-delays': [
    'Reasons for delays in projects, as a matrix of total influences.',
    'A cell contains the direct influence and all detours. A factor with few direct effects can therefore still be powerful.',
    'The threshold for drawing arrows is a matter of taste. A lower one shows more connections and makes the map unreadable.',
  ],
  'dea-bank': [
    'Ten branches of a bank, compared without fixing the value of a loan or a transaction.',
    'Each branch may choose the weights that suit it best. If it is still beaten by a mix of others, that is a strong argument.',
    'θ = 0.8 means that the peers manage the same with 80% of the resources. Whether that is attainable depends on whether they are really comparable.',
  ],
  'dea-bcc': [
    'Is a branch inefficient, or just the wrong size?',
    'CCR assumes that half the input can give half the output. BCC drops this and compares only with mixtures of similar size.',
    'The smallest and the largest unit are easily efficient under BCC because nobody is comparable. That is not praise.',
  ],
  'port-rnd': [
    'Ten research projects and money for 40% of the total cost.',
    'Going down the list by value per dollar, a gap may remain into which nothing fits. The optimum fills it by exchanging projects.',
    'The gain over the simple list can be small or large: here it is 9.6% at this budget and nothing at 42%. The list is easier to explain, but more money can also change which projects fill its gaps.',
  ],
  'port-npv': [
    'The same choice when only money counts.',
    'Compare the portfolio with the one for the multi-criteria score. Projects that differ between them are where strategy and return disagree.',
    'With a changing budget the optimum can jump: a project drops out although there is more money. That is correct mathematically and hard to explain in a meeting.',
  ],
};
const XPL_TOPICS = {
  'values': [
    'For a benefit criterion: linear `r = x/x_{max}`, min–max `r = (x − x_{min})/(x_{max} − x_{min})`, vector `r = x/√(Σ x²)`. For a cost: `x_{min}/x` or `(x_{max} − x)/(x_{max} − x_{min})`. Here x is the raw value and r the normalised one.',
    'Normalising is not neutral. It sets how much a difference counts, and min–max values change for everybody when an extreme alternative is added or removed.',
  ],
  'dominance': [
    'a dominates b if `v_j(a) ≥ v_j(b)` for all criteria j, with at least one strict. A dominated alternative can never beat its dominator in a weighted sum with positive weights. Not every efficient alternative can win a weighted sum: those in a dent of the frontier cannot.',
    'Dominance needs only the direction of each criterion. The more criteria there are, the rarer it becomes, until almost everything is efficient.',
  ],
  'screen': [
    'Conjunctive: keep a if `x_j(a)` meets the cut-off for every j. Disjunctive: for at least one j. Lexicographic: compare on the most important criterion, go to the next only for a tie. With a tolerance, the lexicographic rule can produce cycles.',
    'Cut-offs treat a near miss like a disaster: 1 805 instead of 1 800 is out. They save effort and are risky as a final decision.',
  ],
  'ranks': [
    'For n criteria, with rank r (1 = most important): ROC `w_r = (1/n) Σ_{k=r}^{n} 1/k`; rank sum `w_r = 2(n + 1 − r)/(n(n + 1))`; reciprocal `w_r = (1/r)/Σ_k (1/k)`.',
    'Ranking the criteria is the only input. How far apart they are is supplied by the formula, and not by you.',
  ],
  'swing': [
    'In an additive model `V = Σ w_j v_j`, the weight `w_j` is by definition the value of moving criterion j from worst to best. So `w_j = s_j/Σ s`, with `s_j` the score of the swing. If a range changes, the weight must change as well.',
    '“How important is safety?” has no answer without a range. Asking it anyway is the commonest error in practical weighting.',
  ],
  'objw': [
    'Entropy: `p_{ij} = x_{ij}/Σ_i x_{ij}`, `E_j = −(1/ln m) Σ_i p_{ij} ln p_{ij}`, `w_j ∝ 1 − E_j`, for m alternatives. CRITIC: `w_j ∝ s_j Σ_k (1 − r_{jk})`, with s the standard deviation of the normalised column and r the correlation.',
    '“Objective” means only that nobody was asked. That large differences deserve large weights is itself a value judgement, and often a wrong one.',
  ],
  'bwm': [
    'With `a_{Bj}` = best over j and `a_{jW}` = j over worst, perfect consistency means `a_{Bj} · a_{jW} = a_{BW}` for all j. The program minimises the largest deviation ξ. Consistency ratio: ξ* divided by a tabulated maximum for the given `a_{BW}`.',
    'Fewer comparisons means less effort, but also less redundancy for discovering mistakes. The choice of best and worst has a strong influence.',
  ],
  'ahp': [
    'Judgments `a_{ij} ≈ w_i/w_j` with `a_{ji} = 1/a_{ij}`. The priorities solve `Aw = λ_{max} w`, scaled so that they add up to 1. Global priority: `P(a) = Σ_j w_j p_j(a)`, with p the local priorities.',
    'The scale 1 to 9 is an assumption: “moderately more important” is translated as 3. The number of comparisons grows quadratically, and adding alternatives can change the order.',
  ],
  'ahpcons': [
    '`CI = (λ_{max} − n)/(n − 1)`, `CR = CI/RI`, with RI the mean CI of random matrices (0.58 for n = 3, 1.24 for n = 6). For a perfectly consistent matrix `λ_{max} = n` and `a_{ik} = a_{ij} a_{jk}` for all i, j, k.',
    'Consistent does not mean correct. A low CR shows that the judgments fit together, not that they reflect what you want.',
  ],
  'anp': [
    'A supermatrix W whose columns add up to 1. If it is irreducible and aperiodic, `W^k` converges to a matrix with identical columns, the stationary distribution of a Markov chain. PageRank is the same calculation.',
    'The feedback strength β and the zeros in the network are judgements too. With many links the number of questions grows quickly, and their meaning becomes hard to explain.',
  ],
  'fahp': [
    'For triangular numbers: `(l₁, m₁, u₁) ⊗ (l₂, m₂, u₂) ≈ (l₁l₂, m₁m₂, u₁u₂)`. Buckley: `r_i = (Π_j a_{ij})^{1/n}`, `w_i = r_i ⊘ Σ r`, where dividing uses the largest sum for the lower end and the smallest for the upper.',
    'Saaty rejected fuzzy AHP because judgments are already imprecise. The triangles are not probabilities, and they come out wider than the real uncertainty, since interval arithmetic assumes the worst everywhere.',
  ],
  'mavt': [
    '`v_j(x) = (1 − e^{−ρz})/(1 − e^{−ρ})`, with z the position between worst (0) and best (1) and ρ the shape: ρ > 0 concave, ρ < 0 convex, ρ → 0 a straight line. The additive form requires that preferences on some criteria do not depend on the level of the others.',
    'Value functions describe preferences without risk. Under uncertainty you need utilities, which can have a different shape.',
  ],
  'maut': [
    'For two attributes: `U = k₁u₁ + k₂u₂ + k k₁k₂u₁u₂` with `1 + k = (1 + kk₁)(1 + kk₂)`. If `Σk_i = 1`, then `k = 0` and the form is additive; `Σk_i < 1` gives `k > 0`, `Σk_i > 1` gives `−1 < k < 0`.',
    'Utility independence must be checked: does your attitude to risk on price stay the same whatever the level of safety? It often fails, and then neither form is right.',
  ],
  'utility': [
    'CRRA utility: `u(x) = x^{1−γ}/(1 − γ)`, and `ln x` for γ = 1. Certainty equivalent: `u(CE) = E[u(X)]`; risk premium `E[X] − CE`. Prospect theory: `v(x) = x^α` for gains, `−λ(−x)^α` for losses, with small probabilities overweighted.',
    'Expected utility says how a consistent person should choose, prospect theory how people do choose. Using the second as advice confuses the two.',
  ],
  'promethee': [
    '`π(a, b) = Σ w_j P_j(a, b)`; `φ⁺(a) = (1/(n − 1)) Σ_b π(a, b)`, `φ⁻(a) = (1/(n − 1)) Σ_b π(b, a)`, `φ = φ⁺ − φ⁻`. P is the preference function with values from 0 to 1 and n the number of alternatives.',
    'The thresholds q and p have a concrete meaning in the units of the criterion and must be chosen. As in AHP, adding an alternative can change the order of the others.',
  ],
  'electre1': [
    '`C(a, b)` = sum of the weights of criteria on which a is at least as good as b. `D(a, b)` = the largest shortfall of a relative to b, as a share of the range. a outranks b if `C ≥ ĉ` and `D ≤ d̂`. Kernel: no member outranks another, and every outsider is outranked by a member.',
    'Weights are votes here, not exchange rates, so they do not depend on ranges. The thresholds ĉ and d̂ are conventions, and the kernel can change with them.',
  ],
  'electre3': [
    'Partial concordance `c_j` rises from 0 to 1 as the disadvantage shrinks from p to q; discordance `d_j` rises from 0 to 1 between p and v. `σ(a, b) = C(a, b) · Π_{d_j > C} (1 − d_j)/(1 − C)`, the product running over criteria with `d_j > C(a, b)`.',
    'Three thresholds per criterion are a lot to ask. The distillation procedure is hard to explain, and small changes can have surprising effects on the ranking.',
  ],
  'etri': [
    'a is assigned by comparison with profiles `b₁, b₂, …`: a outranks `b_h` if `σ(a, b_h) ≥ λ`. Pessimistic rule: go down from the top and stop at the first profile that a outranks.',
    'The profiles are the decision and must be set in advance. If the two rules give different categories, the alternative is incomparable with a profile.',
  ],
  'wsm': [
    'WSM: `V = Σ w_j r_j`. WPM: `V = Π x_j^{w_j}` (costs with a negative exponent). WASPAS: `λV_{WSM} + (1 − λ)V_{WPM}`. In the WPM a change of units multiplies all scores by the same factor, so the order remains.',
    'The sum assumes constant trade-offs: one unit more on j is always worth the same amount on k. That is exactly what needs checking before you use it.',
  ],
  'topsis': [
    '`v_{ij} = w_j x_{ij}/√(Σ_i x_{ij}²)`; `d⁺_i = √(Σ_j (v_{ij} − v⁺_j)²)`, `d⁻` likewise with the worst values; `C_i = d⁻_i/(d⁺_i + d⁻_i)`.',
    'Ideal and anti-ideal come from the alternatives present. Adding a poor option moves the anti-ideal and can change the order of the good ones.',
  ],
  'vikor': [
    '`S = Σ w_j d_j`, `R = max_j w_j d_j`, with `d_j = (best − x)/(best − worst)`. `Q = v(S − S*)/(S⁻ − S*) + (1 − v)(R − R*)/(R⁻ − R*)`, where * marks the smallest and ⁻ the largest value. Required advantage: `1/(n − 1)` for n alternatives.',
    'v is the weight of the total against the worst single point. The required advantage depends only on the number of alternatives, which is a convention.',
  ],
  'more': [
    'EDAS measures positive and negative distance from the average; MABAC distance from the geometric mean; CODAS Euclidean and, for near ties, taxicab distance from the worst; ARAS the ratio to an added best alternative. Grey analysis: `ξ = (Δ_{min} + ζΔ_{max})/(Δ + ζΔ_{max})`, usually ζ = 0.5.',
    'Most of these methods have no axiomatic basis: nobody has shown which preferences they represent. Agreement among similar formulas is weak evidence.',
  ],
  'compare': [
    'Kendall: `τ = (concordant − discordant pairs)/(n(n − 1)/2)`, from −1 (reversed) to 1 (identical). Borda: points for each rank, added over all methods.',
    'Sixteen methods are not sixteen independent opinions; many share the same normalisation and weights. The consensus is a summary, not a proof.',
  ],
  'ignorance': [
    'With payoffs `x(a, s)`: maximin `max_a min_s x`; Hurwicz `max_a [α max_s x + (1 − α) min_s x]`; regret `r(a, s) = max_{a′} x(a′, s) − x(a, s)`, choose `min_a max_s r`; Laplace the largest mean.',
    'Total ignorance is rare. Usually one can at least give an order or a range of probabilities, and that is better than pretending to know nothing.',
  ],
  'dtree': [
    'Roll back: at chance nodes `V = Σ p_i V_i`, at decision nodes `V = max V_i`. With exponential utility `u(x) = 1 − e^{−x/R}` the certainty equivalent is `CE = −R ln Σ p_i e^{−x_i/R}`, with R the risk tolerance.',
    'Trees grow exponentially with the number of stages. For long sequences one uses influence diagrams or dynamic programming.',
  ],
  'voi': [
    '`EVPI = Σ_s p(s) max_a x(a, s) − max_a Σ_s p(s) x(a, s)`. `EVSI = Σ_t p(t) max_a E[x(a) | t] − max_a E[x(a)]` with t the test results. Always `0 ≤ EVSI ≤ EVPI` (before costs, without risk aversion).',
    'Only effects on this one decision count. Knowledge you can use again later, or that calms people down, is not included.',
  ],
  'fmea': [
    '`RPN = S · O · D`, from 1 to 1000. Only 120 of the 1000 numbers occur. 9 · 2 · 2 = 36 and 2 · 9 · 2 = 36 count the same, although one failure is dangerous and the other a nuisance.',
    'The ratings are ranks: 8 is not twice as bad as 4. Products of ranks have no clear meaning, and therefore an RPN of 100 is not a natural limit.',
  ],
  'wsens': [
    'If `w_j` is changed to `w_j′`, the others are scaled by `(1 − w_j′)/(1 − w_j)`. In a weighted sum each score is then a straight line in `w_j′`, and rankings change where lines cross.',
    'One at a time does not find combined changes. A choice may be stable against each weight separately and still flip when two move together slightly.',
  ],
  'tornado': [
    'Bar of input i: `[f(…, low_i, …), f(…, high_i, …)]`, all others at the base value. Here f is the lead of the winner over the best other alternative; a zero crossing means a different choice.',
    'The same ±20% is assumed everywhere. In reality some values are known to within 1% and others only to within a factor of two; use real ranges for a real decision.',
  ],
  'smaa': [
    '`b_i^r` = share of the samples in which alternative i has rank r. The standard error of a share p from N samples is `√(p(1 − p)/N)`, about 0.8 percentage points at most for N = 4000.',
    '“Any weights” is an assumption too: uniform over the simplex. An acceptability of 60% is not a probability of being right but a share of possible preferences.',
  ],
  'voting': [
    'Borda: `n − r` points for rank r among n candidates. Condorcet winner: beats every other in pairwise majority. Schulze compares strongest paths, Kemeny finds the ranking with the fewest disagreements (NP-hard in general).',
    'Voters are assumed to be honest. By Gibbard and Satterthwaite, every non-dictatorial rule that can elect any of three or more candidates sometimes rewards tactical voting.',
  ],
  'group': [
    'Geometric mean: `a_{ij}^G = Π_k (a_{ij}^k)^{α_k}`, with α the weight of member k. It keeps `a_{ji} = 1/a_{ij}`. Kendall: `W = 12S/(m²(n³ − n))` for m members and n alternatives, S the sum of squared deviations of the rank sums.',
    'Consensus here is a calculation: members move towards the mean by a fixed share. In real groups power, arguments and new information decide.',
  ],
  'games': [
    'Nash equilibrium: `u₁(x*, y*) ≥ u₁(x, y*)` for all x, and the same for player 2. Zero-sum: `max_x min_y x^T A y = min_y max_x x^T A y = v`, the value of the game. x and y are probabilities over the actions.',
    'Both know the payoffs and act rationally, and both know this of each other. Several equilibria are possible, and the theory often does not say which will occur.',
  ],
  'dematel': [
    '`N = X/s`, with X the matrix of direct influence and s its largest row sum (or column sum); `T = N(I − N)^{−1}`. `D_i` = row sum of T (influence given), `R_i` = column sum (influence received).',
    'The numbers are expert opinions on a scale from 0 to 4. “Cause” means “was rated as influential” here, not that an effect has been demonstrated.',
  ],
  'dea': [
    'CCR for unit o: minimise θ subject to `Σ λ_j x_j ≤ θx_o`, `Σ λ_j y_j ≥ y_o`, `λ ≥ 0`, with inputs x, outputs y and mixing weights λ. BCC adds `Σ λ_j = 1`. Scale efficiency = `θ_{CCR}/θ_{BCC}`.',
    'Efficient means only “not beaten by this group”. Measurement errors go directly into the frontier, and with few units and many criteria almost everyone is efficient.',
  ],
  'portfolio': [
    'Maximise `Σ v_i z_i` subject to `Σ c_i z_i ≤ B`, `z_i ∈ {0, 1}`: value v, cost c, budget B. Ranking by `v_i/c_i` is optimal if projects can be divided; otherwise it can miss, by less than the value of the first project that no longer fits.',
    'Values are assumed to add up. If projects help or replace each other or share staff, you need further constraints.',
  ],
};
