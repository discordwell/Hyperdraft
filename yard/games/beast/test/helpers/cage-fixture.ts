// The cage's fixture game (T4 unit cage): a chassis game with the 53 card kinds of `mechanics/cage/cards.ts`, no energy,
// a played card kept out until the turn ends, Starstruck's quarter, the statuses of `content/keys.ts`, and things and
// fights of its own: a hall moth, a guard that cuts the bars, a hider, the eyes (a Keter), a counting boss and a boss
// that calls. Its risk module is a stub that counts bets and writes only itself. It does not import the pack, so the
// cage's examples hold whatever the pack's numbers become. The things' numbers are the simulation's where it has them
// (synthesis 16.1, `content/keys.ts`); the hider and the caller are the fixture's own.

import type { ActionDef, CardUid, CaseDef, Content, Economy, EncSim, EnemyDef, EnemyUid, EventBlock, Game, GameEvent, GameState, Json, LogEntry, Mechanic, Op, StatusStacks, StatusTable, Tuning } from "../../../../packages/core/src/index.ts";
import { CHASSIS_WORDS, actionId, caseId, cardId, cloneState, createLog, encSim, enemyId, indexById, leadId, legalAction, relicId, step } from "../../../../packages/core/src/index.ts";
import { rules } from "../../../../packages/mechanics/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { BAG, CORNERED, COUNTED, STARSTRUCK, trophyId } from "../../content/keys.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { KIND_KEYS, PREFIX, STARTER, cardDefOf, kindId } from "../../mechanics/cage/cards.ts";
import { cage } from "../../mechanics/cage/index.ts";
import { CAGE_TUNING } from "../../mechanics/cage/tuning.ts";
import { DARE_TUNING } from "../../mechanics/dare/tuning.ts";
import type { BeastTuning, CageState, CageTuning, ThingData, TrophyKey } from "../../mechanics/types.ts";
import { CAGE, DARE, TROPHY_KEYS, key } from "../../mechanics/types.ts";

const id = (s: string): string => `fx_${s}`;

// ---- things: each move is fixed, so an example knows what comes -----------------------------------------------------

const hit = (amount: number, times = 1): Op => ({ op: "attack", amount, times }) as Op;
const toCage = (ev: "cut" | "call" | "open" | "forget", n = 0): Op => ({ op: "mech", id: CAGE, ev, n }) as Op;
const move = (name: string, effect: readonly Op[]): ActionDef => ({ id: actionId(name.toLowerCase().replace(/[^a-z]+/g, "_")), name, effect, how: "fist" }) as ActionDef;

function thing(key: string, name: string, nerve: number, data: ThingData, moves: readonly ActionDef[]): EnemyDef {
  return {
    id: enemyId(id(key)),
    name,
    acts: [1],
    role: "regular",
    hp: nerve,
    pattern: { actions: moves, opener: [], then: { kind: "cycle", order: moves.map((m) => m.id) as never }, swaps: [] },
    triggers: [],
    mech: { [CAGE]: data as unknown as Json },
  } as unknown as EnemyDef;
}

/** Each thing's nerve, push and hits: the simulation's moth, guard, eyes and Counting Man; a hider and a caller of the fixture's own. */
export const THING = {
  moth: { nerve: 8, push: 4, hits: [4, 6] },
  guard: { nerve: 14, push: 5, hits: [6, 8] },
  rack: { nerve: 10, push: 3, hits: [5] },
  eyes: { nerve: 29, push: 11, hits: [8, 6, 12] },
  counting: { nerve: 68, push: 23, hits: [6, 8, 4, 14] },
  caller: { nerve: 30, push: 10, hits: [5, 3] },
  typist: { nerve: 30, push: 5, hits: [4] },
} as const;

