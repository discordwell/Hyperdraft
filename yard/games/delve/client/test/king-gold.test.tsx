// The King in gold as the stage draws him (skin/king-gold.ts, skin/gilded.ts; 2026-12-24, as asked: "pieces come off, and
// more of him shows with each", "the number stands on the breastplate, on the dark field", and "When a piece comes off, it
// falls and stays lying for the rest of that turn"). What is read here is the picture itself.

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { GOLD_CHIPS, GOLD_GILDS, GOLD_MS, GOLD_PATCHED } from "../gold-moves.ts";
import { INK } from "../skin.tsx";
import type { Stamp } from "../skin/batch.ts";
import type { Hall } from "../skin/boss.ts";
import { figure, modelOf, tallOf } from "../skin/cast.ts";
import { BLOW, STILL, type Blow, type BlowName } from "../skin/foes.ts";
import { FIELD, GILT, fieldAt, giltAt, gilded } from "../skin/gilded.ts";
import { KingGold } from "../skin/king-gold.ts";
import { poseAt } from "../skin/motions.ts";
import { Model, type Standing } from "../skin/voxels.ts";

const ART = "enemy/delve_kinggold", WHO = "foe:1" as FigureId;
type Bitmap = { width: number; height: number; data: Uint8ClampedArray };
beforeAll(() => {
  const canvas = () => {
    const c = { width: 0, height: 0, data: new Uint8ClampedArray() as Uint8ClampedArray, getContext: () => ({ createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(4 * w * h) }), putImageData: (image: { data: Uint8ClampedArray }) => void (c.data = image.data), fillRect: () => {}, drawImage: () => {} }) };
    return c;
  };
  vi.stubGlobal("document", { createElement: canvas, hidden: false });
});
afterAll(() => vi.unstubAllGlobals());

/** A stage of a desk's width, a cell of his to a cell of it, and what is drawn before everybody there. */
const HOME = 220, FLOOR = 80, TALL = tallOf(ART);
function stage(on: number) {
  const king = new KingGold();
  const says = (has: number, t: number, playing: boolean, jump = false) => king.seen({ who: WHO, is: "kinggold", body: 1, rise: 0, guard: 0, share: 1, felled: false, gold: { on: has } }, t, playing, jump);
  says(on, 0, false, true);
  /** What lies or flies about him at `t`: each cell of it that is all there. */
  const about = (t: number) => {
    const cells = new Map<string, number>();
    const stamp: Stamp = (image, x, y, _w, _h, alpha = 1) => {
      const { width, height, data } = image as unknown as Bitmap;
      if (alpha === 1) for (let j = 0; j < height; j++) for (let i = 0; i < width; i++) { const o = 4 * (j * width + i); if (data[o + 3]! > 0) cells.set(`${x + i}:${y + j}`, (data[o]! << 16) | (data[o + 1]! << 8) | data[o + 2]!); }
    };
    const hall: Hall = { stamp, w: 346, h: 86, unit: 1, k: 1, floor: FLOOR, t, her: { x: 45, y: FLOOR, tall: 58 }, spots: [], tread: { y: 112, w: 22 } };
    king.before(hall, HOME, FLOOR, TALL);
    return cells;
  };
  const does = (move: string, t: number, dur: number, to: number) => king.does({ move, lands: [], t, dur, from: HOME, to: 45, spots: [], n: to });
  /** So many hits, each of which takes one of his pieces, from `t` on. */
  const chips = (from: number, many: number, t: number) => { for (let i = 0; i < many; i++) does(GOLD_CHIPS, t + 100 * i, 0, from - 1 - i); };
  return { king, says, about, does, chips, wears: (t: number) => king.art(ART, t) };
}

