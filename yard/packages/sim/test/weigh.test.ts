// Trying a choice (src/weigh.ts, BRIEF 5.172), on fights whose worth is known.

import { expect, it } from "vitest";
import type { Game } from "@yard/core";
import { newRun, seed } from "@yard/core";
import { game } from "../../../harness/scaffold/content/index.ts";
import { madeBigger } from "../src/bigger.ts";
import type { Trial } from "../src/trials.ts";
import { tellWeighed, type Tried, weigh, weighChoice } from "../src/weigh.ts";

/** Luck of a fight, the same for whoever fights it: from -0.5 to 0.5. */
const luck = (round: number): number => ((Math.imul(round + 1, 2654435761) >>> 0) / 4294967296) - 0.5;

it("stops with what is plainly worse, and says where two come to the same", () => {
  // The second is better by a tenth in every fight in which it comes up, two of three; the third is the first by another name.
  const play = (which: number, round: number): number => luck(round) + (which === 1 && round % 3 > 0 ? 0.1 : 0) + (which === 3 ? -0.4 + luck(round * 7 + 3) / 4 : 0);
  const its = weigh(4, play);
  expect(its.map((x) => x.verdict)).toEqual(["less", "best", "less", "less"]);
  expect(its[3]!.fights).toBe(12);
  expect(Math.max(...its.map((x) => x.fights))).toBeLessThan(72);
  expect(weigh(2, (_, round) => luck(round)).map((x) => [x.verdict, x.fights])).toEqual([["best", 12], ["same", 12]]);
});

it("fights no more than the better half of a shop's twenty answers to the end", () => {
  // Each a little better than the one before, and each with some luck of its own.
  const its = weigh(20, (which, round) => luck(round) + which / 50 + luck(977 * which + round) / 2);
  expect(its.filter((x) => x.fights > 12).length).toBeLessThanOrEqual(10);
  expect(its.filter((x) => x.fights > 24).length).toBeLessThanOrEqual(5);
  expect(its.findIndex((x) => x.verdict === "best")).toBeGreaterThan(13);
});

it("does not call a winner where luck alone decides", () => {
  let called = 0;
  for (let n = 0; n < 200; n++) called += weigh(2, (which, round) => luck(1000 * n + 77 * which + round)).some((x) => x.verdict === "less") ? 1 : 0;
  expect(called).toBeLessThan(20);
});

it("says what the mean hides: a fight where it is otherwise, and a card that was hardly played", () => {
  const one = (key: string | null, of: Partial<Tried>): Tried => ({ key, also: [], verdict: "open", fights: 72, score: 0.5, behind: 0.02, sure: 0.02, apart: [], played: null, ...of });
  const its = [one(null, {}), one("shield", { apart: [{ role: "boss", behind: -0.1, sure: 0.03 }], played: 1.4 }), one("whistle", { verdict: "less", behind: 0.09, played: 0.2 }), one("drum", { verdict: "less", fights: 12, behind: 0.15, sure: 0.12 }), one("sword", { verdict: "best", behind: 0, played: 2 })];
  expect(tellWeighed(its, (key) => key)).toEqual([
    "sword: ahead, but too close for 72 fights to tell from the next 2",
    "as it is now: too close to tell (2 of 100 health a fight behind, give or take 4); 72 fights",
    "shield: too close to tell (2 of 100 health a fight behind, give or take 4); 72 fights; against the boss alone 10 ahead, give or take 6",
    "whistle: a little worse (9 of 100 health a fight behind, give or take 4); 72 fights; the card was played 0.2 times a fight, so it was hardly tried",
    "drum: fell behind early and was left out (15 of 100 health a fight behind, give or take 24); 12 fights",
  ]);
  // Some answer has to be taken: so one is named ahead whatever the fights say, and "no difference" is said only where there was none.
  expect(tellWeighed([one("oar", { verdict: "best", behind: 0 }), one("rope", { verdict: "same", behind: 0, sure: 0 })], (key) => key)).toEqual(["oar: ahead", "rope: no difference, every fight went the same; 72 fights"]);
});

// Weighing on Pelagic's map did not come back in ten minutes (2026-12-26): what makes its fights ready waited for foes without health.
it("leaves whoever has health some of it, however small the foes are made", () => {
  const weak = { ...game, content: { ...game.content, enemies: Object.fromEntries(Object.entries(game.content.enemies).map(([id, e]) => [id, { ...e, hp: 4 }])) } } as Game;
  expect(Object.values(madeBigger(weak, { health: 0.1, blows: 0.1 }).content.enemies).map((e) => e.hp)).toEqual(Object.keys(game.content.enemies).map(() => 1));
});

it("asks for no fight where no answer changes the deck", () => {
  const asked = new Proxy<readonly Trial[]>([], { get: () => { throw new Error("a fight was asked for"); } });
  expect(weighChoice(game, newRun(game, { seed: seed(1), difficulty: "regular" }), {}, {}, asked)).toEqual([]);
});
