// The parties' fights (T4 unit acts, round 4, 2026-12-20; mechanic synthesis 2.9, 2.12, 2.13; story 7). The data part
// reads the three acts' packs and the gods' Bailiffs (content/act1.ts to act3.ts, content/gods.ts) without the game:
// each of the sixteen parties' fights holds a foe doing what 2.12 says the party does to her turn, every foe's words are
// the modules' (types.ts), every fight's spot wears its kinds (LN616), and every fight opens on its line (LN548). The
// engine part plays each party's act once in a fight of its own on the page, through the pack's game.
//
// Round 1's acts test is replaced: its bail, Hold, the Huntsman's lost line, the Bought's pushed debt and the Bailiff's
// Dues are gone from the rules. Carried: the party census (`missingAsks`) and its break, the bosses' acts that take
// health, a boss's growing act shown round by round, and each party's act planted in its own fight.
//
// The deliberate breaks: a party whose act is missing from its fight (`missingAsks`); a foe's word the modules do not
// hold (`strayWords`); a fight that opens on nothing (`silentOpens`); a spot whose first kind is not its shape's
// (`spotOf`).

import { beforeAll, describe, expect, it } from "vitest";
import type { CaseDef, EnemyDef, Game, GameState, Op } from "../../../packages/core/src/index.ts";
import { intentHidden, legalAction, observe } from "../../../packages/core/src/index.ts";
import type { PartyId } from "../bible/story.ts";
import { parties, story } from "../bible/story.ts";
import { SPOT_KINDS, act1, sceneOf, spotOf } from "../content/act1.ts";
import { act2 } from "../content/act2.ts";
import { act3 } from "../content/act3.ts";
import { BAILIFF_OF, DOUBLES, bailiffDefs } from "../content/gods.ts";
import type { ActPack, FoeKey } from "../content/keys.ts";
import { FIGHTS, FIGHT_KEYS, FOES, fight, foe } from "../content/keys.ts";
import { LEVEL, REGULAR } from "../content/level.ts";
import { DUES, faceHit } from "../mechanics/debt/bailiff.ts";
import { MANNER } from "../mechanics/debt/manner.ts";
import type { CaseLine, FoeDebt, FoeLine, Kind } from "../mechanics/types.ts";
import { LINE_TUNING } from "../mechanics/line/tuning.ts";
import { DEBT, DEBT_FOE_EVS, HIT_FLAGS, KINDS, LINE, LINE_FOE_EVS, SHAPE_KIND, dueFlag } from "../mechanics/types.ts";
import { debtIn, edit, endTurn, fightOf, inHand, lineIn, play, read } from "./helpers/fight.ts";

// ---- the data -------------------------------------------------------------------------------------------------------------

/** The enemies and fights of a pack. */
type Pack = { readonly enemies: Readonly<Record<string, EnemyDef>>; readonly cases: Readonly<Record<string, CaseDef>> };

const packOf = (acts: readonly ActPack[], more: readonly EnemyDef[] = []): Pack => ({
  enemies: Object.fromEntries([...acts.flatMap((a) => a.foes), ...more].map((d) => [d.id, d])),
  cases: Object.fromEntries(acts.flatMap((a) => a.fights).map((c) => [c.id, c])),
});

const opsOf = (d: EnemyDef): readonly Op[] => d.pattern.actions.flatMap((a) => a.effect);
const says = (id: string, ev: string) => (o: Op): boolean => o.op === "mech" && o.id === id && o.ev === ev;
const flagged = (flag: string) => (o: Op): boolean => o.op === "attack" && (o.flags ?? []).includes(flag);
const has = (d: EnemyDef, ...tests: readonly ((o: Op) => boolean)[]): boolean => tests.every((t) => opsOf(d).some(t));
const lineOfFoe = (d: EnemyDef): FoeLine | undefined => d.mech?.[LINE] as FoeLine | undefined;
const godOf = (d: EnemyDef): Kind | undefined => (d.mech?.[DEBT] as FoeDebt | undefined)?.god;
const spotIn = (c: CaseDef): CaseLine => c.mech![LINE] as unknown as CaseLine;
/** A hit that grows with the troopers on the board (core's count of a foe's kind). */
const perTrooper = (o: Op): boolean => o.op === "attack" && typeof o.amount === "object" && o.amount.of.count === "enemiesNamed";
const attacks = (o: Op): boolean => o.op === "attack";
const mendsSelf = (o: Op): boolean => o.op === "mend";

/**
 * Each party's act, as 2.12's "in a fight" column names it, and what a foe of that party must do for its fight to ask
 * it. A boss's fight asks its boss's acts (the bosses' test below), so these read the fights that are not a boss's.
 */
