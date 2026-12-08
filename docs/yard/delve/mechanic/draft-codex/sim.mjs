// One isolated fight per fixture and seed. Run with node, with no dependencies.
const SEEDS = [17, 91, 217, 503, 801, 1229, 2903, 4099];
const HAND_SIZE = 3;
const TURN_LIMIT = 45;
const SEARCH_DEPTH = 3;
const SEARCH_WIDTH = 5;
const SPIKES = ['deepEdge', 'archfall', 'wideLamp'];
const STARTER = ['pick', 'pick', 'pick', 'split', 'bar', 'bar', 'wall', 'prop', 'lamp', 'whet'];
const EDGE = new Set(['pick', 'split', 'bar', 'deepEdge']);
const KITS = [
  ['dew', 'song'], ['colour', 'warmth'], ['song', 'warmth', 'colour'], ['dew', 'warmth', 'colour'],
  ['dew', 'song', 'warmth'], ['song', 'warmth'], ['dew', 'colour'], ['dew', 'song', 'colour'],
];

// Pattern entries are damage, guard, wall-bypassing damage, mend, call or quiet.
// Two entries joined by | are an equiprobable intent picked before Wren acts.
function foe(hp, pattern, traits = '') {
  return { hp, pattern: pattern.split(' '), traits: traits.split(',').filter(Boolean) };
}

const FIGHTS = [
  [1, 'ordinary', 'The Stones Get Up', [foe(25, 'q 6|10 g4 8', 'stone,hidden'), foe(13, '3 5', 'stone')]],
  [1, 'ordinary', 'The Bread Store', [foe(32, '7 g7 12'), foe(15, 'q 6')]],
  [1, 'ordinary', 'Wolves at the Fold', [foe(24, '5 q 9'), foe(14, 'q 6 4')]],
  [1, 'ordinary', 'Rime in the Vein', [foe(39, 'q 8|14 g5 11', 'stone,hidden')], 12],
  [1, 'ordinary', 'The Dropped Pail', [foe(34, 'q 6|15 9', 'stone,hidden'), foe(15, '5 q 7', 'stone')]],
  [1, 'elite', 'The Ridge Stone', [foe(59, 'q 9|16 g10 b11', 'stone,hidden')]],
  [1, 'elite', 'The Noon Captain', [foe(51, '8 g10 15'), foe(20, 'q 7 7')]],
  [1, 'boss', 'The Great Tor', [foe(86, '7 q 13|20 g12 b14', 'stone,hidden')]],
  [2, 'ordinary', 'Salt-Eels', [foe(38, 'b9 11 q', 'beast'), foe(26, 'q 9 11', 'beast')]],
  [2, 'ordinary', 'The Brine Crust', [foe(45, 'g8 16 q 13', 'beast'), foe(26, '10 q 11', 'beast')], 19],
  [2, 'ordinary', 'Watch on the Shelf', [foe(48, '9 14 g10'), foe(27, 'q 10 g6')]],
  [2, 'ordinary', 'The Shell', [foe(75, 'g14 13 q b19', 'beast')]],
  [2, 'elite', 'The Salt Serpent', [foe(105, 'q b16 23 g12 b14', 'beast')]],
  [2, 'boss', 'Maren on the Salt Stair', [foe(113, '13 g15 21 b16'), foe(29, 'q 8 12')]],
  [3, 'ordinary', 'The Cage-Tenders', [foe(68, 'g16 22 14|20', 'hidden'), foe(37, 'q 10 14')], 28],
  [3, 'ordinary', 'The Heat-Hungry', [foe(65, 'b17 q 17|25', 'hidden'), foe(36, 'q b10 14')]],
  [3, 'ordinary', 'The Colour Vault', [foe(91, 'q 17|28 b21 g18', 'hidden')]],
  [3, 'elite', 'The First Thing', [foe(151, 'q b22 23|36 g14 b21', 'hidden')]],
  [3, 'elite', "Stowe's Steward", [foe(128, 'g16 18|30 b20', 'hidden'), foe(36, 'q 12 15')]],
  [3, 'boss', 'Aldous Stowe', [foe(171, '14|25 g14 m18 a b25|36 26', 'hidden,stowe')]],
];

