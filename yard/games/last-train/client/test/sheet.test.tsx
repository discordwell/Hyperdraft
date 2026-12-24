// The act's chart as a player uses it (sheet/Sheet.tsx, chart.tsx, phone/chart.tsx), on real maps of all three acts from
// several seeds: every open stop is a press of its own that takes her there, for a mouse, a finger and the keys, each way
// a stop can stand is told in words, and her run to a stop plays once however often it is pressed. The presses themselves,
// in a browser, are tools/chart-press.ts. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/sheet.test.tsx --maxWorkers 2

import { afterEach, describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, UNKNOWN_STOP } from "../../../../packages/core/src/index.ts";
import type { ActionKey, LogEntry, Rect } from "../../../../packages/shell/src/game.ts";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { MapFacts } from "../../../../packages/shell/src/page.ts";
import { ManualClock } from "../../../../packages/shell/src/stage/clock.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { TRAIN } from "../../mechanics/types.ts";
import { onChart } from "../../test/helpers/on-chart.ts";
import { between, standing as standingAt } from "../../test/helpers/road-stops.ts";
import { chartWords, foesOf, mapOf, stopSaid } from "../chart.tsx";
import client from "../index.tsx";
import type { LtEvent, LtState, Model, Shape } from "../shape.tsx";
import { pageObs } from "../shape.tsx";
import type { Turn } from "../sheet/layout.ts";
import { RUN, chartKey, keyTo, layOut, onFrom, ownWays, ranMs, standing } from "../sheet/layout.ts";
import { planned } from "../sheet/Sheet.tsx";
import { StopPicture } from "../sheet/pictures.tsx";
import { landInks } from "../sheet/skin.ts";
import { TAP } from "../phone/rect.tsx";
import { drawnBox } from "./drawn-box.ts";
import { attr, boxOf, redraw, tagsWith } from "./page-at.tsx";

afterEach(() => setInputKind("mouse", undefined));

const ACTS = [1, 2, 3] as const;
const SEEDS = [3, 14, 25, 36] as const;
/** At the act's start, on its way, and with the last stop next. */
const ROWS = [0, 1, 5, 9, 11] as const;
const WINDOWS = [{ w: 1728, h: 934, form: "desk" }, { w: 1024, h: 768, form: "desk" }, { w: 844, h: 390, form: "phone" }, { w: 712, h: 300, form: "phone" }] as const;

function storeOn(inner: GameState, real = false): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: real ? createReplayer : fakeReplayer });
  store.loadFixture({ inner, seam: [] } as LtState);
  if (!real) store.settleNow();
  return store;
}
const modelOf = (store: Store<Shape>): Model => store.getSnapshot().model as unknown as Model;
const mapOn = (m: Model): MapFacts => mapOf(pageObs(m)?.inner)!;
/** The key that goes to a stop. */
const goes = (stop: string): string => `travel:${stop}`;

function* maps(): Generator<{ readonly act: 1 | 2 | 3; readonly rows: number; readonly at: string; readonly inner: GameState }> {
  for (const act of ACTS) for (const seed of SEEDS) for (const rows of ROWS) yield { act, rows, at: `act ${act}, seed ${seed}, ${rows} taken`, inner: onChart(rows, { act, seed }) };
}

const holds = (r: Rect, x: number, y: number): boolean => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h;
/** The stop whose press a point falls to: the last one drawn over it, each a circle but the last stop's. */
const pressedAt = (stops: readonly { readonly id: string; readonly r: Rect; readonly round: boolean }[], x: number, y: number): string | undefined =>
  stops.filter(({ r, round }) => (round ? Math.hypot(x - r.x - r.w / 2, y - r.y - r.h / 2) < r.w / 2 : holds(r, x, y))).at(-1)?.id;