const ASKS: Readonly<Record<PartyId, { readonly asks: string; readonly holds: (d: EnemyDef) => boolean }>> = {
  conscripts: { asks: "land big and early: a landing carries through them", holds: (d) => has(d, flagged("loot"), perTrooper) },
  officers: { asks: "land on whistle turns", holds: (d) => has(d, says(LINE, "whistle")) },
  nuns: { asks: "few big tricks over many small", holds: (d) => has(d, says(LINE, "penance")) },
  // The Wrights' act is the seize, and its answer is to fell the holder; the mend is how a pair of them holds out.
  priests: { asks: "fell the holder", holds: (d) => has(d, says(LINE, "seize")) },
  knights: {
    asks: "land before the armour, ride over it",
    // The armour turn is Block with at most a shove under its biggest hit (T5 r2, looker-rules finding 4, LN74).
    holds: (d) => {
      const hitOf = (a: (typeof d.pattern.actions)[number]): number => a.effect.reduce((n, o) => (o.op === "attack" && typeof o.amount === "number" ? Math.max(n, o.amount) : n), 0);
      const most = Math.max(0, ...d.pattern.actions.map(hitOf));
      return most > 0 && d.pattern.actions.some((a) => a.effect.some((o) => o.op === "gainBlock") && hitOf(a) < most);
    },
  },
  keepers: { asks: "land before the polish; another kind on a roped turn; land on the framer", holds: (d) => has(d, says(LINE, "polish"), says(LINE, "rope")) || has(d, says(LINE, "frame")) },
  brutes: { asks: "land on the grabber", holds: (d) => has(d, says(LINE, "grab")) && d.pattern.actions.some((a) => a.effect.some(attacks) && a.effect.some(mendsSelf)) },
  // LN651: the spot's bonus is eaten by a move its intent shows.
  swarm: { asks: "use the spot early", holds: (d) => has(d, says(LINE, "eat"), (o) => o.op === "summon") && d.pattern.actions.some((a) => a.effect.some((o) => o.op === "attack" && o.times !== 1)) },
  debtors: { asks: "land on them first", holds: (d) => has(d, says(LINE, "mark")) },
  privateers: { asks: "land each turn, or pay", holds: (d) => has(d, says(LINE, "fee")) },
  hunter: { asks: "stay under his mark, or land", holds: (d) => has(d, says(LINE, "net")) },
  troupe: { asks: "Grip and Block, or land", holds: (d) => has(d, flagged("cue")) },
  turncoats: { asks: "come owing nothing", holds: (d) => has(d, says(DEBT, "sign"), flagged("oath")) },
  // Their hiding is the line's, read by their party (mechanics/line/foes.ts `lineIntentHidden`).
  seers: { asks: "land to see them", holds: (d) => lineOfFoe(d)?.party === "seers" },
  // Each of the undercity's has a habit of its own (line/habits.ts), and Brother Many comes apart into two who do.
  undercity: { asks: "skate round its rule", holds: (d) => lineOfFoe(d)?.habit !== undefined || (d.traits ?? []).some((t) => t.id === "comes_apart") },
  // A god's Bailiff: his god under the debt, and his hook in that god's coin.
  collectors: { asks: "the feat, or the arm's price", holds: (d) => godOf(d) !== undefined && has(d, flagged(dueFlag(godOf(d)!))) },
};

/** Every fight that is not a boss's whose room holds no foe doing its party's act, as "<party> at <fight>". */
export function missingAsks(pack: Pack): string[] {
  return FIGHT_KEYS.filter((k) => FIGHTS[k]!.tier !== "boss").flatMap((k) => {
    const party = FIGHTS[k]!.party;
    const c = pack.cases[fight(k)];
    const foes = (c?.enemies ?? []).map((slot) => pack.enemies[slot.enemy]).filter((d): d is EnemyDef => d !== undefined);
    return foes.some((d) => ASKS[party].holds(d)) ? [] : [`${party} at ${k}`];
  });
}

/** Every word a foe says to a module, or on a hit, that the modules do not hold (types.ts), as "<foe>: <word>". */
export function strayWords(pack: Pack): string[] {
  const line = new Set<string>(LINE_FOE_EVS);
  const debt = new Set<string>(DEBT_FOE_EVS);
  const flags = new Set<string>(HIT_FLAGS);
  return Object.values(pack.enemies).flatMap((d) =>
    opsOf(d).flatMap((o) => {
      if (o.op === "mech" && !(o.id === LINE ? line : o.id === DEBT ? debt : new Set<string>()).has(o.ev)) return [`${d.id}: ${o.id} ${o.ev}`];
      if (o.op === "attack") return (o.flags ?? []).filter((f) => !flags.has(f)).map((f) => `${d.id}: hit ${f}`);
      return [];
    }),
  );
}

/** Every fight that opens on no line, or on a line other than its scene's first (LN548). */
export function silentOpens(pack: Pack): string[] {
  return FIGHT_KEYS.filter((k) => pack.cases[fight(k)] !== undefined).flatMap((k) => {
    const want = sceneOf(k).opening?.text ?? "";
    const got = pack.cases[fight(k)]!.opening?.says ?? "";
    return want !== "" && got === want ? [] : [k];
  });
}

