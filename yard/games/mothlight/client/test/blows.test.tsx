import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { legalAction, playerView, step } from "../../../../packages/core/src/index.ts";
import type { Beat, MotionLevel } from "../../../../packages/shell/src/game.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { game } from "../../content/index.ts";
import { fight, play, withEnergy } from "../../test/table.ts";
import client from "../index.tsx";
import type { Shape } from "../engine.tsx";
import { outcomeOf } from "../outcome.tsx";
import { blowOf } from "../skin/blows.ts";
import { aimsOf, bringsOf, say, struckOf } from "../skin/light.ts";
import type { Box } from "../skin/numbers.ts";
import { DOWN, STANDS, placeFor, sizeOf } from "../skin/numbers.ts";
import { HEAVY, heftOf, holdOf } from "../skin/heft.ts";
import { HUSH_MS, makeQuake } from "../skin/quake.ts";
import { strikes } from "../skin/sway.ts";
import { enemyId } from "../table.tsx";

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
    // From film, 2026-12-24: two blows of 6 side by side read as "−6−6".
    expect(Math.abs(live[1]!.x - live[0]!.x) - w).toBeGreaterThan(0.35 * h);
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

// From film, 2026-12-23: the Great Candle's own burning stood over it in Bleeding's green, with Bleeding's drop and toll.
it("says that a foe that burns down lost it to its own flame", () => {
  const s = hp(fight(wall, { room: "2_candles" }), 200), was = client.engine.observe(s).screen;
  if (was.view !== "encounter") throw new Error("no fight");
  const candle = was.enemies.find((e) => e.enemy === "moth_2_candle")!;
  const lost = told(s, "endTurn:").flatMap(({ b }) => (b.beat === "own" && /^(burns|bleeds):/.test(b.move) ? [[b.who, b.move]] : []));
  expect(lost).toEqual([[enemyId(candle.uid), say.burns(20)]]);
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

// Found 2026-12-23: a foe that died of its Bleeding as its turn came was counted out of the row, so the next stood still and the last struck twice.
it("has each foe strike in its own turn, after one that died as its own came", () => {
  const bled = play(fight(["salt", ...wall], { room: "1_market", foes: [2, 40, 40] }), "play:1:e1");
  expect(told(bled, "endTurn:").flatMap(({ b }) => (b.beat === "attack" ? [b.who] : []))).toEqual(["e2", "e3"]);
  const whole = fight(wall, { room: "1_market", foes: [60, 40, 40] });
  expect(told(whole, "endTurn:").flatMap(({ b }) => (b.beat === "attack" ? [b.who] : []))).toEqual(["e1", "e2", "e3"]);
});

// Marked from film, 2026-12-23: the second foe set out before the first was home.
it("has a foe draw back, strike and be home before the next begins", () => {
  const all = told(fight(wall, { room: "1_nets" }), "endTurn:"), turns = all.filter(({ b }) => b.beat === "own" && aimsOf(b.move) !== null && b.who !== "hero"), hits = all.filter(({ b }) => b.beat === "hit");
  expect(turns.length).toBeGreaterThan(1);
  turns.forEach(({ at, b }, i) => {
    const { heft, flies } = aimsOf(own(b)!)!, lands = hits.filter((h) => h.at >= at && h.at < (turns[i + 1]?.at ?? Infinity)).map((h) => h.at - at);
    const move = strikes(heft, lands, holdOf(heft), 2, 0.1, flies);
    expect(lands[0]).toBeGreaterThanOrEqual(400);
    expect(move.at(280).ahead).toBeLessThan(0);
    expect(move.at(lands[0]!).ahead).toBeCloseTo(2, 5);
    if (turns[i + 1] !== undefined) expect(at + move.ms).toBeLessThanOrEqual(turns[i + 1]!.at);
  });
});

// Marked from film, 2026-12-23: a blow on all went from foe to foe, and a mark was there before what brings it.
it("lands a blow on all on one frame, though one of them falls to it, and what a blow brings along with it", () => {
  const row = told(withEnergy(fight(["groundswell", ...wall], { room: "2_pool", foes: [5, 70, 5] }), 9), "play:1").filter(({ b }) => b.beat === "hit");
  expect(row.map(({ b }) => b.beat === "hit" && b.who)).toEqual(["e1", "e2", "e3"]);
  expect(new Set(row.map(({ at }) => at)).size).toBe(1);
  const spines = told(withEnergy(fight(["spines", ...wall], { room: "1_pier" }), 9), "play:1:e1"), at = (kind: Beat["beat"]) => spines.find(({ b }) => b.beat === kind)!.at;
  expect(at("status")).toBe(at("hit"));
  const five = told(withEnergy(fight(["stream+", ...wall], { room: "1_quay", foes: [300] }), 9), "play:1:e1").filter(({ b }) => b.beat === "hit");
  expect(five.length).toBeGreaterThanOrEqual(3);
  expect((five.at(-1)!.at - five[0]!.at) / (five.length - 1)).toBeLessThanOrEqual(250);
});

// Regression (a film of a killing blow, 2026-12-24): the page said "−1 falls" of a card, and −10 flew off the foe.
it("says of a card held over a foe the number that flies off it, though less health is left", () => {
  for (const [card, foes] of [["beam", [1, 70]], ["stream+", [300]], ["stream+", [7]], ["groundswell", [5, 70]], ["spines", [2]]] as const) {
    const state = withEnergy(fight([card, ...wall], { room: "1_nets", foes: [...foes] }), 9), obs = client.engine.observe(state), key = obs.legal.find((l) => l.key.startsWith("play:1"))!.key;
    const flies = (who: string) => told(state, key).reduce((n, { b }) => n + (b.beat === "hit" && b.who === who && !b.blocked ? b.amount : 0), 0), said = outcomeOf(obs, key)!;
    expect(flies("e1"), card).toBeGreaterThan(0);
    foes.forEach((_, i) => expect(said.foes[i + 1]?.lost ?? 0, `${card}, foe ${i + 1} of ${foes.join()}`).toBe(flies(`e${i + 1}`)));
  }
});

// Marked from film, 2026-12-23: a mark stood in its row half a second before its sign got there, and a foe who got nothing was touched too.
it("lands the sign of every mark a card sets as the mark is set, and touches no foe that gets none", () => {
  const hexes = Object.keys(game.content.cards).filter((id) => blowOf(id).form === "hex").map((id) => id.replace("moth_", ""));
  expect(hexes.length).toBeGreaterThan(8);
  let signs = 0;
  for (const card of hexes) for (const tier of ["", "+"]) {
    const state = withEnergy(fight([card + tier, ...wall], { room: "1_nets" }), 9), key = client.engine.observe(state).legal.find((l) => l.key.startsWith("play:1"))!.key;
    const all = told(state, key), play = all.find(({ b }) => b.beat === "pose")!, sent = all.flatMap(({ b }) => (b.beat === "own" && bringsOf(b.move) !== null ? [{ who: b.who, ...bringsOf(b.move)! }] : []));
    const set = all.flatMap(({ b, at }) => (b.beat === "status" && b.delta > 0 && b.who !== "hero" ? [{ who: b.who, mark: b.glyph, lands: at - play.at }] : []));
    expect(sent.map(({ who, mark, lands }) => ({ who, mark, lands })), card + tier).toEqual(set.map((s) => ({ ...s, lands: Math.round(s.lands) })));
    signs += sent.length;
    const got = all.flatMap(({ b }) => (b.beat === "attack" ? b.at : [])), marked = [...new Set(set.map((s) => s.who))];
    expect(got, card).toEqual(marked.length > 0 ? marked : ["e1"]);
  }
  expect(signs).toBeGreaterThan(8);
});

// From film, 2026-12-24: every step of a chain took 570 ms, the fourth as long as the first.
it("has each thing that goes off by itself follow sooner on the last, and still leaves each blow to be seen", () => {
  const s = withEnergy(fight(["dance", "dance", "dance", "dance", "firefly", ...wall], { room: "1_pool" }), 20), out = play(s, "play:1", "play:2", "play:3", "play:4");
  const flies = told(out, "play:5:e1").filter(({ b }) => b.beat === "pose" && b.pose.startsWith("again:")).map(({ at }) => at), apart = flies.slice(1).map((at, i) => at - flies[i]!);
  expect(apart).toHaveLength(3);
  apart.slice(1).forEach((ms, i) => expect(ms).toBeLessThan(0.85 * apart[i]!));
  expect(apart.at(-1)).toBeGreaterThan(150);
  expect(apart[0]).toBeLessThan(500);
});

it("sends what is aimed at one foe to all in one frame, with the light going round, once Round She Goes stands and 1 energy is left", () => {
  const up = play(fight(["goesround", "beam", "buoy", "sting", ...wall], { room: "1_nets" }), "play:1"), swept = (energy: number, card = 2) => told(withEnergy(up, energy), `play:${card}:e1`);
  const round = (all: ReturnType<typeof swept>) => all.filter(({ b }) => own(b) === say.sweeps).length, hits = (all: ReturnType<typeof swept>) => all.flatMap(({ b, at }) => (b.beat === "hit" ? [{ who: b.who, at }] : []));
  const all = swept(2), one = swept(3);
  expect([round(all), hits(all).map(({ who }) => who)]).toEqual([1, ["e1", "e2", "e3"]]);
  expect(new Set(hits(all).map(({ at }) => at)).size).toBe(1);
  expect([round(one), hits(one).map(({ who }) => who)]).toEqual([0, ["e1"]]);
  const marked = (from: ReturnType<typeof swept>) => [...new Set(from.flatMap(({ b }) => (b.beat === "status" && b.who !== "hero" && b.delta > 0 ? [b.who] : [])))];
  expect([marked(swept(2, 3)), marked(swept(3, 3))]).toEqual([["e1", "e2", "e3"], ["e1"]]);
});
