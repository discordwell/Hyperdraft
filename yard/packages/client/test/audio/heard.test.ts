// What is heard, and when: a sound for everything the page asks one for, none where nothing is, and each as what makes it is seen.

import { expect, it, onTestFinished } from "vitest";
import type { BlockKind, LogEntry } from "@yard/core";
import { noir } from "@yard/content-noir";
import { bedsFor } from "../../src/audio/beds.ts";
import type { SoundCtx } from "../../src/audio/cues.ts";
import { soundsFor } from "../../src/audio/cues.ts";
import { installHand } from "../../src/audio/hand.ts";
import { LIMITS, VoicePolicy } from "../../src/audio/mixer.ts";
import type { Page } from "../../src/audio/pages.ts";
import { pageSounds } from "../../src/audio/pages.ts";
import { PATCHES } from "../../src/audio/patches.ts";
import { FALL_LANDS_MS } from "../../src/shared/theme/weight.ts";
import { s1, uidOf } from "../encounter/helpers.ts";
import { playRun } from "../shared/runs.ts";

const ctx = (more: Partial<SoundCtx> = {}): SoundCtx => ({ within: [], actor: null, content: noir.content, card: null, how: () => null, kind: () => null, standing: 1, nth: 0, pairs: true, floor: "stone", screen: "encounter", ...more });

// The look of 2026-12-05: a clock ticked at every turn's start, the sound of a timer. He wants no timer (BRIEF 5.4).
it("every sound two runs ask for can be made, and a turn starts with none", () => {
  const heard = new Set<string>(), atTurnStart: string[] = [];
  let turns = 0;
  const walk = (entries: readonly LogEntry[], within: readonly BlockKind[] = []): void => {
    for (const x of entries) {
      if ("block" in x) { walk(x.children, [...within, x.block]); continue; }
      const ids = soundsFor(x, ctx({ within })).map((s) => s.id);
      for (const id of ids) heard.add(id);
      if (x.e === "turnStarted") { turns++; atTurnStart.push(...ids); }
    }
  };
  for (const seed of [3, 11]) playRun(seed, "random", ({ committed }) => walk(committed.replay.events));
  expect([[...heard].filter((id) => !(id in PATCHES)), atTurnStart]).toEqual([[], []]);
  expect(Math.min(heard.size, turns)).toBeGreaterThan(5);
});

// Regressions (a watcher, 2026-12-23): the thud came as the blow did, a third of a second before he lay there; and five cards that
// went at the turn's end were one short sound.
it("a fall is heard as he lands, and a hand of five that goes is heard card by card, over a blow that rings on", () => {
  const fall = soundsFor({ e: "defeated", enemy: 1, how: "defeated" } as never, ctx({ kind: () => "tough", standing: 2, floor: "wood" }));
  expect(fall.map((s) => [s.id, s.delay ?? 0])).toEqual([["fall.go", 0], ["fall.wood", FALL_LANDS_MS]]);
  const p = new VoicePolicy(LIMITS);
  for (const id of ["swing.arm", "blow.fist.2", "hurt.2"] as const) p.admit(id, 0, 0.5);
  expect([0, 1, 2, 3, 4].map((i) => p.admit("card.gather", 0.05 + 0.046 * i, 0.15)).map((a) => a.kind === "play" && a.steal.length)).toEqual([0, 0, 0, 0, 0]);
});

// The owner, 2026-12-03: rain "for scenes where it's raining", occasionally. Regressions (a watcher, 2026-12-23): it was heard in
// the office, whose window is dry; and the shop was the office, its bell and its tune too, until something was bought in it.
it("it rains where it is seen to rain and nowhere else, and the shop is the pawnbroker's from the first look at it", () => {
  const rains = (["title", "board", "reward", "encounter"] as const).map((screen) => bedsFor({ screen, act: 1, tier: null, hub: "office" }).rain);
  expect([bedsFor({ screen: "encounter", act: 1, tier: "normal", raining: true }).rain, ...rains]).toEqual([true, false, false, false, false]);
  expect(bedsFor({ screen: "board", act: 1, tier: null, hub: "office", shop: true })).toEqual(bedsFor({ screen: "fence", act: 1, tier: null }));
  const office: Page = { screen: "board", hub: "office", lead: null, drawer: null, phase: null, picture: null, act: null, shop: false, ask: null, resting: false, picked: null, noes: 0, read: 0, session: 1, back: 0, outside: false }, looked: Page = { ...office, shop: true, ask: "fence" };
  expect(pageSounds(office, looked).map((h) => h.sound)).toEqual(["shop.bell"]);
  expect(pageSounds(looked, { ...looked, screen: "fence" }).map((h) => h.sound)).not.toContain("shop.bell");
});

// Regression (2026-12-03): a card laid to be spent, and one taken back, made no sound.
it("a card laid to be spent is heard going in, and coming out", () => {
  const { store } = s1(), heard: string[] = [], rye = uidOf(store, "Shot of Rye");
  onTestFinished(installHand(store, { addEventListener() {}, removeEventListener() {} } as unknown as Document, (h) => heard.push(h.sound)));
  store.stage(rye);
  store.unstage(rye);
  expect(heard).toEqual(["card.clip", "card.unclip"]);
});
