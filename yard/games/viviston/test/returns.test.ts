// Whoever comes back because of a choice (asked for so, 2026-12-24): she can see from the first look at an act's chart where each of
// them stands, and go to all of them, and a signal is always a new one. They took the signals of the next act until then, one after
// the other, and who had begun two or three met none of the new ones, and some of the old ones never.

import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { COMES_BACK } from "../content/words.ts";
import { book } from "../content/index.ts";
import { journeys, stopOf, ways } from "../rules/chart.ts";
import type { Page } from "../rules/observe.ts";
import { broughtUp } from "../rules/older.ts";
import { comingBy } from "../rules/returns.ts";
import type { RunEvent, RunState } from "../rules/types.ts";
import { begin, must, press, quick, wander } from "./quick.ts";

const LAST = book.numbers.acts;
/** Those who come back in the same act where it has a stop for it. */
const SOON = Object.keys(book.signals).filter((id) => typeof book.signals[id]?.back?.when === "number");
const pageOf = (s: RunState): Page => quick.observe(s).page;
const BACK = Object.entries(book.signals).flatMap(([id, x]) => (x.back === undefined ? [] : [{ id, ...x.back }]));
/** An act as it begins after such choices were made in the act before. */
function opens(seed: number, act: number, ids: readonly string[] = []): RunState {
  let s = begin(seed);
  while (s.act < act) s = press({ ...s, asks: [], place: { at: "seam" }, promises: s.act === act - 1 ? ids.map((id) => ({ id, act: s.act })) : [] }, "on");
  return { ...s, lights: 20 };
}
const meets = (s: RunState, id: string): RunState => ({ ...s, place: { at: "signal", id }, shown: { ...s.shown, signals: [...s.shown.signals, id] } });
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
/** Sails to a stop, making those on the way that she must; ends as she comes there. */
function sails(s: RunState, id: string): RunState {
  let now = { ...clears(s), blood: 30 };
  for (let i = 0; i < 40; i++) {
    const { halts } = journeys(now.chart, now.at, now.been).get(id) ?? {};
    now = press({ ...now, lights: 20, blood: 30 }, `go:${halts ?? id}`);
    if (halts == null) return now;
    now = clears(now);
  }
  throw new Error("never came there");
}