describe("an open stop", () => {
  it("is a button of its own where its picture stands, and its key takes her there, at every size", () => {
    let seen = 0;
    for (const { at, inner } of maps())
      for (const size of WINDOWS) {
        const store = storeOn(inner);
        setInputKind(size.form === "phone" ? "touch" : "mouse", undefined);
        const { markup, model } = redraw(store, size, size.form);
        const where = `${at}, ${size.w} by ${size.h}`;
        const map = mapOn(model);
        const open = map.next ?? [];
        expect(open.length, where).toBeGreaterThan(0);
        const drawn = map.stops.map((s) => ({ id: s.id, r: boxOf(tagsWith(markup, { "data-stop": s.id })[0]!), round: s.kind !== LAST_STOP }));
        for (const id of open) {
          const [tag, ...more] = tagsWith(markup, { "data-control": `stop-${id}` });
          expect(more, where).toEqual([]);
          expect(tag, `${where}: ${id}`).toMatch(/^<button /);
          expect(tag, `${where}: ${id}`).not.toMatch(/ disabled|tabindex="-1"/);
          expect(attr(tag!, "data-action-key"), where).toBe(goes(id));
          const r = boxOf(tag!);
          expect(Math.min(r.w, r.h), `${where}: ${id}`).toBeGreaterThanOrEqual(size.form === "phone" ? TAP : 34);
          expect(pressedAt(drawn, r.x + r.w / 2, r.y + r.h / 2), `${where}: ${id}`).toBe(id);
        }
        // No other stop is a control that moves her.
        expect(tagsWith(markup, { "data-action-key": null }).map((t) => attr(t, "data-action-key")).filter((k) => k!.startsWith("travel:")).sort(), where).toEqual(open.map(goes).sort());
        seen += open.length;
      }
    expect(seen).toBeGreaterThan(300);
    for (const { at, inner } of maps())
      for (const id of mapOn(modelOf(storeOn(inner))).next ?? []) {
        const store = storeOn(inner);
        expect(store.press(goes(id)), at).toBeNull();
        expect(mapOf(store.getSnapshot().model.obs?.inner)?.at, at).toBe(id);
      }
  });

  // Regression (a player's look, 2026-12-23): the Tab key went through every stop ahead before it came to one she could go
  // to, as the map lists them from the end of the line.
  it("comes to the Tab key before every stop further on, and lies over the board beside her", () => {
    for (const { at, inner } of maps()) {
      const { markup, model } = redraw(storeOn(inner), WINDOWS[0], "desk");
      const pressed = tagsWith(markup, { "data-stop": null }).filter((t) => t.startsWith("<button ")).map((t) => attr(t, "data-stop-state"));
      expect(pressed.slice(0, mapOn(model).next!.length).every((x) => x === "open"), at).toBe(true);
    }
    const { markup, model } = redraw(storeOn(standingAt("water", { act: 1, seed: 3 })), WINDOWS[3], "phone");
    for (const id of mapOn(model).next!) expect(tagsWith(markup, { "data-control": `stop-${id}` })[0]).toMatch(/z-index:1/);
  });

  it("is reached by the arrow keys as the chart runs: left goes on, up and down go over its row", () => {
    for (const { act, at, inner } of maps()) {
      const map = mapOn(modelOf(storeOn(inner)));
      for (const phone of [false, true]) {
        const laid = layOut(map, act, phone ? { w: 844, h: 342 } : { w: 1696, h: 716 }, phone);
        const stood = standing(map, laid);
        const go = (from: string | null, turn: Turn): string | null => keyTo(map, laid, stood, from, turn);
        const first = go(null, "on");
        expect(map.next, at).toContain(first);
        const met = new Set([first]);
        for (const turn of ["up", "down"] as const) for (let x: string | null = go(first, turn), i = 0; x !== null && i < 5; x = go(x, turn), i++) met.add(x);
        expect([...met].sort(), at).toEqual([...map.next!].sort());
        // On from an open stop is a stop one row further on, along a way that is there; and back again.
        const on = go(first, "on");
        if (on !== null) {
          expect(map.paths.some(([a, b]) => a === first && b === on), at).toBe(true);
          expect(map.next, at).toContain(go(on, "back"));
        }
      }
    }
  });
});

