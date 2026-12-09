// Every legal action has one control (SPEC §16; game.ts `Input` act): on every page of the fixture game's random and
// greedy runs, each legal key is carried by exactly one enabled element, and no enabled element carries a key that is
// not legal. A control's key is read from the legal actions (Button.tsx), never built.

import { describe, expect, it } from "vitest";
import { newRun, observe } from "./fixture/engine.ts";
import { choose, rand, render, testStore } from "./helpers.ts";

/** Enabled buttons' keys, with how many carry each. */
function enabledKeys(markup: string): Map<string, number> {
  const out = new Map<string, number>();
  for (const m of markup.matchAll(/<button([^>]*)>/g)) {
    const attrs = m[1]!;
    if (/\sdisabled(=""|\s|$)/.test(attrs)) continue;
    const k = /data-action-key="([^"]*)"/.exec(attrs);
    if (k === null) continue;
    const key = k[1]!.replace(/&quot;/g, '"').replace(/&amp;/g, "&");
    out.set(key, (out.get(key) ?? 0) + 1);
  }
  return out;
}

describe("controls", () => {
  it("give every legal key exactly one enabled control, and no other key a control", () => {
    const pages = new Map<string, number>();
    const problems: string[] = [];
    for (const policy of ["random", "greedy"] as const)
      for (let seed = 1; seed <= 12; seed++) {
        const { store } = testStore();
        store.loadFixture(newRun({ seed, difficulty: "regular", variant: null }));
        const r = rand(seed);
        for (let i = 0; i < 200; i++) {
          const snap = store.getSnapshot();
          const page = store.game.views.route(snap.model, snap.shell).view;
          pages.set(page, (pages.get(page) ?? 0) + 1);
          const keys = enabledKeys(render(store));
          const legal = new Set(snap.legal.map((l) => l.key as string));
          for (const [k, n] of keys) {
            if (!legal.has(k)) problems.push(`${seed} ${page}: a control for ${k}, which is not legal`);
            if (n > 1) problems.push(`${seed} ${page}: ${n} controls carry ${k}`);
          }
          for (const k of legal) if (!keys.has(k)) problems.push(`${seed} ${page}: no control carries ${k}`);
          if (snap.legal.length === 0) break;
          store.settleNow();
          expect(store.press(choose(policy, snap.legal, r))).toBeNull();
          store.settleNow();
        }
      }
    expect(problems.slice(0, 20)).toEqual([]);
    for (const p of ["fight", "reward", "ending"]) expect(pages.get(p) ?? 0, p).toBeGreaterThan(0);
    void observe;
  });
});

// Ask T7-settings-tip (the second game's slice, 2026-12-09): the settings' button on the run bar was the one control
// with no tooltip, on every page but the title and the new-run page.
describe("the run bar's settings button", () => {
  it("has its tooltip", () => {
    const { store } = testStore();
    store.loadFixture(newRun({ seed: 1, difficulty: "regular", variant: null }));
    const tags = [...render(store).matchAll(/<button[^>]*data-control="settings"[^>]*>/g)].map((m) => m[0]);
    expect(tags.length).toBeGreaterThan(0);
    for (const t of tags) expect(t).toContain('data-tip="Settings"');
  });
});
