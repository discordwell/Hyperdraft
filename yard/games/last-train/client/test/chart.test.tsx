// The run page between fights: the Devil's chart of the act's line (chart.tsx; B5.27-run-page, the packet's section 4
// with the T6 referee's findings 5 and 6). Drawn here from board states a seeded run of the pack reaches, each over a
// store that holds the page's legal actions, so every control a page draws is held to its key. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/chart.test.tsx --maxWorkers 2

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Action, GameState, Observation } from "../../../../packages/core/src/index.ts";
import { legalActions, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import type { ActionKey, GameShape, GlyphSet, Legal } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { tiny } from "../../../../packages/shell/test/fixture/game.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { spokenName } from "../../../../packages/protocol/src/index.ts";
import { game } from "../../content/index.ts";
import { BAR_LAYER, FITTING_LINE, RunPage, LAST_DAY, SHUTS_TOMORROW, SHUT_KEY, chartPlan, daysAhead, layerOf, overlap, paysLine, shutsTomorrow } from "../chart.tsx";
import { straightInto } from "../slice.tsx";
import client from "../index.tsx";
import { METRICS } from "../../../../packages/shell/src/theme/css.ts";
import type { Model, Shape, Taken } from "../shape.tsx";
import { glyphs } from "../glyphs.tsx";
import { BLOCK_WORDS, KEYWORDS, KINDS } from "../words.tsx";

// ---- fixtures: board states of the pack, and a store that holds a page's legal actions -------------------------------

/** The game's own glyphs (glyphs.tsx), so a glyph's title is read as a player reads it. */
const GLYPH_SET: GlyphSet = glyphs;

/** The page's model over a pack's state: its observation as the client's engine wraps it, and the ways taken so far. */
function modelOf(s: GameState, taken: readonly Taken[] = []): Model {
  const inner = observe(game, s);
  const legal: Legal<Shape>[] = inner.legal.map((l) => ({ key: l.key as unknown as ActionKey, action: { t: "inner", action: l.action } }));
  const obs = { inner, lays: [], seam: [], fight: null, legal };
  return { obs, shown: null, view: null, legal, aim: null, rest: null, seamAt: 0, taken, shell: undefined as never };
}

/** A store of the shell's fixture game that answers with this page's model and legal actions, and this game's words. */
function storeFor(m: Model): Store<GameShape> {
  const real = new Store({ randomSeed: () => 1, strict: true, game: tiny, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  const snap = { ...real.getSnapshot(), legal: m.legal, model: m };
  const client = { ...tiny, words: { ...tiny.words, keywords: KEYWORDS, kinds: KINDS, block: BLOCK_WORDS }, glyphs: GLYPH_SET, art: { picture: () => null, figure: () => null, standIn: () => () => '<svg xmlns="http://www.w3.org/2000/svg"/>' } };
  return new Proxy(real as unknown as Store<GameShape>, {
    get(t, p) {
      if (p === "game") return client;
      if (p === "getSnapshot") return () => snap;
      // The engine's own name for each action, as the client's engine gives it (protocol spokenName).
      if (p === "nameOf") return (k: string) => (m.obs === null ? k : spokenName(m.obs.inner, k));
      const v = Reflect.get(t, p, t) as unknown;
      return typeof v === "function" ? (v as (...a: unknown[]) => unknown).bind(t) : v;
    },
  });
}

const box = (w: number, h: number) => {
  const r = boxFor({ w, h });
  if (!r.ok) throw new Error("no box");
  return r.box;
};

/** The run page drawn over a model, at a window's size. */
function draw(m: Model, w = 1440, h = 900): string {
  const shell = { ...(storeFor(m).getSnapshot().shell) };
  const model = { ...m, shell };
  const store = storeFor(model);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(RunPage, { box: box(w, h), model, send: () => undefined }))).replace(/<!-- -->/g, "");
}

/** Whether an action is one the run's board takes (a way on or an act between fights): the slice's `taken`. */
const onBoard = (a: Action): boolean => a.t === "follow" || a.t === "offDuty" || a.t === "walkBeat" || a.t === "mech";

/**
 * A seeded run of the pack to the first board `want` takes, each fight played by its first play else the plain end of
 * the turn, Daisy kept at full health; on a board the `pick`th way. The ways taken are kept as the slice keeps them.
 */
function boardWhere(want: (o: Observation, s: GameState) => boolean, opts: { readonly seed?: number; readonly difficulty?: "regular" | "hard"; readonly pick?: (o: Observation, i: number) => number } = {}): { readonly s: GameState; readonly taken: Taken[] } {
  let s = newRun(game, { seed: seed(opts.seed ?? 7), difficulty: opts.difficulty ?? "regular" });
  const taken: Taken[] = [];
  for (let i = 0; i < 4000; i++) {
    const o = observe(game, s);
    if (o.screen.view === "board" && want(o, s)) return { s, taken };
    if (o.screen.view === "over") break;
    const legal = legalActions(game, s);
    let a: Action = legal[0]!.action;
    if (o.screen.view === "encounter") a = (legal.find((l) => l.action.t === "play") ?? legal.find((l) => l.action.t === "endTurn" && l.action.payload === "") ?? legal[0]!).action;
    else if (o.screen.view === "reward") a = (legal.find((l) => l.action.t === "takeCard") ?? legal.find((l) => l.action.t === "takeRelic") ?? legal[0]!).action;
    else if (o.screen.view === "fence") a = legal.find((l) => l.action.t === "leaveFence")!.action;
    else if (o.screen.view === "study") a = legal.find((l) => l.action.t === "finishStudy")!.action;
    else if (o.screen.view === "board") {
      const ways = legal.filter((l) => onBoard(l.action) && l.action.t !== "mech");
      a = ways[(opts.pick ?? ((_, j) => j * 7))(o, i) % ways.length]!.action;
    }
    if (o.screen.view === "board" && onBoard(a)) taken.push({ act: o.run.act, day: o.run.day, action: a });
    const r = step(game, s, a, { events: false });
    if (!r.ok) throw new Error(`refused ${JSON.stringify(a)}`);
    s = { ...r.state, run: { ...r.state.run, hp: r.state.run.maxHp } };
  }
  throw new Error("no such board");
}

const ways = (o: Observation) => o.legal.filter((l) => l.action.t === "follow" || l.action.t === "offDuty" || l.action.t === "walkBeat");
const board = (o: Observation) => (o.screen.view === "board" ? o.screen : null);

/** What a player reads on a page: its text, and every tooltip's words and label. */
function readable(html: string): string {
  const attrs = [...html.matchAll(/(?:data-tip|data-tip-line|aria-label)="([^"]*)"/g)].map((m) => m[1]!);
  return [html.replace(/<[^>]*>/g, " "), ...attrs].join(" \n ");
}

/** Every legal key of a page drawn as a control with that key. */
function expectEveryKey(m: Model, html: string): void {
  expect(m.legal.length).toBeGreaterThan(0);
  for (const l of m.legal) expect(html, l.key).toContain(`data-action-key="${l.key}"`);
}

// ---- the board states ----------------------------------------------------------------------------------------------

const hardLead = boardWhere((o) => board(o)!.leads.some((l) => l.harder === true) && ways(o).filter((l) => l.action.t === "follow").length >= 2);
const daysOff = boardWhere((o) => ways(o).some((l) => l.action.t === "offDuty") && o.run.day >= 3);
const lastFree = boardWhere((o) => o.run.act === 1 && o.run.day === game.content.economy.daysPerAct - 1 && ways(o).length >= 2);
const act2 = boardWhere((o) => o.run.act === 2 && ways(o).length >= 2);
const midpoint = boardWhere((o) => (board(o)!.ahead?.days ?? []).some((d) => d.kind === "midpoint" && d.day > o.run.day) && ways(o).length >= 2);

describe("the chart of the act's line", () => {
  it("draws a hard lead beside a plain one, each the control of its way, the hard one marked with what it pays", () => {
    const m = modelOf(hardLead.s, hardLead.taken);
    const html = draw(m);
    expectEveryKey(m, html);
    const o = m.obs!.inner;
    const hard = board(o)!.leads.find((l) => l.harder === true)!;
    const plain = board(o)!.leads.find((l) => l.harder !== true)!;
    const tipOf = (lead: string) => new RegExp(`data-tip="([^"]*)"[^>]*data-action-key="follow:${lead}`).exec(html)?.[1] ?? "";
    expect(tipOf(hard.lead)).toContain("hard fight");
    expect(tipOf(hard.lead)).toContain("a fitting");
    expect(tipOf(plain.lead)).not.toMatch(/\bhard\b/);
    // Its trouble mark and its pay drawn on its sign: the fitting and the scrip.
    expect(html).toContain('data-glyph="relic"');
    expect(html).toContain(`>${hard.pays[0]!.gold}<`);
  });

  it("draws the water tower with its heal, the engine shed and the shop, each a control by its key", () => {
    const m = modelOf(daysOff.s, daysOff.taken);
    const html = draw(m);
    expectEveryKey(m, html);
    const heal = board(m.obs!.inner)!.restHeals;
    expect(html).toContain(`data-value-of="rest-heal">${heal}<`);
    for (const kind of ["water", "shed", "shop"]) expect(html).toContain(`data-way="${kind}"`);
  });

  it("draws a passed day for each day gone, with what was taken there", () => {
    for (const b of [daysOff, lastFree, act2]) {
      const m = modelOf(b.s, b.taken);
      const html = draw(m);
      const day = m.obs!.inner.run.day;
      expect((html.match(/data-station-state="passed"/g) ?? []).length).toBe(day - 1);
      expect(html).toContain(`data-station="${day}" data-station-state="today"`);
      const layer = layerOf(m);
      expect(layer.passed).toHaveLength(day - 1);
      // Day 1 is the act's cold open, a fight on every route; every day taken on the board says what was taken.
      expect(layer.passed[0]!.kind).toBe("fight");
      for (const t of b.taken.filter((x) => x.act === m.obs!.inner.run.act && x.action.t !== "mech")) expect(layer.passed[t.day - 1]!.kind).not.toBe("passed");
    }
  });

  it("draws the boss whole at the top left by its name, never the bare word, and each fixed day by name", () => {
    for (const b of [hardLead, midpoint, lastFree, act2]) {
      const m = modelOf(b.s, b.taken);
      const html = draw(m);
      const ahead = board(m.obs!.inner)!.ahead!;
      for (const d of ahead.days.filter((x) => x.day > m.obs!.inner.run.day)) expect(html).toContain(`data-day-name="${d.day}"`);
      const boss = ahead.days.find((d) => d.kind === "boss")!;
      expect(html).toContain("data-boss=");
      for (const d of ahead.days) expect(html).toContain(`>${d.name}<`);
      expect(html).toContain(`data-day-name="${boss.day}"`);
      // LN276: "Boss" names both the Devil and the chart's last stop; the chart says the boss's own name only.
      expect(html.replace(/<[^>]*>/g, " ")).not.toMatch(/\bBoss\b/);
      expect(html).not.toMatch(/data-tip="[^"]*\bBoss\b/);
    }
  });

  it("draws a Berth's card as a row of the deck's cards, each the control of its act", () => {
    const at = boardWhere((o) => ways(o).length >= 2 && o.run.day >= 2);
    const s: GameState = { ...at.s, run: { ...at.s.run, relics: [...at.s.run.relics, "berth_2" as never] } };
    const m = modelOf(s, at.taken);
    expect(m.legal.some((l) => l.key.startsWith("mech:train:"))).toBe(true);
    const html = draw(m);
    expectEveryKey(m, html);
    expect(html).toContain('data-region="berth"');
  });

  // The board's own reason the stops are shut says "day off", "lead" and "cold open" (ask T7-early-shut-words): none of
  // those workshop words reaches a player of this game.
  it("says nothing a player reads in the workshop's words, the shut stops' reason included", () => {
    for (const b of [hardLead, daysOff, lastFree, act2, midpoint]) {
      const m = modelOf(b.s, b.taken);
      const words = readable(draw(m));
      expect(words.match(/.{0,60}(cold open|day off|\blead\b|lead_|\bcase\b|\belite\b).{0,60}/i)?.[0] ?? null).toBeNull();
    }
    expect(board(modelOf(hardLead.s).obs!.inner)!.offDutyNot).not.toBeNull();
  });

  it("draws the money and the run bar on the chart", () => {
    const m = modelOf(daysOff.s, daysOff.taken);
    const html = draw(m);
    expect(html).toContain(`data-value-of="gold">${m.obs!.inner.run.gold}<`);
    expect(html).toContain('data-control="deck"');
  });
});

