// Random encounters: what the owner has ruled, and what the page promises.

import { expect, test } from "vitest";
import { loose, pick } from "../../../packages/run/src/index.ts";
import type { RunState, Use } from "../../../packages/run/src/index.ts";
import { cityOf, elsewhere, map } from "../content/cities.ts";
import { EVENTS } from "../content/events.ts";
import { PERSONS } from "../fight/joins.ts";
import { BUILDINGS } from "../fight/people.ts";
import type { Mine } from "../content/index.ts";
import { game } from "../content/index.ts";
import { engine } from "../client/engine.ts";
import { namespaceOf } from "../../../packages/shell/src/game.ts";
import { Session } from "../../../packages/shell/src/session/session.ts";

type S = RunState<Mine>;
const { rules } = game;
const step = (s: S, key: string): S => ((r) => { if (!r.ok) throw new Error(r.why); return r.state; })(rules.step(s, key));

/** Every encounter met on the way through so many runs in which no fight is lost: he goes on wherever he likes and takes any choice there is. */
function met(runs: number, each: (s: S) => void): void {
  for (let seed = 1; seed <= runs; seed++) {
    const d = loose(seed);
    let s = rules.newRun({ seed, difficulty: "regular" });
    for (let i = 0; i < 400 && rules.ended(s) === null; i++) {
      if (s.place.at === "encounter" && s.asks.length === 0 && s.place.done === null) each(s);
      // Whoever fights is let through: only the way counts here.
      if (s.place.at === "fight" && s.asks.length === 0) s = s.place.rank === "boss" ? { ...rules.newRun({ seed: seed * 100 + s.act, difficulty: "regular" }), act: 9 } : { ...s, place: { at: "chart" } };
      if (s.act === 9) break;
      s = step(s, pick(d, rules.legal(s)).key);
    }
  }
}

/** Whether anything but beds lies on some way from here to the last building: a bed in the middle of a street has more behind it. */
const more = (s: S, from: readonly string[]): boolean => from.some((id) => ((x) => x.kind !== "boss" && (x.kind !== "rest" || more(s, x.next)))(s.chart.stops.find((y) => y.id === id)!));
// The owner, 29 December 2026 (BRIEF 5.249): "Moving the player should be an optional thing", "It only makes sense if you have multiple paths",
// "with the chance to take more encounters, but on a different path than the one that you had chosen".
test("a bus that goes somewhere else is a choice, passes nothing over, and comes only where there is another street with more on it", () => {
  let came = 0;
  met(60, (s) => {
    if (s.place.at !== "encounter" || s.place.id !== "wrongbus") return;
    came++;
    const at = s.chart.stops.find((x) => x.id === s.path.at(-1))!, others = elsewhere(s), keys = rules.legal(s).map((a) => a.key);
    expect(others.length).toBeGreaterThan(0);
    for (const x of others) {
      expect(at.next).not.toContain(x.id);
      expect(x.row).toBe(at.row + 1);
      expect(more(s, x.next)).toBe(true);
    }
    const goes = (then: S): string[] => rules.legal(then).flatMap((a) => (a.do === "go" ? [a.stop] : [])).sort();
    expect(keys).toContain("leave");
    expect(goes(step(s, "leave"))).toEqual([...at.next].sort());
    const on = step(s, "choose:stay"), new_ = others[0]!.id;
    expect(goes(on)).toEqual([...at.next, ...others.map((x) => x.id)].sort());
    // Only the next stop is free: from there on the streets hold again.
    const there = step(on, `go:${new_}`);
    expect(there.own.roams).toBe(false);
  });
  expect(came).toBeGreaterThan(0);
});

test("what a choice says it takes and gives is what happens, a gamble one of its two ways, and none comes twice in a run", () => {
  const sum = (uses: readonly Use[], v: string): number => uses.reduce((n, u) => n + (u.v === v ? Number(u["n"]) : 0), 0);
  met(40, (s) => {
    expect(new Set(s.shown.events).size).toBe(s.shown.events.length);
    const { page } = rules.observe(s);
    if (!("at" in page) || page.at !== "encounter") throw new Error("no encounter");
    for (const o of page.options.filter((x) => x.shut === null)) {
      const then = step(s, `choose:${o.id}`), ways = o.gives.flatMap((u) => (u.v === "chance" ? [u["win"], u["lose"]] : [])) as (readonly Use[])[];
      const came = (ways.length === 0 ? [[]] : ways).map((way) => ((all) => [sum(all, "heal") - sum(all, "hurt"), sum(all, "gold") - sum(all, "pay")])([...o.pays, ...o.gives, ...way]));
      if (o.gives.some((u) => u.v === "purse") || o.pays.some((u) => u.v === "office")) continue;
      expect(came, `${page.id} ${o.id}`).toContainEqual([then.health - s.health, then.gold - s.gold]);
    }
  });
});

