/* =====================================================================
   The history of each box of the family tree (Fig. 4) and of each topic (Fig. 5):
   one milestone = box, year, who, the work, the idea, and the topics it belongs to
   ===================================================================== */
const HIST = [];
const hm = (n, y, who, work, idea, t) => HIST.push({ n, y, who, work, idea, t: t || [], k: +(/\d{3,4}/.exec(y) || [0])[0], id: 'h' + HIST.length });

/* expected value */
hm('ev', '1654', 'Blaise Pascal and Pierre de Fermat', 'letters on the problem of points', 'How should the stakes of an interrupted game be shared? In proportion to what each player can expect to win: the first calculation of an expected value.', ['ignorance', 'dtree']);
hm('ev', '1657', 'Christiaan Huygens', 'De ratiociniis in ludo aleae', 'The first printed book on probability defines the value of a chance as its expectation.', ['dtree']);
hm('ev', '1670', 'Blaise Pascal', 'the wager, in the Pensées', 'A decision under uncertainty argued with a table of acts, states and payoffs: a finite stake against an infinite gain.', ['ignorance']);
hm('ev', '1713', 'Nicolaus Bernoulli', 'letter to Pierre de Montmort', 'The St Petersburg game: a coin is tossed until it shows heads and the prize doubles at every toss. Its expected value is infinite, yet nobody would pay much to play.', ['utility']);
hm('ev', '1921', 'Frank Knight', 'Risk, Uncertainty and Profit', 'Separates risk, where the odds are known, from uncertainty, where they are not: the line between expected value and the rules under ignorance.', ['ignorance']);

/* expected utility */
hm('eu', '1738', 'Daniel Bernoulli', 'Specimen theoriae novae de mensura sortis', 'A gain is worth less to the rich than to the poor: a logarithmic utility of money values the St Petersburg game at a few ducats. Gabriel Cramer had proposed a similar idea in a letter of 1728.', ['utility']);
hm('eu', '1944', 'John von Neumann and Oskar Morgenstern', 'Theory of Games and Economic Behavior', 'Axioms for choices between lotteries: whoever obeys them acts as if maximising expected utility, and utility can be measured with lotteries.', ['utility', 'maut']);
hm('eu', '1953', 'Maurice Allais', '“Le comportement de l’homme rationnel devant le risque”, Econometrica', 'The Allais paradox: most people’s choices between two pairs of lotteries break the independence axiom.', ['utility']);
hm('eu', '1954', 'Leonard J. Savage', 'The Foundations of Statistics', 'Subjective expected utility: both the probabilities and the utilities are read off a person’s preferences between acts.', ['utility']);
hm('eu', '1964', 'John W. Pratt; Kenneth Arrow (1965)', '“Risk aversion in the small and in the large”, Econometrica', 'The Arrow–Pratt measure of risk aversion, −u″/u′, and the risk premium: the expected value minus the certainty equivalent.', ['utility']);
hm('eu', '1979', 'Daniel Kahneman and Amos Tversky', '“Prospect theory: an analysis of decision under risk”, Econometrica', 'People judge gains and losses from a reference point, losses loom larger than gains, and probabilities are weighted. Cumulative prospect theory followed in 1992.', ['utility']);

/* rules under ignorance */
hm('ign', '1812', 'Pierre-Simon Laplace', 'Théorie analytique des probabilités', 'The principle of insufficient reason: with no ground to favour one state over another, treat them as equally likely. It becomes the Laplace rule.', ['ignorance']);
hm('ign', '1950', 'Abraham Wald', 'Statistical Decision Functions', 'Statistics as a game against nature: choose the act whose worst outcome is best (maximin).', ['ignorance']);
hm('ign', '1951', 'Leonid Hurwicz', 'Cowles Commission paper on decisions under ignorance', 'A weighted mix of the best and the worst outcome of each act, with a coefficient of optimism α.', ['ignorance']);
hm('ign', '1951', 'Leonard J. Savage', '“The theory of statistical decision”, Journal of the American Statistical Association', 'Minimax regret: judge an act by how much you could regret it once the state is known.', ['ignorance']);
hm('ign', '1954', 'John Milnor', '“Games against nature”', 'Lists reasonable properties for a rule under ignorance and shows that no rule has them all: each classical rule breaks at least one.', ['ignorance']);
hm('ign', '1957', 'R. Duncan Luce and Howard Raiffa', 'Games and Decisions', 'The standard comparison of the rules under ignorance and of their paradoxes.', ['ignorance', 'games']);
hm('ign', '1961', 'Daniel Ellsberg', '“Risk, ambiguity, and the Savage axioms”, Quarterly Journal of Economics', 'People prefer known odds to unknown ones (ambiguity aversion), one reason why cautious rules persist.', ['ignorance']);