const THINGS: readonly EnemyDef[] = [
  thing("moth", "Hall Moth", THING.moth.nerve, { push: THING.moth.push, cls: "safe" }, [move("Flutter", [hit(4)]), move("Dive", [hit(6)])]),
  // A guard's Cut the Bars (12.1): its second move takes 2 bars down.
  thing("guard", "Night Guard", THING.guard.nerve, { push: THING.guard.push, cls: "euclid" }, [move("Baton", [hit(6)]), move("Cut the Bars", [hit(8), toCage("cut", 2)])]),
  thing("rack", "Coat Rack", THING.rack.nerve, { push: THING.rack.push, cls: "safe", hides: true }, [move("Snag", [hit(5)])]),
  thing("eyes", "The Eyes", THING.eyes.nerve, { push: THING.eyes.push, cls: "keter" }, [move("Stare", [hit(8)]), move("Blink", [hit(6)]), move("Gaze", [hit(12)])]),
  // The Counting Man (12.4): he counts 1 each move, made or lost; the cage writes the count (LN249).
  thing("counting", "The Counting Man", THING.counting.nerve, { push: THING.counting.push, cls: "keter", counts: 1 }, [move("One", [hit(6)]), move("Two", [hit(8)]), move("Three", [hit(4, 2)]), move("Four", [hit(14)])]),
  // A boss that calls the first thing of his case's call list on his second move.
  thing("caller", "The Caller", THING.caller.nerve, { push: THING.caller.push, cls: "keter" }, [move("Shove", [hit(5)]), move("Call", [hit(3), toCage("call", 0)])]),
  // A thing that counts the extra cards he draws (types.ts `Tally`).
  thing("typist", "The Typist", THING.typist.nerve, { push: THING.typist.push, cls: "safe", tally: { of: "drawn", free: 1 } }, [move("Clatter", [hit(4)])]),
];

export type ThingKey = keyof typeof THING;
export const thingIdOf = (k: ThingKey) => enemyId(id(k));

// ---- fights: no step, won by clearing the room ---------------------------------------------------------------------

function fight(key: string, things: readonly ThingKey[], opts: { readonly waves?: readonly (readonly ThingKey[])[]; readonly calls?: readonly ThingKey[] } = {}): CaseDef {
  const slot = (k: ThingKey) => ({ enemy: thingIdOf(k), cast: null, ownStep: null });
  return {
    id: caseId(id(key)),
    name: key,
    act: 1,
    tier: "normal",
    street: false,
    place: { plate: `bg/case/${id(key)}`, mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: things.map(slot),
    // A wave with no turn comes in only as the room is cleared (rule 180).
    waves: (opts.waves ?? []).map((w) => ({ enemies: w.map(slot), turn: null })),
    scene: { name: key, pattern: null },
    beats: [],
    optional: null,
    rival: null,
    onClose: [],
    followUps: [],
    ...(opts.calls === undefined ? {} : { mech: { [CAGE]: { calls: opts.calls.map((k) => thingIdOf(k) as string) } } }),
  } as unknown as CaseDef;
}

/** The fixture's fights by key, things front to back. */
const FIGHTS: readonly CaseDef[] = [
  fight("moth", ["moth"]),
  fight("moths", ["moth", "moth"]),
  fight("three", ["moth", "moth", "moth"]),
  fight("eyes", ["eyes", "moth"]),
  fight("eyes_alone", ["eyes"]),
  fight("guard", ["guard", "moth"]),
  fight("rack", ["rack", "moth"]),
  fight("boss", ["counting", "moth", "moth"]),
  fight("counting", ["counting"]),
  fight("caller", ["caller", "moth"], { calls: ["moth"] }),
  // The caller alone, with two places on his list: he calls the first on his second move and on his fourth.
  fight("callers", ["caller"], { calls: ["moth", "guard"] }),
  // The caller alone, calling the Counting Man in on his second move.
  fight("call_counting", ["caller"], { calls: ["counting"] }),
  // One of each class: a Keter, a Euclid and a Safe thing.
  fight("mixed", ["eyes", "guard", "moth"]),
  // A moth beside a thing that counts the cards he draws.
  fight("typing", ["moth", "typist"]),
  // A room that a wave of two moths walks into as it is cleared.
  fight("wave", ["moth"], { waves: [["moth", "moth"]] }),
];

// ---- the game ------------------------------------------------------------------------------------------------------

const lead = (key: string, kind: "midpoint" | "elite" | "street", target: string) => ({
  id: leadId(id(key)), act: 1, kind, title: key, text: key, lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: caseId(id(target)) }, reads: [],
});

