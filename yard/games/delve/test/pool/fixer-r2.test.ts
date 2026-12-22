// A3 r2 fixer (run/results/A3/r2/p0/referee.md, section 6): each finding the referee marked of the gate, held by a test
// that fails without its mend.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "../../../../packages/core/src/index.ts";
type StepOk = Extract<ReturnType<typeof step>, { readonly ok: true }>;
import { cloneState, endTurnThroughEnemyTurn, legalAction, mechCardText, observe, step } from "../../../../packages/core/src/index.ts";
import { encounterState, evaluate, makeBot, parseFlags, publicModel, simIn } from "../../../../packages/sim/src/index.ts";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import { measuringRung } from "../../../../harness/jobs/ladder.ts";
import { shaped } from "../../../../packages/discover/src/shape.ts";
import { game } from "../../content/index.ts";
import { fightId } from "../../content/fights.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import { standPairs } from "../../mechanics/course/row.ts";
import { climbed } from "../../mechanics/course/ops/noise.ts";
import type { NoiseFight } from "../../mechanics/noise/index.ts";
import type { CourseState, HandCard } from "../../mechanics/types.ts";
import { COURSE, NOISE } from "../../mechanics/types.ts";
import { KEEPSAKES } from "../../content/keepsakes/index.ts";
import { ROAD_POOL } from "../../content/pool/skeleton.ts";
import { BEST_DECKS } from "../../players/decks.ts";
import { censusRoutes } from "../../players/census.ts";
import { keepsakeId } from "../../mechanics/course/keepsakes.ts";

/** One step of the pack, which must be taken. */
function taken(s: GameState, key: string): StepOk {
  const r = step(game, s, legalAction(game, s, key)!.action, { events: true });
  if (!r.ok) throw new Error(`step ${key} refused`);
  return r;
}

describe("F1: the turn search lays Temper and the Anvil together (LN90)", () => {
  const hand = (cards: readonly [string, HandCard["kind"]][]): HandCard[] => cards.map(([card, kind], uid) => ({ uid, card, width: 1, tier: 1, kind, digs: 0 }));

  it("seeds every two things that stay on the course side by side, in both orders, and no pair with a card that leaves", () => {
    const v = { len: 5, free: [true, true, true, true, true], face: null, hand: hand([["anvil", "stands"], ["temper", "spike"], ["pick", "edge"], ["brace", "move"]]) };
    expect(standPairs(v)).toEqual([
      [{ uid: 0, at: 0 }, { uid: 1, at: 1 }],
      [{ uid: 1, at: 0 }, { uid: 0, at: 1 }],
    ]);
  });

  it("skips a block that is taken", () => {
    const v = { len: 4, free: [false, true, false, true], face: null, hand: hand([["anvil", "stands"], ["temper", "spike"]]) };
    expect(standPairs(v)).toEqual([
      [{ uid: 0, at: 1 }, { uid: 1, at: 3 }],
      [{ uid: 1, at: 1 }, { uid: 0, at: 3 }],
    ]);
  });

  // The routes measure's own fights (packages/discover/src/shape.ts: every foe's health ten times, so a fight lasts):
  // the starter with Temper and the Anvil, on the Hall's first boss, each first hand that holds both and two edges. The
  // search grows a row a card at a time under a beam of ten, which the one-card rows of a Pick and a Chisel at each of
  // five blocks filled; the Anvil alone and Temper alone add nothing, so the row that holds both was never grown, and the
  // routes measure read Temper dead with 98 partners tried. Without the pair seeds the pilot laid both in 0 of 128 such
  // hands; with them in all. A4 r2 (2026-12-18; LN456): the Anvil lifts the edges to its right itself and Temper counts
  // the edges, so each pays alone and laying both is no longer the only row that pays: with a Mattock in hand the pilot
  // lays Temper, the Mattock and a Pick off the face (seeds 3 and 5). The pair seeds still put both down where the row
  // holds them and two one-block edges.
  it("the routes measure's pilot lays Temper in every hand that holds it, the Anvil and two edges, and the Anvil beside it in most", () => {
    const stressed = shaped(game, { masks: [], stress: 10 });
    const deck = ["pick", "pick", "pick", "mattock", "chisel", "brace", "brace", "brace", "wall", "lamp", "rubble", "temper", "anvil"].map((k) => ({ card: kindId(k as KindKey), upgraded: false, tier: 1 }));
    const missed: number[] = [];
    const both: number[] = [];
    let met = 0;
    for (let sd = 1; met < 6 && sd < 200; sd++) {
      const s = encounterState(stressed, { caseId: fightId(13), difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 700 }, sd);
      const hand = s.screen.screen === "encounter" ? s.screen.enc.piles.hand.map((h) => s.run.deck[h.uid]!.card.replace(/^delve_/, "")) : [];
      if (!hand.includes("anvil") || !hand.includes("temper") || hand.filter((k) => ["pick", "chisel", "mattock"].includes(k)).length < 2) continue;
      met++;
      const bot = makeBot(stressed, { bot: "t2" });
      bot.reset();
      const key = bot.decide(observe(stressed, s), publicModel(stressed, s)).key;
      const laid = key.slice("endTurn:".length).split(",").filter((x) => x !== "").map((x) => s.run.deck[Number(x.split("@")[0]) as CardUid]!.card);
      if (!laid.includes(kindId("temper"))) missed.push(sd);
      if (laid.includes(kindId("anvil")) && laid.includes(kindId("temper"))) both.push(sd);
    }
    expect([met, missed, both.length >= 4]).toEqual([6, [], true]);
  }, 120_000);
});