/* game theory */
hm('game', '1713', 'James Waldegrave', 'letter on the card game le Her', 'The first known solution of a game in mixed strategies: randomise so that the opponent cannot exploit you.', ['games']);
hm('game', '1838', 'Antoine Augustin Cournot', 'Recherches sur les principes mathématiques de la théorie des richesses', 'Two producers each choose a quantity given the other’s: an equilibrium of best responses, a century before Nash.', ['games']);
hm('game', '1928', 'John von Neumann', '“Zur Theorie der Gesellschaftsspiele”, Mathematische Annalen', 'The minimax theorem: every finite two-person zero-sum game has a value once mixed strategies are allowed.', ['games']);
hm('game', '1944', 'John von Neumann and Oskar Morgenstern', 'Theory of Games and Economic Behavior', 'Game theory becomes a field: zero-sum games, coalitions, and expected utility as its measure of payoff.', ['games']);
hm('game', '1950', 'John Nash', '“Equilibrium points in n-person games”, PNAS', 'Every finite game has an equilibrium, possibly in mixed strategies, where nobody gains by changing strategy alone.', ['games']);
hm('game', '1950', 'Merrill Flood and Melvin Dresher; Albert Tucker', 'an experiment at RAND, and the story of two prisoners', 'The prisoner’s dilemma: choices that are rational for each player leave both worse off.', ['games']);
hm('game', '1951', 'George Dantzig; David Gale, Harold Kuhn and Albert Tucker', 'in Activity Analysis of Production and Allocation', 'Zero-sum games and linear programs are equivalent: the value of a game is the optimum of a linear program.', ['games']);
hm('game', '1994', 'John Nash, John Harsanyi and Reinhard Selten', 'Nobel memorial prize in economics', 'For equilibrium analysis, including Selten’s refinements (1965, 1975) and Harsanyi’s games of incomplete information (1967–1968).', ['games']);

/* decision trees and decision analysis */
hm('dt', '1960', 'C. Jackson Grayson', 'Decisions under Uncertainty: Drilling Decisions by Oil and Gas Operators', 'Probabilities, expected values and utility curves taken to oil wildcatters: the origin of the classic wildcat example.', ['dtree', 'voi']);
hm('dt', '1961', 'Howard Raiffa and Robert Schlaifer', 'Applied Statistical Decision Theory', 'Decision trees solved by averaging out at chance nodes and folding back at decision nodes, and the analysis of experiments before they are run.', ['dtree']);
hm('dt', '1964', 'John F. Magee', '“Decision trees for decision making”, Harvard Business Review', 'Brings decision trees to managers: a capital investment drawn as a tree of choices and chances.', ['dtree']);
hm('dt', '1966', 'Ronald A. Howard', '“Decision analysis: applied decision theory”', 'Names the field: decision analysis as an engineering discipline for real decisions.', ['dtree']);
hm('dt', '1968', 'Howard Raiffa', 'Decision Analysis: Introductory Lectures on Choices under Uncertainty', 'The classic text: decision trees, risk profiles, utility and the value of information.', ['dtree', 'utility']);
hm('dt', '1981', 'Ronald A. Howard and James E. Matheson', '“Influence diagrams”', 'A compact picture of decisions, uncertainties and values, equivalent to a decision tree but without its exponential growth.', ['dtree']);

/* value of information */
hm('voi', '1763', 'Thomas Bayes, published by Richard Price', '“An essay towards solving a problem in the doctrine of chances”', 'Bayes’ rule: how evidence should revise probabilities.', ['voi']);
hm('voi', '1959', 'Robert Schlaifer', 'Probability and Statistics for Business Decisions', 'Bayesian decision theory for managers, including what a sample is worth before it is taken.', ['voi']);
hm('voi', '1961', 'Howard Raiffa and Robert Schlaifer', 'Applied Statistical Decision Theory', 'The expected value of perfect information (EVPI) and of sample information (EVSI), computed before the test: preposterior analysis.', ['voi']);
hm('voi', '1966', 'Ronald A. Howard', '“Information value theory”, IEEE Transactions on Systems Science and Cybernetics', 'The clairvoyant: the most it is worth paying to learn the outcome of an uncertainty before deciding.', ['voi']);
hm('voi', '1999', 'Karl Claxton', '“The irrelevance of inference”, Journal of Health Economics', 'Value of information decides which medical research is worth funding: collect data only where it could change a decision.', ['voi']);

/* multi-attribute utility */
hm('maut', '1965', 'Peter C. Fishburn', '“Independence in utility theory with whole product sets”, Operations Research', 'Conditions under which a utility over several attributes is a sum of utilities of single attributes.', ['maut']);
hm('maut', '1972', 'Richard de Neufville and Ralph Keeney', 'the new airport for Mexico City', 'A multi-attribute utility study for a national decision: where to build the airport, judged on cost, capacity, safety, noise and access.', ['maut']);
hm('maut', '1974', 'Ralph L. Keeney', '“Multiplicative utility functions”, Operations Research', 'Under mutual utility independence, 1 + K·U = Π(1 + K kᵢuᵢ): one extra constant K captures how the attributes interact.', ['maut']);
hm('maut', '1976', 'Ralph Keeney and Howard Raiffa', 'Decisions with Multiple Objectives: Preferences and Value Tradeoffs', 'The standard reference: independence conditions, additive and multiplicative forms, and how to assess them in practice.', ['maut', 'mavt']);
hm('maut', '1992', 'Ralph L. Keeney', 'Value-Focused Thinking', 'Start from objectives, not from the alternatives at hand, and use the objectives to create better alternatives.', ['maut', 'values']);

