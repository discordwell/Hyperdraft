// Act 1, Holy Ground (T4 unit acts, round 4, 2026-12-20), and the builders every act shares: a foe from its moves, a
// fight from the story's page (its spot's kinds, its way in and its marks), and an act from its fights. Its foes are
// round 1's at the T3 simulation's numbers as T5 left them (content/keys.ts `FOES`), refit to the line that is never
// lost (mechanic synthesis 2.12); every number here is a draft's, and T5 levels each act (LN640).
//
// A foe's move is its operations in its order: a hit (core `attack`, with the line's hit words, `HitFlag`), a word to
// the line (`{ op: "mech", id: "line", ev, n }`, types.ts `LineFoeEv`), Block, a mend, a call. Each party's act is
// mechanic synthesis 2.12's:
//
// - the Levy: a hit past Block takes coin (`loot`), and each hits 1 harder for each trooper standing (core's amount by
//   the troopers on the board, so its words say it and it never grows with a turn);
// - the Provosts: the whistle, no riding on her next turn. Round 1's `example` flag (a bail in front of one cost more)
//   went with the bail;
// - the Sisters: penance, 1 more for each trick she played this turn;
// - the Wrights: they seize a trick from her discard pile and mend each other;
// - the Attendants: polish (a riding line loses its last trick) and the rope (no grinds on her next turn);
// - the Unbending: armour one turn, a hammer the next, a turn spent turning with the plate swinging.
//
// The Pay Wagon (the Carver's buyer, 2.12): its doors shut, then its cannon every second turn, 3 more each time, and
// with each move the next men up. Its shots are written out one by one (core's opener), each with its own number, so the
// intent shows what the cannon hits and no hit grows unseen; a trait says it on the wagon from the first turn.
//
// The gods' Bailiffs are content/gods.ts's, and the Last Park's foes content/park.ts's.

import type { ActDef, ActNo, ActionDef, ActionId, Amount, CaseDef, CaseId, EnemyDef, EnemySlot, HowDone, LeadDef, LeadKind, Line, NonEmpty, Op, TraitDef, WaveDef } from "../../../packages/core/src/index.ts";
import { HERO, actionId, leadId } from "../../../packages/core/src/index.ts";
import type { Line as StoryLine, Scene } from "../../../packages/lint/src/story/types.ts";
import { parties, story } from "../bible/story.ts";
import type { CaseLine, DebtFoeEv, FoeDebt, FoeHabit, FoeParts, FoeLine, HitFlag, Kind, LineFoeEv } from "../mechanics/types.ts";
import { DEBT, KINDS, LINE, SHAPE_KIND } from "../mechanics/types.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import { habitTrait, getsUpTrait, noKind } from "../mechanics/line/habits.ts";
import { rowOf } from "../mechanics/line/spots.ts";
import { backPay, gunsSay } from "../mechanics/line/spots-bosses.ts";
import type { ActPack, FoeKey, FoeKind, FoeSpec } from "./keys.ts";
import { FIGHTS, FIGHT_KEYS, FOES, NEWCOMER, fight, foe, likeOf, looksLike } from "./keys.ts";
import { evenOf, levelled } from "./level.ts";

// ---- a foe's acts and role ----------------------------------------------------------------------------------------------

/** The acts a foe is met in: the gods' Bailiffs in every act (a debt brings one into any fight); the rest their own. */
export const actsOf = (spec: FoeSpec): readonly ActNo[] => (spec.kind === "bailiff" ? [1, 2, 3, 4] : [spec.act]);

/** Core's role for a foe's kind: Velvet and the Receiver are the Last Park's bosses; a rails' Bailiff is set by park.ts. */
export const ROLE: Readonly<Record<FoeKind, string>> = { plain: "regular", hard: "elite", boss: "boss", bailiff: "regular", park: "boss" };

// ---- a foe's moves ----------------------------------------------------------------------------------------------------

/** One thing a move does, in its order. */
export type Does =
  | { readonly hit: Amount; readonly times?: number; readonly flags?: readonly HitFlag[] }
  | { readonly line: LineFoeEv; readonly n: number }
  | { readonly debt: DebtFoeEv; readonly n: number }
  | { readonly block: number }
  | { readonly mend: number; readonly all?: FoeKey }
  | { readonly call: FoeKey; readonly upTo: number; /** So many at once, and in the row before whoever calls. */ readonly n?: number };

/** A move: its name, how its hits are done (only a move that hits), and what it does. */
export type Move = { readonly name: string; readonly how?: HowDone; readonly does: readonly Does[] };

/** A foe: its name, its health, its moves once in order (`first`, core's opener) and its cycle after, its traits, and its habit, which is a trait with a rule of its own (line/habits.ts); `getsUp`, that it gets back up once (types.ts `FoeLine`); `other`, moves its order never comes to, which a rule puts in their place (Velvet's arm, line/park.ts). */
export type Foe = { readonly name: string; readonly hp: number; readonly first?: readonly Move[]; readonly cycle: NonEmpty<Move>; readonly other?: readonly Move[]; readonly traits?: readonly TraitDef[]; readonly habit?: FoeHabit; readonly parts?: FoeParts; readonly getsUp?: true };

