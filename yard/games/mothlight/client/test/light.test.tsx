import * as THREE from "three";
import { expect, it } from "vitest";
import type { CardDef, GameState } from "../../../../packages/core/src/index.ts";
import { caseId, createLog, legalAction, newRun, observe, playerView, relicId, seed, startEncounter, step } from "../../../../packages/core/src/index.ts";
import type { Beat, MotionLevel } from "../../../../packages/shell/src/game.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { game } from "../../content/index.ts";
import { ashCards } from "../../content/cards/ash.ts";
import { guardCards } from "../../content/cards/guard.ts";
import client from "../index.tsx";
import type { Shape } from "../engine.tsx";
import { FELT_MS } from "../fell.ts";
import { drawnOf } from "../skin/heft.ts";
import { blowOf, blowOfDef, foeBlow } from "../skin/blows.ts";
import { AFTER_MS, beaconAt, BEACON, burnOf, eclipseOf, givenAt, moodOf, nearOf, reachOf, say, lingers } from "../skin/light.ts";
import { PAINT, answerToLight } from "../skin/dusk.ts";
import { makeFoe } from "../skin/foes.ts";
import { OWNS } from "../skin/rares.ts";
import { foeLooks, strikeOf } from "../skin/strikes.ts";
import { makePace } from "../skin/theatre.tsx";

type Fight = Extract<GameState["screen"], { screen: "encounter" }>["enc"];

/** A fight in `room` with these cards in hand. */
function fight(room: string, cards: readonly string[], change: (enc: Fight) => void = () => {}): GameState {
  const state = newRun(game, { seed: seed(1), difficulty: "regular", relics: [relicId("moth_jar")], deck: cards.map((c) => ({ card: `moth_${c}` as never, upgraded: false })) });
  state.run.act = Number(room[0]) as never;
  startEncounter({ game, state, log: createLog(false) }, { caseId: caseId(`moth_${room}`), soured: false, street: null });
  if (state.screen.screen !== "encounter") throw new Error("no fight");
  change(state.screen.enc);
  return state;
}

/** What pressing `key` leads to. */
function stepped(state: GameState, key: string) {
  const chosen = legalAction(game, state, key);
  if (chosen === null) throw new Error(`${key} is not legal: ${observe(game, state).legal.map((l) => l.key).join(" ")}`);
  const r = step(game, state, chosen.action);
  if (!r.ok) throw new Error(`${key} was refused`);
  return r;
}

/** The cues a step's log is told in, laid on the page's clock: each one's beats, when it comes, and what it was made from. */
function toldOf(state: GameState, key: string, level: MotionLevel = "light"): { readonly beats: readonly Beat[]; readonly at: number; readonly of: string }[] {
  const before = client.engine.observe(state), after = stepped(state, key), obs = client.engine.observe(after.state);
  const { cues } = layoutReplay<Shape>(playerView(state), { shown: after.events, panels: [] }, { engine: client.engine, cues: client.cues, obs, before, timing: { level, reach: () => 0 } }, "normal");
  return cues.flatMap(({ cue, beats, at }) => (cue.t === "event" ? [{ beats, at, of: cue.event.e }] : cue.t === "block" && cue.edge === "start" ? [{ beats, at, of: cue.block.block }] : []));
}
const kind = <K extends Beat["beat"]>(beats: readonly Beat[], k: K) => beats.find((b): b is Extract<Beat, { beat: K }> => b.beat === k);

it("throws the lantern's light farther and brighter with every Flame, and more as the wick catches", () => {
  for (let flame = 0; flame < 40; flame++) {
    expect(reachOf(flame + 1)).toBeGreaterThan(reachOf(flame));
    expect(burnOf(flame + 1)).toBeGreaterThan(burnOf(flame));
  }
  expect(reachOf(4, 1)).toBeGreaterThan(reachOf(4));
  expect(burnOf(4, 1)).toBeGreaterThan(burnOf(4));
});