/* dominance and structuring */
hm('par', '1881', 'Francis Ysidro Edgeworth', 'Mathematical Psychics', 'The contract curve: the trades on which neither party can gain without the other losing.', ['dominance']);
hm('par', '1906', 'Vilfredo Pareto', 'Manuale di economia politica', 'A state is optimal when nobody can be made better off without making somebody worse off: the idea behind dominance and the efficient set.', ['dominance']);
hm('par', '1951', 'Tjalling Koopmans', 'in Activity Analysis of Production and Allocation', 'Efficient points of production: Pareto’s idea applied to vectors of outputs, the efficient set.', ['dominance', 'dea']);
hm('par', '1972', 'James Cochrane and Milan Zeleny, organisers', 'conference on Multiple Criteria Decision Making, Columbia, South Carolina', 'The first meeting under the name of the field, multiple criteria decision making (MCDM); proceedings in 1973.', ['values', 'dominance']);
hm('par', '1998', 'John Hammond, Ralph Keeney and Howard Raiffa', '“Even swaps”, Harvard Business Review', 'Lay out the consequences table, drop dominated alternatives, then trade criteria off one swap at a time until the choice is clear.', ['values', 'dominance']);
hm('par', '1999', 'John Hammond, Ralph Keeney and Howard Raiffa', 'Smart Choices', 'PrOACT: Problem, Objectives, Alternatives, Consequences and Trade-offs, the steps of a good decision.', ['values']);

/* screening and satisficing */
hm('sat', '1955', 'Herbert A. Simon', '“A behavioral model of rational choice”, Quarterly Journal of Economics', 'People do not optimise: they search until an option meets their aspiration levels. Satisficing.', ['screen']);
hm('sat', '1956', 'Herbert A. Simon', '“Rational choice and the structure of the environment”, Psychological Review', 'Bounded rationality: simple rules work when they fit the environment they are used in.', ['screen']);
hm('sat', '1964', 'Robyn Dawes', '“Social selection based on multidimensional criteria”', 'Conjunctive screening (every cut-off must be met) and disjunctive screening (one is enough).', ['screen']);
hm('sat', '1972', 'Amos Tversky', '“Elimination by aspects”, Psychological Review', 'Pick an aspect with probability proportional to its importance and drop every option that lacks it, until one option is left.', ['screen']);
hm('sat', '1974', 'Peter C. Fishburn', '“Lexicographic orders, utilities and decision rules: a survey”, Management Science', 'The lexicographic rule: the most important criterion decides, and the next one only breaks ties.', ['screen']);
hm('sat', '1999', 'Gerd Gigerenzer, Peter Todd and the ABC Research Group', 'Simple Heuristics That Make Us Smart', 'Fast and frugal rules such as take-the-best can match weighted sums using far less information.', ['screen']);

/* weighted sum */
hm('wsm', '1772', 'Benjamin Franklin', 'letter to Joseph Priestley', '“Moral or prudential algebra”: list the pros and cons, strike out items of equal weight on both sides, and see where the balance lies.', ['wsm', 'values']);
hm('wsm', '1922', 'Percy W. Bridgman', 'Dimensional Analysis', 'Products of ratios raised to powers, the idea behind the weighted product model, which needs no common unit.', ['wsm']);
hm('wsm', '1954', 'C. West Churchman and Russell Ackoff', '“An approximate measure of value”, Journal of the Operations Research Society of America', 'A weighted sum of scores as a practical measure of the value of an outcome.', ['wsm']);
hm('wsm', '1967', 'Peter C. Fishburn', '“Methods of estimating additive utilities”, Management Science', 'Simple additive weighting (SAW) and ways of estimating its weights.', ['wsm']);
hm('wsm', '1969', 'David W. Miller and Martin K. Starr', 'Executive Decisions and Operations Research', 'The weighted product model for management decisions.', ['wsm']);
hm('wsm', '1998', 'Stelios Zanakis and co-authors', '“Multi-attribute decision making: a simulation comparison of select methods”, European Journal of Operational Research', 'Eight methods run on thousands of random problems: they often disagree, most of all when there are many alternatives.', ['compare']);
hm('wsm', '2000', 'Evangelos Triantaphyllou', 'Multi-Criteria Decision Making Methods: A Comparative Study', 'Rank reversals and disagreements between methods, and the decision-making paradox: which method should choose the method?', ['compare']);
hm('wsm', '2012', 'Edmundas Kazimieras Zavadskas and co-authors', '“Optimization of weighted aggregated sum product assessment”, Elektronika ir Elektrotechnika', 'WASPAS: a λ-blend of the weighted sum and the weighted product.', ['wsm']);

/* value functions */
hm('mavt', '1960', 'Gérard Debreu', '“Topological methods in cardinal utility theory”', 'When preferences between criteria are mutually independent, the value of the whole is a sum of values of its parts.', ['mavt']);
hm('mavt', '1964', 'R. Duncan Luce and John Tukey', '“Simultaneous conjoint measurement”, Journal of Mathematical Psychology', 'Interval scales for several attributes at once, from rankings alone.', ['mavt']);
hm('mavt', '1971', 'David Krantz, R. Duncan Luce, Patrick Suppes and Amos Tversky', 'Foundations of Measurement, vol. I', 'The axioms of additive conjoint measurement: when an additive value function exists.', ['mavt']);
hm('mavt', '1977', 'Ward Edwards', '“How to use multiattribute utility measurement for social decisionmaking”, IEEE Transactions on Systems, Man, and Cybernetics', 'SMART, the simple multi-attribute rating technique: value scores from 0 to 100 and judged weights.', ['mavt', 'swing']);
hm('mavt', '1979', 'James Dyer and Rakesh Sarin', '“Measurable multiattribute value functions”, Operations Research', 'Value functions that measure strength of preference without risk, separate from utility.', ['mavt']);