describe("the chart's plan", () => {
  // The T6 referee's finding 6: a station's label covered a shut way's disc, the engine its own stop's mark, a label part
  // of a stop. Every sign here stands clear of every station, every fixed day's name, the boss and his name, the key's
  // column, the engine and every other sign, inside the paper, at each size of the grid.
  it("keeps every way's sign clear of the stops, the labels and each other, inside the paper", () => {
    const sizes = [
      [1024, 768],
      [1280, 720],
      [1440, 900],
    ] as const;
    for (const [w, h] of sizes)
      for (let today = 1; today <= 5; today++)
        for (let lanes = 1; lanes <= 5; lanes++) {
          const named = today + 1 < 6 ? [today + 1] : [];
          const p = chartPlan(box(w, h).size, { days: 6, today, lanes, shut: 0, runOn: false, named, keyRows: 6, top: 36, bottom: 0 });
          const where = `${w}x${h} day ${today}, ${lanes} ways`;
          const stops = p.stations.map((s) => ({ x: s.x - 16, y: s.y - 16, w: 32, h: 32 }));
          const things = [...stops, ...p.labels.map((l) => l.box), p.boss, p.bossLabel, p.key, p.engine, p.title];
          for (const [i, l] of p.lanes.entries()) {
            for (const t of things) expect(overlap(l.box, t), `${where}: sign ${i} over ${JSON.stringify(t)}`).toBe(0);
            for (const o of p.lanes.slice(i + 1)) expect(overlap(l.box, o.box), `${where}: signs overlap`).toBe(0);
            expect(l.box.x >= p.paper.x && l.box.y >= p.paper.y && l.box.x + l.box.w <= p.paper.x + p.paper.w && l.box.y + l.box.h <= p.paper.y + p.paper.h, `${where}: sign ${i} off the paper`).toBe(true);
          }
          for (const l of p.labels) for (const s of stops) expect(overlap(l.box, s), `${where}: a day's name over a station`).toBe(0);
          for (const s of stops) expect(overlap(p.engine, s), `${where}: the engine over a station`).toBe(0);
          // The key's words ("Hard fight") stand in no sign's column: screen.harder-way reads a way's words from what is
          // drawn over or under it, two of its heights away, and a plain way would read as marked hard.
          const column = { x: p.key.x, y: p.key.y - 2 * 46 - 4, w: p.key.w, h: p.key.h + 2 * 46 + 4 };
          for (const l of p.lanes) expect(overlap(l.box, column), `${where}: a sign over the key's column`).toBe(0);
        }
  });

  // The T6 referee's finding 6, read on the slice's own chart (2026-12-15): a shut way's disc under a sign's words on
  // days 4 and 5 with four or five ways at every size, and the chart draws every day ahead by name or by what it can
  // hold. Each day's name and each of the Devil's discs stands clear of every station, sign, the engine, the key and
  // each other, at every size of the grid, with every day ahead named, as the chart names them.
  it("keeps the days' names and the shut ways' discs clear of the stops, the signs, the engine and each other", () => {
    const sizes = [[1024, 768], [1280, 720], [1440, 900], [1920, 1080], [2560, 1440]] as const;
    const faults: string[] = [];
    for (const [w, h] of sizes)
      for (let today = 1; today <= 5; today++)
        for (let lanes = 1; lanes <= 5; lanes++)
          for (let shut = 0; shut < lanes; shut++)
            for (const runOn of [false, true]) {
              if (runOn !== (lanes - shut === 1)) continue;
              const named = [2, 3, 4, 5].filter((d) => d > today);
              const p = chartPlan(box(w, h).size, { days: 6, today, lanes, shut, runOn, named, keyRows: 6, top: 36, bottom: 0 });
              const where = `${w}x${h} day ${today}, ${lanes} ways, ${shut} shut${runOn ? ", one way on" : ""}`;
              expect(p.discs, where).toHaveLength(shut);
              const stops = p.stations.map((s) => ({ x: s.x - 16, y: s.y - 16, w: 32, h: 32 }));
              const discs = p.discs.map((d) => ({ x: d.x - 7, y: d.y - 7, w: 14, h: 14 }));
              const named_ = p.labels.map((l) => ({ what: `day ${l.day}'s name`, box: l.box }));
              const things = [...stops.map((b, i) => ({ what: `station ${i + 1}`, box: b })), ...p.lanes.map((l, i) => ({ what: `sign ${i}`, box: l.box })), { what: "the engine", box: p.engine }, { what: "the key", box: p.key }];
              for (const [i, d] of discs.entries()) for (const t of [...things.filter((x) => !x.what.startsWith("station")), ...named_]) if (overlap(d, t.box) > 0) faults.push(`${where}: disc ${i} under ${t.what}`);
              for (const [i, l] of named_.entries()) {
                for (const t of things) if (overlap(l.box, t.box) > 0) faults.push(`${where}: ${l.what} over ${t.what}`);
                for (const o of named_.slice(i + 1)) if (overlap(l.box, o.box) > 0) faults.push(`${where}: ${l.what} over ${o.what}`);
              }
            }
    expect(faults).toEqual([]);
  });

  // The early slice's resize sweep (2026-12-14): the sidings were chosen again at each size, so between two frames of a
  // window dragged from 1382 to 1396 wide a way's sign jumped 173 px across its station (another shift, another side).
  // Every sign moves only as far as the box does, over every design box the shell draws, and stays clear at each.
  it("moves each way's sign only as far as the window, and keeps it clear at every design box", () => {
    const sizes: { w: number; h: number }[] = [];
    for (let t = 0; t <= 1; t += 1 / 104) sizes.push({ w: Math.round(1024 + 416 * t), h: Math.round(768 + 132 * t) });
    for (let w = 1024; w <= 1440; w += 8) sizes.push({ w, h: 768 }, { w, h: 900 });
    for (let today = 1; today <= 5; today++)
      for (let lanes = 1; lanes <= 5; lanes++)
        for (const runOn of [false, true]) {
          // One way on is the cold open's day (its stops shut, 2 lanes) or a day a lead must be followed (its other leads
          // shut too): at most 3 lanes on a later day.
          if (runOn && (lanes < 2 || lanes > (today === 1 ? 2 : 3))) continue;
          const input = { days: 6, today, lanes, shut: runOn ? lanes - 1 : 0, runOn, named: today + 1 < 6 ? [today + 1] : [], keyRows: 6, top: 36, bottom: 0 };
          let was: ReturnType<typeof chartPlan> | null = null;
          let wasSize = sizes[0]!;
          for (const size of sizes) {
            const p = chartPlan(size, input);
            const where = `${size.w}x${size.h} day ${today}, ${lanes} ways${runOn ? ", one way on" : ""}`;
            if (was !== null && Math.abs(size.w - wasSize.w) + Math.abs(size.h - wasSize.h) <= 16) {
              const room = Math.abs(size.w - wasSize.w) + Math.abs(size.h - wasSize.h) + 2;
              for (const [i, l] of p.lanes.entries()) {
                const o = was.lanes[i]!.box;
                expect(Math.abs(l.box.x - o.x) + Math.abs(l.box.y - o.y), `${where}: sign ${i} jumped`).toBeLessThanOrEqual(room);
              }
            }
            const stops = p.stations.map((s) => ({ x: s.x - 16, y: s.y - 16, w: 32, h: 32 }));
            for (const [i, l] of p.lanes.entries()) {
              for (const t of [...stops, ...p.labels.map((x) => x.box), p.boss, p.bossLabel, p.key, p.engine, p.title]) expect(overlap(l.box, t), `${where}: sign ${i} over ${JSON.stringify(t)}`).toBe(0);
              for (const o of p.lanes.slice(i + 1)) expect(overlap(l.box, o.box), `${where}: signs overlap`).toBe(0);
            }
            was = p;
            wasSize = size;
          }
        }
  });

  it("climbs from the bottom right to the top left, one station a day (T6 referee finding 5)", () => {
    const p = chartPlan(box(1440, 900).size, { days: 6, today: 2, lanes: 3, shut: 0, runOn: false, named: [], keyRows: 4, top: 36, bottom: 0 });
    expect(p.stations).toHaveLength(6);
    for (let i = 1; i < 6; i++) {
      expect(p.stations[i]!.x).toBeLessThan(p.stations[i - 1]!.x);
      expect(p.stations[i]!.y).toBeLessThan(p.stations[i - 1]!.y);
    }
  });

  // LN379: one way on is fine, and is drawn as the line running on, not as a choice: its sign stands on the line itself.
  it("draws a day with one way on as the line running on", () => {
    const p = chartPlan(box(1440, 900).size, { days: 6, today: 3, lanes: 2, shut: 1, runOn: true, named: [], keyRows: 3, top: 36, bottom: 0 });
    expect(p.lanes[0]!.offset).toBe(0);
    expect(p.lanes[1]!.offset).not.toBe(0);
  });
});

