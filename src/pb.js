/* =====================================================================
   Problems: the examples of each kind, the store (edits are kept as
   "My problem" in this browser) and the editors of Fig. 2
   ===================================================================== */
const KINDS = {
  m: { name: 'Decision matrix', what: 'alternatives scored on criteria' },
  pay: { name: 'Payoff table', what: 'acts, states of the world and their probabilities' },
  tree: { name: 'Decision tree', what: 'decisions, chance events and payoffs' },
  vote: { name: 'Ballots', what: 'candidates and ranked ballots' },
  grp: { name: 'Panel', what: 'decision makers and their weights' },
  game: { name: 'Game', what: 'two players, their strategies and payoffs' },
  dem: { name: 'Influence matrix', what: 'factors and how strongly each drives the others' },
  risk: { name: 'Failure modes', what: 'failure modes rated for severity, occurrence and detection' },
};
const C_ = (n, u, dir, w, X, o = {}) => Object.assign({ n, u, dir, w, col: X }, o);
/* build a decision matrix from criteria that carry their own column of values */
function mProb(name, alts, crits, extra = {}) {
  return Object.assign({ name, alts, crit: crits.map(({ col, ...c }) => c), X: alts.map((_, i) => crits.map((c) => c.col[i])) }, extra);
}
const R3 = (a) => a.map((r) => r.map((v) => (typeof v === 'string' ? +v.split('/')[0] / +v.split('/')[1] : v)));
const EX = {
  m: [
    { id: 'car', name: 'Choosing a family car', note: 'Five cars, six criteria: the classic first example. Price, running cost and acceleration time are costs (less is better).', d: mProb('Choosing a family car', ['Hatchback', 'Sedan', 'SUV', 'Electric compact', 'Estate'], [
      C_('Price', 'k$', -1, 25, [24, 31, 42, 36, 29], { pf: 'lin', q: 1, p: 6, v: 15, cut: 40, asp: 28, rk: 1 }),
      C_('Running cost', 'k$/yr', -1, 15, [1.9, 2.3, 3.1, 0.9, 2.1], { pf: 'lin', q: 0.1, p: 0.8, cut: 3, asp: 1.5, rk: 3 }),
      C_('Safety', 'score %', 1, 20, [82, 88, 91, 87, 85], { pf: 'lin', q: 1, p: 5, cut: 84, asp: 88, rk: 2 }),
      C_('Boot space', 'L', 1, 10, [380, 480, 620, 340, 650], { pf: 'lin', q: 30, p: 150, asp: 450, rk: 6 }),
      C_('Comfort', '1–10', 1, 15, [6, 8, 8, 7, 7], { pf: 'usual', asp: 8, rk: 4 }),
      C_('Acceleration 0–100', 's', -1, 15, [10.8, 8.9, 8.1, 7.6, 9.9], { pf: 'v', q: 0, p: 2, asp: 8.5, rk: 5 }),
    ], { ahp: { C: R3([[1, 2, 1, 3, 2, 3], ['1/2', 1, '1/2', 2, 1, 1], [1, 2, 1, 3, 1, 2], ['1/3', '1/2', '1/3', 1, '1/2', '1/2'], ['1/2', 1, 1, 2, 1, 1], ['1/3', 1, '1/2', 2, 1, 1]]), A: null, mode: 'dist' } }) },
    { id: 'supplier', name: 'Selecting a supplier', note: 'Six (fictional) suppliers of a machined part, rated on price, quality, delivery, lead time, financial stability and sustainability.', d: mProb('Selecting a supplier', ['Alder & Co', 'Brightwell', 'Castell', 'Dunmore', 'Everfield', 'Foxley'], [
      C_('Unit price', '$', -1, 30, [12.4, 11.8, 13.1, 12.6, 14.2, 11.5], { pf: 'lin', q: 0.2, p: 1.2, v: 2.5, cut: 14, asp: 12.5 }),
      C_('Defect rate', 'ppm', -1, 20, [420, 650, 180, 510, 90, 900], { pf: 'lin', q: 50, p: 300, cut: 800, asp: 450 }),
      C_('On-time delivery', '%', 1, 20, [94, 89, 97, 92, 98, 85], { pf: 'lin', q: 1, p: 5, cut: 88, asp: 95 }),
      C_('Lead time', 'days', -1, 10, [21, 28, 18, 25, 14, 35], { pf: 'v', p: 10, asp: 21 }),
      C_('Financial stability', '1–10', 1, 10, [7, 6, 8, 5, 9, 4], { pf: 'level', q: 0.5, p: 2, asp: 7 }),
      C_('Sustainability', '0–100', 1, 10, [62, 48, 75, 55, 81, 40], { pf: 'gauss', s: 12, asp: 60 }),
    ]) },
    { id: 'site', name: 'Siting a wind farm', note: 'Five candidate sites for a wind farm. The offshore bank has the best wind and capacity but costs twice as much per megawatt.', d: mProb('Siting a wind farm', ['Ridge North', 'Coastal Flats', 'High Plateau', 'River Valley', 'Offshore Bank'], [
      C_('Mean wind speed', 'm/s', 1, 30, [7.8, 7.1, 8.4, 6.2, 9.3], { pf: 'lin', q: 0.2, p: 1.5 }),
      C_('Capacity', 'MW', 1, 10, [60, 90, 120, 40, 250], { pf: 'v', p: 100 }),
      C_('Capital cost', 'M$/MW', -1, 25, [1.6, 1.4, 1.8, 1.3, 3.4], { pf: 'lin', q: 0.1, p: 0.8, v: 1.6 }),
      C_('Distance to grid', 'km', -1, 10, [12, 4, 35, 6, 28], { pf: 'lin', q: 2, p: 15 }),
      C_('Environmental impact', '1–10', -1, 15, [6, 4, 5, 3, 7], { pf: 'usual' }),
      C_('Community acceptance', '1–10', 1, 10, [5, 6, 8, 4, 7], { pf: 'usual' }),
    ]) },
    { id: 'material', name: 'Material for a bracket', note: 'Six engineering materials for a lightweight structural bracket. Typical handbook values; embodied CO₂ is for primary production.', d: mProb('Material for a bracket', ['Steel S355', 'Aluminium 6061-T6', 'Titanium Ti-6Al-4V', 'Stainless 316L', 'CFRP laminate', 'Nylon PA66-GF30'], [
      C_('Density', 'kg/m³', -1, 20, [7850, 2700, 4430, 8000, 1600, 1370], { pf: 'lin', q: 200, p: 2500 }),
      C_('Yield strength', 'MPa', 1, 25, [355, 276, 880, 220, 600, 160], { pf: 'lin', q: 20, p: 250, cut: 200 }),
      C_('Cost', '$/kg', -1, 20, [1.0, 3.5, 25, 5.5, 40, 4.5], { pf: 'lin', q: 0.5, p: 10, v: 30 }),
      C_('Corrosion resistance', '1–5', 1, 15, [2, 4, 5, 5, 5, 4], { pf: 'usual' }),
      C_('Machinability', '1–5', 1, 10, [4, 5, 2, 3, 2, 4], { pf: 'usual' }),
      C_('Embodied CO₂', 'kg/kg', -1, 10, [1.9, 8.5, 35, 6.2, 24, 7.5], { pf: 'lin', q: 1, p: 10 }),
    ]) },
    { id: 'energy', name: 'Electricity for a region', note: 'Six ways to generate electricity. Life-cycle CO₂ uses IPCC AR5 medians; costs are rounded mid-range values that vary widely by site and year; land use, dispatchability and acceptance are judgment scores.', d: mProb('Electricity for a region', ['Coal', 'Gas (CCGT)', 'Onshore wind', 'Solar PV', 'Nuclear', 'Hydro'], [
      C_('Levelised cost', '$/MWh', -1, 25, [110, 70, 50, 60, 180, 70], { pf: 'lin', q: 5, p: 50 }),
      C_('Life-cycle CO₂', 'g/kWh', -1, 25, [820, 490, 11, 48, 12, 24], { pf: 'lin', q: 10, p: 400 }),
      C_('Capacity factor', '%', 1, 10, [50, 55, 35, 22, 90, 40], { pf: 'lin', q: 3, p: 30 }),
      C_('Build time', 'years', -1, 10, [5, 3, 2, 1.5, 10, 7], { pf: 'lin', q: 0.5, p: 4 }),
      C_('Land use', '1–10', -1, 10, [3, 2, 7, 6, 1, 8], { pf: 'usual' }),
      C_('Dispatchability', '1–5', 1, 10, [4, 5, 1, 1, 3, 5], { pf: 'usual' }),
      C_('Public acceptance', '1–10', 1, 10, [2, 5, 7, 9, 4, 6], { pf: 'v', p: 4 }),
    ]) },
    { id: 'flat', name: 'Renting a flat', note: 'Five flats: rent, size, commute, light, noise and condition. A personal decision where weights matter a lot.', d: mProb('Renting a flat', ['City-centre studio', 'Two-bed in the suburbs', 'Riverside loft', 'Old-town one-bed', 'New build by the station'], [
      C_('Rent', '$/month', -1, 30, [1350, 1500, 1900, 1450, 1650], { pf: 'lin', q: 50, p: 300, cut: 1800 }),
      C_('Floor area', 'm²', 1, 20, [32, 68, 75, 48, 55], { pf: 'lin', q: 3, p: 25, cut: 35 }),
      C_('Commute', 'min', -1, 20, [10, 45, 25, 15, 20], { pf: 'lin', q: 3, p: 20, cut: 40 }),
      C_('Natural light', '1–5', 1, 10, [2, 4, 5, 3, 4], { pf: 'usual' }),
      C_('Noise', '1–5', -1, 10, [5, 1, 3, 4, 3], { pf: 'usual' }),
      C_('Condition', '1–5', 1, 10, [3, 3, 4, 2, 5], { pf: 'usual' }),
    ]) },
    { id: 'bank', name: 'Bank branches (DEA)', note: 'Ten branches with two inputs (staff, operating cost: less is better) and two outputs (transactions, loans: more is better). Data envelopment analysis reads cost criteria as inputs and benefit criteria as outputs.', d: mProb('Bank branches', ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9', 'B10'], [
      C_('Staff', 'FTE', -1, 25, [12, 18, 9, 15, 22, 11, 14, 20, 8, 16]),
      C_('Operating cost', 'k$', -1, 25, [820, 1150, 640, 990, 1500, 760, 900, 1300, 600, 1100]),
      C_('Transactions', 'thousand', 1, 25, [210, 260, 190, 300, 280, 150, 240, 330, 120, 210]),
      C_('Loans', 'M$', 1, 25, [15, 28, 9, 18, 30, 14, 22, 21, 12, 17]),
    ]) },
    { id: 'rnd', name: 'R&D project portfolio', note: 'Ten candidate projects with a cost, a net present value, strategic fit, probability of success and risk. The portfolio topic picks the best set within a budget; cost has weight 0 so that it acts only as the budget.', d: mProb('R&D project portfolio', ['Sensor upgrade', 'New alloy line', 'Digital twin', 'Robot cell', 'Recycling plant', 'Training academy', 'Export office', 'Solar roof', 'AI quality control', 'Warehouse automation'], [
      C_('Cost', 'M$', -1, 0, [2.0, 5.5, 3.2, 4.1, 6.0, 1.2, 2.5, 1.8, 3.6, 4.8]),
      C_('Net present value', 'M$', 1, 40, [3.1, 9.8, 4.5, 6.2, 7.4, 1.5, 4.0, 2.6, 6.9, 7.0]),
      C_('Strategic fit', '1–10', 1, 30, [6, 8, 9, 7, 9, 7, 5, 8, 8, 6]),
      C_('Probability of success', '%', 1, 20, [85, 60, 70, 75, 55, 95, 65, 90, 50, 70]),
      C_('Risk', '1–5', -1, 10, [2, 4, 3, 3, 4, 1, 3, 1, 5, 3]),
    ]) },
  ],
  pay: [
    { id: 'wildcat', name: 'The oil wildcatter', note: 'After Raiffa (1968): drill a well that may be dry, wet or soaking, sell the lease, or walk away. A seismic sounding costs 10 and reports one of three structures.', d: { name: 'The oil wildcatter', u: 'k$', acts: ['Drill', 'Sell the lease', 'Do not drill'], states: ['Dry', 'Wet', 'Soaking'], pr: [0.5, 0.3, 0.2], X: [[-70, 50, 200], [15, 15, 15], [0, 0, 0]], test: { name: 'Seismic sounding', cost: 10, sig: ['No structure', 'Open structure', 'Closed structure'], L: [[0.6, 0.3, 0.1], [0.3, 0.4, 0.4], [0.1, 0.3, 0.5]] } } },
    { id: 'news', name: 'The newsvendor', note: 'How many copies to stock when each sells for 5, costs 2 and unsold copies are worthless. Demand is 10, 20, 30 or 40.', d: { name: 'The newsvendor', u: '$', acts: ['Stock 10', 'Stock 20', 'Stock 30', 'Stock 40'], states: ['Demand 10', 'Demand 20', 'Demand 30', 'Demand 40'], pr: [0.2, 0.3, 0.3, 0.2], X: [[30, 30, 30, 30], [10, 60, 60, 60], [-10, 40, 90, 90], [-30, 20, 70, 120]], test: { name: 'Pre-order survey', cost: 5, sig: ['Low interest', 'High interest'], L: [[0.8, 0.6, 0.3, 0.1], [0.2, 0.4, 0.7, 0.9]] } } },
    { id: 'launch', name: 'Launching a product', note: 'Launch nationally, regionally or not at all, before knowing whether demand will be strong, moderate or weak. A test market costs 0.5.', d: { name: 'Launching a product', u: 'M$', acts: ['Launch nationally', 'Launch regionally', 'Do not launch'], states: ['Strong', 'Moderate', 'Weak'], pr: [0.3, 0.45, 0.25], X: [[12, 4, -8], [6, 3, -2], [0, 0, 0]], test: { name: 'Test market', cost: 0.5, sig: ['Positive', 'Negative'], L: [[0.85, 0.5, 0.15], [0.15, 0.5, 0.85]] } } },
    { id: 'invest', name: 'Investing savings', note: 'One-year returns (%) of four investments in four economic scenarios. An economic forecast is available for 0.5.', d: { name: 'Investing savings', u: '%', acts: ['Shares', 'Bonds', 'Gold', 'Savings account'], states: ['Boom', 'Steady growth', 'Recession', 'Crisis'], pr: [0.25, 0.4, 0.25, 0.1], X: [[25, 9, -12, -35], [4, 5, 6, 9], [-2, 3, 12, 28], [3, 3, 3, 3]], test: { name: 'Economic forecast', cost: 0.5, sig: ['Optimistic', 'Neutral', 'Pessimistic'], L: [[0.6, 0.35, 0.15, 0.05], [0.3, 0.45, 0.35, 0.25], [0.1, 0.2, 0.5, 0.7]] } } },
  ],
  vote: [
    { id: 'tennessee', name: 'Choosing a capital', note: 'Four cities choose a capital; every voter prefers cities nearer home. Plurality, instant runoff and Borda/Condorcet pick three different cities.', d: { name: 'Choosing a capital', cands: ['Memphis', 'Nashville', 'Chattanooga', 'Knoxville'], groups: [{ n: 42, ord: [0, 1, 2, 3] }, { n: 26, ord: [1, 2, 3, 0] }, { n: 15, ord: [2, 3, 1, 0] }, { n: 17, ord: [3, 2, 1, 0] }] } },
    { id: 'borda', name: 'Borda’s example (1770)', note: 'Twenty-one voters, three candidates. A wins the plurality vote, yet a majority prefers each of the others to A.', d: { name: 'Borda’s example', cands: ['A', 'B', 'C'], groups: [{ n: 8, ord: [0, 1, 2] }, { n: 7, ord: [1, 2, 0] }, { n: 6, ord: [2, 1, 0] }] } },
    { id: 'cycle', name: 'Condorcet’s paradox', note: 'Three voters with cyclic preferences: a majority prefers A to B, B to C and C to A. There is no Condorcet winner.', d: { name: 'Condorcet’s paradox', cands: ['A', 'B', 'C'], groups: [{ n: 1, ord: [0, 1, 2] }, { n: 1, ord: [1, 2, 0] }, { n: 1, ord: [2, 0, 1] }] } },
    { id: 'five', name: 'Five rules, five winners', note: 'Fifty-five voters and five candidates: plurality, two-round runoff, instant runoff, Borda and Condorcet each elect a different candidate.', d: { name: 'Five rules, five winners', cands: ['A', 'B', 'C', 'D', 'E'], groups: [{ n: 18, ord: [0, 3, 4, 2, 1] }, { n: 12, ord: [1, 4, 3, 2, 0] }, { n: 10, ord: [2, 1, 4, 3, 0] }, { n: 9, ord: [3, 2, 4, 1, 0] }, { n: 4, ord: [4, 1, 3, 2, 0] }, { n: 2, ord: [4, 2, 3, 1, 0] }] } },
  ],
  grp: [
    { id: 'family', name: 'A family choosing a car', note: 'Four people weigh the six car criteria differently. Their weights apply to the decision matrix of the topic (open “Choosing a family car” there for the intended data).', d: { name: 'A family choosing a car', dms: [{ n: 'Parent', imp: 2, w: [20, 15, 35, 15, 10, 5] }, { n: 'Commuter', imp: 1, w: [20, 30, 10, 5, 25, 10] }, { n: 'Enthusiast', imp: 1, w: [15, 5, 15, 5, 20, 40] }, { n: 'Accountant', imp: 1, w: [40, 30, 10, 10, 5, 5] }] } },
    { id: 'board', name: 'A sourcing committee', note: 'Four departments weigh the six supplier criteria. Intended for the “Selecting a supplier” matrix.', d: { name: 'A sourcing committee', dms: [{ n: 'Procurement', imp: 2, w: [45, 15, 15, 10, 10, 5] }, { n: 'Quality', imp: 1, w: [10, 45, 20, 10, 5, 10] }, { n: 'Logistics', imp: 1, w: [15, 10, 35, 30, 5, 5] }, { n: 'Sustainability', imp: 1, w: [10, 10, 10, 5, 15, 50] }] } },
  ],
  game: [
    { id: 'pd', name: 'Prisoner’s dilemma', note: 'Each player does better by defecting whatever the other does, yet both are better off if both cooperate.', d: { name: 'Prisoner’s dilemma', R: ['Cooperate', 'Defect'], C: ['Cooperate', 'Defect'], A: [[3, 0], [5, 1]], B: [[3, 5], [0, 1]] } },
    { id: 'stag', name: 'Stag hunt', note: 'Two equilibria: hunt the stag together (best for both) or play safe with hares. Trust decides.', d: { name: 'Stag hunt', R: ['Stag', 'Hare'], C: ['Stag', 'Hare'], A: [[4, 0], [3, 3]], B: [[4, 3], [0, 3]] } },
    { id: 'chicken', name: 'Chicken', note: 'Two drivers head for each other. Swerving is safe but humiliating; if neither swerves, disaster.', d: { name: 'Chicken', R: ['Swerve', 'Straight'], C: ['Swerve', 'Straight'], A: [[0, -1], [1, -10]], B: [[0, 1], [-1, -10]] } },
    { id: 'bos', name: 'Battle of the sexes', note: 'Both want to meet, but each prefers a different venue: a coordination game with two pure equilibria and one mixed.', d: { name: 'Battle of the sexes', R: ['Opera', 'Football'], C: ['Opera', 'Football'], A: [[2, 0], [0, 1]], B: [[1, 0], [0, 2]] } },
    { id: 'pennies', name: 'Matching pennies', note: 'Zero-sum and no pure equilibrium: each player must randomise 50–50.', d: { name: 'Matching pennies', R: ['Heads', 'Tails'], C: ['Heads', 'Tails'], A: [[1, -1], [-1, 1]], B: [[-1, 1], [1, -1]] } },
    { id: 'rps', name: 'Rock, paper, scissors', note: 'A three-strategy zero-sum game whose only equilibrium is to play each strategy with probability 1/3.', d: { name: 'Rock, paper, scissors', R: ['Rock', 'Paper', 'Scissors'], C: ['Rock', 'Paper', 'Scissors'], A: [[0, -1, 1], [1, 0, -1], [-1, 1, 0]], B: [[0, 1, -1], [-1, 0, 1], [1, -1, 0]] } },
    { id: 'ads', name: 'Advertising war', note: 'Two firms choose an advertising channel; the payoff is the share of the market (points) that firm A wins from firm B: a zero-sum game solved by linear programming.', d: { name: 'Advertising war', R: ['TV', 'Online', 'Print'], C: ['TV', 'Online', 'Print'], A: [[2, -3, 4], [-1, 3, -2], [1, -2, 1]], B: [[-2, 3, -4], [1, -3, 2], [-1, 2, -1]] } },
  ],
  dem: [
    { id: 'barriers', name: 'Barriers to adopting a technology', note: 'Six barriers to adopting a new technology in small firms. Each entry says how strongly the row factor drives the column factor (0 none … 4 very strong).', d: { name: 'Barriers to adopting a technology', f: ['High upfront cost', 'Lack of skills', 'Unclear regulation', 'Weak infrastructure', 'Low awareness', 'Resistance to change'], M: [[0, 1, 0, 2, 1, 3], [1, 0, 0, 1, 2, 3], [3, 1, 0, 3, 2, 2], [3, 2, 1, 0, 1, 2], [1, 2, 1, 1, 0, 3], [1, 1, 0, 0, 2, 0]] } },
    { id: 'delays', name: 'Causes of project delays', note: 'Seven causes of delay in a construction project and how they feed each other.', d: { name: 'Causes of project delays', f: ['Poor planning', 'Design changes', 'Late approvals', 'Material shortage', 'Labour shortage', 'Cash-flow problems', 'Bad weather'], M: [[0, 3, 2, 3, 3, 2, 0], [1, 0, 3, 2, 1, 2, 0], [1, 2, 0, 1, 1, 2, 0], [0, 1, 0, 0, 1, 2, 0], [0, 0, 0, 0, 0, 1, 0], [1, 0, 0, 3, 3, 0, 0], [1, 0, 0, 1, 1, 1, 0]] } },
  ],
  risk: [
    { id: 'joint', name: 'A bolted flange joint', note: 'Failure modes of a gasketed, bolted flange joint in process piping, rated 1–10 before and after the recommended actions.', d: { name: 'A bolted flange joint', rows: [
      { n: 'Gasket leak at start-up', e: 'Fluid release, shutdown', S: 8, O: 4, D: 5, a: 'Controlled bolt tightening in a star pattern', S2: 8, O2: 2, D2: 4 },
      { n: 'Bolt preload relaxation', e: 'Leak after thermal cycles', S: 7, O: 5, D: 7, a: 'Re-torque after the first heat cycle', S2: 7, O2: 3, D2: 5 },
      { n: 'Bolt fatigue fracture', e: 'Joint separation', S: 9, O: 2, D: 6, a: 'Higher preload, rolled threads', S2: 9, O2: 1, D2: 6 },
      { n: 'Thread galling', e: 'Bolts cannot be re-used', S: 4, O: 5, D: 3, a: 'Anti-seize compound', S2: 4, O2: 2, D2: 3 },
      { n: 'Flange face damage', e: 'Leak path across the gasket', S: 7, O: 3, D: 4, a: 'Face protection during handling', S2: 7, O2: 2, D2: 3 },
      { n: 'Flange misalignment', e: 'Uneven gasket stress', S: 6, O: 4, D: 4, a: 'Alignment check before bolting', S2: 6, O2: 2, D2: 3 },
      { n: 'External corrosion of bolts', e: 'Loss of preload', S: 7, O: 4, D: 6, a: 'Coated bolts and an inspection plan', S2: 7, O2: 2, D2: 4 },
      { n: 'Wrong gasket material', e: 'Chemical attack, leak', S: 8, O: 2, D: 7, a: 'Material check at receipt', S2: 8, O2: 1, D2: 3 },
    ] } },
    { id: 'web', name: 'Releasing a web service', note: 'Failure modes of a new release of an online service, before and after the planned safeguards.', d: { name: 'Releasing a web service', rows: [
      { n: 'Database outage', e: 'Service down', S: 9, O: 3, D: 3, a: 'Replica with automatic failover', S2: 9, O2: 1, D2: 2 },
      { n: 'Memory leak', e: 'Slow responses, then a crash', S: 6, O: 5, D: 6, a: 'Load test and memory alerts', S2: 6, O2: 3, D2: 3 },
      { n: 'Configuration error', e: 'Wrong behaviour in production', S: 7, O: 6, D: 4, a: 'Configuration checks in the pipeline', S2: 7, O2: 2, D2: 2 },
      { n: 'Expired certificate', e: 'Users locked out', S: 8, O: 3, D: 7, a: 'Automatic renewal and a monitor', S2: 8, O2: 1, D2: 2 },
      { n: 'Traffic spike', e: 'Timeouts', S: 6, O: 4, D: 3, a: 'Autoscaling', S2: 6, O2: 2, D2: 2 },
      { n: 'Data corruption in migration', e: 'Lost records', S: 10, O: 2, D: 8, a: 'Dry run on a copy, verified backups', S2: 10, O2: 1, D2: 4 },
    ] } },
  ],
  tree: [],
};
/* decision trees: nodes { id, par, k: 'd' decision | 'c' chance | 't' terminal, lab, pr (under a chance node), v (payoff at a terminal) } */
function treeB() {
  const nodes = []; let k = 0;
  const add = (par, kind, lab, o = {}) => { const id = 'n' + k++; nodes.push(Object.assign({ id, par, k: kind, lab }, o)); return id; };
  return { nodes, add };
}
/* the tree of a payoff table, optionally with a test whose result is seen first (Bayes gives the branch probabilities) */
function treeFromPay(Pd, name, withTest = true) {
  const T = treeB(), r = T.add(null, 'd', withTest ? `Test first? (${Pd.test.name})` : 'Choose an act');
  const acts = (par, pr, cost) => Pd.acts.forEach((a, i) => { const c = T.add(par, 'c', a); Pd.states.forEach((s, j) => T.add(c, 't', s, { pr: +pr[j].toFixed(4), v: +(Pd.X[i][j] - cost).toFixed(4) })); });
  if (!withTest) { acts(r, Pd.pr, 0); return { name, nodes: T.nodes }; }
  const nt = T.add(r, 'd', 'No test'); acts(nt, Pd.pr, 0);
  const tc = T.add(r, 'c', `${Pd.test.name} (−${Pd.test.cost})`);
  Pd.test.sig.forEach((sg, k) => {
    const L = Pd.test.L[k], ps = sum(Pd.pr.map((p, j) => p * L[j])), post = Pd.pr.map((p, j) => (ps ? (p * L[j]) / ps : 0));
    const d = T.add(tc, 'd', sg, { pr: +ps.toFixed(4) }); acts(d, post, Pd.test.cost);
  });
  return { name, nodes: T.nodes };
}
EX.tree.push(
  { id: 'court', name: 'Settle, mediate or go to court', note: 'A claimant can accept 400 now, try mediation (cost 30) or sue (legal costs 150). Damages, if won, are uncertain.', d: (() => {
    const T = treeB(), r = T.add(null, 'd', 'Respond to the offer');
    T.add(r, 't', 'Accept the offer', { v: 400 });
    const m = T.add(r, 'c', 'Mediate (−30)');
    T.add(m, 't', 'Agreement', { pr: 0.5, v: 490 });
    const nm = T.add(m, 'd', 'No agreement', { pr: 0.5 });
    T.add(nm, 't', 'Accept a reduced offer', { v: 320 });
    const c2 = T.add(nm, 'c', 'Go to court'); T.add(c2, 't', 'Win (average damages)', { pr: 0.6, v: 440 }); T.add(c2, 't', 'Lose', { pr: 0.4, v: -180 });
    const c = T.add(r, 'c', 'Go to court (−150)');
    const w = T.add(c, 'c', 'Win', { pr: 0.6 }); T.add(w, 't', 'High damages (1 200)', { pr: 0.3, v: 1050 }); T.add(w, 't', 'Medium damages (700)', { pr: 0.5, v: 550 }); T.add(w, 't', 'Low damages (300)', { pr: 0.2, v: 150 });
    T.add(c, 't', 'Lose', { pr: 0.4, v: -150 });
    return { name: 'Settle, mediate or go to court', nodes: T.nodes };
  })() },
  { id: 'rnd', name: 'Develop a new product', note: 'Development costs 2 and succeeds with probability 0.65. A success can be launched (launch cost 3, uncertain market) or licensed for 4.', d: (() => {
    const T = treeB(), r = T.add(null, 'd', 'Develop the product?');
    T.add(r, 't', 'Do not develop', { v: 0 });
    const dv = T.add(r, 'c', 'Develop (−2)');
    const s = T.add(dv, 'd', 'Technical success', { pr: 0.65 }); T.add(dv, 't', 'Technical failure', { pr: 0.35, v: -2 });
    const l = T.add(s, 'c', 'Launch ourselves (−3)'); T.add(l, 't', 'Strong market (12)', { pr: 0.4, v: 7 }); T.add(l, 't', 'Weak market (3)', { pr: 0.6, v: -2 });
    T.add(s, 't', 'License the patent (4)', { v: 2 });
    return { name: 'Develop a new product', nodes: T.nodes };
  })() },
  { id: 'wildcat', name: 'The oil wildcatter, with a seismic test', note: 'The payoff table of the wildcatter as a tree. Branch probabilities after the test come from Bayes’ rule; payoffs after testing are net of its cost.', d: treeFromPay(EX.pay[0].d, 'The oil wildcatter') },
  { id: 'launch', name: 'Launching a product, with a test market', note: 'The product launch as a tree with the option of a test market first.', d: treeFromPay(EX.pay[2].d, 'Launching a product') },
);

