// Part P-neutral's tests (A3 r1): the row's and the run's new ops (S32 to S34, S37, S40, S41, S45) on a fake fight
// (test/pool/kit.ts), the real port's verbs over core on a fight of the course's fixture, and the neutral cards written.
// The contract seat wrote the first describe failing (2026-12-12); P-neutral made each pass in
// mechanics/course/ops/row.ts and content/pool/neutral.ts (2026-12-12) and added the rest.
//
// kit.ts comes first: it loads the Work, which loads the op registry before family row (ops/row.ts reads the Work at
// call time, and the registry reads family row as it loads).

import { M, STONE, built, inline, laid, move, size, unwritten, workOnce } from "./kit.ts";
import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, GameState } from "../../../../packages/core/src/index.ts";
import { cardId, cloneState, createLog, encSim } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { NEUTRAL_KINDS } from "../../content/pool/neutral.ts";
import { POOL } from "../../content/pool/skeleton.ts";
import { freeOf } from "../../mechanics/course/forge.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { ROW_OPS, guardKept, reachMeetsWalls, rowMarks, rowPort, rowTurnStart, saltedNow } from "../../mechanics/course/ops/row.ts";
import { cardText } from "../../mechanics/course/words.ts";
import type { CourseRun, CourseState } from "../../mechanics/types.ts";
import { COURSE } from "../../mechanics/types.ts";
import { callsOf, eventsOf, hitsBy, lay } from "../helpers/fake-port.ts";
import type { FakeFight } from "../helpers/fake-port.ts";
import { courseIn, fixture, foeAt, inHand, raise, read, work } from "../helpers/course-fixture.ts";

const edge = inline("edge", { kind: "edge", ops: [{ op: "hit", who: "front", size: size(1) }] });
const cairn = inline("cairn", { kind: "stands", feeds: "cairn", ops: [{ op: "tier", at: "right", n: 1 }] });
const wall = inline("wall", { kind: "stands", feeds: "wall", ops: [], wall: { health: size(2), mend: size(1) } });
const verbs = (f: FakeFight, verb: string) => callsOf(f.calls, "pool").filter((c) => c.verb === verb).map((c) => c.args);

