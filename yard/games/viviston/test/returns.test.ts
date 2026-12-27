// Whoever comes back because of a choice (asked for so, 2026-12-24): she can see from the first look at an act's chart where each of
// them stands, and go to all of them, and a signal is always a new one. They took the signals of the next act until then, one after
// the other, and who had begun two or three met none of the new ones, and some of the old ones never.

import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { book } from "../content/index.ts";
import { settled } from "../rules/about.ts";
import { journeys, stopOf, ways } from "../rules/chart.ts";
import { loose } from "../rules/dice.ts";
import type { Page } from "../rules/observe.ts";
import { broughtUp } from "../rules/older.ts";
import type { RunEvent, RunState } from "../rules/types.ts";
import { begin, must, press, quick, wander } from "./quick.ts";

const LAST = book.numbers.acts;
/** Those who come back in the same act where it has a stop for it. */
const SOON = Object.keys(book.signals).filter((id) => typeof book.signals[id]?.back?.when === "number");
const pageOf = (s: RunState): Page => quick.observe(s).page;
const BACK = Object.entries(book.signals).flatMap(([id, x]) => (x.back === undefined ? [] : [{ id, ...x.back }]));
/** An act as it begins after such choices were made in the act before, whoever they come for being aboard. */
function opens(seed: number, act: number, ids: readonly string[] = []): RunState {
  const aboard = ids.flatMap((id) => { const who = book.signals[id]?.needs; return who !== undefined && who in book.people ? [{ id: who, counts: {} }] : []; });
  let s: RunState = { ...begin(seed), people: aboard };
  while (s.act < act) s = press({ ...s, asks: [], place: { at: "seam" }, promises: s.act === act - 1 ? ids.map((id) => ({ id, act: s.act })) : [] }, "on");
  return { ...s, lights: 20 };
}
const meets = (s: RunState, id: string): RunState => ({ ...s, place: { at: "signal", id, about: settled(book, s, id, loose(1)) ?? {} }, shown: { ...s.shown, signals: [...s.shown.signals, id] } });
/** Answers whatever is asked or fought, until she stands on the chart. */
function clears(s: RunState, events: RunEvent[] = []): RunState {
  let now = s;
  for (let i = 0; i < 60 && !(now.place.at === "chart" && now.asks.length === 0); i++) {
    const keys = quick.legal(now).map((a) => a.key), key = keys.find((k) => ["f:slip", "leave", "done", "on"].includes(k)) ?? (keys[0] as string);
    const r = must(now, key);
    events.push(...r.events);
    now = r.state;
  }
  return now;
}
describe("whoever comes back stands on the chart", () => {
  test("each at a stop of its own, of a kind that suits them, and never where a signal, the gate or the boss is", () => {
    const three = (i: number) => [0, 2, 5].map((k) => (BACK[(i + k) % BACK.length] as (typeof BACK)[number]).id);
    for (let seed = 1; seed <= 10; seed++) for (const act of [2, 3]) {
      const ids = three(seed), s = opens(seed, act, ids), stops = s.returns.map((r) => stopOf(s.chart, r.stop));
      expect(s.returns.map((r) => r.id).toSorted(), `${seed}`).toEqual(ids.toSorted());
      expect(new Set(stops.map((x) => x.id)).size).toBe(3);
      for (const [i, x] of stops.entries()) expect(book.signals[s.returns[i]!.id]?.back?.at).toContain(x.kind);
      const seen = quick.observe(s).chart.stops;
      for (const r of s.returns) expect(seen.find((x) => x.id === r.stop)?.returns).toBe(r.id);
      expect(seen.filter((x) => x.returns !== null)).toHaveLength(3);
      expect(s.promises).toEqual([]);
    }
  });
});