describe("a stop she can go to or mark", () => {
  // Regression (a stranger's run, 2026-12-24): a press on a Station did nothing: the press was round and the board is square,
  // so the corners of its picture, a fifth of it, took none.
  it("takes a press on any part of its picture, and leaves every other its own round press, at every size", () => {
    let seen = 0;
    for (const { at, inner } of maps())
      for (const size of WINDOWS) {
        const { markup, model } = redraw(storeOn(inner), size, size.form);
        const pictures = [...markup.matchAll(/<g transform="translate\(([-\d.]+) ([-\d.]+)\)"[^>]*><g/g)].map((m) => ({ x: Number(m[1]), y: Number(m[2]), from: m.index }));
        const stops = mapOn(model).stops.filter((s) => s.kind !== LAST_STOP).map((s) => {
          const tag = tagsWith(markup, { "data-stop": s.id })[0]!;
          const after = markup.slice(markup.indexOf(tag) + tag.length);
          return { id: s.id, kind: s.kind, r: boxOf(tag), state: attr(tag, "data-stop-state")!, more: /^<span data-picture=""[^>]*>/.exec(after)?.[0] };
        });
        for (const { id, kind, r, state, more } of stops) {
          const where = `${at}, ${size.w} by ${size.h}: ${kind} ${id}, ${state}`;
          if (state !== "open" && state !== "ahead") {
            expect(more, where).toBeUndefined();
            continue;
          }
          const [mx, my] = [r.x + r.w / 2, r.y + r.h / 2], b = boxOf(more!);
          const press = { x: r.x + b.x, y: r.y + b.y, w: b.w, h: b.h };
          const g = pictures.reduce((a, c) => (Math.hypot(c.x - mx, c.y - my) < Math.hypot(a.x - mx, a.y - my) ? c : a));
          const stood = markup.slice(g.from), drawn = drawnBox(stood.slice(stood.indexOf('<g class="lt-pic"')));
          const picture = { ...drawn, x: drawn.x + g.x, y: drawn.y + g.y };
          for (const [x, y] of [[picture.x, picture.y], [picture.x + picture.w, picture.y], [picture.x, picture.y + picture.h], [picture.x + picture.w, picture.y + picture.h]] as const)
            expect(holds({ x: press.x - 1, y: press.y - 1, w: press.w + 2, h: press.h + 2 }, x, y) || Math.hypot(x - mx, y - my) < r.w / 2, `${where}: ${JSON.stringify({ press, picture })}`).toBe(true);
          expect(attr(more!, "style"), where).toContain("z-index:-1");
          // One she can go to lies over all else: its picture hides no middle of another.
          for (const o of stops) if (state === "open" && o.id !== id) expect(holds(press, o.r.x + o.r.w / 2, o.r.y + o.r.h / 2), `${where}, over ${o.id}`).toBe(false);
          seen++;
        }
      }
    expect(seen).toBeGreaterThan(1000);
  });
});

