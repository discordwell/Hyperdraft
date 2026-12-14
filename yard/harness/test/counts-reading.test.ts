// The reading of counts (sim counts.ts, read in checks/content/counts-read.ts) on two faults the third game's T5 met
// (harness unit HW-b): a count whose job is to pay money read as doing nothing (ask beast T5-count-money), and a count a
// card reads played before the cards that raise it (ask beast T5-noise-order), with the makers of a count a module
// shows only while its reader is in hand found by no probe (ask beast T4-gated-makers). Each on the scaffold's pack.

import { describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import type { ActionCardDef, CardFace, EncSim, Json, Mechanic, Op } from "../../packages/core/src/index.ts";
import { cardId, gainGold, loseHp } from "../../packages/core/src/index.ts";
import explained from "../checks/content/counts-explained.check.ts";
import { stokers, watchCount, withWatch } from "../plants/content/counts-base.ts";
import { game as scaffold } from "../scaffold/content/index.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root: "/nowhere", stamp: STAMP, workers: 0, plant: null };
const codes = (v: { readonly faults?: readonly { readonly code: string }[] }) => [...new Set((v.faults ?? []).map((f) => f.code))].sort();
const face = (effect: Op[]): CardFace => ({ cost: 1, keywords: [], effect });

describe("a count whose job is to pay money", () => {
  // The purse: cards fill it, and as each turn ends it pays the run that much money (the third game's won dare pays
  // prize money as its door judges it). Before the money move, taken away it changed nothing the reading compared.
  const PURSE = watchCount("purse", "Cards fill it; as each turn ends it pays me that much money.", { raisedBy: ["card"], loweredBy: [], does: [{ move: "pays", when: "turn-end" }] });
  function purseGame(): Game {
    const g = withWatch(scaffold as unknown as Game, [PURSE], [], stokers("purse"));
    const watch = g.rules.mechanics.risk!;
    const risk: Mechanic = {
      ...watch,
      hooks: { ...watch.hooks, turnEnd: (es: EncSim, s: Json) => void gainGold(es, (s as Record<string, number>)["purse"] ?? 0) },
      // Worth a little at the leaf, so the players fill it.
      value: (_es: EncSim, s: Json) => ((s as Record<string, number>)["purse"] ?? 0) * 0.5,
    };
    return { ...g, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, risk } } } as Game;
  }

  it("shows that it pays the run money at the turn's end, and passes", async () => {
    const v = await explained.run(purseGame(), ctx);
    expect(v.evidence).toMatch(/purse \(watch\.purse\): stood in \d+ fights, .*most pays the run money at the turn's end/);
    expect(codes(v), v.evidence).toEqual([]);
  }, 120_000);
});

describe("a count a card reads, shown only while that card is in hand", () => {
  // Din: Clap raises it by 3 (and deals 1), Shout deals 2 and the din to every foe; it is gone as each turn starts, and
  // shown only while a Shout is in hand (the third game's big noise and Air Horn). A Shout alone outscores a Clap alone,
  // so one play at a time plays the Shout first, at a din of 0, and the din never does anything; a person claps first.
  const SHOUT = cardId("scaffold_shout");
  const CLAP = cardId("scaffold_clap");
  const card = (id: typeof SHOUT, name: string, effect: Op[]): ActionCardDef => ({ id, name, rarity: "common", archetype: "neutral", type: "skill", symbols: [], base: face(effect), upgraded: face(effect) });
  const cards = [
    card(CLAP, "Clap", [{ op: "mech", id: "watch", ev: "din", n: 3 } as unknown as Op, { op: "damage", amount: 1, times: 1, target: { sel: "chosen" } } as Op]),
    card(SHOUT, "Shout", [{ op: "mech", id: "watch", ev: "shout", n: 2 } as unknown as Op]),
  ];
  const shoutInHand = (es: EncSim): boolean => es.enc.piles.hand.some((h) => es.run.deck[h.uid]?.card === SHOUT);
  const DIN = {
    ...watchCount("din", "Claps raise it this turn; a Shout adds it to the hit on every foe.", { raisedBy: ["card"], loweredBy: ["turn"], does: [{ move: "hurts", when: "card" }] }),
    read: (es: EncSim, s: Json) => (shoutInHand(es) ? ((s as Record<string, number>)["din"] ?? 0) : 0),
  };
  function dinGame(): Game {
    const g = withWatch(scaffold as unknown as Game, [DIN], [], cards);
    const content = { ...g.content, starterDeck: [...g.content.starterDeck, CLAP, CLAP, SHOUT] };
    const watch = g.rules.mechanics.risk!;
    const risk: Mechanic = {
      ...watch,
      hooks: { turnStart: (_es: EncSim, s: Json) => void ((s as Record<string, number>)["din"] = 0) },
      cardOp: {
        apply: (es, s, ev, n) => {
          const w = s as Record<string, number>;
          if (ev === "din") w["din"] = (w["din"] ?? 0) + n;
          else for (const e of [...es.enc.enemies]) loseHp(es, { unit: "enemy", uid: e.uid }, n + (w["din"] ?? 0));
        },
        text: (ev) => ev,
      },
      value: () => 0,
    };
    return { ...g, content, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, risk } } } as Game;
  }

  it("is read with its makers played before its reader, and shows what it does", async () => {
    const v = await explained.run(dinGame(), ctx);
    expect(v.evidence).toMatch(/din \(watch\.din\): stood in \d+ fights, .*most takes a foe's health as a card is played/);
    expect(codes(v), v.evidence).toEqual([]);
  }, 120_000);
});

