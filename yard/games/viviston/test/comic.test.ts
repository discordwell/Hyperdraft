// The comic of a run: it tells what happened and nothing that was taken back, every run has its pages, and what stands on them can be read.
// From yard/: node_modules/.bin/vitest run --project game games/viviston/test/comic.test.ts

import { describe, expect, it } from "vitest";
import { LETTER } from "../client/comic/letter.ts";
import { looks, scaleOf } from "../client/comic/looks.ts";
import { INTRO } from "../story/comic/intro.ts";
import { arrival } from "../story/comic/pages/arrival.ts";
import { lastPage } from "../story/comic/pages/last.ts";
import { EMPTY, type Log, foughtIn, noted, read } from "../client/comic/saga/log.ts";
import { pagesOf } from "../client/comic/saga/pages.ts";
import { type Told, storyOf, waitsFor } from "../client/comic/saga/story.ts";
import { book } from "../content/game.ts";
import { engine } from "../client/engine.ts";
import { sagaOf } from "../players/sagas.ts";
import { pilot } from "../players/run.ts";
import type { RunState } from "../rules/types.ts";

type Key = Parameters<typeof engine.step>[1];
const STARTER = new Set<string>(book.starter);
const step = (s: RunState, key: string) => { const r = engine.step(s, key as Key); if (!r.ok) throw new Error(r.reason); return r; };
const write = (l: Log, s: RunState, key: string): readonly [Log, RunState] => { const r = step(s, key); return [noted(l, { key, before: engine.observe(s), after: engine.observe(r.state), events: r.log.filter((x) => "e" in x) as never }), r.state]; };
const tellAll = (told: Told): readonly string[] => pagesOf(told).flatMap((p) => p.panels.flatMap((q) => (q.says ?? []).map((b) => b.text)));