/* weights */
hm('wts', '1948', 'Claude Shannon', '“A mathematical theory of communication”', 'Entropy measures how much information a distribution carries: the base of entropy weights.', ['objw']);
hm('wts', '1981', 'William Stillwell, David Seaver and Ward Edwards', '“A comparison of weight approximation techniques in multiattribute utility decision making”', 'Rank-sum and rank-reciprocal weights computed from a ranking of the criteria alone.', ['ranks']);
hm('wts', '1981', 'Ching-Lai Hwang and Kwangsun Yoon', 'Multiple Attribute Decision Making', 'Entropy weights: a criterion on which the alternatives hardly differ tells them apart poorly and gets little weight.', ['objw']);
hm('wts', '1986', 'Detlof von Winterfeldt and Ward Edwards', 'Decision Analysis and Behavioral Research', 'Swing weights: weigh the move from the worst to the best level of each criterion, so that weights depend on the ranges.', ['swing']);
hm('wts', '1994', 'Ward Edwards and F. Hutton Barron', '“SMARTS and SMARTER”, Organizational Behavior and Human Decision Processes', 'SMARTER replaces judged weights with rank-order centroid weights.', ['ranks', 'swing']);
hm('wts', '1995', 'Danae Diakoulaki, George Mavrotas and Lefteris Papayannakis', '“Determining objective weights in multiple criteria problems: the CRITIC method”, Computers & Operations Research', 'Weight by contrast (standard deviation) and by conflict (low correlation with the other criteria).', ['objw']);
hm('wts', '1996', 'F. Hutton Barron and Bruce Barrett', '“Decision quality using ranked attribute weights”, Management Science', 'In simulations, rank-order centroid weights pick the same winner as the true weights most of the time.', ['ranks']);
hm('wts', '2002', 'Ralph L. Keeney', '“Common mistakes in making value trade-offs”, Operations Research', 'Asking “which criterion is more important?” without the ranges is the most common mistake in weighting.', ['swing']);

/* sensitivity */
hm('sens', 'c. 1980', 'Decision analysts at SRI International and Strategic Decisions Group', 'deterministic sensitivity analysis', 'Swing each input between a low and a high value and sort the bars by width, widest on top: the tornado diagram.', ['tornado']);
hm('sens', '1990', 'David Ríos Insua', 'Sensitivity Analysis in Multi-objective Decision Making', 'How far can the weights and values move before the best alternative changes?', ['wsens']);
hm('sens', '1992', 'Ted Eschenbach', '“Spiderplots versus tornado diagrams for sensitivity analysis”, Interfaces', 'When to show the swings as bars and when as lines.', ['tornado']);
hm('sens', '1995', 'Ivo Wolters and Bertrand Mareschal', '“Novel types of sensitivity analysis for additive MCDM methods”, European Journal of Operational Research', 'Stability intervals for weights and for the scores of single alternatives.', ['wsens']);
hm('sens', '1997', 'Evangelos Triantaphyllou and Alfonso Sánchez', '“A sensitivity analysis approach for some deterministic multi-criteria decision-making methods”, Decision Sciences', 'The smallest change of a weight that reverses a ranking, and the most critical criterion.', ['wsens']);
hm('sens', '1997', 'John Butler, Jianmin Jia and James Dyer', '“Simulation techniques for the sensitivity analysis of multi-criteria decision models”, European Journal of Operational Research', 'Change all the weights at once by random sampling.', ['wsens', 'smaa']);

/* SMAA */
hm('smaa', '1978', 'Thomas Charnetski and Richard Soland', '“Multiple-attribute decision making with partial information: the comparative hypervolume criterion”', 'Score each alternative by the share of all possible weights for which it is best.', ['smaa']);
hm('smaa', '1998', 'Risto Lahdelma, Joonas Hokkanen and Pekka Salminen', '“SMAA: stochastic multiobjective acceptability analysis”, European Journal of Operational Research', 'Explore the whole weight space: acceptability indices and central weights.', ['smaa']);
hm('smaa', '2001', 'Risto Lahdelma and Pekka Salminen', '“SMAA-2”, Operations Research', 'Rank acceptability for every rank, holistic acceptability and confidence factors.', ['smaa']);
hm('smaa', '2008', 'Tommi Tervonen and José Rui Figueira', '“A survey on stochastic multicriteria acceptability analysis methods”, Journal of Multi-Criteria Decision Analysis', 'The SMAA family: ordinal weights, imprecise values, outranking and sorting variants.', ['smaa']);

/* portfolios */
hm('port', '1952', 'Harry Markowitz', '“Portfolio selection”, Journal of Finance', 'Choose a set of investments, not a single one, trading expected return against risk.', ['portfolio']);
hm('port', '1957', 'George Dantzig', '“Discrete-variable extremum problems”, Operations Research', 'The knapsack problem and its greedy bound: take items in order of value per unit of cost.', ['portfolio']);
hm('port', '1981', 'Kamal Golabi, Craig Kirkwood and Alan Sicherman', '“Selecting a portfolio of solar energy projects using multiattribute preference theory”, Management Science', 'Multi-attribute value plus a budget: choose the best set of projects.', ['portfolio']);
hm('port', '2007', 'Lawrence Phillips and Carlos Bana e Costa', '“Transparent prioritisation, budgeting and resource allocation with multi-criteria decision analysis and decision conferencing”, Annals of Operations Research', 'Value for money and the efficient frontier of budgets, built with the people who decide.', ['portfolio']);
hm('port', '2007', 'Juuso Liesiö, Pekka Mild and Ahti Salo', '“Preference programming for robust portfolio modeling and project selection”, European Journal of Operational Research', 'Robust portfolio modelling: which projects are in every efficient portfolio, whatever the weights within given bounds.', ['portfolio']);
hm('port', '2011', 'Ahti Salo, Jeffrey Keisler and Alec Morton (eds)', 'Portfolio Decision Analysis', 'Portfolio decision analysis as a field of its own.', ['portfolio']);

