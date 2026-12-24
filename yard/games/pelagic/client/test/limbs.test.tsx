// The arm a hunter strikes with, as the owner found it on 2026-12-24: it stood out of the wrong place in one hard kink. These
// lay the line of an arm at every length of a strike, from bodies of every size and place, and ask what the eye would.

import { describe, expect, it } from "vitest";
import { PIECES, limbLine } from "../board/limbs.ts";
import { straight, swimway } from "../board/measure.ts";

const LANES = {
  high: straight({ x: 1180, y: 330 }, { x: 520, y: 380 }),
  low: straight({ x: 1180, y: 560 }, { x: 520, y: 520 }),
  bent: swimway({ x: 1200, y: 300 }, { x: 1000, y: 280 }, { x: 760, y: 470 }, { x: 540, y: 480 }),
};
/** How an arm hangs: straight down, trailing back over the body, or already out ahead. */
const HANGS = { down: [0, 1], back: [0.8, 0.6], ahead: [-1, 0.1] } as const;
const ROOTS = [{ x: 1300, y: 240 }, { x: 1360, y: 430 }, { x: 1240, y: 520 }];

const each = (see: (line: ReturnType<typeof limbLine>, tip: number, name: string, root: { readonly x: number; readonly y: number }) => void, sway = 0, sag = 0): void => {
  for (const [lane, way] of Object.entries(LANES)) for (const [hang, [dx, dy]] of Object.entries(HANGS)) for (const root of ROOTS) {
    const rest = Array.from({ length: 9 }, (_, i) => ({ x: root.x + dx * i * 26, y: root.y + dy * i * 26, z: 0 }));
    for (let tip = 0; tip <= way.len; tip += way.len / 24) see(limbLine(rest, { way, tip, sway, sag, wide: 30, clock: 1.3 }), tip, `${hang} from ${root.x},${root.y} on ${lane} at ${Math.round(tip)}`, root);
  }
};
const turns = (line: ReturnType<typeof limbLine>): number => Math.max(...line.slice(1, -1).map((p, i) => {
  const [a, b] = [line[i]!, line[i + 2]!];
  const by = Math.atan2(b.y - p.y, b.x - p.x) - Math.atan2(p.y - a.y, p.x - a.x);
  return Math.abs(Math.atan2(Math.sin(by), Math.cos(by)));
}));

describe("the arm that strikes", () => {
  it("stays where it grows, at every length", () => {
    each((line, _, name, root) => {
      expect(line, name).toHaveLength(PIECES + 1);
      expect(Math.hypot(line[0]!.x - root.x, line[0]!.y - root.y), name).toBeLessThan(1);
    }, 1, 1);
  });

  it("never kinks", () => {
    // Forty-four pieces: a bend spread over a few of them is soft, a right angle at one is what was seen.
    each((line, _, name) => expect(turns(line), name).toBeLessThan(0.6));
  });

  it("ends where the blow is", () => {
    each((line, tip, name) => {
      const way = LANES[name.split(" on ")[1]!.split(" ")[0] as keyof typeof LANES];
      if (tip < way.len * 0.98) return;
      const [end, hit] = [line.at(-1)!, way.pts.at(-1)!];
      expect(Math.hypot(end.x - hit.x, end.y - hit.y), name).toBeLessThan(40);
    });
  });
});
