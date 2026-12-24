// Act 2, No Man's Land (T4 unit acts, round 4, 2026-12-20): its foes at the T3 simulation's numbers as T5 left them
// (content/keys.ts `FOES`, each with its `sim` key), refit to the line that is never lost (mechanic synthesis 2.12), its
// fights on the story's page (content/act1.ts builds each fight and the act), its boss, and its leads and act. The foe
// builders here, with a growing move, are Act 3's and the Last Park's too (content/act3.ts, content/park.ts).
//
// A foe's move is what its intent does, in its order, as core operations and the modules' words (mechanics/types.ts):
// a hit is core's `attack`, with the hit words (`loot`, `cue`, `oath`) as its flags; a word to the line is
// `{ op: "mech", id: "line", ev, n }` (`LineFoeEv`), and to the debt `{ op: "mech", id: "debt", ev, n }` (`DebtFoeEv`).
// `n` is the number types.ts words for the event (tricks lost, coin, the net's points) and 1 where it words none.
//
// Where the pack is not the simulation, and why:
// - The Levy hit 1 harder for each other trooper standing: core's amount `base + 1 per <trooper> on the board`, which
//   counts the trooper itself, so its base is the simulation's number less 1. Their coin is the hit word `loot`.
// - The Bought mark her next landing a fifth smaller (2.12, `mark`). Round 1 pushed a debt on her, which the rules no
//   longer hold: no foe opens a debt but the Oathless's Sign Here.
// - The Huntsman asks one thing: be ready when he strikes. His knife is the largest hit of the act and comes every third
//   turn, shown; taking a fifth of his health in that turn breaks his aim (`aim`), and Block stops it as any hit. His nets
//   between hit little and take 1 Grip off a riding line of 25 points or more (`net`), so a line held over for the knife's
//   turn costs a Grip. Before, he took a third of her health from every deck alike (2026-12-22).
// - The Cook's pot is 11. Round 1's was 8, and 22 with her grabbed (the line's `squeeze`), which types.ts no longer
//   holds. Grabbed, she lands on him alone; to ride on she tears loose, for Grip or a wipe-out (line/ride.ts `tearLoose`),
//   so a deck that lives by riding has an answer to him that costs it something.
// - The Cook's cleaver grows 4 a swing, each swing its own action showing its own number, and a trait says it on him
//   from the first turn; no other hit of his grows. `SWINGS` rounds are spelled out and the last repeats.
// - The Gorged Crawler eats the spot's bonus with a move its intent shows (`eat`, LN651), never after a count of turns.
// - Every hit says how it is done (`how`), and no other move does (core's content lint).
//
// Keys carry no word of the title (test/story.test.ts). Names are the story's where it names the foe (bible/story.ts
// `cast`), read from it so a rename there reaches the fight, and the game's own where it does not.

import type { ActionDef, ActionId, Amount, EnemyDef, HowDone, NonEmpty, Op, TraitDef } from "../../../packages/core/src/index.ts";
import { actionId } from "../../../packages/core/src/index.ts";
import { story } from "../bible/story.ts";
import type { DebtFoeEv, FoeLine, HitFlag, LineFoeEv } from "../mechanics/types.ts";
import { CLEAVER, DIP, POT } from "../mechanics/line/spots-bosses.ts";
import { habitTrait, getsUpTrait } from "../mechanics/line/habits.ts";
import { DEBT, LINE } from "../mechanics/types.ts";
import type { Later, Orders } from "./act1.ts";
import { LEVY, ROLE, actPackOf, actsOf } from "./act1.ts";
import type { ActPack, FoeKey } from "./keys.ts";
import { FOES, foe } from "./keys.ts";
import { LEVEL, REGULAR, STEPS_IN } from "./level.ts";
import { ROAD, asked } from "../mechanics/line/ask-on.ts";

// ---- a foe's moves ----------------------------------------------------------------------------------------------------

