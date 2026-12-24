// The fight a new player's first run opens on (content/keys.ts `NEWCOMER`): two troopers still doing up their boots. Her
// first ride costs nothing and keeps the line, the second costs what a ride costs, and no later run opens on it. It comes
// after the lessons (client/lesson.ts), and nothing is said beside it.

import { describe, expect, it } from "vitest";
import type { Game, GameState, Profile } from "../../../packages/core/src/index.ts";
import { cardId, newRun, rngKeys, rollCardOffer, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { NEWCOMER, STARTER, fight } from "../content/keys.ts";
import { FIRSTS } from "../content/map.ts";
import { glanceOf } from "../mechanics/line/glance.ts";
import { edit, endTurn, fightOf, firstLanding, inHand, lineIn, play, read } from "./helpers/fight.ts";

const open = (profile: Profile) => newRun(game, { seed: seed(5), difficulty: "regular", profile }).run.coldOpen;

describe("the newcomer's fight", () => {
  it("opens a player's first run and no other", () => {
    expect(open({ runsPlayed: 0, coldOpensSeen: [] })).toBe(fight(NEWCOMER));
    expect(FIRSTS).not.toContain(fight(NEWCOMER));
    expect(FIRSTS).toContain(open({ runsPlayed: 0, coldOpensSeen: [fight(NEWCOMER)] }));
    expect(FIRSTS).toContain(open({ runsPlayed: 9, coldOpensSeen: [fight(NEWCOMER), ...FIRSTS] }));
  });

  it("has two foes that sit the first turn out: riding costs nothing and the line stays; then they hit and close in", () => {
    let s = fightOf(game, fight(NEWCOMER), STARTER);
    expect(read(game, s).enc.enemies.map((e) => e.justIn)).toEqual([true, true]);
    s = play(game, s, inHand(game, s, "ollie")[0]!).state;
    const line = lineIn(game, s).cards.length;
    const hp = s.run.hp;
    s = endTurn(game, s, "ride").state;
    expect([s.run.hp, lineIn(game, s).cards.length, lineIn(game, s).closing]).toEqual([hp, line, 0]);
    s = endTurn(game, s, "ride").state;
    expect(s.run.hp).toBeLessThan(hp);
    expect(lineIn(game, s).cards.length).toBe(line);
    expect(lineIn(game, s).closing).toBe(1);
  });
});

// Seen by one who played a first act by hand (2026-12-23): after the first fight she was offered cards that speak of the bar,
// of Grip, of a Style and of the multiplier, and nothing had shown her any of them.
describe("the first card offer of a run", () => {
  const says = (id: string): boolean => glanceOf(game, game.content.cards[cardId(id)]!, 0).more;
  const NONE: Profile = { runsPlayed: 0, coldOpensSeen: [] };
  /** The offer after the run's first fight, won with one landing on foes that are nearly down. */
  function firstOffer(n: number, difficulty: "regular" | "hard"): readonly string[] {
    let s: GameState = edit(game, newRun(game, { seed: seed(n), difficulty, profile: NONE }), (es) => es.enc.enemies.forEach((e) => (e.hp = 1)));
    for (let i = 0; i < 6 && s.screen.screen !== "reward"; i++) {
      s = play(game, s, inHand(game, s, "ollie")[0] ?? inHand(game, s, "ollie_180")[0] ?? inHand(game, s, "boneless")[0]!).state;
      s = endTurn(game, s, firstLanding(game, s)).state;
    }
    if (s.screen.screen !== "reward") throw new Error(`the first fight of seed ${n} was not won`);
    return s.screen.queue.flatMap((c) => (c.choice === "card" ? c.options.map((o) => o.card) : []));
  }

  it("has three cards that do only what the first fight has shown: kinds and points for the line, Block, a card, energy", () => {
    for (const difficulty of ["regular", "hard"] as const)
      for (let n = 1; n <= 12; n++) {
        const offered = firstOffer(n, difficulty);
        expect(offered).toHaveLength(3);
        expect(offered.filter(says)).toEqual([]);
      }
  });

  it("is the only one: from the second on the offers are what they would be without it", () => {
    const m = game.rules.mechanics;
    const { offerWeight: _, ...defining } = m.defining;
    const without: Game = { ...game, rules: { ...game.rules, mechanics: { ...m, defining } } };
    const offers = (g: Game, closed: number) =>
      Array.from({ length: 40 }, (_, n) => {
        const { run } = newRun(g, { seed: seed(n), difficulty: "regular", profile: NONE });
        run.closed = FIRSTS.slice(0, closed);
        return rollCardOffer(g, run, rngKeys.offer("later" as never), "normal").map((o) => o.card);
      });
    expect(offers(game, 2)).toEqual(offers(without, 2));
    expect(offers(game, 2).flat().some(says)).toBe(true);
  });
});
