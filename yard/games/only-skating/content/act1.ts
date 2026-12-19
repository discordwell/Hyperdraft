// Act 1, Holy Ground (T4 unit pack, round 1): its foes at the T3 simulation's numbers (`sim7.py` `F`, as round 2 played
// it: the party table, every boss act taking health or bringing someone in; content/keys.ts `FOES`), the Bailiff
// (every act's; the debt sizes him as he comes in), its fights on the story's page (each case keyed by its page key,
// its foes the simulation's case for it or the nearest of the same party and spot, its `mech.line.spot` and its
// `marks`, LN361), the Pay Wagon, and its leads and act. Every number here is a draft's.
//
// A foe's move is its operations in its order: a hit (core `attack`, with the line's hit words, `HitFlag`), a word to
// the line (`{ op: "mech", id: "line", ev, n }`, types.ts `LineFoeEv`), Block, a mend, a call. Each party's act is
// mechanic synthesis 4.1's:
//
// - the Levy: a hit past Block takes coin (`loot`), and each hits 1 harder for each trooper standing (core's amount by
//   the troopers on the board, so its words say it and it never grows with a turn);
// - the Provosts: the whistle (she cannot ride next turn), and a bail in front of one costs her more (`example`);
// - the Sisters: penance, a hit 1 more for each trick she played last turn;
// - the Wrights: they seize a trick from her discard pile and mend each other;
// - the Attendants: polish (a riding line loses its last trick) and the rope (no grinds, and the spot closed until he
//   falls);
// - the Unbending: armour one turn, a hammer the next, a turn spent turning with the plate swinging.
//
// The Pay Wagon (4.1): armour 16 and a warning shot of 4; a cannon of 10 that is 2 more each round; the strongbox, 10 of
// her coin and a hit of 5; a trooper called with a shot of 4; the cannon again. Its rounds are written out one by one
// (core's opener), each cannon with its own number, so the intent shows what the cannon hits and no hit grows unseen
// (promise 30); a trait says it on the wagon from the first turn. Past its eighth round it repeats its ninth. The
// strongbox's share of the cannon is the line's (`load`).

import type { ActDef, ActionDef, Amount, CaseDef, CaseId, EnemyDef, EnemySlot, HowDone, LeadDef, LeadKind, NonEmpty, Op, TraitDef } from "../../../packages/core/src/index.ts";
import { actionId, leadId } from "../../../packages/core/src/index.ts";
import type { Scene } from "../../../packages/lint/src/story/types.ts";
import { parties, story } from "../bible/story.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import type { CaseLine, FoeLine, HitFlag, LineFoeEv } from "../mechanics/types.ts";
import { LINE } from "../mechanics/types.ts";
import type { ActPack, FoeKey } from "./keys.ts";
import { FIGHTS, FIGHT_KEYS, FOES, fight, foe } from "./keys.ts";

// ---- a foe's moves -------------------------------------------------------------------------------------------------

/** One thing a move does, in its order. */
export type Does =
  | { readonly hit: Amount; readonly times?: number; readonly flags?: readonly HitFlag[] }
  | { readonly line: LineFoeEv; readonly n: number }
  | { readonly block: number }
  | { readonly mend: number; readonly all?: FoeKey }
  | { readonly call: FoeKey; readonly upTo: number };

/** A move: its name, how its hits are done (only a move that hits), and what it does. */
export type Move = { readonly name: string; readonly how?: HowDone; readonly does: readonly Does[] };

/** A foe: its name, its health, its moves once in order (`first`, core's opener) and its cycle after, and its traits. */
export type Foe = { readonly name: string; readonly hp: number; readonly first?: readonly Move[]; readonly cycle: NonEmpty<Move>; readonly traits?: readonly TraitDef[] };

export const hit = (n: Amount, ...flags: HitFlag[]): Does => (flags.length === 0 ? { hit: n } : { hit: n, flags });
export const hits = (n: number, times: number): Does => ({ hit: n, times });
export const line = (ev: LineFoeEv, n = 1): Does => ({ line: ev, n });
export const block = (n: number): Does => ({ block: n });
export const move = (name: string, how: HowDone | null, ...does: Does[]): Move => ({ name, ...(how === null ? {} : { how }), does });
/** A hit 1 more for each foe of a key standing, itself among them where it is one (the Levy's numbers). */
export const perStanding = (base: number, of: FoeKey): Amount => ({ base, per: 1, of: { count: "enemiesNamed", enemy: foe(of) } });