function randomStream(seed) {
  let word = seed >>> 0;
  return () => {
    word = (word + 0x6D2B79F5) >>> 0;
    let value = Math.imul(word ^ (word >>> 15), word | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(cards, random) {
  const shuffled = cards.slice();
  for (let index = shuffled.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }
  return shuffled;
}

function maxHealth(act) {
  return 37 + 3 * act;
}

function startFight(fight, seed, index, seat, spikeProbe) {
  const [act, rank, name, foes, seam = 0] = fight;
  const kit = name === 'Aldous Stowe' ? KITS[seat] : [];
  const deck = spikeProbe === 'starter' ? STARTER.slice()
    : [...STARTER, spikeProbe ?? SPIKES[seat % SPIKES.length]];
  if (!spikeProbe && (act > 1 || name === 'The Great Tor')) deck.push('pail');
  if (!spikeProbe && act > 1) deck.push(act === 2 ? 'split' : 'bar');
  const deckSeed = seed + 4049 * index;
  const state = {
    act, rank, name, kit, seed: deckSeed, sample: null, hand: [], discard: [],
    draw: shuffle(deck, randomStream(deckSeed)), shuffleCount: 0, turn: 0,
    tier: spikeProbe ? 0 : act - 1,
    notch: !spikeProbe && act === 3 ? 1 : 0,
    hp: maxHealth(act), guard: 0, wall: 0, props: 0, lamp: 0, lit: false, hone: 0,
    held: null, edgeRepeats: 0, engines: [], tolls: [], noise: 0,
    arrivalBill: !spikeProbe && seat % 3 !== 0,
    warmth: kit.includes('warmth'), seam, dug: false,
    enemies: [], nextEnemy: 0, end: null, damage: 0, rings: 0, paid: 0, fired: [], pulses: [],
  };
  foes.forEach(definition => arrive(state, definition));
  return openTurn(state);
}

function arrive(state, definition, idle = false) {
  state.enemies.push({
    ...definition, max: definition.hp, id: state.nextEnemy++, phase: 0,
    guard: 0, idle, arrival: idle, asleep: false, move: 'q',
  });
}

function copy(state) {
  return {
    ...state, hand: state.hand.slice(), discard: state.discard.slice(), draw: state.draw.slice(),
    engines: state.engines.map(engine => ({ ...engine })), tolls: state.tolls.slice(),
    enemies: state.enemies.map(enemy => ({ ...enemy })), fired: state.fired.slice(),
    pulses: state.pulses.slice(),
  };
}

function settle(state) {
  if (state.hp <= 0) state.end = 'loss';
  else if (!state.enemies.some(enemy => enemy.hp > 0)) state.end = 'win';
}

function strike(state, id, power) {
  const enemy = state.enemies.find(candidate => candidate.id === id && candidate.hp > 0);
  if (enemy === undefined) return;
  const blocked = Math.min(enemy.guard, power);
  enemy.guard -= blocked;
  const lost = Math.min(enemy.hp, power - blocked);
  enemy.hp -= lost;
  state.damage += lost;
  settle(state);
}

function hitAll(state, amount, stoneAmount = amount) {
  for (const enemy of state.enemies) {
    strike(state, enemy.id, enemy.traits.includes('stone') ? stoneAmount : amount);
  }
}

function light(state) {
  if (state.lit) return;
  state.lit = true;
  if (state.act === 2) {
    const beast = state.enemies.find(enemy => enemy.hp > 0 && !enemy.idle && enemy.traits.includes('beast'));
    if (beast) beast.asleep = true;
  }
}

function spendLamp(state) {
  if (state.lit || state.lamp === 0) return;
  state.lamp--;
  light(state);
}

function hidden(state, enemy) {
  const hasColour = enemy.traits.includes('stowe') && state.kit.includes('colour');
  const firstMoveTold = enemy.arrival && enemy.phase === 0;
  return enemy.traits.includes('hidden') && !state.lit && !hasColour && !firstMoveTold;
}

function pickMove(state, enemy, choice) {
  const options = enemy.pattern[enemy.phase % enemy.pattern.length].split('|');
  return options.length === 1 ? options[0] : options[choice];
}

function announce(state, enemy) {
  const moveKey = state.seed + 17029 * state.turn + 5323 * enemy.id;
  const outcome = state.sample !== null && hidden(state, enemy)
    ? (state.sample + state.turn + enemy.id) % 2
    : Math.floor(randomStream(moveKey)() * 2);
  return pickMove(state, enemy, outcome);
}

function drawHand(state) {
  while (state.hand.length < HAND_SIZE) {
    if (!state.draw.length) {
      if (!state.discard.length) break;
      const shuffleSeed = state.seed + 7333 * ++state.shuffleCount;
      state.draw = shuffle(state.discard, randomStream(shuffleSeed));
      state.discard = [];
    }
    state.hand.push(state.draw.pop());
  }
}

function openTurn(state) {
  if (state.end) return state;
  state.turn++;
  state.guard = 0;
  state.damage = 0;
  // The risk hook touches only risk fields, Wren's HP and the core enemy list.
  const due = state.noise + state.tolls.reduce((sum, bill) => sum + bill, 0);
  state.noise = 0;
  state.tolls = state.tolls.map(bill => bill + 2);
  state.hp -= due;
  state.paid += due;
  settle(state);
  if (state.end) return state;
  state.enemies = state.enemies.filter(enemy => enemy.hp > 0);
  state.enemies.forEach(enemy => { enemy.idle = false; enemy.asleep = false; });
  if (state.turn > 1 && state.arrivalBill) {
    const warning = [
      foe(9, '4 6', 'stone,hidden'), foe(14, '8 q', 'beast'), foe(19, '9 12', 'hidden'),
    ][state.act - 1];
    arrive(state, warning, true);
    state.arrivalBill = false;
  }
  state.lit = false;
  // Passive releases, in install order. Noise can defeat Wren before these act.
  for (const engine of state.engines) {
    engine.age++;
    if (!state.pulses.includes(engine.card)) state.pulses.push(engine.card);
    if (engine.card === 'deepEdge') state.edgeRepeats++;
    if (engine.card === 'archfall') {
      state.wall += 3 * engine.age;
      strike(state, state.enemies.find(enemy => enemy.hp > 0)?.id, 3 * engine.age);
    }
    if (engine.card === 'wideLamp') {
      light(state);
      hitAll(state, 4 * engine.age);
    }
    if (state.end) return state;
  }
  spendLamp(state);
  state.enemies.forEach(enemy => { enemy.move = announce(state, enemy); });
  drawHand(state);
  return state;
}

function actions(state) {
  const moves = [];
  const targets = state.enemies.filter(enemy => enemy.hp > 0).map(enemy => enemy.id);
  const aims = card => EDGE.has(card)
    ? (card === 'pick' && state.seam && !state.dug ? [...targets, 'seam'] : targets)
    : [null];
  for (const card of new Set(state.hand)) {
    moves.push({ mode: 'wind', card, target: null });
    for (const target of aims(card)) moves.push({ mode: 'take', card, target });
  }
  if (state.held) {
    const { card } = state.held;
    moves.push({ mode: 'lean', card, target: null });
    for (const target of aims(card)) {
      moves.push({ mode: 'release', card, target }, { mode: 'ring', card, target });
    }
  }
  if (!moves.length) moves.push({ mode: 'take', card: 'bare', target: targets[0] });
  return moves;
}

function edgeBase(state, card) {
  return { pick: 7 + 2 * state.tier, split: 4 + 2 * state.tier, bar: 4 + state.tier, deepEdge: 8 }[card];
}

function enemyResponse(state) {
  for (const enemy of state.enemies.slice()) {
    if (enemy.hp <= 0 || enemy.idle) continue;
    enemy.guard = 0;
    enemy.phase++;
    if (enemy.asleep) continue;
    const move = enemy.move;
    if (move === 'q') continue;
    if (move === 'a') {
      if (!state.kit.includes('song')) arrive(state, foe(24, '10 g6 13'), true);
      continue;
    }
    const power = Number(move.replace(/^[a-z]/, ''));
    if (move.startsWith('g')) {
      enemy.guard += power;
      continue;
    }
    if (move.startsWith('m')) {
      if (!state.kit.includes('dew')) enemy.hp = Math.min(enemy.max, enemy.hp + power);
      continue;
    }
    if (state.warmth && enemy.traits.includes('stowe')) {
      state.warmth = false;
      continue;
    }
    const guard = Math.min(state.guard, power);
    state.guard -= guard;
    const wall = move.startsWith('b') ? 0 : Math.min(state.wall, power - guard);
    state.wall -= wall;
    state.hp -= power - guard - wall;
    settle(state);
    if (state.end) return;
  }
}

function resolve(source, action) {
  const state = copy(source);
  const { mode, card, target } = action;
  if (mode === 'take' || mode === 'wind') {
    if (card !== 'bare') state.hand.splice(state.hand.indexOf(card), 1);
    if (state.held) state.discard.push(state.held.card);
    state.held = null;
  }
  if (mode === 'wind' || mode === 'lean') {
    state.held = { card, force: (state.held?.force ?? 0) + 2 + state.notch };
    if (state.props > 0) {
      state.props--;
      state.guard += 5;
    }
  } else {
    const baseForce = state.held?.force ?? 1;
    const force = mode === 'ring' ? 2 * baseForce : baseForce;
    state.held = null;
    if (card !== 'pail' && card !== 'bare') state.discard.push(card);
    if (mode === 'ring') {
      state.noise += baseForce * (baseForce + 1);
      state.rings++;
    }
    if (EDGE.has(card)) {
      const power = (edgeBase(state, card) + state.hone) * force;
      const repeats = (card === 'split' ? 2 : 1) + state.edgeRepeats;
      state.hone = 0;
      if (card === 'bar') state.guard += 4 * force;
      if (target === 'seam') {
        state.seam = Math.max(0, state.seam - power * repeats);
        if (state.seam === 0) {
          state.dug = true;
          state.noise += 4;
        }
      } else {
        for (let hit = 0; hit < repeats && !state.end; hit++) {
          strike(state, target, power);
        }
      }
    }
    if (card === 'bare') strike(state, target, 1);
    if (card === 'wall' || card === 'archfall') state.wall += 8 * force;
    if (card === 'prop') state.props += 2 * force;
    if (card === 'whet') state.hone += force;
    if (card === 'lamp' || card === 'wideLamp') {
      state.lamp += 2 * force;
      spendLamp(state);
    }
    if (card === 'pail') hitAll(state, 5 * force, 12 * force);
    if (card === 'archfall') strike(state, state.enemies.find(enemy => enemy.hp > 0)?.id, 5 * force);
    if (card === 'wideLamp') hitAll(state, 4 * force);
    if (SPIKES.includes(card)) {
      state.fired.push(card);
      if (card === 'deepEdge') state.edgeRepeats++;
      state.engines.push({ card, age: 0 });
      state.tolls.push(2);
    }
  }
  if (!state.end) enemyResponse(state);
  state.discard.push(...state.hand);
  state.hand = [];
  return state;
}

// Policies receive only choices and public samples. No actual deck order or
// actual hidden intent is used to choose an action.
function publicSample(source, sample) {
  const state = copy(source);
  state.sample = sample;
  state.seed = 1201 + 19609 * state.turn + 18743 * sample;
  state.draw = shuffle(state.draw.slice().sort(), randomStream(state.seed));
  for (const enemy of state.enemies) {
    if (hidden(state, enemy)) enemy.move = announce(state, enemy);
  }
  return state;
}

function healthAfterBill(state) {
  if (state.end === 'win') return state.hp;
  return Math.max(0, state.hp - state.noise - state.tolls.reduce((sum, bill) => sum + bill, 0));
}

function workValue(state) {
  if (!state.held) return 0;
  const { card, force } = state.held;
  if (EDGE.has(card)) {
    const power = (edgeBase(state, card) + state.hone) * force;
    const repeats = (card === 'split' ? 2 : 1) + state.edgeRepeats;
    return Math.min(power * repeats, Math.max(...state.enemies.map(enemy => enemy.hp + enemy.guard), 0));
  }
  return force * (SPIKES.includes(card) || card === 'pail' ? 9 : 5);
}

function enemyBurden(state) {
  return state.enemies.reduce((sum, enemy) => sum + Math.max(0, enemy.hp) + enemy.guard / 3, 0);
}

function preparation(state) {
  return workValue(state) * 0.40 + Math.min(state.wall, maxHealth(state.act)) * 0.43
    + Math.min(state.props, 4) * 1.8 + Math.min(state.lamp, 4) * (state.act === 2 ? 3.2 : 1.6)
    + Math.min(state.hone, 12) * 1.3 + state.engines.length * 5 + state.edgeRepeats * 2;
}

function value(state) {
  if (state.end === 'win') return 500 + 2 * state.hp - state.turn;
  const health = healthAfterBill(state);
  if (state.end === 'loss' || health === 0) return -500 + state.turn;
  return 2 * health - enemyBurden(state) + preparation(state) + (state.dug ? 5 : 0);
}

function choiceVector(state) {
  const health = healthAfterBill(state);
  const floor = state.end === 'loss' || health === 0;
  return [
    state.end === 'win' ? 1 : 0, floor ? 0 : 1, health,
    floor ? -1000 : -enemyBurden(state),
    state.end || floor ? 0 : preparation(state) + (state.dug ? 5 : 0),
  ];
}

function liveChoice(rows) {
  const wins = rows.filter(row => row.vector[0] === 2);
  if (wins.length) return false;
  const safe = rows.filter(row => row.vector[1] === 2);
  const nonDominated = safe.filter(({ vector }) => !safe.some(({ vector: other }) =>
    other.every((dimension, index) => dimension >= vector[index]) &&
    other.some((dimension, index) => dimension > vector[index])));
  return nonDominated.some(first => nonDominated.some(second =>
    first.move.mode !== second.move.mode &&
    first.vector.some((dimension, index) => dimension !== second.vector[index])));
}

function lookAhead(root) {
  let beam = [root];
  for (let depth = 1; depth < SEARCH_DEPTH; depth++) {
    const expanded = [];
    for (const state of beam) {
      if (state.end) {
        expanded.push(state);
        continue;
      }
      openTurn(state);
      if (state.end) expanded.push(state);
      else for (const move of actions(state)) expanded.push(resolve(state, move));
    }
    expanded.sort((first, second) => value(second) - value(first));
    beam = expanded.slice(0, SEARCH_WIDTH);
  }
  return Math.max(...beam.map(value));
}

function choose(state, policy, random) {
  const samples = [publicSample(state, 0), publicSample(state, 1)];
  const rows = actions(state).map(move => {
    const ends = samples.map(sample => resolve(sample, move));
    const vectors = ends.map(choiceVector);
    const vector = vectors[0].map((part, index) => part + vectors[1][index]);
    const greedy = ends.reduce((sum, end) => sum + value(end), 0);
    return { move, ends, vector, greedy };
  });
  const greedy = rows.slice().sort((a, b) => b.greedy - a.greedy)[0];
  let pick = greedy;
  if (policy === 'random') pick = rows[Math.floor(random() * rows.length)];
  if (policy === 'search') {
    let best = -Infinity;
    for (const row of rows) {
      const score = row.ends.reduce((sum, end) => sum + lookAhead(end), 0);
      if (score > best || (score === best && row.greedy > pick.greedy)) {
        best = score;
        pick = row;
      }
    }
  }
  return { move: pick.move, live: liveChoice(rows), differs: pick !== greedy };
}

function play(fight, seed, index, seat, policy, probe) {
  let state = startFight(fight, seed, index, seat, probe);
  const random = randomStream(25391 + index * 7933 + seed);
  const byTurn = [];
  const modes = {};
  let closingRings = 0;
  let live = 0;
  let differs = 0;
  let turns = 0;
  while (!state.end && state.turn <= TURN_LIMIT) {
    const plan = choose(state, policy, random);
    live += Number(plan.live);
    differs += Number(plan.differs);
    turns++;
    const { mode } = plan.move;
    modes[mode] = (modes[mode] ?? 0) + 1;
    state = resolve(state, plan.move);
    if (mode === 'ring' && state.end === 'win') closingRings++;
    byTurn.push(state.damage);
    if (!state.end) {
      state = openTurn(state);
      if (state.end && state.damage) byTurn.push(state.damage);
    }
  }
  return { ...state, end: state.end ?? 'timeout', turns, live, differs, byTurn, modes, closingRings };
}

function sum(values) {
  return values.reduce((total, value) => total + value, 0);
}

function median(values) {
  if (!values.length) return null;
  const sorted = values.slice().sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function proportion(numerator, denominator) {
  return `${numerator}/${denominator} (${(100 * numerator / denominator).toFixed(1)}%)`;
}

function growth(result) {
  if (result.byTurn.length < 3) return null;
  const third = Math.floor(result.byTurn.length / 3);
  const early = sum(result.byTurn.slice(0, third));
  return early ? sum(result.byTurn.slice(-third)) / early : null;
}

function measures(results, actMedians) {
  const concentrations = results.map(game => Math.max(...game.byTurn) / actMedians[game.act - 1]);
  const ratios = results.map(growth).filter(ratio => ratio !== null);
  return {
    bigTurn: Number(median(concentrations)?.toFixed(2)),
    growth: ratios.length ? Number(median(ratios).toFixed(2)) : null,
    growthN: ratios.length,
    count: results.length,
  };
}

function main() {
  const actMedians = [1, 2, 3].map(act => median(FIGHTS.filter(fight => fight[0] === act)
    .flatMap(fight => fight[3].map(enemy => enemy.hp))));
  console.log('Held stroke | fixed fight fixtures');
  console.log('Seeds:', SEEDS.join(', '));
  console.log(`Population: ${FIGHTS.length} fights x ${SEEDS.length} seeds = ${FIGHTS.length * SEEDS.length} games per policy`);
  console.log('Fixture median initial enemy HP by act:', actMedians.join(', '));
  console.log(`Search: ${SEARCH_DEPTH} turns, width ${SEARCH_WIDTH}, two public samples. Guardrail: ${TURN_LIMIT} decision turns.`);
  const all = {};
  for (const policy of ['random', 'greedy', 'search']) {
    const results = FIGHTS.flatMap((fight, index) => SEEDS.map((seed, seat) =>
      play(fight, seed, index, seat, policy)));
    all[policy] = results;
    const wins = results.filter(game => game.end === 'win');
    const decisions = sum(results.map(game => game.turns));
    const live = sum(results.map(game => game.live));
    const rings = sum(results.map(game => game.rings));
    const spikeGames = results.filter(game => game.fired.length).length;
    const timeouts = results.filter(game => game.end === 'timeout').length;
    console.log(`\n${policy}: wins ${proportion(wins.length, results.length)}; timeouts ${timeouts}`);
    console.log('  wins by act:', [1, 2, 3].map(act =>
      proportion(wins.filter(game => game.act === act).length, results.filter(game => game.act === act).length)).join(' | '));
    console.log(`  real choices ${proportion(live, decisions)}; distinct from greedy ${proportion(sum(results.map(game => game.differs)), decisions)}`);
    console.log('  actions:', ['take', 'wind', 'lean', 'release', 'ring'].map(mode =>
      `${mode} ${sum(results.map(game => game.modes[mode] ?? 0))}`).join(', '));
    console.log(`  median decision turns ${median(results.map(game => game.turns))}; median winner HP ${median(wins.map(game => game.hp))}; rings ${rings}; noise HP paid ${sum(results.map(game => game.paid))}; seams cut ${results.filter(game => game.dug).length}`);
    console.log(`  ringing actions that end the fight in a win: ${proportion(sum(results.map(game => game.closingRings)), rings)}`);
    console.log(`  spike fired in ${proportion(spikeGames, results.length)} games`);
    for (const spike of SPIKES) {
      const appearances = results.filter((_, index) => SPIKES[index % SEEDS.length % SPIKES.length] === spike);
      const fired = appearances.filter(game => game.fired.includes(spike)).length;
      const ticked = appearances.filter(game => game.pulses.includes(spike)).length;
      console.log(`    ${spike}: ${proportion(fired, appearances.length)}; ticked ${ticked}`);
    }
    console.log('  elite/boss raw medians:', JSON.stringify(measures(results.filter(game => game.rank !== 'ordinary'), actMedians)));
  }
  const searchOnly = all.search.filter((game, index) => game.end === 'win' && all.greedy[index].end !== 'win').length;
  const greedyOnly = all.greedy.filter((game, index) => game.end === 'win' && all.search[index].end !== 'win').length;
  const sharedWins = all.search.filter((game, index) => game.end === 'win' && all.greedy[index].end === 'win');
  const hpDelta = all.search.flatMap((game, index) => game.end === 'win' && all.greedy[index].end === 'win'
    ? [game.hp - all.greedy[index].hp] : []);
  console.log(`\nPaired search vs greedy: search-only ${searchOnly}; greedy-only ${greedyOnly}; both win ${sharedWins.length}; median HP delta in both-win pairs ${median(hpDelta)}`);
  console.log('Fight-by-fight wins (random, greedy, search):');
  FIGHTS.forEach(([act, rank, name], index) => {
    const first = index * SEEDS.length;
    const wins = Object.values(all).map(games => games.slice(first, first + SEEDS.length).filter(game => game.end === 'win').length);
    console.log(`  ${act} ${rank} ${name}: ${wins.join(', ')}`);
  });

  const boss = FIGHTS.findIndex(fight => fight[2] === 'The Great Tor');
  console.log('\nSingle-card spike probe | The Great Tor | starter plus one rare | search');
  for (const spike of ['starter', ...SPIKES]) {
    const results = SEEDS.map((seed, seat) => play(FIGHTS[boss], seed, boss, seat, 'search', spike));
    console.log(`  ${spike}: fired ${proportion(results.filter(game => game.fired.length).length, results.length)}; ticked ${results.filter(game => game.pulses.length).length}; wins ${results.filter(game => game.end === 'win').length}; raw all-game medians ${JSON.stringify(measures(results, actMedians))}`);
  }
}

function example() {
  const index = FIGHTS.findIndex(fight => fight[2] === 'The Great Tor');
  const seat = 1;
  let state = startFight(FIGHTS[index], SEEDS[seat], index, seat);
  while (!state.end && state.turn <= TURN_LIMIT) {
    const decision = choose(state, 'search');
    console.log(JSON.stringify({
      turn: state.turn, hp: state.hp, wall: state.wall, held: state.held, hand: state.hand,
      enemies: state.enemies.filter(enemy => enemy.hp > 0).map(enemy =>
        ({ hp: enemy.hp, guard: enemy.guard, move: hidden(state, enemy) ? '?' : enemy.move, idle: enemy.idle })),
      move: decision.move,
    }));
    state = resolve(state, decision.move);
    console.log(JSON.stringify({
      hpAfter: state.hp, guardAfter: state.guard, wallAfter: state.wall,
      enemiesAfter: state.enemies.map(enemy => enemy.hp), nextNoise: state.noise, tolls: state.tolls, end: state.end,
    }));
    if (!state.end) state = openTurn(state);
  }
  console.log(`Example ends ${state.end} with ${state.hp} HP.`);
}

if (process.argv.includes('--example')) example();
else {
  main();
  console.log('\nWorked fight | The Great Tor | seed 91');
  example();
}
