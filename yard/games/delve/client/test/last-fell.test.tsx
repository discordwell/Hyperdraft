// The end of a won fight on its own stage (last-fell.tsx, won.tsx `usePay`): whoever falls last is thrown to where the page
// after the fight has him and lies there till it comes, what the fight pays comes in before it does, and the dark is still.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Beat, StageScene } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { IDS } from "../../content/act1/index.ts";
import { fightsIn } from "../../content/act2/fights.ts";
import { foeFight, type FoePut, type Row } from "../../test/helpers/foe-fight.ts";
import { stage as table } from "../art.tsx";
import { cues } from "../beats.tsx";
import { engine } from "../engine.tsx";
import { BOSS_FALLS, FELLED, FIGHT_WON, HURLS } from "../foe-looks.ts";
import { liesAfter, stageOf, underRows } from "../last-fell.tsx";
import type { DelveState, Gained, Model, Shape } from "../shape.tsx";
import { KEY } from "../shape.tsx";
import { FALL } from "../skin/mason.ts";
import { drawLies } from "../skin/rock.ts";
import { FightStage } from "../skin/stage.ts";
import { liesOf } from "../plan.ts";
import { unitOf } from "../skin/rooms.ts";
import { fellOf, gainedOf } from "../slice.tsx";
import { layoutOfModel } from "../table.tsx";
import { PAYS, payOf, paysAfter, piecesOf } from "../won.tsx";

type Bitmap = { readonly width: number; readonly height: number; readonly data: Uint8ClampedArray };
type Drawn = { readonly image: Bitmap; readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly alpha: number };

beforeEach(() => {
  const canvas = () => {
    const c = { width: 0, height: 0, data: new Uint8ClampedArray() as Uint8ClampedArray, getContext: () => ({ createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(4 * w * h) }), putImageData: (image: { data: Uint8ClampedArray }) => { c.data = image.data; }, fillRect: () => {}, drawImage: () => {} }) };
    return c;
  };
  vi.stubGlobal("document", { createElement: canvas, hidden: false });
});
afterEach(() => vi.unstubAllGlobals());

/** The fight a boss of the second act has to himself. */
const roomOf = (key: string): string => fightsIn("boss").find((x) => (x.foes as readonly string[]).includes(key))!.id;
type Page = readonly [w: number, h: number, form: "desk" | "phone"];
const DESK: Page = [1728, 934, "desk"], PHONE: Page = [844, 390, "phone"];
/** The Work that wins a fight, played on a page of `w` by `h`: what each frame of it draws, one every `step` ms, and its cues. */
function wins(foes: readonly FoePut[], row: Row, [w, h, form] = DESK, { hard = false, room, step: apart = 10 }: { readonly hard?: boolean; readonly room?: string; readonly step?: number } = {}) {
  const f = foeFight(foes, row, { lit: true, len: 5, hard, ...(room === undefined ? {} : { room }) }), from: DelveState = { inner: f.s, row: f.uids.flatMap((uid, at) => (uid === null ? [] : [{ uid: uid as unknown as number, at }])) };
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
    now += apart;
    loop?.();
    stage.place(stageOf(model(), box)!, "light", replay.progress() !== null, false);
    stage.draw((image, x, y, wide, high, alpha = 1) => void drawn.push({ image: image as unknown as Bitmap, x, y, w: wide, h: high, alpha }), { level: "light", frozen: false });
    return drawn;
  };
  for (let t = 0; t < 3000; t += apart) frame();
  page = { obs: after, shown: before, ...local };
  replay.play({ shown, panels: [], expected: engine.present(r.state), before } as never);
  const frames: { readonly t: number; readonly drawn: readonly Drawn[] }[] = [], scene = stageOf(model(), box)!, lies = liesOf(scene), there = liesAfter(model(), box);
  while (replay.progress() !== null && frames.length < 3000) frames.push({ drawn: frame(), t: now });
  const unit = unitOf(scene.rect), his: Drawn[] = [];
  if (lies !== null) drawLies((image, x, y, wide, high, alpha = 1) => void his.push({ image: image as unknown as Bitmap, x: x * unit, y: y * unit, w: wide * unit, h: high * unit, alpha }), { ...lies, x: lies.x / unit, y: lies.y / unit, tall: lies.tall / unit }, { x: 0, y: 0 });
  return { frames, seen, before, after, ...local, lies, there, his, unit, over: now, foot: there === null ? 0 : scene.rect.h + underRows(layoutOfModel(model(), box).stage, there) * unit };
}
/** What is seen of what is drawn, a colour to each cell of the stage. */
function cellsOf(drawn: readonly Drawn[], unit: number): ReadonlyMap<string, string> {
  const out = new Map<string, string>();
  for (const { image: { width, height, data }, x, y, w, h } of drawn.filter((d) => d.alpha === 1))
    for (let j = 0; j < Math.round(h / unit); j++)
      for (let i = 0; i < Math.round(w / unit); i++) {
        const at = 4 * (Math.floor((j * height * unit) / h) * width + Math.floor((i * width * unit) / w));
        if (data[at + 3]! > 0) out.set(`${Math.round(x / unit) + i}:${Math.round(y / unit) + j}`, `${data[at]},${data[at + 1]},${data[at + 2]}`);
      }
  return out;
}
const near = (a: Drawn, b: Drawn): boolean => a.w === b.w && a.h === b.h && a.alpha === b.alpha && Math.abs(a.x - b.x) < 0.01 && Math.abs(a.y - b.y) < 0.01;
const cueOf = (seen: ReturnType<typeof wins>["seen"], move: string): number => seen.findLast((c) => c.beats.some((b) => b.beat === "own" && b.move === move && (move !== HURLS || b.ms === 0)))!.t;