/* ---------- filling defaults and repairing sizes ---------- */
function critFill(P) {
  const n = P.crit.length, ws = P.crit.map((c) => (isNum(+c.w) ? +c.w : 1)), wmax = Math.max(...ws, 1e-9);
  P.crit.forEach((c, j) => {
    const col = P.X.map((r) => r[j]), mn = Math.min(...col), mx = Math.max(...col), sp = mx - mn || Math.abs(mx) || 1, nice = (v) => +(+v).toPrecision(2);
    c.n = String(c.n ?? 'Criterion ' + (j + 1)); c.u = c.u ?? ''; c.dir = +c.dir === -1 ? -1 : 1; c.w = isNum(+c.w) ? Math.max(0, +c.w) : 1;
    if (!MC.PFN.some((f) => f[0] === c.pf)) c.pf = 'lin';
    if (!isNum(c.q)) c.q = nice(0.05 * sp); if (!isNum(c.p)) c.p = nice(Math.max(c.q, 0.35 * sp)); if (!isNum(c.s)) c.s = nice(0.2 * sp);
    if (c.v !== null && !isNum(c.v)) c.v = null;
    if (!isNum(c.rho)) c.rho = 0;
    for (const k of ['lo', 'hi', 'cut', 'asp']) if (c[k] !== null && !isNum(c[k])) c[k] = null;
    if (!isNum(c.sw)) c.sw = Math.round((100 * ws[j]) / wmax);
    if (!isNum(c.rk)) c.rk = 1 + ws.filter((v, k) => v > ws[j] || (v === ws[j] && k < j)).length;
    if (!isNum(c.sp)) c.sp = 10;
  });
  if (!Array.isArray(P.bw) || P.bw.length !== 2 || P.bw.some((v) => !(v >= 0 && v < n))) { const b = ws.indexOf(Math.max(...ws)), w = ws.indexOf(Math.min(...ws)); P.bw = [b, w === b ? (b + 1) % n : w]; }
  P.crit.forEach((c, j) => { const wb = Math.max(1e-9, ws[P.bw[0]]), ww = Math.max(1e-9, ws[P.bw[1]]), wj = Math.max(1e-9, ws[j]); if (!isNum(c.bo)) c.bo = clamp(Math.round(wb / wj), 1, 9); if (!isNum(c.ow)) c.ow = clamp(Math.round(wj / ww), 1, 9); });
}
const FIX = {
  m(d) {
    d.name = String(d.name || 'My problem');
    d.alts = (d.alts || []).map(String); d.crit = d.crit || [];
    const m = d.alts.length, n = d.crit.length;
    d.X = range(m).map((i) => range(n).map((j) => { const v = +((d.X || [])[i] || [])[j]; return Number.isFinite(v) ? v : 0; }));
    critFill(d);
    if (d.ahp && !(d.ahp.C && d.ahp.C.length === n && d.ahp.C.every((r) => r.length === n))) d.ahp.C = null;
    if (d.ahp && d.ahp.A) d.ahp.A = d.ahp.A.length !== n ? null : d.ahp.A.map((M) => (M && M.length === m && M.every((r) => r && r.length === m) ? M : null));
    if (!d.ahp) d.ahp = { C: null, A: null, mode: 'dist' };
    if (!Array.isArray(d.cats) || d.cats.length < 2) d.cats = ['Poor', 'Fair', 'Good'];
    if (!Array.isArray(d.prof) || d.prof.length !== d.cats.length - 1 || d.prof.some((b) => !b || b.length !== n)) d.prof = profDefault(d, d.cats.length);
    return d;
  },
  pay(d) {
    d.name = String(d.name || 'My problem'); d.u = d.u ?? '';
    d.acts = (d.acts || ['Act 1', 'Act 2']).map(String); d.states = (d.states || ['State 1', 'State 2']).map(String);
    const a = d.acts.length, s = d.states.length;
    d.X = range(a).map((i) => range(s).map((j) => { const v = +((d.X || [])[i] || [])[j]; return Number.isFinite(v) ? v : 0; }));
    d.pr = range(s).map((j) => { const v = +(d.pr || [])[j]; return Number.isFinite(v) && v >= 0 ? v : 1 / s; });
    const t = d.test || {}; t.name = t.name || 'Test'; t.cost = isNum(+t.cost) ? +t.cost : 0; t.sig = (t.sig || ['Positive', 'Negative']).map(String);
    t.L = range(t.sig.length).map((k) => range(s).map((j) => { const v = +((t.L || [])[k] || [])[j]; return Number.isFinite(v) && v >= 0 ? v : 1 / t.sig.length; }));
    d.test = t; return d;
  },
  tree(d) {
    d.name = String(d.name || 'My tree'); d.nodes = (d.nodes || []).filter((x) => x && x.id);
    if (!d.nodes.length) d.nodes = [{ id: 'n0', par: null, k: 'd', lab: 'Decide' }];
    const ids = new Set(d.nodes.map((x) => x.id));
    d.nodes.forEach((x, i) => { if (i === 0) x.par = null; else if (!ids.has(x.par)) x.par = d.nodes[0].id; if (!['d', 'c', 't'].includes(x.k)) x.k = 't'; x.lab = String(x.lab ?? ''); if (x.k === 't' && !isNum(+x.v)) x.v = 0; });
    return d;
  },
  vote(d) {
    d.name = String(d.name || 'My election'); d.cands = (d.cands || ['A', 'B', 'C']).map(String); const c = d.cands.length;
    d.groups = (d.groups || []).map((g) => ({ n: Math.max(0, Math.round(+g.n) || 0), ord: (g.ord || []).filter((x, i, a) => x >= 0 && x < c && a.indexOf(x) === i) })).filter((g) => g.ord.length);
    if (!d.groups.length) d.groups = [{ n: 1, ord: range(c) }];
    return d;
  },
  grp(d) { d.name = String(d.name || 'My panel'); d.dms = (d.dms || []).map((x, i) => ({ n: String(x.n || 'Member ' + (i + 1)), imp: isNum(+x.imp) ? Math.max(0, +x.imp) : 1, w: (x.w || []).map((v) => (isNum(+v) ? Math.max(0, +v) : 0)) })); if (d.dms.length < 2) d.dms = [{ n: 'Member 1', imp: 1, w: [] }, { n: 'Member 2', imp: 1, w: [] }]; return d; },
  game(d) {
    d.name = String(d.name || 'My game'); d.R = (d.R || ['Up', 'Down']).map(String); d.C = (d.C || ['Left', 'Right']).map(String);
    const g = (M) => range(d.R.length).map((i) => range(d.C.length).map((j) => { const v = +((M || [])[i] || [])[j]; return Number.isFinite(v) ? v : 0; }));
    d.A = g(d.A); d.B = g(d.B); return d;
  },
  dem(d) { d.name = String(d.name || 'My factors'); d.f = (d.f || ['F1', 'F2', 'F3']).map(String); const n = d.f.length; d.M = range(n).map((i) => range(n).map((j) => (i === j ? 0 : clamp(+((d.M || [])[i] || [])[j] || 0, 0, 4)))); return d; },
  risk(d) { d.name = String(d.name || 'My FMEA'); d.rows = (d.rows || []).map((r) => { const o = { n: String(r.n || 'Failure mode'), e: String(r.e || ''), a: String(r.a || '') }; for (const k of ['S', 'O', 'D', 'S2', 'O2', 'D2']) o[k] = clamp(Math.round(+r[k] || (k.length > 1 ? +r[k[0]] || 5 : 5)), 1, 10); return o; }); if (!d.rows.length) d.rows = [{ n: 'Failure mode', e: '', a: '', S: 5, O: 5, D: 5, S2: 5, O2: 5, D2: 5 }]; return d; },
};
/* ELECTRE TRI profiles: k − 1 boundaries spread evenly over each criterion's range, worse to better */
function profDefault(P, K) {
  return range(K - 1).map((h) => P.crit.map((c, j) => { const col = P.X.map((r) => r[j]), mn = Math.min(...col), mx = Math.max(...col), t = (h + 1) / K; return +(c.dir > 0 ? mn + t * (mx - mn) : mx - t * (mx - mn)).toPrecision(3); }));
}

