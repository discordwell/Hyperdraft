// The comic of a run: what it remembers when something is taken back, and that a page says all it has to say.
// From yard/: node_modules/.bin/vitest run --project game games/viviston/test/comic.test.ts

import { describe, expect, it } from "vitest";
import { BEATS } from "../story/comic/beats.ts";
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
    const [now, after] = write(had, s, second), { choices, back } = factsOf(now, engine.observe(after), null);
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
    const next = step(s, "on").state, told = tell(factsOf(EMPTY, engine.observe(s), engine.observe(next)), [], {}, drawnFor), page = pageOf(told);
    expect(told.beats.at(-1)?.id).toBe("bossFair");
    expect(page.panels[0]!.id).toBe("act1-0");
    expect(page.panels.some((p) => p.id.endsWith("waits"))).toBe(true);
  });
});
