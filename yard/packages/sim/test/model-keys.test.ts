// The search's state keys (model.ts nodeKey, outcomeKey) read every status of the game's own table. They read the
// classic four ids alone, so two states that differed only in a game's own status shared a key and the turn search
// pruned the second as seen (found by the players' unit's check, 2026-12-08). A second game's statuses are its own.

import { describe, expect, it } from "vitest";
import type { EnemyDef, EnemyUid, Game } from "@yard/core";
import { statusTableOf } from "@yard/core";
import { caseOf, edit, enc, gameWith, start } from "../../content-noir/test/verify/helpers.ts";
import { nodeKey, outcomeKey, planKey, publicKey, simIn } from "../src/index.ts";
import { restKey } from "../src/rest-key.ts";

const swing = { id: "swing", name: "Swing", effect: [{ op: "attack", amount: 6, times: 2 }] };
const brute = { id: "keys_brute", name: "Brute", acts: [1], role: "test", hp: 260, pattern: { actions: [swing], opener: [], then: { kind: "cycle", order: ["swing"] }, swaps: [] }, triggers: [] } as unknown as EnemyDef;
const kase = caseOf("keys_long_fight", { enemies: [brute.id], steps: [{ key: "put_him_down", goals: [{ goal: "defeat", enemy: brute.id }] }] });
const game = gameWith({ enemies: [brute], cases: [kase] });
const s = start(game, { case: "keys_long_fight", deck: ["jab", "jab", "duck", "duck", "flurry", "jab", "duck", "jab", "duck", "jab"] });

describe("the search's state keys", () => {
  it("key a state by every status of the table, so two states that differ only in a game's own status are two", () => {
    const withRush: Game = { ...game, statuses: [...statusTableOf(game), { id: "rush", behaviour: "hitBonus", ticks: "sideEnd", cap: 9, name: "Rush" }] };
    for (const who of ["player", "enemy"] as const) {
      const set = edit(s, (c) => {
        const e = enc(c);
        ((who === "player" ? e.player.statuses : e.enemies[0]!.statuses) as unknown as Record<string, number>)["rush"] = 3;
      });
      expect(nodeKey(simIn(withRush, set))).not.toBe(nodeKey(simIn(withRush, s)));
      expect(outcomeKey(simIn(withRush, set))).not.toBe(outcomeKey(simIn(withRush, s)));
    }
  });

  // Found 2026-12-22 on every hosted build: a play that differed only in what a module keeps was dropped as seen.
  it("key a state by what the game's modules keep, by a stored effect and by the gold, so a play that moves only those is seen", () => {
    type Kept = { mech?: Record<string, unknown> };
    const noted = (at: "enc" | "run", mech: Record<string, unknown>) =>
      edit(s, (c) => {
        ((at === "enc" ? enc(c) : c.run) as unknown as Kept).mech = mech;
      });
    const stored = (amount: number) =>
      edit(s, (c) => {
        enc(c).delayed.push({ effect: [{ op: "block", amount }], source: { src: "scene" }, turn: 2 } as unknown as (typeof s.screen & { screen: "encounter" })["enc"]["delayed"][number]);
      });
    const rich = edit(s, (c) => {
      c.run.gold += 5;
    });
    const pairs = [
      [noted("enc", { cage: { bars: 2 } }), noted("enc", { cage: { bars: 3 } })],
      [noted("run", { line: { landed: 1 } }), noted("run", { line: { landed: 2 } })],
      [stored(4), stored(9)],
      [s, rich],
    ] as const;
    for (const [a, b] of pairs) {
      expect(nodeKey(simIn(game, a))).not.toBe(nodeKey(simIn(game, b)));
      expect(outcomeKey(simIn(game, a))).not.toBe(outcomeKey(simIn(game, b)));
    }
  });

  it("key what he sees by the foe a card is aimed at while the list it opened waits", () => {
    const aimed = (target: number) =>
      edit(s, (c) => {
        enc(c).pending = { choice: { choice: "fromList", by: { id: "own", ev: "sell" }, n: 1, taken: 0, laid: [], play: { card: enc(c).piles.hand[0]!.uid, target: target as EnemyUid } }, stack: [] };
      });
    expect(publicKey(aimed(1))).not.toBe(publicKey(aimed(2)));
  });

  // Found 2026-12-24 on Everybody Back In's Free Samples, which lays out three cards nobody can know: the player went on with
  // the plan it had made for other cards, and played one at a foe that takes no aim or that it could not pay for.
  it("key a card made in the fight by what it is, so a plan ends where another card comes than it was made for", () => {
    const given = (card: string, tier = 0) =>
      edit(s, (c) => {
        const e = enc(c), uid = c.run.nextCardUid;
        c.run.nextCardUid += 1;
        (c.run.deck as unknown as Record<number, unknown>)[uid] = { uid, card, tier, lifetime: "encounter", origin: `${e.key}/1` };
        (e.piles.hand as unknown as { uid: number; paired: boolean }[]).push({ uid, paired: false });
      });
    expect(planKey(game, given("jab"))).toBe(planKey(game, given("jab")));
    expect(planKey(game, given("jab"))).not.toBe(planKey(game, given("duck")));
    expect(planKey(game, given("jab"))).not.toBe(planKey(game, given("jab", 1)));
  });

  // Found 2026-12-22: the file is laid into builds from before games had modules, and no searching player could play them.
  it("key a state in an engine that knows no modules", () => {
    const es = simIn(game, s);
    const { mechanics: _none, ...rules } = game.rules;
    const old = { ...es, game: { ...game, rules: rules as Game["rules"] } };
    for (const alike of [false, true]) expect(restKey(old, alike)).toBe(restKey(es, alike));
  });

  it("read two copies of one card as one outcome where a module keeps the card it was", () => {
    const laid = (uid: number) =>
      edit(s, (c) => {
        (enc(c) as unknown as { mech: unknown }).mech = { course: { laid: [{ uid, card: "jab" }] } };
      });
    expect(outcomeKey(simIn(game, laid(1)))).toBe(outcomeKey(simIn(game, laid(2))));
    expect(nodeKey(simIn(game, laid(1)))).not.toBe(nodeKey(simIn(game, laid(2))));
  });
});
