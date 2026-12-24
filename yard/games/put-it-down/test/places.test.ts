// The places between the fights that are this game's own.

import { expect, test } from "vitest";
import { type RunState, rulesOf } from "../../../packages/run/src/index.ts";
import { type Mine, book, game } from "../content/index.ts";
import { EVENTS } from "../content/events.ts";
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
  expect(keys(home(10, 5))).toEqual(["leave"]);
});

test("a morning spent to its last minute where nobody is home is as gone as one spent in a fight", () => {
  expect(after(home(20, 5), "rest:down").own.late).toBe(true);
  expect(after(home(21, 5), "rest:down").own.late).toBe(false);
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
