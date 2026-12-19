// Act 2, No Man's Land (unit acts, T4 round 1): its foes at the T3 simulation's numbers (`sim7.py` `F`, in the T3 r2
// revise seat's scratch; content/keys.ts `FOES`, each with its `sim` key), its fights on the story's page (content/keys.ts
// `FIGHTS` of act 2: each case keyed by its page key, its foes the simulation's nearest case of the same party and spot,
// its `mech.line.spot` and its `marks`, LN361), its boss, and its leads and act as a map run names them (as beast's and
// delve's packs do). The builders here are Act 3's too (content/act3.ts).
//
// A foe's move is what the simulation's intent does, in its order, as core operations and the modules' words
// (mechanics/types.ts): a hit is core's `attack`, with the hit words `loot` and `cue` as its flags; a word to the line is
// `{ op: "mech", id: "line", ev, n }` (`LineFoeEv`), and to the debt `{ op: "mech", id: "debt", ev, n }` (`DebtFoeEv`).
// `n` is the number types.ts words for the event (tricks lost, coin, the net's mark) and 1 where it words none.
//
// Where the pack is not the simulation, and why:
// - The Levy hit 1 harder for each other trooper standing: core's amount `base + 1 per <trooper> on the board`, which
//   counts the trooper itself, so its base is the simulation's number less 1. Their coin is the hit word `loot` (what
//   passes her Block, types.ts), where the simulation took a fixed amount when anything passed.
// - The Huntsman's net is the line's `mark`: a riding line of 25 or more is lost at his act (types.ts `LineState.net`),
//   then his small hit (6). The simulation hit for 20 in its place.
// - The Cook's cleaver grows 4 a swing as the simulation's does, and no other hit of his grows (promise 30): each swing
//   is its own action showing its own number, and a trait says it on him from the first turn (as Act 1's Pay Wagon's
//   cannon). The pattern spells out `SWINGS` rounds and then repeats the last, past any fight's length.
// - The Cook's pot is 8, and 14 more while he has her grabbed (the line's `squeeze`; 4.1's 22): Grabbed she lands only
//   on him, so she is still Grabbed at the pot only after a turn she ended without landing on him.
// - The Teeming bring one more in up to four of them (core `summon` `upTo`), where the simulation stopped at five foes.
// - Every hit says how it is done (`how`), and no other move does (core's content lint).
//
// Keys carry no word of the title (test/story.test.ts). Names are the story's where it names the foe (bible/story.ts
// `cast`, `parties`), read from it so a rename there reaches the fight, and the game's own where it does not.

import type { ActDef, ActionDef, ActionId, Amount, CaseDef, CaseId, EnemyDef, EnemySlot, HowDone, LeadDef, LeadKind, NonEmpty, Op, TraitDef } from "../../../packages/core/src/index.ts";
import { actionId, leadId } from "../../../packages/core/src/index.ts";
import type { Scene } from "../../../packages/lint/src/story/types.ts";
import { parties, story } from "../bible/story.ts";
import type { CaseLine, DebtFoeEv, FoeLine, HitFlag, LineFoeEv } from "../mechanics/types.ts";
import { DEBT, LINE } from "../mechanics/types.ts";
import { LEVY } from "./act1.ts";
import type { ActPack, FoeKey } from "./keys.ts";
import { FIGHTS, FIGHT_KEYS, FOES, fight, foe } from "./keys.ts";

// ---- a foe's moves ----------------------------------------------------------------------------------------------------

/** One thing a move does, in its order: a hit, a word to the line or the debt, Block, a mend, someone brought in. */
export type Does =
  | { readonly hit: number; readonly times?: number; readonly flags?: readonly HitFlag[]; readonly perOwn?: true }
  | { readonly line: LineFoeEv; readonly n: number }
  | { readonly debt: DebtFoeEv; readonly n: number }
  | { readonly block: number }
  | { readonly mend: number }
  | { readonly summon: FoeKey; readonly upTo: number };

/**
 * A move: its name, how its hits are done (only a move that hits), and what it does in order. `grows`: its hit is this
 * much more each time the move is made (a boss's, promise 30); its name says so.
 */
export type Move = { readonly name: string; readonly how?: HowDone; readonly does: readonly Does[]; readonly grows?: number };

