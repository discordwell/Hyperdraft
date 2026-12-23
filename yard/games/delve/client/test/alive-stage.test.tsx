// What lives in a fight while nobody acts (skin/alive.ts, skin/stage.ts; 2026-12-23, as asked: "Wolves turn an ear, sleepers
// twitch"): the room behind the figures as on any page, but nothing about a foe and its intent; a wolf's ear; and who
// sleeps in the rock. None of it counts as the stage moving, and all of it stands with motion off.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CaseId } from "../../../../packages/core/src/index.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game as pack } from "../../content/index.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import { foeFight, type FoePut } from "../../test/helpers/foe-fight.ts";
import { stage as table } from "../art.tsx";
import { cues } from "../beats.tsx";
import { engine } from "../engine.tsx";
import type { DelveState, Model, Shape } from "../shape.tsx";
import { EAR, SLEEPER, seedOf, sleeps, twitch } from "../skin/alive.ts";
import { STEP } from "../skin/lives.ts";
import { FightStage, type Showing } from "../skin/stage.ts";
import { layoutOfModel, sceneOf } from "../table.tsx";

type Drawn = { readonly image: unknown; readonly x: number; readonly y: number; readonly w: number; readonly h: number };
const LIVELY: Showing = { level: "lively", frozen: false };

beforeEach(() => {
  const canvas = () => ({ width: 0, height: 0, getContext: () => ({ createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(4 * w * h) }), putImageData: () => {}, fillRect: () => {}, drawImage: () => {} }) });
  vi.stubGlobal("document", { createElement: canvas, hidden: false });
});
afterEach(() => vi.unstubAllGlobals());

const resting = (foes: readonly FoePut[]) => standing({ inner: foeFight(foes, [null, null, null, null], { meadow: true }).s, row: [] });
/** A fight that nobody touches: its stage once everybody has come in, drawn at any later time. */
function standing(s: DelveState) {
  const obs = engine.observe(s);
  let now = 1000;
  const clock = { now: () => now, loop: () => {}, frozen: () => false } as never;
  const replay = createReplayer<Shape>({ clock, engine, cues, obs: () => obs, motion: () => "lively" } as never);
  replay.reset(engine.present(s));
  const fits = boxFor({ w: 1728, h: 934 }, "desk", true);
  if (!("box" in fits)) throw new Error("no box");
  const model = { obs, shown: obs, view: replay.view(), shell: { screen: "game" } } as unknown as Model, scene = sceneOf(model, fits.box)!;
  const stage = new FightStage(clock, replay as never, table, scene);
  const draw = (t: number, show: Showing = LIVELY) => {
    now = t;
    stage.place(scene, show.level, false, false);
    const drawn: Drawn[] = [];
    const { facts } = stage.draw((image, x, y, w, h) => void drawn.push({ image, x, y, w, h }), show);
    // The kept picture is first, what lives in it after that, and then the figures, whose shadows and bodies are the last.
    return { room: drawn.slice(0, 1), lives: drawn.slice(1, drawn.length - 2 * facts.figures.length), bodies: drawn.slice(-2 * facts.figures.length), facts, moving: stage.moving() };
  };
  for (let t = 1000; t < 6000; t += 200) draw(t);
  return { draw, layout: layoutOfModel(model, fits.box) };
}
/** Twenty seconds of it, a drawing at every step. */
const TIMES = Array.from({ length: 240 }, (_, i) => 6000 + Math.round(i * STEP));