export const hit = (n: Amount, ...flags: HitFlag[]): Does => (flags.length === 0 ? { hit: n } : { hit: n, flags });
export const hits = (n: number, times: number): Does => ({ hit: n, times });
export const line = (ev: LineFoeEv, n = 1): Does => ({ line: ev, n });
export const debtWord = (ev: DebtFoeEv, n = 1): Does => ({ debt: ev, n });
export const block = (n: number): Does => ({ block: n });
export const move = (name: string, how: HowDone | null, ...does: Does[]): Move => ({ name, ...(how === null ? {} : { how }), does });
/** A hit 1 more for each foe of a key standing, itself among them where it is one (the Levy's numbers). */
export const perStanding = (base: number, of: FoeKey): Amount => ({ base, per: 1, of: { count: "enemiesNamed", enemy: foe(of) } });

/** A move's operations, in its order. */
export function effectOf(m: Move): Op[] {
  return m.does.map((d): Op => {
    if ("hit" in d) return { op: "attack", amount: d.hit, times: d.times ?? 1, ...(d.flags === undefined ? {} : { flags: d.flags }) };
    if ("line" in d) return { op: "mech", id: LINE, ev: d.line, n: d.n };
    if ("debt" in d) return { op: "mech", id: DEBT, ev: d.debt, n: d.n };
    if ("block" in d) return { op: "gainBlock", amount: d.block, target: { sel: "self" } };
    if ("mend" in d) return { op: "mend", amount: d.mend, target: d.all === undefined ? { sel: "self" } : { sel: "named", enemy: foe(d.all) } };
    return { op: "summon", enemy: foe(d.call), count: d.n ?? 1, upTo: d.upTo, ...(d.n === undefined ? {} : { before: true }) };
  });
}

/** What a foe is in the modules' rules beyond its party: its line role (types.ts `FoeLine`), a Bailiff's god, core's role. */
export type FoeMore = { readonly role?: FoeLine["role"]; readonly debt?: FoeDebt; readonly core?: string };

/**
 * The enemy definition of a foe: its moves once in order, then its cycle; its line data (its party, and an act's boss
 * its role); a Bailiff's god under the debt (`more.debt`).
 */
export function foeDefOf(key: FoeKey, f: Foe, more: FoeMore = {}): EnemyDef {
  const spec: FoeSpec = FOES[key];
  // A move is one action however often it comes: its id is its place among the foe's distinct moves.
  const distinct: Move[] = [];
  const idOf = (m: Move) => {
    let i = distinct.findIndex((x) => x === m);
    if (i < 0) i = distinct.push(m) - 1;
    return actionId(`${key}_${i}`);
  };
  const opener = (f.first ?? []).map(idOf);
  const order = f.cycle.map(idOf) as unknown as NonEmpty<ReturnType<typeof actionId>>;
  (f.other ?? []).forEach(idOf);
  const actions = distinct.map((m, i): ActionDef => ({ id: actionId(`${key}_${i}`), name: m.name, effect: effectOf(m), ...(m.how === undefined ? {} : { how: m.how }) })) as unknown as NonEmpty<ActionDef>;
  const role = more.role ?? (spec.kind === "boss" ? "boss" : undefined);
  const data: FoeLine = { party: spec.party, ...(role === undefined ? {} : { role }), ...(f.habit === undefined ? {} : { habit: f.habit }), ...(f.getsUp === true ? { getsUp: true } : {}), ...(f.parts === undefined ? {} : { parts: f.parts }) };
  const traits = [...(f.habit === undefined ? [] : [habitTrait(f.habit)]), ...(f.getsUp === true ? [getsUpTrait] : []), ...(f.traits ?? [])];
  return {
    id: foe(key),
    name: f.name,
    acts: actsOf(spec),
    role: more.core ?? ROLE[spec.kind],
    hp: f.hp,
    pattern: { actions, opener, then: { kind: "cycle", order }, swaps: [] },
    triggers: [],
    mech: { [LINE]: data, ...(more.debt === undefined ? {} : { [DEBT]: more.debt }) },
    ...(traits.length === 0 ? {} : { traits }),
  };
}

/** Rounds of a growing foe's moves spelled out before its last round repeats, each with its growing move's number. */
export const ROUNDS = 10;

/**
 * A foe's moves round by round, one move growing each round (LN180, band fights.safe-wait: T5 r2 looker-rules finding 5
 * found no hard fight's threat grew the longer it ran, so one Brace a turn waited in safety). Each round's growing move
 * is its own action showing its own number, and a trait says it from the first turn.
 */
export function rounds(round: (r: number) => readonly Move[], first: readonly Move[] = []): { readonly first: readonly Move[]; readonly cycle: NonEmpty<Move> } {
  const all = Array.from({ length: ROUNDS }, (_, i) => round(i + 1));
  return { first: [...first, ...all.slice(0, -1).flat()], cycle: all[ROUNDS - 1] as unknown as NonEmpty<Move> };
}

// ---- Act 1's foes ------------------------------------------------------------------------------------------------------

/** A Trooper's health: the Levy's foot soldier. */
const TROOPER_HP = 13;

/** The Block its doors put up as they shut, and it stays. */
const DOORS = 270;
/** The most men before the Pay Wagon at once, and the next men up: with each of its moves it calls one more than the last time. */
const MEN = 5;
const men = (n: number): Does => ({ call: "unpaid", n, upTo: MEN });
const WAGON = {
  doors: move("Shut the Doors", null, block(DOORS), men(3)),
  // Every plate that is off makes it more (mechanics/line/spots-bosses.ts `GUN`).
  first: move("Cannon", "gun", hit(3), men(4)),
  shot: move("Cannon", "gun", hit(3), men(MEN)),
};

