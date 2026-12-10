// Draft probe. Run from any directory with node sim.mjs. No dependencies.
const lanes = ["left", "middle", "right"];
const seeds = [12, 29, 47, 68, 93, 117];
const starters = [
  "seek", "seek", "seek", "sidestep", "sidestep", "back",
  "cover", "cover", "cover", "protect",
];
const routes = [
  { scaler: "rooms", partners: ["queue", "save", "save"], unit: "extra latch offers" },
  { scaler: "keep", partners: ["name", "double", "double"], unit: "bonus Block" },
];
const pool = [
  "queue", "save", "name", "double", "rooms", "keep", "variety", "distract", "challenge",
  "seek", "sidestep", "back", "cover", "protect",
];
const names = {
  rooms: "Everyone Gets a Room", keep: "Keep the Prize",
  seek: "Hide and Seek", sidestep: "Pick Another Door", back: "Go Back One",
  cover: "Nobody Leaves Early", protect: "Protect the Prize",
  queue: "Join the Queue", save: "Save a Place", name: "Name Your Prize",
  double: "Double the Prize", variety: "Two Kinds of Prize",
  distract: "Look at This Prize", challenge: "Show Them the Door", brace: "Hold the Door",
};

// Each figure starts at a lane and gets its next intent from its current lane.
// The three destination/pressure entries below are keyed by current lane, not by turn.
const foe = (hold, lane, to, hit, extra = {}) => ({ hold, lane, to, hit, ...extra });
const moth = lane => foe("safe", lane, [1, 2, 0], [3, 3, 4]);
const drain = lane => foe("euclid", lane, [0, 1, 1], [3, 6, 5]);
const guard = lane => foe("euclid", lane, [2, 0, 1], [4, 5, 6], { net: true });
const chair = lane => foe("safe", lane, [1, 0, 1], [4, 6, 4]);
const eyes = lane => foe("keter", lane, [0, 2, 1], [7, 8, 9]);
const monitor = lane => foe("keter", lane, [2, 2, 1], [7, 8, 8]);
const counter = lane => foe("keter", lane, [1, 2, 0], [8, 10, 12]);
const rats = lane => foe("safe", lane, [2, 0, 1], [5, 5, 6]);
const staff = lane => foe("safe", lane, [1, 2, 0], [5, 6, 5]);
const typewriter = lane => foe("euclid", lane, [1, 0, 1], [6, 7, 8]);
const lab = lane => foe("euclid", lane, [2, 0, 1], [5, 7, 8]);
const security = lane => foe("euclid", lane, [1, 0, 2], [6, 7, 6], { net: true });
const warning = lane => foe("keter", lane, [2, 1, 0], [10, 13, 11]);
const director = lane => foe("keter", lane, [0, 2, 1], [11, 12, 14], { last: true });
const dog = lane => foe("euclid", lane, [1, 2, 0], [7, 7, 8]);
const fence = lane => foe("euclid", lane, [2, 0, 1], [7, 8, 7]);
const flood = lane => foe("safe", lane, [1, 2, 1], [7, 8, 9]);
const van = lane => foe("keter", lane, [0, 2, 0], [12, 14, 15]);
const fog = lane => foe("keter", lane, [2, 0, 1], [10, 11, 13]);
const fights = [
  [1, "Fight", "Hall Moths", [[moth(0), moth(1), moth(2)]]],
  [1, "Fight", "Two Guards", [[guard(0), guard(1)]]],
  [1, "Fight", "The Drain", [[drain(2)]]],
  [1, "Fight", "Two Chairs", [[chair(0), chair(2)]]],
  [1, "Hard fight", "A Thousand Eyes", [[eyes(1), moth(0)]]],
  [1, "Hard fight", "The Hall Monitor", [[monitor(1), guard(2)]]],
  [1, "Boss", "The Counting Man", [[counter(0)]]],
  [2, "Fight", "Lab Rats", [[rats(0), rats(1), rats(2)]]],
  [2, "Fight", "Nets", [[security(0), security(2)]]],
  [2, "Fight", "The Typing Pool", [[typewriter(1), typewriter(2)]]],
  [2, "Fight", "Lab Four", [[lab(0), lab(1), staff(2)]]],
  [2, "Fight", "Overtime", [[staff(0), staff(1), staff(2), security(1)]]],
  [2, "Hard fight", "The Copier", [[lab(0), lab(1), lab(2), typewriter(2)]]],
  [2, "Hard fight", "Every Warning", [[warning(0), typewriter(0)]]],
  [2, "Boss", "The Director", [[security(1), security(2), director(1)]]],
  [3, "Fight", "Loose Dogs", [[dog(0), dog(1), dog(2)]]],
  [3, "Fight", "Over the Fence", [[fence(0), fence(1), fence(2)]]],
  [3, "Fight", "The Floodlights", [[flood(0), flood(1), flood(2), flood(2)]]],
  [3, "Hard fight", "The Motor Pool", [[van(2), fence(1)]]],
  [3, "Hard fight", "Fog Over the Yard", [[fog(1), dog(2)]]],
  [3, "Boss", "The Front Gate", [[security(0), fence(1)], [monitor(2)], [fog(0)]]],
];