/* ---------- the store ---------- */
const PB = { cur: {}, src: {}, rev: {} };
const MYKEY = (k) => 'dse-my-' + k;
const exList = (kind) => EX[kind] || [];
function pbLoad(kind, id, data) {
  let d = null, src = id;
  if (data) { d = clone(data); src = 'link'; }
  else if (id === 'my') { try { d = JSON.parse(lsGet(MYKEY(kind)) || 'null'); } catch (e) { d = null; } }
  else { const e = exList(kind).find((x) => x.id === id); d = e ? clone(e.d) : null; }
  if (!d) { const e = exList(kind)[0]; src = e ? e.id : 'my'; d = e ? clone(e.d) : {}; }
  try { PB.cur[kind] = FIX[kind](d); } catch (err) { console.error(err); const e = exList(kind)[0]; PB.cur[kind] = FIX[kind](clone(e.d)); src = e.id; }
  PB.src[kind] = src; PB.rev[kind] = (PB.rev[kind] || 0) + 1;
  return PB.cur[kind];
}
const pb = (kind) => PB.cur[kind] || pbLoad(kind, (exList(kind)[0] || {}).id);
const pbRev = (kinds) => kinds.map((k) => PB.rev[k] || 0).join('.');
const scKinds = (sc) => (sc ? (sc.kinds || (sc.kind ? [sc.kind] : [])) : []);
/* after an edit: keep it as "My problem", recompute the topic, refresh what depends on it */
function pbTouch(kind, how = 'val') {
  PB.rev[kind] = (PB.rev[kind] || 0) + 1;
  if (PB.src[kind] !== 'my') { if (!pbTouch.told) { toast('Your edits are kept as “My problem” in this browser'); pbTouch.told = true; } PB.src[kind] = 'my'; }
  lsSet(MYKEY(kind), JSON.stringify(PB.cur[kind]));
  pbApply(how);
}
function pbApply(how) {
  clearTimeout(pbApply.t);
  const go = () => {
    if (!CUR.sc) return;
    restart(false);
    if (how !== 'slider') buildSetup(); else wtsSync();
    if (how === 'struct') edRender(); else edDerived();
    updStatement(); saveHash();
  };
  if (how === 'val') pbApply.t = setTimeout(go, 150); else go();
}
/* a problem loaded from a case or the menu */
function pbUse(kind, id) { pbLoad(kind, id); if (CUR.sc && scKinds(CUR.sc).includes(kind)) { restart(false); buildSetup(); edRender(); updStatement(); saveHash(); } }