// ---- early slice, verifier r2 ---------------------------------------------------------------------------------------

/** A layer's z-index as the page's CSS resolves it, from the shell's layer table (theme/css.ts `METRICS.layer`). */
function zOf(z: string): number {
  const m = /^calc\(var\(--z-([a-z]+)\) \+ (\d+)\)$/.exec(z) ?? /^var\(--z-([a-z]+)\)$/.exec(z);
  if (m === null) return Number(z);
  return (METRICS.layer as Readonly<Record<string, number>>)[m[1]!]! + Number(m[2] ?? 0);
}

describe("the run's money on the chart (verifier r2 findings 1 and 6)", () => {
  it("stands first on the bar, at its left, clear of the drawers that open from the right", () => {
    for (const b of [daysOff, hardLead, act2]) {
      const html = draw(modelOf(b.s, b.taken));
      const bar = /<div data-region="run-bar"[\s\S]*$/.exec(html)![0]!;
      expect(/data-value-of="([^"]*)"/.exec(bar)?.[1]).toBe("gold");
    }
  });

  it("stands its bar over the run's introduction and the panels over a page, and under the drawers and tooltips", () => {
    const html = draw(modelOf(daysOff.s, daysOff.taken));
    const style = /<div data-region="run-bar"[^>]*style="([^"]*)"/.exec(html)![1]!;
    expect(style).toContain(`z-index:${BAR_LAYER}`);
    // The intro and a page's panels stand in the flight layer (App.tsx); the drawers in the dialog layer, tooltips over it.
    expect(zOf(BAR_LAYER)).toBeGreaterThan(METRICS.layer.flight);
    expect(zOf(BAR_LAYER)).toBeLessThan(METRICS.layer.dialog);
  });
});