/** One thing a move does, in its order: a hit, a word to the line or the debt, Block, a mend, someone brought in. */
export type Does =
  | { readonly hit: number; readonly times?: number; readonly flags?: readonly HitFlag[]; readonly perOwn?: true }
  | { readonly line: LineFoeEv; readonly n: number }
  | { readonly debt: DebtFoeEv; readonly n: number }
  | { readonly block: number }
  | { readonly mend: number }
  | { readonly calls: true }
  | { readonly summon: FoeKey; readonly upTo: number; readonly inAll?: number; readonly before?: "all" | "one" };

/**
 * A move: its name, how its hits are done (only a move that hits), and what it does in order. `grows`: its hit is this
 * much more each time the move is made (a boss's); its trait says so.
 */
export type Move = { readonly name: string; readonly how?: HowDone; readonly does: readonly Does[]; readonly grows?: number };

/** A foe: its key, its name, its health, its line data, its moves in order (core's cycle), and its core role where its kind's is not. */
export type Foe = {
  readonly key: FoeKey;
  readonly name: string;
  readonly hp: number;
  readonly data: FoeLine;
  readonly cycle: NonEmpty<Move>;
  readonly traits?: readonly TraitDef[];
  readonly core?: string;
};

export const hit = (n: number, more: { readonly times?: number; readonly flags?: readonly HitFlag[]; readonly perOwn?: true } = {}): Does => ({ hit: n, ...more });
export const onLine = (ev: LineFoeEv, n = 1): Does => ({ line: ev, n });
export const onDebt = (ev: DebtFoeEv, n = 1): Does => ({ debt: ev, n });
export const block = (n: number): Does => ({ block: n });
export const mend = (n: number): Does => ({ mend: n });
/** Somebody called, up to so many standing: `inAll`, so many in one fight; `before`, to stand before whoever called, as many as it takes at once or one. */
export const summon = (k: FoeKey, upTo: number, more: { readonly inAll?: number; readonly before?: "all" | "one" } = {}): Does => ({ summon: k, upTo, ...more });
/** Crawlers called in one fight, all told: more than any fight of three or four turns meets, and an end to one that would go on for ever. */
const CRAWLERS = 8;
/** The next ones waiting come in now, before the room is clear. */
export const calls: Does = { calls: true };
export const move = (name: string, how: HowDone | null, does: readonly Does[], grows?: number): Move => ({
  name,
  ...(how === null ? {} : { how }),
  does,
  ...(grows === undefined ? {} : { grows }),
});

/** Rounds of a growing foe's pattern spelled out before its last round repeats: forty acts and more, past any fight. */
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
    if ("calls" in d) return { op: "call" };
    if ("mend" in d) return { op: "mend", amount: d.mend, target: { sel: "self" } };
    return { op: "summon", enemy: foe(d.summon), count: d.before === "all" ? d.upTo : 1, upTo: d.upTo, ...(d.inAll === undefined ? {} : { inAll: d.inAll }), ...(d.before === undefined ? {} : { before: true }) };
  });
}

/**
 * The enemy a foe makes. A move is one action however often its cycle makes it (the Huntsman's net). A foe with no
 * growing move cycles its moves. A foe with one (`grows`) makes each of its swings an action of its own with its own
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
  const traits = [...(f.data.habit === undefined ? [] : [habitTrait(f.data.habit)]), ...(f.data.getsUp === true ? [getsUpTrait] : []), ...(f.traits ?? [])];
  const order = round(growing === null ? 0 : SWINGS - 1) as unknown as NonEmpty<ActionId>;
  const actions = [...fixed, ...swings] as unknown as NonEmpty<ActionDef>;
  return {
    id: foe(f.key),
    name: f.name,
    acts: actsOf(spec),
    role: f.core ?? ROLE[spec.kind],
    hp: f.hp,
    pattern: { actions, opener, then: { kind: "cycle", order }, swaps: [] },
    triggers: [],
    mech: { [LINE]: f.data },
    ...(traits.length === 0 ? {} : { traits }),
  };
}

// ---- Act 2's foes ----------------------------------------------------------------------------------------------------

/** The Huntsman's net, twice in his cycle: a riding line of 25 points or more loses 1 Grip. A landing breaks his aim, and nothing breaks the net's: it is what a turn costs whoever fells him in three. */
const NET = move("Cast the Net", "reach", [onLine("net", 25), hit(9)]);

