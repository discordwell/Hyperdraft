// Section 7's example fights, turn by turn, on the real pack (docs/yard/only-skating/mechanic/synthesis.md 7.1 to 7.3;
// T4 unit pack, round 4): the pack's cards, parts and modules, each fight's foes and spot planted as the page gives them
// (a foe of the page is named by its numbers, which A3 moves; the pack's own foes are unit acts'), each turn's hand
// planted as the page deals it (the engine's shuffle is not the page's), and every play, price and landing the
// engine's.
//
// - 7.1, two debts at The Stair: a Hat Trick with a flip lets the Kick's debt go and his Bailiff changes sides; the
//   Carver's walks in, and a 720 lets his go too. The gods have seen the Hat Trick (promise 21).
// - 7.2, a ride, a wipe-out and a 720 at a bowl: the line is kept through the wipe-out (promise 8), and its spins land
//   at the spot's curve (promise 29).
// - 7.3, Dead Hang and its bill on a floor: the held hit doubles and is shown on both buttons (promise 14).

import { describe, expect, it } from "vitest";
import type { ActionDef, CaseDef, EnemyDef, EventBlock, Game, GameState, Json, LogEntry, Op } from "../../../packages/core/src/index.ts";
import { actionId, cardId, enemyId, observe } from "../../../packages/core/src/index.ts";
import { seedsOf } from "../../../packages/sim/src/seeds.ts";
import { game as pack } from "../content/index.ts";
import type { CardKey, FoeKey } from "../content/keys.ts";
import { STARTER, fight, foe } from "../content/keys.ts";
import { OWNER_LINE, debtTell } from "../mechanics/debt/observe.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import type { CaseLine, DebtRun, FoeLine, Kind, LineView, PartyId, SpotShape } from "../mechanics/types.ts";
import { DEBT, LINE } from "../mechanics/types.ts";
import { debtIn, edit, endTurn, fightOf, flat, lineIn, mechEvents, play, read } from "./helpers/fight.ts";
import { NO_ADDS, withTuning } from "./helpers/fixture.ts";

// The page's examples read with the line's additions off (helpers/fixture.ts `NO_ADDS`; T5 r7, LN665).
const game: Game = withTuning(NO_ADDS, pack);

const SEED = seedsOf("dev", 1)[0]!;

/** A value made the first time it is asked for, so a sibling's stub throws in the test that needs it and not as the file loads. */
function once<T>(make: () => T): () => T {
  let made: { readonly v: T } | null = null;
  return () => (made ??= { v: make() }).v;
}

/** How many times a step's events say the owner's line (LN264), in the debt's own words of its events. */
function ownerLines(events: readonly EventBlock[]): number {
  return flat(events as unknown as LogEntry[]).filter((e) => e.e === "mech" && e.by === DEBT && (JSON.stringify(e).includes(OWNER_LINE) || (debtTell(e as never, game.words as never) ?? "").includes(OWNER_LINE))).length;
}

// ---- the page's foes and spots, planted -----------------------------------------------------------------------------

const hit = (n: number): Op => ({ op: "attack", amount: n, times: 1 });
const move = (name: string, ...effect: Op[]): ActionDef => ({ id: actionId(name.toLowerCase().replace(/[^a-z]+/g, "_")), name, effect, ...(effect.some((o) => o.op === "attack") ? { how: "fist" as const } : {}) });

/** A foe of the page: its numbers, its party, its moves in order. */
function pageFoe(id: string, name: string, hp: number, party: PartyId, moves: readonly [ActionDef, ...ActionDef[]]): EnemyDef {
  return {
    id: enemyId(id),
    name,
    acts: [1, 2, 3],
    role: "regular",
    hp,
    pattern: { actions: moves, opener: [], then: { kind: "cycle", order: [moves[0].id, ...moves.slice(1).map((m) => m.id)] }, swaps: [] },
    triggers: [],
    mech: { [LINE]: { party } satisfies FoeLine as unknown as Json },
  };
}

/** The pack with a fight's room and spot as the page gives them: its case by key, its foes in order, its spot's shape and kinds. */
function onPage(key: string, foes: readonly EnemyDef[], spot: SpotShape, kinds: readonly Kind[]): Game {
  const id = fight(key);
  const base = game.content.cases[id]!;
  const line: CaseLine = { spot, kinds };
  const cs: CaseDef = { ...base, enemies: foes.map((f) => ({ enemy: f.id, cast: null, ownStep: null })), waves: [], mech: { ...base.mech, [LINE]: line as unknown as Json } };
  const enemies = { ...game.content.enemies, ...Object.fromEntries(foes.map((f) => [f.id, f])) };
  return { ...game, content: { ...game.content, enemies, cases: { ...game.content.cases, [id]: cs } } };
}

