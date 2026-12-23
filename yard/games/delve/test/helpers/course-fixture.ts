// The course's fixture game (T4 unit course): the twenty kinds of `mechanics/course/kinds.ts`, an economy with no
// energy, and a few foes and fights of its own, each fight in its place, with the course as the defining module and no
// risk module. It does not import the pack, so the course's examples hold whatever the pack's numbers become. Keys are
// the simulation's (docs/yard/delve/mechanic/synthesis/sim.ts `FOES`); names are this world's (the story's section 12;
// T4 round 3), as the pack's are.

import type { ActionDef, CardUid, CaseDef, Content, Economy, EncSim, EnemyDef, EventBlock, Game, GameEvent, GameState, Json, LeadDef, LogEntry, Mechanic, StatusTable } from "../../../../packages/core/src/index.ts";
import { CLASSIC_STATUSES, actionId, caseId, cardId, cloneState, createLog, encSim, enemyId, flagId, indexById, leadId, legalAction, ownStatus, step, toExhausted } from "../../../../packages/core/src/index.ts";
import { rules } from "../../../../packages/mechanics/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { course } from "../../mechanics/course/index.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, cardDefOf, kindId } from "../../mechanics/course/kinds.ts";
import { COURSE_TUNING } from "./fake-port.ts";
import type { CourseCaseData, CourseState, CourseTuning, DelveTuning, Place } from "../../mechanics/types.ts";
import type { NoiseFight } from "../../mechanics/noise/index.ts";
import { COURSE, NOISE } from "../../mechanics/types.ts";

const id = (s: string): string => `fx_${s}`;

// ---- foes: each move is fixed, so an example knows what comes ------------------------------------------------------

type Hit = { readonly amount: number; readonly flags?: readonly string[]; readonly times?: number };
const move = (name: string, hit: Hit): ActionDef => ({
  id: actionId(name.toLowerCase().replace(/ /g, "_")),
  name,
  effect: [hit.flags === undefined ? { op: "attack", amount: hit.amount, times: hit.times ?? 1 } : { op: "attack", amount: hit.amount, times: hit.times ?? 1, flags: hit.flags }],
  how: "bite",
});

function foe(key: string, name: string, hp: number, night: boolean, moves: [ActionDef, ...ActionDef[]], pick = false): EnemyDef {
  const order = moves.map((m) => m.id) as [ActionDef["id"], ...ActionDef["id"][]];
  return {
    id: enemyId(id(key)),
    name,
    acts: [1, 2, 3],
    role: "regular",
    hp,
    pattern: { actions: moves, opener: [], then: pick ? { kind: "pick", options: [{ action: order[0], weight: 1, notTwice: false }, { action: order[1]!, weight: 1, notTwice: false }] } : { kind: "cycle", order }, swaps: [] },
    triggers: [],
    mech: { [COURSE]: { night } },
  };
}

/** Each foe's key and its one move's numbers. */
export const FOE = {
  wolf: { name: "Starving Wolf", hp: 30, hit: 7 },
  noonman: { name: "Digger", hp: 30, hit: 8 },
  bear: { name: "Woken Bear", hp: 40, hit: 6 },
  tender: { name: "Mender", hp: 40, hit: 8 },
  watch: { name: "Stair Watch", hp: 40, hit: 6 },
  thaw: { name: "The Thaw", hp: 60, hit: 5 },
  eel: { name: "Lake Eel", hp: 40, hit: 6 },
  tor: { name: "The Great Tor", hp: 999, hit: 1 },
} as const;

const ENEMIES = [
  foe("wolf", FOE.wolf.name, FOE.wolf.hp, true, [move("Bite", { amount: FOE.wolf.hit })]),
  foe("noonman", FOE.noonman.name, FOE.noonman.hp, false, [move("Strike", { amount: FOE.noonman.hit })]),
  foe("bear", FOE.bear.name, FOE.bear.hp, true, [move("Maul", { amount: FOE.bear.hit, flags: ["batter"] })]),
  foe("tender", FOE.tender.name, FOE.tender.hp, false, [move("Bar", { amount: FOE.tender.hit, flags: ["batter"] })]),
  foe("watch", FOE.watch.name, FOE.watch.hp, false, [move("Spear", { amount: FOE.watch.hit, flags: ["reach"] })]),
  foe("thaw", FOE.thaw.name, FOE.thaw.hp, true, [move("Breath", { amount: FOE.thaw.hit })]),
  foe("eel", FOE.eel.name, FOE.eel.hp, true, [move("Snap", { amount: FOE.eel.hit })]),
  foe("tor", FOE.tor.name, FOE.tor.hp, true, [move("Lean", { amount: FOE.tor.hit })]),
  // A foe that picks its move: two intents a twin can tell apart only by its pick.
  foe("stone", "Risen Stone", 50, true, [move("Grind", { amount: 6 }), move("Crush", { amount: 11 })], true),
];