describe("the days ahead on the chart (verifier r2 finding 2)", () => {
  const second = boardWhere((o) => o.run.act === 1 && o.run.day === 2 && ways(o).length >= 2);

  it("draws on each day ahead the signs of what it can still hold, read off the board's fights and stops", () => {
    for (const b of [second, hardLead, daysOff, midpoint]) {
      const m = modelOf(b.s, b.taken);
      const o = m.obs!.inner;
      const html = draw(m);
      const fixed = new Set(board(o)!.ahead!.days.map((d) => d.day));
      for (let d = o.run.day + 1; d <= game.content.economy.daysPerAct; d++) {
        if (fixed.has(d)) continue;
        const open = board(o)!.leads.filter((l) => l.lastDay >= d);
        const row = new RegExp(`data-day-ways="${d}"[^>]*>([\\s\\S]*?)</span>`).exec(html);
        const stops = board(o)!.offDutyUsable > 0;
        if (open.length === 0 && !stops) continue;
        expect(row, `day ${d} draws what it can hold`).not.toBeNull();
        const glyphs = [...row![1]!.matchAll(/data-glyph="([^"]*)"/g)].map((x) => x[1]);
        expect(glyphs.includes("hit"), `day ${d}: a fight`).toBe(open.some((l) => l.harder !== true));
        expect(glyphs.includes("elite"), `day ${d}: a hard fight`).toBe(open.some((l) => l.harder === true));
        expect(glyphs.includes("shop"), `day ${d}: the stops`).toBe(stops);
        // Its tooltip names each fight by its title with the last day it stays open.
        const tip = new RegExp(`data-tip-line="([^"]*)"[^>]*data-day-ways="${d}"|data-day-ways="${d}"[^>]*data-tip-line="([^"]*)"`).exec(html);
        const line = tip?.[1] ?? tip?.[2] ?? "";
        for (const l of open) expect(line, `day ${d}`).toContain(`${l.title}`);
      }
    }
    // After the first fight, the days to the late fight are no longer blank: days 3 to 5 of the first act.
    const m = modelOf(second.s, second.taken);
    const drawn = daysAhead(m.obs!.inner).filter((w) => w.fights.length > 0 || w.stops > 0).map((w) => w.day);
    expect(drawn.length).toBeGreaterThan(0);
    for (const d of drawn) expect(draw(m)).toContain(`data-day-ways="${d}"`);
    expect(readable(draw(m))).not.toContain("show when you reach it");
  });
});

