// The pages after a fight: he is asked once, and only where there is something to ask.

import { expect, test } from "vitest";
import type { RunState } from "../../../packages/run/src/index.ts";
import type { Mine } from "../content/index.ts";
import { game, withChairs } from "../content/index.ts";
import { finds } from "../content/gear.ts";
import type { Fight } from "../fight/rules.ts";

type S = RunState<Mine>;
const { rules } = game;
const step = (s: S, key: string): S => ((r) => { if (!r.ok) throw new Error(r.why); return r.state; })(rules.step(s, key));

/** The fight he is in, won in its next turn, with these people signing in it. */
function won(s: S, signs: readonly string[]): S {
  if (s.place.at !== "fight") throw new Error("no fight");
  const f = s.place.fight as Fight, one = { ...f.room[0]!, step: 1, cans: 0, asleep: false, rivals: [], more: 0, full: false, top: false }, boss = [...f.room, ...f.lift].find((m) => m.top === true)!;
  const here = [...signs.map((who, i) => ({ ...one, id: 900 + i, who, week: 1, free: 1 })), { ...boss, more: 0, week: 1, free: 1 }];
  let now: S = { ...s, place: { ...s.place, fight: { ...f, room: here, lift: [], aim: here.map((m) => m.id), patience: f.most } } };
  for (let i = 0; i < 6 && now.place.at === "fight"; i++) now = step(now, "f:end");
  expect(now.place.at).not.toBe("fight");
  return now;
}
/** Every page after the fight up to the first one that `is`; whatever is offered before it he leaves. */
function pagesOf(s: S): { readonly asks: readonly string[]; readonly at: (ask: string) => S | undefined } {
  const asks: string[] = [], seen = new Map<string, S>();
  for (let i = 0; i < 9 && s.asks.length > 0; i++) {
    asks.push(s.asks[0]!.ask);
    seen.has(s.asks[0]!.ask) || seen.set(s.asks[0]!.ask, s);
    s = step(s, ["pass", "decline", "done"].find((k) => rules.legal(s).some((a) => a.key === k))!);
  }
  return { asks, at: (ask) => seen.get(ask) };
}
const inFight = (seed: number, own: Partial<S["own"]> = {}): S => ((s) => {
  s = step(step(s, "decline"), rules.legal(step(s, "decline")).find((a) => a.do === "go")!.key);
  return { ...s, own: { ...s.own, ...own } };
})(withChairs(rules.newRun({ seed, difficulty: "regular" })));

/** 2026-12-29, a player by hand: two pieces were found at once, each had a page, he put both on, and GO ON seemed not to be pressed. */
test("all that is found at once lies on one page", () => {
  let both = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const s = inFight(seed), after = won({ ...s, place: { ...s.place, then: [{ v: "find" }] } as S["place"] }, []), { asks, at } = pagesOf(after), page = at("gear")!.asks[0]!;
    expect(asks.filter((x) => x === "gear")).toHaveLength(1);
    if (page.ask === "gear") both += Number(finds(page, at("gear")!.own.bag).length > 1);
  }
  expect(both).toBeGreaterThan(0);
});

/** 2026-12-29, two players by hand: with their three together they pressed NOBODY five times running. */
test("with three along he is asked only about somebody he has not passed over", () => {
  const along = ["morning", "recovery", "vest"], asked = (s: S, signs: readonly string[]): readonly string[] => ((x) => (x?.ask === "chairs" ? x.from : []))(pagesOf(won(s, signs)).at("chairs")?.asks[0]);
  const s = inFight(3, { along }), first = asked(s, ["banker", "lawyer"]);
  expect(first).toEqual(expect.arrayContaining(["banker", "lawyer"]));
  const turned = inFight(3, { along, passed: [...first] });
  expect(asked(turned, ["banker", "lawyer"])).toEqual([]);
  expect(asked(turned, ["banker", "poster"])).toEqual(["poster"]);
  // With a chair free everybody may come, whatever he said before.
  expect(asked(inFight(3, { along: along.slice(1), passed: [...first] }), ["banker"])).toContain("banker");
  // And NOBODY is what turns them down.
  const page = pagesOf(won(s, ["banker"])).at("chairs")!;
  expect(step(page, "done").own.passed).toContain("banker");
});
