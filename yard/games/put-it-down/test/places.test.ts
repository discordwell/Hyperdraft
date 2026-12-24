// The places between the fights that are this game's own.

import { expect, test } from "vitest";
import { type RunState, rulesOf } from "../../../packages/run/src/index.ts";
import { type Mine, book, game } from "../content/index.ts";
import { engine } from "../client/engine.ts";
import { EVENTS } from "../content/events.ts";
import type { Fight } from "../fight/beam.ts";
import { door } from "../fight/door.ts";
import { GROUPS } from "../fight/foes.ts";

const { rules } = game;
/** A floor where nobody is home, come to with so much of the morning and of the health left. */
const home = (gold: number, health: number): RunState<Mine> => ({ ...rules.newRun({ seed: 1, difficulty: "regular" }), place: { at: "rest" }, gold, health });
const keys = (s: RunState<Mine>): readonly string[] => rules.legal(s).map((a) => a.key);
function after(s: RunState<Mine>, ...acts: readonly string[]): RunState<Mine> {
  for (const key of acts) {
    const r = rules.step(s, key);
    if (!r.ok) throw new Error(r.why);
    s = r.state;
  }
  return s;
}

test("where nobody is home it is put down as often as the morning lasts, 20 minutes for 3 rungs, and only going on leaves", () => {
  const twice = after(home(100, 5), "rest:down", "rest:down");
  expect([twice.gold, twice.health, twice.place]).toEqual([60, 11, { at: "rest" }]);
  expect(after(twice, "leave").place).toEqual({ at: "chart" });
});

test("tuning a key takes 30 minutes and comes back to the same floor", () => {
  const s = after(home(70, 16), "rest:tune", "pick:c1");
  expect([s.gold, s.deck[0]!.level, s.place, s.asks]).toEqual([40, 1, { at: "rest" }, []]);
  expect(keys(s)).toEqual(["rest:tune", "leave"]);
});

test("what there is no time for, or no need of, can't be done, and the page says which", () => {
  const shut = (s: RunState<Mine>) => ((p) => ("at" in p && p.at === "rest" && "offers" in p ? p.offers.map((x) => x.shut) : null))(rules.observe(s).page);
  expect(shut(home(25, 16))).toEqual(["heal", "pay"]);
  expect(keys(home(10, 16))).toEqual(["leave"]);
});

// A stranger's last floor before the lift was a page with nothing to do on it, his minutes being spent (12-24).
test("with no time left to put it down they stand still for a breath, once, for 2 rungs and no minute, and go on", () => {
  for (const gold of [0, 19]) {
    expect(keys(home(gold, 5))).toEqual(["rest:breath", "leave"]);
    const s = after(home(gold, 5), "rest:breath");
    expect([s.gold, s.health, s.place]).toEqual([gold, 7, { at: "chart" }]);
  }
  expect(keys(home(20, 5))).toEqual(["rest:down", "leave"]);
});

test("a morning spent to its last minute where nobody is home is as gone as one spent in a fight", () => {
  expect(after(after(home(20, 5), "rest:down"), "leave").own.late).toBe(true);
  expect(after(after(home(21, 5), "rest:down"), "leave").own.late).toBe(false);
});

/** A run that has come so many floors up, the last of them where nobody is home. */
const upTo = (floors: number, ...things: readonly string[]): RunState<Mine> => ((s) => ({ ...s, path: Array.from({ length: floors }, (_, i) => s.chart.stops.find((x) => x.row === i)!.id), artifacts: things.map((id) => ({ id, counts: {} })) }))(home(100, 16));

test("the cake is handed in on floor 12 and nowhere before, tunes three keys, and is gone", () => {
  expect(keys(upTo(7, "cake"))).not.toContain("rest:cake");
  expect(keys(upTo(12))).not.toContain("rest:cake");
  const s = after(upTo(12, "cake", "oil"), "rest:cake", "pick:c1", "pick:c2", "pick:c3");
  expect([s.artifacts.map((a) => a.id), s.deck.filter((c) => c.level === 1).length, s.gold, s.place]).toEqual([["oil"], 3, 100, { at: "rest" }]);
  expect(keys(s)).not.toContain("rest:cake");
});

test("the wedding gives the cake for a rung, and from the eighth floor on it does not come any more", () => {
  const s = after({ ...upTo(3), place: { at: "event", id: "wedding" } }, "choose:smile");
  expect([s.health, s.artifacts.map((a) => a.id), s.shown.events.includes("wedding")]).toEqual([15, ["cake"], false]);
  expect(after(upTo(7), "rest:tune", "pick:c1").shown.events).toContain("wedding");
});