/** A move's operations, in its order. */
export function effectOf(m: Move): Op[] {
  return m.does.map((d): Op => {
    if ("hit" in d) return { op: "attack", amount: d.hit, times: d.times ?? 1, ...(d.flags === undefined ? {} : { flags: d.flags }) };
    if ("line" in d) return { op: "mech", id: LINE, ev: d.line, n: d.n };
    if ("block" in d) return { op: "gainBlock", amount: d.block, target: { sel: "self" } };
    if ("mend" in d) return { op: "mend", amount: d.mend, target: d.all === undefined ? { sel: "self" } : { sel: "named", enemy: foe(d.all) } };
    return { op: "summon", enemy: foe(d.call), count: 1, upTo: d.upTo };
  });
}

/** Core's role for a foe's kind. */
const ROLE = { plain: "regular", hard: "elite", boss: "boss", bailiff: "regular" } as const;

/** The enemy definition of a foe: its moves once in order, then its cycle; its line data (its party; a boss's or a Bailiff's role). */
export function foeDefOf(key: FoeKey, f: Foe): EnemyDef {
  const spec = FOES[key];
  // A move is one action however often it comes: its id is its name's place among the foe's distinct moves.
  const distinct: Move[] = [];
  const idOf = (m: Move) => {
    let i = distinct.findIndex((x) => x === m);
    if (i < 0) i = distinct.push(m) - 1;
    return actionId(`${key}_${i}`);
  };
  const opener = (f.first ?? []).map(idOf);
  const order = f.cycle.map(idOf) as unknown as NonEmpty<ReturnType<typeof actionId>>;
  const actions = distinct.map((m, i): ActionDef => ({ id: actionId(`${key}_${i}`), name: m.name, effect: effectOf(m), ...(m.how === undefined ? {} : { how: m.how }) })) as unknown as NonEmpty<ActionDef>;
  const data: FoeLine = { party: spec.party, ...(spec.kind === "boss" ? { role: "boss" as const } : spec.kind === "bailiff" ? { role: "bailiff" as const } : {}) };
  return {
    id: foe(key),
    name: f.name,
    acts: [spec.act],
    role: ROLE[spec.kind],
    hp: f.hp,
    pattern: { actions, opener, then: { kind: "cycle", order }, swaps: [] },
    triggers: [],
    mech: { [LINE]: data },
    ...(f.traits === undefined ? {} : { traits: f.traits }),
  };
}

// ---- Act 1's foes ------------------------------------------------------------------------------------------------------

/** One round of the Pay Wagon's moves, with that round's cannon. */
function wagonRound(cannon: Move): Move[] {
  return [WAGON.armour, cannon, WAGON.load, WAGON.call, cannon];
}
const cannon = (round: number): Move => move("Cannon", "gun", hit(10 + 2 * (round - 1)));
/** A Trooper's health: the Levy's foot soldier, and what the Pay Wagon pays for each it calls. */
const TROOPER_HP = 13;
const WAGON = {
  armour: move("Armour Plates", "gun", block(16), hit(4)),
  load: move("Load the Strongbox", "club", hit(5), line("load", 10)),
  // T5 r4 (fights.every-fight-ends, LN154): the wagon pays each Trooper it calls his health out of its own (line/foes.ts
  // `wages`), so a call moves health onto the board and never adds it. Before, each round's call brought 13 more, and
  // the first-time player's thin decks felled a Trooper every round and lost with his health coming back each time.
  call: move("Call a Trooper", "gun", { call: "trooper", upTo: 3 }, line("wages", TROOPER_HP), hit(4)),
};
/** Its rounds written out (the header), each cannon by its round. */
const WAGON_ROUNDS = 8;
const CANNONS = Array.from({ length: WAGON_ROUNDS + 1 }, (_, i) => cannon(i + 1));

/** The Bailiff as the debt brings him: Act 1's size (2.5), which the debt sets at his arrival for the act and what she owes. */
const BAILIFF_HP = DEBT_TUNING.bailiff.hp[0];
const BAILIFF_HIT = DEBT_TUNING.bailiff.hit[0];

/**
 * The Unbending turn round slowly, and the plate swings with them: a hit as they turn (T5 finding 9 and LN74: the turn
 * did nothing, and the seats rode over it for free).
 */
const TURN = (n: number): Move => move("Turning Round", "club", hit(n));

