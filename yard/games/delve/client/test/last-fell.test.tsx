// The end of a won fight on its own stage (last-fell.tsx, won.tsx `usePay`): whoever falls last is thrown to where the page
// after the fight has him and lies there till it comes, what the fight pays comes in before it does, and the dark is still.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Beat, StageScene } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { foeFight, type FoePut, type Row } from "../../test/helpers/foe-fight.ts";
import { look, stage as table } from "../art.tsx";
import { cues } from "../beats.tsx";
import { engine } from "../engine.tsx";
import { FELLED, FIGHT_WON, HURLS } from "../foe-looks.ts";
import { liesAfter, stageOf, underRows } from "../last-fell.tsx";
import type { DelveState, Fell, Gained, Model, Shape } from "../shape.tsx";
import { KEY } from "../shape.tsx";
import { drawLies } from "../skin/rock.ts";
import { FightStage } from "../skin/stage.ts";
import { liesOf } from "../plan.ts";
import { unitOf } from "../skin/rooms.ts";
import { fellOf, gainedOf } from "../slice.tsx";
import { layoutOfModel } from "../table.tsx";
import { PAYS, payOf, piecesOf } from "../won.tsx";

type Drawn = { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly alpha: number };
const STEP = 10;

beforeEach(() => {
  const canvas = () => ({ width: 0, height: 0, getContext: () => ({ createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(4 * w * h) }), putImageData: () => {}, fillRect: () => {}, drawImage: () => {} }) });
  vi.stubGlobal("document", { createElement: canvas, hidden: false });
});
afterEach(() => vi.unstubAllGlobals());

/** The Work that wins a fight, played on a page of `w` by `h`: what each frame of it draws, and its cues. */
function wins(foes: readonly FoePut[], row: Row, [w, h, form]: readonly [number, number, "desk" | "phone"] = [1728, 934, "desk"], hard = false) {
  const f = foeFight(foes, row, { lit: true, len: 5, hard }), from: DelveState = { inner: f.s, row: f.uids.flatMap((uid, at) => (uid === null ? [] : [{ uid: uid as unknown as number, at }])) };
  const r = engine.step(from, KEY.work);
  if (!r.ok) throw new Error(r.reason);
  const before = engine.observe(from), after = engine.observe(r.state), shown = engine.shown(r.log, before, after);
  const step = { before, after, shown } as unknown as Parameters<typeof fellOf>[0], local = { fell: fellOf(step, {}), gained: gainedOf(step, {}) };
  let now = 1000, page: Partial<Model> = { obs: before, shown: before }, loop: (() => unknown) | null = null;
  const clock = { now: () => now, loop: (x: () => unknown) => void (loop = x), frozen: () => false } as never;
  const replay = createReplayer<Shape>({ clock, engine, cues, obs: () => page.obs, motion: () => "light" } as never);
  replay.reset(engine.present(from));
  const fits = boxFor({ w, h }, form, true);
  if (!("box" in fits)) throw new Error("no box");
  const { box } = fits, model = (): Model => ({ ...page, view: replay.view(), shell: { screen: "game" } }) as unknown as Model;
  const stage = new FightStage(clock, replay as never, table, stageOf(model(), box) as StageScene), seen: { readonly t: number; readonly beats: readonly Beat[] }[] = [];
  replay.subscribe((d) => {
    seen.push({ t: now, beats: d.beats });
    stage.cue(d as never);
  });
  const frame = (): readonly Drawn[] => {
    const drawn: Drawn[] = [];
    now += STEP;
    loop?.();
    stage.place(stageOf(model(), box)!, "light", replay.progress() !== null, false);
    stage.draw((_, x, y, wide, high, alpha = 1) => void drawn.push({ x, y, w: wide, h: high, alpha }), { level: "light", frozen: false });
    return drawn;
  };
  for (let i = 0; i < 300; i++) frame();
  page = { obs: after, shown: before, ...local };
  replay.play({ shown, panels: [], expected: engine.present(r.state), before } as never);
  const frames: { readonly t: number; readonly drawn: readonly Drawn[] }[] = [], scene = stageOf(model(), box)!, lies = liesOf(scene), there = liesAfter(model(), box);
  while (replay.progress() !== null && frames.length < 3000) frames.push({ drawn: frame(), t: now });
  const unit = unitOf(scene.rect), his: Drawn[] = [];
  if (lies !== null) drawLies((_, x, y, wide, high, alpha = 1) => void his.push({ x: x * unit, y: y * unit, w: wide * unit, h: high * unit, alpha }), { art: look.figureArt((local.fell as Fell).enemy), x: lies.x / unit, y: lies.y / unit, tall: lies.tall / unit }, { x: 0, y: 0 });
  return { frames, seen, before, after, ...local, lies, there, his, over: now, foot: there === null ? 0 : scene.rect.h + underRows(layoutOfModel(model(), box).stage, there) * unit };
}
const near = (a: Drawn, b: Drawn): boolean => a.w === b.w && a.h === b.h && a.alpha === b.alpha && Math.abs(a.x - b.x) < 0.01 && Math.abs(a.y - b.y) < 0.01;
const cueOf = (seen: ReturnType<typeof wins>["seen"], move: string): number => seen.findLast((c) => c.beats.some((b) => b.beat === "own" && b.move === move && (move !== HURLS || b.ms === 0)))!.t;