describe("whoever falls last", () => {
  // Regression (the game played by mouse, 2026-12-24): he faded where he fell, the field stood empty for 0.6 s, and on the page
  // after it he lay there again, lower down.
  it.each([
    ["a wolf", [{ key: "wolf", hp: 2 }], ["pick"], FELLED, DESK],
    ["the front one of two", [{ key: "watch", hp: 2 }, { key: "wolf", hp: 2 }], ["chisel", "pick"], FELLED, DESK],
    ["a Watch, whose spear goes as he does", [{ key: "watch", hp: 2 }], ["pick", null, null, null, "brace"], HURLS, DESK],
    ["a wolf in a small window", [{ key: "wolf", hp: 2 }], ["pick"], FELLED, [1100, 700, "desk"]],
    ["a wolf on a phone", [{ key: "wolf", hp: 2 }], ["pick"], FELLED, PHONE],
  ] as const)("lies where the page after the fight has him from his fall till it comes: %s", (_, foes, row, move, page) => {
    const { frames, seen, lies, there, his, over, foot } = wins(foes, row, page, { hard: move === HURLS }), fell = cueOf(seen, move), still = frames.filter((f) => f.t > fell + (move === HURLS ? 1100 : 700));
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

  // Regression (films of both games, 2026-12-24): the Mason fell at the left of the page and lay at the right of the next one, the Adder coiled
  // up as it turned, and each of them lay lower there, or smaller. As asked: "He lies where he fell", "The shape it fells into stays".
  it.each([["tor", IDS.tor], ["adder", IDS.adder], ["badger", IDS.badger], ["maren", roomOf("maren")], ["toad", roomOf("toad")], ["geode", roomOf("geode")]] as const)("lies on the page after the fight where his fall left him, as large and in the same shape, a boss too: %s", (key, room) => {
    for (const page of [DESK, PHONE]) {
      const { frames, lies, there, his, unit, foot } = wins([{ key, hp: 2 }], ["pick"], page, { room, step: 40 }), left = cellsOf(frames.at(-2)!.drawn, unit), after = [...cellsOf([his.at(-1)!], unit)];
      // Every cell of him on that page is there as the fight ends, or beside one of its colour: what flew by itself comes down to the nearest cell.
      const same = after.filter(([at, ink]) => { const [x, y] = at.split(":").map(Number); return [-1, 0, 1].some((i) => [-1, 0, 1].some((j) => left.get(`${x! + i}:${y! + j}`) === ink)); });
      expect(after.length).toBeGreaterThan(200);
      expect(same.length / after.length, page[2]).toBeGreaterThan(0.8);
      // On a phone he lies over the cards of the row till the page turns, as anyone does.
      expect({ ...lies, y: page === PHONE ? there!.y : lies!.y }).toEqual(there);
      expect(Math.max(...his.map((d) => d.y + d.h))).toBeLessThanOrEqual(foot);
    }
  });

  // Regression (each boss's end filmed, 2026-12-24): the card used up in the last blow stood in its block for two seconds and a half, till he lay. As asked: "The spent card goes with its blow".
  it("lets the card used up in the blow go as that is done, beside a boss's fall, which keeps its time", () => {
    const { seen, over } = wins([{ key: "maren", hp: 2 }], ["cavein"], DESK, { room: roomOf("maren") }), fell = cueOf(seen, BOSS_FALLS), card = seen.find((c) => c.t >= fell && c.beats.some((b) => b.beat === "card"))!;
    expect(card.t - fell).toBeLessThan(700);
    expect(over - fell).toBeGreaterThan(2300);
    // What he pays comes out of him where he lies, so not before he is there, and is in before the page turns.
    const pays = paysAfter(seen.find((c) => c.t === fell)!.beats)!;
    expect(pays).toBeGreaterThan(FALL.floor);
    expect(fell + pays + PAYS.by).toBeLessThan(over);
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