/** The Unbending turn round slowly, and the plate swings with them: a hit as they turn (T5 finding 9 and LN74). */
const TURN = (n: number): Move => move("Turning Round", "club", hit(n));

/** The Unbending's wall: Block, and the plate shoved into her as it goes up (T5 r2, looker-rules finding 4, LN74). */
const WALL = (block_: number, shove: number): Move => move("Plate Wall", "club", block(block_), hit(shove));

const CAPTAIN = { wall: WALL(14, 5), turn: TURN(7) };
const hammer = (r: number): Move => move("Great Hammer", "club", hit(13 + 3 * (r - 1)));
const OLD_NO = { post: move("Mind the Post", "club", block(6), hit(6)), nono: move("No, No, No", "club", hits(4, 3)) };
/** One of his signs: it does nothing in his turn, and is against one kind of trick in hers. */
const sign = (kind: Kind): Foe => ({ name: noKind(kind), hp: 14, habit: { does: "bans", kind, n: 2, hard: 4 }, cycle: [move("Stands There", null)] });
const PROVOST = { whistle: move("Whistle", "fist", hit(7), line("whistle")), call: move("Call the Watch", null, { call: "trooper", upTo: 2 }) };
const pistol = (r: number): Move => move("Pistol", "gun", hit(12 + 3 * (r - 1)));
const CATHEDRAL = { glass: move("Stained Glass", "club", block(10), hit(7)) };
const organ = (r: number): Move => move("Organ Blast", "club", hits(3 + (r - 1), 3));

/** The Levy's words for their hits growing with the troopers standing (T5 r2, looker-rules finding 9). */
export const LEVY = (of: string): TraitDef => ({ id: "levy", name: "The Levy", says: `Its hits are 1 more for each other ${of} standing.` });

