<h1 align="center">Decision Support Explorer</h1>

<p align="center">
  <a href="https://hossbh.github.io/Decision-Support-Explorer/"><img src="assets/open-explorer.svg" alt="Try the Explorer in your browser" width="480"></a>
</p>

<p align="center">
  <b>Live:</b> <a href="https://hossbh.github.io/Decision-Support-Explorer/"><b>hossbh.github.io/Decision-Support-Explorer</b></a><br>
  Runs in your browser. Nothing to install or download.
</p>

<p align="center">
  <a href="https://hossbh.github.io/Decision-Support-Explorer/"><img src="assets/explorer-banner.jpg" alt="Six views from the Explorer: an AHP hierarchy from the goal through the criteria to the alternatives, the PROMETHEE GAIA plane, the weight triangle coloured by the winning alternative, SMAA rank acceptabilities, a DEMATEL cause-and-effect map, and the limit supermatrix of the ANP" width="100%"></a>
  <br><sub>Click the picture or the button to open the live Explorer.</sub>
</p>

An interactive explorer of decision support methods, built for learning and for real use. Define your own problem (the alternatives, the criteria, the weights, the judgments, the payoffs, the ballots) and see how each method turns it into a recommendation: the consequences table and Pareto dominance; weights from ranks, swings, the data and the Best–Worst Method; Saaty’s AHP with its consistency check, the ANP and fuzzy AHP; value functions, multi-attribute utility and prospect theory; PROMETHEE, ELECTRE I, III and TRI; the weighted sum and product, TOPSIS, VIKOR and seven newer scoring methods; decisions under uncertainty with trees and the value of information; FMEA; sensitivity analysis and SMAA; voting rules, group aggregation and game theory; DEMATEL, data envelopment analysis and project portfolios. Every topic has a 3-D picture you can rotate and animate, the calculation shown step by step on your own numbers, and its history and applications. A family tree of methods ties the topics together and tells their history box by box, from Llull’s pairwise elections (1299) and Pascal and Fermat’s expected value (1654) to the Best–Worst Method (2015).