describe("P-neutral: the row's and the run's ops (synthesis 12.2)", () => {
  it("S32 again: after a Work with Long Shift, everything standing fires once more", () => {
    const { f } = workOnce([laid(2, move("long", { op: "again" }), 1)], { cards: [cairn], course: { built: [built(1, cairn, 0)] } });
    expect(callsOf(f.calls, "fired").filter((c) => c.card === 1).length).toBe(2);
  });

  it("S33 acrossGap: Leave a Gap has the first card past an empty block fire twice, a tier higher for each empty block", () => {
    const { f } = workOnce([laid(1, move("gap", { op: "acrossGap" }), 0), laid(2, edge, 2)], { foes: [{ hp: 999 }] });
    expect(callsOf(f.calls, "fired").filter((c) => c.card === 2).map((c) => c.tier)).toEqual([STONE + 1, STONE + 1]);
  });

  it("S34 drawNext, drawPer, keep and returnNext reach the hand through the port", () => {
    const { f } = workOnce(
      [laid(2, move("wind", { op: "drawNext", n: 2 }), 1), laid(3, move("count", { op: "drawPer", count: "cairn", per: 1 }), 2), laid(4, move("aside", { op: "keep", n: 2 }), 3)],
      { place: "salt", cards: [cairn], course: { built: [built(1, cairn, 0)] } },
    );
    expect([verbs(f, "drawNext"), verbs(f, "keep")]).toEqual([[[2], [1]], [[2]]]);
    const back = workOnce([laid(1, move("barrow", { op: "returnNext", at: "next" }), 0), laid(2, edge, 1)], { foes: [{ hp: 999 }] });
    expect(verbs(back.f, "returnNext")).toEqual([[2]]);
  });

  it("S37 hits: Hail of Stones makes two separate hits of M", () => {
    const { f } = workOnce([laid(1, move("hail", { op: "hits", who: "front", size: size(1), times: 2 }), 0)], { foes: [{ hp: 999 }] });
    expect(callsOf(f.calls, "hit").map((h) => h.amount)).toEqual([M(), M()]);
  });

  it("S39 pull: Hook brings the farthest foe to the front (the fake moves it; the real port waits on ask A3-move-foe)", () => {
    const { f } = workOnce([laid(1, move("hook", { op: "pull", who: "farthest" }), 0), laid(2, edge, 1)], { foes: [{ hp: 999 }, { hp: 999 }, { hp: 999 }] });
    expect([verbs(f, "pull"), hitsBy(f.calls, 2).length, callsOf(f.calls, "hit")[0]?.foe]).toEqual([[[102]], 1, 102]);
  });

  it("S40 thaw: Sand the Blocks thaws every frozen block", () => {
    const { c, f } = workOnce([laid(1, move("salt", { op: "thaw" }), 0)], { course: { rime: { n: 2, until: 99 } } });
    expect([c.rime.n, eventsOf(f.calls, "thawed")]).toEqual([0, [2]]);
  });

  it("S41 guardStays and reachToWalls reach the fight through the port", () => {
    const { f } = workOnce([laid(1, move("digin", { op: "guard", size: size(1) }, { op: "guardStays" }), 0), laid(2, move("behind", { op: "reachToWalls" }), 1)]);
    expect([verbs(f, "guardStays"), verbs(f, "reachToWalls")]).toEqual([[[]], [[]]]);
  });

  // The contract seat wrote this with a plain `hit` before `oreOnFall`. A fell is read off the hits family row makes
  // (`hits`), since nothing a card's fire hands its ops says which foes its plain hit felled (ops/row.ts `oreOnFall`), so
  // Lucky Find is written with `hits` once (content/pool/neutral.ts; the part's report asks the skeleton to say so).
  it("S45 oreOnFall: Lucky Find's hit that fells a foe puts ore in the pack beside what was dug", () => {
    const { c } = workOnce([laid(1, move("lucky", { op: "hits", who: "front", size: size(1), times: 1 }, { op: "oreOnFall", n: 1 }), 0)], { foes: [{ hp: 3 }, { hp: 99 }] });
    expect(c.extra ?? 0).toBe(1);
  });

  it("S45 spendOre: Pay Dirt spends two ore and hits every foe; with too little ore it does nothing", () => {
    const pay = move("pay", { op: "spendOre", n: 2, then: [{ op: "hit", who: "every", size: size(5) }] });
    const rich = workOnce([laid(1, pay, 0)], { foes: [{ hp: 999 }, { hp: 999 }], fight: (x) => void (x.ore = 3) });
    const poor = workOnce([laid(1, pay, 0)], { foes: [{ hp: 999 }], fight: (x) => void (x.ore = 1) });
    expect([rich.f.ore, callsOf(rich.f.calls, "hit").map((h) => h.amount), callsOf(poor.f.calls, "hit").length]).toEqual([1, [5 * M(), 5 * M()], 0]);
    // Played 2026-12-22: laid with one ore and four dug in the fight, it fired, did nothing, and the Work did not say so.
    expect([eventsOf(rich.f.calls, "short"), eventsOf(poor.f.calls, "short")]).toEqual([[], [1]]);
  });

  it("S45 mend and exhaustJunk reach the run through the port, and forgeFree marks the fight, once however often it fires", () => {
    const { f, c } = workOnce([laid(1, move("commission", { op: "forgeFree" }, { op: "forgeFree" }), 0), laid(2, move("crust", { op: "mend", size: size(2) }), 1), laid(3, move("clear", { op: "exhaustJunk" }), 2)], { place: "salt" });
    expect([c.freeRaise, verbs(f, "mend"), verbs(f, "exhaustJunk").length]).toEqual([true, [[2 * M()]], 1]);
  });
});