/** Act 2's nine, at the simulation's numbers but where the header says. */
export const FOES2: readonly Foe[] = [
  // sim `greedygut`: 36 health (T5 fixer); grab 6, a bite of 10 that mends 3, Block 6.
  {
    key: "brute", name: "Greedygut", hp: 36, data: { party: "brutes" },
    cycle: [move("Grab", "fist", [hit(6), onLine("grab")]), move("Take a Bite", "bite", [hit(10), mend(3)]), move("Bib Up", null, [block(6)])],
  },
  // sim `teeming`: 9 health; two hits of 2, then one more comes in, with a nip as they call: what eats a spot's bonus is
  // the one who sends them, since the fights they fill have a trick of their own there and no bonus (T5
  // r3, looker-rules finding 9, LN74).
  {
    key: "crawler", name: "Crawler", hp: 9, data: { party: "swarm" },
    cycle: [move("Chew", "bite", [hit(2, { times: 2 })]), move("More Come", "bite", [hit(2), summon("crawler", 4, { inAll: CRAWLERS })])],
  },
  // sim `owing`: a hit that marks her next landing a fifth smaller, then a harder one. LN550: the Bought, once
  // keyed `owing`.
  {
    key: "bought", name: "Bought Skater", hp: 28, data: { party: "debtors" },
    cycle: [move("Pass It On", "fist", [hit(5), onLine("mark")]), move("Lash Out", "fist", [hit(7)])],
  },
  // sim `licensed`: a hit, then a hit and a fee of 8 coin while her line rides. His licence is for anything of hers: the
  // first takes a card of her next hand.
  {
    key: "privateer", name: "Licensed Privateer", hp: 30, data: { party: "privateers" },
    cycle: [move("Impound", "gun", [hit(6), onLine("lift")]), move("Collect the Fee", "gun", [hit(5), onLine("fee", 8)])],
  },
  // sim `trooper2`: 18 health (T5 fixer); 5 taking coin, then 6, each 1 more for each other trooper standing.
  {
    key: "front_trooper", name: "Front Trooper", hp: 18, data: { party: "conscripts" }, traits: [LEVY("Front Trooper")],
    cycle: [move("Snatch the Bag", "knife", [hit(5, { flags: ["loot"], perOwn: true })]), move("Bayonet", "knife", [hit(6, { perOwn: true })])],
  },
  // sim `attendant2`: 32 health; polish 6 (one trick), rope 7, a hit of 10.
  {
    key: "crater_attendant", name: "Crater Attendant", hp: 32, data: { party: "keepers" },
    cycle: [move("Polish", "club", [hit(6), onLine("polish", 1)]), move("Rope It Off", "club", [hit(7), onLine("rope")]), move("Sweep", "club", [hit(10)])],
  },
  // sim `huntsman`: his net, a knife of 20 and 4 more each time (LN180) that misses when she takes a fifth of his
  // health in its turn, the net again.
  {
    key: "huntsman", name: castName("hunter"), hp: 125, data: { party: "hunter", getsUp: true },
    traits: [{ id: "bloodied_knife", name: "Bloodied Knife", says: "His Trophy Knife hits 4 more each time he uses it." }],
    cycle: [NET, move("Trophy Knife", "knife", [onLine("aim", 25), hit(20)], 4), NET],
  },
  // sim `teeming_big`: 30 health; three bites of 3 and 1 more each time (T5 r2), then one more comes in and the spot is
  // eaten, with a lash as it broods (T5 r3).
  {
    key: "swarm_mother", name: "Gorged Crawler", hp: 30, data: { party: "swarm" },
    traits: [{ id: "gorging", name: "Gorging", says: "Each bite of its Gnaw is 1 more each time it gnaws." }],
    cycle: [move("Gnaw", "bite", [hit(3, { times: 3 })], 1), move("Brood", "bite", [hit(4), summon("crawler", 4, { inAll: CRAWLERS }), onLine("eat")])],
  },
  // The Cook: the cleaver and more each swing; he takes hold of her; and he dips her in the pot, for as much as it is
  // hot (mechanics/line/spots-bosses.ts). What is spat back at a landing (`fat`) takes the rest.
  {
    key: "cook", name: castName("boss-2"), hp: 338, data: { party: "brutes", role: "boss", habit: { does: "fat", n: 40 } },
    traits: [{ id: "glowing_cleaver", name: "Glowing Cleaver", says: "His cleaver hits 3 more each time he swings it." }, { id: "dip", name: DIP, says: `He dips you in the pot that hangs there, for ${POT.dip[0]} for each 100 of its heat.` }, { id: "own_hands", name: "Nothing Left to Cook", says: "After the last pot he swings his cleaver twice every turn, harder each time." }],
    // What the last is worth is the pot's (`POT.dip`): written here is the first pot's, for whoever reads of him before a fight.
    cycle: [move(CLEAVER, "knife", [hit(4)], 3), move("Grab for the Pot", "fist", [hit(4), onLine("grab")]), ...(asked("nodip") ? [] : [move(DIP, "flame", [hit(3)])])], // THROWAWAY (choose:hardasks) ASK=nodip
  },
  // The Prizefighter: one blow a turn, and what she has taken off him is in it (mechanics/line/spots-bosses.ts `PUNCH`). He
  // never mends, or a landing would be taken back out of it.
  { key: "prizefighter", name: castName("fighter"), hp: 680, data: { party: "conscripts", role: "boss" }, cycle: [move("Punch", "fist", [hit(5)])] },
  // The Two Brothers: he stands there twice (`NAMES2`), and only the one with more health left hits her (`PLANK`). They
  // never mend either: a landing is what tips the plank.
  { key: "brother", name: castName("pair"), hp: 240, data: { party: "brutes", role: "boss" }, cycle: [move("Swing", "fist", [hit(7.5)])] },
];