It is the companion to the [Logic Explorer](https://github.com/hossbh/Logic-Explorer), the [Mathematical Spaces Explorer](https://github.com/hossbh/Mathematical-Spaces-Explorer), the [Optimization Explorer](https://github.com/hossbh/Optimization-Explorer), the [Agent-Based Modeling Explorer](https://github.com/hossbh/Agent-Based-Modeling-Explorer) and the [Cellular Automata Explorer](https://github.com/hossbh/Cellular-Automata-Explorer), and uses the same layout.

## Ten families, 36 topics

| Family | Topics | What you see |
|---|---|---|
| **Structuring** | the consequences table, dominance and the efficient set, screening and satisficing | the decision matrix as bars, raw and normalised (min–max, linear, vector, sum); alternatives as points in criterion space with the Pareto set and who dominates whom; conjunctive and disjunctive cut-offs, aspiration levels, the lexicographic rule and elimination by aspects |
| **Weights** | weights from a ranking, swing weighting, objective weights, the Best–Worst Method | rank sum, rank reciprocal, rank exponent and rank-order centroid side by side; swings drawn as arrows from the worst to the best level, so you see why weights depend on ranges; entropy, CRITIC and standard-deviation weights blended with yours; Rezaei’s best-to-others and others-to-worst vectors with the min–max program and its consistency ξ |
| **AHP · ANP** | the analytic hierarchy process, consistency and its repair, the analytic network process, fuzzy AHP | the hierarchy from the goal to the alternatives with local and global priorities, eigenvector or geometric mean; λmax, CI, CR and the single judgment whose revision helps most; the supermatrix raised to its limit; Buckley’s fuzzy weights from triangular judgments |
| **Value · utility** | value functions (MAVT), multiplicative utility (MAUT), utility and attitude to risk | one value curve per criterion with an adjustable shape; Keeney’s multiplicative utility surface against the additive one as the scaling constants change; utility curves with certainty equivalents and risk premiums, and prospect theory’s value and weighting functions |
| **Outranking** | PROMETHEE and GAIA, ELECTRE I, ELECTRE III, ELECTRE TRI | six preference functions, positive, negative and net flows, the partial order of PROMETHEE I and the GAIA plane with the decision stick; concordance and discordance matrices and the kernel of the outranking graph; credibility with indifference, preference and veto thresholds and the two distillations; assignment to ordered categories against profiles, pessimistic and optimistic |
| **Scoring · distance** | weighted sum and product, TOPSIS, VIKOR, seven more methods, all methods compared | WSM, WPM and WASPAS; the weighted normalised space with the ideal and anti-ideal points; VIKOR’s S, R and Q with the acceptable-advantage and stability conditions; MOORA, COPRAS, EDAS, MABAC, CODAS, GRA and ARAS; sixteen methods run on the same problem with a Borda consensus and Kendall’s τ between every pair |
| **Uncertainty · risk** | rules under ignorance, decision trees, the value of information, FMEA | maximin, maximax, Hurwicz (with its switch points), minimax regret, Laplace and expected value on a payoff table; trees folded back node by node, with exponential utility and risk profiles; EVPI and EVSI through Bayes’ rule; failure modes standing on a risk matrix, RPN before and after action |
| **Sensitivity** | weight sensitivity, tornado diagram, SMAA | one-way weight lines and the most critical criterion; the weight triangle coloured by the winner; one-way swings of weights and scores sorted into a tornado; SMAA-2 rank acceptabilities, central weights and convergence by sampling |
| **Group · games** | voting rules, group decisions and consensus, game theory | plurality, two-round runoff, instant runoff (round by round), Borda, Condorcet, Copeland, Schulze and Kemeny–Young on the same ballots, with the majority graph; a panel’s weights combined by arithmetic or geometric mean, AIJ, AIP and Borda, with Kendall’s W and rounds of consensus; pure and mixed Nash equilibria, iterated dominance, zero-sum games solved by linear programming, and best responses |
| **Systems · efficiency** | DEMATEL, data envelopment analysis, portfolio selection | the total-influence matrix built up power by power, and the cause-and-effect map of prominence and relation; CCR and BCC efficiency by linear programming, with peers, targets and scale efficiency; the best set of projects within a budget against funding by value for money, and the efficient frontier of budgets |

The case library has 84 ready-made cases (cars, suppliers, wind farms, energy mixes, bank branches, R&D portfolios, oil wildcatters, newsvendors, voters, committees and games); 37 of them are guided experiments in the Learn section. Each case is explained in three short parts (what it is, why it happens, what to keep in mind), and each topic gives its mathematics and its assumptions. A Sources line under each case links what was looked up and lists what was recomputed. Cases without an outside paper are marked as such.

## What you can do

- **Define your own problem:** Fig. 2 edits every kind of problem the methods need: decision matrices (alternatives, criteria, benefit or cost, units, weights, value shapes, thresholds, cut-offs, ranks), payoff tables, decision trees, ballots, panels, games, influence matrices and failure modes. Add rows and columns, paste a table from a spreadsheet, start from an example or from scratch, and download the table as CSV. Your problem is kept in the browser, and *Save* and *Open* move it as a JSON file.
- **Change anything and watch:** weights are sliders, every number is editable, and the picture, the ranking and the calculation update at once. Rotate the 3-D views, click alternatives, criteria and nodes, and zoom with Ctrl (⌘) + scroll; *Reset view* brings the camera back.
- **Follow the calculation:** Fig. 3 shows the method’s definition and its checks (consistency, dominance respected, conditions met), then every intermediate step with your numbers, and where the method is and is not a good fit.
- **Animate:** play, step or run to the end: rolling back a decision tree, instant-runoff rounds, consensus rounds, DEMATEL’s powers, SMAA sampling.
- **See the big picture:** Fig. 4 is a family tree of 30 methods (expected value → utility → decision trees; dominance → satisficing; the weighted sum → value functions, AHP, TOPSIS, ELECTRE, DEA; voting → group decisions) with the current method and its ancestors highlighted. Each box carries the year the method took shape; click it for its strengths and limits and its history: 179 dated milestones from 1299 to 2020, each linked to the topics it concerns. Below the tree, a table of methods at a glance (problem type, compensatory or not, what you give it, what it gives you).
- **History and applications:** Fig. 5 tells the story of each topic: a dated timeline, why the method was created, the problems it solves and where it is used today.
- **Report:** Fig. 6 builds a self-contained report of the analysis on screen (problem, method, settings, result, the step-by-step calculation, a picture and your notes) as HTML (prints to PDF) or Markdown, with the data as JSON and CSV.
- **Learn:** Fig. 7 has short explanations of what makes a decision good, a guide to which method suits which job, a glossary, the guided experiments and further reading.
- **Share:** *Copy link* stores the topic, its settings and your problem in the URL. Cases also open directly, e.g. `…/Decision-Support-Explorer/#case=ahp-car` or `#case=tree-wildcat`.

Keyboard: <kbd>Space</kbd> play or pause · <kbd>→</kbd> one step · <kbd>R</kbd> restart · <kbd>E</kbd> run to the end.

## Run it locally

The Explorer is a single HTML file. Download `index.html` and open it in any modern browser with an internet connection (three.js and the fonts load from CDNs).

The page is built from the parts in `src/`: run `node src/build.mjs` (Node 18 or later) to rebuild `index.html` after editing them. The explanations are in `src/explain.js`.

## How it works

- Every topic is a scene object: its parameters, its state, its 3-D picture (three.js), a side table, its measurements and a `theory` function that writes the definition, the checks and the derivation with the current numbers. One controller drives all 36.
- All the multi-criteria methods share one problem model and one library (`mc.js`): normalisations, weights, AHP (eigenvector by power iteration, geometric mean, consistency), value and utility functions, PROMETHEE, ELECTRE, TOPSIS, VIKOR, WASPAS and the seven newer methods, so they can be compared on the same data.
- Linear programs (the Best–Worst Method, DEA, zero-sum games) are solved exactly by a small simplex solver (`lp.js`); the portfolio is solved by enumeration or dynamic programming; ANP and DEMATEL use exact matrix powers and inversion.
- Decision trees are rolled back with expected value or an exponential utility; the value of information revises the probabilities with Bayes’ rule for each test result.
- Voting rules work on grouped ballots; Kemeny–Young checks every ranking. Nash equilibria are found by checking pure profiles and enumerating supports for mixed ones.
- Random numbers (SMAA) are seeded, so the same settings always give the same picture. Light and dark themes follow the system setting or the toggle in the top bar.

## Further reading

- R. L. Keeney and H. Raiffa, *Decisions with Multiple Objectives: Preferences and Value Tradeoffs*. Wiley, 1976.
- R. L. Keeney, *Value-Focused Thinking*. Harvard University Press, 1992.
- J. S. Hammond, R. L. Keeney and H. Raiffa, *Smart Choices*. Harvard Business School Press, 1999.
- V. Belton and T. J. Stewart, *Multiple Criteria Decision Analysis: An Integrated Approach*. Kluwer, 2002.
- S. Greco, M. Ehrgott and J. R. Figueira (eds), *Multiple Criteria Decision Analysis: State of the Art Surveys*, 2nd ed. Springer, 2016.
- A. Ishizaka and P. Nemery, *Multi-Criteria Decision Analysis: Methods and Software*. Wiley, 2013.
- T. L. Saaty, *The Analytic Hierarchy Process*. McGraw-Hill, 1980.
- B. Roy, *Multicriteria Methodology for Decision Aiding*. Kluwer, 1996.
- C.-L. Hwang and K. Yoon, *Multiple Attribute Decision Making: Methods and Applications*. Springer, 1981.
- H. Raiffa, *Decision Analysis: Introductory Lectures on Choices under Uncertainty*. Addison-Wesley, 1968.
- R. T. Clemen and T. Reilly, *Making Hard Decisions with DecisionTools*. Cengage.
- R. D. Luce and H. Raiffa, *Games and Decisions*. Wiley, 1957.
- W. W. Cooper, L. M. Seiford and K. Tone, *Data Envelopment Analysis*, 2nd ed. Springer, 2007.
- A. Salo, J. Keisler and A. Morton (eds), *Portfolio Decision Analysis*. Springer, 2011.

The full list of 31 references, each with a DOI or library link, is in the Learn section of the Explorer.

## Credits

3-D rendering by [three.js](https://threejs.org/) (MIT licence). Fonts: Archivo and STIX Two Text from Google Fonts. All methods are independent implementations of the published methods cited above; the example data are illustrative.

© 2026 Hossein Basereh. All rights reserved.