describe("whoever falls last", () => {
  // Regression (the game played by mouse, 2026-12-24): he faded where he fell, the field stood empty for 0.6 s, and on the page
  // after it he lay there again, lower down.
  it.each([
    ["a wolf", [{ key: "wolf", hp: 2 }], ["pick"], FELLED, [1728, 934, "desk"]],
    ["the front one of two", [{ key: "watch", hp: 2 }, { key: "wolf", hp: 2 }], ["chisel", "pick"], FELLED, [1728, 934, "desk"]],
    ["a Watch, whose spear goes as he does", [{ key: "watch", hp: 2 }], ["pick", null, null, null, "brace"], HURLS, [1728, 934, "desk"]],
    ["a wolf in a small window", [{ key: "wolf", hp: 2 }], ["pick"], FELLED, [1100, 700, "desk"]],
    ["a wolf on a phone", [{ key: "wolf", hp: 2 }], ["pick"], FELLED, [844, 390, "phone"]],
  ] as const)("lies where the page after the fight has him from his fall till it comes: %s", (_, foes, row, move, page) => {
    const { frames, seen, lies, there, his, over, foot } = wins(foes, row, page, move === HURLS), fell = cueOf(seen, move), still = frames.filter((f) => f.t > fell + (move === HURLS ? 1100 : 700));
    expect(lies).not.toBeNull();
    // On a phone the cards of the row are where that page has his foot, and he lies over them.
    expect({ ...lies, y: page[2] === "phone" ? there!.y : lies!.y }).toEqual(there);
    expect(lies!.y).toBeLessThanOrEqual(there!.y);
    expect(over - fell).toBeGreaterThan(1300);
    // All of him is on the page's pictures.
    expect(Math.max(...his.map((d) => d.y + d.h))).toBeLessThanOrEqual(foot);
    expect(still.length).toBeGreaterThan(50);
    for (const f of still) for (const part of his) expect(f.drawn.some((d) => near(d, part)), `${f.t - fell} ms on`).toBe(true);
  });

  it("is the one the page after the fight has lying there, wherever in the line he stood", () => {
    expect(wins([{ key: "watch", hp: 2 }, { key: "wolf", hp: 2 }], ["chisel", "pick"]).fell).toMatchObject({ enemy: "delve_watch", i: 0, of: 2 });
    expect(wins([{ key: "watch", hp: 2 }, { key: "wolf", hp: 2 }], ["pick", "pick"]).fell).toMatchObject({ enemy: "delve_wolf", i: 1, of: 2 });
  });

  // Regression (See You Downstairs seen on the page, 2026-12-24): he dropped down the hole, and lay dead on the page after it.
  it("is nobody where the last of them dropped down a hole, and he who fell before him in the same Work where one did", () => {
    const { fell, lies, there } = wins([{ key: "wolf", hp: 16 }], ["downstairs", null]);
    expect([fell, lies, there]).toEqual(["nobody", null, null]);
    expect(wins([{ key: "watch", hp: 2 }, { key: "wolf", hp: 16 }], ["pick", "downstairs", null]).fell).toMatchObject({ enemy: "delve_watch" });
  });
});

describe("what a won fight pays", () => {
  it("is in before the page turns, whole, and the page after it brings none of it again", () => {
    const { seen, gained, after, over } = wins([{ key: "wolf", hp: 2 }], ["pick"]), won = seen.find((c) => c.beats.some((b) => b.beat === "own" && b.move === FIGHT_WON))!;
    const lands = won.beats.flatMap((b) => (b.beat === "sound" && b.sound.endsWith(".lands") ? [b.after ?? 0] : []));
    expect(gained!.gold).toBeGreaterThan(0);
    expect(lands.length).toBeGreaterThan(0);
    expect(won.t + Math.max(...lands)).toBeLessThan(over);
    const pieces = payOf(gained, after.paid ?? null, 0);
    expect(pieces.reduce((n, p) => (p.to === "gold" ? n + p.n : n), 0)).toBe(gained!.gold);
    expect(pieces).toHaveLength(lands.length);
  });

  it("is all in within its time however many kinds it is of, and each kind is whole", () => {
    const gained: Gained = { gold: 40, ore: [{ metal: 1, n: 9 }, { metal: 2, n: 7 }, { metal: 3, n: 4 }] }, all = payOf(gained, { metal: 1, n: 3, says: "" }, 200);
    const sum = (to: string) => all.reduce((n, p) => (p.to === to ? n + p.n : n), 0);
    expect([sum("gold"), sum("ore:1"), sum("ore:2"), sum("ore:3")]).toEqual([40, 9, 7, 4]);
    expect(Math.min(...all.map((p) => p.at))).toBe(200);
    expect(Math.max(...all.map((p) => p.at + p.ms))).toBeLessThanOrEqual(200 + PAYS.by);
    // What the map pays comes out of him, what she dug from where it was dashed.
    expect(all.filter((p) => p.to === "ore:1").reduce((n, p) => (p.his ? n + p.n : n), 0)).toBe(3);
    expect(piecesOf({ gained, healed: 0, obs: null })).toEqual([]);
  });
});

describe("the dark, once the last of them is dead", () => {
  // Regression (the game played by mouse, 2026-12-24): a mark of the noise was heard 350 ms after it.
  it("says nothing more", () => {
    const heard = (row: Row, hp: number) => {
      const { seen } = wins([{ key: "wolf", hp }], row);
      return seen.flatMap((c) => c.beats.flatMap((b) => (b.beat === "sound" && b.sound.startsWith("noise.") ? [b.sound] : [])));
    };
    expect(heard(["pick"], 2).filter((s) => s !== "noise.heard")).toEqual([]);
  });
});