/**
 * The Unbending's wall: Block, and the plate shoved into her as it goes up (T5 r2, looker-rules finding 4, band
 * content.boss-threatens and LN74: the wall took nothing and set nothing up, one turn in three of the Captain's).
 */
const WALL = (block_: number, shove: number): Move => move("Plate Wall", "club", block(block_), hit(shove));

/** Rounds of a hard fight's moves spelled out before its last round repeats, each with its growing move's number (as the Pay Wagon's). */
const ELITE_ROUNDS = 10;

/**
 * A hard fight's moves round by round, one move growing each round (LN180, band fights.safe-wait: T5 r2 looker-rules
 * finding 5 found no hard fight's threat grew the longer it ran, so one Brace a turn waited in safety). Each round's
 * growing move is its own action showing its own number, and a trait says it from the first turn (promise 30).
 */
function eliteRounds(round: (r: number) => readonly Move[], first: readonly Move[] = []): { readonly first: readonly Move[]; readonly cycle: NonEmpty<Move> } {
  const all = Array.from({ length: ELITE_ROUNDS }, (_, i) => round(i + 1));
  return { first: [...first, ...all.slice(0, -1).flat()], cycle: all[ELITE_ROUNDS - 1] as unknown as NonEmpty<Move> };
}

const CAPTAIN = { wall: WALL(14, 5), turn: TURN(7) };
const hammer = (r: number): Move => move("Great Hammer", "club", hit(13 + 3 * (r - 1)));
const PROVOST = { whistle: move("Whistle", "fist", hit(7, "example"), line("whistle")), call: move("Call the Watch", null, { call: "trooper", upTo: 2 }) };
const pistol = (r: number): Move => move("Pistol", "gun", hit(12 + 3 * (r - 1), "example"));
const CATHEDRAL = { glass: move("Stained Glass", "club", block(10), hit(7)) };
const organ = (r: number): Move => move("Organ Blast", "club", hits(3 + (r - 1), 3));

/**
 * The Levy's words for their hits growing with the troopers standing (T5 r2, looker-rules finding 9, promise 30: the
 * intents read "Bayonet 5", then "Bayonet 6", and no word said why).
 */
export const LEVY = (of: string): TraitDef => ({ id: "levy", name: "The Levy", says: `Its hits are 1 more for each other ${of} standing.` });

