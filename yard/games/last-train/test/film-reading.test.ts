// A film is judged by what its reading names (tools/film/reading.ts): a jump, a dead stretch, and nothing where the land only
// goes by. The pictures here are small ones made for it.

import { describe, expect, it } from "vitest";
import type { Picture } from "../tools/film/reading.ts";
import { Reading, SQUARE, deadStretches, ofTheMoment, shown } from "../tools/film/reading.ts";

const [W, H] = [SQUARE * 10, SQUARE * 6];
type Block = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
/** A dark picture with light blocks on it. */
const picture = (...blocks: readonly Block[]): Picture => {
  const rgb = new Uint8Array(W * H * 3).fill(20);
  for (const b of blocks) for (let y = b.y; y < b.y + b.h; y++) for (let x = Math.max(0, b.x); x < Math.min(W, b.x + b.w); x++) rgb.fill(220, (y * W + x) * 3, (y * W + x) * 3 + 3);
  return { w: W, h: H, rgb };
};
const read = (film: readonly Picture[], alone?: readonly Picture[]) => {
  const r = new Reading();
  film.forEach((p, i) => r.add(p, alone?.[i] ?? null));
  return r.changes();
};
const card = (x: number, y = SQUARE): Block => ({ x, y, w: SQUARE * 2, h: SQUARE * 2 });

describe("what a film's pictures show", () => {
  it("a card that is there from one frame to the next has jumped, and where it stands is said", () => {
    const seen = read([picture(), picture(), picture(card(SQUARE * 4)), picture(card(SQUARE * 4))]);
    expect(seen.map((c) => c.jumps.length)).toEqual([0, 0, 1, 0]);
    expect(seen[2]!.jumps[0]).toMatchObject({ x: SQUARE * 4, y: SQUARE, w: SQUARE * 2, h: SQUARE * 2 });
    expect(seen[2]!.fresh).toBeCloseTo(4 / 60);
  });

  it("a card that slides, or comes up out of the dark over some frames, has not", () => {
    const slides = read(Array.from({ length: 12 }, (_, i) => picture(card(i * 5))));
    const fades = read(
      Array.from({ length: 8 }, (_, i) => {
        const p = picture();
        const lit = picture(card(SQUARE * 4)).rgb;
        return { ...p, rgb: p.rgb.map((v, k) => v + ((lit[k]! - v) * i) / 7) };
      }),
    );
    for (const film of [slides, fades]) {
      expect(film.flatMap((c) => c.jumps)).toEqual([]);
      expect(film.slice(1).every((c) => c.fresh > 0)).toBe(true);
    }
  });

  it("the land that goes by in both films is the page's own, and a card over it is the moment's", () => {
    const pole = (i: number): Block => ({ x: i * 13, y: 0, w: 8, h: H });
    const alone = Array.from({ length: 6 }, (_, i) => picture(pole(i)));
    const own = Array.from({ length: 6 }, (_, i) => picture(pole(i), ...(i >= 3 ? [card(SQUARE * 6, SQUARE * 3)] : [])));
    const seen = read(own, alone);
    expect(seen.map((c) => c.fresh > 0)).toEqual([false, false, false, true, false, false]);
    expect(seen.slice(1).every((c) => c.changed > 0)).toBe(true);
    expect(seen[3]!.jumps).toHaveLength(1);
  });

  it("past a turn to another page, what changes while the page does nothing is the scenery's", () => {
    const fresh = [0.03, 0.02, 0.9, 0.05, 0.05];
    const stirs = [false, false, true, false, true];
    expect(ofTheMoment(fresh, stirs, true)).toEqual([0.03, 0.02, 0.9, 0, 0.05]);
    expect(ofTheMoment(fresh, stirs, false)).toEqual([0, 0, 0.9, 0, 0.05]);
    expect(ofTheMoment([0.03, 0.02], [false, false], true)).toEqual([0.03, 0.02]);
  });

  it("a stretch where the page is at work and nothing is seen for 300 ms is dead, and one at rest is not", () => {
    const frames = (busy: boolean, still: number) => [0.1, ...Array.from({ length: still }, () => 0), 0.1].map((fresh, i) => ({ at: i * (1000 / 30), busy, fresh }));
    expect(deadStretches(frames(true, 9))).toEqual([{ from: 1, to: 9 }]);
    expect(deadStretches(frames(true, 8))).toEqual([]);
    expect(deadStretches(frames(false, 30))).toEqual([]);
  });

  it("a sheet has every frame that changes and what was done in, the one before a jump, and few of a still stretch", () => {
    const still = { fresh: 0, jumps: [], told: false };
    const film = [still, still, still, { ...still, told: true }, { ...still, fresh: 0.2, jumps: [1] }, { ...still, fresh: 0.1 }, ...Array.from({ length: 20 }, () => still)];
    expect(shown(film)).toEqual([0, 3, 4, 5, 13, 21, 25]);
  });
});
