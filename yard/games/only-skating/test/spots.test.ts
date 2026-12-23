// The spots' tricks (mechanics/line/spots.ts): the table's own rules, and Act 2's fights one by one: the button says it
// before she does it, the ending does it, and it pays what the board says.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { FIGHTS, fight } from "../content/keys.ts";
import { caseLineOf } from "../mechanics/line/data.ts";
import { LONGEST, rowOf, said, spotKeys } from "../mechanics/line/spots.ts";
import { holdsMark } from "../mechanics/line/spot-verbs.ts";
import type { EventBlock, LogEntry } from "../../../packages/core/src/index.ts";
import { act, edit, endTurn, flat, lineIn, mechEvents, nextFight, read } from "./helpers/fight.ts";
import { lineFor, spotFight, standing, toCome, trickNow, unhurt, viewOf } from "./helpers/spots.ts";

/** Coin paid her in a step, whatever they took of it after. */
const paid = (events: readonly EventBlock[]): number => flat(events as unknown as LogEntry[]).reduce((n, e) => n + (e.e === "gold" && e.delta > 0 ? e.delta : 0), 0);
const grants = (s: GameState) => read(game, s).enc.bonusRewards;
const first = (s: GameState): number => standing(s)[0]!.uid;

describe("the table", () => {
  it("has a row for ordinary fights alone, and each row's fight knows it and has no bonus for a kind beside it", () => {
    for (const key of spotKeys()) {
      expect(FIGHTS[key]?.tier, key).toBe("normal");
      expect(caseLineOf(game, fight(key))?.trick, key).toBe(key);
      expect(lineIn(game, spotFight(key)).spot.bonus, key).toBe(false);
    }
  });
  it("says each in a sentence the board has room for, at both difficulties", () => {
    for (const key of spotKeys()) for (const hard of [true, false]) expect(said(rowOf(key)!.says, hard).length, said(rowOf(key)!.says, hard)).toBeLessThanOrEqual(LONGEST);
  });
});

describe("The Flyover", () => {
  const S = spotFight("a2-gap");
  it("is cleared by a landing from 90 to 120, which pays 30 coin and keeps the next two away", () => {
    for (const [n, does] of [[89, false], [90, true], [120, true], [121, false]] as const) {
      const s = lineFor(S, n);
      const price = viewOf(s).lands[0]!;
      expect(price.landing.trick !== undefined, `${n}`).toBe(does);
      const { state: after, events } = endTurn(game, s, price.payload);
      expect(paid(events), `${n}`).toBe(does ? 30 : 0);
      expect(toCome(after), `${n}`).toBe(does ? 0 : 1);
      // One of three has fallen either way, so the sign goes dark where it wasn't done.
      expect(trickNow(after)!.state, `${n}`).toBe(does ? "done" : "gone");
    }
  });
  it("ends the fight, and says so, where the landing that does it clears the room", () => {
    const weak = edit(game, lineFor(S, 100), (es) => es.enc.enemies.forEach((e) => (e.hp = 30)));
    const price = viewOf(weak).lands[0]!;
    expect(price.landing.endsFight).toBe(true);
    const after = act(game, weak, `endTurn:${price.payload}`);
    expect(after.state.screen.screen).not.toBe("encounter");
    expect(paid(after.events)).toBeGreaterThanOrEqual(30 + 10);
  });
});

describe("The Long Trench", () => {
  // With Grip to tear loose of the Greedygut, whose grab is the first thing he does.
  const S = edit(game, lineFor(unhurt(spotFight("a2-trench")), 20), (es) => void (lineIn(game, es.state).grip = 9));
  it("is over at the end of a second ride running, before they act, with a second card of three", () => {
    expect(viewOf(S).ride.trick).toBeUndefined();
    const once = endTurn(game, S, "ride").state;
    expect(trickNow(once)!.state).toBe("open");
    const price = viewOf(once).ride;
    expect(price.trick?.says).toBe("You're away: the fight is over.");
    expect(price.takes, "nobody acts after it, nor closes in").toBe(0);
    const out = endTurn(game, once, "ride");
    expect(out.state.run.hp).toBe(once.run.hp);
    expect(out.state.screen.screen).toBe("reward");
    const { queue, later } = out.state.screen as Extract<GameState["screen"], { screen: "reward" }>;
    expect([...queue, ...later].filter((x) => x.choice === "card")).toHaveLength(2);
  });
  it("asks for the two running, with a line up: a landing between, or an empty line, begins it again", () => {
    const once = endTurn(game, S, "ride").state;
    const landed = endTurn(game, once, `land:${first(once)}`).state;
    expect(viewOf(landed).ride.trick).toBeUndefined();
    expect(viewOf(lineFor(landed, 20)).ride.trick).toBeUndefined();
    const empty = endTurn(game, lineFor(S, 0), "ride").state;
    expect(viewOf(lineFor(empty, 20)).ride.trick).toBeUndefined();
  });
});

describe("The Field Kitchen", () => {
  const S = lineFor(spotFight("a2-pots"), 119);
  it("has pots to land on: half on each of them, and nobody else comes", () => {
    const thing = viewOf(S).thing!;
    expect(thing.each).toBe(59);
    expect(thing.landing.fells).toHaveLength(2);
    const after = endTurn(game, S, "thing");
    expect(standing(after.state).map((e) => [e.enemy, e.hp])).toEqual([["brute", 144 - 59]]);
    expect(toCome(after.state)).toBe(0);
    expect(trickNow(after.state)!.state).toBe("done");
    expect(mechEvents(after.events).filter((e) => e.ev === "spotDone")).toEqual([{ by: "line", ev: "spotDone", n: 59 }]);
    expect(viewOf(lineFor(after.state, 50)).thing, "they go over once").toBeNull();
  });
  it("cannot be done on an empty line, nor once one of them has fallen", () => {
    expect(viewOf(lineFor(S, 0)).thing).toBeNull();
    const crawler = standing(S)[1]!.uid;
    const after = endTurn(game, lineFor(S, 40), `land:${crawler}`).state;
    expect(viewOf(lineFor(after, 50)).thing).toBeNull();
  });
  it("gives a tip: the act's next hard fight has one more part to pick from, once", () => {
    const over = endTurn(game, lineFor(S, 288), "thing").state;
    expect(over.screen.screen).toBe("reward");
    const hard = nextFight(game, over, fight("a2-hunt"));
    expect(grants(hard)).toEqual([{ grant: "more", of: "relics", n: 1 }]);
    expect(holdsMark(lineIn(game, hard), "tip")).toBe(0);
  });
});