export const foeId = (key: string) => enemyId(id(key));

// ---- fights ------------------------------------------------------------------------------------------------------

/** The flag that lights a fight for the fight (the kit's colour, section 12). */
export const COLOUR = flagId(id("colour"));

function fight(key: string, foes: readonly string[], data: CourseCaseData): CaseDef {
  return {
    id: caseId(id(key)),
    name: key,
    act: 1,
    tier: "normal",
    street: false,
    place: { plate: `bg/case/${id(key)}`, mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: foes.map((f) => ({ enemy: foeId(f), cast: null, ownStep: null })),
    waves: [],
    scene: { name: key, pattern: null },
    // No step: the cleared room passes the fight.
    beats: [],
    optional: null,
    rival: null,
    onClose: [],
    followUps: [],
    mech: { [COURSE]: data as unknown as Json },
  };
}

/** The fixture's fights by key: foes front to back, and the place. */
const FIGHTS: readonly CaseDef[] = [
  fight("wolf", ["wolf"], { place: "fell" }),
  fight("pack", ["wolf", "wolf"], { place: "fell" }),
  fight("noon", ["wolf", "noonman", "wolf"], { place: "fell" }),
  fight("stone", ["wolf", "stone"], { place: "fell" }),
  fight("thaw", ["thaw"], { place: "fell" }),
  fight("tor", ["tor"], { place: "fell" }),
  fight("vein", ["tor"], { place: "fell", seam: { metal: 2, ore: 9 } }),
  fight("three", ["noonman", "tender", "watch"], { place: "salt" }),
  fight("salt", ["eel", "watch"], { place: "salt" }),
  fight("eels", ["eel", "eel"], { place: "salt" }),
  fight("salttor", ["tor"], { place: "salt" }),
  fight("hall", ["noonman", "noonman"], { place: "hall" }),
  fight("halltor", ["tor"], { place: "hall" }),
  fight("lit", ["noonman"], { place: "hall", litWhen: COLOUR }),
];

// ---- the game ----------------------------------------------------------------------------------------------------

const lead = (key: string, kind: LeadDef["kind"], target: string): LeadDef => ({
  id: leadId(id(key)), act: 1, kind, title: key, text: key, lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: caseId(id(target)) }, reads: [],
});

const economy: Economy = {
  maxHp: 70, startGold: 99, energy: 0, handCap: 10, playsPerTurn: { limit: 30, shownFrom: 20 },
  healAfterCase: { regular: 6, hard: 3 }, bossHealMissing: { regular: 0, hard: 0 }, restHeal: 3000,
  gold: { normal: 15, elite: 30, boss: 100 }, cardPrice: { common: 50, uncommon: 75, rare: 150 }, relicPrice: { common: 150, uncommon: 250, rare: 300 },
  removal: { base: 75, step: 25 }, fence: { cards: 3, relics: 0, halfPrice: 0 },
  offerOdds: { normal: { common: 6000, uncommon: 4000, rare: 0 }, elite: { common: 5000, uncommon: 5000, rare: 0 } },
  rarePity: { start: 0, perCommon: 0 }, upgradedOfferByAct: [0, 0, 0], offerSize: 3, eliteRelicOffer: 0,
  daysPerAct: 6, offDutyPerAct: 2, offDutyWhen: "afterLead", leadsOnDay2: 3, leadCap: 4, studyUpgrades: 0,
  hard: { leadLifespan: 0, eliteBossHp: 10000, elites: 1, firstEliteBy: 6, largestStepExtra: 0, waveEarlier: 0 },
};