/* DEA */
hm('dea', '1957', 'Michael James Farrell', '“The measurement of productive efficiency”, Journal of the Royal Statistical Society A', 'Efficiency measured against a frontier built from the best observed units.', ['dea']);
hm('dea', '1978', 'Abraham Charnes, William Cooper and Edwardo Rhodes', '“Measuring the efficiency of decision making units”, European Journal of Operational Research', 'The CCR model: each unit chooses the weights that make it look best, and a linear program computes its efficiency.', ['dea']);
hm('dea', '1984', 'Rajiv Banker, Abraham Charnes and William Cooper', '“Some models for estimating technical and scale inefficiencies in DEA”, Management Science', 'The BCC model: variable returns to scale, and scale efficiency as the ratio of the two scores.', ['dea']);
hm('dea', '1993', 'Per Andersen and Niels Christian Petersen', '“A procedure for ranking efficient units in data envelopment analysis”, Management Science', 'Super-efficiency: rank the efficient units by leaving each one out of its own frontier.', ['dea']);
hm('dea', '2009', 'Wade Cook and Larry Seiford', '“Data envelopment analysis (DEA): thirty years on”, European Journal of Operational Research', 'Thousands of applications: banks, hospitals, schools, ports, power plants.', ['dea']);

/* AHP */
hm('ahp', '1927', 'Louis Leon Thurstone', '“A law of comparative judgment”, Psychological Review', 'Paired comparisons as a way to measure what has no physical scale.', ['ahp']);
hm('ahp', '1977', 'Thomas L. Saaty', '“A scaling method for priorities in hierarchical structures”, Journal of Mathematical Psychology', 'Priorities from the principal eigenvector of a reciprocal matrix of judgments on a 1–9 scale, and the consistency index.', ['ahp', 'ahpcons']);
hm('ahp', '1980', 'Thomas L. Saaty', 'The Analytic Hierarchy Process', 'The book that spread the method: goal, criteria and alternatives in a hierarchy, and the consistency ratio CR = CI/RI.', ['ahp', 'ahpcons']);
hm('ahp', '1983', 'Valerie Belton and Tony Gear', '“On a short-coming of Saaty’s method of analytic hierarchies”, Omega', 'Rank reversal: adding a copy of an alternative can change the order of the others.', ['ahp']);
hm('ahp', '1983', 'Ernest Forman and Thomas Saaty', 'Expert Choice', 'The first AHP software makes the method one of the most used in practice.', ['ahp']);
hm('ahp', '1985', 'Gordon Crawford and Cindy Williams', '“A note on the analysis of subjective judgment matrices”, Journal of Mathematical Psychology', 'The row geometric mean, a least-squares alternative to the eigenvector.', ['ahp', 'ahpcons']);
hm('ahp', '1987', 'Patrick Harker', '“Incomplete pairwise comparisons in the analytic hierarchy process”, Mathematical Modelling', 'Missing judgments, and which comparison to revise first to improve consistency.', ['ahpcons']);
hm('ahp', '1990', 'James Dyer', '“Remarks on the analytic hierarchy process”, Management Science', 'A debate with Saaty and Harker on rank reversal and on what AHP weights mean.', ['ahp']);
hm('ahp', '2003', 'Juan Aguarón and José María Moreno-Jiménez', '“The geometric consistency index”, European Journal of Operational Research', 'A consistency measure for the geometric-mean method, with thresholds like Saaty’s 10 per cent.', ['ahpcons']);
hm('ahp', '2006', 'José Antonio Alonso and María Teresa Lamata', '“Consistency in the analytic hierarchy process: a new approach”', 'Random indices from large simulations, and a linear rule for the largest acceptable eigenvalue.', ['ahpcons']);

/* ANP */
hm('anp', '1980', 'Thomas L. Saaty', 'The Analytic Hierarchy Process', 'Already treats systems with dependence and feedback with a supermatrix.', ['anp']);
hm('anp', '1996', 'Thomas L. Saaty', 'Decision Making with Dependence and Feedback: The Analytic Network Process', 'Criteria and alternatives as a network of clusters; priorities from the limit of the weighted supermatrix.', ['anp']);
hm('anp', '2000s', 'Gwo-Hshiung Tzeng and co-workers', 'DEMATEL with the ANP (DANP)', 'The DEMATEL influence matrix sets the weights of the ANP clusters.', ['anp', 'dematel']);