/** A boss's acts that take no health and bring no one in (the T3 referee's T7; 2.12: each acts from its first turn). */
export const idleActs = (d: EnemyDef): string[] => d.pattern.actions.filter((a) => !a.effect.some((o) => o.op === "attack" || o.op === "summon")).map((a) => a.name);

/** A foe's acts in the order it makes them, opener then two turns of its cycle, as the names and hits it shows. */
function actsInOrder(d: EnemyDef): { readonly name: string; readonly hit: number | null }[] {
  const byId = new Map(d.pattern.actions.map((a) => [a.id, a]));
  const order = d.pattern.then.kind === "cycle" ? d.pattern.then.order : [];
  return [...d.pattern.opener, ...order, ...order].map((id) => {
    const a = byId.get(id)!;
    const h = a.effect.find((o) => o.op === "attack");
    return { name: a.name, hit: h?.op === "attack" && typeof h.amount === "number" ? h.amount : null };
  });
}

const PACK = packOf([act1(), act2(), act3()], bailiffDefs());
const BOSSES = (Object.keys(FOES) as FoeKey[]).filter((k) => FOES[k].kind === "boss");
/** The page's fights and its three bosses, the Last Park aside (content/park.ts, test/park.test.ts). */
const PAGE = FIGHT_KEYS.filter((k) => FIGHTS[k]!.act !== 4);

describe("the parties' acts in their fights (2.12)", () => {
  it("puts every one of the sixteen parties in a fight of the page", () => {
    const fought = new Set(PAGE.map((k) => FIGHTS[k]!.party));
    expect(Object.keys(parties).filter((p) => !fought.has(p as PartyId))).toEqual([]);
    expect(Object.keys(parties)).toHaveLength(16);
  });

  it("gives every fight of a party a foe that does what the party asks", () => {
    expect(missingAsks(PACK)).toEqual([]);
  });

  it("break: a party whose act is missing from its fight, caught by missingAsks", () => {
    // The Attendants' polish, and the framer's frame, taken out of every Attendant's moves: each of their fights stops asking it.
    const noPolish: Pack = {
      ...PACK,
      enemies: Object.fromEntries(
        Object.entries(PACK.enemies).map(([id, d]) =>
          lineOfFoe(d)?.party === "keepers" && lineOfFoe(d)?.role !== "boss" ? [id, { ...d, pattern: { ...d.pattern, actions: d.pattern.actions.map((a) => ({ ...a, effect: a.effect.filter((o) => !says(LINE, "polish")(o) && !says(LINE, "frame")(o)) })) } } as unknown as EnemyDef] : [id, d],
        ),
      ) as Record<string, EnemyDef>,
    };
    const keepers = PAGE.filter((k) => FIGHTS[k]!.party === "keepers" && FIGHTS[k]!.tier !== "boss").map((k) => `keepers at ${k}`);
    expect(missingAsks(noPolish)).toEqual(keepers);
    // The Huntsman's room holding a Crawler in his place: his fight asks nothing of his.
    const hunt = PACK.cases[fight("a2-hunt")]!;
    const noHunter: Pack = { ...PACK, cases: { ...PACK.cases, [hunt.id]: { ...hunt, enemies: [{ enemy: foe("crawler"), cast: null, ownStep: null }] } } };
    expect(missingAsks(noHunter)).toEqual(["hunter at a2-hunt"]);
  });

  it("says nothing to a module that the modules do not hold: round 1's squeeze, heave, push and example are gone", () => {
    expect(strayWords(PACK)).toEqual([]);
    // Break: the Cook's pot squeezing a grabbed skater again, as round 1's did.
    const cook = PACK.enemies[foe("cook")]!;
    const squeeze = { ...cook, pattern: { ...cook.pattern, actions: cook.pattern.actions.map((a) => (a.name === "Into the Pot" ? { ...a, effect: [...a.effect, { op: "mech", id: LINE, ev: "squeeze", n: 14 } as Op] } : a)) } } as unknown as EnemyDef;
    expect(strayWords({ ...PACK, enemies: { ...PACK.enemies, [cook.id]: squeeze } })).toEqual(["cook: line squeeze"]);
  });

  it("LN550: keys the Bought `bought`, and no foe `owing`", () => {
    expect(FOES.bought.party).toBe("debtors");
    expect(Object.keys(PACK.enemies)).not.toContain("owing");
    expect(PACK.cases[fight("a2-debt")]!.enemies.map((e) => e.enemy)).toEqual([foe("bought"), foe("bought")]);
  });

  it("gives each party's foes their party, and each fight its party and spot as marks (LN361)", () => {
    for (const k of PAGE) {
      const c = PACK.cases[fight(k)]!;
      expect(c.marks?.map((m) => m.toLowerCase()), k).toEqual([parties[FIGHTS[k]!.party].name.toLowerCase(), FIGHTS[k]!.spot]);
    }
    for (const d of Object.values(PACK.enemies)) expect(lineOfFoe(d)?.party, d.id).toBe(FOES[d.id as FoeKey].party);
  });

  it("makes every act of each boss take health or bring someone in", () => {
    expect(BOSSES).toEqual(["pay_wagon", "cook", "lord"]);
    for (const k of BOSSES) expect([k, idleActs(PACK.enemies[foe(k)]!)]).toEqual([k, []]);
    // A boss that only armours on one of its acts is caught.
    const wagon = PACK.enemies[foe("pay_wagon")]!;
    const idle: EnemyDef = { ...wagon, pattern: { ...wagon.pattern, actions: [...wagon.pattern.actions, { id: wagon.pattern.actions[0]!.id, name: "Idle", effect: [{ op: "gainBlock", amount: 5, target: { sel: "self" } }] }] as unknown as EnemyDef["pattern"]["actions"] } };
    expect(idleActs(idle)).toEqual(["Idle"]);
  });

  it("grows the Cook's cleaver and Lord Alabaster's 'Off the floor' by one step a round (4 at the act's level, content/level.ts), shown in each intent and said by its trait, and no other act of theirs", () => {
    for (const [k, growing, act] of [["cook", "Cleaver", 2], ["lord", "Off the Floor, Please", 3]] as const) {
      const d = PACK.enemies[foe(k)]!;
      const acts = actsInOrder(d);
      const swings = acts.filter((a) => a.name === growing).map((a) => a.hit!);
      expect(swings.length).toBeGreaterThan(8);
      const rising = swings.slice(0, swings.length - 2);
      const step = Math.round(4 * LEVEL[act].boss.hit * REGULAR.hit);
      expect(rising.slice(1).map((n, i) => n - rising[i]!)).toEqual(rising.slice(1).map(() => step));
      for (const name of new Set(acts.map((a) => a.name).filter((n) => n !== growing))) expect(new Set(acts.filter((a) => a.name === name).map((a) => a.hit)).size).toBe(1);
      expect(d.traits?.some((t) => new RegExp(`\\b${step} more`).test(t.says)), `${k}'s trait says ${step} more`).toBe(true);
    }
  });

  it("2.12: the lord holds Block in the pool and throws sand; the Oathless's every hit wears its oath", () => {
    const lord = PACK.enemies[foe("lord")]!;
    expect(has(lord, (o) => o.op === "gainBlock", says(LINE, "sand"))).toBe(true);
    const oathless = PACK.enemies[foe("oathless")]!;
    expect(opsOf(oathless).filter(attacks).every(flagged("oath"))).toBe(true);
  });
});