/** Act 1's foes. Each is `sim7.py`'s by its `sim` key (keys.ts). */
export const ACT1_FOES: Readonly<Partial<Record<FoeKey, Foe>>> = {
  // sim `trooper`: 13 health; hit 5 (it takes coin), hit 7.
  trooper: { name: "Trooper", hp: TROOPER_HP, traits: [LEVY("Trooper")], cycle: [move("Bayonet", "knife", hit(perStanding(4, "trooper"), "loot")), move("Rifle Butt", "club", hit(perStanding(6, "trooper")))] },
  // sim `sergeant`: 28 health; hit 6 (it takes coin), Block 8, hit 9.
  sergeant: { name: "Sergeant", hp: 28, traits: [{ id: "levy", name: "The Levy", says: "Its hits are 1 more for each Trooper standing." }], cycle: [move("Shakedown", "fist", hit(perStanding(6, "trooper"), "loot")), move("Fall In", null, block(8)), move("Rifle Butt", "club", hit(perStanding(9, "trooper")))] },
  // sim `provost`: 34 health; the whistle with a hit of 6, a pistol of 11.
  provost: { name: "Provost's Man", hp: 34, cycle: [move("Whistle", "fist", hit(6), line("whistle")), move("Pistol", "gun", hit(11))] },
  // sim `sister`: 24 health; penance 3 and 1 more a trick she played this turn, Block 9, hit 7.
  sister: { name: "Sister of the Stair", hp: 24, cycle: [move("Penance", "club", line("penance", 1), hit(3)), move("Door Shields", null, block(9)), move("Hand Bell", "club", hit(7))] },
  // sim `wright`: 22 health; a hit of 5 that seizes a trick, mend every Wright 5, hit 6. Each Wright seizes once a
  // fight, then hits for 5 in its place: a seize in its cycle held every trick of a twelve-card deck by the Wright's
  // tenth act, and with nothing left to land the fight never ended (LN154).
  wright: {
    name: "Wright",
    hp: 22,
    first: [move("Seize", "fist", hit(5), line("seize"))],
    cycle: [move("Bless the Wheels", null, { mend: 5, all: "wright" }), move("Censer", "club", hit(6)), move("Grab at the Wheels", "fist", hit(5))],
  },
  // sim `attendant`: 21 health; polish with a hit of 4, the rope with a hit of 5, hit 7.
  attendant: { name: "Attendant", hp: 21, cycle: [move("Polish", "club", hit(4), line("polish", 1)), move("Rope Off", "club", hit(5), line("rope")), move("Broom", "club", hit(7))] },
  // sim `unbending_lite`: 40 health; the wall (Block 12, a shove of 4), hit 12, a turn spent turning for 5.
  knight: { name: "Unbending Sentry", hp: 40, cycle: [WALL(12, 4), move("Hammer", "club", hit(12)), TURN(5)] },
  // sim `the_provost`: 52 health; the whistle with a hit of 7, a pistol of 12 and 3 more each round, a trooper called.
  marshal: {
    name: "The Provost",
    hp: 52,
    ...rounds((r) => [PROVOST.whistle, pistol(r), PROVOST.call]),
    traits: [{ id: "reloads", name: "Better Aim Each Time", says: "Its pistol hits 3 more each time it fires." }],
  },
  // sim `cathedral`: 72 health; three hits of 3 and 1 more each round, then Block 10 and a hit of 7. It opens as a
  // Wright does, with a hit of 7 that seizes a trick, once a fight, so the Wrights' hard fight asks their act.
  shrine_walker: {
    name: "The Walking Cathedral",
    hp: 72,
    ...rounds((r) => [organ(r), CATHEDRAL.glass], [move("Seize", "fist", hit(7), line("seize"))]),
    traits: [{ id: "swelling_organ", name: "Swelling Organ", says: "Each hit of its Organ Blast is 1 more each time it plays." }],
  },
  // sim `unbending`: 60 health; the wall (Block 14, a shove of 5), the hammer from 13 and 3 more each round, turning for 7.
  knight_captain: {
    name: "Unbending Captain",
    hp: 60,
    ...rounds((r) => [CAPTAIN.wall, hammer(r), CAPTAIN.turn]),
    traits: [{ id: "unbending", name: "Harder Each Time", says: "Its Great Hammer hits 3 more each time it swings." }],
  },
  // Two men stand before it, and more each turn: what they do to it is its place's (mechanics/line/spots-bosses.ts).
  pay_wagon: {
    name: "The Pay Wagon",
    hp: 280,
    first: [WAGON.doors, WAGON.first],
    cycle: [WAGON.shot],
    traits: [
      { id: "behind_men", name: "Behind the Queue", says: "You can't land on it while a man stands before it. A landing on the men goes on through them into it." },
      { id: "gun_crew", name: "Gun Crew", says: gunsSay(false), hardSays: gunsSay(true) },
    ],
  },
  // A tower: it makes no move of its own, and what it does to her is its place's (mechanics/line/spots-bosses.ts).
  town_clock: { name: "The Town Clock", hp: 684, cycle: [move("Strikes the Hour", null)] },
  // Which of his two hammers hits her, and for how much, is his place's (mechanics/line/spots-bosses.ts `HAMMERS`).
  giant: { name: "The Giant at the Gate", hp: 506, cycle: [move("Hammer", "club", hit(5))] },
  // Whoever the Pay Wagon owes: one hit, for his money (mechanics/line/spots-bosses.ts).
  unpaid: { name: "Unpaid Trooper", hp: TROOPER_HP, traits: [{ id: "back_pay", name: "Back Pay", says: backPay(false), hardSays: backPay(true) }], cycle: [move("Take His Pay", "club", hit(2, "loot"))] },
  // The undercity's: each has a habit that goes after how she skates, and its moves are only hits. They hit half as hard
  // again as the street's: whoever waits past Old No is the strongest thing in the act, and nobody has to come down here.
  many: {
    name: "Brother Many",
    hp: 38,
    traits: [{ id: "comes_apart", name: "Comes Apart", says: "When he falls, two Handfuls crawl out of the robe." }],
    cycle: [move("Laying On of Hands", "fist", hit(13)), move("A Long Sermon", "club", hits(4, 3)), move("Warm Embrace", "fist", hit(16))],
  },
  handful: { name: "Handful", hp: 11, habit: { does: "worms", n: 1 }, cycle: [move("Nibble", "knife", hit(5)), move("Tickle", "fist", hit(6))] },
  bedtime: { name: "Bedtime", hp: 32, habit: { does: "upLate", n: 3 }, cycle: [move("Tick", "club", hit(6)), move("Tock", "club", hit(6)), move("Lights Out", "knife", hit(12))] },
  inspector: { name: "The Inspector", hp: 35, habit: { does: "unimpressed", n: 12 }, cycle: [move("Clipboard", "club", hit(10)), move("Tick a Box", "fist", block(8), hit(6)), move("Fail", "club", hit(14))] },
  quiet: { name: "Quiet Please", hp: 34, habit: { does: "hush", n: 3 }, cycle: [move("Shh", "fist", hit(7)), move("Shh!", "fist", hit(10)), move("SHH", "fist", hit(14))] },
  lost: { name: "Lost Property", hp: 33, habit: { does: "keeps", n: 4 }, cycle: [move("Umbrella", "knife", hit(9)), move("Rummage", "fist", hits(4, 2)), move("Chew", "club", hit(11))] },
  old_no: {
    name: "Old No",
    hp: 92,
    // The small one first: nobody is met with a No before she has seen what his signs do.
    ...rounds((r) => [OLD_NO.post, move("No", "club", hit(11 + 3 * (r - 1))), OLD_NO.nono]),
    traits: [{ id: "firmer", name: "Louder Each Time", says: "His No hits 3 more each time he says it." }],
  },
  no_spin: sign("spin"),
  no_grind: sign("grind"),
  no_hands: sign("hands"),
  no_flip: sign("flip"),
};

// ---- a fight's spot (LN616, LN617, LN638; mechanic synthesis 2.9; story 6.9) ---------------------------------------------

/**
 * The kinds each fight's spot wears, by its page key: its shape's first (types.ts `SHAPE_KIND`, story 6.9: rail and
 * ledges grind, ramp flip, bowl and floor spin, stairs and gap Hands), and a second on most of them (LN616, the owner,
 * 2026-12-19: "more skate parks should be double"; 45 of the page's 57 fights and bosses wear two). The second is
 * chosen so each act's spots wear every kind several times over, since an act's own shapes lean one way (Act 1's are
 * stairs and rails, Hands and grind, so its seconds are mostly spin and flip). Where the T3 session attempt's
 * simulation gave the same fight a kind (attempts/session/rules.json `spots_by_fight`), the second is that kind. The
 * Last Park wears all four, its shape's first (LN616: "the final skate park has bonuses for every type").
 */
