// The comic of a run: what it remembers when something is taken back, and that a page says all it has to say.
// From yard/: node_modules/.bin/vitest run --project game games/viviston/test/comic.test.ts

import { describe, expect, it } from "vitest";
import { BEATS } from "../story/comic/beats.ts";
import { LETTER } from "../client/comic/letter.ts";
import { looks, scaleOf } from "../client/comic/looks.ts";
import { INTRO } from "../story/comic/intro.ts";
import { arrival } from "../story/comic/pages/arrival.ts";
import { lastPage } from "../story/comic/pages/last.ts";
import { factsOf } from "../client/comic/chapter/facts.ts";
import { EMPTY, type Ledger, noted } from "../client/comic/chapter/ledger.ts";
import { drawnFor, pageOf } from "../client/comic/chapter/page.ts";
import { tell } from "../client/comic/chapter/tell.ts";
import { engine } from "../client/engine.ts";
import { comicsOf } from "../players/comics.ts";
import { pilot } from "../players/run.ts";
import type { RunState } from "../rules/types.ts";

type Key = Parameters<typeof engine.step>[1];
const step = (s: RunState, key: string) => { const r = engine.step(s, key as Key); if (!r.ok) throw new Error(r.reason); return r; };
const write = (l: Ledger, s: RunState, key: string): readonly [Ledger, RunState] => { const r = step(s, key); return [noted(l, { key, before: engine.observe(s), after: engine.observe(r.state), events: r.log.filter((x) => "e" in x) as never }, 5000), r.state]; };

describe("the comic of a run", () => {
  it("knows of a wreck both what was taken first and what was taken instead, and counts only that", () => {
    const go = pilot(undefined, "QUICK", 7); let s = engine.newRun({ seed: 7, difficulty: "regular", variant: null }, engine.profiles.fresh), l: Ledger = EMPTY;
    const two = (at: RunState): readonly string[] => { const [ask] = at.asks; return ask?.ask === "wrecks" ? ask.wrecks[0]!.parts.map((p) => `graft:0:${p.id}`) : []; };
    while (two(s).length < 2) [l, s] = write(l, s, go(s));
    const [first, second] = two(s) as [string, string], [had] = write(l, s, first);
    // UNDO tells nobody: she simply stands there again, and takes the other one.
    const [now, after] = write(had, s, second), { choices, back } = factsOf(now, engine.observe(after));
    expect(back).toHaveLength(1);
    expect([back[0]!.was.took, back[0]!.now.took]).toEqual([first.split(":")[2], second.split(":")[2]]);
    expect(choices.filter((c) => c.asks === "wreck").map((c) => c.took)).toEqual([second.split(":")[2]]);
  });

  // The third line of three was left out where a panel had no room for it (found 2026-12-26).
  it("leaves nothing unsaid: every line of every beat it tells stands on the page, inside its panel", () => {
    const wanting: string[] = [];
    for (const seed of [1, 2, 3, 4, 5, 6]) for (const { told } of comicsOf(seed, seed % 2 === 0 ? "regular" : "hard", "QUICK", 14)) {
      const page = pageOf(told), says = page.panels.flatMap((p) => (p.says ?? []).map((b) => ({ p, b }))), lines = told.beats.reduce((n, b) => n + BEATS[b.id as keyof typeof BEATS].forms[b.form]!.says.length, 0);
      // Besides those: the day, and what is said over the next boss.
      if (says.length < lines + 1) wanting.push(`run ${seed}, act ${told.act}: ${says.length} of ${lines + 1}`);
      for (const { p: { box: [x, y, w, h] }, b } of says) if (b.at[0] < x || b.at[0] > x + w || b.at[1] < y || b.at[1] > y + h) wanting.push(`run ${seed}: “${b.text}” lies outside`);
    }
    expect(wanting).toEqual([]);
  }, 120_000);

  it("a run saved before there was a comic has its page too: where she is, the boss, and what waits", () => {
    const go = pilot(undefined, "QUICK", 7); let s = engine.newRun({ seed: 7, difficulty: "regular", variant: null }, engine.profiles.fresh);
    while (s.place.at !== "seam" || s.asks.length > 0) s = step(s, go(s)).state;
    const told = tell(factsOf(EMPTY, engine.observe(s)), [], {}, drawnFor), page = pageOf(told);
    expect(told.beats.at(-1)?.id).toBe("bossFair");
    expect(page.panels[0]!.id).toBe("act1-0");
    expect(page.panels.some((p) => p.id.endsWith("waits"))).toBe(true);
  });

  // Talok's group got another name in a merge, and his page, his part of the arrival and his end were gone without a word (found 2026-12-26).
  it("every boss that a run can have is awaited on a page, and the last ones come to the city and have an end", () => {
    const wanting: string[] = [], bosses = new Map<string, number>();
    for (let seed = 1; seed <= 60; seed++) engine.observe(engine.newRun({ seed, difficulty: seed % 2 === 0 ? "regular" : "hard", variant: null }, engine.profiles.fresh)).bosses.forEach((id, i) => bosses.set(id, i + 1));
    for (const [id, act] of bosses) {
      if (act > 1 && !pageOf({ act: act - 1, day: 9, beats: [], form: 0, lights: 20, waits: { id, slots: {} } }).panels.some((p) => p.id.endsWith("waits"))) wanting.push(`${id} is not awaited`);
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