const economy: Economy = {
  maxHp: 70, startGold: 0, energy: 0, handCap: 40, playsPerTurn: { limit: 99, shownFrom: 90 },
  healAfterCase: { regular: 0, hard: 0 }, bossHealMissing: { regular: 0, hard: 0 }, restHeal: 3000,
  gold: { normal: 0, elite: 0, boss: 0 }, cardPrice: { common: 50, uncommon: 75, rare: 150 }, relicPrice: { common: 150, uncommon: 250, rare: 300 },
  removal: { base: 75, step: 25 }, fence: { cards: 3, relics: 0, halfPrice: 0 },
  offerOdds: { normal: { common: 6000, uncommon: 4000, rare: 0 }, elite: { common: 5000, uncommon: 5000, rare: 0 } },
  rarePity: { start: 0, perCommon: 0 }, upgradedOfferByAct: [0, 0, 0], offerSize: 3, eliteRelicOffer: 0,
  daysPerAct: 6, offDutyPerAct: 2, offDutyWhen: "afterLead", leadsOnDay2: 3, leadCap: 4, studyUpgrades: 0,
  hard: { leadLifespan: 0, eliteBossHp: 10000, elites: 1, firstEliteBy: 6, largestStepExtra: 0, waveEarlier: 0 },
};

const tuning: BeastTuning = {
  spendLimit: 0, draw: 5, hunch: { threshold: 99, wilds: 0, allFive: 0 }, floor: null, drunkCap: 10,
  missByDrunk: Array.from({ length: 11 }, () => 0), deadByDrunk: Array.from({ length: 11 }, () => 0),
  margin: null, substitution: null, pairs: false, waveOffset: 0,
  topTier: 1, starterTier: 0, playedStaysOut: true, shakenBps: 7500,
  mech: { cage: CAGE_TUNING, dare: DARE_TUNING },
} satisfies Tuning & BeastTuning;

const content: Content = {
  name: "beast-cage-fixture",
  economy,
  tuning,
  cards: indexById([...KIND_KEYS.map(cardDefOf), { type: "junk" as const, id: cardId(`${PREFIX}junk`), name: "Junk", rarity: "special" as const, leaves: "never" as const }]),
  relics: indexById(TROPHY_KEYS.map((k) => ({ id: trophyId(k), name: k, rarity: "common" as const, passives: { triggers: [], statics: [] } }))),
  enemies: indexById(THINGS),
  cases: indexById(FIGHTS),
  people: {},
  leads: indexById([lead("midpoint", "midpoint", "moths"), lead("elite", "elite", "eyes"), lead("street", "street", "moth")] as never),
  flags: {},
  acts: [{ act: 1, name: "Fixture", coldOpens: [caseId(id("moth"))], boss: { variants: [], fallback: caseId(id("boss")) }, midpoint: leadId(id("midpoint")), elites: [leadId(id("elite"))], pool: [], street: [leadId(id("street"))] }],
  starterDeck: STARTER.map(kindId),
  hardJunk: cardId(`${PREFIX}junk`),
} as unknown as Content;

/** The statuses the cage writes (content/keys.ts): Cornered, the count and the bag never tick; Starstruck lasts one move. */
export const STATUSES: StatusTable = [
  { id: CORNERED, behaviour: "hitBonus", ticks: "never", name: "Cornered" },
  { id: STARSTRUCK, behaviour: "dealsLess", ticks: "sideEnd", name: "Starstruck" },
  { id: COUNTED, behaviour: "hitBonus", ticks: "never", name: "Counted" },
  { id: BAG, behaviour: "hitBonus", ticks: "never", name: "Your bag" },
];

