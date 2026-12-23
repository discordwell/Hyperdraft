// What a census of pairs (bin/pairs-census.ts) is made of: what it tries, what it calls a lock, a win at once and a fight that
// cannot be lost, and its page. The whole census is pairs.soak.test.ts.

import { describe, expect, it } from "vitest";
import type { Board, Fight } from "../bin/pairs-play.ts";
import { casesOf, playFight, thingsOf } from "../bin/pairs-play.ts";
import { linesOf, page } from "../bin/pairs-page.ts";
import type { CensusResult, Found } from "../bin/pairs-census.ts";
import { kindShown, pairsOf } from "../bin/pairs-census.ts";
import { PLANTED, pairsGame } from "./pairs-game.ts";

describe("a census of pairs", () => {
  it("tries every two things, and a card with its second copy", () => {
    const keys = thingsOf(pairsGame({ rules: true }), []).map((t) => t.key);
    const pairs = pairsOf(thingsOf(pairsGame({ rules: true }), []));
    expect(keys).toEqual(expect.arrayContaining([...PLANTED.lock, ...PLANTED.once, ...PLANTED.forever]));
    expect(pairs).toContainEqual(["card:p_jab", "card:p_jab"]);
    expect(pairs).not.toContainEqual(["relic:p_mat", "relic:p_mat"]);
    expect(new Set(pairs.map((p) => [...p].sort().join())).size).toBe(pairs.length);
  });

  it("tries only the pairs with a changed thing in them where it is told which changed", () => {
    const things = thingsOf(pairsGame({ rules: true }), []);
    const pairs = pairsOf(things, ["relic:p_lamp"]);
    expect(pairs.every((p) => p.includes("relic:p_lamp"))).toBe(true);
    expect(pairs).toHaveLength(things.length - 1);
  });

  it("tells a lock, a win at once and a fight that cannot be lost from what each of their things does alone", () => {
    const board = (more: Partial<Board>): Board => ({ case: "g_ox", act: 1, base: "start", seed: 3, health: 0.8, long: 4, turns: 14, dealt: true, ...more });
    const fight = (rules: boolean, things: readonly string[], more: Partial<Board> = {}): Fight => playFight(pairsGame({ rules }), [], { things, board: board(more), who: "quick" });
    const at = { long: 1, turns: 2 };
    for (const kind of ["lock", "forever"] as const) {
      expect(kindShown(fight(true, PLANTED[kind]))).toBe(kind);
      expect(PLANTED[kind].map((k) => kindShown(fight(true, [k])))).toEqual([null, null]);
      expect(kindShown(fight(false, PLANTED[kind]))).toBeNull();
    }
    expect(fight(true, PLANTED.once, at).end).toBe("won");
    expect(PLANTED.once.map((k) => fight(true, [k], at).end)).toEqual(["going", "going"]);
  });
});

describe("the page of a census of pairs", () => {
  const share = (did: number, of: number) => ({ did, of });
  const numbers = { turns: 14, lost: 0.2, acted: 0.1, swung: 1, healed: 0, early: 5, late: 5, plays: 3, died: 0, cost: 2 };
  const none = { did: 0, of: 6 };
  const found = (pair: string[], did: number, itself: boolean): Found => ({
    pair, kind: "lock", start: share(did, 6), usual: share(did, 6), alone: { start: none, usual: none }, foes: ["g_ox"], tried: ["g_ox", "g_asp"], numbers, without: { ...numbers, lost: 4, acted: 1 }, who: "quick", on: [],
    decides: { thinking: share(6, 6), rote: share(itself ? 6 : 1, 6), careless: none, drawn: { thinking: share(6, 6), rote: share(itself ? 6 : 1, 6), careless: none }, same: 0, plainSame: 0, good: 1, ways: 9, kinds: 5, itself },
  });
  const game = pairsGame({ rules: true });
  const pageOf = (result: Partial<CensusResult>, beside?: CensusResult[]): string => page({ title: "Made up", commit: "abcdef0123456", things: thingsOf(game, []), cases: casesOf(game), result: { pairs: 100, alone: [], found: [], near: [], ...result }, seconds: 10, workers: 2, ...(beside === undefined ? {} : { beside }) });
  const part = (text: string, title: string): string => text.split(`## ${title}\n`)[1]!.split("\n## ")[0]!;

  it("says first that a strong pair is no fault, and lists apart the pairs that leave nothing to decide", () => {
    const text = pageOf({ found: [found(["card:p_dust", "relic:p_lamp"], 6, false), found(["relic:p_bell", "relic:p_well"], 5, true)] });
    expect(text.split("\n").slice(0, 3).join(" ")).toContain("A very strong pair is not a fault");
    expect(text).toContain("100 pairs, all tried");
    expect(part(text, "PLAYS ITSELF")).toContain("Bell + Well");
    expect(part(text, "PLAYS ITSELF")).not.toContain("Dust");
    expect(part(text, "ABSURD AND FUN")).toContain("Dust + Lamp");
  });

  it("puts the pairs of one thing that has three or more in one line, the surest first", () => {
    const lines = linesOf([found(["card:p_jab", "relic:p_lamp"], 4, false), found(["card:p_dust", "relic:p_lamp"], 6, false), found(["card:p_hook", "relic:p_lamp"], 5, false), found(["card:p_oil", "card:p_spark"], 3, false)]);
    expect(lines.map((l) => [l.lead.pair[0], l.also.length])).toEqual([["card:p_dust", 2], ["card:p_oil", 0]]);
  });

  it("says so in one line where there is no such pair", () => {
    const text = pageOf({ near: [{ pair: ["card:p_jab", "card:p_jab"], kind: "lock", start: true, share: share(3, 20), alone: share(1, 20) }] });
    expect(text).toContain("No pair locks a foe, wins at once or never runs out.");
    expect(text).toContain("two of Jab (nothing lost in 3 of 20 fights with the starting deck, 1 with the better one alone)");
    expect(pageOf({ found: [found(["card:p_dust", "relic:p_lamp"], 6, false)] })).not.toContain("No pair locks");
  });

  it("says of a pair on how many other shuffles it was found", () => {
    const one = found(["card:p_dust", "relic:p_lamp"], 6, false);
    expect(pageOf({ found: [one] }, [{ pairs: 100, alone: [], found: [one], near: [] }, { pairs: 100, alone: [], found: [], near: [] }])).toContain("Found again on 1 of 2 other shuffles");
    expect(pageOf({ found: [one] }, [{ pairs: 100, alone: [], found: [one, found(["relic:p_bell", "relic:p_well"], 5, false)], near: [] }])).toContain("On other shuffles only: Bell + Well (lock: 5 of 6 fights with the starting deck");
  });
});