/** Act 1's foes, and the Bailiff. Each is `sim7.py`'s by its `sim` key (keys.ts). */
export const ACT1_FOES: Readonly<Partial<Record<FoeKey, Foe>>> = {
  // sim `trooper`: 13 health; hit 5 (it takes coin), hit 7.
  trooper: { name: "Trooper", hp: TROOPER_HP, traits: [LEVY("Trooper")], cycle: [move("Bayonet", "knife", hit(perStanding(4, "trooper"), "loot")), move("Rifle Butt", "club", hit(perStanding(6, "trooper")))] },
  // sim `sergeant`: 28 health; hit 6 (it takes coin), Block 8, hit 9.
  sergeant: { name: "Sergeant", hp: 28, traits: [{ id: "levy", name: "The Levy", says: "Its hits are 1 more for each Trooper standing." }], cycle: [move("Shakedown", "fist", hit(perStanding(6, "trooper"), "loot")), move("Fall In", null, block(8)), move("Rifle Butt", "club", hit(perStanding(9, "trooper")))] },
  // sim `provost`: 34 health; the whistle with a hit of 6, a pistol of 11; a bail in front of him costs more.
  provost: { name: "Provost's Man", hp: 34, cycle: [move("Whistle", "fist", hit(6, "example"), line("whistle")), move("Pistol", "gun", hit(11, "example"))] },
  // sim `sister`: 24 health; penance 3 and 1 more a trick she played last turn, Block 9, hit 7.
  sister: { name: "Sister of the Stair", hp: 24, cycle: [move("Penance", "club", line("penance", 1), hit(3)), move("Door Shields", null, block(9)), move("Hand Bell", "club", hit(7))] },
  // sim `wright`: 22 health; a hit of 5 that seizes a trick, mend every Wright 5, hit 6. Each Wright seizes once a
  // fight, then hits for 5 in its place: a seize in its cycle held every trick of a twelve-card deck by the Wright's
  // tenth act, and with nothing left to land the fight never ended (a typed Hard run, seed 4: turn 4,967; LN154).
  wright: {
    name: "Wright",
    hp: 22,
    first: [move("Seize", "fist", hit(5), line("seize"))],
    cycle: [move("Bless the Wheels", null, { mend: 5, all: "wright" }), move("Censer", "club", hit(6)), move("Grab at the Wheels", "fist", hit(5))],
  },
  // sim `attendant`: 21 health; polish with a hit of 4, the rope with a hit of 5, hit 7.
  attendant: { name: "Attendant", hp: 21, cycle: [move("Polish", "club", hit(4), line("polish", 1)), move("Rope Off", "club", hit(5), line("rope")), move("Broom", "club", hit(7))] },
  // sim `unbending_lite`: 40 health; Block 12, hit 12, a turn spent turning, its plate swinging for 5. T5 r2: the wall
  // shoves for 4 as it goes up (WALL).
  knight: { name: "Unbending Sentry", hp: 40, cycle: [WALL(12, 4), move("Hammer", "club", hit(12)), TURN(5)] },
  // sim `the_provost`: 52 health; the whistle with a hit of 7, a pistol of 12, a trooper called. T5 r2: the pistol is 3
  // more each round (eliteRounds).
  marshal: {
    name: "The Provost",
    hp: 52,
    ...eliteRounds((r) => [PROVOST.whistle, pistol(r), PROVOST.call]),
    traits: [{ id: "reloads", name: "Reloads", says: "Its pistol hits 3 more each time it fires." }],
  },
  // sim `cathedral`: 72 health; three hits of 3, then Block 10 and a hit of 7. The Wrights' hard fight asks their act
  // (4.1: fell the one who holds it), which the simulation's cathedral never did: it opens as a Wright does, with a
  // hit of 7 that seizes a trick, once a fight (the Wright's soft-lock, LN154). T5 r2: each of the organ's three hits is
  // 1 more each round (eliteRounds).
  shrine_walker: {
    name: "The Walking Cathedral",
    hp: 72,
    ...eliteRounds((r) => [organ(r), CATHEDRAL.glass], [move("Seize", "fist", hit(7), line("seize"))]),
    traits: [{ id: "swelling_organ", name: "Swelling Organ", says: "Each hit of its Organ Blast is 1 more each time it plays." }],
  },
  // sim `unbending`: 60 health; Block 14, hit 13, a turn spent turning, its plate swinging for 7. T5 r2: the wall shoves
  // for 5 (WALL), and the hammer is 3 more each round (eliteRounds).
  knight_captain: {
    name: "Unbending Captain",
    hp: 60,
    ...eliteRounds((r) => [CAPTAIN.wall, hammer(r), CAPTAIN.turn]),
    traits: [{ id: "unbending", name: "Unbending", says: "Its Great Hammer hits 3 more each time it swings." }],
  },
  // sim `pay_wagon` (round 2, every act hits): 120 health; the header.
  pay_wagon: {
    name: "The Pay Wagon",
    hp: 120,
    first: CANNONS.slice(0, WAGON_ROUNDS).flatMap(wagonRound),
    cycle: wagonRound(CANNONS[WAGON_ROUNDS]!) as unknown as NonEmpty<Move>,
    traits: [
      { id: "gun_crew", name: "Gun Crew", says: "Its cannon fires twice a round of five moves, and hits 2 more each round." },
      { id: "paymaster", name: "Paymaster", says: `It pays each Trooper it calls ${TROOPER_HP} of its own health.` },
    ],
  },
  // 2.5: the dark gods' collector, Act 1's size; the debt sizes him for the act and what she owes as he comes in.
  bailiff: { name: "Bailiff", hp: BAILIFF_HP, cycle: [move("Hook", "hook", hit(BAILIFF_HIT))] },
};

// ---- a fight -------------------------------------------------------------------------------------------------------------

/** The story's scene a fight plays; a key the bible lacks fails as the pack loads. */
export function sceneOf(key: string): Scene {
  const s = story.scenes.find((x) => x.key === key);
  if (s === undefined) throw new Error(`content: the bible has no scene ${key}`);
  return s;
}

/** A fight's marks, in the page's words: its party, and its spot's shape (LN361). */
export function marksOf(key: string): readonly string[] {
  const f = FIGHTS[key]!;
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  return [cap(parties[f.party].name), cap(f.spot)];
}

/**
 * The case a fight makes: won by clearing the room (no step), named as the story names its scene, at its spot (the
 * line's `mech.line.spot`), with its marks; its way out, where Scuff says it, its closing line (`told`). The story's
 * other voices are A1's to place.
 */