/** A foe's moves by their names. */
const does = (key: FoeKey, ...names: readonly string[]): readonly ActionId[] => {
  const { actions } = foeDefOf(FOES2.find((f) => f.key === key)!).pattern;
  return names.map((name) => actions.find((a) => a.name === name)!.id);
};

/** Act 2's rooms, in board order: the simulation's case (`CASES`) of the same party and spot, or its nearest. */
export const ROOMS2: Readonly<Record<string, NonEmpty<FoeKey>>> = {
  // sim `scouts`, `the_teeming`.
  "a2-first-scouts": ["brute"],
  "a2-first-swarm": ["crawler", "crawler", "crawler"],
  // sim `long_trench`, `licensed`; *More Licences* is the Licensed at a rail, which the simulation has not: `licensed`.
  "a2-trench": ["brute", "front_trooper"],
  "a2-seal": ["privateer", "front_trooper"],
  // The two Troopers hit her while he reads (mechanics/line/spots2.ts).
  "a2-bigger": ["privateer", "front_trooper", "front_trooper"],
  // sim `crater`, `floating_man`; *The Bought* is the Bought at a ramp, which the simulation has not: `floating_man`.
  "a2-bowl": ["crater_attendant", "crater_attendant"],
  "a2-air": ["bought", "bought"],
  "a2-debt": ["bought", "bought"],
  // Fights of the page the simulation has not: one that holds her on him while the other shrinks what she lands; two
  // fees for one ride; a foe who ropes a spot the rest are eating.
  "a2-gravy": ["brute", "bought"],
  "a2-fees": ["privateer", "privateer"],
  "a2-rubble": ["crater_attendant", "crawler", "crawler"],
  // sim `larder`, `huntsman`, `field_kitchen`, `flyover`, `teeming_grown`, `cook`.
  "a2-larder": ["brute", "brute"],
  "a2-hunt": asked("hunt") ? ["front_trooper", "front_trooper", "huntsman"] : ["huntsman"],
  "a2-pots": ["brute", "crawler", "crawler"],
  "a2-gap": ["front_trooper", "front_trooper", "front_trooper"],
  "a2-road": asked("ends") ? ["crawler", "crawler", "swarm_mother"] : asked("road") ? ["swarm_mother", "crawler", "crawler", "crawler"] : ["crawler", "crawler", "crawler"],
  // The two who brought Nibs in, and himself behind the pot.
  "a2-boss": ["brute", "brute", "cook"],
  "a2-ring": ["prizefighter"],
  "a2-plank": ["brother", "brother"],
};