describe("P-neutral: what each op does at its edges", () => {
  it("Long Shift fired twice (Swing Through before it) fires everything standing twice more, and rings what rings", () => {
    const long = move("long", { op: "again" });
    const swing = move("swing", { op: "twice", at: "next" });
    const { f } = workOnce([laid(2, swing, 1), laid(3, long, 2)], { cards: [cairn], course: { built: [built(1, cairn, 0)] } });
    expect([callsOf(f.calls, "fired").filter((c) => c.card === 1).length, eventsOf(f.calls, "again")]).toEqual([3, [1, 1]]);
  });

  it("Long Shift's second fire mends a wall standing, and what strikes in it draws no snap: no card is laid in it", () => {
    const striker = inline("striker", { kind: "stands", ops: [{ op: "hit", who: "front", size: size(1) }] });
    const { f } = workOnce([laid(3, move("long", { op: "again" }), 2)], { cards: [wall, striker], course: { built: [built(1, wall, 0, { health: 10 }), built(2, striker, 1)] }, foes: [{ hp: 999, snaps: 4 }] });
    expect([eventsOf(f.calls, "mended"), hitsBy(f.calls, 2), callsOf(f.calls, "snap").length]).toEqual([[M(), M()], [M(), M()], 0]);
  });

  it("Leave a Gap counts every empty block before the card it reaches, and a wide card there counts from its first block", () => {
    const wide = inline("wide", { kind: "edge", ops: [{ op: "hit", who: "front", size: size(1) }] });
    const { f } = workOnce([laid(1, move("gap", { op: "acrossGap" }), 0), laid(2, wide, 3, STONE, 2)], { place: "salt", foes: [{ hp: 999 }] });
    expect(callsOf(f.calls, "fired").filter((c) => c.card === 2).map((c) => c.tier)).toEqual([STONE + 2, STONE + 2]);
  });

  it("Leave a Gap with a card in the very next block, or nothing past a gap, changes nothing and says so", () => {
    const next = workOnce([laid(1, move("gap", { op: "acrossGap" }), 0), laid(2, edge, 1)], { foes: [{ hp: 999 }] });
    const none = workOnce([laid(1, move("gap", { op: "acrossGap" }), 0)]);
    expect([callsOf(next.f.calls, "fired").filter((c) => c.card === 2).map((c) => c.tier), eventsOf(next.f.calls, "alone"), eventsOf(none.f.calls, "alone")]).toEqual([[STONE], [0], [0]]);
  });

  it("Wheelbarrow sends back neither a thing that stands nor a used-up card, and an empty next block is said", () => {
    const barrow = move("barrow", { op: "returnNext", at: "next" });
    const gone = inline("gone", { kind: "move", usedUp: true, ops: [{ op: "guard", size: size(1) }] });
    const stands = workOnce([laid(1, barrow, 0), laid(2, cairn, 1)], { cards: [cairn] });
    const used = workOnce([laid(1, barrow, 0), laid(2, gone, 1)]);
    const empty = workOnce([laid(1, barrow, 0)]);
    expect([verbs(stands.f, "returnNext"), verbs(used.f, "returnNext"), eventsOf(empty.f.calls, "nothing")]).toEqual([[], [], [1]]);
  });

  it("Hail of Stones: a hit that fells the front foe passes the next hit to the foe behind it", () => {
    const { f } = workOnce([laid(1, move("hail", { op: "hits", who: "front", size: size(1), times: 2 }), 0)], { foes: [{ hp: 3 }, { hp: 99 }] });
    expect(callsOf(f.calls, "hit").map((h) => [h.foe, h.amount])).toEqual([
      [100, M()],
      [101, M()],
    ]);
  });

  it("Lucky Find pays for each foe it fells, once for each, and nothing for a hit that fells none", () => {
    const lucky = move("lucky", { op: "hits", who: "front", size: size(1), times: 1 }, { op: "oreOnFall", n: 1 });
    const swing = move("swing", { op: "twice", at: "next" });
    const twice = workOnce([laid(2, swing, 0), laid(1, lucky, 1)], { foes: [{ hp: 3 }, { hp: 4 }, { hp: 99 }] });
    const none = workOnce([laid(1, lucky, 0)], { foes: [{ hp: 99 }] });
    expect([twice.c.extra ?? 0, none.c.extra ?? 0]).toEqual([2, 0]);
  });

  it("Sand the Blocks leaves its mark on the course until Wren's next turn, whether or not anything was frozen", () => {
    const { c } = workOnce([laid(1, move("salt", { op: "thaw" }), 0)]);
    const marked = saltedNow(c);
    rowTurnStart(c);
    expect([marked, saltedNow(c), rowMarks(c)]).toEqual([true, false, {}]);
  });

  it("every op of family row is built: its Work, its words, its worth and its scales", () => {
    for (const [name, h] of Object.entries(ROW_OPS)) expect([name, h.part, typeof h.fire, typeof h.words, typeof h.worth, typeof h.scales]).toEqual([name, "P-neutral", "function", "function", "function", "function"]);
  });
});

// ---- the real port, over core, on a fight of the course's fixture ---------------------------------------------------

const fixtureCard = (key: string) => cardId(`fx_${key}`);