/* fuzzy AHP */
hm('fahp', '1965', 'Lotfi Zadeh', '“Fuzzy sets”, Information and Control', 'Membership by degree, between 0 and 1.', ['fahp']);
hm('fahp', '1970', 'Richard Bellman and Lotfi Zadeh', '“Decision-making in a fuzzy environment”, Management Science', 'Fuzzy goals and constraints: the decision is their intersection.', ['fahp']);
hm('fahp', '1983', 'Peter van Laarhoven and Witold Pedrycz', '“A fuzzy extension of Saaty’s priority theory”, Fuzzy Sets and Systems', 'Pairwise judgments as triangular fuzzy numbers.', ['fahp']);
hm('fahp', '1985', 'James Buckley', '“Fuzzy hierarchical analysis”, Fuzzy Sets and Systems', 'Fuzzy weights from the geometric mean of fuzzy judgments.', ['fahp']);
hm('fahp', '1996', 'Da-Yong Chang', '“Applications of the extent analysis method on fuzzy AHP”, European Journal of Operational Research', 'Extent analysis, the most cited fuzzy AHP method.', ['fahp']);
hm('fahp', '2008', 'Ying-Ming Wang, Ying Luo and Zhongsheng Hua', '“On the extent analysis method for fuzzy AHP and its applications”, European Journal of Operational Research', 'Extent analysis can give criteria zero weight and ignore information, so it should not be used to derive priorities.', ['fahp']);

/* Best–Worst */
hm('bwm', '2015', 'Jafar Rezaei', '“Best-worst multi-criteria decision-making method”, Omega', 'Compare the best criterion with the others and the others with the worst: 2n − 3 judgments instead of n(n − 1)/2, weights from a min–max problem.', ['bwm']);
hm('bwm', '2016', 'Jafar Rezaei', '“Best-worst multi-criteria decision-making method: some properties and a linear model”, Omega', 'A linear model with a unique solution.', ['bwm']);
hm('bwm', '2020', 'Fuqi Liang, Matteo Brunelli and Jafar Rezaei', '“Consistency issues in the best worst method: measurements and thresholds”, Omega', 'An input-based consistency ratio with thresholds.', ['bwm']);

/* TOPSIS and the methods that measure distance to a reference */
hm('topsis', '1973', 'Milan Zeleny; Po-Lung Yu', 'compromise programming', 'Choose the alternative closest to the ideal point, with distance measured by an Lₚ metric.', ['topsis', 'vikor']);
hm('topsis', '1981', 'Ching-Lai Hwang and Kwangsun Yoon', 'Multiple Attribute Decision Making: Methods and Applications', 'TOPSIS: close to the ideal and far from the anti-ideal, combined in the relative closeness C = D⁻/(D⁺ + D⁻).', ['topsis']);
hm('topsis', '1982', 'Deng Julong', '“Control problems of grey systems”, Systems & Control Letters', 'Grey systems; grey relational analysis grades each alternative by its closeness to a reference sequence.', ['more']);
hm('topsis', '1987', 'Kwangsun Yoon', '“A reconciliation among discrete compromise solutions”, Journal of the Operational Research Society', 'Links TOPSIS to compromise programming.', ['topsis']);
hm('topsis', '1994', 'Edmundas Kazimieras Zavadskas, Artūras Kaklauskas and Vaidotas Šarka', 'COPRAS', 'Complex proportional assessment: benefit and cost sums handled separately.', ['more']);
hm('topsis', '2000', 'Chen-Tung Chen', '“Extensions of the TOPSIS for group decision-making under fuzzy environment”, Fuzzy Sets and Systems', 'Fuzzy TOPSIS for panels.', ['topsis']);
hm('topsis', '2006', 'Willem Karel Brauers and Edmundas Kazimieras Zavadskas', 'MOORA, Control and Cybernetics', 'Vector-normalised ratios: the benefits minus the costs.', ['more']);
hm('topsis', '2010', 'Edmundas Kazimieras Zavadskas and Zenonas Turskis', 'ARAS', 'A utility degree: each alternative as a ratio of an optimal one.', ['more']);
hm('topsis', '2012', 'Majid Behzadian and co-authors', '“A state-of the-art survey of TOPSIS applications”, Expert Systems with Applications', 'Hundreds of applications, from supply chains to energy and health.', ['topsis']);
hm('topsis', '2015', 'Mehdi Keshavarz Ghorabaee and co-authors', 'EDAS, Informatica', 'Positive and negative distances from the average solution.', ['more']);
hm('topsis', '2015', 'Dragan Pamučar and Goran Ćirović', 'MABAC, Expert Systems with Applications', 'Distances from a border approximation area.', ['more']);
hm('topsis', '2016', 'Mehdi Keshavarz Ghorabaee and co-authors', 'CODAS', 'Euclidean and taxicab distances from the negative ideal.', ['more']);

/* VIKOR */
hm('vikor', '1980', 'Lucien Duckstein and Serafim Opricovic', '“Multiobjective optimization in river basin development”, Water Resources Research', 'Compromise solutions measured with L₁ and L∞ distances, the S and R of VIKOR.', ['vikor']);
hm('vikor', '1998', 'Serafim Opricovic', 'Multicriteria Optimization of Civil Engineering Systems (in Serbian)', 'VIKOR: group utility S, individual regret R, and their blend Q with weight v, with conditions for an acceptable compromise.', ['vikor']);
hm('vikor', '2004', 'Serafim Opricovic and Gwo-Hshiung Tzeng', '“Compromise solution by MCDM methods: a comparative analysis of VIKOR and TOPSIS”, European Journal of Operational Research', 'Why VIKOR and TOPSIS can disagree: different normalisation and aggregation.', ['vikor', 'topsis']);
hm('vikor', '2007', 'Serafim Opricovic and Gwo-Hshiung Tzeng', '“Extended VIKOR method in comparison with outranking methods”, European Journal of Operational Research', 'Stability analysis of the weights and a comparison with PROMETHEE and ELECTRE.', ['vikor']);