export const SPOT_KINDS: Readonly<Record<string, readonly Kind[]>> = {
  // Act 1: firsts Hands 8, grind 8, flip 3, spin 2; worn in all, Hands 10, grind 10, spin 8, flip 8.
  "a1-first-boots": ["hands", "spin"],
  "a1-new-boots": ["hands", "spin"],
  "a1-first-shrine": ["hands", "flip"],
  "a1-first-bell": ["hands", "spin"],
  "a1-sacks": ["grind", "spin"],
  // Mechanic synthesis 7.1's stair: "a spot of Hands and flip".
  "a1-pilgrims": ["hands", "flip"],
  "a1-knees": ["hands"],
  "a1-hung": ["grind", "hands"],
  "a1-rite": ["grind"],
  "a1-poster": ["flip", "spin"],
  "a1-bells": ["flip"],
  "a1-curfew": ["grind", "hands"],
  "a1-shares": ["flip", "grind"],
  "a1-example": ["grind", "spin"],
  "a1-walker": ["grind"],
  "a1-orders": ["hands", "flip"],
  "a1-again": ["grind"],
  "a1-marble": ["spin", "flip"],
  "a1-label": ["grind"],
  "a1-statue": ["spin", "grind"],
  "a1-bridge": ["hands", "flip"],
  // The undercity's storm drain is one long full pipe, so its spots favour spin and flip.
  "a1-under-robe": ["spin", "flip"],
  "a1-under-safety": ["flip", "spin"],
  "a1-under-hush": ["grind", "flip"],
  "a1-under-last": ["spin", "flip"],
  // The Pay Wagon runs on the Carver's power (story `gods.spin.bought`).
  "a1-boss": ["hands", "spin"],
  "a1-clock": ["spin", "grind"],
  // The beam that barred the gate lies before him: a rail to grind, and to flip off.
  "a1-giant": ["grind", "flip"],
  // Act 2: firsts spin 6, flip 4, grind 4, Hands 3; worn in all, flip 8, grind 8, Hands 8, spin 7.
  "a2-first-scouts": ["flip", "hands"],
  "a2-first-swarm": ["flip", "grind"],
  "a2-trench": ["flip"],
  "a2-seal": ["grind"],
  "a2-bigger": ["grind", "flip"],
  "a2-bowl": ["spin", "grind"],
  "a2-air": ["spin", "hands"],
  "a2-debt": ["flip", "hands"],
  "a2-gravy": ["grind", "hands"],
  "a2-fees": ["hands", "spin"],
  "a2-larder": ["grind"],
  "a2-hunt": ["spin", "hands"],
  "a2-pots": ["spin", "flip"],
  "a2-rubble": ["hands", "grind"],
  "a2-gap": ["hands", "flip"],
  "a2-road": ["spin", "grind"],
  // The Cook's cleaver is the Kick's (story `gods.flip.bought`).
  "a2-boss": ["spin", "flip"],
  "a2-ring": ["spin", "hands"],
  // A plank with one end in the air is a ramp.
  "a2-plank": ["flip", "grind"],
  // Act 3: firsts spin 6, grind 5, flip 4, Hands 3; worn in all, grind 9, flip 9, spin 9, Hands 7.
  "a3-first-brooms": ["grind", "flip"],
  "a3-first-play": ["flip", "hands"],
  "a3-ledges": ["grind", "flip"],
  "a3-seen": ["grind"],
  "a3-masks": ["spin", "hands"],
  "a3-ditch": ["flip", "spin"],
  "a3-review": ["spin", "flip"],
  "a3-hook": ["grind", "hands"],
  "a3-blind": ["grind", "spin"],
  "a3-next": ["spin", "hands"],
  "a3-bids": ["hands", "grind"],
  "a3-private": ["flip", "grind"],
  "a3-oath": ["spin", "grind"],
  "a3-early": ["spin", "flip"],
  "a3-rewrite": ["flip"],
  "a3-lost": ["hands", "flip"],
  "a3-famous": ["hands", "spin"],
  // The heave in the pool's floor is the Scab's (story `gods.grind.bought`).
  "a3-boss": ["spin", "grind"],
  // Act 4: the Last Park, every kind.
  "a4-park": KINDS,
};

/** The Field Kitchen and The Crater: plain fights whose own rules hold her there for some turns, so their men hit with every move as with their first (act2.ts). */
const HOLDS_HER: ReadonlySet<string> = new Set(["a2-pots", "a2-bowl"]);

/**
 * A fight's line data (types.ts `CaseLine`): its spot's shape and kinds, the spot's own trick where it has
 * a row in the table (mechanics/line/spots.ts), bare floor in a new player's first fight, the Ultimate bonus where it stands, the Last Park. A spot whose first kind is not its shape's, or that wears a kind twice, fails as the pack loads.
 */
export function spotOf(key: string, kinds: readonly Kind[] | undefined = SPOT_KINDS[key] ?? SPOT_KINDS[likeOf(key)]): CaseLine {
  const f = FIGHTS[key];
  if (f === undefined || kinds === undefined) throw new Error(`content: no fight or no spot kinds for ${key}`);
  if (kinds[0] !== SHAPE_KIND[f.spot] || new Set(kinds).size !== kinds.length) throw new Error(`content: ${key}'s spot is a ${f.spot}, whose first kind is ${SHAPE_KIND[f.spot]}; it wears ${kinds.join(", ")}`);
  const free = rowOf(key)?.priced;
  if (free !== undefined && free !== kinds[0]) throw new Error(`content: ${key} is a ${f.spot}, made for ${kinds[0]}, and its price tag lets ${free} go for nothing`);
  if (f.act === 4) return { spot: f.spot, kinds, ultimate: "always", park: true, trick: key };
  const even = f.tier === "normal" && !HOLDS_HER.has(key) ? null : evenOf(f.act);
  return { spot: f.spot, kinds, ...(rowOf(key) !== null ? { trick: key } : key === NEWCOMER ? { bare: true as const } : {}), ...(even === null ? {} : { even }) };
}