// ---- F3 (LN291): a foe the noise woke, left alone, grows to meet a wall --------------------------------------------------

/** The meadow's fight `fight` cut to its first foe, marked as one the noise woke, with a top-metal drystone wall standing. */
function aloneBehindWall(fight: number): GameState {
  const s = cloneState(encounterState(game, { caseId: fightId(fight), difficulty: "hard", soured: false, deck: ["wall", "brace", "brace", "brace", "brace", "brace"].map((k) => ({ card: kindId(k as KindKey), upgraded: false, tier: 4 })), relics: [], flags: [], hp: 70 }, 1));
  if (s.screen.screen !== "encounter") throw new Error("not a fight");
  const enc = s.screen.enc;
  enc.enemies = enc.enemies.slice(0, 1);
  const foe = enc.enemies[0]!;
  (enc.mech![NOISE] as unknown as NoiseFight).came = [{ uid: foe.uid, level: 1 }];
  const wall = Object.values(s.run.deck).find((d) => d.card === kindId("wall"))!.uid;
  enc.piles.hand = enc.piles.hand.filter((h) => h.uid !== wall);
  enc.piles.unseen = enc.piles.unseen.filter((u) => u !== wall);
  enc.piles.exhausted = [...enc.piles.exhausted, wall];
  (enc.mech![COURSE] as unknown as CourseState).built.push({ uid: wall, card: kindId("wall"), tier: 4, at: 0, width: 1, health: 48, flat: false, n: 0 });
  return s;
}

describe("F3 (LN291): while only foes the noise woke stand, each grows bolder every turn", () => {
  it("a lone arrival gains Rise 1, then 2, then 3 at each turn's start", () => {
    let s = aloneBehindWall(5);
    const rises: number[] = [];
    for (let t = 0; t < 4 && s.screen.screen === "encounter"; t++) {
      const before = s.screen.screen === "encounter" ? (s.screen.enc.enemies[0]!.statuses as Record<string, number>)["rise"] ?? 0 : 0;
      s = taken(s, "endTurn:").state;
      if (s.screen.screen === "encounter") rises.push(((s.screen.enc.enemies[0]!.statuses as Record<string, number>)["rise"] ?? 0) - before);
    }
    // Each turn adds its own step to whatever Rise the foe's own moves give it; the steps rise 1, 2, 3, 4.
    expect(rises.map((r, i) => r >= i + 1)).toEqual([true, true, true, true]);
  });

  it("a wall that mends 24 a Work no longer holds a lone foe off for ever: Wren, laying nothing, falls within 30 turns", () => {
    let s = aloneBehindWall(5);
    for (let t = 0; t < 30 && s.screen.screen === "encounter"; t++) s = taken(s, "endTurn:").state;
    expect(s.screen.screen === "encounter" ? "still fighting" : s.run.lastEncounter?.result).toBe("loss");
  });
});

// ---- F4: Deep Echo's fires climb, so the dark's marks no longer double every Work --------------------------------------