// ---- T7 r1 p1's look round ---------------------------------------------------------------------------------------

/** A scripted frame's save (facts.tsx), as the chart's model reads it. */
const scriptedFrames = () => client.frames.scripted();
function frameSave(id: string): { readonly inner: GameState } {
  const f = scriptedFrames().find((x) => x.id === id);
  if (f === undefined) throw new Error(`no scripted frame ${id}`);
  return f.save as { readonly inner: GameState };
}
const ltObs = (s: GameState): Model["obs"] & object => modelOf(s).obs!;

describe("a fight entered straight, with no way taken on the board (T7 r1 p1, first-timer 4)", () => {
  it("is kept as the day's way, so the chart draws the fight fought there and not a day passed", () => {
    const reward = frameSave("reward").inner;
    const heelers = frameSave("fight-2").inner;
    const took = straightInto(ltObs(reward), ltObs(heelers), { t: "takeCard" } as unknown as Action);
    expect(took).not.toBeNull();
    expect(took!.day).toBe(heelers.run.day);
    const board = frameSave("run-follow+offDuty").inner;
    expect(board.run.day).toBeGreaterThan(took!.day);
    const day = (taken: readonly Taken[]) => layerOf(modelOf(board, taken)).passed[took!.day - 1]!;
    expect(day([]).tip.line).toBe("Passed.");
    expect(day([took!]).tip).toEqual({ title: `Day ${took!.day}: Heelers`, line: "Fought here." });
    // A fight taken by a way on the board is kept by the board's own step, not twice.
    expect(straightInto(ltObs(board), ltObs(heelers), { t: "follow", lead: "x", route: null } as unknown as Action)).toBeNull();
  });
});

