// Where the first fight's guide stands (wiki/Tutorial.tsx `guidePlace`): beside what it points at, never over it, and
// with its Skip over no control a finger or the pointer can press now.

import { describe, expect, it } from "vitest";
import { placeTip } from "../src/ui/Tip.tsx";
import { guidePlace } from "../src/wiki/Tutorial.tsx";

type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
const meets = (a: Box, b: Box): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe("the guide's place", () => {
  // A phone's box (844 by 390) with the bench's column of UNDO over FIRE at its right edge; the guide points at FIRE.
  const room = { w: 844, h: 390 };
  const fire = { x: 760, y: 300, w: 70, h: 44 };
  const undo = { x: 760, y: 250, w: 70, h: 44 };
  const hand = [0, 1, 2, 3, 4].map((i) => ({ x: 120 + i * 100, y: 270, w: 96, h: 134 }));
  const size = { w: 200, h: 60 };
  const skip = { x: 140, y: 8, w: 52, h: 44 };
  const at = (p: { readonly x: number; readonly y: number }): Box => ({ ...p, ...size });
  const skipAt = (p: { readonly x: number; readonly y: number }): Box => ({ x: p.x + skip.x, y: p.y + skip.y, w: skip.w, h: skip.h });

  // Regression (shell-wiki verify, round 3): the guide cleared only its target, so step 2 of bench-wiki's guide ("Then
  // press FIRE.") stood over UNDO with its SKIP over UNDO's centre; a tap meant for UNDO ended the guide.
  it("stands over no live control beside the target where it can, its Skip over none", () => {
    const old = placeTip(fire, size, room, [fire]);
    expect(meets(skipAt(old), undo), "the old place: Skip over UNDO").toBe(true);
    const p = guidePlace(fire, size, skip, room, [fire, undo, ...hand]);
    expect(meets(at(p), fire)).toBe(false);
    for (const c of [undo, ...hand]) expect(meets(at(p), c)).toBe(false);
  });

  it("in a box with no place clear of every control, takes the least pressed one, its Skip over no control", () => {
    // Rows of controls 50 tall with 20 between: no 60-tall box clears them, but a Skip of 44 fits between two rows.
    const rows = [0, 1, 2, 3, 4, 5].map((i) => ({ x: 0, y: i * 70, w: 844, h: 50 }));
    const target = { x: 400, y: 0, w: 44, h: 44 };
    const controls = [target, ...rows.slice(1)];
    const p = guidePlace(target, size, { x: 140, y: 8, w: 52, h: 18 }, room, controls);
    expect(meets(at(p), target)).toBe(false);
    for (const c of controls) expect(meets({ x: p.x + 140, y: p.y + 8, w: 52, h: 18 }, c), `Skip over ${JSON.stringify(c)}`).toBe(false);
  });

  it("stands where it stood before wherever the old place met no control (the desk's guide, as it was)", () => {
    const desk = { w: 1440, h: 900 };
    const t = { x: 600, y: 700, w: 200, h: 150 };
    const far = [{ x: 1300, y: 820, w: 120, h: 60 }];
    expect(guidePlace(t, size, skip, desk, far)).toEqual(placeTip(t, size, desk, [t]));
  });
});