// ---- a turn as the page plays it ---------------------------------------------------------------------------------------

/** The hand set to these cards of the deck, the rest in the draw pile in their order (a planted state). */
function plantHand(g: Game, s: GameState, keys: readonly CardKey[]): GameState {
  return edit(g, s, (es) => {
    const piles = es.enc.piles;
    const pool = [...piles.hand.map((h) => h.uid), ...piles.window, ...piles.unseen, ...piles.discard];
    const hand = keys.map((k) => {
      const at = pool.findIndex((u) => es.run.deck[u]?.card === cardId(k));
      if (at < 0) throw new Error(`no ${k} left in the deck to plant`);
      return pool.splice(at, 1)[0]!;
    });
    const like = piles.hand[0]!;
    piles.hand = hand.map((uid) => ({ ...like, uid }));
    piles.window = [];
    piles.unseen = pool;
    piles.discard = [];
  });
}

/** The uid of a card of this key in the hand. */
function inHand(g: Game, s: GameState, k: CardKey): number {
  const es = read(g, s);
  const h = es.enc.piles.hand.find((x) => es.run.deck[x.uid]?.card === cardId(k));
  if (h === undefined) throw new Error(`no ${k} in hand`);
  return h.uid as number;
}

/** Plays these cards of the hand in order. */
function playAll(g: Game, s0: GameState, keys: readonly CardKey[]): GameState {
  let s = s0;
  for (const k of keys) s = play(g, s, inHand(g, s, k)).state;
  return s;
}

/** The line as the screen reads it. */
const viewOf = (g: Game, s: GameState): LineView => (observe(g, s).screen as unknown as { readonly mech: Readonly<Record<string, unknown>> }).mech[LINE] as LineView;

/** The foe of this id standing in the fight, in order of arrival. */
const foesOf = (g: Game, s: GameState, id: string) => read(g, s).enc.enemies.filter((e) => e.enemy === enemyId(id) && e.hp > 0);

// ---- 7.1 ------------------------------------------------------------------------------------------------------------------

/** 7.1's Sisters of the Stair: 24 health each; Sister A opens on Penance, Sister B on Door Shields. */
const SISTER_A = pageFoe("page_sister_a", "Sister of the Stair", 24, "nuns", [move("Penance", hit(3), { op: "mech", id: LINE, ev: "penance", n: 1 }), move("Door Shields", { op: "gainBlock", amount: 9, target: { sel: "self" } })]);
const SISTER_B = pageFoe("page_sister_b", "Sister of the Stair", 24, "nuns", [move("Door Shields", { op: "gainBlock", amount: 9, target: { sel: "self" } }), move("Penance", hit(3), { op: "mech", id: LINE, ev: "penance", n: 1 })]);
const STAIR = onPage("a1-pilgrims", [SISTER_A, SISTER_B], "stairs", ["hands", "flip"]);

/** The deck: the starter and the tricks 7.1 draws. */
const DECK_71: readonly CardKey[] = [...STARTER, "kickflip", "three_sixty", "hang_on", "frontside_180", "five_forty", "boardslide"];

/** Two debts from the stash: the Kick's taken first (Afterglow), then the Carver's (Frenzy). */
const twoDebts = (r: DebtRun): DebtRun => ({
  ...r,
  blessings: [
    { id: "afterglow", god: "flip", act: 1, debt: 1 },
    { id: "frenzy", god: "spin", act: 1, debt: 2 },
  ],
  owed: [
    { id: 1, god: "flip", blessing: "afterglow", act: 1, from: "stash" },
    { id: 2, god: "spin", blessing: "frenzy", act: 1, from: "stash" },
  ],
  nextId: 3,
});

const bailiffOf = (s: GameState, god: Kind) => read(STAIR, s).enc.enemies.find((e) => e.enemy === foe(`bailiff_${god}` as FoeKey) && e.hp > 0);

/** Turn 1 of 7.1, played once: the fight as it opens, the line built, its view, and the landing on Sister A. */
const turn1 = once(() => {
  const opening = fightOf(STAIR, fight("a1-pilgrims"), DECK_71, { seed: SEED, act: 1, hp: 52, debt: twoDebts });
  const t1 = playAll(STAIR, plantHand(STAIR, opening, ["kickflip", "three_sixty", "hang_on", "brace", "ollie"]), ["three_sixty", "hang_on", "kickflip"]);
  const sisterA = foesOf(STAIR, t1, "page_sister_a")[0]!;
  return { opening, t1, sisterA, v1: viewOf(STAIR, t1), landed1: endTurn(STAIR, t1, `land:${sisterA.uid}`) };
});

