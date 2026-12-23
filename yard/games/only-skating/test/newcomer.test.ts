// The fight a new player's first run opens on (content/keys.ts `NEWCOMER`): two troopers still doing up their boots. Her
// first ride costs nothing and keeps the line, the second costs what a ride costs, and no later run opens on it. It comes
// after the lessons (client/lesson.ts), and nothing is said beside it.

import { describe, expect, it } from "vitest";
import type { Profile } from "../../../packages/core/src/index.ts";
import { newRun, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { NEWCOMER, STARTER, fight } from "../content/keys.ts";
import { FIRSTS } from "../content/map.ts";
import { endTurn, fightOf, inHand, lineIn, play, read } from "./helpers/fight.ts";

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