describe("a fight's pay on the chart (T7 r1 p1, looker-screen 12, first-timer 6)", () => {
  it("says the money as the reward page does, never the scrip, and what a fitting is", () => {
    expect(paysLine({ gold: 30, relic: true, card: true })).toBe("pays 30, a fitting and a card");
    expect(paysLine({ gold: 15, relic: false, card: true })).toBe("pays 15 and a card");
    for (const id of ["run-follow+offDuty", "run-ways", "run-offDuty"]) {
      const html = draw(modelOf(frameSave(id).inner));
      const tips = [...html.matchAll(/data-tip="([^"]*)"(?: data-tip-line="([^"]*)")?/g)].map((x) => `${x[1]} ${x[2] ?? ""}`);
      expect(tips.filter((t) => /\bscrip\b/i.test(t)), id).toEqual([]);
      for (const t of tips.filter((x) => /\bfitting\b/.test(x) && /pays|Cash Cow/.test(x))) expect(t, id).toContain(FITTING_LINE);
    }
  });
});

describe("a way shut on the chart (T7 r1 p1, first-timer 12)", () => {
  it("has its Devil's disc in the key, beside the other signs", () => {
    for (const id of ["run-follow+offDuty", "run-ways", "run-offDuty"]) {
      const html = draw(modelOf(frameSave(id).inner));
      const discs = (html.match(/data-shut-disc/g) ?? []).length;
      expect(html.includes("data-key-shut"), id).toBe(discs > 0);
      if (discs > 0) expect(html, id).toContain(SHUT_KEY);
    }
  });
});