/** A foe: its key, its name, its health, its line data and its moves in order (core's cycle). */
export type Foe = {
  readonly key: FoeKey;
  readonly name: string;
  readonly hp: number;
  readonly data: FoeLine;
  readonly cycle: NonEmpty<Move>;
  readonly traits?: readonly TraitDef[];
};

export const hit = (n: number, more: { readonly times?: number; readonly flags?: readonly HitFlag[]; readonly perOwn?: true } = {}): Does => ({ hit: n, ...more });
export const onLine = (ev: LineFoeEv, n = 1): Does => ({ line: ev, n });
export const onDebt = (ev: DebtFoeEv, n = 1): Does => ({ debt: ev, n });
export const block = (n: number): Does => ({ block: n });
export const mend = (n: number): Does => ({ mend: n });
export const summon = (k: FoeKey, upTo: number): Does => ({ summon: k, upTo });
export const move = (name: string, how: HowDone | null, does: readonly Does[], grows?: number): Move => ({
  name,
  ...(how === null ? {} : { how }),
  does,
  ...(grows === undefined ? {} : { grows }),
});

/** Rounds of a growing boss's pattern spelled out before its last round repeats: forty acts and more, past any fight. */
export const SWINGS = 10;

/** A cast member's name in the story (bible/story.ts `cast`), so a rename there reaches the fight; a foe's name opens with a capital ("The Huntsman"). */
export function castName(role: string): string {
  const who = story.cast.find((c) => c.id === role);
  if (who === undefined) throw new Error(`content/act2.ts: the story's cast has no ${role}`);
  return who.name.charAt(0).toUpperCase() + who.name.slice(1);
}

/** A move's operations in its order, its growing hit at the swing'th time it is made. */
export function effectOf(key: FoeKey, m: Move, swing = 0): Op[] {
  return m.does.map((d): Op => {
    if ("hit" in d) {
      const n = d.hit + (m.grows ?? 0) * swing;
      // The Levy's "1 harder for each other trooper standing": core counts this trooper too, so the base is one less.
      const amount: Amount = d.perOwn === true ? { base: n - 1, per: 1, of: { count: "enemiesNamed", enemy: foe(key) } } : n;
      return { op: "attack", amount, times: d.times ?? 1, ...(d.flags === undefined ? {} : { flags: d.flags }) };
    }
    if ("line" in d) return { op: "mech", id: LINE, ev: d.line, n: d.n };
    if ("debt" in d) return { op: "mech", id: DEBT, ev: d.debt, n: d.n };
    if ("block" in d) return { op: "gainBlock", amount: d.block, target: { sel: "self" } };
    if ("mend" in d) return { op: "mend", amount: d.mend, target: { sel: "self" } };
    return { op: "summon", enemy: foe(d.summon), count: 1, upTo: d.upTo };
  });
}

const ROLE: Readonly<Record<(typeof FOES)[FoeKey]["kind"], string>> = { plain: "regular", hard: "elite", boss: "boss", bailiff: "regular" };

/**
 * The enemy a foe makes. A move is one action however often its cycle makes it (the Huntsman's net). A foe with no
 * growing move cycles its moves. A boss with one (`grows`) makes each of its swings an action of its own with its own
 * number, spells out `SWINGS` rounds as core's opener and repeats the last round.
 */
export function foeDefOf(f: Foe): EnemyDef {
  const spec = FOES[f.key];
  const action = (m: Move, id: string, swing: number): ActionDef => ({ id: actionId(id), name: m.name, effect: effectOf(f.key, m, swing), ...(m.how === undefined ? {} : { how: m.how }) });
  const growing = f.cycle.find((m) => m.grows !== undefined) ?? null;
  const distinct = [...new Set(f.cycle.filter((m) => m !== growing))];
  const fixed = distinct.map((m, i) => action(m, `${f.key}_${i}`, 0));
  const swings = growing === null ? [] : Array.from({ length: SWINGS }, (_, s) => action(growing, `${f.key}_swing_${s + 1}`, s));
  const round = (s: number): ActionId[] => f.cycle.map((m) => (m === growing ? swings[s]! : fixed[distinct.indexOf(m)]!).id);
  const opener = growing === null ? [] : Array.from({ length: SWINGS - 1 }, (_, s) => round(s)).flat();
  const order = round(growing === null ? 0 : SWINGS - 1) as unknown as NonEmpty<ActionId>;
  const actions = [...fixed, ...swings] as unknown as NonEmpty<ActionDef>;
  return {
    id: foe(f.key),
    name: f.name,
    acts: [spec.act],
    role: ROLE[spec.kind],
    hp: f.hp,
    pattern: { actions, opener, then: { kind: "cycle", order }, swaps: [] },
    triggers: [],
    mech: { [LINE]: f.data },
    ...(f.traits === undefined ? {} : { traits: f.traits }),
  };
}

