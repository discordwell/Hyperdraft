// The table beside a change (src/three-rows.ts), on made-up rows: what it counts, which differences it says, and how
// often it says one where there is none. The cards' worths (src/find-cards.ts), from made-up runs whose cards were drawn.

import { describe, expect, it } from "vitest";
import type { KitFight, KitRow } from "../src/kit-row.ts";
import { TAKE, cardsHash, worthsOf } from "../src/find-cards.ts";
import { deadliest, differences, shared, tableOf } from "../src/three-rows.ts";
import { unit } from "../src/model.ts";

/** A made-up roll: the same for the same numbers. */
const roll = (...of: readonly number[]): number => unit(of.reduce((s, x) => s * 1009 + x, 7) >>> 0);

const fight = (act: number, id: string, hpIn: number, hpOut: number): KitFight => ({ act, day: act * 10, case: id, name: `The ${id}`, tier: "normal", hpIn, hpOut, maxHp: 80, turns: 4, won: hpOut > 0 });

function row(seed: number, fights: readonly KitFight[], over: Partial<KitRow> = {}): KitRow {
  const last = fights.at(-1)!;
  const lost = !last.won;
  return {
    v: 1, game: "made-up", commit: "c", player: "p", seed, difficulty: "hard", salt: 0, result: lost ? "lost" : "won", act: last.act, day: last.day, seconds: 1,
    end: lost ? { case: last.case, name: last.name, tier: last.tier, hpIn: last.hpIn, maxHp: last.maxHp } : null,
    fights, cards: [], rests: [], forks: [], gifts: [], deck: [], relics: [], plays: "x", kit: "k", ...over,
  };
}

/** A run of three acts that dies in the act `died` says, or wins at 0; each fight costs `cost`. */
const run = (seed: number, died: number, cost: number): KitRow =>
  row(seed, [1, 2, 3].filter((a) => died === 0 || a <= died).flatMap((a) => [fight(a, `gate${a}`, 60, 60 - cost), fight(a, `boss${a}`, 40, a === died ? 0 : 40 - cost)]));

describe("the table", () => {
  it("says for each player, before and after, the runs won, the act the others ended in, the health a fight cost and the fights that ended them", () => {
    const before = [run(1, 1, 10), run(2, 1, 10), run(3, 2, 10), run(4, 0, 10)];
    const after = [run(1, 0, 4), run(2, 3, 4), run(3, 0, 4), run(4, 0, 4)];
    const text = tableOf([{ player: "careful", before, after }]).split("\n");
    // Act 1 before: eight fights, six of them at 10 and two lost with 40 left. Act 2: three at 10 and one at 40.
    expect(text[1]).toMatch(/^careful +before +1 of 4 +2 \/ 1 \/ 0 +17\.5 \/ 17\.5 \/ 10\.0 +The boss1 2 of 4, The boss2 1 of 2$/);
    expect(text[2]).toMatch(/^ +after +3 of 4 +0 \/ 0 \/ 1 +4\.0 \/ 4\.0 \/ 8\.5 +The boss3 1 of 4$/);
  });

  it("takes only the seeds both builds played, and says why a player has no runs", () => {
    const text = tableOf([
      { player: "habits", before: [], after: [], why: "cannot play this game (it has no map)" },
      { player: "careful", before: [run(1, 0, 5), run(2, 1, 5)], after: [run(1, 0, 5), run(3, 1, 5)] },
    ]);
    expect(text).toContain("cannot play this game (it has no map)");
    expect(text).toContain("1 of 1");
    expect(text).not.toContain("of 2");
  });

  it("counts a fight's runs once each, however often a run met it", () => {
    const twice = row(1, [fight(1, "gate", 60, 50), fight(1, "gate", 50, 0)]);
    expect(deadliest([twice, run(2, 0, 5)])).toEqual([{ name: "The gate", ended: 1, met: 1 }]);
  });
});