describe("a fight nobody touches", () => {
  it("has the room live over one kept picture, and never counts as moving", () => {
    const f = resting([{ key: "wolf" }]), all = TIMES.map((t) => f.draw(t));
    expect(new Set(all.map((d) => d.room[0]!.image)).size).toBe(1);
    expect(new Set(all.map((d) => JSON.stringify(d.lives.map(({ x, y, w, h }) => [x, y, w, h])))).size).toBeGreaterThan(20);
    expect(all.some((d) => d.moving)).toBe(false);
  });

  it("has nothing of the room change by an intent or a foe's plate, in any fight, nor by one on his way", () => {
    let waits = 0;
    for (const caseId of Object.keys(pack.content.cases) as CaseId[]) {
      const deck = Array.from({ length: 8 }, () => ({ card: kindId("brace"), upgraded: false, tier: 0 }));
      const f = standing({ inner: encounterState(pack, { caseId, difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 70 }, 1), row: [] }), { stage, figures, told } = f.layout;
      const kept = [...figures.slice(1), ...told].flatMap((o) => [{ x: o.intent.x - 40, y: o.intent.y - 32, w: 80, h: 32 }, o.plate]).map((r) => ({ ...r, x: r.x - stage.x, y: r.y - stage.y }));
      waits += told.length;
      const looks = new Map<string, Set<unknown>>();
      for (let i = 0; i < 40; i++) for (const o of f.draw(6000 + i * 6 * STEP).lives) if (kept.some((b) => o.x < b.x + b.w && o.x + o.w > b.x && o.y < b.y + b.h && o.y + o.h > b.y)) {
        const at = `${o.x}:${o.y}:${o.w}:${o.h}`;
        looks.set(at, (looks.get(at) ?? new Set()).add(o.image));
      }
      for (const [at, images] of looks) expect(images.size, `${caseId} ${at}`).toBe(1);
    }
    expect(waits, "some of them have one on his way").toBeGreaterThan(0);
  });

  it("has each wolf turn an ear now and then, a small change of its picture, and not both together", () => {
    const f = resting([{ key: "wolf" }, { key: "wolf" }]), all = TIMES.map((t) => f.draw(t));
    const foes = all[0]!.facts.figures.flatMap((o, i) => (o.id === "hero" ? [] : [i]));
    const turned = foes.map((i) => {
      const looks = all.map((d) => d.bodies[2 * i + 1]!), first = looks[0]!, images = new Set(looks.map((o) => o.image));
      expect(images.size, "as it stands, and with an ear turned").toBe(2);
      for (const o of looks) {
        expect(Math.abs(o.w - first.w)).toBeLessThanOrEqual(first.w / 10);
        expect(Math.abs(o.x - first.x)).toBeLessThanOrEqual(first.w / 20);
      }
      const plain = [...images].sort((a, b) => looks.filter((o) => o.image === b).length - looks.filter((o) => o.image === a).length)[0];
      return looks.map((o) => o.image !== plain);
    });
    for (const t of turned) {
      expect(t.filter(Boolean).length).toBeGreaterThan(0);
      expect(t.filter(Boolean).length).toBeLessThan(TIMES.length / 6);
    }
    expect(turned[0]!.filter((on, k) => on && turned[1]![k]).length).toBeLessThan(turned[0]!.filter(Boolean).length);
  });

  it.each([["motion off", { level: "off", frozen: false }], ["a page held still", { level: "lively", frozen: true }]] as const)("stands still with %s", (_, show) => {
    const f = resting([{ key: "wolf" }]), all = TIMES.map((t) => f.draw(t, show));
    for (const d of all) expect([...d.lives, ...d.bodies]).toEqual([...all[0]!.lives, ...all[0]!.bodies]);
  });
});

describe("who sleeps in the rock", () => {
  it("twitches by one cell about every twelve seconds, and lies as he was once he is let be", () => {
    const frames: ((t: number) => void)[] = [], el = { style: { transform: "" } };
    vi.stubGlobal("requestAnimationFrame", (next: (t: number) => void) => frames.push(next));
    const stop = sleeps(el as unknown as HTMLElement, "delve_wolf", 4), seen: string[] = [];
    for (let i = 1; i <= 10 * SLEEPER.every; i++) {
      for (const next of frames.splice(0)) next(i * (STEP + 0.01));
      seen.push(el.style.transform);
    }
    expect(new Set(seen)).toEqual(new Set(["", "translateX(4px)"]));
    const starts = seen.flatMap((s, i) => (s !== "" && seen.slice(Math.max(0, i - SLEEPER.goes.length), i).every((x) => x === "") ? [i] : []));
    expect(starts.length).toBeGreaterThanOrEqual(9);
    expect(starts.length).toBeLessThanOrEqual(11);
    stop();
    expect(el.style.transform).toBe("");
  });

  it("no two bodies of a fight move in step", () => {
    const at = ["foe:1", "foe:2", "foe:3"].map((who) => Array.from({ length: 40 * EAR.every }, (_, k) => k).filter((k) => twitch(seedOf(who), k, EAR) > 0));
    for (const [a, b] of [[0, 1], [1, 2], [0, 2]] as const) expect(at[a]!.filter((k) => at[b]!.includes(k)).length).toBeLessThan(at[a]!.length / 3);
  });
});
