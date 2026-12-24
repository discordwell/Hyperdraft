// The map's pins on a phone held sideways (unit hermark-phone, verify r1): on an 844 by 390 window the map is a third of
// the desk's, and the pins `separate` parts were left ring on ring with the signs between them, so a pin lay under
// another and the facts on its tag were out of reach. On a phone each pin still meeting a box moves to the nearest free
// spot; on the desk the pins stand where `separate` puts them, as before.

import { describe, expect, it } from "vitest";
import { PIN_BOX, arrivalPresses, coveredNames, pinSpots, separate } from "../../src/run/hub/places.ts";

type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

const meet = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const boxOf = (p: { x: number; y: number }): Box => ({ x: p.x - PIN_BOX.w / 2, y: p.y - PIN_BOX.top, w: PIN_BOX.w, h: PIN_BOX.h });

/** Every pair of pins whose boxes meet, and every pin whose box meets a fixed box, by index. */
function tangles(at: readonly { x: number; y: number }[], fixed: readonly Box[]): string[] {
  const out: string[] = [];
  at.forEach((p, i) => {
    at.forEach((q, j) => {
      if (j > i && meet(boxOf(p), boxOf(q))) out.push(`pin ${i} on pin ${j}`);
    });
    fixed.forEach((f, k) => {
      if (meet(boxOf(p), f)) out.push(`pin ${i} on sign ${k}`);
    });
  });
  return out;
}

// Act 1's map at 844 by 390 (the verifier's frame, day 10): the picture 624 by 390 from x 110, five leads in the Flats
// and the Narrows, the Fence's and the office's signs and the districts' names between them.
const pic = { x: 110, y: 0, w: 624, h: 390 };
const bounds = { x: pic.x + 12, y: 40, w: pic.w - 24, h: pic.h - 40 - 4 };
const signs = [
  { x: 240, y: 195 },
  { x: 296, y: 214 },
].map((m) => ({ x: m.x - 70, y: m.y - 18, w: 140, h: 36 }));
const names = [
  { x: 279, y: 66 },
  { x: 420, y: 77 },
  { x: 503, y: 184 },
  { x: 186, y: 320 },
  { x: 600, y: 120 },
].map((m) => ({ x: m.x - 60, y: m.y - 13, w: 120, h: 26 }));
const fixed = [...signs, ...names];
const leads = [
  { x: 205, y: 96 },
  { x: 236, y: 120 },
  { x: 190, y: 236 },
  { x: 196, y: 262 },
  { x: 318, y: 254 },
];