it("gives the stage the fight's own numbers to light by", () => {
  const state = fight("2_shore", ["beam", "tonight", "fold", "fold", "fold"], (enc) => { enc.player.energy = 1; enc.player.statuses.grit = 7; });
  const o = client.engine.observe(state), v = playerView(state);
  expect(moodOf(o, v.encounter)).toMatchObject({ act: 2, tier: 0, flame: 7, energy: 1, lit: 0, beacons: 1, waiting: 0 });
  const later = stepped(state, "play:2").state;
  expect(moodOf(client.engine.observe(later), playerView(later).encounter)?.waiting).toBe(1);
});

// Filmed 2026-12-23: after a reload every figure came into the fight again, as if it had just begun.
it("knows a fight just begun from one under way, so that whoever is in a run taken up again stands there", () => {
  const begun = (s: GameState) => moodOf(client.engine.observe(s), playerView(s).encounter)?.begun;
  const fresh = fight("2_shore", ["beam", "tonight", "fold", "fold", "fold"]);
  expect(begun(fresh)).toBe(0);
  for (const key of ["play:2", "endTurn:"]) expect(begun(stepped(fresh, key).state), key).toBe(1);
});

it("has the act's beacon nearer with every stop toward it, at its foot by the keeper, and the eclipse further on", () => {
  const o = client.engine.observe(stepped(client.engine.newRun({ seed: 7, difficulty: "hard", variant: null }, client.engine.profiles.fresh), "leaveRelic").state);
  const map = o.run.map!, from = (at: (typeof map)["at"]) => nearOf({ ...o, run: { ...o.run, map: { ...map, at } } });
  const rows = [...new Set(map.stops.map((s) => s.row))].sort((a, b) => a - b).map((row) => from(map.stops.find((s) => s.row === row)!.id));
  expect([from(null), rows[0], rows.at(-1), nearOf(null)]).toEqual([0, 0, 1, 1]);
  for (let i = 1; i < rows.length; i++) expect(rows[i]!).toBeGreaterThan(rows[i - 1]!);
  expect(eclipseOf(3, 0, 1)).toBeGreaterThan(eclipseOf(3, 0, 0));
  expect(eclipseOf(3, 1, 1)).toBeLessThan(eclipseOf(3, 2, 1));
});

it("covers the moon in Act 3 alone, and wholly only before its keeper", () => {
  for (const tier of [0, 1, 2]) expect([eclipseOf(1, tier), eclipseOf(2, tier)]).toEqual([0, 0]);
  expect(eclipseOf(3, 0)).toBeGreaterThan(0);
  expect(eclipseOf(3, 1)).toBeLessThan(1);
  expect(eclipseOf(3, 2)).toBe(1);
});

it("lights a beacon from dark to a full beam as its fog goes", () => {
  expect(beaconAt(0)).toMatchObject({ lamp: 0, beam: 0, fog: 1 });
  const end = beaconAt(BEACON.all);
  expect(end.lamp).toBeCloseTo(1);
  expect(end.beam).toBeCloseTo(1);
  expect(end.fog).toBeCloseTo(0);
  expect(end.windows).toBe(1);
});