test("what no run has met yet comes before what one has, and a run saved in an elevator of an earlier build goes on", () => {
  const known = ["accounts", "mirror", "movers", "clipboard", "voice", "pitch", "leaving", "alarms", "retired", "sleep", "bet"];
  let first: string | null = null;
  for (let seed = 1; seed < 40 && first === null; seed++) {
    let s = engine.newRun({ seed, difficulty: "regular", variant: null }, { runs: 1, met: known });
    const d = loose(seed);
    for (let i = 0; i < 60 && first === null; i++) {
      if (s.place.at === "fight" && s.asks.length === 0) { if (s.place.rank === "boss") break; s = { ...s, place: { at: "chart" } }; }
      if (s.place.at === "encounter" && s.chart.stops.find((x) => x.id === s.path.at(-1))!.kind === "unknown") first = s.place.id;
      else s = step(s, pick(d, rules.legal(s)).key);
    }
    if (first !== null) {
      const { met: _, later: __, settled: ___, roams: ____, ...own } = s.own, old = { ...s, own, place: { at: "event", id: "bet" }, asks: [] };
      expect(engine.migrateSave?.(old, "", "")?.place).toMatchObject({ at: "encounter", id: "bet", done: null });
    }
  }
  expect(first).toBe("club");
});

/** 2026-12-29, a player by hand on Regular: a lunch that went wrong was taken back, and "the bet has no risk". */
test("what an encounter has drawn by lot can't be taken back on Regular either, and what it has not can", () => {
  const drawn = (s: S): number => Object.values(s.dice.rolled).reduce((a, b) => a + b, 0), came = { by: 0, not: 0 };
  met(25, (s) => {
    for (const { key } of rules.legal(s)) {
      if (!key.startsWith("choose:")) continue;
      const session = Session.fixture({ id: "t", engine, ns: namespaceOf("t") }, s, engine.profiles.fresh), along = [s];
      for (let press: string | undefined = key; press !== undefined; press = session.legal().find((l) => l.key.startsWith("pick:"))?.key) {
        expect(session.act(press)).toMatchObject({ ok: true });
        along.push(step(along.at(-1)!, press));
      }
      while (session.undo());
      const lot = along.findLastIndex((x, i) => i > 0 && drawn(x) > drawn(along[i - 1]!));
      came[lot > 0 ? "by" : "not"]++;
      expect(session.obs(), key).toEqual(rules.observe(along[Math.max(0, lot)]!));
    }
  });
  expect(Math.min(came.by, came.not)).toBeGreaterThan(5);
});

/** 2026-12-30: a run with all five executives on his list ended in an error on the bus, for there was nobody left to be drawn; and a run that had been in every office of its city would have. */
test("whoever has everybody on his list and has seen every office can still meet every encounter", () => {
  let met = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const new_ = rules.newRun({ seed, difficulty: "regular" });
    for (let act = 1; act <= 4; act++) {
      const chart = map.draw(loose(seed), act), s: S = { ...new_, act, chart, path: [chart.stops[0]!.id], shown: { ...new_.shown, groups: Object.keys(BUILDINGS) }, deck: [...new_.deck, ...Object.keys(PERSONS).map((id, i) => ({ uid: `p${i}`, id, level: 0 }))] };
      for (const [id, e] of Object.entries(EVENTS)) if ((e.acts ?? [act]).includes(act) && (e.city ?? cityOf(chart)) === cityOf(chart) && e.when?.(s) !== false) (met++, expect(() => e.draws?.(s, loose(7)), `${id}, ${cityOf(chart)}`).not.toThrow());
    }
  }
  expect(met).toBeGreaterThan(200);
});

// Regression (a player by hand, 30 December 2026): The Rules of This Elevator pays after each of the next three fights, and it came one bed before the last building of the run.
test("in the last act nothing is promised for later that can no longer come", () => {
  const FIGHTS: readonly string[] = ["fight", "hard", "boss"];
  let promised = 0;
  for (let seed = 1; seed <= 120; seed++) {
    const d = loose(seed), begun = rules.newRun({ seed, difficulty: "regular" });
    let s: S = { ...begun, act: game.content.numbers.acts, chart: map.draw(d, game.content.numbers.acts), path: [], place: { at: "chart" }, asks: [] };
    for (let i = 0; i < 60 && s.place.at !== "end"; i++) {
      if (s.place.at === "fight" && s.asks.length === 0) { if (s.place.rank === "boss") break; s = { ...s, place: { at: "chart" } }; }
      if (s.place.at === "encounter" && s.asks.length === 0 && s.place.done === null && s.place.times === 0) {
        const fewest = (ids: readonly string[]): number => (ids.length === 0 ? 0 : Math.min(...ids.map((id) => ((x) => fewest(x.next) + (FIGHTS.includes(x.kind) ? 1 : 0))(s.chart.stops.find((x) => x.id === id)!))));
        const left = fewest(s.chart.stops.find((x) => x.id === s.path.at(-1))!.next), { id, drawn, times } = s.place;
        // After the last fight of all nothing is of use any more.
        for (const u of EVENTS[id]!.tells({ ...drawn, times }).options.flatMap((o) => o.gain)) if (u.v === "due") (promised++, expect(left, id).toBeGreaterThan(u.each.length));
      }
      s = step(s, pick(d, rules.legal(s)).key);
    }
  }
  expect(promised).toBeGreaterThan(0);
});