describe("the gods' Bailiffs (2.8; content/gods.ts)", () => {
  const defs = bailiffDefs();

  it("makes one Bailiff for each god, keyed by the god's kind, with the god under the debt", () => {
    expect(defs.map((d) => d.id)).toEqual(KINDS.map((k) => foe(BAILIFF_OF[k])));
    expect(defs.map(godOf)).toEqual([...KINDS]);
    expect(defs.map((d) => d.name)).toEqual(["The Carver's Bailiff", "The Scab's Bailiff", "The Catch's Bailiff", "The Kick's Bailiff"]);
    for (const d of defs) expect(lineOfFoe(d), d.id).toEqual({ party: "collectors" });
  });

  it("puts each one's hook in his god's coin, and says it and that it doubles from his first turn", () => {
    for (const [i, d] of defs.entries()) {
      const k = KINDS[i]!;
      expect(opsOf(d).filter(attacks).map((o) => (o.op === "attack" ? o.flags : null)), d.id).toEqual([[dueFlag(k)]]);
      expect(d.traits?.map((t) => t.says), d.id).toEqual([`${MANNER[k]} ${DOUBLES}`]);
    }
  });

  it("gives the Carver's hook half again a plain Bailiff's, and no other god's", () => {
    const hook = (d: EnemyDef): number => (opsOf(d).find(attacks) as { readonly amount: number }).amount;
    const [carver, ...rest] = defs;
    expect(rest.map(hook)).toEqual(rest.map(() => hook(rest[0]!)));
    expect(hook(carver!)).toBe(Math.round(hook(rest[0]!) * 1.5));
  });

  it("stands three gods' Bailiffs in *The Bailiffs* (a3-early), and a debt's own in any act", () => {
    // The Carver's waits until the debt sizes a placed Bailiff by his own god (content/act3.ts header).
    expect(PACK.cases[fight("a3-early")]!.enemies.map((e) => e.enemy)).toEqual((["grind", "hands", "flip"] as const).map((k) => foe(BAILIFF_OF[k])));
    for (const d of defs) expect(d.acts).toEqual([1, 2, 3, 4]);
  });
});