// ---- a fight's way in (LN548; story 7: "every way in is one spoken line or a zine note") ---------------------------------

/**
 * Who in a fight says a line of a role of the story's cast: the foes that play the role, the first in the room speaking,
 * else the first named here (a line can be said by one who stands off the board).
 */
const VOICES: Readonly<Record<string, readonly FoeKey[]>> = {
  chaser: ["sergeant", "trooper", "front_trooper", "deep_trooper"],
  ranker: ["trooper", "sergeant"],
  priest: ["wright", "shrine_walker"],
  nun: ["sister"],
  marshal: ["marshal"],
  deputy: ["provost"],
  plated: ["knight", "knight_captain"],
  sweeper: ["attendant", "crater_attendant", "deep_attendant"],
  scout: ["brute"],
  raider: ["privateer"],
  floater: ["bought"],
  restless: ["bought"],
  hunter: ["huntsman"],
  clown: ["mummer"],
  reviewer: ["critic"],
  hanger: ["framer"],
  robe: ["many"],
  warden: ["inspector"],
  hush: ["quiet"],
  "refuser": ["old_no"],
  turncoat: ["oathless"],
  seer: ["seer"],
  taker: ["bailiff_spin", "bailiff_grind", "bailiff_hands", "bailiff_flip"],
  "boss-1": ["pay_wagon"],
  "boss-2": ["cook"],
  "boss-3": ["lord"],
  villain: ["velvet"],
  holder: ["receiver"],
};

const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** The cast's name for a role where it names one person ("Colonel Grimshaw", "the floating man"); null for one of many ("a Wright"). */
function castOf(role: string): string | null {
  const who = story.cast.find((c) => c.id === role);
  if (who === undefined) throw new Error(`content: the story's cast has no ${role}`);
  return /^(a|an|one of) /i.test(who.name) ? null : cap(who.name);
}

/** A line of the story as core says it in a fight: Scuff's, a zine note's (narrated), or a foe's of the role's party. */
export function lineOf(l: StoryLine, room: readonly FoeKey[]): Line {
  if (l.by === "narrator") return { who: HERO, says: l.text, narrated: true };
  if (l.by === "player") return { who: HERO, says: l.text };
  const voices = VOICES[l.by];
  if (voices === undefined) throw new Error(`content: no foe speaks for the story's ${l.by}`);
  const speaker = voices.find((k) => room.includes(k)) ?? room.find((k) => voices.includes(looksLike(k) as FoeKey)) ?? voices[0]!;
  const cast = castOf(l.by);
  return { who: { by: "enemy", enemy: foe(speaker), ...(cast === null ? {} : { cast }) }, says: l.text };
}

// ---- a fight -------------------------------------------------------------------------------------------------------------

/** The story's scene a fight plays: its own key's, or the boss's it is another way of (the Last Park's is the last act's one boss scene). Never another boss's. */
export function sceneOf(key: string): Scene {
  const s = story.scenes.find((x) => x.key === likeOf(key)) ?? (FIGHTS[key]?.act === 4 ? story.scenes.find((x) => x.act === 4 && x.slot === "boss") : undefined);
  if (s === undefined) throw new Error(`content: the bible has no scene ${key}`);
  return s;
}

/** A fight's marks, in the page's words: its party, and its spot's shape (LN361). */
export function marksOf(key: string): readonly string[] {
  const f = FIGHTS[key]!;
  return [cap(parties[f.party].name), cap(f.spot)];
}

/** A Bailiff is one kind in every act, written with Act 1's health: one who is a room's own, there from the start or stepping in, has the act's. */
const roomsOwn = (k: FoeKey, act: number): Pick<EnemySlot, "hp"> => (FOES[k]?.kind === "bailiff" ? { hp: DEBT_TUNING.bailiff.room.hp[act - 1]! } : {});

/**
 * The case a fight makes: won by clearing the room (no step), named as the story names its scene, at its spot (the
 * line's `mech.line`, `spotOf`), with its marks; its way in, the scene's first line where it is words (LN548). `orders`:
 * what each of the room does before its own order, left to right (`Orders`); `hard`, in its place on Hard. `names`: what
 * each of them is called here, where it isn't what his kind is.
 */
export function caseDefOf(key: string, room: readonly FoeKey[], more: Partial<CaseDef> = {}, orders: Orders[string] = [], hard?: Orders[string], names: readonly string[] = []): CaseDef {
  const f = FIGHTS[key];
  if (f === undefined) throw new Error(`content: no fight ${key}`);
  const s = sceneOf(key);
  const id = fight(key);
  const opening = s.opening === undefined || s.opening.text === "" ? null : lineOf(f.way?.opens === undefined ? s.opening : { ...s.opening, text: f.way.opens }, room);
  const slot = (k: FoeKey, i: number): EnemySlot => ({ enemy: foe(k), cast: names[i] === undefined ? null : { cast: "fixed", name: names[i] }, ownStep: null, ...roomsOwn(k, f.act), ...(typeof orders[i] === "object" && orders[i].length > 0 ? { opensWith: orders[i] as NonEmpty<ActionId> } : {}), ...(hard === undefined ? {} : { hardOpensWith: (hard[i] ?? []) as readonly ActionId[] }), ...(f.newcomer === true || orders[i] === "late" ? { late: true as const } : {}) });
  return {
    id,
    name: s.title,
    mech: { [LINE]: spotOf(key) },
    act: f.act,
    tier: f.tier,
    street: false,
    place: { plate: `bg/case/${id}`, mirror: false, ways: [] },
    opening,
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
    ...(f.under === true ? { goldTimes: UNDER_PAYS } : {}),
    ...more,
  };
}