describe("a choice that brings somebody back", () => {
  test("shows who and when, says where they will be, and they are there", () => {
    let seen = 0;
    for (const [id, x] of Object.entries(book.signals)) for (const c of x.choices) {
      const back = c.gain.find((u) => u.v === "promise")?.["id"] as string | undefined;
      if (back === undefined) continue;
      const act = x.after === undefined ? (x.acts?.[0] ?? 1) : 2, s = { ...opens(6, act), containers: 5, blood: 30 }, page = pageOf(meets(s, id));
      if (!("at" in page) || page.at !== "signal") throw new Error("no signal");
      const shown = page.choices.find((o) => o.id === c.id)!, [coming] = shown.brings;
      expect(shown.brings.filter((b) => book.signals[b.id]?.orHome !== true)).toHaveLength(1);
      expect(shown.gain + shown.price).not.toMatch(/(?<!blood )back|next act/);
      seen++;
      if (SOON.includes(back)) continue;
      expect(coming).toMatchObject({ id: back, act: act + 1, days: null });
      const next = press({ ...clears(press(meets(s, id), `choose:${c.id}`)), asks: [], place: { at: "seam" } }, "on");
      expect(next.returns.map((r) => r.id)).toContain(back);
      // In the last act nobody can come back, and nothing says so.
      const last = pageOf(meets({ ...opens(6, LAST), containers: 5 }, id));
      if (!("at" in last) || last.at !== "signal") throw new Error("no signal");
      expect(last.choices.find((o) => o.id === c.id)?.brings).toEqual([]);
      if (c.gain.every((u) => u.v === "promise")) expect(last.choices.find((o) => o.id === c.id)).toMatchObject({ open: false, why: "nothing" });
    }
    expect(seen).toBeGreaterThan(5);
  });

  // The Court asks for Claire back only while she is there to be asked for (decided 2026-12-26).
  test("does not, once she for whom they come has left", () => {
    const s = opens(6, 2, ["claireAsked"]), at = s.returns.find((r) => r.id === "claireAsked");
    expect(at).toBeDefined();
    const gone = press(meets(s, "wantsOff"), "choose:mirror");
    expect(gone.people).toEqual([]);
    expect(gone.returns.map((r) => r.id)).not.toContain("claireAsked");
  });

  // Asked for so, 2026-12-24: never days that no way has.
  test("in the same act they stand 3 or 4 days off by every way, and else come in the next; the choice says which, and can be taken back", () => {
    const by = Object.entries(book.signals).flatMap(([id, x]) => x.choices.flatMap((c) => c.gain.filter((u) => u.v === "promise" && SOON.includes(String(u["id"]))).map((u) => ({ id, choice: c.id, back: String(u["id"]) }))));
    expect(by.map((x) => x.back).toSorted()).toEqual(SOON.toSorted());
    const met = { soon: 0, next: 0, never: 0 };
    // Twelve runs, and as many more as it takes to have met each case: a new number of a ship sends all of them other ways.
    const thin = (): boolean => Object.values(met).some((n) => n < 3);
    for (let seed = 1; seed <= 12 || (thin() && seed <= 60); seed++) wander(seed, (was, events) => {
      if (!events.some((e) => e.e === "stop") || stopOf(was.chart, was.at).kind !== "signal") return;
      for (const { id, choice, back } of by) {
        const s = meets({ ...was, containers: 3, blood: 30, racks: was.racks + 1, asks: [], promises: [], returns: was.returns.filter((r) => r.id !== back), shown: { ...was.shown, signals: [] } }, id), page = pageOf(s);
        if (!("at" in page) || page.at !== "signal") throw new Error("no signal");
        const shown = page.choices.find((o) => o.id === choice)!, [coming] = shown.brings, kinds = book.signals[back]!.back!.at as readonly string[];
        const far = journeys(s.chart, s.at, s.been), least = ways(s.chart, s.at, (x) => x.kind !== "boss");
        if (coming?.days == null) {
          // No stop that suits them, and that nobody stands at, is so far off.
          for (const x of s.chart.stops) if (kinds.includes(x.kind) && far.has(x.id) && !s.returns.some((r) => r.stop === x.id)) expect(least.get(x.id)!.days < 3 || far.get(x.id)!.days > 4, x.id).toBe(true);
          if (s.act === LAST) { expect(coming).toBe(undefined); met.never++; continue; }
          expect(coming).toMatchObject({ id: back, act: s.act + 1 });
          expect(press(s, `choose:${choice}`).promises).toMatchObject([{ id: back, act: s.act }]);
          met.next++;
          continue;
        }
        const r = must(s, `choose:${choice}`), there = r.state.returns.find((x) => x.id === back)!, stop = stopOf(s.chart, there.stop);
        expect(r.reveals).toBe(false);
        expect(r.state.promises).toEqual([]);
        expect(s.returns.map((x) => x.stop)).not.toContain(stop.id);
        expect([stop.kind, kinds.includes(stop.kind)]).toEqual([coming.at, true]);
        expect([3, 4]).toContain(coming.days);
        expect([far.get(stop.id)!.days, least.get(stop.id)!.days >= 3]).toEqual([coming.days, true]);
        const chart = clears(r.state);
        expect(quick.observe(chart).chart.stops.find((x) => x.id === stop.id)?.returns).toBe(back);
        if (far.get(stop.id)!.halts === null) expect(press({ ...chart, lights: 20 }, `go:${stop.id}`)).toMatchObject({ place: { at: "signal", id: back }, day: chart.day + coming.days });
        met.soon++;
      }
    });
    expect(Object.entries(met).filter(([, n]) => n < 3)).toEqual([]);
  });
});

