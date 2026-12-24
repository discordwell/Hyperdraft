// T5 r1 p1 triage: the defects the probes' players found (runs/only-skating/results/T5/r1/p1/triage.md), one test a
// finding. The finding's number is the report's. T4 round 4 (unit forks) carries each finding whose class still holds on
// the decided rules, on the pack as it stands: 2 (the seams between acts), 7 (a landing's rest goes to the foe on the
// right; promise 5) and 9 (no boss or elite idles). Dropped with their rules: 5 (fork letoff-when), 6 (a gift's Hold),
// 8 (Hook Bearings), 10 (a gift's Bailiff and Winded in its price), 11 (the held-through count), 12 (a Hold keeps a
// line from a bail), 15 (the stash's gift on the card screen; the first offer is promise 33's now) and 17 (half turns).

import { describe, expect, it } from "vitest";
import { game } from "../content/index.ts";
import { fight, foe } from "../content/keys.ts";
import { edit, endTurn, fightOf, play, read } from "./helpers/fight.ts";
import { foesOn, handUid, plantHand } from "./helpers/fixture.ts";

// ---- finding 2: the seams between acts play no scene ---------------------------------------------------------------

describe("finding 2: every seam between acts plays a scene (B5.14-seam-shown, gate content.act-seams)", () => {
  // first-timer-a: "ACT TWO: NO MAN'S LAND." and "ACT THREE: THE DEEP END." are single lines followed by a fight. The
  // story has the scenes (bible/story.ts a1-close, a2-open, a2-close, a3-open); the pack's acts carry none of them.
  it("finding 2: each act that leads to another has a closing, or the next act an opening", () => {
    const acts = game.content.acts;
    const rowScene = (act: number) => (game.content.map?.scenes ?? []).some((x) => x.act === act && x.row === 0);
    for (let i = 0; i + 1 < acts.length; i++) {
      const scenes = (acts[i]!.closing?.length ?? 0) + (acts[i + 1]!.opening?.length ?? 0) + (rowScene(acts[i + 1]!.act) ? 1 : 0);
      expect(scenes, `the seam from act ${acts[i]!.act} to act ${acts[i + 1]!.act}`).toBeGreaterThan(0);
    }
  });
});

// ---- finding 7: a landing's rest goes to the leftmost foe, not the next ---------------------------------------------

describe("finding 7: a landing that fells its foe carries on to the next foe standing on its right (promise 5)", () => {
  // model-a, model-c, model-d, first-timer-a and first-timer-b: "Crawler 2 is defeated. Greedygut is hit for 12", with
  // Crawler 3 to its right still standing. Read on the pack's three-foe cold open, as the players met it.
  it("finding 7: landing on the middle of three foes, the rest goes to the foe on its right first", () => {
    const deck = Array.from({ length: 10 }, () => "ollie");
    let s = fightOf(game, fight("a1-first-boots"), deck, { act: 1 });
    const [left, mid, right] = foesOn(game, s) as [number, number, number];
    s = edit(game, s, (es) => es.enc.enemies.forEach((e) => ((e.hp = e.uid === mid ? 1 : 40), (e.block = 0))));
    s = plantHand(game, s, ["ollie", "ollie"]);
    for (let i = 0; i < 2; i++) s = play(game, s, handUid(game, s, "ollie")).state;
    s = endTurn(game, s, `land:${mid}`).state;
    const hp = (uid: number) => read(game, s).enc.enemies.find((e) => e.uid === uid)?.hp;
    expect(hp(right), "the foe to the right of the felled one takes the rest").toBeLessThan(40);
    expect(hp(left), "the leftmost foe is not reached first").toBe(40);
  });
});

// ---- finding 9: the Unbending spends a turn doing nothing ----------------------------------------------------------

describe("finding 9: no boss or elite idles (LN74, band content.boss-threatens)", () => {
  // lab/boss.md: the Unbending idled on 71% of its turns after set-up; players rode over its "Turning Round" for free.
  it("finding 9: every move of a boss or an elite does something", () => {
    for (const e of Object.values(game.content.enemies)) {
      if (e.role !== "boss" && e.role !== "elite") continue;
      // The Town Clock's one act is its place's: it strikes as her turn ends (test/bosses.test.ts).
      if (e.id === foe("town_clock")) continue;
      for (const a of e.pattern.actions) expect(a.effect.length, `${e.name}: ${a.name}`).toBeGreaterThan(0);
    }
  });
  it("finding 9: the Unbending Sentry, met in plain fights, has no move that does nothing either", () => {
    for (const a of game.content.enemies[foe("knight")]!.pattern.actions) expect(a.effect.length, a.name).toBeGreaterThan(0);
  });
});
