import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { legalAction, playerView, step } from "../../../../packages/core/src/index.ts";
import type { Beat, MotionLevel } from "../../../../packages/shell/src/game.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { game } from "../../content/index.ts";
import { fight, play } from "../../test/table.ts";
import client from "../index.tsx";
import type { Shape } from "../engine.tsx";
import { say, struckOf } from "../skin/light.ts";
import type { Box } from "../skin/numbers.ts";
import { DOWN, STANDS, placeFor, sizeOf } from "../skin/numbers.ts";
import { HEAVY, heftOf } from "../skin/heft.ts";
import { HUSH_MS, makeQuake } from "../skin/quake.ts";

/** Every beat a step is told in, and when its cue comes and ends. */
function told(state: GameState, key: string, level: MotionLevel = "light"): readonly { readonly b: Beat; readonly at: number; readonly end: number }[] {
  const legal = legalAction(game, state, key), r = step(game, state, legal!.action);
  if (!r.ok) throw new Error(key);
  const before = client.engine.observe(state), obs = client.engine.observe(r.state);
  const { cues } = layoutReplay<Shape>(playerView(state), { shown: r.events, panels: [] }, { engine: client.engine, cues: client.cues, obs, before, timing: { level, reach: () => 0 } }, "normal");
  return cues.flatMap(({ beats, at, dur }) => beats.map((b) => ({ b, at, end: at + dur })));
}
const own = (b: Beat): string | null => (b.beat === "own" ? b.move : null);
const wall = Array.from({ length: 10 }, () => "fold"), hp = (s: GameState, n: number) => { s.run.hp = s.run.maxHp = n; return s; };

// From film, 2026-12-23: -5 and -36 stood equally small and were gone in 400 ms, each on top of the one before.
it("draws a number as large as what it says, and the next beside it", () => {
  expect([sizeOf(5), sizeOf(36)]).toEqual([36, 90]);
  expect(STANDS.all - STANDS.goes - STANDS.in).toBeGreaterThanOrEqual(800);
  const stage = { w: 1440, h: 560 }, foe: Box = { x: 900, y: 120, w: 260, h: 340 };
  for (const [w, h] of [[60, 34], [120, 75]] as const) {
    const live: Box[] = [];
    for (let i = 0; i < 8; i++) {
      const at = placeFor(foe, DOWN.foe, w, h, live, stage);
      expect(live.some((b) => at.x < b.x + b.w && b.x < at.x + at.w && at.y < b.y + b.h && b.y < at.y + at.h), `${w} wide, number ${i + 1}`).toBe(false);
      expect(at.x >= 0 && at.y >= 0 && at.x + at.w <= stage.w && at.y + at.h <= stage.h).toBe(true);
      live.push(at);
    }
    expect(live[1]!.y).toBe(live[0]!.y);
  }
});

it("says of every blow what went through, what a shield took, and of Bleeding what it took", () => {
  const block = hp(play(fight(wall, { room: "1_quay", foes: [300] }), "play:1"), 64);
  const blows = told(block, "endTurn:").flatMap(({ b }) => (own(b) === null ? [] : struckOf(own(b)!) ?? []));
  // Eight of 3 on 6 Block: two are held, and the rest go through.
  expect(blows.map((x) => [x.through, x.held])).toEqual([[0, 3], [0, 3], ...Array.from({ length: 6 }, () => [3, 0])]);
  expect(blows.at(-1)!.share).toBeCloseTo(3 / 64, 2);
  const salt = play(fight(["salt", ...wall], { room: "1_quay", foes: [300] }), "play:1:e1"), had = client.engine.observe(salt);
  const took = told(salt, "endTurn:").find(({ b }) => own(b)?.startsWith("bleeds:"))!;
  if (had.screen.view !== "encounter") throw new Error("no fight");
  expect([took.b.beat === "own" && took.b.who, own(took.b)]).toEqual(["e1", say.bleeds(had.screen.enemies[0]!.statuses.bleeding!)]);
  expect(took.end - took.at).toBeGreaterThan(0);
  expect(told(salt, "endTurn:", "off").find(({ b }) => own(b)?.startsWith("bleeds:"))!.b).toMatchObject({ ms: 0 });
});

// From film, 2026-12-23: 22 and 36 sounded alike, and neither moved the sea.
it("moves the sea from a fifth of all Pip's health, and holds its breath before a third", () => {
  const heard = (s: GameState) => { const all = told(s, "endTurn:"); return { hush: all.find(({ b }) => own(b) === say.hush), breath: all.find(({ b }) => b.beat === "sound" && b.sound === "hurt.hush"), sounds: all.flatMap(({ b }) => (b.beat === "sound" && b.sound.startsWith("hurt.") ? [b.sound] : [])), lands: all.find(({ b }) => b.beat === "hit")!.at }; };
  const gull = play(fight(wall, { room: "2_mast", foes: [90] }), "endTurn:"), light = heard(hp(structuredClone(gull), 300)), mid = heard(hp(structuredClone(gull), 90)), heavy = heard(hp(structuredClone(gull), 60));
  expect([light.hush, mid.hush]).toEqual([undefined, undefined]);
  expect([mid.sounds, heavy.sounds]).toEqual([["hurt.3"], ["hurt.hush", "hurt.4"]]);
  expect(heavy.breath!.b).toMatchObject({ lands: HUSH_MS });
  expect(heavy.breath!.end).toBe(heavy.lands);
});

// Marked from film, 2026-12-23: a 4 and a 40 were answered alike. From a heavy blow on the whole picture moves, and only from there.
it("moves the picture with a heavy blow, further the heavier it is, and with no other", () => {
  expect([heftOf(4, 87, 87), heftOf(4, 300, 300)].every((h) => h < 0.2)).toBe(true);
  expect(heftOf(40, 300, 300)).toBeGreaterThan(HEAVY);
  // A great part of the health left is a heavy one, however small the number beside another's.
  expect(heftOf(16, 18, 60)).toBeGreaterThan(HEAVY);
  const jolts = (heft: number, onPip = true) => { const q = makeQuake(); q.strikes(0, heft, 100, onPip); return Math.max(...[0, 20, 60, 130].map((t) => Math.abs(q.jolt(t)?.x ?? 0))); };
  expect(jolts(HEAVY - 0.01)).toBe(0);
  expect(jolts(1)).toBeGreaterThan(jolts(HEAVY));
  // On the desk's stage, 672 px high on the screen it is judged on, that is 8 px for the lightest of them.
  expect(jolts(HEAVY) * 672).toBeCloseTo(8, 0);
  const q = makeQuake();
  q.strikes(0, HEAVY, 100, true);
  q.swings(0, 0.2);
  expect([q.jolt(400), q.swing(900) !== 0, q.moving(500), q.moving(4000)]).toEqual([null, true, true, false]);
});