// ---- Act 2's foes ----------------------------------------------------------------------------------------------------

/** The Huntsman's net, twice in his cycle. */
const NET = move("Cast the Net", "reach", [onLine("mark", 25), hit(6)]);

/** Act 2's nine, at the simulation's numbers but where the header says. */
export const FOES2: readonly Foe[] = [
  // sim `greedygut`: 46 health; grab 6, a bite of 10 that mends 6, Block 8. T5 fixer (finding 1): 36 health, the bite
  // mends 3 and Block 6; two of them in the Larder took the starter 31 health over 14 turns.
  {
    key: "brute", name: "Greedygut", hp: 36, data: { party: "brutes" },
    cycle: [move("Grab", "fist", [hit(6), onLine("grab")]), move("Take a Bite", "bite", [hit(10), mend(3)]), move("Bib Up", null, [block(6)])],
  },
  // sim `teeming`: 9 health; two hits of 2, then one more comes in and the spot is eaten.
  {
    key: "crawler", name: "Crawler", hp: 9, data: { party: "swarm" },
    // T5 r3 (looker-rules finding 9, LN74, LN180): with four Crawlers standing and the spot eaten, More Come did
    // nothing, and every second turn the whole board took nothing; they nip as they call.
    cycle: [move("Chew", "bite", [hit(2, { times: 2 })]), move("More Come", "bite", [hit(2), summon("crawler", 4), onLine("eat")])],
  },
  // sim `owing`: 32 health; a hit of 6 that pushes a debt on her unless she landed on him, a hit of 9.
  {
    key: "owing", name: "Bought Skater", hp: 32, data: { party: "debtors" },
    cycle: [move("Pass It On", "fist", [hit(6), onDebt("push")]), move("Lash Out", "fist", [hit(9)])],
  },
  // sim `licensed`: 34 health; a hit of 9 and a fee of 8 coin while her line rides, a hit of 7.
  {
    key: "privateer", name: "Licensed Privateer", hp: 34, data: { party: "privateers" },
    cycle: [move("Collect the Fee", "gun", [hit(9), onLine("fee", 8)]), move("Shot", "gun", [hit(7)])],
  },
  // sim `trooper2`: 22 health; 6 taking coin, then 8, each 1 more for each other trooper standing. T5 fixer (finding
  // 1): 18 health, 5 and 6; three of them at the Flyover took the starter 21 health and a run in three.
  {
    key: "front_trooper", name: "Front Trooper", hp: 18, data: { party: "conscripts" }, traits: [LEVY("Front Trooper")],
    cycle: [move("Snatch the Bag", "knife", [hit(5, { flags: ["loot"], perOwn: true })]), move("Bayonet", "knife", [hit(6, { perOwn: true })])],
  },
  // sim `attendant2`: 32 health; polish 6 (one trick), rope 7, a hit of 10.
  {
    key: "crater_attendant", name: "Crater Attendant", hp: 32, data: { party: "keepers" },
    cycle: [move("Polish", "club", [hit(6), onLine("polish", 1)]), move("Rope It Off", "club", [hit(7), onLine("rope")]), move("Sweep", "club", [hit(10)])],
  },
  // sim `huntsman`: 120 health; his net on a riding line of 25 or more, a knife of 14, the net again.
  // T5 r2 (looker-rules finding 5, band fights.safe-wait, LN180): the knife is 4 more each time, so a hard fight's
  // threat grows the longer it runs.
  {
    key: "huntsman", name: castName("hunter"), hp: 120, data: { party: "hunter" },
    traits: [{ id: "bloodied_knife", name: "Bloodied Knife", says: "His Trophy Knife hits 4 more each time he uses it." }],
    cycle: [NET, move("Trophy Knife", "knife", [hit(14)], 4), NET],
  },
  // sim `teeming_big`: 30 health; three hits of 3, then one more comes in and the spot is eaten. T5 r2 (as the
  // Huntsman's): each bite of its Gnaw is 1 more each time.
  {
    key: "swarm_mother", name: "Gorged Crawler", hp: 30, data: { party: "swarm" },
    traits: [{ id: "gorging", name: "Gorging", says: "Each bite of its Gnaw is 1 more each time it gnaws." }],
    // T5 r3 (looker-rules finding 9): the Brood at four Crawlers brought no one; it lashes out as it broods.
    cycle: [move("Gnaw", "bite", [hit(3, { times: 3 })], 1), move("Brood", "bite", [hit(4), summon("crawler", 4), onLine("eat")])],
  },
  // sim `cook` (round 2's boss acts): 200 health; a grab of 8, the pot (8, 22 grabbed), the cleaver of 10 and 4 more each
  // swing, a bite of 10 that mends 12. Every act takes health (4.1, the T3 referee's T7). T5 fixer (finding 1): 120
  // health, the cleaver from 8, the bite mends 6; at 200 he ended 69% of the starter's runs that reached him, and a 720
  // deck fells him in two or three turns at either size.
  {
    key: "cook", name: castName("boss-2"), hp: 120, data: { party: "brutes", role: "boss" },
    traits: [{ id: "glowing_cleaver", name: "Glowing Cleaver", says: "His cleaver hits 4 more each time he swings it." }],
    cycle: [
      move("Grab for the Pot", "fist", [hit(8), onLine("grab")]),
      move("Into the Pot", "flame", [hit(8), onLine("squeeze", 14)]),
      move("Cleaver", "knife", [hit(8)], 4),
      move("Taste", "bite", [hit(10), mend(6)]),
    ],
  },
];