describe("each fight's spot (LN616, LN617; 2.9)", () => {
  it("wears its shape's kind first, and a second kind on most fights of the page (LN616: more spots are double)", () => {
    for (const k of PAGE) {
      const spot = spotIn(PACK.cases[fight(k)]!);
      expect(spot.spot, k).toBe(FIGHTS[k]!.spot);
      expect(spot.kinds[0], k).toBe(SHAPE_KIND[FIGHTS[k]!.spot]);
      expect(spot.kinds.length, k).toBeLessThanOrEqual(2);
    }
    const two = PAGE.filter((k) => spotIn(PACK.cases[fight(k)]!).kinds.length === 2);
    expect(two.length * 2).toBeGreaterThan(PAGE.length);
  });

  it("lets every act's spots wear every kind more than once, so a road can be planned for any kind", () => {
    for (const act of [1, 2, 3] as const) {
      const worn = PAGE.filter((k) => FIGHTS[k]!.act === act).flatMap((k) => spotIn(PACK.cases[fight(k)]!).kinds);
      for (const kind of KINDS) expect(worn.filter((x) => x === kind).length, `act ${act} ${kind}`).toBeGreaterThan(1);
    }
  });

  it("gives its landing bonus to no fight before the Last Park", () => {
    for (const k of PAGE) expect([spotIn(PACK.cases[fight(k)]!).ultimate, spotIn(PACK.cases[fight(k)]!).park], k).toEqual([undefined, undefined]);
  });

  it("break: a spot whose first kind is not its shape's, or that wears one kind twice, fails as the pack loads", () => {
    expect(() => spotOf("a1-sacks", ["spin", "grind"])).toThrow(/ledges, whose first kind is grind/);
    expect(() => spotOf("a1-sacks", ["grind", "grind"])).toThrow(/wears grind, grind/);
    expect(spotOf("a1-sacks", SPOT_KINDS["a1-sacks"])).toEqual(spotIn(PACK.cases[fight("a1-sacks")]!));
  });
});

describe("each fight's way in (LN548; story 7)", () => {
  it("opens every fight of the page and every boss on its scene's first line, in its words", () => {
    expect(silentOpens(PACK)).toEqual([]);
  });

  it("break: a fight that opens on nothing, as round 1's every fight did, is caught by silentOpens", () => {
    const debt = PACK.cases[fight("a2-debt")]!;
    expect(silentOpens({ ...PACK, cases: { ...PACK.cases, [debt.id]: { ...debt, opening: null } } })).toEqual(["a2-debt"]);
  });

  it("gives a line to Scuff, to a zine note (narrated), or to a foe of the speaker's party, one of the fight where it has one", () => {
    for (const k of PAGE) {
      const c = PACK.cases[fight(k)]!;
      const by = sceneOf(k).opening!.by;
      const who = c.opening!.who;
      if (by === "player" || by === "narrator") {
        expect(who, k).toEqual({ by: "augie" });
        expect(c.opening!.narrated === true, k).toBe(by === "narrator");
        continue;
      }
      expect(who.by, k).toBe("enemy");
      if (who.by !== "enemy") continue;
      expect(PACK.enemies[who.enemy], `${k}: ${who.enemy}`).toBeDefined();
      const party = FOES[who.enemy as FoeKey].party;
      const room = [c, ...c.waves].flatMap((w) => w.enemies.map((e) => e.enemy));
      if (room.some((e) => FOES[e as FoeKey].party === party)) expect(room, k).toContain(who.enemy);
    }
  });

  it("names the one person a line's speaker is, where the story names one (Sergeant Tolley, the Provost, the bosses)", () => {
    const named = (k: string): string | undefined => {
      const who = PACK.cases[fight(k)]!.opening!.who;
      return who.by === "enemy" ? who.cast : undefined;
    };
    expect([named("a1-again"), named("a2-gap"), named("a1-boss"), named("a2-boss"), named("a3-boss")]).toEqual(["Sergeant Tolley", "Sergeant Tolley", "Colonel Grimshaw", "Suet the Cook", "Lord Alabaster"]);
    // One of many is the foe's own name.
    expect(named("a1-first-shrine")).toBeUndefined();
    expect(story.cast.find((c) => c.id === "priest")!.name).toBe("a Wright");
  });

  it("does not place the bible's optional tricks until the line can fill a case's optional step (named in the unit's result)", () => {
    expect(PAGE.filter((k) => PACK.cases[fight(k)]!.optional !== null)).toEqual([]);
    expect(PAGE.filter((k) => sceneOf(k).optional !== undefined).length).toBe(14);
  });
  it.todo("LN548: each fight's optional trick from the bible, filled by the line at a landing, waits on the line's optional-step fill (the unit's open item)");
});

// ---- the engine: each party's act, planted once in its own fight ------------------------------------------------------------