describe("7.1, two debts at The Stair", () => {
  it("opens with the Kick's Bailiff beside the Sisters, for his is the older debt, and the Carver's still to come", () => {
    const { opening } = turn1();
    expect(bailiffOf(opening, "flip")).toBeDefined();
    expect(bailiffOf(opening, "spin")).toBeUndefined();
    expect(opening.run.hp).toBe(52);
  });

  it("promise 22: turn 1's line of 17 holds a Hat Trick with a flip, all the Kick asks, and one more would pay the Carver too, who has not walked in: the line under the bar says so, and it is so", () => {
    const { t1, v1, sisterA } = turn1();
    expect(v1.points).toEqual({ tricks: 17, plain: 0 });
    expect(v1.bar).toEqual({ spin: 2, grind: 0, hands: 2, flip: 1 });
    expect(v1.grip).toBe(2);
    // It said nothing while a debt could be paid only with its Bailiff there; since 2026-12-23 one is paid wherever he is.
    expect(v1.counter).toBe("Land 1 more to clear both debts");
    const more = edit(STAIR, plantHand(STAIR, t1, ["boardslide"]), (es) => void (es.enc.player.energy = 3));
    const both = endTurn(STAIR, playAll(STAIR, more, ["boardslide"]), `land:${sisterA.uid}`);
    expect(mechEvents(both.events).filter((e) => e.by === DEBT && e.ev === "letGo").map((e) => e.n).sort()).toEqual([1, 2]);
    const onA = v1.lands.find((l) => l.foe === sisterA.uid)!;
    expect(onA.landing.deals).toBe(25);
    expect(onA.letsGo).toBe(1);
  });

  it("promise 21: landed on Sister A, the Hat Trick lets the Kick's debt go with the owner's line; the gods have seen it, 25 fells her and carries 1 into Sister B", () => {
    const { landed1 } = turn1();
    const s = landed1.state;
    expect(mechEvents(landed1.events).filter((e) => e.by === DEBT && e.ev === "letGo").map((e) => e.n)).toEqual([1]);
    expect(ownerLines(landed1.events)).toBe(1);
    expect(bailiffOf(s, "flip")).toBeUndefined();
    expect(bailiffOf(s, "spin")).toBeDefined();
    const d = debtIn(STAIR, s);
    expect(d.owed.map((x) => x.id)).toEqual([2]);
    expect(d.letGo).toEqual([1]);
    expect(d.seen).toEqual(["hatTrick"]);
    expect(foesOf(STAIR, s, "page_sister_a")).toEqual([]);
    expect(foesOf(STAIR, s, "page_sister_b")[0]!.hp).toBe(23);
    expect(lineIn(STAIR, s).cards).toEqual([]);
  });

  it("turn 2: Frontside 180, the 540 and a Boardslide show 56 on Sister B, a 720; landed, it lets the Carver's debt go and wins the fight with no cut", () => {
    const s1 = turn1().landed1.state;
    const hpBefore = s1.run.hp;
    const t2 = playAll(STAIR, plantHand(STAIR, s1, ["frontside_180", "five_forty", "boardslide", "ollie", "brace"]), ["frontside_180", "five_forty", "boardslide"]);
    const v2 = viewOf(STAIR, t2);
    expect(v2.bar).toEqual({ spin: 4, grind: 1, hands: 0, flip: 0 });
    expect(v2.points.tricks).toBe(14);
    const sisterB = foesOf(STAIR, t2, "page_sister_b")[0]!;
    const onB = v2.lands.find((l) => l.foe === sisterB.uid)!;
    expect([onB.landing.seven20, onB.landing.deals, onB.letsGo]).toEqual([true, 56, 1]);
    const r = endTurn(STAIR, t2, `land:${sisterB.uid}`);
    expect(mechEvents(r.events).filter((e) => e.by === DEBT && e.ev === "letGo").map((e) => e.n)).toEqual([2]);
    expect(ownerLines(r.events)).toBe(1);
    expect(r.state.run.lastEncounter?.result).toBe("victory");
    expect([r.state.run.hp, r.state.run.maxHp]).toEqual([hpBefore, game.content.economy.maxHp]);
  });
});

// ---- 7.2 ------------------------------------------------------------------------------------------------------------------

/** 7.2's foe: one of 260 health whose intent is a hit of 11, at a bowl (a spin spot), in Act 3. */
const BIG = pageFoe("page_big", "Big Foe", 260, "keepers", [move("Swing", hit(11))]);
const BOWL = onPage("a3-boss", [BIG], "bowl", ["spin"]);