describe("a count the turn's end raises and the same step spends", () => {
  // The grudge: each turn's end raises it to 3, and as the next turn starts every foe loses that much and it is gone.
  // It never stands before a step, so taking it away before one read nothing (ask beast T4-count-same-step: the third
  // game's Cornered, raised by a burst and hitting in that step's foes' turn, read as doing nothing).
  const GRUDGE = watchCount("grudge", "Each turn's end raises it; as the next turn starts every foe loses that much.", { raisedBy: ["turn"], loweredBy: ["turn"], does: [{ move: "hurts", when: "turn-start" }] });
  function grudgeGame(): Game {
    const g = withWatch(scaffold as unknown as Game, [GRUDGE], [], []);
    const watch = g.rules.mechanics.risk!;
    const risk: Mechanic = {
      ...watch,
      hooks: {
        turnEnd: (_es: EncSim, s: Json) => void ((s as Record<string, number>)["grudge"] = 3),
        turnStart: (es: EncSim, s: Json) => {
          const w = s as Record<string, number>;
          for (const e of [...es.enc.enemies]) loseHp(es, { unit: "enemy", uid: e.uid }, w["grudge"] ?? 0);
          w["grudge"] = 0;
        },
      },
    };
    return { ...g, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, risk } } } as Game;
  }

  it("is read for what it does in the rest of the step it is raised in", async () => {
    const v = await explained.run(grudgeGame(), ctx);
    expect(v.evidence).toMatch(/grudge \(watch\.grudge\): stood in \d+ fights, raised by 0 fights' cards and \d+ fights' turns, .*most takes a foe's health as the next turn starts/);
    expect(codes(v), v.evidence).toEqual([]);
  }, 120_000);
});

describe("a count the turn raises and a card the plain draft never takes raises too", () => {
  // Spark (asks last-train T4-counts-reading, only-skating T4-counts-payers): every turn's start raises it by one and it
  // hurts every foe by itself as each turn starts; six Stokes raise it too, rares the scaffold's rewards never offer, so
  // the plain player never holds one (only-skating's Hold, made by grabs and, under a gift, by the turn; last-train's free
  // flatcars, raised by the turn and by Cut Loose). Its true sentence says a card raises it. The reading read it again
  // with its makers only when no turn raised it, so it said "a card raises it, and no card did".
  const SPARK = watchCount("spark", "Every turn and every Stoke raise it, and as each turn starts every foe loses as much health as there is spark.", { raisedBy: ["card", "turn"], loweredBy: [], does: [{ move: "hurts", when: "turn-start" }] });
  function sparkGame(): Game {
    const rare = stokers("spark").map((c) => ({ ...c, rarity: "rare" as const }));
    const g = withWatch(scaffold as unknown as Game, [SPARK], ["spark"], [], ["spark"]);
    return { ...g, content: { ...g.content, cards: { ...g.content.cards, ...Object.fromEntries(rare.map((c) => [c.id, c])) } } } as Game;
  }

  it("is read again with the cards that make it, whatever the turn raised, and passes", async () => {
    const v = await explained.run(sparkGame(), ctx);
    expect(v.evidence).toMatch(/spark \(watch\.spark\): stood in \d+ fights, raised by [1-9]\d* fights' cards and [1-9]\d* fights' turns.*\(with scaffold_stoke_spark_\d/);
    expect(codes(v), v.evidence).toEqual([]);
  }, 300_000);
});

describe("a boss's own count no run reached", () => {
  // The hardest car's damage last run (ask last-train T4-counts-reading): read only while the Devil stands, and no plain
  // run reached him. Declared as standing in one case's fight alone (core CountDef.standsIn), it is listed apart.
  const DUE = { ...watchCount("due", "Read only in the last fight: it hurts every foe as each turn starts.", { raisedBy: ["card"], loweredBy: [], does: [{ move: "hurts", when: "turn-start" }] }), standsIn: ["scaffold_nowhere"] };
  it("is listed apart, never failed as raised by nothing", async () => {
    const g = withWatch(scaffold as unknown as Game, [DUE], ["due"], []);
    const v = await explained.run(g, ctx);
    expect(codes(v), v.evidence).toEqual([]);
    expect(v.entries).toEqual([{ path: "mechanic watch.due" }]);
    expect(v.evidence).toMatch(/due \(watch\.due\): stands only in scaffold_nowhere's fight, which none of the 24 runs reached: not read here/);
  }, 300_000);
});