// Regression (T7 r2 looker-rules 5, first-timer 5): a stop today shut tomorrow's stops, and the chart said so only on the
// day after it, so a route that took the shop on day 3 found day 4's stops shut before the boss.
describe("a stop today on the chart", () => {
  it("says on each stop's sign that it shuts tomorrow's stops, and on each day ahead that stops never run two days running", () => {
    expect(game.content.economy.offDutyWhen).toBe("afterLead");
    const m = modelOf(daysOff.s, daysOff.taken);
    const o = m.obs!.inner;
    expect(o.run.day + 1).toBeLessThan(game.content.economy.daysPerAct);
    const html = draw(m);
    for (const kind of ["water", "shed", "shop"]) {
      const tip = new RegExp(`data-tip-line="([^"]*)"[^>]*data-way="${kind}"|data-way="${kind}"[^>]*data-tip-line="([^"]*)"`).exec(html);
      expect(tip?.[1] ?? tip?.[2] ?? "", kind).toContain(SHUTS_TOMORROW);
    }
    const ahead = daysAhead(o).filter((w) => w.stops > 0);
    expect(ahead.length).toBeGreaterThan(0);
    for (const w of ahead) {
      const tip = new RegExp(`data-tip-line="([^"]*)"[^>]*data-day-ways="${w.day}"|data-day-ways="${w.day}"[^>]*data-tip-line="([^"]*)"`).exec(html);
      if (tip === null) continue;
      expect(tip[1] ?? tip[2] ?? "", `day ${w.day}`).toContain("never two days running");
    }
  });

  it("says nothing of tomorrow on the act's last day of ways", () => {
    expect(shutsTomorrow(game.content.economy.daysPerAct - 1)).toBe(false);
    expect(shutsTomorrow(3)).toBe(true);
  });
});

// Regression (T7 r2 looker-screen 9, first-timer 12): a fight with a deadline was drawn as today's way and again by name
// on its last day, so the act read as two fights.
describe("a fight with a deadline that is open today", () => {
  it("is drawn on its last day as its last day, never by its name alone", () => {
    const b = boardWhere((o) => {
      const sc = board(o);
      const fixed = (sc?.ahead?.days ?? []).filter((d) => d.kind !== "boss" && d.day > o.run.day);
      return fixed.some((d) => sc!.leads.some((l) => l.title === d.name && o.legal.some((x) => x.action.t === "follow" && x.action.lead === l.lead)));
    });
    const m = modelOf(b.s, b.taken);
    const o = m.obs!.inner;
    const sc = board(o)!;
    const fix = sc.ahead!.days.find((d) => d.kind !== "boss" && d.day > o.run.day && sc.leads.some((l) => l.title === d.name))!;
    const html = draw(m);
    const label = new RegExp(`data-day-name="${fix.day}"[^>]*>([\\s\\S]*?)</span>\\s*</span>`).exec(html)?.[1] ?? "";
    expect(label.replace(/<[^>]*>/g, "")).toContain(`${LAST_DAY} ${fix.name}`);
  });
});