const tuning: DelveTuning = {
  spendLimit: 0, draw: 5, hunch: { threshold: 99, wilds: 0, allFive: 0 }, floor: null, drunkCap: 10,
  missByDrunk: Array.from({ length: 11 }, () => 0), deadByDrunk: Array.from({ length: 11 }, () => 0),
  margin: null, substitution: null, pairs: false, waveOffset: 0,
  topTier: 4, starterTier: 1,
  mech: { [COURSE]: COURSE_TUNING as unknown as { readonly [key: string]: Json } },
};

const content: Content = {
  name: "delve-course-fixture",
  economy,
  tuning,
  cards: indexById([...(Object.keys(KINDS) as KindKey[]).map(cardDefOf), { type: "junk" as const, id: cardId(id("rubble")), name: "Rubble", rarity: "special" as const, leaves: "never" as const }]),
  relics: {},
  enemies: indexById(ENEMIES),
  cases: indexById(FIGHTS),
  people: {},
  leads: indexById([lead("midpoint", "midpoint", "pack"), lead("elite", "elite", "noon"), lead("street", "street", "wolf")]),
  flags: indexById([{ id: COLOUR, meaning: "the kit's colour: every foe is lit" }]),
  acts: [{ act: 1, name: "The Long Meadow", coldOpens: [caseId(id("wolf"))], boss: { variants: [], fallback: caseId(id("tor")) }, midpoint: leadId(id("midpoint")), elites: [leadId(id("elite"))], pool: [], street: [leadId(id("street"))] }],
  starterDeck: ["pick", "pick", "mattock", "chisel", "swing", "grain", "brace", "brace", "wall", "lamp"].map((k) => kindId(k as KindKey)),
  hardJunk: cardId(id("rubble")),
};

export const RAVENOUS_STATUS = ownStatus("ravenous");
const statuses: StatusTable = [
  { id: ownStatus("rise"), behaviour: "hitBonus", ticks: "never", name: "Rise" },
  { id: RAVENOUS_STATUS, behaviour: "hitBonus", ticks: "never", name: "Ravenous" },
  ...CLASSIC_STATUSES,
];

/** The fixture game: the course alone, with no risk module. */
export const fixture: Game = { content, rules: { ...rules, mechanics: { defining: course } }, statuses };

/** The game with the course swapped for another module (a planted copy), or with other mechanics. */
export const withCourse = (m: Mechanic, game: Game = fixture, risk?: Mechanic): Game => ({ ...game, rules: { ...game.rules, mechanics: risk === undefined ? { defining: m } : { defining: m, risk } } });

/** The game with some of the course's switches set. */
export function withTuning(change: Partial<CourseTuning>, game: Game = fixture): Game {
  const t = game.content.tuning as DelveTuning;
  const mech = { ...t.mech, [COURSE]: { ...(t.mech[COURSE] ?? {}), ...change } as unknown as { readonly [key: string]: Json } };
  return { ...game, content: { ...game.content, tuning: { ...t, mech } as DelveTuning } };
}

/** The game with one content table entry replaced (a JSON plant). */
export function withCard(key: KindKey, mech: Json, cost?: { base: number; upgraded: number }): Game {
  const def = cardDefOf(key);
  const planted = { ...def, mech: { [COURSE]: mech }, ...(cost === undefined ? {} : { base: { ...def.base, cost: cost.base }, upgraded: { ...def.upgraded, cost: cost.upgraded } }) };
  return { ...fixture, content: { ...fixture.content, cards: { ...fixture.content.cards, [def.id]: planted } } };
}

// ---- states ------------------------------------------------------------------------------------------------------

/** A deck entry: a kind at stone, or a kind at a tier. */
export type Entry = KindKey | readonly [KindKey, number];

/** A fresh fight of the fixture: the case by key, the deck (stone unless a tier is given), on a seed. */
export function fightOf(key: string, deck: readonly Entry[], opts: { readonly seed?: number; readonly game?: Game; readonly flags?: readonly string[]; readonly log?: ReturnType<typeof createLog> } = {}): GameState {
  const game = opts.game ?? fixture;
  const entries = deck.map((e) => (typeof e === "string" ? ([e, 1] as const) : e));
  const s = encounterState(
    game,
    { caseId: caseId(id(key)), difficulty: "regular", soured: false, deck: entries.map(([k, tier]) => ({ card: kindId(k), upgraded: tier > 0, tier })), relics: [], flags: (opts.flags ?? []).map((f) => flagId(f)), hp: 70 },
    opts.seed ?? 1,
    opts.log,
  );
  return s;
}