/* ELECTRE I */
hm('el1', '1966', 'Raymond Benayoun, Bernard Roy and Bernard Sussmann', 'a working note at SEMA, Paris', 'ELECTRE born from a practical problem: choosing among new projects when no single score is credible.', ['electre1']);
hm('el1', '1968', 'Bernard Roy', '“Classement et choix en présence de points de vue multiples (la méthode ELECTRE)”, RIRO', 'Outranking: a outranks b when enough criteria agree (concordance) and none objects too strongly (discordance). The kernel holds the choice.', ['electre1']);
hm('el1', '1973', 'Bernard Roy and Patrice Bertier', 'ELECTRE II', 'Strong and weak outranking relations give a complete ranking.', ['electre1', 'electre3']);
hm('el1', '1985', 'Bernard Roy', 'Méthodologie multicritère d’aide à la décision', 'The European school of decision aiding: incomparability is allowed, and the analyst helps rather than decides.', ['electre1']);
hm('el1', '1991', 'Bernard Roy', '“The outranking approach and the foundations of ELECTRE methods”, Theory and Decision', 'Why outranking: imprecise data, veto effects and non-compensation.', ['electre1']);

/* ELECTRE III */
hm('el3', '1978', 'Bernard Roy', '“ELECTRE III: un algorithme de classements fondé sur une représentation floue des préférences”, Cahiers du CERO', 'Pseudo-criteria with indifference, preference and veto thresholds; a credibility degree; ranking by two distillations.', ['electre3']);
hm('el3', '1982', 'Bernard Roy and Jean-Christophe Hugonnard', '“Ranking of suburban line extension projects on the Paris metro system by a multicriteria method”, Transportation Research A', 'ELECTRE IV: ranking without weights, applied to the Paris metro.', ['electre3']);
hm('el3', '1993', 'Bernard Roy and Denis Bouyssou', 'Aide multicritère à la décision : méthodes et cas', 'The ELECTRE methods and their cases in one book.', ['electre3', 'electre1']);
hm('el3', '2005', 'José Rui Figueira, Vincent Mousseau and Bernard Roy', '“ELECTRE methods”, in Multiple Criteria Decision Analysis: State of the Art Surveys', 'The standard survey of the family.', ['electre3', 'electre1', 'etri']);

/* ELECTRE TRI */
hm('etri', '1992', 'Yu Wei', 'doctoral thesis, Université Paris-Dauphine', 'ELECTRE TRI: assign each alternative to ordered categories by comparing it with profiles that separate them.', ['etri']);
hm('etri', '1998', 'Vincent Mousseau and Roman Słowiński', '“Inferring an ELECTRE TRI model from assignment examples”, Journal of Global Optimization', 'Learn the profiles and weights from examples the decision maker has already sorted.', ['etri']);
hm('etri', '2000', 'Vincent Mousseau, Roman Słowiński and Piotr Zielniewicz', '“A user-oriented implementation of the ELECTRE-TRI method”, Computers & Operations Research', 'ELECTRE TRI with preference elicitation support.', ['etri']);
hm('etri', '2010', 'Juscelino Almeida-Dias, José Rui Figueira and Bernard Roy', '“ELECTRE TRI-C”, European Journal of Operational Research', 'Categories defined by typical (central) actions instead of boundaries.', ['etri']);

/* PROMETHEE */
hm('prom', '1982', 'Jean-Pierre Brans', 'PROMETHEE, at a conference in Québec', 'Preference functions turn differences into degrees of preference; positive and negative flows rank the alternatives.', ['promethee']);
hm('prom', '1985', 'Jean-Pierre Brans and Philippe Vincke', '“A preference ranking organisation method”, Management Science', 'PROMETHEE I (partial ranking) and II (complete ranking by the net flow).', ['promethee']);
hm('prom', '1986', 'Jean-Pierre Brans, Philippe Vincke and Bertrand Mareschal', '“How to select and how to rank projects: the PROMETHEE method”, European Journal of Operational Research', 'The six usual preference functions.', ['promethee']);
hm('prom', '1988', 'Bertrand Mareschal and Jean-Pierre Brans', 'GAIA', 'A principal-component plane of the unicriterion flows: criteria as axes, alternatives as points, and the decision stick π.', ['promethee']);
hm('prom', '2010', 'Majid Behzadian and co-authors', '“PROMETHEE: a comprehensive literature review on methodologies and applications”, European Journal of Operational Research', 'Over two hundred applications in energy, environment, logistics and finance.', ['promethee']);