export function caseDefOf(key: string, room: readonly FoeKey[], more: Partial<CaseDef> = {}): CaseDef {
  const f = FIGHTS[key];
  if (f === undefined) throw new Error(`content: no fight ${key}`);
  const s = sceneOf(key);
  const id = fight(key);
  const data: CaseLine = { spot: f.spot };
  const told = s.close?.by === "player" && s.close.text !== "" ? s.close.text : null;
  const slot = (k: FoeKey): EnemySlot => ({ enemy: foe(k), cast: null, ownStep: null });
  return {
    id,
    name: s.title,
    mech: { [LINE]: data },
    act: f.act,
    tier: f.tier,
    street: false,
    place: { plate: `bg/case/${id}`, mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: room.map(slot),
    waves: [],
    scene: { name: s.title, pattern: null },
    beats: [],
    optional: null,
    rival: null,
    onClose: [],
    followUps: [],
    marks: marksOf(key),
    ...(told === null ? {} : { told }),
    ...more,
  };
}

/** A lead an act must name (core `ActDef`); a run on the map reads none of them. */
export function boardLead(act: 1 | 2 | 3, name: string, kind: LeadKind, target: CaseId): LeadDef {
  return { id: leadId(`lead_a${act}_${name}`), act, kind, title: name, lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: target }, reads: [] };
}

/** The act's first fights, by its page. */
export const firstsOf = (act: 1 | 2 | 3): NonEmpty<CaseId> => FIGHT_KEYS.filter((k) => FIGHTS[k]!.act === act && FIGHTS[k]!.first).map(fight) as unknown as NonEmpty<CaseId>;

// ---- Act 1's fights --------------------------------------------------------------------------------------------------------

/** The foes of each of Act 1's fights: `sim7.py` `CASES` for the fight, or the nearest of its party and spot. */
export const ACT1_ROOMS: Readonly<Record<string, readonly FoeKey[]>> = {
  "a1-first-boots": ["trooper", "trooper", "trooper"], // boots
  "a1-first-shrine": ["wright", "wright"], // wrights_bottom
  "a1-first-bell": ["sister", "sister"], // morning_bell
  "a1-sacks": ["trooper", "trooper", "sergeant"], // pressed_men
  "a1-pilgrims": ["sister", "sister"], // holy_stair
  "a1-knees": ["sister", "sister"], // holy_stair's party and spot
  "a1-hung": ["wright", "wright"], // shrine
  "a1-rite": ["wright", "wright"], // shrine's party
  "a1-poster": ["provost", "trooper"], // wanted
  "a1-bells": ["trooper", "trooper", "sergeant"], // bell_tower
  "a1-example": ["marshal"], // the_provost
  "a1-walker": ["shrine_walker"], // walking_cathedral
  "a1-orders": ["knight_captain"], // the_unbending
  "a1-again": ["trooper", "trooper", "sergeant"], // pressed_men's party
  "a1-marble": ["attendant", "attendant"], // nave
  "a1-label": ["attendant", "attendant"], // spoken_for
  "a1-bridge": ["knight"], // closed_bridge
  "a1-boss": ["pay_wagon"], // pay_wagon
};

/**
 * Act 1: its foes and the Bailiff, its eighteen fights, its leads and the act. The Pay Wagon pays a part as it closes
 * (mechanic synthesis 6: a part stands behind a hard fight or a boss; core pays an Act 1 boss's part from the boss
 * parts alone, and the pack has none).
 */
export function act1(): ActPack {
  const foes = (Object.entries(ACT1_FOES) as [FoeKey, Foe][]).map(([k, f]) => foeDefOf(k, f));
  const fights = Object.entries(ACT1_ROOMS).map(([k, room]) => caseDefOf(k, room, k === "a1-boss" ? { onClose: [{ op: "reward", grant: { grant: "relic", tier: "normal" } }] } : {}));
  const leads = [boardLead(1, "mid", "midpoint", fight("a1-marble")), boardLead(1, "hard", "elite", fight("a1-example")), boardLead(1, "open", "street", fight("a1-first-boots"))];
  const act: ActDef = {
    act: 1,
    name: "Holy Ground",
    coldOpens: firstsOf(1),
    boss: { variants: [], fallback: fight("a1-boss") },
    midpoint: leads[0]!.id,
    elites: [leads[1]!.id],
    pool: [],
    street: [leads[2]!.id],
  };
  return { foes, fights, leads, act };
}
