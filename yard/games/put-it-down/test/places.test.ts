// The stops between the fights.

import { expect, test } from "vitest";
import type { RunState } from "../../../packages/run/src/index.ts";
import { engine } from "../client/engine.ts";
import { EVENTS } from "../content/events.ts";
import { type Mine, book, game } from "../content/index.ts";
import type { Fight } from "../fight/beam.ts";
import { door } from "../fight/door.ts";
import { GROUPS } from "../fight/foes.ts";

const { rules } = game;
/** A floor where nobody is home, come to with so much of the morning and of the health left. */
const home = (gold: number, health: number): RunState<Mine> => ({ ...rules.newRun({ seed: 1, difficulty: "regular" }), place: { at: "rest" }, gold, health });
const keys = (s: RunState<Mine>): readonly string[] => rules.legal(s).map((a) => a.key);
const after = (s: RunState<Mine>, ...acts: readonly string[]): RunState<Mine> => acts.reduce((at, key) => { const r = rules.step(at, key); if (!r.ok) throw new Error(r.why); return r.state; }, s);

// A stranger's last floor before the lift was a page with nothing to do on it, his minutes being spent (12-24).
test("with no time left to put it down where nobody is home they still stand still for a breath, once, for no minute", () => {
  const s = after(home(0, 5), "rest:breath");
  expect([s.gold, s.health > 5, s.place]).toEqual([0, true, { at: "chart" }]);
  expect(keys(home(100, 5))).not.toContain("rest:breath");
});

// Minutes that were spent at an open door or where nobody is home made nobody late, though the words said that they do (12-24).
test("the last minute of the morning spent between the fights makes them as late as one spent in a fight", () => {
  expect([20, 21].map((gold) => after(home(gold, 5), "rest:down", "leave").own.late)).toEqual([true, false]);
});

// Two new players saw half an hour gone before they had picked a key, and nothing said that BACK gives it back (12-28).
test("where nobody is home the minutes for tuning go with the key that is picked, and looking costs none", () => {
  const s = home(100, 16), list = after(s, "rest:tune"), tuned = after(list, keys(list).find((k) => k.startsWith("pick:"))!);
  expect([list.gold, after(list, "back").gold, after(list, "back").place, tuned.gold < s.gold, tuned.place]).toEqual([s.gold, s.gold, { at: "rest" }, true, { at: "rest" }]);
  expect(tuned.deck.filter((c) => c.level > 0).length).toBe(s.deck.filter((c) => c.level > 0).length + 1);
});

// A stranger won the hardest floor and was handed the one thing that did nothing for his deck (12-24).
test("a hard floor lays out more than one thing for the lid, and one of them or none is taken up, before the keys", () => {
  const start = rules.newRun({ seed: 1, difficulty: "hard" }), group = Object.keys(GROUPS).find((id) => GROUPS[id]!.rank === "hard")!;
  // The map says so before one goes there.
  expect(engine.observe(engine.newRun({ seed: 1, difficulty: "hard", variant: null }, engine.profiles.fresh)).chart.stops.flatMap((x) => (x.kind === "hard" ? [x.pays?.artifact] : [])).every((x) => x === true)).toBe(true);
  const f: Fight = door.start({ seed: 1, act: 1, rank: "hard", group, foes: GROUPS[group]!.foes, deck: start.deck, artifacts: [], health: 16, healthMax: 16, rules: { mends: 0, price: 1, rest: 1, foeHits: 1, ...book.numbers.rules } as never });
  // The last of them wants nothing more, and goes as the turn ends.
  const last: Fight = { ...f, waits: [], who: f.who.slice(0, 1).map((w) => ({ ...w, place: 4, want: 1 })), stay: { ...f.stay, tune: 5 }, arms: [30, 30] };
  const won = after({ ...start, path: [start.chart.stops[0]!.id], place: { at: "fight", rank: "hard", group, then: [], fight: last } } as RunState<Mine>, "f:end"), laid = keys(won).filter((k) => k !== "decline");
  expect([won.artifacts, laid.length > 1, laid.every((k) => k.startsWith("artifact:"))]).toEqual([[], true, true]);
  expect(after(won, laid[1]!).artifacts.map((a) => `artifact:${a.id}`)).toEqual([laid[1]]);
  expect([after(won, "decline").artifacts, keys(after(won, "decline")).includes("pass")]).toEqual([[], true]);
});

test("every trade can be made by whoever has its price, and gives what its key says", () => {
  for (const [id, story] of Object.entries(EVENTS)) for (const choice of story.choices) {
    const from: RunState<Mine> = { ...home(200, 8), place: { at: "event", id } }, to = after(from, `choose:${choice.id}`), pays = choice.price.map((u) => u.v as string), gives = choice.gain.map((u) => u.v as string);
    expect.soft({ of: `${id}:${choice.id}`, minutes: to.gold < from.gold, rungs: Math.sign(to.health - from.health), keys: to.deck.length > from.deck.length, things: to.artifacts.length > from.artifacts.length, asks: to.asks.length > 0 })
      .toEqual({ of: `${id}:${choice.id}`, minutes: pays.includes("pay"), rungs: pays.includes("hurt") ? -1 : gives.includes("heal") ? 1 : 0, keys: [...pays, ...gives].includes("card"), things: gives.includes("gain"), asks: ["upgrade", "remove", "copy", "artifact"].some((v) => gives.includes(v)) });
  }
});

// At 15 of 16 rungs Soup for Two said "Get 4 rungs back." and gave 1 (another reader, 12-26).
test("where fewer rungs are broken than a trade or a rest mends, its key says how many come back", () => {
  const at = { ...home(200, 15), place: { at: "event", id: "soup" } } as RunState<Mine>, page = engine.observe(at as never).page as unknown as { readonly choices: readonly { readonly id: string; readonly gain: string }[] };
  expect([page.choices.find((c) => c.id === "eat")!.gain, after(at, "choose:eat").health]).toEqual(["Get 1 rung back.", 16]);
});