/** The stub risk module: a dare card's bet is counted in its own state, and nothing else. */
export const stubDare: Mechanic = {
  id: DARE,
  role: "risk",
  secondWay: false,
  writes: [DARE],
  tuning: {},
  rules: [{ id: "bet", text: "A bet is counted." }],
  check: () => [],
  init: () => ({ bets: 0 }),
  hooks: {},
  cardOp: {
    apply: (_es, s, _ev, n) => void ((s as unknown as { bets: number }).bets += n),
    text: (_ev, _n, said) => `bet on ${said((k) => (k === 1 ? "one" : String(k)))}`,
  },
  cardText: () => null,
};

/** The fixture game: the cage as the defining module and the stub dare. */
export const fixture: Game = { content, rules: { ...rules, mechanics: { defining: cage, risk: stubDare } }, statuses: STATUSES, words: { ...CHASSIS_WORDS, caged: "is shut in", beat: "cage", health: "nerve" } };

/** The game with the cage swapped for another module (a planted copy). */
export const withCage = (m: Mechanic, game: Game = fixture): Game => ({ ...game, rules: { ...game.rules, mechanics: { defining: m, risk: game.rules.mechanics.risk! } } });

/** The game with another risk module beside the cage (a spy). */
export const withRisk = (m: Mechanic, game: Game = fixture): Game => ({ ...game, rules: { ...game.rules, mechanics: { defining: game.rules.mechanics.defining, risk: m } } });

/** The game with some of the cage's numbers and switches set. */
export function withTuning(change: Partial<CageTuning>, game: Game = fixture): Game {
  const t = game.content.tuning as BeastTuning;
  return { ...game, content: { ...game.content, tuning: { ...t, mech: { ...t.mech, cage: { ...t.mech.cage, ...change } } } as BeastTuning } };
}

/** The game with a content table changed (a JSON plant). */
export function withContent(change: (c: Content) => Content, game: Game = fixture): Game {
  return { ...game, content: change(game.content) };
}

// ---- states ------------------------------------------------------------------------------------------------------

/** A deck entry: a kind at its base face, or a kind at a tier. */
export type Entry = KindKey | readonly [KindKey, number];

/** The starter (2.2), as entries. */
export const STARTER_DECK: readonly Entry[] = STARTER;

/** A fresh fight of the fixture: the case by key, the deck, on a seed, with trophies. */
export function fightOf(key: string, deck: readonly Entry[] = STARTER_DECK, opts: { readonly seed?: number; readonly game?: Game; readonly trophies?: readonly TrophyKey[]; readonly hp?: number; readonly log?: ReturnType<typeof createLog> } = {}): GameState {
  const game = opts.game ?? fixture;
  const entries = deck.map((e) => (typeof e === "string" ? ([e, 0] as const) : e));
  return encounterState(
    game,
    {
      caseId: caseId(id(key)), difficulty: "regular", soured: false,
      deck: entries.map(([k, tier]) => ({ card: kindId(k), upgraded: tier > 0, tier })),
      relics: (opts.trophies ?? []).map((k) => relicId(trophyId(k))), flags: [], hp: opts.hp ?? 70,
    },
    opts.seed ?? 1,
    opts.log,
  );
}

/** The state's fight as a sim, with the log off. */
export const read = (s: GameState, game: Game = fixture): EncSim => encSim({ game, state: s, log: createLog(false) });

/** The cage's state in the state's fight. */
export const cageIn = (s: GameState, game: Game = fixture): CageState => read(s, game).enc.mech![CAGE] as unknown as CageState;

/** A copy of the state, changed. */
export function edit(s: GameState, change: (es: EncSim, c: CageState) => void, game: Game = fixture): GameState {
  const c = cloneState(s);
  const es = read(c, game);
  change(es, es.enc.mech![CAGE] as unknown as CageState);
  return c;
}

/** Takes one action by its key: the step's state and events. Throws when the key is not legal. */
export function act(s: GameState, k: string, game: Game = fixture): { readonly state: GameState; readonly events: readonly EventBlock[] } {
  const l = legalAction(game, s, k);
  if (l === null) throw new Error(`${k} is not legal`);
  const r = step(game, s, l.action, { events: true });
  if (!r.ok) throw new Error(`${k} was refused`);
  return { state: r.state, events: r.events };
}

