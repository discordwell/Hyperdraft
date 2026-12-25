// What a place leaves for a later fight of its act or of the run: men sent home who get at the boss first, a tip, a licence, a face nobody saw, a
// landing to beat. The map says it before (mechanics/line/spots.ts `leftAt`), and the later fight opens with it.

import { expect, it } from "vitest";
import { game } from "../content/index.ts";
import { FIGHTS, STARTER, fight } from "../content/keys.ts";
import type { ActMark } from "../mechanics/types.ts";
import { leftAt, spotTraits } from "../mechanics/line/spots.ts";
import { edit, endTurn, fightOf, holding, lineIn, nextFight, read } from "./helpers/fight.ts";
import { lineFor, spotFight, standing, tricksFor, unhurt, viewOf } from "./helpers/spots.ts";

// Regression (2026-12-24, somebody's whole evening): two men sent home had taken 100 off the boss of the act, and on the map he was as whole as before.
it("the map says of a fight ahead just what that fight then opens with", () => {
  const of: Readonly<Record<ActMark, number>> = { home: 2, tip: 1, licence: 1, unseen: 1 }, seen = new Set<string>();
  for (const difficulty of ["regular", "hard"] as const)
    for (const [key, { act }] of Object.entries(FIGHTS).filter(([, f]) => f.act !== 4)) {
      const from = fightOf(game, fight("a1-first-boots"), STARTER, { difficulty, act });
      Object.assign(from.run.mech!, { line: { bar: null, notches: {}, marks: { act, of } } });
      const s = nextFight(game, from, fight(key)), es = read(game, s), at = `${key}, ${difficulty}`;
      const left = leftAt(game.content.cases[fight(key)]!, { act, of }, act, difficulty === "hard"), has = (m: ActMark) => left.find((x) => x.mark === m);
      const trait = (id: string): string | undefined => es.enc.enemies.flatMap((e) => spotTraits(es, lineIn(game, s), e.uid)).find((t) => t.id === id)?.name;
      const taken = es.enc.enemies.map((e) => e.hp - e.maxHp).filter((n) => n < 0), law = es.enc.enemies.filter((e) => ["provost", "marshal"].includes(e.enemy as string));
      expect([has("home")?.n, taken.map((n) => `\u2212${-n}`)], at).toEqual([trait("sent_home"), has("home") === undefined ? [] : [has("home")!.n]]);
      expect(has("tip") !== undefined, at).toBe(es.enc.bonusRewards.some((g) => g.grant === "more"));
      if (trait("her_licence") !== undefined) expect(has("licence"), at).toBeDefined();
      expect([has("unseen") !== undefined, law.every((e) => e.intent?.hesitate === true)], at).toEqual([law.length > 0, true]);
      for (const x of left) seen.add(x.mark);
      // Regression (somebody new, 2026-12-25): won in the act before with no hard fight left on the way, the tip was gone. Of two each has a fight of its own.
      const before = { act: act - 1, of: { ...of, tip: 2 } };
      Object.assign(from.run.mech!, { line: { bar: null, notches: {}, marks: before } });
      const later = nextFight(game, from, fight(key)), more = read(game, later).enc.bonusRewards.filter((g) => g.grant === "more").length;
      expect([more, lineIn(game, later).marks.of], `${at}, from the act before`).toEqual(has("tip") === undefined ? [0, { tip: 2 }] : [1, { tip: 1 }]);
      expect(leftAt(game.content.cases[fight(key)]!, before, act, difficulty === "hard").map((x) => x.mark), `${at}, from the act before`).toEqual(has("tip") === undefined ? [] : ["tip"]);
    }
  expect([...seen].sort()).toEqual(Object.keys(of).sort());
});

// Regression (2026-12-25, somebody new to it): the landing let her debt go, so its Bailiff left with health to spare and the fight was won unseen,
// and the next Provost made his first move all the same.
it("a fight won unseen is that where the last of them leaves with his paid debt, too", () => {
  const s = edit(game, tricksFor(unhurt(spotFight("a1-poster", { debt: holding(["afterglow"]) })), [[9, "flip"], [9, "flip"], [9, "flip"], [9, "flip"]]), (es) =>
    es.enc.enemies.forEach((e) => void Object.assign(e, { block: 0, hp: (e.enemy as string).startsWith("bailiff") ? 9000 : 1 })));
  const next = read(game, nextFight(game, endTurn(game, s, `land:${standing(s)[0]!.uid}`).state, fight("a1-curfew")));
  expect(next.enc.enemies.find((e) => (e.enemy as string) === "provost")!.intent?.hesitate).toBe(true);
});

// Regression (2026-12-24, somebody's whole evening): the number to beat was one she had never seen. With Kicker what ran on past the first of them
// was three times the landing, and that was what the run kept.
it("the landing to beat is the biggest that LAND has said", () => {
  let s = unhurt(spotFight("a3-hook", { parts: ["kicker"] })), most = 0;
  while (s.screen.screen === "encounter") {
    s = lineFor(s, 900);
    most = Math.max(most, viewOf(s).lands[0]!.landing.deals);
    s = endTurn(game, s, `land:${standing(s)[0]!.uid}`).state;
  }
  expect(viewOf(nextFight(game, s, fight("a3-famous"))).spot.trick!.note).toMatch(new RegExp(`^${most.toLocaleString("en-US")} to beat, from `));
});