describe("each party's act, planted once in its own fight (the pack's game)", () => {
  let game: Game;
  beforeAll(async () => {
    game = (await import("../content/index.ts")).game;
  });

  /** A trick that costs nothing (a spin), and a plain card: the Sisters, the Wrights and the polish read tricks, never a plain card. */
  const TRICK = "frontside_180";
  /** The fight of a page key on the pack's game, with ten of one card (Ollies unless said). */
  const start = (key: string, opts: Parameters<typeof fightOf>[3] = {}, card = "ollie"): GameState => fightOf(game, fight(key), Array.from({ length: 10 }, () => card), { act: FIGHTS[key]!.act as 1 | 2 | 3, ...opts });
  const foesOn = (s: GameState): number[] => read(game, s).enc.enemies.map((e) => e.uid as number);
  /** Only these foes on the board (a planted state). */
  const only = (s: GameState, keep: readonly number[]): GameState =>
    edit(game, s, (es) => {
      es.enc.enemies = es.enc.enemies.filter((e) => keep.includes(e.uid as number));
    });
  /** A foe's next act planted: the first of its moves whose operations pass `does`. */
  const next = (s: GameState, uid: number, does: (o: Op) => boolean): GameState =>
    edit(game, s, (es) => {
      const e = es.enc.enemies.find((x) => x.uid === uid)!;
      const a = game.content.enemies[e.enemy]!.pattern.actions.find((x) => x.effect.some(does));
      if (a === undefined) throw new Error(`${e.enemy} has no such move`);
      e.intent = { action: a.id, hesitate: false };
    });
  /** Her Block, energy and Grip set (a planted state). */
  const setPlayer = (s: GameState, block: number, energy?: number): GameState =>
    edit(game, s, (es) => {
      es.enc.player.block = block;
      if (energy !== undefined) es.enc.player.energy = energy;
    });
  const setGrip = (s: GameState, grip: number): GameState =>
    edit(game, s, (es) => {
      (es.enc.mech![LINE] as unknown as { grip: number }).grip = grip;
    });
  /** Plays `n` cards of a key (Ollies unless said) from her hand into the line. */
  const tricks = (s: GameState, n: number, card = "ollie"): GameState => inHand(game, s, card).slice(0, n).reduce((at, uid) => play(game, at, uid).state, s);
  /** A foe that no landing hurts (a planted state): the turn's other costs read alone. */
  const walled = (s: GameState, uid: number): GameState =>
    edit(game, s, (es) => {
      es.enc.enemies.find((e) => e.uid === uid)!.block = 999;
    });
  /** The hits each foe's intent shows, by uid. */
  const shownHits = (s: GameState): Map<number, number> => {
    const v = observe(game, s).screen as unknown as { readonly enemies: readonly { readonly uid: number; readonly intent: { readonly parts: readonly { readonly part: string; readonly hits?: number; readonly perHit?: number }[] } | null }[] };
    return new Map(v.enemies.map((e) => [e.uid, (e.intent?.parts ?? []).filter((p) => p.part === "hit").reduce((a, p) => a + (p.hits ?? 0) * (p.perHit ?? 0), 0)]));
  };
  const canEnd = (s: GameState, payload: string): boolean => legalAction(game, s, `endTurn:${payload}`) !== null;
  const gold = (s: GameState): number => s.run.gold;
  const hpLost = (from: GameState, to: GameState): number => from.run.hp - to.run.hp;
  const enemyHp = (s: GameState, uid: number): number => read(game, s).enc.enemies.find((e) => e.uid === uid)!.hp;

  it("opens each fight on its line, said on the stage before her first turn (LN548)", () => {
    for (const k of ["a1-first-boots", "a1-pilgrims", "a2-debt", "a3-early"]) {
      const v = observe(game, start(k)).screen as unknown as { readonly stage?: { readonly line: { readonly says: string } | null } };
      expect(v.stage?.line?.says, k).toBe(sceneOf(k).opening!.text);
    }
  });

  it("the Levy: each hits 1 harder for each trooper standing, and a hit past her Block takes coin (a2-gap)", () => {
    const s = start("a2-gap");
    const [a, b] = foesOn(s);
    // The Front Trooper's Snatch at 5 a trooper less 1, its base at Act 2's level (content/level.ts) and 1 more a trooper:
    // three standing hit for the base and 3, two for the base and 2.
    const base = Math.round(4 * LEVEL[2].plain.hit * REGULAR.hit);
    expect([...shownHits(s).values()]).toEqual([base + 3, base + 3, base + 3]);
    expect([...shownHits(only(s, [a!, b!])).values()]).toEqual([base + 2, base + 2]);
    const one = setPlayer(next(only(s, [a!]), a!, flagged("loot")), 0);
    expect(gold(endTurn(game, one, "ride").state)).toBeLessThan(gold(one));
  });

  it("the Provosts: the whistle, and she cannot ride on her next turn (a1-poster)", () => {
    const s = start("a1-poster");
    const [provost] = foesOn(s);
    const whistled = endTurn(game, setPlayer(next(only(s, [provost!]), provost!, says(LINE, "whistle")), 99), "ride").state;
    const lined = tricks(whistled, 1);
    expect(canEnd(lined, "ride")).toBe(false);
    expect(canEnd(lined, `land:${provost}`)).toBe(true);
  });

  it("the Sisters: penance hits 1 more for each trick she played this turn (a1-first-bell)", () => {
    const s0 = start("a1-first-bell", {}, TRICK);
    const [sister] = foesOn(s0);
    const planted = walled(setPlayer(next(only(s0, [sister!]), sister!, says(LINE, "penance")), 0), sister!);
    const one = endTurn(game, tricks(planted, 1, TRICK), `land:${sister}`).state;
    const four = endTurn(game, tricks(planted, 4, TRICK), `land:${sister}`).state;
    expect(hpLost(planted, four) - hpLost(planted, one)).toBe(3);
  });

  it("the Wrights: a seized trick is held from her discard pile (a1-first-shrine)", () => {
    const s0 = start("a1-first-shrine", {}, TRICK);
    const [wright] = foesOn(s0);
    const s = walled(setPlayer(next(only(s0, [wright!]), wright!, says(LINE, "seize")), 99), wright!);
    const after = endTurn(game, tricks(s, 1, TRICK), `land:${wright}`).state;
    expect(lineIn(game, after).seized).toHaveLength(1);
  });

  it("the Unbending: armour one turn, so a landing that turn meets it (a1-bridge)", () => {
    const s0 = start("a1-bridge");
    const [knight] = foesOn(s0);
    const after = endTurn(game, setPlayer(next(s0, knight!, (o) => o.op === "gainBlock"), 99), "ride").state;
    expect(read(game, after).enc.enemies.find((e) => e.uid === knight)!.block).toBeGreaterThan(0);
  });

  it("the Attendants: polish takes a riding line's last trick, and the rope stops grinds on her next turn (a2-bowl)", () => {
    const s0 = start("a2-bowl", {}, TRICK);
    const [attendant] = foesOn(s0);
    const s = only(s0, [attendant!]);
    const polished = endTurn(game, setPlayer(tricks(next(s, attendant!, says(LINE, "polish")), 3, TRICK), 99), "ride").state;
    expect(lineIn(game, polished).cards).toHaveLength(2);
    const roped = endTurn(game, setPlayer(next(s, attendant!, says(LINE, "rope")), 99), "ride").state;
    expect(lineIn(game, roped).roped).toBe(true);
  });

  it("the Greedyguts: grabbed, she lands only on the grabber, and can ride on out of it; a bite mends him (a2-larder)", () => {
    const s0 = start("a2-larder");
    const [grabber, other] = foesOn(s0);
    const s = next(next(s0, grabber!, says(LINE, "grab")), other!, (o) => o.op === "gainBlock");
    const grabbed = tricks(endTurn(game, setPlayer(s, 99), "ride").state, 1);
    expect(lineIn(game, grabbed).grabbedBy).toBe(grabber);
    expect(canEnd(grabbed, "ride")).toBe(true);
    expect(canEnd(grabbed, `land:${other}`)).toBe(false);
    expect(canEnd(grabbed, `land:${grabber}`)).toBe(true);
    const hurt = edit(game, only(s0, [grabber!]), (es) => {
      es.enc.enemies[0]!.hp = 20;
    });
    const bit = endTurn(game, setPlayer(next(hurt, grabber!, mendsSelf), 99), "ride").state;
    expect(enemyHp(bit, grabber!)).toBeGreaterThan(20);
  });

  it("the Teeming: one more comes in, and the spot's bonus is eaten by the move its intent shows (a2-first-swarm; LN651)", () => {
    const s0 = start("a2-first-swarm");
    const [first] = foesOn(s0);
    expect(lineIn(game, s0).spot.bonus).toBe(true);
    const after = endTurn(game, setPlayer(next(s0, first!, (o) => o.op === "summon"), 99), "ride").state;
    expect(foesOn(after).length).toBe(4);
    expect(lineIn(game, after).spot.bonus).toBe(false);
  });

  it("the Bought: their mark on her next landing (a2-air)", () => {
    const s0 = start("a2-air");
    const [bought] = foesOn(s0);
    const after = endTurn(game, setPlayer(next(only(s0, [bought!]), bought!, says(LINE, "mark")), 99), "ride").state;
    expect(lineIn(game, after).marked).toBe(true);
  });

  it("the Licensed: coin for a turn her line rides, none for a landed one (a2-seal)", () => {
    const s0 = start("a2-seal");
    const [privateer] = foesOn(s0);
    const s = setPlayer(tricks(next(only(s0, [privateer!]), privateer!, says(LINE, "fee")), 2), 99);
    expect(gold(endTurn(game, s, "ride").state)).toBe(gold(s) - 8);
    expect(gold(endTurn(game, s, `land:${privateer}`).state)).toBe(gold(s));
  });

  it("the Huntsman: his net takes 1 Grip off a riding line of 25 or more, and keeps the line (a2-hunt)", () => {
    const s0 = start("a2-hunt");
    const [hunter] = foesOn(s0);
    const s = setGrip(next(s0, hunter!, says(LINE, "net")), 2);
    const big = endTurn(game, setPlayer(tricks(setPlayer(s, 99, 5), 5), 99), "ride").state;
    expect(lineIn(game, big).grip).toBe(1);
    expect(lineIn(game, big).cards).toHaveLength(5);
    const small = endTurn(game, setPlayer(tricks(s, 3), 99), "ride").state;
    expect(lineIn(game, small).grip).toBe(2);
  });

  it("the Mummers: the cue hits twice as hard on a riding line (a3-rewrite)", () => {
    // The Play, Again: a ramp of flip alone, where no Grip takes anything off the closing-in hit (a Hands spot's bonus).
    const s0 = start("a3-rewrite");
    expect(spotIn(game.content.cases[fight("a3-rewrite")]!).kinds).toEqual(["flip"]);
    const [mummer] = foesOn(s0);
    // A Grip covers the ride, so what a ride costs beside the cue is the closing-in hit alone.
    const s = setGrip(setPlayer(next(only(s0, [mummer!]), mummer!, flagged("cue")), 0), 1);
    const cue = (opsOf(game.content.enemies[foe("mummer")]!).find(flagged("cue")) as { readonly amount: number }).amount;
    const landed = endTurn(game, tricks(s, 1), `land:${mummer}`).state;
    const rode = endTurn(game, tricks(s, 1), "ride").state;
    expect(hpLost(s, landed)).toBe(cue);
    expect(hpLost(s, rode)).toBe(2 * cue + LINE_TUNING.closing.first);
  });

  it("the Oathless: Sign Here into her hand for the fight, and 3 harder a hit for each debt she owes (a3-oath)", () => {
    const s0 = start("a3-oath");
    const [knight] = foesOn(s0);
    const after = endTurn(game, setPlayer(next(s0, knight!, says(DEBT, "sign")), 99), "ride").state;
    expect(inHand(game, after, "sign_here")).toHaveLength(1);
    // The Great Swing's first round (18, at Act 3's level for a hard fight's foe: content/level.ts), and 3 more for each
    // debt she owes.
    const first = Math.round(18 * LEVEL[3].elite.hit * REGULAR.hit);
    const swing = (o: Op): boolean => o.op === "attack" && o.amount === first;
    const owingTwo = start("a3-oath", { debt: (r) => ({ ...r, owed: [{ id: 1, god: "spin", blessing: null, act: 3, from: "foe" }, { id: 2, god: "flip", blessing: null, act: 3, from: "foe" }], nextId: 3 }) });
    expect(shownHits(next(s0, knight!, swing)).get(knight!)).toBe(first);
    const k2 = foesOn(owingTwo).find((u) => read(game, owingTwo).enc.enemies.find((e) => e.uid === u)!.enemy === foe("oathless"))!;
    expect(shownHits(next(owingTwo, k2, swing)).get(k2)).toBe(first + 6);
  });

  it("the Forewarned: hidden while her line rides, shown once she lands (a3-masks)", () => {
    const s0 = start("a3-masks");
    const seers = foesOn(s0);
    const rode = endTurn(game, setPlayer(tricks(s0, 3), 99), "ride").state;
    expect(seers.map((u) => intentHidden(read(game, rode), u as never))).toEqual(seers.map(() => true));
    const landed = endTurn(game, setPlayer(tricks(rode, 1), 99), `land:${seers[0]}`).state;
    const standing = seers.filter((u) => foesOn(landed).includes(u));
    expect(standing.map((u) => intentHidden(read(game, landed), u as never))).toEqual(standing.map(() => false));
  });

  it("the Bailiffs: three gods', each in his coin; felling one owing nothing lets no debt go (a3-early)", () => {
    const s0 = start("a3-early");
    const on = read(game, s0).enc.enemies.map((e) => e.enemy);
    expect(on).toEqual((["grind", "hands", "flip"] as const).map((k) => foe(BAILIFF_OF[k])));
    // A fresh player owing nothing, 2026-12-23: three sized as a debt's own hit for 90 on turn 1 of this plain fight. They
    // wait it out, as a debt's own do, and what they then show is well under her health.
    expect(read(game, endTurn(game, s0, "ride").state).run.hp).toBe(read(game, s0).run.hp);
    expect(read(game, s0).enc.enemies.reduce((n, e) => n + faceHit(game, e.enemy) + ((e.statuses as Readonly<Record<string, number>>)[DUES] ?? 0), 0)).toBeLessThan(read(game, s0).run.maxHp / 2);
    const [first] = foesOn(s0);
    const weak = edit(game, s0, (es) => {
      es.enc.enemies[0]!.hp = 1;
      es.enc.enemies[0]!.block = 0;
    });
    const after = endTurn(game, setPlayer(tricks(weak, 1), 99), `land:${first}`).state;
    expect(foesOn(after)).not.toContain(first);
    expect(debtIn(game, after).letGo).toEqual([]);
  });
});