// ---- a fight -----------------------------------------------------------------------------------------------------------

/** The story's scene a fight plays (bible/story.ts); a key the bible lacks fails as the pack loads. */
export function sceneOf(key: string): Scene {
  const s = story.scenes.find((x) => x.key === key);
  if (s === undefined) throw new Error(`content/act2.ts: the bible has no scene ${key}`);
  return s;
}

const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** A fight's marks (LN361; ask T2-party-mark): whose fight it is and the shape of its spot, in the page's words, as Act 1's ("The Levy", "Stairs"). */
export const marksOf = (key: string): readonly string[] => [cap(parties[FIGHTS[key]!.party].name), cap(FIGHTS[key]!.spot)];

/**
 * The case a fight makes: won by clearing the room (no step), at its spot (`mech.line.spot`), with its marks. Its name
 * is its scene's title; her own way out is its closing line (`told`). The story's other voices are A1's to place.
 */
export function caseOf(key: string, room: NonEmpty<FoeKey>, onClose: CaseDef["onClose"] = []): CaseDef {
  const f = FIGHTS[key];
  if (f === undefined) throw new Error(`content/act2.ts: no fight ${key}`);
  const s = sceneOf(key);
  const id = fight(key);
  const told = s.close?.by === "player" && s.close.text !== "" ? s.close.text : null;
  const slot = (k: FoeKey): EnemySlot => ({ enemy: foe(k), cast: null, ownStep: null });
  const data: CaseLine = { spot: f.spot };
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
    onClose,
    followUps: [],
    ...(told === null ? {} : { told }),
    marks: marksOf(key),
  };
}

/** Act 2's rooms, in board order: the simulation's case (`CASES`) of the same party and spot, or its nearest. */
export const ROOMS2: Readonly<Record<string, NonEmpty<FoeKey>>> = {
  // sim `scouts`, `the_teeming`.
  "a2-first-scouts": ["brute"],
  "a2-first-swarm": ["crawler", "crawler", "crawler"],
  // sim `long_trench`, `licensed`; *More Licences* is the Licensed at a rail, which the simulation has not: `licensed`.
  "a2-trench": ["brute", "front_trooper"],
  "a2-seal": ["privateer", "front_trooper"],
  "a2-bigger": ["privateer", "front_trooper"],
  // sim `crater`, `floating_man`; *The Bought* is the Bought at a ramp, which the simulation has not: `floating_man`.
  "a2-bowl": ["crater_attendant", "crater_attendant"],
  "a2-air": ["owing", "owing"],
  "a2-debt": ["owing", "owing"],
  // sim `larder`, `huntsman`, `field_kitchen`, `flyover`, `teeming_grown`, `cook`.
  "a2-larder": ["brute", "brute"],
  "a2-hunt": ["huntsman"],
  "a2-pots": ["brute", "crawler", "crawler"],
  "a2-gap": ["front_trooper", "front_trooper", "front_trooper"],
  "a2-road": ["swarm_mother", "crawler", "crawler", "crawler"],
  "a2-boss": ["cook"],
};