describe("whoever comes back stands on the chart", () => {
  test("each at a stop of its own, of a kind that suits them, and never where a signal, the gate or the boss is", () => {
    const three = (i: number) => [0, 2, 5].map((k) => (BACK[(i + k) % BACK.length] as (typeof BACK)[number]).id);
    for (let seed = 1; seed <= 90; seed++) for (const act of [2, 3]) {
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

  test("and the chart, the fights and every other roll are as they would be without them", () => {
    for (let seed = 1; seed <= 40; seed++) {
      const { returns, promises, ...s } = opens(seed, 2, ["maudBack", "blanketBack"]), { returns: _, promises: __, ...plain } = opens(seed, 2);
      expect(returns).toHaveLength(2);
      expect(s).toEqual(plain);
    }
  });

  test("she comes to all three in one act, meets each before the stop's own business, and that then comes at no day more", () => {
    for (let seed = 1; seed <= 25; seed++) {
      const ids = ["maudBack", "supperPaid", "usherAgain"];
      let s: RunState = { ...opens(seed, 2, ids), containers: 3 };
      const at = Object.fromEntries(s.returns.map((r) => [r.id, r.stop]));
      for (const id of ids) {
        // One of them can stand on the way to another: then she has met them there.
        if (s.been.includes(at[id]!)) { expect(s.shown.signals).toContain(id); continue; }
        s = { ...sails(s, at[id]!), containers: 3 };
        expect(s.place).toEqual({ at: "signal", id });
        // The days a choice itself costs are the same as at a signal.
        const elsewhere = (key: string) => { let x = press({ ...s, returns: [] }, key); while (x.asks.length > 0) x = press(x, quick.legal(x)[0]!.key); return x.day; };
        const stop = stopOf(s.chart, at[id]!), first = quick.legal(s).map((a) => a.key).find((k) => k.startsWith("choose:"))!;
        let next = press(s, first);
        while (next.asks.length > 0) next = press(next, quick.legal(next)[0]!.key);
        expect(next.day).toBe(elsewhere(first));
        const own = { fight: "fight", hard: "fight", port: "port", quiet: "quiet", graveyard: "graveyard" }[stop.kind as string];
        // A choice may cost a fight, and that comes before what the stop is.
        if (!book.signals[id]?.choices.some((c) => first === `choose:${c.id}` && c.price.some((u) => u.v === "fight"))) expect(next.place.at, `${id} at ${stop.kind}`).toBe(own);
        expect(next.returns.some((r) => r.id === id)).toBe(false);
        s = clears(next);
      }
    }
  });

  test("before a fight, and what they give holds for that very fight", () => {
    const s = opens(3, 2, ["blanketBack"]), there = sails(s, s.returns[0]!.stop);
    expect([there.place.at, pageOf(there)]).toMatchObject(["signal", { at: "signal", id: "blanketBack" }]);
    const by = book.signals["blanketBack"]!.choices.find((c) => c.gain.some((u) => u.v === "next"))!, fight = press({ ...there, containers: 5 }, `choose:${by.id}`);
    expect(fight.place).toMatchObject({ at: "fight", group: stopOf(s.chart, s.returns[0]!.stop).group, fight: { setup: { begins: ["unseen"] } } });
  });

  test("who finds no stop of any kind that suits them comes in the next act", () => {
    const s = opens(4, 1), crowd = { ...s, asks: [], place: { at: "seam" as const }, promises: Array.from({ length: 6 }, () => ({ id: "blanketBack", act: 1 })) };
    const next = press(crowd, "on"), room = next.chart.stops.filter((x) => x.kind === "fight" || x.kind === "hard").length;
    expect([next.returns.length, next.promises.length]).toEqual([Math.min(6, room), 6 - Math.min(6, room)]);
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
      expect(shown.brings.filter((b) => b.id !== "wilfWrites" || back === "wilfWrites")).toHaveLength(1);
      expect(shown.gain + shown.price).not.toMatch(/back|next act/);
      seen++;
      if (SOON.includes(back)) continue;
      expect(coming).toMatchObject({ id: back, act: act + 1, days: null });
      expect(COMES_BACK.when(coming!)).toBe(`${COMES_BACK.where(coming!).split(" will be ")[0]} in act ${act + 1}`);
      const next = press({ ...clears(press(meets(s, id), `choose:${c.id}`)), asks: [], place: { at: "seam" } }, "on");
      expect(next.returns.map((r) => r.id)).toContain(back);
      // In the last act nobody can come back, and nothing says so.
      const last = pageOf(meets({ ...opens(6, LAST), containers: 5 }, id));
      if (!("at" in last) || last.at !== "signal") throw new Error("no signal");
      for (const o of last.choices) expect(o.brings).toEqual([]);
      if (c.gain.every((u) => u.v === "promise")) expect(last.choices.find((o) => o.id === c.id)).toMatchObject({ open: false, why: "nothing" });
    }
    expect(seen).toBeGreaterThan(5);
    expect(COMES_BACK.where({ id: "maudBack", act: 2, days: null, at: "port" })).toBe("Maud will be at a dock in act 2.");
  });

  // Asked for so, 2026-12-24: never days that no way has.
  test("in the same act they stand 3 or 4 days off by every way, and else come in the next; the choice says which, and can be taken back", () => {
    const by = Object.entries(book.signals).flatMap(([id, x]) => x.choices.flatMap((c) => c.gain.filter((u) => u.v === "promise" && SOON.includes(String(u["id"]))).map((u) => ({ id, choice: c.id, back: String(u["id"]) }))));
    expect(by.map((x) => x.back).toSorted()).toEqual(SOON.toSorted());
    const met = { soon: 0, next: 0, never: 0 };
    for (let seed = 1; seed <= 60; seed++) wander(seed, (was, events) => {
      if (!events.some((e) => e.e === "stop") || stopOf(was.chart, was.at).kind !== "signal") return;
      for (const { id, choice, back } of by) {
        const s = meets({ ...was, containers: 3, blood: 30, asks: [], promises: [], returns: was.returns.filter((r) => r.id !== back), shown: { ...was.shown, signals: [] } }, id), page = pageOf(s);
        if (!("at" in page) || page.at !== "signal") throw new Error("no signal");
        const shown = page.choices.find((o) => o.id === choice)!, [coming] = shown.brings, kinds = book.signals[back]!.back!.at as readonly string[];
        const far = journeys(s.chart, s.at, s.been), least = ways(s.chart, s.at, (x) => x.kind !== "boss");
        if (coming?.days == null) {
          // No stop that suits them, and that nobody stands at, is so far off.
          for (const x of s.chart.stops) if (kinds.includes(x.kind) && far.has(x.id) && !s.returns.some((r) => r.stop === x.id)) expect(least.get(x.id)!.days < 3 || far.get(x.id)!.days > 4, x.id).toBe(true);
          if (s.act === LAST) { expect(coming).toBe(undefined); met.never++; continue; }
          expect(coming).toMatchObject({ id: back, act: s.act + 1 });
          expect(press(s, `choose:${choice}`).promises).toEqual([{ id: back, act: s.act }]);
          met.next++;
          continue;
        }
        expect(COMES_BACK.when(coming)).toBe(`${back === "supperPaid" ? "The stowaway's container" : "The dock master"} in ${coming.days} days`);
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
    expect(met.soon).toBeGreaterThan(100);
    expect(met.next).toBeGreaterThan(50);
    expect(met.never).toBeGreaterThan(20);
  });

  test("the first to go home writes, and what sends them home says so; the second does not", () => {
    const s = opens(8, 1), port = { ...s, place: { at: "port", deals: [], home: true } } as RunState, asks = press(port, "home"), page = pageOf(asks);
    if (!("ask" in page) || page.ask !== "home") throw new Error("nobody is asked home");
    expect(page.brings).toMatchObject([{ id: "wilfWrites", act: 2 }]);
    const gone = press(asks, quick.legal(asks)[0]!.key);
    expect(gone.promises).toEqual([{ id: "wilfWrites", act: 1 }]);
    expect(comingBy(book, gone, [{ v: "home" }])).toEqual([]);
  });
});

// The nine took the place of new signals, and with two chains begun at once the second was met an act too late or never.
test("over many runs a signal is always a new one, and nobody stands there who comes back", () => {
  let signals = 0, met = 0, asMany = 0;
  for (let seed = 1; seed <= 250; seed++) wander(seed, (s, events) => {
    for (const r of s.returns) expect(["gate", "signal", "boss"]).not.toContain(stopOf(s.chart, r.stop).kind);
    expect(new Set(s.returns.map((r) => r.stop)).size).toBe(s.returns.length);
    expect([...s.returns, ...s.promises].filter((p) => s.shown.signals.includes(p.id) && !(s.place.at === "signal" && s.place.id === p.id) && s.at !== (p as { stop?: string }).stop)).toEqual([]);
    asMany = Math.max(asMany, s.returns.length);
    if (!events.some((e) => e.e === "stop") || s.place.at !== "signal") return;
    const chain = book.signals[s.place.id]?.after !== undefined;
    if (stopOf(s.chart, s.at).kind === "signal") { signals++; expect(chain, s.place.id).toBe(false); } else { met++; expect(chain, s.place.id).toBe(true); }
  });
  expect(signals).toBeGreaterThan(400);
  expect(met).toBeGreaterThan(40);
  expect(asMany).toBeGreaterThan(1);
});

test("while somebody is to come back for a choice of this act, no signal is drawn that brings another back, unless none else is left", () => {
  const chains = Object.entries(book.signals).filter(([, x]) => x.choices.some((c) => c.gain.some((u) => u.v === "promise"))).map(([id]) => id);
  const drawn = (s: RunState, seed: number): string => { const stop = s.chart.stops.find((x) => x.kind === "signal")!, by = stop.lanes[0]!.to, r = press({ ...s, dice: { ...s.dice, seed }, at: by, been: [...s.been, by] }, `go:${stop.id}`); return r.place.at === "signal" ? r.place.id : ""; };
  for (const act of [1, 2]) {
    const s = { ...opens(9, act), returns: [] }, open = { ...s, promises: [{ id: "maudBack", act }] }, seeds = Array.from({ length: 80 }, (_, i) => i + 1);
    expect(seeds.some((x) => chains.includes(drawn(s, x)))).toBe(true);
    expect(seeds.filter((x) => chains.includes(drawn(open, x)))).toEqual([]);
    // They can stand on this very chart.
    const near = { ...s, returns: [{ id: "armBack", act, stop: s.chart.stops.find((x) => x.kind === "port")!.id }] };
    expect(seeds.filter((x) => chains.includes(drawn(near, x)))).toEqual([]);
    // One of an act before asks for nothing.
    expect(seeds.some((x) => chains.includes(drawn({ ...near, returns: near.returns.map((r) => ({ ...r, act: act - 1 })) }, x)))).toBe(true);
    expect(seeds.some((x) => chains.includes(drawn({ ...s, promises: [{ id: "maudBack", act: act - 1 }] }, x)))).toBe(true);
    const heard = Object.keys(book.signals).filter((id) => !chains.includes(id));
    expect(chains).toContain(drawn({ ...open, shown: { ...open.shown, signals: heard } }, 3));
  }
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
test("a run that an older build saved while somebody was to come back meets them", () => {
  let met = 0;
  for (const commit of ["493ad4aca", "59d0d7c13"]) {
    const { saves } = JSON.parse(readFileSync(new URL(`./fixtures/saves-${commit}.json`, import.meta.url), "utf8")) as { saves: Record<string, RunState> };
    for (const [what, saved] of Object.entries(saves)) for (const { id, act } of saved.promises) {
      const s = broughtUp(book, saved);
      expect([...s.returns, ...s.promises].map((p) => p.id).toSorted(), what).toEqual(saved.promises.map((p) => p.id).toSorted());
      // The fight she is in is the game's own, and won here.
      let now = clears({ ...s, asks: [], place: s.place.at === "fight" ? { at: "chart" } : s.place });
      if (!now.returns.some((r) => r.id === id)) {
        if (now.act === LAST) continue;
        now = press({ ...now, asks: [], place: { at: "seam" } }, "on");
      }
      expect(now.act).toBeGreaterThan(act);
      while (now.place.at !== "signal" || now.place.id !== id) now = sails(now, now.returns.find((r) => r.id === id)!.stop);
      met++;
    }
  }
  expect(met).toBeGreaterThan(4);
});