describe("F4: Deep Echo's count climbs (the referee's loop probe)", () => {
  it("each fire more needs one more mark than the last", () => {
    expect(Array.from({ length: 11 }, (_, n) => climbed(n))).toEqual([0, 1, 1, 2, 2, 2, 3, 3, 3, 3, 4]);
  });

  it("Deep Echo, Read the Grain and a Pick on the face, every Work, on a seam that never empties: the marks grow, and never double past the fourth Work", () => {
    const order = ["echo", "grain", "pick"] as const;
    let s = encounterState(game, { caseId: fightId(5), difficulty: "regular", soured: false, deck: order.map((k) => ({ card: kindId(k), upgraded: false, tier: 1 })), relics: [], flags: [], hp: 99_999 }, 1) as GameState;
    const marks: number[] = [];
    for (let turn = 0; turn < 16 && s.screen.screen === "encounter"; turn++) {
      const enc = s.screen.enc;
      const course = enc.mech![COURSE] as unknown as CourseState;
      const len = course.len;
      // 2026-12-22: Dowsing kept the seam in ore; no card that fires every Work puts any in it now.
      course.seam.ore = 99;
      const used = new Set<number>();
      const lay = order.flatMap((k, i) => {
        const h = enc.piles.hand.find((x) => s.run.deck[x.uid]!.card === kindId(k) && !used.has(x.uid));
        if (h === undefined) return [];
        used.add(h.uid);
        return [`${h.uid}@${i === order.length - 1 ? len - 1 : i}`];
      });
      s = taken(s, `endTurn:${lay.join(",")}`).state;
      if (s.screen.screen === "encounter") marks.push((s.screen.enc.mech![NOISE] as unknown as NoiseFight).marks);
    }
    // Before the climb: 1, 2, 4, 9, 18, 36, 73, 146, 292, 585 (the referee's probe).
    expect(marks.length).toBe(16);
    expect(marks.slice(4).every((m, i) => m < 2 * marks[i + 3]!)).toBe(true);
    expect(marks.at(-1)!).toBeLessThan(200);
  });
});

// ---- F7 (LN362, LN340): eleven boss keepsakes -------------------------------------------------------------------------

describe("F7: the boss keepsakes are eleven, so none can be counted on (LN362)", () => {
  it("the pack offers eleven boss keepsakes", () => {
    expect(KEEPSAKES.filter((r) => r.rarity === "boss").length).toBe(11);
  });

  it("Frost Wedge: as Wren's turn starts every foe with Cracks gains half its Cracks again, and every Work rings once", () => {
    const s0 = encounterState(game, { caseId: fightId(5), difficulty: "hard", soured: false, deck: ["brace", "brace", "brace", "brace", "brace", "brace"].map((k) => ({ card: kindId(k as KindKey), upgraded: false, tier: 1 })), relics: [keepsakeId("frostwedge") as never], flags: [], hp: 999 }, 1) as GameState;
    const s = cloneState(s0);
    if (s.screen.screen !== "encounter") throw new Error("not a fight");
    const foe = s.screen.enc.enemies[0]!;
    (foe.statuses as Record<string, number>)["cracks"] = 9;
    const r = taken(s, "endTurn:");
    const after = r.state.screen.screen === "encounter" ? r.state.screen.enc.enemies.find((e) => e.uid === foe.uid) : undefined;
    // Cracks never fall (L122): 9, and half of it again as the next turn starts.
    expect((after?.statuses as Record<string, number> | undefined)?.["cracks"]).toBe(9 + 4);
    expect((r.state.screen.screen === "encounter" ? (r.state.screen.enc.mech![NOISE] as unknown as NoiseFight).heard : 0) > 0).toBe(true);
  });
});

// ---- F8 (L52): a card's face says what it does under the keepsakes the run holds ----------------------------------------

describe("F8: the keepsakes that change a card change its face, and Mossy Cairn's open face is dug", () => {
  const face = (key: string, held: readonly string[]): string => mechCardText(game, game.content.cards[kindId(key as KindKey)]!, 1, held.map((k) => keepsakeId(k as never)))!;

  // A4 r2 (2026-12-18; LN449, LN456): no face says "worked"; under Keld's Stamp a Pick says the next tier's hit.
  it("Keld's Stamp: a Pick's face says the hit of the tier it fires at and no longer says it digs", () => {
    expect([face("pick", []).includes("digs"), face("pick", ["stamp"]).includes("digs"), face("pick", ["stamp"]).includes("worked")]).toEqual([true, false, false]);
    expect([face("pick", []).startsWith("Edge. Hit the front foe for 5."), face("pick", ["stamp"]).startsWith("Edge. Hit the front foe for 8.")]).toEqual([true, true]);
  });

  it("Mason's Plumb: Raise the Fold's face counts from one other wall", () => {
    expect([face("fold", []).includes("with two other walls"), face("fold", ["masonplumb"]).includes("with one other wall,")]).toEqual([true, true]);
  });

  it("Dovetail Gauge: Set the Foot's face says it counts as two Cairns", () => {
    expect([face("foot", []).includes("as a Cairn standing"), face("foot", ["dovetail"]).includes("as two Cairns standing")]).toEqual([true, true]);
  });

  it("the run's observation reads the deck's faces with the keepsakes held", () => {
    const s = encounterState(game, { caseId: fightId(1), difficulty: "regular", soured: false, deck: ["pick", "brace"].map((k) => ({ card: kindId(k as KindKey), upgraded: false, tier: 1 })), relics: [keepsakeId("stamp") as never], flags: [], hp: 70 }, 1) as GameState;
    const said = JSON.stringify(observe(game, s));
    expect([said.includes("Hit the front foe for 8. Width 1."), said.includes("Hit the front foe for 5. On the seam's face"), said.includes("worked")]).toEqual([true, false, false]);
  });

  it("Mossy Cairn: a Cairn standing on the last block digs the seam at every Work", () => {
    const dug = (relics: readonly string[]): number => {
      let s = cloneState(encounterState(game, { caseId: fightId(1), difficulty: "regular", soured: false, deck: ["cairn", "brace", "brace", "brace", "brace", "brace"].map((k) => ({ card: kindId(k as KindKey), upgraded: false, tier: 1 })), relics: relics.map((k) => keepsakeId(k as never) as never), flags: [], hp: 999 }, 1)) as GameState;
      if (s.screen.screen !== "encounter") throw new Error("not a fight");
      const enc = s.screen.enc;
      const c = enc.mech![COURSE] as unknown as CourseState;
      const uid = Object.values(s.run.deck).find((d) => d.card === kindId("cairn"))!.uid;
      enc.piles.hand = enc.piles.hand.filter((h) => h.uid !== uid);
      enc.piles.unseen = enc.piles.unseen.filter((u) => u !== uid);
      enc.piles.exhausted = [...enc.piles.exhausted, uid];
      c.built.push({ uid, card: kindId("cairn"), tier: 1, at: c.len - 1, width: 1, health: 0, flat: false, n: 0 });
      s = taken(s, "endTurn:").state;
      return s.screen.screen === "encounter" ? (s.screen.enc.mech![COURSE] as unknown as CourseState).dug : -1;
    };
    expect([dug([]), dug(["mossy"]) > 0]).toEqual([0, true]);
  });
});