describe("what it says changed", () => {
  const seeds = Array.from({ length: 40 }, (_, i) => i);
  /** A build where each act of a run is lost with chance `p`, and a fight costs 8 to 16 and `more`. `n` is the build's own luck. */
  const build = (n: number, p: number, more = 0): KitRow[] => seeds.map((s) => run(s, [1, 2, 3].find((a) => roll(n, s, a) < p) ?? 0, 8 + Math.round(8 * roll(n, s, 9)) + more));

  it("says a difference with both counts and an interval clear of 0, and nothing of what stayed", () => {
    const said = differences([{ player: "careful", before: build(1, 0.6), after: build(2, 0.1) }, { player: "blind", before: build(3, 0.3), after: build(4, 0.3) }]);
    expect(said.length).toBeGreaterThan(0);
    expect(said.every((d) => d.player === "careful" && (d.low > 0 || d.high < 0) && d.pairs === 40)).toBe(true);
    const won = said.find((d) => d.says.startsWith("won"))!;
    expect(won.diff).toBeGreaterThan(0);
    expect(won.says).toBe(`won ${won.after.of} of 40, ${won.before.of} before (95% interval ${Math.round(won.low * 40)} to ${Math.round(won.high * 40)} more)`);
  });

  it("says a dearer fight in health, and a cheaper one as less", () => {
    const dear = differences([{ player: "careful", before: build(1, 0), after: build(2, 0, 9) }]).map((d) => d.says);
    expect(dear[0]).toMatch(/^health lost a fight in act 1 \d+\.\d, \d+\.\d before \(95% interval \d+\.\d to \d+\.\d more\)$/);
    expect(differences([{ player: "careful", before: build(1, 0, 9), after: build(2, 0) }])[0]!.says).toMatch(/ \d+\.\d to \d+\.\d less\)$/);
  });

  it("says something of two builds that play alike in about one table of twenty, not in one of two", () => {
    const tables = 60;
    let wrong = 0;
    for (let n = 0; n < tables; n++) wrong += differences(["blind", "habits", "careful"].map((player, i) => ({ player, before: build(100 + 6 * n + 2 * i, 0.3), after: build(101 + 6 * n + 2 * i, 0.3) }))).length > 0 ? 1 : 0;
    // 3 of 60 are expected; 10 or more would come up once in 2500 times.
    expect(wrong).toBeLessThan(10);
  }, 60_000);

  it("ends with a line for each player, and says so where nothing changed", () => {
    const text = tableOf([{ player: "blind", before: build(3, 0.3), after: build(3, 0.3) }]);
    expect(text.split("\n").at(-1)).toBe("blind: no difference 40 runs can show");
  });
});

describe("the runs each player gets in the time there is", () => {
  it("gives a slow player what the quick ones leave, and nobody more than asked for", () => {
    expect(shared([1, 10, 100], 3000, 32)).toEqual([32, 32, 26]);
    expect(shared([100, 1, 10], 600, 32)).toEqual([2, 32, 28]);
    expect(shared([1, 1, 1], 1000, 32)).toEqual([32, 32, 32]);
  });

  it("gives none where the time is up, and leaves a player that cannot play out of the sharing", () => {
    expect(shared([1, 10, 100], -5, 32)).toEqual([0, 0, 0]);
    expect(shared([1, 0, 100], 1032, 32)).toEqual([32, 32, 10]);
  });
});

describe("what cards are worth", () => {
  const CARDS = Array.from({ length: 30 }, (_, i) => `card${i}`);
  /** Runs whose cards are drawn at random; a run gets further by what the cards it took are worth, and by luck. */
  function drawnRuns(n: number, worth: (card: string) => number): KitRow[] {
    return Array.from({ length: n }, (_, seed) => {
      const cards = Array.from({ length: 10 }, (_, k): KitRow["cards"][number] => {
        const offered = [0, 1, 2].map((j) => CARDS[Math.floor(roll(seed, k, j) * CARDS.length)]!);
        const took = roll(seed, k, 5) < TAKE ? offered[Math.floor(roll(seed, k, 6) * 3)]! : null;
        return { act: 1 + Math.floor(k / 4), from: "reward", offered, took };
      });
      const far = cards.reduce((s, c) => s + (c.took === null ? 0 : worth(c.took)), 0) + roll(seed, 77) * 4;
      return row(seed, [fight(1, "gate", 60, 50)], { cards, result: far > 5 ? "won" : "lost", act: Math.max(1, Math.min(3, Math.ceil(far))), day: Math.round(far * 100) });
    });
  }

  it("puts the card that wins runs first and the one that loses them last, and taking none between them", () => {
    const t = worthsOf("made-up", drawnRuns(400, (c) => (c === "card7" ? 1 : c === "card9" ? -1 : 0)));
    expect([Object.keys(t.worth)[0], Object.keys(t.worth).at(-1)]).toEqual(["card7", "card9"]);
    expect(t.worth["card7"]!).toBeGreaterThan(t.none);
    expect(t.worth["card9"]!).toBeLessThan(t.none);
  });

  it("gives a card less of its number the fewer runs met it, and cards that are all alike next to nothing", () => {
    const helps = (c: string): number => (c === "card7" ? 1 : 0);
    const few = worthsOf("made-up", drawnRuns(40, helps)).worth["card7"]!;
    const many = worthsOf("made-up", drawnRuns(1000, helps)).worth["card7"]!;
    expect(many).toBeGreaterThan(few);
    const alike = worthsOf("made-up", drawnRuns(400, () => 0));
    expect(Math.max(...Object.values(alike.worth).map(Math.abs))).toBeLessThan(many / 5);
  });

  it("are asked for again when a card plays another way, and not when it is only called another", () => {
    const card = { id: "jab", name: "Jab", rarity: "common", type: "attack", base: { cost: 1 } };
    const hash = (c: object): string => cardsHash({ cards: { jab: c } } as unknown as Parameters<typeof cardsHash>[0]);
    expect(hash({ ...card, name: "Left Jab" })).toBe(hash(card));
    expect(hash({ ...card, base: { cost: 2 } })).not.toBe(hash(card));
  });
});