/** What the undercity pays: a street fight's coin this many times over. */
export const UNDER_PAYS = 2;

/** The act's first fights, by its page. */
export const firstsOf = (act: 1 | 2 | 3): NonEmpty<CaseId> => FIGHT_KEYS.filter((k) => FIGHTS[k]!.act === act && FIGHTS[k]!.first).map(fight) as unknown as NonEmpty<CaseId>;

// ---- an act ----------------------------------------------------------------------------------------------------------------

/** A lead's id: the fight it leads to, its page key with underscores ("lead_a2_first_scouts"; a content id holds no hyphen). */
export const leadOf = (key: string): ReturnType<typeof leadId> => leadId(`lead_${key.replace(/-/g, "_")}`);

export function leadTo(key: string, kind: LeadKind): LeadDef {
  return { id: leadOf(key), act: FIGHTS[key]!.act, kind, title: sceneOf(key).title, lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: fight(key) }, reads: [] };
}

/** Who steps in later in a fight: into a cleared room, or sooner at a foe's call (act2.ts `calls`), and the move each kind of them opens on where it is not its first. Never on a turn's number (L75). */
/** `onIn`: what they do as they come in, on Regular and on Hard; they sit that turn out all the same (core `WaveDef.onIn`; the screen says it from the turn before). */
export type Later = { readonly foes: NonEmpty<FoeKey>; /** On Hard alone, after the others (core `CaseDef.hardWaves`). */ readonly onHard?: true; readonly opensOn?: Readonly<Partial<Record<FoeKey, ActionId>>>; readonly onIn?: { readonly regular: readonly Op[]; readonly hard: readonly Op[] } };
/**
 * The moves each foe of a fight's room makes before its own order begins, left to right; "late", he watches the first turn. Two of a kind on one order
 * swing together, and their two hardest blows are one of twice the size, the turn after an easy one: a room that cost
 * nothing five times and the run the sixth (2026-12-23). So a room says who of them does what when.
 */
export type Orders = Readonly<Record<string, readonly (readonly ActionId[] | "late")[]>>;
/** Fights whose rooms bring somebody once, as they are cleared. */
const onceClear = (rooms: Readonly<Record<string, NonEmpty<FoeKey>>>): Readonly<Record<string, readonly Later[]>> => Object.fromEntries(Object.entries(rooms).map(([k, foes]) => [k, [{ foes }]]));

/**
 * An act's fights, foes, leads and act. The run travels the act on its map (content/map.ts), which reads none of its
 * leads, but core's act still names a board's parts: the act's first fights are its cold opens, its bosses those a run is
 * dealt one of, its hard fights its elites, `midpoint` one of its plain fights, the rest its pool, and its street lead the
 * first cold open; the fight a new player's first run opens on is `firstRun`, in no pool. Every fight of the act in content/keys.ts `FIGHTS` has a room, and no room is of another act.
 */