// ---- F11: the roads' partner lists are the cards that feed their counts --------------------------------------------------

describe("F11: the edge road reads the Anvil, and Ore Cart is no partner of Burst the Vein", () => {
  it("the Anvil is Temper's partner, in the smith's best deck and in the edge road's census deck", () => {
    expect([ROAD_POOL.edge.partners.includes("anvil" as never), BEST_DECKS.edge.cards.includes("anvil"), censusRoutes.find((r) => r.id === "edge")!.cards.includes(kindId("anvil"))]).toEqual([true, true, true]);
  });

  it("Ore Cart's ore counts as no ore beyond the seam's own, so it is no partner of Burst the Vein", () => {
    expect(ROAD_POOL.lode.partners.includes("cart" as never)).toBe(false);
  });
});

// ---- LN291's root: an open state ranked above the win ---------------------------------------------------------------

/**
 * The fire census's T2 run that never ended (A3 r2, Regular dev seed 1002124): the Lake Serpent at 201 health behind a
 * drystone wall, the census's T2 laying Shim and Braces for a hundred turns with three Picks in hand. Its turn 60, saved.
 */
const farm = (): { readonly row: readonly string[]; readonly state: GameState } => JSON.parse(readFileSync(new URL("../fixtures/a3r2-serpent-farm.json", import.meta.url), "utf8"));

describe("LN291 (F3): the turn search takes the win over an open state whose worth is the fight yet to come", () => {
  // Before the mend the measuring player laid Shim and two Braces here too; a Chisel and two Picks fell the Serpent.
  it("where the census's T2 laid Shim and two Braces at the Serpent's 201 health, the measuring player lays a row that fells it", () => {
    const { row, state } = farm();
    expect(row).toEqual(["shim", "brace", "brace"]);
    const flags = measuringRung(readManifest("delve"))!.flags.map((f) => (f.startsWith("games/") ? fileURLToPath(new URL(`../../../../${f}`, import.meta.url)) : f));
    const bot = makeBot(game, parseFlags(["--game", "delve", ...flags]).spec);
    bot.reset();
    const key = bot.decide(observe(game, state), publicModel(game, state)).key;
    const after = taken(state, key).state;
    expect(after.screen.screen).not.toBe("encounter");
    expect(after.run.lastEncounter?.result).toBe("victory");
  }, 120_000);

  it("a won leaf is worth more than the open leaf of the same turn with as much health", () => {
    const { state } = farm();
    const open = simIn(game, cloneState(state));
    const won = simIn(game, cloneState(state));
    const s = state.screen.screen === "encounter" ? state.screen.enc : null;
    const picks = (s?.piles.hand ?? []).filter((h) => state.run.deck[h.uid]!.card === kindId("pick")).map((h) => h.uid);
    endTurnThroughEnemyTurn(open, "13@1,6@2,8@4");
    endTurnThroughEnemyTurn(won, picks.map((u, i) => `${u}@${[1, 2, 4][i]}`).join(","));
    expect(won.enc.outcome).toBe("victory");
    expect(evaluate(won)).toBeGreaterThan(evaluate(open));
  });
});