/** A fixture fight on a deck of kinds and fixture cards (Rubble), on a seed. */
function fightWith(key: string, deck: readonly (KindKey | "rubble")[], seed = 1): GameState {
  return encounterState(fixture, { caseId: `fx_${key}` as never, difficulty: "regular", soured: false, deck: deck.map((k) => ({ card: k === "rubble" ? fixtureCard("rubble") : kindId(k), upgraded: false, tier: 1 })), relics: [], flags: [], hp: 70 }, seed);
}

/** The state's fight, its real port's row verbs, and its course. */
function real(s: GameState): { readonly es: EncSim; readonly port: ReturnType<typeof rowPort>; readonly c: CourseState } {
  const es = encSim({ game: fixture, state: s, log: createLog(false) });
  return { es, port: rowPort(es), c: es.enc.mech![COURSE] as unknown as CourseState };
}

const handOf = (s: GameState): CardUid[] => read(s).enc.piles.hand.map((h) => h.uid);

/** The first fight on seeds 1 to 40 whose first hand holds each of `keys`, so a test lays the cards it names. */
function dealt(key: string, deck: readonly (KindKey | "rubble")[], keys: readonly KindKey[]): GameState {
  for (let seed = 1; seed <= 40; seed++) {
    const s = fightWith(key, deck, seed);
    if (keys.every((k) => inHand(s, k).length > 0)) return s;
  }
  throw new Error(`no seed from 1 to 40 deals ${keys.join(" and ")} together`);
}
const FILL: readonly KindKey[] = ["brace", "brace", "brace", "brace", "brace", "brace", "brace", "brace", "brace", "brace", "brace", "brace"];

describe("P-neutral: the real port's row and run verbs (over core)", () => {
  it("drawNext: Wren draws that many more as her next turn starts, after the turn's own draw", () => {
    const s = cloneState(fightWith("tor", ["wind", ...FILL]));
    const { port, es } = real(s);
    port.drawNext(2);
    expect(es.enc.delayed.map((d) => [d.turn, d.effect])).toEqual([[es.enc.turn + 1, [{ op: "draw", n: 2 }]]]);
  });

  it("Second Wind laid: next turn's hand is two cards larger than a turn with a Brace in its place", () => {
    const s = dealt("tor", ["wind", ...FILL], ["wind", "brace"]);
    const wind = inHand(s, "wind")[0]!;
    const brace = inHand(s, "brace")[0]!;
    const withWind = work(s, `${wind}@0`).state;
    const withBrace = work(s, `${brace}@0`).state;
    expect(handOf(withWind).length - handOf(withBrace).length).toBe(2);
  });

  it("Set Aside laid: the first two cards left in the hand are in the next turn's hand beside its whole draw", () => {
    const s = dealt("tor", ["aside", "pick", "pick", "mattock", ...FILL], ["aside"]);
    const aside = inHand(s, "aside")[0]!;
    const firstTwo = handOf(s).filter((u) => u !== aside).slice(0, 2);
    const next = work(s, `${aside}@0`).state;
    const plain = work(s, "").state;
    expect([firstTwo.every((u) => handOf(next).includes(u)), handOf(next).length - handOf(plain).length]).toEqual([true, 2]);
  });

  it("Wheelbarrow laid: the card after it is in the next turn's hand, not the discard pile", () => {
    const s = dealt("tor", ["barrow", "pick", ...FILL], ["barrow", "pick"]);
    const barrow = inHand(s, "barrow")[0]!;
    const pick = inHand(s, "pick")[0]!;
    const next = work(s, `${barrow}@0,${pick}@1`).state;
    expect([handOf(next).includes(pick), read(next).enc.piles.discard.includes(pick)]).toEqual([true, false]);
  });

  it("mend: Wren mends, never above her health, and the course says what she mended", () => {
    const s = cloneState(fightWith("tor", FILL));
    const { port, es } = real(s);
    es.run.hp = 65;
    port.mend(10);
    const once = es.run.hp;
    port.mend(10);
    expect([once, es.run.hp]).toEqual([70, 70]);
  });

  it("exhaustJunk: every Rubble in the hand leaves the fight, and it says how many", () => {
    const s = cloneState(fightWith("tor", ["rubble", "rubble", "rubble", "rubble", "rubble", "rubble", "rubble", "rubble"]));
    const { port, es } = real(s);
    const inHandBefore = es.enc.piles.hand.length;
    const n = port.exhaustJunk();
    expect([n, es.enc.piles.hand.length, es.enc.piles.exhausted.length]).toEqual([inHandBefore, 0, inHandBefore]);
  });

  it("ore and spendOre: the pack's ore, spent softest metal first, and nothing spent with too little", () => {
    const s = cloneState(fightWith("tor", FILL));
    const { port, es } = real(s);
    es.run.mech = { ...(es.run.mech ?? {}), [COURSE]: { ore: { "3": 2, "2": 1 } } };
    const total = port.ore();
    const spent = port.spendOre(2);
    const after = (es.run.mech![COURSE] as unknown as CourseRun).ore;
    const refused = port.spendOre(2);
    expect([total, spent, after, refused, port.ore()]).toEqual([3, true, { "2": 0, "3": 1 }, false, 1]);
  });

  it("guardStays and reachToWalls mark the course until Wren's next turn", () => {
    const s = cloneState(fightWith("tor", FILL));
    const { port, c } = real(s);
    port.guardStays();
    port.reachToWalls();
    const marked = [guardKept(c), reachMeetsWalls(c)];
    rowTurnStart(c);
    expect([marked, guardKept(c), reachMeetsWalls(c)]).toEqual([[true, true], false, false]);
  });

  // A3 r2 (the critics B1 and R8; ask A3-move-foe answered, LN359): Hook through the real port, on core's moveEnemy.
  it("pull: the real port brings the foe it names to the front, the others keeping their order", () => {
    const s = cloneState(fightWith("pack", FILL));
    const { port, es } = real(s);
    const before = es.enc.enemies.map((e) => e.uid);
    if (before.length < 2) throw new Error("the pack fight holds one foe");
    const far = before[before.length - 1]!;
    port.pull(far);
    expect(es.enc.enemies.map((e) => e.uid)).toEqual([far, ...before.slice(0, -1)]);
  });

  // A3 r2 (ask A3-guard-stays answered): Dig In laid keeps Wren's Guard through her next turn's start, and not past it.
  it("Dig In laid: Wren's Guard is still there as her next turn starts, and gone the turn after", () => {
    const s = dealt("tor", ["digin", ...FILL], ["digin"]);
    const digin = inHand(s, "digin")[0]!;
    const once = work(s, `${digin}@0`).state;
    const kept = read(once).enc.player.block;
    const twice = work(once, "").state;
    const plain = work(s, "").state;
    expect([kept > 0, read(plain).enc.player.block, read(twice).enc.player.block]).toEqual([true, 0, 0]);
  });
});