describe("The King in gold", () => {
  it("has less on with every few that come off, and more of him to be seen", () => {
    const looks = Array.from({ length: GILT.length + 1 }, (_, on) => figure(`${ART}+gold${on}`));
    const gold = looks.map((r) => r.pixels.filter((c) => c !== "").length);
    for (let on = 1; on < looks.length; on++) expect(gold[on]!, `${on} on him`).toBeGreaterThan(gold[on - 1]!);
    expect(figure(ART).pixels).toEqual(looks.at(-1)!.pixels);
  });

  it("has on what is left of his number, be that high or low: all of it at the whole, and at the last his number's place", () => {
    for (const whole of [8, 20, 60, 512]) {
      const on = Array.from({ length: whole + 1 }, (_, n) => giltAt(n, whole));
      expect([on[0], on[1]! <= 2, on[whole - 1], on[whole]]).toEqual([0, true, GILT.length - 1, GILT.length]);
      for (let n = 1; n <= whole; n++) expect(on[n]! - on[n - 1]!, `${n} of ${whole}`).toBeGreaterThanOrEqual(0);
    }
    expect(giltAt(1, 512)).toBe(1);
    expect(giltAt(64, 128)).toBe(giltAt(4, 8));
  });

  it("loses several of his pieces to one hit, and to one too small for any of them a little one all the same", () => {
    const s = stage(9);
    s.says(9, 100, true);
    s.does(GOLD_CHIPS, 100, 0, 9);
    const little = s.about(3000).size;
    expect(s.wears(3000)).toBe(stage(9).wears(0));
    expect(little).toBeGreaterThan(0);
    s.does(GOLD_CHIPS, 3000, 0, 4);
    expect(s.wears(6000)).toBe(stage(4).wears(0));
    expect(s.about(6000).size).toBeGreaterThan(4 * little);
  });

  it.each(["still", "fist", "dons", "crash", "stagger", "reel"] as const)("keeps his number's place on the dark field: %s", (how) => {
    const from = modelOf(ART, "idle").stand(false, 1);
    for (let on = 1; on <= GILT.length; on++) for (const u of how === "still" ? [0] : [.1, .2, .3, .4, .5, .6, .75]) {
      const pose: Blow = how === "still" ? STILL : poseAt(BLOW[how as BlowName], u, 0, STILL);
      // The field is what changes with its ink. Only his arms may hide it, and those hang here.
      const [plain, other] = [INK.peat, "#ff00ff"].map((field) => {
        const m = new Model(), add = m.add.bind(m);
        m.add = (ink, ...at) => add(ink === INK.peat ? field : ink, ...at);
        m.joint(0, pose.up, 0, () => gilded(m, { ...pose, arm: 0, bend: 0, hand: 0 }, on));
        return m.stand(false, 1);
      }) as [Standing, Standing];
      const { raster, x, y } = plain, field = raster.pixels.flatMap((c, i) => (c === other.raster.pixels[i] ? [] : [[i % raster.w, Math.floor(i / raster.w)] as const]));
      const middle = (k: 0 | 1) => { const all = field.map((f) => f[k]); return (Math.min(...all) + Math.max(...all) + 1) / 2; }, at = fieldAt(pose, on);
      expect(Math.abs(from.x - from.raster.w / 2 - x + middle(0) - (FIELD.x * TALL + at.x)), `${on} on him, ${u}: across`).toBeLessThan(2);
      expect(Math.abs(y - from.y - raster.h + middle(1) - (at.y - FIELD.y * TALL)), `${on} on him, ${u}: down`).toBeLessThan(2);
    }
  });

  it("leaves what came off him lying while he hangs new gold on, until it is all hung on him again, and looks then as a page that is opened there has him", () => {
    const s = stage(9);
    expect(s.about(50).size).toBe(0);
    s.says(9, 100, true);
    s.chips(9, 5, 100);
    const lies = s.about(3000);
    expect(lies.size).toBeGreaterThan(100);
    s.says(4, 3100, false);
    s.says(6, 4000, true);
    s.does(GOLD_GILDS, 4000, GOLD_MS.hangs, 6);
    expect([...s.about(9000)]).toEqual([...lies]);
    expect(s.wears(9000)).toBe(stage(6).wears(0));
    s.says(9, 10_000, true);
    s.does(GOLD_PATCHED, 10_000, GOLD_MS.hangs, 9);
    for (let t = 10_000; t < 11_500; t += 50) s.about(t);
    expect(s.about(12_000).size).toBe(0);
    expect(s.wears(12_000)).toBe(stage(9).wears(0));
  });

  it("has each piece fall from him to the floor, and stay on the stage", () => {
    const s = stage(9);
    s.says(9, 100, true);
    s.chips(9, 8, 100);
    const rows = (t: number) => [...s.about(t).keys()].map((k) => Number(k.split(":")[1]));
    expect(Math.min(...rows(300)), "off him").toBeLessThan(FLOOR - 20);
    expect(Math.min(...rows(6000)), "on the floor").toBeGreaterThan(FLOOR - 16);
    expect(Math.max(...rows(6000)), "and not under it").toBeLessThanOrEqual(86 + 3);
  });

  it("keeps on what it had on while a replay plays, whatever the page already knows", () => {
    const s = stage(9);
    s.says(3, 100, true);
    expect(s.wears(200)).toBe(stage(9).wears(200));
    s.says(3, 300, false);
    expect(s.wears(400)).toBe(stage(3).wears(400));
  });

  it("ends as an old man in his shirt, who sits down, without his crown", () => {
    const s = stage(6), drawn: string[] = [];
    s.king.goesDown({ who: WHO, art: ART, x: HOME, y: FLOOR, height: TALL, her: 45 }, 0);
    const hall: Hall = { stamp: () => {}, w: 346, h: 86, unit: 1, k: 1, floor: FLOOR, t: 10_000, her: { x: 45, y: FLOOR, tall: 58 }, spots: [], tread: { y: 112, w: 22 } };
    s.king.fallen(hall, (art, _h, _pose, body) => { drawn.push(art); expect(body.low).toBeGreaterThan(5); }, true);
    expect(drawn).toEqual([`${ART}+gold0bare`]);
    expect(s.king.moving(10_000)).toBe(false);
  });
});