function rng(seed) {
  let state = seed >>> 0;
  return n => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return Math.floor((state / 4294967296) * n);
  };
}

function shuffle(items, pick) {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = pick(i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function wave(fight, index) {
  return fight[3][index].map(f => ({ ...f, waiting: false, prize: 0, distracted: false }));
}

function options(state, hand) {
  const plays = [{ card: "brace", slot: -1, who: -1 }];
  hand.forEach((card, slot) => {
    if (["cover", "protect", "variety", "rooms"].includes(card)) {
      plays.push({ card, slot, who: -1 });
    } else {
      state.foes.forEach((_, who) => plays.push({ card, slot, who }));
    }
  });
  return plays.map((play, id) => ({ ...play, id }));
}

function canAdd(state, picks, play) {
  if (picks.some(p => p.slot === play.slot || p.card === "keep")) return false;
  if (play.card === "keep" && picks.length !== 0) return false;
  if (play.card === "rooms" && picks.some(p => p.card === "rooms")) return false;
  // One direction cue per foe. Reject conflicting destination assignments.
  const direction = card => ["seek", "sidestep", "back", "challenge"].includes(card);
  return !direction(play.card) || !picks.some(p => p.who === play.who && direction(p.card));
}

function resolve(state, mouth, picks) {
  const foes = state.foes;
  const natural = foes.map(f => f.to[f.lane]);
  const dest = [...natural];
  const waiting = foes.map(f => f.waiting);
  const prizes = foes.map(f => f.prize);
  const distracted = foes.map(f => f.distracted);
  const invited = foes.map(f => f.distracted);
  let block = 0;
  let brace = false;
  let extra = 0;
  let exhausted = -1;
  let fire = null;
  const layout = picks.find(p => p.card === "rooms");
  if (layout) {
    extra = waiting.filter(Boolean).length;
    fire = { id: "rooms", count: extra, height: extra };
  }
  for (const { card, who, slot } of picks) {
    switch (card) {
      case "brace": brace = true; break;
      case "seek": dest[who] = mouth; break;
      case "sidestep": dest[who] = (natural[who] + 1) % 3; break;
      case "back": dest[who] = (natural[who] + 2) % 3; break;
      case "challenge":
        dest[who] = mouth;
        block += foes[who].distracted ? 4 : 0;
        break;
      case "cover": block += 5; break;
      case "protect": block += 8; break;
      case "variety":
        block += waiting.some(Boolean) && prizes.some(p => p > 0) ? 7 : 2;
        break;
      case "keep": {
        const count = prizes[who];
        dest[who] = mouth;
        brace = count > 0;
        invited[who] ||= count > 0;
        const height = 2 * count * count;
        block += 2 + height;
        prizes.fill(0);
        exhausted = slot;
        fire = { id: "keep", count, height };
        break;
      }
      case "queue": case "save": case "name": case "double": case "distract": case "rooms": break;
      default: throw new Error("Unknown cue");
    }
  }
  if (layout) {
    // The sweep overrides single-foe direction cues. It also gives up every defense cue.
    waiting.forEach((hasPlace, i) => {
      if (hasPlace) {
        dest[i] = mouth;
        invited[i] = true;
      }
    });
    waiting.fill(false);
    brace = false;
    block = 0;
  }
  const caught = new Set();
  foes.forEach((f, i) => {
    const led = invited[i] || dest[i] !== natural[i];
    const closes = f.hold === "safe" || (led && (f.hold === "euclid" || brace));
    if (closes && dest[i] === mouth && caught.size < 1 + extra && (!f.last || foes.length === 1)) {
      caught.add(i);
    }
  });
  let hit = 0;
  let netted = false;
  let saved = 0;
  foes.forEach((f, i) => {
    if (caught.has(i)) return;
    const harm = f.hit[f.lane];
    const covered = Math.min(harm, block);
    block -= covered;
    saved += covered;
    hit += harm - covered;
    netted ||= f.net === true && harm > covered;
  });
  for (const { card, who } of picks) {
    if (who < 0 || caught.has(who)) continue;
    if (card === "queue") waiting[who] = true;
    if (card === "save") {
      foes.forEach((_, i) => {
        if (!caught.has(i) && dest[i] === dest[who]) waiting[i] = true;
      });
    }
    if (card === "name") prizes[who] += 1;
    if (card === "double" && foes[who].prize > 0) prizes[who] += 2;
  }
  // A distraction lasts through this crossing; only newly distracted survivors carry it.
  distracted.fill(false);
  for (const { card, who } of picks) {
    if (card === "distract" && !caught.has(who)) distracted[who] = true;
  }
  const remaining = foes.flatMap((f, i) => caught.has(i) ? [] : [{
    ...f, lane: dest[i], waiting: waiting[i], prize: prizes[i], distracted: distracted[i],
  }]);
  const wonWave = remaining.length === 0;
  const fightEnds = state.hp <= hit || (wonWave && state.isLastWave);
  const bill = !fightEnds && picks.length > state.limit ? 4 : 0;
  return {
    remaining, caught: [...caught], hit, netted, bill, fire, exhausted, saved,
    hp: Math.max(0, state.hp - hit - bill), wonWave,
  };
}

// All deliberate players rate the same actual outcomes, including the public bill.
// The local player evaluates a mouth with zero cues, then adds one cue at a time.
// Search can reselect the mouth and keep intermediate plans with a worse local score.
function value(state, result) {
  if (!result.hp) return -1000 + result.caught.length;
  if (result.wonWave && state.isLastWave) return 1000 + result.hp;
  const catchValue = result.caught.reduce((value, i) => {
    const f = state.foes[i];
    return value + 8 + f.hit[f.lane] + (f.hold === "keter" ? 5 : 0);
  }, 0);
  const setup = result.remaining.reduce((value, f) => value + Number(f.waiting) * 2
    + f.prize * 2 + Number(f.distracted), 0);
  return result.hp + catchValue + setup - Number(result.netted) * 2;
}

function select(state, hand, policy, pick) {
  const all = options(state, hand);
  const maximum = state.limit + 1;
  const budget = picks => all.filter(p => canAdd(state, picks, p));
  const roots = lanes.map((_, i) => ({ mouth: i, picks: [], score: value(state, resolve(state, i, [])) }));
  const compare = (a, b) => b.score - a.score || a.picks.length - b.picks.length;
  const extend = (node, option) => {
    const picks = [...node.picks, option];
    return { mouth: node.mouth, picks, score: value(state, resolve(state, node.mouth, picks)) };
  };
  if (policy === "random") {
    let node = roots[pick(roots.length)];
    const wanted = pick(maximum + 1);
    while (node.picks.length < wanted) {
      const legal = budget(node.picks);
      if (!legal.length) break;
      node = extend(node, legal[pick(legal.length)]);
    }
    return node;
  }
  if (policy === "greedy") {
    let node = roots.sort(compare)[0];
    while (node.picks.length < maximum) {
      const candidate = budget(node.picks).map(p => extend(node, p)).sort(compare)[0];
      if (!candidate || candidate.score <= node.score) break;
      node = candidate;
    }
    return node;
  }
  let frontier = roots;
  let best = [...roots].sort(compare)[0];
  const seen = new Set();
  for (let length = 0; length < maximum; length++) {
    const next = [];
    for (const node of frontier) {
      for (const p of budget(node.picks)) {
        const key = [node.mouth, ...[...node.picks.map(q => q.id), p.id].sort((a, b) => a - b)].join(".");
        if (seen.has(key)) continue;
        seen.add(key);
        next.push(extend(node, p));
      }
    }
    frontier = next.sort(compare).slice(0, 24);
    if (frontier[0] && compare(frontier[0], best) < 0) best = frontier[0];
  }
  return best;
}

function play(fight, deck, seed, policy, route) {
  // Separate draw and choice streams. The same deck gets the same starting pile for all policies.
  const drawPick = rng(seed);
  const planPick = rng(seed ^ 0x8ae5f62d);
  let pile = shuffle(deck, drawPick);
  // Guarantee one answer in the first draw by swapping the first cover forward if needed.
  if (!pile.slice(0, 5).some(c => c === "cover" || c === "protect")) {
    const answer = pile.findIndex(c => c === "cover" || c === "protect");
    [pile[4], pile[answer]] = [pile[answer], pile[4]];
  }
  let discard = [];
  let waveIndex = 0;
  let state = { foes: wave(fight, 0), hp: 32, limit: 2, isLastWave: fight[3].length === 1 };
  const records = [];
  // The stop is a measurement bound for random stalling, never a rule in the fight.
  for (let turn = 1; turn <= 24 && state.hp > 0; turn++) {
    const hand = [];
    while (hand.length < 5 && (pile.length || discard.length)) {
      if (!pile.length) {
        pile = shuffle(discard, drawPick);
        discard = [];
      }
      hand.push(pile.shift());
    }
    const node = select(state, hand, policy, planPick);
    const result = resolve(state, node.mouth, node.picks);
    const alternatives = lanes.map((_, mouth) => resolve(state, mouth, node.picks));
    const catchLives = new Set(alternatives.map(a => a.caught.join(",")));
    const hpProfiles = new Set(alternatives.map(a => a.hp));
    records.push({
      fire: result.fire?.id === route ? result.fire : null,
      caught: result.caught.length,
      choice: catchLives.size > 1 && hpProfiles.size > 1,
      bill: result.bill, spike: result.caught.length > 1 || result.saved >= 10 && result.fire?.id === "keep",
    });
    discard.push(...hand.filter((_, slot) => slot !== result.exhausted));
    if (!result.hp || (result.wonWave && state.isLastWave)) {
      return { win: result.hp > 0, hp: result.hp, records };
    }
    if (result.wonWave) waveIndex++;
    state = {
      foes: result.wonWave ? wave(fight, waveIndex) : result.remaining, hp: result.hp,
      limit: result.netted ? 1 : 2, isLastWave: waveIndex === fight[3].length - 1,
    };
  }
  return { win: false, hp: state.hp, records, timeout: state.hp > 0 };
}

const mean = xs => xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0;
const show = n => n.toFixed(2);
const fightSeeds = fights.flatMap((fight, i) => seeds.map(seed => ({ fight, seed: seed + i * 1009 })));
const policyDeck = [...starters, "rooms", "queue", "save", "keep", "name", "double"];

console.log("Everybody Back In | lane and latch probe");
console.log(`Base seeds: ${seeds.join(", ")}. Fight seed = base seed + 1009 * zero-based fight index.`);
console.log(`Population: ${fights.length} fights x ${seeds.length} seeds = ${fightSeeds.length} games per policy and per route arm.`);
for (const [act, kind, name] of fights) console.log(`  ${act} | ${kind} | ${name}`);
const reports = {};
for (const policy of ["random", "greedy", "search"]) {
  const games = fightSeeds.map(({ fight, seed }) => play(fight, policyDeck, seed, policy));
  reports[policy] = games;
  const turns = games.flatMap(g => g.records);
  const wins = games.filter(g => g.win);
  console.log(`${policy}: wins ${wins.length}/${games.length}; mean HP on wins ${show(mean(wins.map(g => g.hp)))}; `
    + `mean turns ${show(mean(games.map(g => g.records.length)))}; consequential mouth choice ${turns.filter(t => t.choice).length}/${turns.length}; `
    + `games with a spike ${games.filter(g => g.records.some(t => t.spike)).length}; `
    + `billed starts ${turns.filter(t => t.bill).length}; timeouts ${games.filter(g => g.timeout).length}`);
}
let searchOnly = 0;
let greedyOnly = 0;
for (const [i, g] of reports.greedy.entries()) {
  if (!g.win && reports.search[i].win) searchOnly++;
  if (g.win && !reports.search[i].win) greedyOnly++;
}
console.log(`Paired wins: search only ${searchOnly}; greedy only ${greedyOnly}; search margin ${show(100 * (searchOnly - greedyOnly) / fightSeeds.length)} percentage points.`);
for (const route of routes) {
  console.log(`${names[route.scaler]} | height in ${route.unit}; partners: ${route.partners.map(c => names[c]).join(", ")}`);
  for (const arm of ["alone", "partners", "filler"]) {
    const games = fightSeeds.map(({ fight, seed }) => {
      const fillers = shuffle(pool.filter(c => c !== route.scaler), rng(seed ^ 0x2ba1));
      const additions = arm === "alone" ? [] : arm === "partners" ? route.partners : fillers.slice(0, route.partners.length);
      return play(fight, [...starters, route.scaler, ...additions], seed, "search", route.scaler);
    });
    const fires = games.flatMap(g => g.records.flatMap(t => t.fire ? [t.fire] : []));
    const peaks = games.map(g => Math.max(0, ...g.records.map(t => t.fire?.height ?? 0)));
    console.log(`  ${arm}: fires ${fires.length}; positive games ${peaks.filter(h => h > 0).length}/${games.length}; `
      + `mean fight peak ${show(mean(peaks))}; max ${Math.max(...peaks)}; max count ${Math.max(0, ...fires.map(f => f.count))}; `
      + `wins ${games.filter(g => g.win).length}`);
  }
}

// The original challenge uses days in a cell, not player turns.
function holdDay(cell, continueChallenge, clock) {
  if (cell.result !== "held" || !clock) return cell;
  if (!continueChallenge) return { ...cell, result: "withdrew" };
  const day = cell.day + 1;
  return { day, result: day === 100 ? "completed" : "held" };
}
let challenge = { day: 0, result: "held" };
for (let i = 0; i < 99; i++) challenge = holdDay(challenge, true, true);
const hundred = holdDay(challenge, true, true);
const withdrew = holdDay(challenge, false, true);
const noClock = holdDay(challenge, true, false);
if (hundred.day !== 100 || hundred.result !== "completed" || withdrew.result !== "withdrew" || noClock !== challenge) {
  throw new Error("Hundred-day procedure");
}
console.log(`Cell example: after 99 days ${challenge.result}; after day 100 ${hundred.result}; early exit ${withdrew.result}; no-clock visit ${noClock.result} at ${noClock.day}.`);

// Fixed examples exercise the same resolve path. They are outside the measured draws.
const monitorTurn1 = resolve({ foes: wave(fights[5], 0), hp: 32, limit: 2, isLastWave: true }, 1, [
  { card: "seek", who: 0 }, { card: "brace", who: -1 }, { card: "protect", who: -1 },
]);
const monitorTurn2 = resolve({ foes: monitorTurn1.remaining, hp: monitorTurn1.hp, limit: 2, isLastWave: true }, 1, [
  { card: "sidestep", who: 0 },
]);
if (monitorTurn1.hp !== 28 || monitorTurn1.netted || !monitorTurn2.wonWave || monitorTurn2.hp !== 28) {
  throw new Error("Hall Monitor example disagrees");
}
console.log("Hall Monitor example: monitor caged first; net blocked; 4 HP billed; last guard caged at 28 HP.");

let witness = { foes: wave(fights[14], 0), hp: 80, limit: 2, isLastWave: true };
for (const card of ["name", "double", "double"]) {
  const picks = [{ card, who: 0, slot: 0 }];
  if (card === "name") picks.push({ card: "protect", who: -1, slot: 1 });
  const step = resolve(witness, 1, picks);
  witness = { ...witness, foes: step.remaining, hp: step.hp, limit: step.netted ? 1 : 2 };
}
const pledge = resolve(witness, 1, [{ card: "keep", who: 0, slot: 0 }]);
if (witness.hp !== 12 || pledge.fire.count !== 5 || pledge.fire.height !== 50 || pledge.saved !== 20 || pledge.caught.length !== 1) {
  throw new Error("Prize witness disagrees");
}
console.log("Scripted Prize witness (80 HP and prescribed hands, outside the population): 12 HP before firing, 5 pledges, 50 bonus Block, 20 HP saved, 1 cage.");