// ---- the act -------------------------------------------------------------------------------------------------------------

/** A lead's id: the fight it leads to, its page key with underscores ("lead_a2_first_scouts"; a content id holds no hyphen). */
export const leadOf = (key: string): ReturnType<typeof leadId> => leadId(`lead_${key.replace(/-/g, "_")}`);

function leadTo(key: string, kind: LeadKind): LeadDef {
  return { id: leadOf(key), act: FIGHTS[key]!.act, kind, title: sceneOf(key).title, lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: fight(key) }, reads: [] };
}

/**
 * An act's fights, foes, leads and act. The run travels the act on its map (content/map.ts), which reads none of its
 * leads, but core's act still names a board's parts: the act's first fights are its cold opens, its boss is the act's
 * boss, its hard fights its elites, `midpoint` one of its plain fights, the rest its pool, and its street lead the
 * first cold open. Every fight of the act in content/keys.ts `FIGHTS` has a room, and no room is of another act.
 */
export function actPackOf(act: 2 | 3, name: string, foes: readonly Foe[], rooms: Readonly<Record<string, NonEmpty<FoeKey>>>, midpoint: string): ActPack {
  const keys = FIGHT_KEYS.filter((k) => FIGHTS[k]!.act === act);
  const missing = keys.filter((k) => rooms[k] === undefined);
  const stray = Object.keys(rooms).filter((k) => !keys.includes(k));
  if (missing.length > 0 || stray.length > 0) throw new Error(`content/act${act}.ts: rooms missing for ${missing.join(", ") || "none"}; rooms of no fight of the act: ${stray.join(", ") || "none"}`);
  const opens = keys.filter((k) => FIGHTS[k]!.first);
  const boss = keys.find((k) => FIGHTS[k]!.tier === "boss");
  const hard = keys.filter((k) => FIGHTS[k]!.tier === "elite");
  const pool = keys.filter((k) => !FIGHTS[k]!.first && FIGHTS[k]!.tier === "normal" && k !== midpoint);
  if (boss === undefined || opens.length === 0 || hard.length === 0 || !keys.includes(midpoint)) throw new Error(`content/act${act}.ts: an act needs a cold open, a boss, a hard fight and its midpoint`);
  const leads = [leadTo(opens[0]!, "street"), leadTo(midpoint, "midpoint"), ...hard.map((k) => leadTo(k, "elite")), ...pool.map((k) => leadTo(k, "pool"))];
  const actDef: ActDef = {
    act,
    name,
    coldOpens: opens.map((k) => fight(k)) as unknown as NonEmpty<CaseId>,
    boss: { variants: [], fallback: fight(boss) },
    midpoint: leadOf(midpoint),
    elites: hard.map(leadOf) as unknown as NonEmpty<ReturnType<typeof leadOf>>,
    pool: pool.map(leadOf),
    street: [leadOf(opens[0]!)],
  };
  // A boss before the last pays a part as it closes, as Act 1's Pay Wagon does (mechanic synthesis 6: a part stands
  // behind a hard fight or a boss; core pays a boss's part from the boss parts alone, and the pack has none).
  const pays = (k: string): CaseDef["onClose"] => (act < 3 && k === boss ? [{ op: "reward", grant: { grant: "relic", tier: "normal" } }] : []);
  return { foes: foes.map(foeDefOf), fights: keys.map((k) => caseOf(k, rooms[k]!, pays(k))), leads, act: actDef };
}

/** Act 2, as the story's act card names it. Its midpoint is the field kitchen, the plain fight nearest the act's middle row. */
export function act2(): ActPack {
  return actPackOf(2, "No Man's Land", FOES2, ROOMS2, "a2-pots");
}