test("a cake that slid off in a fight is gone from the run", () => {
  const s = upTo(3, "cake", "oil");
  const fight = (lid: readonly string[]): RunState<Mine> => {
    const f = door.start({ seed: 1, act: 1, rank: "fight", group: "lunch", foes: [], deck: s.deck, artifacts: s.artifacts, health: 16, healthMax: 16, rules: rulesOf(book, s) });
    return after({ ...s, place: { at: "fight", rank: "fight", group: "lunch", then: [], fight: { ...f, lid } } as never }, "f:end");
  };
  expect(fight(["cake", "oil"]).artifacts.map((a) => a.id)).toEqual(["cake", "oil"]);
  expect(fight(["oil"]).artifacts.map((a) => a.id)).toEqual(["oil"]);
});

test("whoever gives in to the first thing one tries is met on the first floor and on none after it", () => {
  for (let seed = 1; seed < 40; seed++) {
    let s = rules.newRun({ seed, difficulty: "regular" });
    const met: boolean[] = [];
    // Up the house by whichever way comes first, every fight counted as won.
    for (let n = 0; n < 12; n++) {
      s = { ...s, place: { at: "chart" }, asks: [] };
      s = after(s, keys(s)[0]!);
      if (s.place.at === "fight" && s.place.rank === "fight") met.push(GROUPS[s.place.group]!.soft === true);
    }
    expect(met).toEqual(met.map((_, i) => i === 0));
  }
});

test("every trade at every stop can be made by whoever has its price, and gives what its key says", () => {
  for (const [id, story] of Object.entries(EVENTS))
    for (const choice of story.choices) {
      const from: RunState<Mine> = { ...home(200, 8), place: { at: "event", id } };
      const to = after(from, `choose:${choice.id}`);
      const [pays, gives] = [new Set<string>(choice.price.map((u) => u.v)), new Set<string>(choice.gain.map((u) => u.v))];
      expect.soft({ id: `${id}:${choice.id}`, minutes: to.gold < from.gold, rungs: to.health < from.health, more: to.health > from.health, keys: to.deck.length > from.deck.length, things: to.artifacts.length > from.artifacts.length, asks: to.asks.length > 0 })
        .toEqual({ id: `${id}:${choice.id}`, minutes: pays.has("pay"), rungs: pays.has("hurt"), more: gives.has("heal"), keys: gives.has("card") || pays.has("card"), things: gives.has("gain"), asks: ["upgrade", "remove", "copy", "artifact"].some((v) => gives.has(v)) });
    }
});

// A stranger won the hardest floor and was handed the one thing that did nothing for his deck (12-24).
test("a hard floor and a landing lay out two things for the lid, and one of them or none is taken up", () => {
  const start = rules.newRun({ seed: 1, difficulty: "hard" }), group = Object.keys(GROUPS).find((id) => GROUPS[id]!.rank === "hard")!;
  const s: RunState<Mine> = { ...start, path: [start.chart.stops[0]!.id], place: { at: "fight", rank: "hard", group, then: [], fight: door.start({ seed: 1, act: 1, rank: "hard", group, foes: GROUPS[group]!.foes, deck: start.deck, artifacts: [], health: 16, healthMax: 16, rules: { mends: 0, price: 1, rest: 1, foeHits: 1, ...book.numbers.rules } as never }) } };
  // The last of them wants nothing more, and goes as the turn ends.
  const f = (s.place as unknown as { fight: Fight }).fight;
  Object.assign(f, { waits: [], who: f.who.slice(0, 1).map((w) => ({ ...w, place: 4, want: 1 })), stay: { ...f.stay, tune: 5 }, arms: [30, 30] });
  const won = after(s, "f:end"), ask = won.asks[0] as { readonly artifacts: readonly string[] };
  expect([won.artifacts, won.asks.length, ask.artifacts.length]).toEqual([[], 2, 2]);
  expect(keys(won)).toEqual([...ask.artifacts.map((id) => `artifact:${id}`), "decline"]);
  expect(after(won, `artifact:${ask.artifacts[1]}`).artifacts.map((a) => a.id)).toEqual([ask.artifacts[1]]);
  // The keys come last, as after every other fight, and behind them the map.
  const last = after(won, "decline");
  expect([last.artifacts, keys(last).at(-1), after(last, "pass").asks]).toEqual([[], "pass", []]);
});
test("the map says of a hard floor that it gives a thing for the lid", () => {
  for (let seed = 1; seed < 9; seed++) for (const x of engine.observe(engine.newRun({ seed, difficulty: "hard", variant: null }, engine.profiles.fresh)).chart.stops) expect([x.kind, x.pays?.artifact ?? false]).toEqual([x.kind, x.kind === "hard"]);
});