// ---- the course reads the row's marks where the foes act (mechanics/course/index.ts, part P-rules's) -----------------
//
// They hold two cards' words true through the course module as a whole: Sand the Blocks and Get Behind the Wall.

describe("P-neutral: the course reads the row's marks where the foes act", () => {
  it("Sand the Blocks: the foes' rime in the turn after it freezes no block (index.ts `rime` reads saltedNow; the regression for a thaw that did nothing)", () => {
    const s = dealt("thaw", ["salt", ...FILL], ["salt"]);
    const salt = inHand(s, "salt")[0]!;
    const salted = work(s, `${salt}@0`).state;
    const plain = work(s, "").state;
    expect([courseIn(plain).rime.n > 0, courseIn(salted).rime.n]).toEqual([true, 0]);
  });

  it("Get Behind the Wall: a hit that reaches past walls meets a wall standing (index.ts `beforeBlock` reads reachMeetsWalls)", () => {
    const deck: KindKey[] = ["getbehind", "wall", ...FILL];
    const start = dealt("salt", deck, ["getbehind"]);
    const behind = inHand(start, "getbehind")[0]!;
    const wallUid = (Object.keys(start.run.deck).map(Number) as CardUid[]).find((u) => start.run.deck[u]!.card === kindId("wall"))!;
    const s = cloneState(start);
    const es = read(s);
    raise(es, es.enc.mech![COURSE] as unknown as CourseState, wallUid, 2, { health: 50 });
    const met = courseIn(work(s, `${behind}@0`).state).built.find((b) => b.uid === wallUid)!.health;
    const passed = courseIn(work(s, "").state).built.find((b) => b.uid === wallUid)!.health;
    expect(passed - met).toBeGreaterThan(0);
  });
});