// What a choice bought for the next fight was lost without a word where the next fight had it already.
test("two of the same before a fight are two: the next fight takes one, and the fight after it the other", () => {
  const s: RunState = { ...opens(10, 1), begins: ["wounded"], containers: 5 }, id = Object.keys(book.signals).find((x) => book.signals[x]!.choices.some((c) => [...c.price, ...c.gain].some((u) => u.v === "next" && u["how"] === "unseen")))!;
  const by = book.signals[id]!.choices.find((c) => [...c.price, ...c.gain].some((u) => u.v === "next" && u["how"] === "unseen"))!;
  const twice = clears(press(meets({ ...s, begins: ["unseen", "wounded"] }, id), `choose:${by.id}`));
  expect(twice.begins.toSorted()).toEqual(["unseen", "unseen", "wounded"]);
  const met: string[][] = [];
  let now = twice;
  for (const x of now.chart.stops.filter((k) => k.kind === "fight").slice(0, 3)) {
    if (now.been.includes(x.id)) continue;
    const before = now.begins.length;
    now = { ...now, at: x.lanes[0]!.to, been: [...now.been, x.lanes[0]!.to], blood: 30, lights: 20 };
    const there = press(now, `go:${x.id}`), { fight } = there.place as unknown as { fight: { setup: { begins: string[] } } };
    met.push(fight.setup.begins.toSorted());
    expect(there.begins).toHaveLength(before - fight.setup.begins.length);
    now = clears(there);
  }
  expect(met.slice(0, 3)).toEqual([["unseen", "wounded"], ["unseen"], []]);
});

// Until 2026-12-24 whoever came back took a signal of the next act, or of the one after it.
test("a run that an older build saved while somebody was to come back still brings them", () => {
  for (const commit of ["493ad4aca", "59d0d7c13"]) {
    const { saves } = JSON.parse(readFileSync(new URL(`./fixtures/saves-${commit}.json`, import.meta.url), "utf8")) as { saves: Record<string, RunState> };
    for (const [what, saved] of Object.entries(saves)) { const s = broughtUp(book, saved); expect([...s.returns, ...s.promises].map((p) => p.id).toSorted(), what).toEqual(saved.promises.map((p) => p.id).toSorted()); }
  }
});