describe("the way she plans", () => {
  /** The page with these stops marked. */
  const drawn = (inner: GameState, act: number, marks: readonly string[], size: (typeof WINDOWS)[number] = WINDOWS[0]) => {
    const store = storeOn(inner);
    const map = mapOn(modelOf(store));
    const key = chartKey(map, act, ownWays(map));
    planned.set(key, marks);
    const { markup } = redraw(store, size, size.form);
    planned.set(key, []);
    return { markup, map };
  };
  const last = (map: MapFacts): string => map.stops.find((s) => s.kind === LAST_STOP)!.id;

  // Regression (a player's look, 2026-12-23): whoever waits at the end took a mark and showed none, and a stop marked lost
  // its ring as she came to it.
  it("rings every stop marked, one she can go to now and whoever waits at the end too", () => {
    for (const { act, at, inner } of maps()) {
      const map = mapOn(modelOf(storeOn(inner)));
      const rings = (marks: readonly string[]): number => drawn(inner, act, marks).markup.split('data-ring=""').length - 1;
      const open = map.next![0]!;
      expect(rings([]), at).toBe(0);
      expect(rings([open]), at).toBe(1);
      expect(rings([last(map)]), at).toBe(1);
      if (open !== last(map)) expect(rings([open, last(map)]), at).toBe(2);
    }
  });

  // Regression (a player's look, 2026-12-23): she went to a stop off the way she had planned, and the plan was gone
  // without a word.
  it("is spoken for by a stop she can go to that leads off it, and by no other", () => {
    const seen = { off: 0, on: 0 };
    for (const { act, at, inner } of maps()) {
      const map = mapOn(modelOf(storeOn(inner)));
      const stood = standing(map, layOut(map, act, { w: 1696, h: 716 }, false));
      const ahead = map.stops.filter((s) => stood.of[s.id] === "ahead").map((s) => s.id);
      for (const goal of ahead.slice(0, 6)) {
        const { markup } = drawn(inner, act, [goal]);
        for (const id of map.next!) {
          const tag = tagsWith(markup, { "data-control": `stop-${id}` })[0]!;
          const off = !onFrom(stood, id).has(goal);
          expect(/can&#x27;t reach the stop you marked/.test(attr(tag, "data-tip-line")!), `${at}: ${id}, ${goal} marked`).toBe(off);
          expect(/away from the way you plan/.test(attr(tag, "aria-label")!), `${at}: ${id}, ${goal} marked`).toBe(off);
          seen[off ? "off" : "on"]++;
        }
      }
    }
    expect(Math.min(seen.off, seen.on)).toBeGreaterThan(20);
  });

  it("is told of by each stop ahead until she has marked one", () => {
    const { map } = drawn(onChart(1, { act: 1, seed: 14 }), 1, []);
    const says = (taught: boolean, marked = false): string => stopSaid(chartWords(map, 1), 1, map.stops.at(-2)!.id, "ahead", { marked, leaves: 0, taught }).tip.line;
    expect(says(false)).toContain("Press to mark it");
    expect(says(true)).not.toContain("Press to mark it");
    expect(says(true, true)).toContain("Press to take it off.");
  });
});

describe("what a stop says", () => {
  it("tells in words how it stands for her: done, open, ahead, marked, shut, or where she is", () => {
    const met = new Map<string, number>();
    for (const { act, at, inner } of maps()) {
      const { markup, model } = redraw(storeOn(inner), WINDOWS[0], "desk");
      const map = mapOn(model);
      const run = inner.run.map!;
      const to = new Map(run.stops.map((s) => [s.id as string, s.to as readonly string[]]));
      const leads = new Set(run.at === null ? run.stops.filter((s) => s.row === 0).map((s) => s.id as string) : to.get(run.at)!);
      const open = new Set(leads);
      for (const id of leads) for (const x of to.get(id)!) leads.add(x);
      for (const s of map.stops) {
        const tag = tagsWith(markup, { "data-stop": s.id })[0]!;
        const label = attr(tag, "aria-label")!;
        const [how, words, role] =
          run.at === s.id ? ["here", /, Daisy is here$/, "img"]
          : run.taken.includes(s.id as never) ? ["taken", /, done$/, "img"]
          : open.has(s.id) ? ["open", /^Go to /, undefined]
          : leads.has(s.id) ? ["ahead", /, ahead$/, undefined]
          : ["shut", /, no way goes there now$/, "img"];
        expect([attr(tag, "data-stop-state"), attr(tag, "role")], `${at}: ${s.id}`).toEqual([how, role]);
        expect(label, `${at}: ${s.id}`).toMatch(words as RegExp);
        // A stop ahead is a button that marks it; one done or shut is no control.
        expect(tag.startsWith("<button "), `${at}: ${s.id}`).toBe(how === "open" || how === "ahead");
        if (how === "ahead") expect(attr(tag, "aria-pressed"), at).toBe("false");
        met.set(how as string, (met.get(how as string) ?? 0) + 1);
        const marked = stopSaid(chartWords(map, act), act, s.id, "ahead", { marked: true, leaves: 0, taught: false });
        expect(marked.label).toMatch(/, ahead, marked on the way you plan$/);
        expect(marked.tip.line).toContain("Press to take it off.");
      }
      // Two open stops of a kind, as a screen reader has them, are told apart.
      const names = [...open].map((id) => attr(tagsWith(markup, { "data-stop": id })[0]!, "aria-label"));
      expect(new Set(names).size, `${at}: ${names.join("; ")}`).toBe(names.length);
    }
    expect([...met.keys()].sort()).toEqual(["ahead", "here", "open", "shut", "taken"]);
  });

  it("says where a fight's foes stand and what is won there, and draws each place its own way", () => {
    const places = new Set<string>();
    for (const { at, inner } of maps()) {
      const { markup, model } = redraw(storeOn(inner), WINDOWS[0], "desk");
      for (const s of mapOn(model).stops) {
        const foes = foesOf(s);
        if (foes === null || s.been !== undefined) continue;
        places.add(foes);
        const tag = tagsWith(markup, { "data-stop": s.id })[0]!;
        expect(attr(tag, "aria-label"), at).toMatch(new RegExp(`, foes ${foes}`, "i"));
        expect(attr(tag, "data-tip-line"), at).toMatch(new RegExp(`foes ${foes}`, "i"));
        if (attr(tag, "data-stop-state") === "ahead") expect(attr(tag, "aria-label"), at).toMatch(/, pays \d+ to \d+/);
      }
    }
    expect([...places].sort()).toEqual(["aboard", "ahead", "alongside"]);
    const picture = (foes: "ahead" | "alongside" | "aboard", kind: string): string => renderToStaticMarkup(createElement(StopPicture, { kind, foes, state: "ahead", u: 1, land: landInks(1), ground: landInks(1).ground[0]! }));
    for (const kind of ["fight", "hard"]) expect(new Set((["ahead", "alongside", "aboard"] as const).map((x) => picture(x, kind))).size).toBe(3);
    expect(picture("ahead", "fight")).not.toBe(picture("ahead", "hard"));
  });

  it("names an Unknown she has been told of, on the chart and in its words, and no other", () => {
    const s = between({ act: 2, seed: 23 });
    for (const told of [false, true]) {
      if (told) s.run.mech = { ...s.run.mech, [TRAIN]: { ...(s.run.mech![TRAIN] as object), riders: ["ezra"] } } as never;
      for (const size of WINDOWS) {
        const { markup, model } = redraw(storeOn(s), size, size.form);
        const { stops } = mapOn(model);
        const unknown = stops.filter((x) => x.kind === UNKNOWN_STOP);
        expect(unknown.length).toBeGreaterThan(1);
        for (const x of unknown) {
          expect(x.name !== undefined, x.id).toBe(told);
          const slips = tagsWith(markup, { "data-known": x.id });
          expect(slips).toHaveLength(told ? 1 : 0);
          // And who told her: some Unknowns have names and some have none.
          expect(/Ezra knows what it is/.test(attr(tagsWith(markup, { "data-stop": x.id })[0]!, "data-tip-line")!), x.id).toBe(told);
          if (!told) continue;
          expect(attr(tagsWith(markup, { "data-stop": x.id })[0]!, "aria-label")).toContain(`Unknown, ${x.name!.replace(/'/g, "&#x27;")}`);
          // Its slip hides the middle of no stop; what a finger is given round it lies under them all (tools/chart-press.ts).
          const [press, over] = [boxOf(slips[0]!), boxOf(tagsWith(markup.slice(markup.indexOf(slips[0]!)), { "data-over": null })[0]!)];
          const slip = { ...over, x: press.x + over.x, y: press.y + over.y };
          for (const y of stops) {
            const r = boxOf(tagsWith(markup, { "data-stop": y.id })[0]!);
            expect(holds(slip, r.x + r.w / 2, r.y + r.h / 2), `${size.w} by ${size.h}: ${x.name} over ${y.id}`).toBe(false);
          }
        }
      }
    }
  });
});

describe("the board beside her", () => {
  it("stands clear of every stop she can go to, with what the drink she took healed", () => {
    for (const act of ACTS)
      for (const seed of SEEDS)
        for (const size of WINDOWS) {
          const store = storeOn(standingAt("water", { act, seed }));
          expect(store.press("offDuty:rest" as ActionKey)).toBeNull();
          store.settleNow();
          const { markup, model } = redraw(store, size, size.form);
          const where = `act ${act}, seed ${seed}, ${size.w} by ${size.h}`;
          const [board] = tagsWith(markup, { "data-region": "stop-board" });
          const b = boxOf(board!);
          const sheet = boxOf(tagsWith(markup, { "data-region": "chart" })[0]!);
          expect(b.x >= 0 && b.y >= 0 && b.x + b.w <= sheet.w && b.y + b.h <= sheet.h, where).toBe(true);
          for (const l of model.legal) expect(tagsWith(markup, { "data-action-key": l.key }), `${where}: ${l.key}`).toHaveLength(1);
          const map = mapOn(model);
          const here = map.stops.find((x) => x.id === map.at)!;
          for (const [a, id] of map.paths) {
            if (a !== here.id) continue;
            const r = boxOf(tagsWith(markup, { "data-stop": id })[0]!);
            expect(holds(b, r.x + r.w / 2, r.y + r.h / 2), `${where}: ${id}`).toBe(false);
          }
        }
  });
});

const flat = (xs: readonly LogEntry<LtEvent>[]): LtEvent[] => xs.flatMap((x) => ("block" in x ? flat(x.children) : [x]));

// Regression (a player's look, 2026-12-24): the lit part at the chart's foot, a part for each day, said nothing.
describe("the days in the chart's margin", () => {
  it("say what the bar says of the day, each part where it is drawn, and no phone draws them", () => {
    for (const rows of ROWS)
      for (const size of WINDOWS) {
        const { markup, model } = redraw(storeOn(onChart(rows, { act: 1, seed: 14 })), size, size.form);
        const days = tagsWith(markup, { "data-day": null });
        const where = `${rows} taken, ${size.w} by ${size.h}`;
        if (size.form === "phone") {
          expect(days, where).toEqual([]);
          continue;
        }
        const { day } = pageObs(model)!.inner.run;
        expect(new Set(days.map((t) => attr(t, "data-tip"))), where).toEqual(new Set([`Day ${day} of ${days.length}`]));
        // They lie side by side over the whole of the foot, from the right.
        const parts = days.map(boxOf);
        for (const [i, r] of parts.entries()) if (i > 0) expect(r.x + r.w, where).toBeCloseTo(parts[i - 1]!.x, 1);
      }
  });
});

describe("her run to a stop", () => {
  it("is told once, first of all, by a step that takes her to a stop, and by no other", () => {
    for (const { at, inner } of maps()) {
      const s = { inner, seam: [] } as LtState;
      const before = client.engine.observe(s);
      const id = before.inner.run.map!.next[0]!;
      const r = client.engine.step(s, goes(id) as ActionKey);
      if (!r.ok) throw new Error(r.reason);
      const told = flat(client.engine.shown(r.log, before, client.engine.observe(r.state)) as readonly LogEntry<LtEvent>[]);
      expect(told[0], at).toEqual({ e: "leaves", to: id });
      expect(told.filter((e) => e.e === "leaves"), at).toHaveLength(1);
    }
    // A drink at a station takes her nowhere.
    const s = { inner: standingAt("water"), seam: [] } as LtState;
    const before = client.engine.observe(s);
    const r = client.engine.step(s, "offDuty:rest" as ActionKey);
    if (!r.ok) throw new Error(r.reason);
    expect(flat(client.engine.shown(r.log, before, client.engine.observe(r.state)) as readonly LogEntry<LtEvent>[]).some((e) => e.e === "leaves")).toBe(false);
  });

  it("takes its time on the chart she left, a second press sends nothing, and the stop's page comes after it", async () => {
    const inner = onChart(5, { act: 1, seed: 14 });
    const store = storeOn(inner, true);
    const clock = store.clock as ManualClock;
    const run = async (ms: number): Promise<void> => {
      for (let t = 0; t < ms; t += 20) {
        clock.advance(20);
        await Promise.resolve();
      }
    };
    const id = mapOn(modelOf(store)).next![0]!;
    expect(store.press(goes(id))).toBeNull();
    await run(RUN.all / 2);
    const { markup, model } = redraw(store, WINDOWS[0], "desk");
    expect(mapOn(model).at).toBe(inner.run.map!.at);
    expect(tagsWith(markup, { "data-region": "map" })).toHaveLength(1);
    // Nothing on the chart is a control while she runs.
    expect(tagsWith(markup, { "data-stop": null }).filter((t) => t.startsWith("<button "))).toEqual([]);
    const there = store.getSnapshot().model.obs;
    expect(store.press(goes(id))).not.toBeNull();
    expect(store.getSnapshot().model.obs).toBe(there);
    await run(RUN.all / 2 + 200);
    expect(modelOf(store).shown === null || mapOn(modelOf(store)).at === id).toBe(true);
  });

  // Regression (seen, 2026-12-23): at Fast the page turned with her half way there.
  it.each(["normal", "fast"] as const)("has her at the stop before its page comes: at %s", async (speed) => {
    const inner = onChart(5, { act: 1, seed: 14 });
    const store = storeOn(inner, true);
    store.setSettings({ speed });
    expect(store.press(goes(mapOn(modelOf(store)).next![0]!))).toBeNull();
    let far = 0;
    for (let t = 0; t < 2 * RUN.all && mapOn(modelOf(store)).at === inner.run.map!.at; t += 20) {
      far = ranMs(store.replayer.progress());
      (store.clock as ManualClock).advance(20);
      await Promise.resolve();
    }
    expect(far).toBeGreaterThan(RUN.end);
  });
});
