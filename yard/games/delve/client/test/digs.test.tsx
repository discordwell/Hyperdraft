// The room after a fight with Wren at the open face (skin/digs.ts): where it has room for her, and that a dig on is told in
// its order, the blow, what it broke, and what heard it.

import { beforeAll, describe, expect, it, vi } from "vitest";
import type { Stamp } from "../skin/batch.ts";
import { DIG, DigScene, ROWS, digRoom } from "../skin/digs.ts";
import { openFace } from "../skin/pieces.ts";
import { INK, METAL } from "../skin.tsx";

// No canvas in Node: a picture is known by its own element, and holds nothing.
beforeAll(() => {
  const ctx = { createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(4 * w * h) }), putImageData: () => {} };
  vi.stubGlobal("document", { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) });
});

/** What the reward's own things take across the middle of a desk's page (views.tsx `forgeWidth`). */
const TAKEN = 794, BAR = 36, SLOW = 320;

describe("the room after a fight", () => {
  it.each([[1665, 900], [1440, 900], [1600, 900], [1800, 900]])("has her, the face and the hole at the sides of a page %i by %i, under none of its own things", (w, h) => {
    const r = digRoom(w, h - BAR, TAKEN)!, side = ((w - TAKEN) / 2) * (ROWS / (h - BAR));
    expect(r.home).toBeGreaterThan(8);
    expect(r.face + 18).toBeLessThanOrEqual(side);
    expect(r.hole - 20).toBeGreaterThanOrEqual(r.w - side - 1);
    expect(r.hole + 20).toBeLessThan(r.w);
  });

  it("is none on a page too narrow for her", () => {
    expect(digRoom(1024, 768 - BAR, TAKEN)).toBeNull();
  });

  it("breaks the face as the blow lands, and what hears it comes after and is gone at the end", () => {
    const room = digRoom(1665, 900 - BAR, TAKEN)!, scene = new DigScene(room), ink = METAL.bluesilver;
    const see = { made: 1, of: 3, ink, who: "enemy/delve_wolf" };
    scene.dig(0, SLOW, 1, 1, ink);
    const at = (slow: number) => {
      const drawn: { readonly img: unknown; readonly x: number; readonly turned: boolean }[] = [];
      const to = (turned: boolean): Stamp => (img, x) => void drawn.push({ img, x, turned });
      scene.draw(to(false), () => to(true), slow * SLOW, see, false);
      const face = [0, 1, 2, 3].find((n) => drawn.some((d) => d.img === openFace(ink, n, 3).img));
      return { face, far: drawn.filter((d) => d.x > room.w / 2 && d.x < room.w).length, turned: drawn.some((d) => d.turned) };
    };
    expect([at(0.1).face, at(DIG.blow - 0.05).face, at(DIG.blow + 0.05).face]).toEqual([0, 0, 1]);
    // The hole alone; then he stands in the light; then he is turned and on his way; then the hole alone.
    const alone = at(DIG.blow).far;
    expect(at(DIG.out).far).toBeGreaterThan(alone);
    expect([at(DIG.out).turned, at(DIG.turns + 0.5).turned]).toEqual([false, true]);
    expect(at(DIG.gone).far).toBe(alone);
    expect(scene.moving((DIG.gone + 1) * SLOW)).toBe(false);
  });

  it("stands as the page has it where nothing moves", () => {
    const scene = new DigScene(digRoom(1665, 864, TAKEN)!), drawn: unknown[] = [];
    scene.draw((img) => void drawn.push(img), () => () => { throw new Error("nobody runs"); }, 0, { made: 2, of: 3, ink: INK.bluesilver, who: "enemy/delve_wolf" }, true);
    expect(drawn).toContain(openFace(INK.bluesilver, 2, 3).img);
  });
});
