// What comes off her and falls is cut out of a picture the book has. The arm was cut out of one it did not have, and lay
// on the ground of every fight as a white slip (2026-12-23).

import { describe, expect, it } from "vitest";
import type { Burst } from "../stage/bits.ts";
import type { StageScene } from "../../../../packages/shell/src/game.ts";
import { inBook, lay } from "../stage/bits.ts";
import { CARDS } from "../stage/blows.ts";
import { Company, HERO } from "../stage/company.ts";
import { enemyId } from "../table.tsx";

const laid = (kind: Burst["kind"], of?: string): string[] => {
  const pics: string[] = [];
  lay({ kind, t: 0, x: 400, y: 300, dir: 1, force: 0.6, size: 300, seed: 1, floor: 500, ...(of === undefined ? {} : { of }) }, 2000, { poly: () => undefined, piece: (pic) => void pics.push(pic) });
  return [...new Set(pics)];
};

describe("what comes off a figure", () => {
  it.each(["limb", "claw"] as const)("her %s is in the book", (kind) => {
    expect(laid(kind)).toHaveLength(1);
    expect(laid(kind).every(inBook)).toBe(true);
  });
});