/** The state's fight as a sim, with the log off. */
export const read = (s: GameState, game: Game = fixture): EncSim => encSim({ game, state: s, log: createLog(false) });

/** The course's state in the state's fight. */
export const courseIn = (s: GameState, game: Game = fixture): CourseState => read(s, game).enc.mech![COURSE] as unknown as CourseState;

/** A copy of the state, changed. */
export function edit(s: GameState, change: (es: EncSim, c: CourseState) => void, game: Game = fixture): GameState {
  const c = cloneState(s);
  const es = read(c, game);
  change(es, es.enc.mech![COURSE] as unknown as CourseState);
  return c;
}

/** Ends the turn on a payload: the step's state and events. Throws when the payload is not legal. */
export function work(s: GameState, payload: string, game: Game = fixture): { readonly state: GameState; readonly events: readonly EventBlock[] } {
  const l = legalAction(game, s, `endTurn:${payload}`);
  if (l === null) throw new Error(`endTurn:${payload} is not legal`);
  const r = step(game, s, l.action, { events: true });
  if (!r.ok) throw new Error(`endTurn:${payload} was refused`);
  return { state: r.state, events: r.events };
}

export function flat(entries: readonly LogEntry[]): GameEvent[] {
  return entries.flatMap((x) => ("block" in x ? flat(x.children) : [x]));
}

/**
 * Nobody sleeps by the seam: who did came up and fell before the first Work. So a test of a card or a foe digs as loud as it
 * likes, and nothing steps in front of the foes it stands up.
 */
export function noneSleeps(enc: { readonly mech?: Readonly<Record<string, Json>> }): void {
  const noise = enc.mech?.[NOISE] as unknown as NoiseFight | undefined;
  if (noise !== undefined) noise.came = [{ uid: 9999, level: 1 }];
}

/** The course's public events of a step, as "ev:n", less "fired", the narration's line for each fire (T5 r3). */
export const courseEvents = (events: readonly EventBlock[]): string[] => flat(events).flatMap((e) => (e.e === "mech" && e.by === COURSE && e.ev !== "fired" ? [`${e.ev}:${e.n}`] : []));

/** The uids of the hand's cards of a kind, in hand order. */
export function inHand(s: GameState, key: KindKey, game: Game = fixture): CardUid[] {
  return read(s, game).enc.piles.hand.map((h) => h.uid).filter((u) => s.run.deck[u]!.card === kindId(key));
}

/** The kinds in the hand, in hand order. */
export function handKinds(s: GameState, game: Game = fixture): string[] {
  return read(s, game).enc.piles.hand.map((h) => s.run.deck[h.uid]!.card.replace(/^delve_/, ""));
}

/** An enemy's uid by its place in the row, front first. */
export const foeAt = (s: GameState, i: number, game: Game = fixture) => read(s, game).enc.enemies[i]!.uid;

/**
 * Sets a deck card standing on the course at block `at`, as the Work builds one, for an example's opening position: it
 * leaves its pile for the exhausted pile, where a built card waits while it stands. A Temper has stood the Work that built it.
 */
export function raise(es: EncSim, c: CourseState, uid: CardUid, at: number, extra: { readonly health?: number; readonly flat?: boolean; readonly n?: number; readonly width?: number } = {}): void {
  const inst = es.run.deck[uid]!;
  toExhausted(es, uid);
  c.built.push({ uid, card: inst.card, tier: inst.tier, at, width: extra.width ?? 1, health: extra.health ?? 0, flat: extra.flat ?? false, n: extra.n ?? 0, ...(inst.card === kindId("temper") ? { stood: 1 } : {}) });
  c.built.sort((a, b) => a.at - b.at);
}

/** The deck's uids of a kind, in uid order (wherever the cards are). */
export function deckOf(s: GameState, key: KindKey): CardUid[] {
  return (Object.keys(s.run.deck).map(Number) as CardUid[]).filter((u) => s.run.deck[u]!.card === kindId(key)).sort((a, b) => a - b);
}

/** The place of a fixture fight. */
export const placeOfFight = (key: string): Place => ((FIGHTS.find((f) => f.id === caseId(id(key)))!.mech![COURSE] as unknown as CourseCaseData).place);

export const FIGHT_KEYS = FIGHTS.map((f) => f.id.replace(/^fx_/, ""));