/* ---------- the editors (Fig. 2) ---------- */
const numS = (v) => (v === null || v === undefined || v === '' ? '' : String(+(+v).toPrecision(10)));
const inN = (path, v, o = {}) => `<input class="ei n${o.cls ? ' ' + o.cls : ''}" data-e="${path}" data-t="${o.t || 'n'}" value="${esc(numS(v))}" inputmode="decimal"${o.ph ? ` placeholder="${esc(o.ph)}"` : ''}${o.tip ? ` title="${esc(o.tip)}"` : ''} aria-label="${esc(o.al || path)}">`;
const inS = (path, v, o = {}) => `<input class="ei s${o.cls ? ' ' + o.cls : ''}" data-e="${path}" data-t="s" value="${esc(v ?? '')}" spellcheck="false" aria-label="${esc(o.al || path)}"${o.ph ? ` placeholder="${esc(o.ph)}"` : ''}>`;
const selE = (path, v, opts, t = 's', o = {}) => `<select class="ei sl${o.cls ? ' ' + o.cls : ''}" data-e="${path}" data-t="${t}" aria-label="${esc(o.al || path)}">${opts.map(([a, l]) => `<option value="${a}"${String(a) === String(v) ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
const xb = (op, at, tip) => `<button class="xb" data-ed="${op}" ${at} title="${esc(tip)}" aria-label="${esc(tip)}">×</button>`;
const eb = (op, label, tip, at = '') => `<button class="btn sm" data-ed="${op}" ${at} title="${esc(tip || label)}">${label}</button>`;
/* rows of criterion settings the topics can ask for */
const EDROW = {
  u: { l: 'Unit', t: 's', ph: 'unit' },
  dir: { l: 'Direction', t: 'dir', h: 'more is better (a benefit) or less is better (a cost)' },
  w: { l: 'Weight', t: 'n', h: 'relative importance; the topics normalise the weights to sum to 1' },
  rk: { l: 'Importance rank', t: 'n', h: '1 = most important; ties allowed' },
  sw: { l: 'Swing (0–100)', t: 'n', h: 'how much the swing from worst to best on this criterion is worth, the most valuable swing scoring 100' },
  bo: { l: 'Best over this', t: 'n', h: 'how much more important the best criterion is than this one (1–9)' },
  ow: { l: 'This over worst', t: 'n', h: 'how much more important this criterion is than the worst one (1–9)' },
  pf: { l: 'Preference function', t: 'pf', h: 'how a difference on this criterion turns into a preference (PROMETHEE)' },
  q: { l: 'Indifference q', t: 'n', h: 'differences up to q do not matter' },
  p: { l: 'Preference p', t: 'n', h: 'differences of p or more give full (strict) preference' },
  s: { l: 'Gaussian s', t: 'n', h: 'the inflection point of the Gaussian preference function' },
  v: { l: 'Veto v', t: 'n?', h: 'a difference this large against an alternative vetoes it outranking the other; blank for none' },
  rho: { l: 'Value shape ρ', t: 'n', h: 'curvature of the exponential value function: 0 linear, > 0 concave (diminishing returns), < 0 convex' },
  lo: { l: 'Range: low end', t: 'n?', h: 'the lowest level considered (blank: the lowest in the table)' },
  hi: { l: 'Range: high end', t: 'n?', h: 'the highest level considered (blank: the highest in the table)' },
  cut: { l: 'Cut-off', t: 'n?', h: 'the worst acceptable level: at least this for a benefit, at most this for a cost; blank for none' },
  asp: { l: 'Aspiration', t: 'n?', h: 'the level you would be happy with (elimination by aspects, satisficing)' },
  sp: { l: 'Uncertainty ±%', t: 'n', h: 'how uncertain the values are, as ± percent of the criterion’s range' },
};
function edRender() {
  const box = $('edBox'); if (!box || !CUR.sc) return;
  const ks = scKinds(CUR.sc);
  if (!ks.length) { box.innerHTML = '<p class="hint">This topic has no data to edit.</p>'; return; }
  box.innerHTML = ks.map((k) => `<div class="eds" data-kind="${k}">${edHead(k)}${ED[k](pb(k), CUR.sc)}</div>`).join('');
  edDerived();
}
function edHead(kind) {
  const P = pb(kind), src = PB.src[kind], hasMy = !!lsGet(MYKEY(kind));
  const opts = exList(kind).map((e) => [e.id, e.name]).concat(hasMy || src === 'my' ? [['my', 'My problem (saved in this browser)']] : []).concat(src === 'link' ? [['link', 'From the shared link']] : []);
  const ex = exList(kind).find((e) => e.id === src);
  return `<div class="edh"><span class="edk">${esc(KINDS[kind].name)}</span><select class="sel" data-ex="${kind}" aria-label="Example problem">${opts.map(([v, l]) => `<option value="${v}"${v === src ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>${inS('name', P.name, { cls: 'nm', al: 'Problem name' })}<span class="edtools">${edTools(kind)}${eb('blank', 'New', 'Start an empty problem of this kind')}${eb('json', 'Save', 'Download this problem as a JSON file')}<label class="btn sm" title="Open a problem saved as JSON">Open<input type="file" accept=".json,application/json" data-open="${kind}" hidden></label></span></div>${ex ? `<p class="edn">${esc(ex.note)}</p>` : src === 'my' ? '<p class="edn">Your own problem: every change is saved in this browser. Pick an example from the list to start again from it.</p>' : ''}`;
}
function edTools(kind) {
  switch (kind) {
    case 'm': return eb('addA', '+ Alternative', 'Add a row') + eb('addC', '+ Criterion', 'Add a column') + eb('paste', 'Paste table', 'Paste a table from a spreadsheet') + eb('csv', 'CSV', 'Download the table as CSV');
    case 'pay': return eb('addA', '+ Act', 'Add an act') + eb('addS', '+ State', 'Add a state of the world') + eb('addG', '+ Test result', 'Add a possible result of the test') + eb('normPr', 'Normalise', 'Rescale the probabilities to sum to 1');
    case 'tree': return eb('kid', '+ Branch at the root', 'Add a branch under the root', 'data-i="0"');
    case 'vote': return eb('addK', '+ Candidate', 'Add a candidate') + eb('addG', '+ Ballot group', 'Add a group of identical ballots');
    case 'grp': return eb('addD', '+ Member', 'Add a decision maker') + eb('eqD', 'Same importance', 'Give every member the same importance');
    case 'game': return eb('addR', '+ Row strategy', 'Add a strategy for the row player') + eb('addC', '+ Column strategy', 'Add a strategy for the column player') + eb('zs', 'Make zero-sum', 'Set the column player’s payoffs to minus the row player’s');
    case 'dem': return eb('addF', '+ Factor', 'Add a factor');
    case 'risk': return eb('addR', '+ Failure mode', 'Add a failure mode');
    default: return '';
  }
}
const ED = {
  m(P, sc) {
    const rows = sc.ed || ['u', 'dir', 'w'], n = P.crit.length, wn = MC.W(P);
    const cell = (r, j) => {
      const R = EDROW[r], c = P.crit[j], path = `crit.${j}.${r}`;
      if (R.t === 'dir') return selE(path, c.dir, [[1, 'more is better ↑'], [-1, 'less is better ↓']], 'dir', { al: c.n + ' direction' });
      if (R.t === 'pf') return selE(path, c.pf, MC.PFN, 's', { al: c.n + ' preference function' });
      if (R.t === 's') return inS(path, c[r], { al: c.n + ' ' + R.l, ph: R.ph });
      return inN(path, c[r], { t: R.t, al: c.n + ' ' + R.l, ph: R.t === 'n?' ? '–' : '' }) + (r === 'w' ? `<span class="wp" data-d="wp${j}">${pct(wn[j], 0)}</span>` : '');
    };
    let h = `<div class="tscroll"><table class="edt"><tr><th class="c0">Criterion →</th>${P.crit.map((c, j) => `<th class="kh" style="border-top-color:${KC(j)}">${inS(`crit.${j}.n`, c.n, { al: 'Criterion name' })}${n > 1 ? xb('delC', `data-j="${j}"`, 'Remove ' + c.n) : ''}</th>`).join('')}</tr>`;
    for (const r of rows) h += `<tr class="meta"><th class="c0" title="${esc(EDROW[r].h || '')}">${EDROW[r].l}</th>${P.crit.map((_, j) => `<td>${cell(r, j)}</td>`).join('')}</tr>`;
    h += `<tr class="sep"><th class="c0">Alternatives ↓</th><td colspan="${n}"></td></tr>`;
    h += P.alts.map((a, i) => `<tr><th class="c0 ah"><i class="lg-dot" style="background:${AC(i)}"></i>${inS(`alts.${i}`, a, { al: 'Alternative name' })}${P.alts.length > 2 ? xb('delA', `data-i="${i}"`, 'Remove ' + a) : ''}</th>${P.crit.map((_, j) => `<td>${inN(`X.${i}.${j}`, P.X[i][j], { al: a + ', ' + P.crit[j].n })}</td>`).join('')}</tr>`).join('');
    h += '</table></div>';
    h += `<div class="paste" hidden><p class="hint">Paste a table copied from a spreadsheet (tab-, comma- or semicolon-separated). First row: a corner cell, then the criterion names. Optional rows starting with <b>direction</b> (max/min) and <b>weight</b>. Then one row per alternative: its name and its values.</p><textarea class="ed" rows="7" spellcheck="false" placeholder="Car\tPrice\tSafety\tComfort&#10;direction\tmin\tmax\tmax&#10;weight\t40\t35\t25&#10;Hatchback\t24\t82\t6&#10;Sedan\t31\t88\t8"></textarea><div class="row">${eb('pasteGo', 'Use this table', 'Replace the problem with the pasted table')}${eb('paste', 'Cancel', 'Close')}</div></div>`;
    if (sc.edx) h += sc.edx(P);
    return h;
  },
  pay(P) {
    const s = P.states.length;
    let h = `<div class="tscroll"><table class="edt"><tr><th class="c0">State of the world →</th>${P.states.map((x, j) => `<th class="kh">${inS(`states.${j}`, x, { al: 'State name' })}${s > 2 ? xb('delS', `data-j="${j}"`, 'Remove ' + x) : ''}</th>`).join('')}</tr>`;
    h += `<tr class="meta"><th class="c0">Probability <span class="wp" data-d="prsum"></span></th>${P.pr.map((p, j) => `<td>${inN(`pr.${j}`, p, { al: P.states[j] + ' probability' })}</td>`).join('')}</tr>`;
    h += `<tr class="sep"><th class="c0">Acts ↓ (payoff, ${esc(P.u || 'units')})</th><td colspan="${s}"></td></tr>`;
    h += P.acts.map((a, i) => `<tr><th class="c0 ah"><i class="lg-dot" style="background:${AC(i)}"></i>${inS(`acts.${i}`, a, { al: 'Act name' })}${P.acts.length > 2 ? xb('delA', `data-i="${i}"`, 'Remove ' + a) : ''}</th>${P.states.map((_, j) => `<td>${inN(`X.${i}.${j}`, P.X[i][j], { al: a + ' if ' + P.states[j] })}</td>`).join('')}</tr>`).join('');
    h += `<tr class="sep"><th class="c0">Test: ${inS('test.name', P.test.name, { al: 'Test name', cls: 'tn' })} cost ${inN('test.cost', P.test.cost, { al: 'Test cost', cls: 'sm' })}</th><td colspan="${s}" class="hint">P(result | state): each column sums to 1</td></tr>`;
    h += P.test.sig.map((g, k) => `<tr><th class="c0">${inS(`test.sig.${k}`, g, { al: 'Test result' })}${P.test.sig.length > 2 ? xb('delG', `data-k="${k}"`, 'Remove ' + g) : ''}</th>${P.states.map((_, j) => `<td>${inN(`test.L.${k}.${j}`, P.test.L[k][j], { al: g + ' given ' + P.states[j] })}</td>`).join('')}</tr>`).join('');
    h += `<tr class="meta"><th class="c0">Column sums</th>${P.states.map((_, j) => `<td class="v" data-d="lsum${j}"></td>`).join('')}</tr></table></div><p class="edn">Units: ${inS('u', P.u, { al: 'Unit of the payoffs', cls: 'sm' })}</p>`;
    return h;
  },
  tree(P) {
    const kids = (id) => P.nodes.map((x, i) => [x, i]).filter(([x]) => x.par === id), out = [];
    const walk = (i, d) => { out.push([i, d]); for (const [x, j] of kids(P.nodes[i].id)) { void x; walk(j, d + 1); } };
    walk(0, 0);
    const par = (x) => P.nodes.find((y) => y.id === x.par);
    return `<div class="tscroll"><table class="edt tr"><tr><th>Node</th><th>Kind</th><th>Probability</th><th>Payoff</th><th></th></tr>${out.map(([i, d]) => {
      const x = P.nodes[i], pp = par(x), ch = pp && pp.k === 'c';
      return `<tr><td style="padding-left:${6 + d * 18}px"><span class="nk ${x.k}">${x.k === 'd' ? '■' : x.k === 'c' ? '●' : '◀'}</span>${inS(`nodes.${i}.lab`, x.lab, { al: 'Node label' })}</td><td>${selE(`nodes.${i}.k`, x.k, [['d', 'decision'], ['c', 'chance'], ['t', 'payoff']], 's', { al: 'Node kind' })}</td><td>${ch ? inN(`nodes.${i}.pr`, x.pr ?? 0, { al: 'Probability', cls: 'sm' }) + (kids(pp.id).length ? `<span class="wp" data-d="ps${i}"></span>` : '') : ''}</td><td>${x.k === 't' ? inN(`nodes.${i}.v`, x.v, { al: 'Payoff', cls: 'sm' }) : ''}</td><td class="nw">${x.k !== 't' ? eb('kid', '+', 'Add a branch here', `data-i="${i}"`) : ''}${i > 0 ? xb('delN', `data-i="${i}"`, 'Remove this branch and everything after it') : ''}</td></tr>`;
    }).join('')}</table></div><p class="edn">■ decision (you choose) · ● chance (probabilities on its branches should sum to 1) · ◀ payoff. A payoff is the total outcome of the path, including costs paid along the way.</p>`;
  },
  vote(P) {
    return `<div class="tscroll"><table class="edt"><tr><th class="c0">Candidates</th><td colspan="2">${P.cands.map((c, k) => `<span class="cand"><i class="lg-dot" style="background:${AC(k)}"></i>${inS(`cands.${k}`, c, { al: 'Candidate', cls: 'sm2' })}${P.cands.length > 2 ? xb('delK', `data-k="${k}"`, 'Remove ' + c) : ''}</span>`).join('')}</td></tr>
      <tr class="sep"><th class="c0">Voters</th><th>Ballot, best first (use “&gt;”, names or initials)</th><th></th></tr>
      ${P.groups.map((g, i) => `<tr><td>${inN(`groups.${i}.n`, g.n, { al: 'Number of voters', cls: 'sm' })}</td><td>${inS(`groups.${i}.ord`, g.ord.map((k) => P.cands[k]).join(' > '), { al: 'Ballot', cls: 'wide' }).replace('data-t="s"', 'data-t="ballot"')}</td><td>${P.groups.length > 1 ? xb('delG', `data-i="${i}"`, 'Remove this group') : ''}</td></tr>`).join('')}
      <tr class="meta"><th class="c0">Total</th><td class="v" data-d="nvot"></td><td></td></tr></table></div><p class="edn">Candidates left off a ballot count as tied at the bottom.</p>`;
  },
  grp(P) {
    const M = pb('m'), n = M.crit.length;
    return `<div class="tscroll"><table class="edt"><tr><th class="c0">Member</th><th>Importance</th>${M.crit.map((c, j) => `<th class="kh" style="border-top-color:${KC(j)}">${esc(c.n)}</th>`).join('')}<th></th></tr>${P.dms.map((d, i) => `<tr><th class="c0">${inS(`dms.${i}.n`, d.n, { al: 'Member name' })}</th><td>${inN(`dms.${i}.imp`, d.imp, { al: 'Importance', cls: 'sm' })}</td>${range(n).map((j) => `<td>${inN(`dms.${i}.w.${j}`, d.w[j] ?? 0, { al: d.n + ' weight for ' + M.crit[j].n })}</td>`).join('')}<td>${P.dms.length > 2 ? xb('delD', `data-i="${i}"`, 'Remove ' + d.n) : ''}</td></tr>`).join('')}</table></div><p class="edn">Each member’s weights for the criteria of the decision matrix above (normalised per member). Importance weighs the members when the panel is combined.</p>`;
  },
  game(P) {
    return `<div class="tscroll"><table class="edt gm"><tr><th class="c0">Row player ↓ · column player →</th>${P.C.map((c, j) => `<th class="kh">${inS(`C.${j}`, c, { al: 'Column strategy' })}${P.C.length > 2 ? xb('delC', `data-j="${j}"`, 'Remove ' + c) : ''}</th>`).join('')}</tr>${P.R.map((r, i) => `<tr><th class="c0 ah">${inS(`R.${i}`, r, { al: 'Row strategy' })}${P.R.length > 2 ? xb('delR', `data-i="${i}"`, 'Remove ' + r) : ''}</th>${P.C.map((_, j) => `<td><span class="bim">${inN(`A.${i}.${j}`, P.A[i][j], { al: 'Row payoff', cls: 'pa' })}<span>,</span>${inN(`B.${i}.${j}`, P.B[i][j], { al: 'Column payoff', cls: 'pb' })}</span></td>`).join('')}</tr>`).join('')}</table></div><p class="edn">Each cell: the row player’s payoff, then the column player’s.</p>`;
  },
  dem(P) {
    const n = P.f.length;
    return `<div class="tscroll"><table class="edt"><tr><th class="c0">Row drives column →</th>${P.f.map((f, j) => `<th class="kh vt" title="${esc(f)}">${esc(short(f, 12))}</th>`).join('')}</tr>${P.f.map((f, i) => `<tr><th class="c0 ah">${inS(`f.${i}`, f, { al: 'Factor name' })}${n > 2 ? xb('delF', `data-i="${i}"`, 'Remove ' + f) : ''}</th>${range(n).map((j) => `<td>${i === j ? '<span class="hint">–</span>' : selE(`M.${i}.${j}`, P.M[i][j], [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4']], 'n', { al: f + ' drives ' + P.f[j] })}</td>`).join('')}</tr>`).join('')}</table></div><p class="edn">0 no influence · 1 low · 2 medium · 3 high · 4 very high.</p>`;
  },
  risk(P) {
    return `<div class="tscroll"><table class="edt rk2"><tr><th>Failure mode</th><th>Effect</th><th title="Severity of the effect, 1–10">S</th><th title="Occurrence: how likely, 1–10">O</th><th title="Detection: 10 = almost impossible to detect in time">D</th><th>Recommended action</th><th>S′</th><th>O′</th><th>D′</th><th></th></tr>${P.rows.map((r, i) => `<tr><td>${inS(`rows.${i}.n`, r.n, { al: 'Failure mode' })}</td><td>${inS(`rows.${i}.e`, r.e, { al: 'Effect' })}</td>${['S', 'O', 'D'].map((k) => `<td>${inN(`rows.${i}.${k}`, r[k], { al: k, cls: 'xs' })}</td>`).join('')}<td>${inS(`rows.${i}.a`, r.a, { al: 'Action' })}</td>${['S2', 'O2', 'D2'].map((k) => `<td>${inN(`rows.${i}.${k}`, r[k], { al: k, cls: 'xs' })}</td>`).join('')}<td>${P.rows.length > 1 ? xb('delR', `data-i="${i}"`, 'Remove this row') : ''}</td></tr>`).join('')}</table></div><p class="edn">Ratings 1–10. S′, O′, D′ are the expected ratings after the action.</p>`;
  },
};
/* derived figures inside the editor that change while typing (no re-render, so the cursor stays put) */
function edDerived() {
  const box = $('edBox'); if (!box || !CUR.sc) return;
  for (const k of scKinds(CUR.sc)) {
    const P = pb(k), sel = box.querySelector(`[data-ex="${k}"]`);
    if (sel && sel.value !== PB.src[k]) { if (![...sel.options].some((o) => o.value === PB.src[k])) sel.insertAdjacentHTML('beforeend', `<option value="${PB.src[k]}">My problem (saved in this browser)</option>`); sel.value = PB.src[k]; }
    if (k === 'm') { const w = MC.W(P); w.forEach((v, j) => { const e = box.querySelector(`[data-d="wp${j}"]`); if (e) e.textContent = pct(v, 0); }); }
    if (k === 'pay') { const s = sum(P.pr), e = box.querySelector('[data-d="prsum"]'); if (e) { e.textContent = 'Σ = ' + fmtN(s, 4); e.classList.toggle('bad-t', Math.abs(s - 1) > 1e-6); } P.states.forEach((_, j) => { const t = sum(P.test.L.map((r) => r[j])), c = box.querySelector(`[data-d="lsum${j}"]`); if (c) { c.textContent = fmtN(t, 4); c.classList.toggle('bad-t', Math.abs(t - 1) > 1e-6); } }); }
    if (k === 'vote') { const e = box.querySelector('[data-d="nvot"]'); if (e) e.textContent = sum(P.groups.map((g) => g.n)) + ' voters'; }
    if (k === 'tree') P.nodes.forEach((x, i) => { const e = box.querySelector(`[data-d="ps${i}"]`); if (!e) return; const s = sum(P.nodes.filter((y) => y.par === x.par).map((y) => +y.pr || 0)); e.textContent = Math.abs(s - 1) > 1e-6 ? 'Σ ' + fmtN(s, 3) : ''; e.classList.toggle('bad-t', Math.abs(s - 1) > 1e-6); });
  }
}
function setPath(o, path, v) { const ks = path.split('.'); let t = o; for (let i = 0; i < ks.length - 1; i++) t = t[/^\d+$/.test(ks[i]) ? +ks[i] : ks[i]]; t[/^\d+$/.test(ks[ks.length - 1]) ? +ks[ks.length - 1] : ks[ks.length - 1]] = v; }
const parseNum = (s) => { const t = String(s).trim().replace(/−/g, '-').replace(/\s/g, ''); if (/^-?\d+\/\d+$/.test(t)) { const [a, b] = t.split('/'); return +b ? +a / +b : NaN; } return t === '' ? NaN : +t.replace(',', '.'); };
function parseBallot(s, cands) {
  const parts = String(s).split(/>|,|;/).map((x) => x.trim()).filter(Boolean), out = [];
  for (const p of parts) {
    let k = cands.findIndex((c) => c.toLowerCase() === p.toLowerCase());
    if (k < 0) { const m = cands.map((c, i) => [c, i]).filter(([c]) => c.toLowerCase().startsWith(p.toLowerCase())); if (m.length === 1) k = m[0][1]; }
    if (k < 0) throw new Error(`“${p}” is not a candidate`); if (out.includes(k)) throw new Error(`${cands[k]} appears twice`); out.push(k);
  }
  if (!out.length) throw new Error('Empty ballot'); return out;
}
function edInput(el) {
  const kind = el.closest('.eds').dataset.kind, P = pb(kind), path = el.dataset.e, t = el.dataset.t;
  let v;
  try {
    if (t === 's') v = el.value;
    else if (t === 'dir') v = +el.value;
    else if (t === 'ballot') v = parseBallot(el.value, P.cands);
    else { v = parseNum(el.value); if (t === 'n?' && String(el.value).trim() === '') v = null; else if (!Number.isFinite(v)) throw new Error('not a number'); }
  } catch (e) { el.classList.add('bad'); el.title = e.message; return; }
  el.classList.remove('bad'); el.title = '';
  if (t === 'saaty') {
    /* a matrix that still follows the data is copied into the problem when its first judgment is edited */
    const sg = path.split('.'), n = P.crit.length;
    if (sg[1] === 'C' && !P.ahp.C) P.ahp.C = MC.pairFromW(MC.W(P));
    if (sg[1] === 'A') { if (!P.ahp.A) P.ahp.A = range(n).map(() => null); if (!P.ahp.A[+sg[2]]) P.ahp.A[+sg[2]] = MC.pairFromCol(P, +sg[2]); }
    const M = sg[1] === 'C' ? P.ahp.C : P.ahp.A[+sg[2]], a = +sg[sg.length - 2], b = +sg[sg.length - 1]; M[a][b] = v; M[b][a] = 1 / v; pbTouch(kind, 'struct'); return;
  }
  setPath(P, path, v);
  if (kind === 'tree') FIX.tree(P);
  if (kind === 'game' && P.zs && /^A\./.test(path)) { const [, i, j] = path.split('.'); P.B[+i][+j] = -v; }
  const structural = el.tagName === 'SELECT' && (path.endsWith('.k') || path.startsWith('nodes'));
  pbTouch(kind, structural ? 'struct' : 'val');
}
/* structural edits: rows and columns */
const OPS = {
  m: {
    addA(P) { const k = P.alts.length + 1; P.alts.push('Alternative ' + k); P.X.push(P.crit.map((_, j) => +mean(MC.col(P.X, j)).toPrecision(3))); if (P.ahp.A) P.ahp.A = null; },
    delA(P, d) { const i = +d.i; P.alts.splice(i, 1); P.X.splice(i, 1); if (P.ahp.A) P.ahp.A.forEach((M) => { if (!M) return; M.splice(i, 1); M.forEach((r) => r.splice(i, 1)); }); },
    addC(P) { const j = P.crit.length; P.crit.push({ n: 'Criterion ' + (j + 1), u: '', dir: 1, w: +mean(P.crit.map((c) => c.w)).toPrecision(3) || 1 }); P.X.forEach((r) => r.push(5)); if (P.ahp.C) { P.ahp.C.forEach((r) => r.push(1)); P.ahp.C.push(new Array(j + 1).fill(1)); } if (P.ahp.A) P.ahp.A.push(null); P.prof.forEach((b) => b.push(5)); },
    delC(P, d) { const j = +d.j; P.crit.splice(j, 1); P.X.forEach((r) => r.splice(j, 1)); if (P.ahp.C) { P.ahp.C.splice(j, 1); P.ahp.C.forEach((r) => r.splice(j, 1)); } if (P.ahp.A) P.ahp.A.splice(j, 1); P.prof.forEach((b) => b.splice(j, 1)); P.bw = null; },
    blank() { return { name: 'My problem', alts: ['Option A', 'Option B', 'Option C'], crit: [{ n: 'Cost', u: '$', dir: -1, w: 1 }, { n: 'Quality', u: '1–10', dir: 1, w: 1 }, { n: 'Speed', u: '1–10', dir: 1, w: 1 }], X: [[100, 6, 5], [120, 8, 6], [90, 5, 8]] }; },
  },
  pay: {
    addA(P) { P.acts.push('Act ' + (P.acts.length + 1)); P.X.push(P.states.map(() => 0)); },
    delA(P, d) { P.acts.splice(+d.i, 1); P.X.splice(+d.i, 1); },
    addS(P) { P.states.push('State ' + (P.states.length + 1)); P.X.forEach((r) => r.push(0)); P.pr.push(0); P.test.L.forEach((r, k) => r.push(1 / P.test.sig.length)); void 0; },
    delS(P, d) { const j = +d.j; P.states.splice(j, 1); P.X.forEach((r) => r.splice(j, 1)); P.pr.splice(j, 1); P.test.L.forEach((r) => r.splice(j, 1)); },
    addG(P) { P.test.sig.push('Result ' + (P.test.sig.length + 1)); P.test.L.push(P.states.map(() => 0)); },
    delG(P, d) { P.test.sig.splice(+d.k, 1); P.test.L.splice(+d.k, 1); },
    normPr(P) { const s = sum(P.pr) || 1; P.pr = P.pr.map((p) => +(p / s).toPrecision(6)); },
    blank() { return { name: 'My problem', u: '', acts: ['Act A', 'Act B'], states: ['Good', 'Bad'], pr: [0.5, 0.5], X: [[100, -50], [20, 10]], test: { name: 'Test', cost: 5, sig: ['Positive', 'Negative'], L: [[0.8, 0.3], [0.2, 0.7]] } }; },
  },
  tree: {
    kid(P, d) { const pa = P.nodes[+d.i]; if (pa.k === 't') pa.k = 'c'; const n = P.nodes.filter((x) => x.par === pa.id).length, id = 'n' + Date.now().toString(36) + Math.floor(Math.random() * 1e3); P.nodes.push({ id, par: pa.id, k: 't', lab: pa.k === 'c' ? 'Outcome ' + (n + 1) : 'Option ' + (n + 1), pr: pa.k === 'c' ? 0 : undefined, v: 0 }); },
    delN(P, d) { const gone = new Set([P.nodes[+d.i].id]); let grow = true; while (grow) { grow = false; for (const x of P.nodes) if (gone.has(x.par) && !gone.has(x.id)) { gone.add(x.id); grow = true; } } P.nodes = P.nodes.filter((x) => !gone.has(x.id)); },
    blank() { const T = treeB(), r = T.add(null, 'd', 'Decide'); T.add(r, 't', 'Safe option', { v: 50 }); const c = T.add(r, 'c', 'Risky option'); T.add(c, 't', 'Success', { pr: 0.6, v: 120 }); T.add(c, 't', 'Failure', { pr: 0.4, v: -40 }); return { name: 'My tree', nodes: T.nodes }; },
  },
  vote: {
    addK(P) { const k = P.cands.length; P.cands.push(String.fromCharCode(65 + (k % 26)) + (k >= 26 ? k : '')); P.groups.forEach((g) => g.ord.push(k)); },
    delK(P, d) { const k = +d.k; P.cands.splice(k, 1); P.groups.forEach((g) => { g.ord = g.ord.filter((x) => x !== k).map((x) => (x > k ? x - 1 : x)); }); P.groups = P.groups.filter((g) => g.ord.length); },
    addG(P) { P.groups.push({ n: 1, ord: range(P.cands.length) }); },
    delG(P, d) { P.groups.splice(+d.i, 1); },
    blank() { return { name: 'My election', cands: ['A', 'B', 'C'], groups: [{ n: 4, ord: [0, 1, 2] }, { n: 3, ord: [1, 2, 0] }, { n: 2, ord: [2, 1, 0] }] }; },
  },
  grp: {
    addD(P) { P.dms.push({ n: 'Member ' + (P.dms.length + 1), imp: 1, w: pb('m').crit.map((c) => c.w) }); },
    delD(P, d) { P.dms.splice(+d.i, 1); },
    eqD(P) { P.dms.forEach((x) => (x.imp = 1)); },
    blank() { const M = pb('m'); return { name: 'My panel', dms: [{ n: 'Member 1', imp: 1, w: M.crit.map((c) => c.w) }, { n: 'Member 2', imp: 1, w: M.crit.map(() => 1) }] }; },
  },
  game: {
    addR(P) { P.R.push('Row ' + (P.R.length + 1)); P.A.push(P.C.map(() => 0)); P.B.push(P.C.map(() => 0)); },
    delR(P, d) { P.R.splice(+d.i, 1); P.A.splice(+d.i, 1); P.B.splice(+d.i, 1); },
    addC(P) { P.C.push('Col ' + (P.C.length + 1)); P.A.forEach((r) => r.push(0)); P.B.forEach((r) => r.push(0)); },
    delC(P, d) { const j = +d.j; P.C.splice(j, 1); P.A.forEach((r) => r.splice(j, 1)); P.B.forEach((r) => r.splice(j, 1)); },
    zs(P) { P.B = P.A.map((r) => r.map((v) => -v)); },
    blank() { return { name: 'My game', R: ['Up', 'Down'], C: ['Left', 'Right'], A: [[2, 0], [3, 1]], B: [[2, 3], [0, 1]] }; },
  },
  dem: {
    addF(P) { P.f.push('Factor ' + (P.f.length + 1)); P.M.forEach((r) => r.push(0)); P.M.push(P.f.map(() => 0)); },
    delF(P, d) { const i = +d.i; P.f.splice(i, 1); P.M.splice(i, 1); P.M.forEach((r) => r.splice(i, 1)); },
    blank() { return { name: 'My factors', f: ['Factor 1', 'Factor 2', 'Factor 3'], M: [[0, 2, 1], [1, 0, 3], [0, 1, 0]] }; },
  },
  risk: {
    addR(P) { P.rows.push({ n: 'New failure mode', e: '', a: '', S: 5, O: 5, D: 5, S2: 5, O2: 3, D2: 5 }); },
    delR(P, d) { P.rows.splice(+d.i, 1); },
    blank() { return { name: 'My FMEA', rows: [{ n: 'Failure mode 1', e: 'Effect', a: 'Action', S: 6, O: 4, D: 5, S2: 6, O2: 2, D2: 4 }] }; },
  },
};
function pasteTable(txt) {
  const lines = txt.split(/\r?\n/).map((l) => l.trim()).filter(Boolean); if (lines.length < 2) throw new Error('Paste at least a header row and one alternative');
  const sep = lines[0].includes('\t') ? '\t' : lines[0].includes(';') ? ';' : ',', cells = lines.map((l) => l.split(sep).map((c) => c.trim()));
  const head = cells[0].slice(1).filter((c, i, a) => c || i < a.length - 1); if (!head.length) throw new Error('No criteria in the first row');
  const n = head.length, dir = head.map(() => 1), w = head.map(() => 1), alts = [], X = [];
  for (const r of cells.slice(1)) {
    const k = (r[0] || '').toLowerCase();
    if (/^(dir|direction|sense|max\/min)/.test(k)) { r.slice(1, n + 1).forEach((v, j) => (dir[j] = /min|cost|less|-|↓/i.test(v) ? -1 : 1)); continue; }
    if (/^(w|weight|weights)$/.test(k)) { r.slice(1, n + 1).forEach((v, j) => { const x = parseNum(v); if (Number.isFinite(x)) w[j] = x; }); continue; }
    const vals = r.slice(1, n + 1).map(parseNum); if (vals.some((v) => !Number.isFinite(v))) throw new Error(`Row “${r[0]}” has a value that is not a number`);
    alts.push(r[0] || 'Alternative ' + (alts.length + 1)); X.push(vals);
  }
  if (alts.length < 2) throw new Error('At least two alternatives are needed');
  return { name: 'Pasted problem', alts, crit: head.map((c, j) => ({ n: c, u: '', dir: dir[j], w: w[j] })), X };
}
function csvOf(P) {
  const q = (s) => (/[",;\n]/.test(s) ? '"' + String(s).replace(/"/g, '""') + '"' : s);
  return [['', ...P.crit.map((c) => q(c.n))], ['direction', ...P.crit.map((c) => (c.dir > 0 ? 'max' : 'min'))], ['weight', ...P.crit.map((c) => c.w)], ...P.alts.map((a, i) => [q(a), ...P.X[i]])].map((r) => r.join(',')).join('\n');
}
function bindEditor() {
  const box = $('edBox');
  box.addEventListener('input', (e) => { const el = e.target; if (el.dataset.e && el.tagName === 'INPUT') edInput(el); });
  box.addEventListener('change', (e) => {
    const el = e.target;
    if (el.dataset.ex) { const kind = el.dataset.ex; if (el.value === 'link') return; pbUse(kind, el.value); return; }
    if (el.dataset.open) { const f = el.files && el.files[0]; if (!f) return; f.text().then((t) => { const kind = el.dataset.open; try { const d = JSON.parse(t); PB.cur[kind] = FIX[kind](d.problem || d); PB.src[kind] = 'my'; pbTouch(kind, 'struct'); toast('Problem opened'); } catch (err) { toast('Could not read that file: ' + err.message); } }); return; }
    if (el.dataset.e && el.tagName === 'SELECT') edInput(el);
  });
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ed]'); if (!b) return;
    const kind = b.closest('.eds').dataset.kind, P = pb(kind), op = b.dataset.ed;
    if (op === 'paste') { const p = b.closest('.eds').querySelector('.paste'); if (p) { p.hidden = !p.hidden; if (!p.hidden) p.querySelector('textarea').focus(); } return; }
    if (op === 'pasteGo') { try { PB.cur.m = FIX.m(pasteTable(b.closest('.eds').querySelector('.paste textarea').value)); PB.src.m = 'my'; pbTouch('m', 'struct'); toast('Table pasted: ' + PB.cur.m.alts.length + ' alternatives × ' + PB.cur.m.crit.length + ' criteria'); } catch (err) { toast(err.message); } return; }
    if (op === 'csv') { download(`${P.name.replace(/[^\w-]+/g, '-').toLowerCase() || 'problem'}.csv`, csvOf(P), 'text/csv'); return; }
    if (op === 'json') { download(`${P.name.replace(/[^\w-]+/g, '-').toLowerCase() || 'problem'}.json`, JSON.stringify({ tool: 'Decision Support Explorer', kind, problem: P }, null, 1), 'application/json'); return; }
    if (op === 'blank') { PB.cur[kind] = FIX[kind](OPS[kind].blank()); PB.src[kind] = 'my'; pbTouch(kind, 'struct'); return; }
    if (OPS[kind] && OPS[kind][op]) { OPS[kind][op](P, b.dataset); if (kind === 'game' && op === 'zs') P.zs = true; PB.cur[kind] = FIX[kind](P); pbTouch(kind, 'struct'); return; }
    if (CUR.sc.edAct) { const r = CUR.sc.edAct(op, P, b.dataset); if (r === 'view') { restart(false); buildSetup(); edRender(); updStatement(); saveHash(); } else if (r) pbTouch(kind, r === true ? 'struct' : r); }
  });
}

/* ---------- the weights block in the setup sheet ---------- */
function wtsHTML() {
  const P = pb('m'), w = MC.W(P), mx = Math.max(100, ...P.crit.map((c) => c.w));
  return `<div class="wts">${P.crit.map((c, j) => `<div class="wrow"><span class="wn" style="border-color:${KC(j)}" title="${esc(c.n)}">${esc(short(c.n, 18))}</span><input type="range" min="0" max="${mx}" step="1" value="${c.w}" data-wj="${j}" aria-label="Weight of ${esc(c.n)}"><span class="wv" data-wv="${j}">${pct(w[j], 0)}</span></div>`).join('')}</div><div class="row" style="margin-top:6px">${['eq', 'roc', 'ent'].map((k) => `<button class="btn sm" data-wset="${k}">${{ eq: 'Equal', roc: 'From ranks', ent: 'Entropy' }[k]}</button>`).join('')}</div><p class="hint" style="margin-top:6px">Slide to change the importance of each criterion; the shares are the normalised weights.</p>`;
}
function wtsSync() { const P = pb('m'), w = MC.W(P); document.querySelectorAll('#setup [data-wv]').forEach((e) => (e.textContent = pct(w[+e.dataset.wv], 0))); document.querySelectorAll('#edBox [data-e^="crit."][data-e$=".w"]').forEach((e) => { const j = +e.dataset.e.split('.')[1]; if (document.activeElement !== e) e.value = numS(P.crit[j].w); }); edDerived(); }
function bindWts() {
  const root = $('setup');
  root.addEventListener('input', (e) => { const el = e.target; if (el.dataset.wj === undefined) return; const P = pb('m'); P.crit[+el.dataset.wj].w = +el.value; pbTouch('m', 'slider'); });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-wset]'); if (!b) return; const P = pb('m'), k = b.dataset.wset;
    const w = k === 'eq' ? P.crit.map(() => 1) : k === 'roc' ? MC.rankW(P.crit.map((c) => c.rk), 'roc') : MC.entropyW(P).w;
    P.crit.forEach((c, j) => (c.w = +(100 * w[j] / Math.max(...w)).toFixed(1)));
    pbTouch('m', 'struct');
  });
}