describe("the map's pins on a phone", () => {
  it("leaves no pin's box on another's or on a sign, where separate alone left them tangled", () => {
    expect(tangles(separate(leads, fixed, PIN_BOX.w, PIN_BOX.h, PIN_BOX.top, 60, bounds), fixed).length).toBeGreaterThan(0);
    const at = pinSpots(leads, fixed, bounds);
    expect(tangles(at, fixed)).toEqual([]);
    for (const p of at) {
      expect(p.x - PIN_BOX.w / 2).toBeGreaterThanOrEqual(bounds.x - 1e-9);
      expect(p.x + PIN_BOX.w / 2).toBeLessThanOrEqual(bounds.x + bounds.w + 1e-9);
      expect(p.y - PIN_BOX.top).toBeGreaterThanOrEqual(bounds.y - 1e-9);
      expect(p.y - PIN_BOX.top + PIN_BOX.h).toBeLessThanOrEqual(bounds.y + bounds.h + 1e-9);
    }
  });

  it("moves a pin no further than it must: a pin with room stays where separate put it", () => {
    const lone = [{ x: 600, y: 300 }];
    expect(pinSpots(lone, fixed, bounds)).toEqual(separate(lone, fixed, PIN_BOX.w, PIN_BOX.h, PIN_BOX.top, 60, bounds));
  });

  it("where no spot is clear of every sign, keeps each pin off the others at least", () => {
    const small = { x: 0, y: 0, w: 420, h: 240 };
    const signsEverywhere = [0, 1, 2, 3, 4, 5].flatMap((i) => [0, 1, 2].map((j) => ({ x: i * 70, y: j * 80, w: 40, h: 20 })));
    const at = pinSpots([0, 1, 2, 3, 4].map((i) => ({ x: 200 + i, y: 120 + i })), signsEverywhere, small);
    expect(tangles(at, []).filter((t) => t.includes("on pin"))).toEqual([]);
  });

  // Regressions (a player's log, 2026-12-22): a tag was taken for 136 wide and drawn 158, over the pay of the pin beside
  // it; and one with a second row, on a pin hanging loose, leaned over a district's name.
  it("parts the pins by each one's tag as it is drawn: its width, its rows and its lean", () => {
    const pins = [{ x: 520, y: 300 }, { x: 640, y: 302 }, { x: 380, y: 296 }];
    const tags = [{ w: 158, h: 42, loose: true }, { w: 118, h: 21, loose: false }, { w: 171, h: 37, loose: true }];
    const at = pinSpots(pins, fixed, bounds, tags);
    // A tag begins 27 px under its pin's middle, and a loose one is turned 14 degrees about it: the box its corners span.
    const box = (i: number) => {
      const t = tags[i]!, turn = t.loose ? (14 * Math.PI) / 180 : 0;
      const corners = [[-t.w / 2, -23], [t.w / 2, -23], [-t.w / 2, 27 + t.h], [t.w / 2, 27 + t.h]].map(([x, y]) => ({ x: at[i]!.x + x! * Math.cos(turn) - y! * Math.sin(turn), y: at[i]!.y + (y === -23 ? -23 : x! * Math.sin(turn) + y! * Math.cos(turn)) }));
      const xs = corners.map((c) => c.x), ys = corners.map((c) => c.y);
      return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
    };
    const over = (a: { x: number; y: number; w: number; h: number }, b: typeof a) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    expect([[0, 1], [0, 2], [1, 2]].filter(([i, j]) => over(box(i!), box(j!)))).toEqual([]);
    expect([0, 1, 2].filter((i) => fixed.some((f) => over(box(i), f)))).toEqual([]);
  });
});

describe("the districts' names on the map", () => {
  it("leaves out one that a pin or its tag lies on, and no other", () => {
    const name = (x: number, y: number) => ({ x: x - 60, y: y - 16, w: 120, h: 32 });
    const pins = [{ x: 440, y: 113 }, { x: 575, y: 164 }];
    const tags = [{ w: 120, h: 45, loose: false }, { w: 134, h: 45, loose: false }];
    // On a pin's tag; beside a tag; under its foot; at the ring.
    expect(coveredNames([name(500, 183), name(278, 70), name(440, 225), name(575, 140)], pins, tags)).toEqual([true, false, false, true]);
    expect(coveredNames([name(500, 183)], [], [])).toEqual([false]);
  });
});

// The office's arrivals on a phone (mend r1): two leads that ring at the window drew one press over the other, and a
// prop's arrival near the floor ran past the picture's foot at 750 by 340.
describe("the office's arrivals on a phone", () => {
  const office = { x: 103, y: 0, w: 544, h: 340 };
  const pane = { x: 400, y: 40, w: 100, h: 120 };

  it("splits a place two arrivals share, side by side, each its own press", () => {
    const [a, b] = arrivalPresses([pane, pane], office, true);
    expect(a).toEqual({ x: 400, y: 40, w: 50, h: 120 });
    expect(b).toEqual({ x: 450, y: 40, w: 50, h: 120 });
  });

  it("lifts an arrival that runs past the picture's foot into it, and leaves one inside where it is", () => {
    const low = { x: 37, y: 299, w: 44, h: 44 };
    // On a desk two at one place are apart too (2026-12-24: two jobs came by the telephone, and one could not be pressed).
    const [c, d] = arrivalPresses([low, low], office, false);
    expect([c!.x + c!.w, c!.y, d!.w]).toEqual([d!.x, low.y, low.w / 2]);
    expect(arrivalPresses([low, pane], office, true)).toEqual([{ ...low, y: 296 }, pane]);
  });

  it("lifts one drawn smaller than a tap by what the tap it is pressed as adds", () => {
    const prop = { x: 37, y: 299, w: 30, h: 30 };
    expect(arrivalPresses([prop], office, true)).toEqual([{ ...prop, y: 296 }]);
  });
});