describe("the comic of a run", () => {
  it("tells of a fight nothing that was taken back", () => {
    const go = pilot(undefined, "QUICK", 7); let s = engine.newRun({ seed: 7, difficulty: "hard", variant: null }, engine.profiles.fresh), l: Log = EMPTY;
    for (let key = go(s); key !== "f:end"; key = go(s)) [l, s] = write(l, s, key);
    // She ends the turn, and it costs. UNDO tells nobody: she simply stands there again, does something else first, and ends it then.
    const other = engine.observe(s).legal.map((a) => a.key).find((k) => k.startsWith("f:") && k !== "f:end")!, [ended] = write(l, s, "f:end"), then = (from: Log): Log => { const [now, there] = write(from, s, other); return write(now, there, "f:end")[0]; };
    expect(foughtIn(then(ended).steps, 1)).toEqual(foughtIn(then(l).steps, 1));
  });

  it("says only numbers of this run: how much blood was left, in which fight, on which day", () => {
    const wrong: string[] = [];
    for (const [seed, who, hard] of [[214, "QUICK", "regular"], [213, "QUICK", "hard"], [219, "PLAIN", "hard"]] as const) { const { acts, carried } = sagaOf(seed, hard, who, 14); for (const { told, fights } of acts) for (const x of told.scenes) {
      const says = `run ${seed}, act ${told.act}: ${x.s}`;
      if (x.s === "lowest" && !fights.some((f) => f.low === x.turn.blood && f.turns.every((t) => t.blood >= x.turn.blood))) wrong.push(`${says} ${x.turn.blood}`);
      if ((x.s === "boss" || x.s === "easy") && !fights.some((f) => f.day === x.day)) wrong.push(`${says} on day ${x.day}`);
      // "Day 4. Four containers aboard." was the count of day 8 (found 2026-12-26).
      if (x.s === "opens" && (x.boxes === null || !carried.get(x.day)?.includes(x.boxes))) wrong.push(`${says}, day ${x.day}: ${x.boxes} containers, not ${carried.get(x.day)?.join(" or ")}`);
      if (x.s === "blow" && !tellAll(told).some((t) => /blow|last|left/.test(t))) wrong.push(`${says} without a word`);
    } }
    expect(wrong).toEqual([]);
  }, 120_000);

  it("keeps every caption inside its panel, clear of the others, in letters of a readable size", () => {
    const wrong: string[] = [], screen = { w: 832, h: 378 };
    for (const [seed, who] of [[201, "PLAIN"], [214, "QUICK"]] as const) for (const { told } of sagaOf(seed, seed % 2 === 0 ? "regular" : "hard", who, 14).acts) for (const page of pagesOf(told)) for (const p of page.panels) for (const b of p.says ?? []) {
      const [x, y, w, h] = p.box; if (b.at[0] < x || b.at[0] > x + w || b.at[1] < y || b.at[1] > y + h) wrong.push(`run ${seed}: “${b.text}” lies outside`);
      const best = Math.max(...looks(page, screen).filter((l) => l.on.includes(p.id)).map((l) => scaleOf(l.box, screen) * LETTER * (b.size ?? 1))); if (best < 11) wrong.push(`run ${seed}: “${b.text}” ${best.toFixed(1)}`);
    }
    expect(wrong).toEqual([]);
  }, 120_000);

  it("a run saved by an older build, or before there was a comic, has its pages too", () => {
    const go = pilot(undefined, "QUICK", 7); let s = engine.newRun({ seed: 7, difficulty: "regular", variant: null }, engine.profiles.fresh);
    while (s.place.at !== "seam" || s.asks.length > 0) s = step(s, go(s)).state;
    const end = engine.observe(s), older = { v: 1, began: { act: 1 }, from: "", took: {}, back: [], told: [{ act: 1, beats: [] }], steps: [{ at: "x", notes: [{ n: "begun", group: "handsToYourself", rank: "hard", day: 5, blood: 60, max: 70 }, { n: "blow", it: { lost: 40, low: 20 } }] }, { at: "y", notes: [{ n: "won", group: "handsToYourself", rank: "hard", day: 5, turns: 6, blood: 20, boxes: 1 }] }] };
    for (const l of [EMPTY, read(older), read(null)]) { const pages = pagesOf(storyOf(l, end, STARTER, waitsFor(end))); expect(pages.length).toBeGreaterThan(0); expect(pages[0]!.panels[0]!.says![0]!.text).toMatch(/^Day \d+\./); }
  });

  // Talok's group got another name in a merge, and his page, his part of the arrival and his end were gone without a word (found 2026-12-26).
  it("every boss that a run can have is awaited on a page, and the last ones come to the city and have an end", () => {
    const wanting: string[] = [], bosses = new Map<string, number>();
    for (let seed = 1; seed <= 60; seed++) engine.observe(engine.newRun({ seed, difficulty: seed % 2 === 0 ? "regular" : "hard", variant: null }, engine.profiles.fresh)).bosses.forEach((id, i) => bosses.set(id, i + 1));
    for (const [id, act] of bosses) {
      if (act > 1 && !pagesOf({ act: act - 1, shape: "fair", seed: 1, day: 9, scenes: [{ s: "opens", act: act - 1, day: 9, boxes: 3, at: [0, 4, 12] }, { s: "waits", id, slots: {} }] }).flatMap((p) => p.panels).some((p) => p.id.endsWith("waits"))) wanting.push(`${id} is not awaited`);
      if (act === 3 && !arrival({ cargo: 3, lights: { before: 4, after: 7 }, flagship: id })[1]!.panels.some((p) => p.id === "A2.5")) wanting.push(`${id} does not come to the city`);
      if (act === 3 && lastPage({ how: "won", lights: 40, flagship: id }).panels.length < 2) wanting.push(`${id} has no end`);
    }
    expect(wanting).toEqual([]);
  });

  // The last line of a won run stood on a phone in letters nobody could read, though its page names a closer stop (found 2026-12-26).
  it("every line of the pages that are written by hand can be read on a phone held across", () => {
    const screen = { w: 832, h: 378 }, small: string[] = [];
    const pages = [...INTRO, ...["everythingInItsPlace", "appeal", "talok"].flatMap((flagship) => [lastPage({ how: "won", lights: 40, flagship }), ...arrival({ cargo: 3, lights: { before: 4, after: 7 }, flagship })]), lastPage({ how: "lost", lights: 3, by: { kind: "picket", name: "Raider" } }), lastPage({ how: "taken", lights: -40 })];
    for (const page of pages) for (const p of page.panels) for (const b of p.says ?? []) {
      if (b.faint === true || b.text === "") continue;
      const best = Math.max(...looks(page, screen).filter((l) => l.on.includes(p.id) && b.at[0] > l.box[0] && b.at[0] < l.box[0] + l.box[2] && b.at[1] > l.box[1] && b.at[1] < l.box[1] + l.box[3]).map((l) => scaleOf(l.box, screen) * LETTER * (b.size ?? 1)));
      if (best < 11) small.push(`${p.id}: “${b.text}” ${best.toFixed(1)}`);
    }
    expect(small).toEqual([]);
  });

  // On page 6 the first picture of the strip stood alone on a dark phone, and two first readers thought it had not loaded (2026-12-26).
  it("no picture of a strip stands alone on a phone, however it is held", () => {
    const alone = ([[832, 378], [655, 363], [378, 728]] as const).flatMap(([w, h]) => INTRO.flatMap((page) => looks(page, { w, h }).filter((l) => l.on.length < 2 && page.strips?.some((s) => s.includes(l.on[0]!)) === true).map((l) => `${w}x${h}: ${l.on.join()}`)));
    expect(alone).toEqual([]);
  });
});
