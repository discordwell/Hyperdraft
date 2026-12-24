// The text game on the game itself: every action of a fight is listed under words that, typed back, are that action, and
// what cannot be done is answered with the rule that stops it.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { observe, step } from "../../../packages/core/src/index.ts";
import { actionNames, parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import { game } from "../content/index.ts";
import { FIGHTS } from "../content/keys.ts";
import { cardOf } from "../mechanics/fall/data.ts";
import { fallIn, fightOf, inHand } from "./helpers/fight.ts";
import { stage, strike, withCards, withHunt } from "./helpers/hunt.ts";

const KEYS = Object.keys(game.content.cards).filter((k) => cardOf(game, k) !== null && cardOf(game, k)?.source?.basic !== true);
const SOURCES = ["glow", "drift", "heat", "glow", "drift", "heat"].map((c) => `source_${c}`);

describe("every action of a fight, typed as it is listed", () => {
  it("is that action, with the list at hand or without, over random fights", () => {
    let typed = 0;
    for (let seed = 1; seed <= 16; seed++) {
      let x = seed * 7919;
      const roll = (n: number) => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) >>> 8) % n;
      const fight = FIGHTS[roll(FIGHTS.length)]!;
      let s = fightOf(game, fight.key.replaceAll("-", "_"), [...SOURCES, ...Array.from({ length: 14 }, () => KEYS[roll(KEYS.length)]!)], { seed, act: fight.act, hp: 300 });
      for (let i = 0; i < 50 && s.screen.screen === "encounter"; i++) {
        const obs = observe(game, s);
        const named = actionNames(obs);
        for (const { name, legal } of named) {
          expect(parseCommand(name, named, obs, game), name).toMatchObject({ ok: true, legal: { key: legal.key } });
          // The words alone say it too, as they must for a way the list leaves out.
          if (legal.action.t === "play" || legal.action.t === "mech" || legal.action.t === "endTurn") expect(parseCommand(name, [], obs, game), name).toMatchObject({ ok: true, legal: { key: legal.key } });
          typed += 1;
        }
        // "end" alone is the orders the screen shows.
        const ends = named.filter((n) => n.legal.action.t === "endTurn");
        if (ends.length > 0) expect(parseCommand("end", named, obs, game)).toEqual({ ok: true, legal: ends[0]!.legal });
        const plays = named.filter((n) => n.legal.action.t !== "endTurn");
        const pick = plays.length > 0 && roll(6) > 0 ? plays[roll(plays.length)]! : named[roll(named.length)]!;
        const r = step(game, s, pick.legal.action);
        if (!r.ok) throw new Error(`${pick.name}: ${JSON.stringify(r.rejected)}`);
        s = r.state;
      }
    }
    expect(typed).toBeGreaterThan(3000);
  }, 120_000);
});

describe("what is typed and cannot be done", () => {
  const g = withCards(withHunt(game, { turns: [[strike(3)]] }), { test_plain: { power: 2, toughness: 2 }, test_spitter: { power: 1, toughness: 1, rule: ["act: hit(aim,2)"] } });
  const tryIt = (s: GameState, typed: string): string => {
    const obs = observe(g, s);
    const p = parseCommand(typed, actionNames(obs), obs, g);
    if (!p.ok) return p.error;
    const r = step(g, s, p.legal.action);
    return r.ok ? "done" : r.rejected.reason === "illegal" ? (r.rejected.why ?? "") : r.rejected.reason;
  };

  it("is answered with why, and what is not there with its name", () => {
    const s = stage(g, { deck: Array.from({ length: 12 }, () => "test_plain"), floor: [{ key: "test_spitter", power: 1, toughness: 1, isNew: true }] });
    expect(tryIt(s, "Test test_spitter 1 acts")).toMatch(/new|joined/i);
    expect(tryIt(s, "Test test_plain 9 acts")).toContain('"Test test_plain 9" is not on the floor');
    expect(tryIt(s, "play Bosun")).toMatch(/not a card in your hand|not in your hand/i);
    expect(tryIt(s, "End turn: Test test_spitter 1 strikes")).toMatch(/new|joined/i);
    fallIn(g, s).followers[0]!.isNew = false;
    expect(tryIt(s, `play #${inHand(g, s, "test_plain")[0]} young`)).not.toBe("done");
    expect(tryIt(s, `play #${inHand(g, s, "test_plain")[0]}`)).toBe("done");
    expect(tryIt(s, "End turn: Test test_spitter 1 strikes")).toBe("done");
  });

  it("shows its own floor, foes and hand, and names no key and no number nobody could read", () => {
    const s = stage(g, { deck: Array.from({ length: 12 }, () => "test_plain"), fall: 4, floor: [{ power: 2, toughness: 2 }] });
    const text = renderObservation(observe(g, s));
    expect(text).toContain("Food on the sand: 4.");
    expect(text).toContain("Pup 1, 2/2");
    expect(text).not.toMatch(/undefined|NaN|\[object|mech:|play:\d/);
  });
});