/* voting */
hm('vote', '1299', 'Ramon Llull', 'De arte eleccionis', 'Elections by pairwise contests: the candidate who wins the most head-to-head contests wins (later Copeland’s rule).', ['voting']);
hm('vote', '1433', 'Nicholas of Cusa', 'De concordantia catholica', 'Electing the emperor by points for each place on a ballot: a Borda count three centuries early.', ['voting']);
hm('vote', '1781', 'Jean-Charles de Borda', '“Mémoire sur les élections au scrutin”, read to the Académie des sciences in 1770', 'The Borda count: points for each place on each ballot.', ['voting']);
hm('vote', '1785', 'Marquis de Condorcet', 'Essai sur l’application de l’analyse à la probabilité des décisions rendues à la pluralité des voix', 'A candidate who beats each rival in a head-to-head vote should win, but majorities can cycle: the Condorcet paradox.', ['voting']);
hm('vote', '1857', 'Thomas Hare; William Robert Ware (c. 1870)', 'the single transferable vote and its single-winner form', 'Eliminate the weakest candidate and transfer the ballots: instant-runoff voting.', ['voting']);
hm('vote', '1876', 'Charles Dodgson (Lewis Carroll)', '“A method of taking votes on more than two issues”', 'Rediscovers the cycles and proposes a rule for choosing when there is no Condorcet winner.', ['voting']);
hm('vote', '1951', 'Kenneth Arrow', 'Social Choice and Individual Values', 'Arrow’s theorem: with three or more options, no ranking rule is at once Pareto, independent of irrelevant alternatives and non-dictatorial.', ['voting', 'group']);
hm('vote', '1959', 'John Kemeny', '“Mathematics without numbers”, Daedalus', 'The ranking that disagrees least with the ballots, counted pair by pair (Kemeny–Young).', ['voting']);
hm('vote', '1973', 'Allan Gibbard; Mark Satterthwaite (1975)', '“Manipulation of voting schemes”, Econometrica', 'Every reasonable rule with three or more candidates can be manipulated by strategic voting.', ['voting']);
hm('vote', '1997', 'Markus Schulze', 'the beatpath method (published 2011)', 'A Condorcet method based on the strongest paths in the majority graph; used by many organisations.', ['voting']);

/* group decisions */
hm('grp', '1907', 'Francis Galton', '“Vox populi”, Nature', 'The median of 787 guesses of an ox’s weight was within one per cent: the wisdom of crowds.', ['group']);
hm('grp', '1939', 'Maurice Kendall and Bernard Babington Smith', '“The problem of m rankings”, Annals of Mathematical Statistics', 'Kendall’s coefficient of concordance W, from 0 (no agreement) to 1 (all rankings the same).', ['group']);
hm('grp', '1963', 'Norman Dalkey and Olaf Helmer', '“An experimental application of the Delphi method”, Management Science', 'Delphi: anonymous rounds of estimates with feedback, until the panel converges.', ['group']);
hm('grp', '1974', 'Morris DeGroot', '“Reaching a consensus”, Journal of the American Statistical Association', 'Each member repeatedly averages the others’ opinions with weights of respect; the opinions converge.', ['group']);
hm('grp', '1983', 'János Aczél and Thomas Saaty', '“Procedures for synthesizing ratio judgements”, Journal of Mathematical Psychology', 'The geometric mean is the way to combine ratio judgments that keeps them reciprocal.', ['group']);
hm('grp', '1998', 'Ernest Forman and Kirti Peniwati', '“Aggregating individual judgments and priorities with the analytic hierarchy process”, European Journal of Operational Research', 'AIJ when the group acts as one, AIP when its members keep their own views.', ['group']);

/* DEMATEL */
hm('dematel', '1972', 'André Gabus and Emilio Fontela', 'reports of the Battelle Geneva Research Centre (1972–1976)', 'DEMATEL: experts score the direct influence between factors; the total influence T = N(I − N)⁻¹ separates causes from effects.', ['dematel']);
hm('dematel', '1974', 'John Warfield', 'interpretive structural modelling', 'A related method that turns expert judgments of “does A influence B?” into a layered graph.', ['dematel']);
hm('dematel', '2007', 'Gwo-Hshiung Tzeng, Cheng-Hsin Chiang and Chung-Wei Li', '“Evaluating intertwined effects in e-learning programs”, Expert Systems with Applications', 'DEMATEL inside hybrid MCDM models; it spreads quickly in management studies.', ['dematel']);
hm('dematel', '2008', 'Chi-Jen Lin and Wei-Wen Wu', '“A causal analytical method for group decision-making under fuzzy environment”, Expert Systems with Applications', 'Fuzzy DEMATEL for panels of experts.', ['dematel']);

/* FMEA */
hm('fmea', '1949', 'United States Armed Forces', 'MIL-P-1629, procedures for a failure mode, effects and criticality analysis', 'List how each part can fail, what follows, and how serious it is.', ['fmea']);
hm('fmea', '1960s', 'NASA', 'the Apollo programme', 'Failure mode, effects and criticality analysis becomes standard in aerospace.', ['fmea']);
hm('fmea', '1970s', 'Ford Motor Company', 'FMEA in the car industry', 'Design and process FMEA with severity, occurrence and detection rated from 1 to 10.', ['fmea']);
hm('fmea', '1980', 'United States Department of Defense', 'MIL-STD-1629A', 'The military standard for FMECA, with criticality numbers.', ['fmea']);
hm('fmea', '1993', 'AIAG (Chrysler, Ford and General Motors)', 'Potential Failure Mode and Effects Analysis reference manual', 'The risk priority number RPN = S × O × D becomes the industry rule.', ['fmea']);
hm('fmea', '2003', 'John Bowles', '“An assessment of RPN prioritization in a failure modes effects and criticality analysis”', 'Only 120 of the numbers from 1 to 1000 can occur as an RPN, and equal RPNs can hide very different risks.', ['fmea']);
hm('fmea', '2019', 'AIAG and VDA', 'FMEA Handbook', 'The RPN is replaced by an action priority that looks at severity first.', ['fmea']);

HIST.sort((a, b) => a.k - b.k);
const HM = Object.fromEntries(HIST.map((m) => [m.id, m]));