/** What each of a room is called where two of a kind are not one like the other, left to right; everywhere else they are numbered. */
const NAMES2: Readonly<Record<string, readonly string[]>> = { "a2-plank": ["The Left Brother", "The Right Brother"] };

/**
 * Who steps in once a room is cleared. Nothing of a landing carries on to them, so the biggest one ends no fight by itself:
 * a turn's work is a room, and the next turn's is whoever heard it. They do nothing the turn they come.
 */
const WAVES2: Readonly<Record<string, NonEmpty<FoeKey>>> = {
  "a2-first-scouts": ["brute"],
  "a2-trench": ["front_trooper", "front_trooper"],
  "a2-seal": ["privateer"],
  "a2-bigger": ["privateer"],
  "a2-bowl": ["crater_attendant"],
  "a2-air": ["bought"],
  "a2-debt": ["bought"],
  "a2-gravy": ["brute"],
  "a2-fees": ["front_trooper"],
  "a2-rubble": ["crawler", "crawler", "crawler"],
  "a2-larder": ["brute"],
  "a2-pots": ["brute"],
  "a2-gap": ["front_trooper", "front_trooper"],
};

/**
 * Who swings as he steps in: his first hit at the act's level, and on Hard `STEPS_IN` of it. A turn that clears a room is otherwise a turn nobody
 * moves in, so a deck that fells them as they come pays nothing, and one that is a few points short pays all of it. The
 * Block she lands with meets it, and the sign of who is next in says it from the fight's first turn (as in Act 3, act3.ts).
 * Not where the place says otherwise: a Privateer in More Licences reads his licence out first. Nor in The Field Kitchen
 * and The Crater, whose own rules hold her there for some turns already: a person's habits lost 42 and 36 health in them.
 */
const SWINGS_IN: ReadonlySet<string> = new Set(["a2-gap", "a2-gravy", "a2-larder", "a2-trench", "a2-air", "a2-seal", "a2-debt", "a2-fees", "a2-rubble"]);
const swingsIn = (foes: NonEmpty<FoeKey>, level: number): readonly Op[] =>
  [...new Set(foes)].flatMap((k): Op[] => {
    const first = FOES2.find((f) => f.key === k)?.cycle.flatMap((m) => m.does.flatMap((d) => ("hit" in d ? [d.hit] : [])))[0];
    return first === undefined ? [] : [{ op: "attack", amount: { base: 0, per: Math.round(first * level), of: { count: "enemiesNamed", enemy: foe(k) } }, times: 1 }];
  });
/** What those on the road bite for as they come up, over the act's own: they are the grown ones. */
const GROWN = LEVEL[2].plain.hit * 1.5;
/**
 * Who comes later on the road, a hard fight: more of them come up for the first, and then what they all came out of. Each
 * lot bites as it comes, so the road asks for Block on the turns that clear it, which for a deck that has got this far is
 * every turn.
 */
const LATER2: Readonly<Record<string, readonly Later[]>> = {
  // As many as there are open holes, and twice: whoever runs past them all meets them again (mechanics/line/spots2.ts).
  "a2-first-swarm": [{ foes: ["crawler", "crawler", "crawler"] }, { foes: ["crawler", "crawler", "crawler"] }],
  "a2-road": ([["crawler", "crawler", "crawler", "crawler"], ["swarm_mother", "crawler"]] as const).map((foes) => ({ foes, onIn: { regular: swingsIn(foes, GROWN * REGULAR.hit), hard: swingsIn(foes, GROWN) } })),
};
const comeIn = (rooms: Readonly<Record<string, NonEmpty<FoeKey>>>): Readonly<Record<string, readonly Later[]>> =>
  Object.fromEntries(Object.entries(rooms).map(([k, foes]) => [k, [{ foes, ...(SWINGS_IN.has(k) ? { onIn: { regular: swingsIn(foes, LEVEL[2].plain.hit * REGULAR.hit * STEPS_IN[2].regular), hard: swingsIn(foes, LEVEL[2].plain.hit * STEPS_IN[2].hard) } } : {}) }]]));