export function actPackOf(act: 1 | 2 | 3, name: string, foes: readonly EnemyDef[], rooms: Readonly<Record<string, NonEmpty<FoeKey>>>, midpoint: string, later: Readonly<Record<string, readonly Later[]>> = {}, orders: Orders = {}, hardOrders: Orders = {}, names: Readonly<Record<string, readonly string[]>> = {}): ActPack {
  const keys = FIGHT_KEYS.filter((k) => FIGHTS[k]!.act === act);
  const missing = keys.filter((k) => rooms[k] === undefined);
  const stray = Object.keys(rooms).filter((k) => !keys.includes(k));
  if (missing.length > 0 || stray.length > 0) throw new Error(`content/act${act}.ts: rooms missing for ${missing.join(", ") || "none"}; rooms of no fight of the act: ${stray.join(", ") || "none"}`);
  const opens = keys.filter((k) => FIGHTS[k]!.first);
  const [boss, ...others] = keys.filter((k) => FIGHTS[k]!.tier === "boss");
  const hard = keys.filter((k) => FIGHTS[k]!.tier === "elite");
  const newcomer = keys.find((k) => FIGHTS[k]!.newcomer === true);
  const pool = keys.filter((k) => !FIGHTS[k]!.first && FIGHTS[k]!.tier === "normal" && k !== midpoint && k !== newcomer);
  if (boss === undefined || opens.length === 0 || hard.length === 0 || !keys.includes(midpoint)) throw new Error(`content/act${act}.ts: an act needs a cold open, a boss, a hard fight and its midpoint`);
  const leads = [leadTo(opens[0]!, "street"), leadTo(midpoint, "midpoint"), ...hard.map((k) => leadTo(k, "elite")), ...pool.map((k) => leadTo(k, "pool"))];
  const actDef: ActDef = {
    act,
    name,
    coldOpens: opens.map((k) => fight(k)) as unknown as NonEmpty<CaseId>,
    ...(newcomer === undefined ? {} : { firstRun: fight(newcomer) }),
    boss: { variants: [], fallback: fight(boss) },
    ...(others.length === 0 ? {} : { others: { bosses: others.map((k) => ({ variants: [], fallback: fight(k) })) } }),
    midpoint: leadOf(midpoint),
    elites: hard.map(leadOf) as unknown as NonEmpty<ReturnType<typeof leadOf>>,
    pool: pool.map(leadOf),
    street: [leadOf(opens[0]!)],
  };
  // Every boss takes a card of her choice out of the deck as it closes, beside the one boss part of three and the
  // card core pays. The Last Park's wins the run and pays nothing.
  const pays = (k: string): CaseDef["onClose"] => (FIGHTS[k]!.tier === "boss" ? [{ op: "reward", grant: { grant: "deck", does: "remove", n: 1 } }] : []);
  // T5 r7: each act's foes at the act's level (content/level.ts).
  // The first move of a room's own order is a light one, whatever it is.
  const opensOn = new Set<string>([orders, hardOrders].flatMap((o) => Object.values(o)).flatMap((room) => room.flatMap((x) => (x === "late" ? [] : x.slice(0, 1)))));
  const lot = (w: Later): WaveDef => ({ enemies: w.foes.map((x) => ({ enemy: foe(x), cast: null, ownStep: null, ...roomsOwn(x, act), ...(w.opensOn?.[x] === undefined ? {} : { opensOn: w.opensOn[x] }) })) as unknown as NonEmpty<EnemySlot>, turn: null, ...(w.onIn === undefined ? {} : { onIn: w.onIn.regular, hardOnIn: w.onIn.hard }) });
  const lots = (k: string, onHard: boolean): readonly WaveDef[] => (later[k] ?? []).filter((w) => (w.onHard === true) === onHard).map(lot);
  const hardWaves = (k: string): Partial<CaseDef> => { const [first, ...rest] = lots(k, true); return first === undefined ? {} : { hardWaves: [first, ...rest] }; };
  return { foes: foes.map((f) => levelled(f, act, opensOn)), fights: keys.map((k) => caseDefOf(k, rooms[k]!, { onClose: pays(k), waves: lots(k, false), ...hardWaves(k) }, orders[k], hardOrders[k], names[k])), leads, act: actDef };
}

// ---- Act 1's fights --------------------------------------------------------------------------------------------------------

/** The foes of each of Act 1's fights: `sim7.py` `CASES` for the fight, or the nearest of its party and spot. */
export const ACT1_ROOMS: Readonly<Record<string, NonEmpty<FoeKey>>> = {
  "a1-first-boots": ["trooper", "trooper", "trooper"], // boots
  "a1-new-boots": ["trooper", "trooper"], // boots, one fewer, and a turn late
  "a1-first-shrine": ["wright", "wright"], // wrights_bottom
  "a1-first-bell": ["sister", "sister"], // morning_bell
  "a1-sacks": ["trooper", "sergeant", "trooper"], // pressed_men: he stands between the two he pressed
  "a1-pilgrims": ["sister", "sister"], // holy_stair
  "a1-knees": ["sister", "sister"], // holy_stair's party and spot
  "a1-hung": ["wright", "wright"], // shrine
  "a1-rite": ["wright", "wright"], // shrine's party
  "a1-poster": ["provost", "trooper"], // wanted
  "a1-bells": ["trooper", "sergeant", "trooper"], // bell_tower: a man under each bell, the second one's the Sergeant
  "a1-curfew": ["provost", "sister"], // his whistle ends her ride, and each trick she plays to land is a blow of hers
  "a1-shares": ["wright", "trooper", "trooper", "trooper"], // he holds a trick of hers behind two who hit harder together
  "a1-example": ["marshal"], // the_provost
  "a1-walker": ["shrine_walker"], // walking_cathedral
  "a1-orders": ["knight_captain"], // the_unbending
  "a1-again": ["trooper", "trooper", "sergeant"], // pressed_men's party
  "a1-marble": ["attendant", "attendant"], // nave
  "a1-label": ["attendant", "attendant"], // spoken_for
  "a1-statue": ["knight", "attendant"], // a wall that asks for one big line, and polish that shortens a long one
  "a1-bridge": ["knight"], // closed_bridge
  "a1-boss": ["unpaid", "unpaid", "pay_wagon"], // the first of the queue
  "a1-clock": ["town_clock"], // nobody else
  "a1-giant": ["giant"], // nobody has room beside him
  // The undercity: a clock that wants her down at once beside an inspector who takes only big landings, and a hush on her
  // third trick beside a trunk that eats what she does not play.
  "a1-under-robe": ["many"],
  "a1-under-safety": ["bedtime", "inspector"],
  "a1-under-hush": ["quiet", "lost"],
  "a1-under-last": ["old_no"],
};

/** What crawls out of a fight once its room is cleared: Brother Many's two Handfuls. */
const ACT1_WAVES: Readonly<Record<string, NonEmpty<FoeKey>>> = { "a1-under-robe": ["handful", "handful"] };

/** Act 1, as the story's act card names it. Its midpoint is the nave, the plain fight nearest the act's middle row. */
export function act1(): ActPack {
  const foes = (Object.entries(ACT1_FOES) as [FoeKey, Foe][]).map(([k, f]) => foeDefOf(k, f));
  return actPackOf(1, "Holy Ground", foes, ACT1_ROOMS, "a1-marble", onceClear(ACT1_WAVES));
}