/** Ends the turn on a payload. */
export const endTurn = (s: GameState, payload: "press" | "hold", game: Game = fixture) => act(s, `endTurn:${payload}`, game);

/** Plays a card from the hand, on a thing when given. */
export const play = (s: GameState, card: CardUid, at: EnemyUid | null = null, game: Game = fixture) => act(s, at === null ? `play:${card}` : `play:${card}:e${at}`, game);

export function flat(entries: readonly LogEntry[]): GameEvent[] {
  return entries.flatMap((x) => ("block" in x ? flat(x.children) : [x]));
}

/** The cage's public events of a step, as "ev:n". */
export const cageEvents = (events: readonly EventBlock[]): string[] => flat(events).flatMap((e) => (e.e === "mech" && e.by === CAGE ? [`${e.ev}:${e.n}`] : []));

/** Whether the fight is over and won. */
export const won = (s: GameState): boolean => s.screen.screen !== "encounter" ? s.run.lastEncounter?.result === "victory" : s.screen.enc.outcome === "victory";

/** The uids of the hand's cards of a kind, in hand order. */
export function inHand(s: GameState, k: KindKey, game: Game = fixture): CardUid[] {
  return read(s, game).enc.piles.hand.map((h) => h.uid).filter((u) => s.run.deck[u]!.card === kindId(k));
}

/** The kinds in the hand, in hand order. */
export function handKinds(s: GameState, game: Game = fixture): string[] {
  return read(s, game).enc.piles.hand.map((h) => s.run.deck[h.uid]!.card.slice(PREFIX.length));
}

/** A thing's uid by its place in the row, front first. */
export const thingAt = (s: GameState, i: number, game: Game = fixture): EnemyUid => read(s, game).enc.enemies[i]!.uid;

/** A thing's Fright: its nerve less its nerve left (the chassis's health), plus its panic. */
export function frightOf(s: GameState, uid: EnemyUid, game: Game = fixture): number {
  const e = read(s, game).enc.enemies.find((x) => x.uid === uid);
  if (e === undefined) throw new Error(`thing ${uid} is not on the board`);
  return e.maxHp - e.hp + (cageIn(s, game).panic[key(uid)] ?? 0);
}

/** A thing's stacks of a status. */
export function stacksOn(s: GameState, uid: EnemyUid, status: string, game: Game = fixture): number {
  const e = read(s, game).enc.enemies.find((x) => x.uid === uid);
  return e === undefined ? 0 : ((e.statuses as unknown as StatusStacks)[status] ?? 0);
}

/** Puts a card into the hand from wherever it is in the deck (an example's opening position). */
export function toHand(es: EncSim, uid: CardUid): void {
  const p = es.enc.piles;
  for (const pile of [p.unseen, p.discard, p.window] as CardUid[][]) {
    const i = pile.indexOf(uid);
    if (i >= 0) pile.splice(i, 1);
  }
  if (!p.hand.some((h) => h.uid === uid)) p.hand.push({ uid, paired: false });
}

/** The deck's uids of a kind, in uid order (wherever the cards are). */
export function deckOf(s: GameState, k: KindKey): CardUid[] {
  return (Object.keys(s.run.deck).map(Number) as CardUid[]).filter((u) => s.run.deck[u]!.card === kindId(k)).sort((a, b) => a - b);
}

/** Puts a thing in the cage at its nerve, with `panic` past it, as a run-in puts one (an opening position). */
export function putIn(es: EncSim, c: CageState, uid: EnemyUid, panic = 0): void {
  const e = es.enc.enemies.find((x) => x.uid === uid)!;
  e.hp = 0;
  if (!c.inCage.includes(uid)) c.inCage.push(uid);
  if (panic > 0) c.panic[key(uid)] = panic;
  else delete c.panic[key(uid)];
}

/** Sets a loose thing's Fright, below its nerve (an opening position). */
export function frighten(es: EncSim, uid: EnemyUid, fright: number): void {
  const e = es.enc.enemies.find((x) => x.uid === uid)!;
  e.hp = Math.max(1, e.maxHp - fright);
}