/** Turn 1 of 7.2: the fight as it opens, the line built, and the foe. */
const bowl1 = once(() => {
  const opening = fightOf(BOWL, fight("a3-boss"), [...STARTER, "five_forty", "kick_turn", "wind_up", "three_sixty"], { seed: SEED, act: 3 });
  const t1 = playAll(BOWL, plantHand(BOWL, opening, ["five_forty", "kick_turn", "ollie", "brace", "boneless"]), ["five_forty", "kick_turn"]);
  return { opening, t1, big: foesOf(BOWL, t1, "page_big")[0]! };
});

describe("7.2, a ride, a wipe-out and a 720 at a bowl", () => {
  it("promise 29: turn 1's 13 with four spins shows 60 at the bowl's curve, and riding on shows the wipe-out's price: 14 in all, two energy next turn", () => {
    const { t1, big } = bowl1();
    const v = viewOf(BOWL, t1);
    expect(v.bar.spin).toBe(4);
    expect(v.lands.find((l) => l.foe === big.uid)!.landing.deals).toBe(60);
    expect([v.ride.takes, v.ride.wipeOut, v.ride.grip]).toEqual([14, true, 0]);
  });

  it("promise 8: she rides, pays 14 and wipes out, and the line is kept: turn 2 on two energy builds seven spins and 21 that show 140", () => {
    const { opening, t1, big } = bowl1();
    const rode = endTurn(BOWL, t1, "ride").state;
    expect(opening.run.hp - rode.run.hp).toBe(14);
    expect(lineIn(BOWL, rode).trickPoints).toBe(13);
    expect(read(BOWL, rode).enc.player.energy).toBe(2);
    const t2 = playAll(BOWL, plantHand(BOWL, rode, ["wind_up", "three_sixty", "ollie", "brace", "ollie"]), ["wind_up", "three_sixty"]);
    const v = viewOf(BOWL, t2);
    expect([v.bar.spin, v.points.tricks]).toEqual([7, 21]);
    expect(v.lands.find((l) => l.foe === big.uid)!.landing.deals).toBe(140);
  });
});

// ---- 7.3 ------------------------------------------------------------------------------------------------------------------

/** 7.3's foes on a floor in Act 2: a sergeant of 70 who hits 9 and a trooper of 30 who hits 6. */
const SERGEANT = pageFoe("page_sergeant", "Sergeant", 70, "conscripts", [move("Shot", hit(9))]);
const TROOPER = pageFoe("page_trooper", "Trooper", 30, "conscripts", [move("Shot", hit(6))]);
const FLOOR = onPage("a2-gap", [SERGEANT, TROOPER], "floor", ["spin"]);

/** Turn 1 of 7.3: the line built. */
const floor1 = once(() => {
  const opening = fightOf(FLOOR, fight("a2-gap"), [...STARTER, "hang_on", "indy", "tail_grab", "madonna"], { seed: SEED, act: 2 });
  return playAll(FLOOR, plantHand(FLOOR, opening, ["hang_on", "indy", "ollie", "brace", "boneless"]), ["hang_on", "indy"]);
});

describe("7.3, Dead Hang and its bill on a floor", () => {
  it("promise 14: four Hands lead, and Ride on shows their 15 with a Grip spent and Dead Hang holding the closing-in 2", () => {
    const v = viewOf(FLOOR, floor1());
    expect([v.points.tricks, v.bar.hands, v.grip, v.lead]).toEqual([13, 4, 4, "hands"]);
    expect([v.ride.takes, v.ride.grip, v.ride.godTrick, v.ride.held]).toEqual([15, 1, "deadHang", 2]);
  });

  it("promise 14: turn 2 holds 2 and builds 26; Land shows 26 with the held 2 landing on her, and Ride on shows 11 with 6 held", () => {
    const rode = endTurn(FLOOR, floor1(), "ride").state;
    expect(lineIn(FLOOR, rode).held).toBe(2);
    const t2 = playAll(FLOOR, plantHand(FLOOR, rode, ["tail_grab", "madonna", "ollie", "brace", "boneless"]), ["tail_grab", "madonna"]);
    const v = viewOf(FLOOR, t2);
    expect([v.points.tricks, v.bar.hands, v.bar.grind, v.grip]).toEqual([26, 5, 1, 5]);
    const sergeant = foesOf(FLOOR, t2, "page_sergeant")[0]!;
    const onSergeant = v.lands.find((l) => l.foe === sergeant.uid)!;
    expect([onSergeant.landing.deals, onSergeant.landing.heldLands]).toEqual([26, 2]);
    expect([v.ride.takes, v.ride.held]).toEqual([11, 6]);
  });
});