/** He has hold of her, ties his bib on, and then he bites: the bite is told a turn before on his own chest. */
const BIB_FIRST = does("brute", "Grab", "Bib Up", "Take a Bite");

/** What each of a room does first, where it isn't his own order from its start. */
const ORDERS2: Orders = {
  ...(asked("road") ? { "a2-road": ["late"] as const } : {}),
  // He has hold of her as it opens (mechanics/line/spots2.ts): his bib first, so that being held is all of the first turn.
  "a2-first-scouts": [does("brute", "Bib Up", "Take a Bite", "Grab")],
  // They bite in turns: one ties his bib on while the other has his mouth full, and from there he is a move behind him.
  "a2-larder": [[], does("brute", "Grab", "Bib Up", "Take a Bite", "Bib Up")],
  // He is at his dinner when she comes in, and for as long as the pots stand (mechanics/line/spots2.ts).
  "a2-pots": [does("brute", "Bib Up")],
  // His bite isn't the turn the other one hits hardest on.
  "a2-gravy": [BIB_FIRST],
  "a2-trench": [BIB_FIRST],
  // Turn and turn about, from the second turn: one lashes out while the other passes it on.
  "a2-air": [[], does("bought", "Pass It On", "Pass It On", "Lash Out")],
};
/**
 * The same on Hard, where every move after a man's first is a hard one (level.ts `later`). Of whole runs' fights 16 in 37 were
 * over in two or three turns (2026-12-24), so the hardest move of a room is made on her second turn, by as many of them as
 * come to 50 together with nobody felled: more than that a middling deck of this act can't answer, though it sees it come.
 */
const HARD_ORDERS2: Orders = {
  // He bites while the other still has his light one to make (40 and 9, 40 and 8).
  "a2-gravy": [[], does("bought", "Pass It On", "Pass It On", "Lash Out", "Pass It On")],
  "a2-trench": [[], does("front_trooper", "Snatch the Bag", "Snatch the Bag", "Bayonet", "Snatch the Bag")],
  // Two would be 56, three 69.
  "a2-debt": [[], does("bought", "Pass It On")],
  "a2-gap": [[], does("front_trooper", "Snatch the Bag"), does("front_trooper", "Snatch the Bag", "Snatch the Bag")],
  // Both at once, 44, and then not again while his Fee counts twice (mechanics/line/spots2.ts).
  "a2-bigger": [[], does("front_trooper", "Snatch the Bag", "Bayonet", "Snatch the Bag", "Snatch the Bag"), does("front_trooper", "Snatch the Bag", "Bayonet", "Snatch the Bag", "Snatch the Bag")],
};

/** Act 2, as the story's act card names it. Its midpoint is the field kitchen, the plain fight nearest the act's middle row. */
export function act2(): ActPack {
  const asks: Record<string, readonly Later[]> = {
    ...(asked("crater") ? { "a2-bowl": [{ foes: ["crater_attendant"] }, { foes: ["crater_attendant"] }, { foes: ["crater_attendant"] }] } : {}),
    ...(asked("ends") ? { "a2-road": [{ foes: ["crawler", "crawler", "crawler"] as const }, { foes: ["swarm_mother"] as const }] } : {}),
    ...(asked("road") ? { "a2-road": Array.from({ length: ROAD.pit }, () => ({ foes: ["crawler"] as const })) } : {}),
  };
  return actPackOf(2, "No Man's Land", FOES2.map(foeDefOf), ROOMS2, "a2-pots", { ...comeIn(WAVES2), ...LATER2, ...asks }, ORDERS2, HARD_ORDERS2, NAMES2);
}