it("turns down what every foe shines by itself, so the lantern is what lights it", () => {
  for (const foe of Object.values(game.content.enemies)) {
    const { root } = makeFoe(foe.id), edge = { value: 0.5 };
    let bodies = 0;
    answerToLight(root, edge);
    root.traverse((node) => {
      if (!(node instanceof THREE.Mesh)) return;
      for (const material of [node.material].flat()) {
        if (!(material instanceof THREE.MeshStandardMaterial)) continue;
        const shader = { uniforms: {} as Record<string, unknown>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
        material.onBeforeCompile(shader as never, null as never);
        for (const [, now] of PAINT) expect(shader.fragmentShader, foe.name).toContain(now);
        expect(shader.uniforms["edge"]).toBe(edge);
        bodies++;
      }
    });
    expect(bodies, foe.name).toBeGreaterThan(0);
  }
});

it("has a way to draw every card and every foe's move, and one of its own for every rare", () => {
  for (const card of Object.values(game.content.cards)) {
    const blow = blowOf(card.id), own = OWNS[card.id];
    expect(strikeOf(blow).land, card.name).toBeTypeOf("function");
    if (blow.own !== null) expect(own?.strike ?? own?.gift, card.name).toBeDefined();
    if (card.type !== "junk" && card.rarity === "rare") expect(blow.own, card.name).toBe(card.id);
  }
  for (const foe of Object.values(game.content.enemies)) for (const a of foe.pattern.actions) expect(foeLooks[foeBlow(a.id)!.move].land, `${foe.name}: ${a.name}`).toBeTypeOf("function");
});

it("fits a blow to a card nobody has named, by what it does", () => {
  const from = ashCards[0]!;
  if (from.type === "junk") throw new Error("a card of the plan is junk");
  const made = (effect: readonly unknown[]) => blowOfDef({ ...from, id: "moth_new" as never, base: { ...from.base, effect: effect as never } } as CardDef);
  const all = { sel: "allEnemies" }, one = { sel: "chosen" };
  expect(made([{ op: "damage", amount: { base: 0, per: 1, of: { count: "block" } }, times: 1, target: one }])).toMatchObject({ plan: "guard", form: "bolt" });
  expect(made([{ op: "exhaustFromHand", n: 1 }, { op: "damage", amount: 9, times: 1, target: all }])).toMatchObject({ plan: "ash", form: "sweep" });
  expect(made([{ op: "applyStatus", status: "bleeding", stacks: 3, target: one }])).toMatchObject({ plan: "brine", form: "hex" });
  expect(made([{ op: "delay", effect: [{ op: "draw", n: 1 }] }])).toMatchObject({ plan: "tide", form: "omen" });
  expect(made([{ op: "damage", amount: 3, times: 4, target: one }])).toMatchObject({ plan: "glow", form: "flurry" });
  expect(made([{ op: "damage", amount: 30, times: 1, target: one }]).power).toBeGreaterThan(made([{ op: "damage", amount: 4, times: 1, target: one }]).power);
  // A card in a plan's file has that plan's blow whatever it does.
  for (const c of guardCards) expect(blowOf(c.id).plan).toBe("guard");
});

it("shows a card's own blow, and waits for it only as long as it takes to come and a heavy one to be drawn back for", () => {
  const state = fight("1_pier", ["breakers", "fold", "fold", "fold", "fold"], (enc) => { enc.player.block = 5; });
  const play = toldOf(state, "play:1").find((c) => c.of === "play")!.beats;
  expect(kind(play, "pose")).toMatchObject({ who: "hero", pose: "moth_breakers", as: "play" });
  expect(kind(play, "attack")).toMatchObject({ hits: 2, swing: "shot" });
  expect(kind(play, "hold")!.ms).toBeGreaterThanOrEqual(blowOf("moth_breakers").lead);
  expect(kind(play, "hold")!.ms).toBeLessThanOrEqual(blowOf("moth_breakers").lead + drawnOf(1));
  expect(Math.max(...Object.keys(game.content.cards).map((id) => blowOf(id).lead))).toBeLessThanOrEqual(420);
  expect(kind(toldOf(state, "play:1", "off").find((c) => c.of === "play")!.beats, "hold")!.ms).toBe(0);
});

it("names a foe's blow by its move, and a Habit's by its card", () => {
  const state = fight("1_pier", ["wall", "fold", "fold", "fold", "fold"], (enc) => { enc.player.energy = 5; enc.player.block = 90; });
  const next = stepped(state, "play:1").state, turn = toldOf(next, "endTurn:");
  if (next.screen.screen !== "encounter") throw new Error("no fight");
  const moves = next.screen.enc.enemies.map((e) => e.intent?.action);
  expect(turn.filter((c) => c.of === "enemyAct").map((c) => kind(c.beats, "pose")?.pose)).toEqual(moves);
  expect(moves).toHaveLength(2);
  expect(kind(turn.find((c) => c.of === "triggered")!.beats, "pose")!.pose).toBe("again:moth_wall:2:all");
});

// Regression (filmed 2026-12-23): a foe with no health left stood for half a second between the blow and its fall.
it("sends a foe down with the blow that fells it, and is heard then and once", () => {
  const kill = (hp: number) => {
    const state = fight("1_shore", ["beam", "fold", "fold", "fold", "fold"], (enc) => { enc.enemies.length = 1; enc.enemies[0]!.hp = hp; });
    const cues = toldOf(state, "play:1:e1"), blow = cues.find((c) => c.of === "hit")!;
    const heard = cues.flatMap((c) => c.beats.flatMap((b) => (b.beat === "sound" && b.sound === "foe.falls" ? [c.at - blow.at + (b.after ?? 0)] : [])));
    return { fells: blow.beats.find((b) => b.beat === "own" && b.move === say.fells), heard };
  };
  expect(kill(1)).toMatchObject({ fells: { move: "fells", who: "e1" }, heard: [FELT_MS] });
  expect(kill(500)).toEqual({ fells: undefined, heard: [] });
});

it("ends a fight in the light, before the page turns: the wick kept or spent, and the beacon at a keeper's fall", () => {
  const end = (room: string, energy: number, level?: MotionLevel) => {
    const state = fight(room, ["beam", "fold", "fold", "fold", "fold"], (enc) => { enc.player.energy = energy; enc.enemies.length = 1; enc.enemies[0]!.hp = 1; });
    const cues = toldOf(state, "play:1:e1", level), told = cues.find((c) => c.of === "encounterEnd")!, turns = cues.find((c) => kind(c.beats, "cut") !== undefined)!;
    return { pose: kind(told.beats, "pose")!.pose, stands: turns.at - told.at };
  };
  expect(end("1_shore", 2).pose).toBe("lantern:kept");
  expect(end("1_shore", 2).stands).toBeGreaterThanOrEqual(AFTER_MS);
  expect(end("1_shore", 3)).toMatchObject({ pose: "lantern:out" });
  // The beacon takes the light this win lit.
  expect(end("1_quay", 2)).toMatchObject({ pose: "sky:beacon:given" });
  expect(end("1_quay", 2).stands).toBeGreaterThanOrEqual(BEACON.all);
  // Motion off waits for no movement, but the lit beacon stands to be seen.
  expect(end("1_quay", 2, "off").stands).toBeGreaterThanOrEqual(700);
});

it("a beacon's lamp takes when the last of the lantern's lights has come up to it", () => {
  for (const lights of [1, 3, 14]) for (let i = 0; i < lights; i++) {
    expect(givenAt(0, i, lights)).toBe(0);
    expect(givenAt(BEACON.beam, i, lights)).toBe(1);
  }
  expect(givenAt(BEACON.beam - 100, 13, 14)).toBeLessThan(1);
});

it("draws less of the sea only on a machine that misses frames by drawing it", () => {
  /** The share left after a while on a machine whose frame lasts `drawn` ms with a drawing in it and `bare` without. */
  const after = (drawn: number, bare: number) => {
    const pace = makePace();
    for (let i = 0, drew = false; i < 4000; i++) {
      drew = !(drew && (pace.unsure() || drawn < 32));
      pace.seen(drew ? drawn : bare, drew);
    }
    return pace.share();
  };
  expect(after(16.7, 16.7)).toBe(1);
  // A screen that shows 30 frames a second whatever is drawn is not slow.
  expect(after(33.3, 33.3)).toBe(1);
  expect(after(40, 16.7)).toBeLessThan(0.7);
  expect(after(60, 16.7)).toBeGreaterThan(0.45);
  // A page left in the background is not a slow one.
  expect(after(400, 16.7)).toBe(1);
});

// Filmed 2026-12-23: Red Tide's moon was white again in the frame the next card was let go in.
it("lets what a card did to the sky go out of it over some frames, and holds back nothing that comes", () => {
  const seen: number[] = [1];
  for (let t = 16; t <= 960; t += 16) seen.push(lingers(seen.at(-1)!, 0, 16));
  for (let i = 1; i < seen.length; i++) expect(seen[i - 1]! - seen[i]!).toBeLessThan(0.13);
  expect(seen.at(-1)).toBe(0);
  expect(lingers(0.2, 0.9, 16)).toBe(0.9);
});