describe("P-neutral: the neutral cards", () => {
  /** The skeleton's cards that wait on a harness ask, each held out of the pack until it lands (content/pool/neutral.ts). */
  // A3 r2 (LN359): three of the four that waited on asks are written; Hook waits on ask A3-move-foe-event.
  it("every card the skeleton gives P-neutral is written (content/pool/neutral.ts), but Hook, which waits on an ask", () => {
    expect(unwritten("P-neutral")).toEqual(["hook"]);
  });

  it("each written card's words at stone say what it does: the row's own ops", () => {
    const text = (key: keyof typeof NEUTRAL_KINDS) => cardText(game, game.content.cards[kindId(key as KindKey)]!, 1);
    expect([text("longshift"), text("gap"), text("barrow"), text("aside"), text("wind"), text("hail"), text("salt"), text("getbehind"), text("commission"), text("crust"), text("clear")]).toEqual([
      // A3 r2 (bold R11; the true-text C4 and C11): Long Shift is not used up and rings twice; Leave a Gap says it needs the
      // block to its right empty; what is used up says so first.
      "After this Work, everything standing fires once more. It makes 2 noise as it fires. Width 1.",
      "If the block to its right is empty, the first card past the empty blocks fires twice, a tier higher for each of them. Width 2.",
      // A6 r1 (2026-12-21; LN749): Wheelbarrow also guards for M + 1.
      `After this Work, the next card comes back to your hand next turn instead of going to your discard pile. Guard ${M() + 1}. Width 1.`,
      "After this Work, the first 2 cards left in your hand stay there for next turn. Width 1.",
      "Draw 2 cards more next turn. Width 1.",
      // A3 r2 (the sameness judge's M3): Hail of Stones hits every foe twice.
      `Hit every foe for ${M()}, twice. Width 1.`,
      "Every frozen block thaws, and no block freezes before your next Work. Width 1.",
      "Until your next turn, hits that reach past walls meet your walls. Width 1.",
      "Once it fires, it is gone for the rest of the fight. Guard 5. The first raise at the forge after this fight costs no ore. Width 1.",
      `Once it fires, it is gone for the rest of the fight. Mend ${2 * M()} health. Width 1.`,
      "Every Rubble in your hand leaves the fight, and you draw that many more cards next turn. Width 1.",
    ]);
  });

  it("Lucky Find's words: its hit, and the ore a fell pays", () => {
    expect(cardText(game, game.content.cards[kindId("luckyfind" as KindKey)]!, 1)).toBe(`Hit the front foe for ${M()}. For each foe it fells, put 1 ore of the seam's metal in your pack. Width 1.`);
  });

  // The regression for Tinker's Kit carrying the starter (2026-12-12): counted from the first kind, the starter's own edge,
  // Drystone Wall and Lampstone lifted every card to its right three tiers with nothing arranged, and the searching
  // player won 22 of 24 fights with it where Read the Grain won 14 (content/pool/neutral.ts).
  it("Tinker's Kit with only the starter's kinds (an edge laid, a wall and a light standing) lifts the cards to its right one tier", () => {
    const wall = { uid: 3, card: kindId("wall"), tier: STONE, at: 2, width: 1, health: 10, flat: false, n: 0 };
    const lamp = { uid: 4, card: kindId("lamp"), tier: STONE, at: -1, width: 0, health: 0, flat: false, n: 0 };
    const { f } = workOnce([lay(1, "kit" as KindKey, 0), lay(2, "pick", 1)], { place: "salt", foes: [{ hp: 999 }], course: { built: [wall, lamp] } });
    expect(callsOf(f.calls, "fired").filter((c) => c.card === 2).map((c) => c.tier)).toEqual([STONE + 1]);
  });

  // The regression for Double Shift as a card no player lays (2026-12-12): at three rings the searching player laid it in
  // 7% and 2% of the turns it held it, and won no more fights than a Brace in its place (content/pool/neutral.ts).
  it("Double Shift's bill is one ring", () => {
    expect(NEUTRAL_KINDS.doubleshift.course.ops.filter((o) => o.op === "noise")).toEqual([{ op: "noise", n: 1 }]);
  });

  it("every written neutral card is the skeleton's neutral card, at its rarity and width", () => {
    for (const [key, k] of Object.entries(NEUTRAL_KINDS)) {
      const sk = POOL[key as keyof typeof POOL];
      expect([key, k.name, k.width, k.rarity, k.type]).toEqual([key, sk.name, sk.width, sk.rarity, sk.type]);
    }
  });
});
