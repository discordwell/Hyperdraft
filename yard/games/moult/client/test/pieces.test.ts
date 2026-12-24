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
  it("chips of one that is not in the book yet are not there at all", () => {
    expect(laid("chips", "foe/nobody/rest")).toEqual([]);
    expect(laid("chips", "hero/idle")).toEqual(["hero/idle"]);
  });
});

// The claw thrown at the Stag came to rest over its name and its health (a stranger, 2026-12-23). They are written right under
// the feet: whatever is left lying is over that.
describe.each([["desk", 1728, 560, 400], ["phone", 844, 225, 175]] as const)("what is left lying on the ground, %s", (_, w, floor, tall) => {
  const thrown = Object.keys(CARDS).filter((card) => ["limb", "claw"].includes(CARDS[card]!.flies ?? ""));
  const one = { weight: "boss", kind: "fighter", dark: false } as const, foe = enemyId(1), at = (x: number) => ({ x: x * w, y: floor });
  const lies = (does: (c: Company) => void): number => {
    const c = new Company();
    c.sides = [0.02 * w, 0.98 * w];
    c.place({ rect: { x: 0, y: 0, w, h: floor + 40 }, backdrop: "wood", acting: null, bandTop: 0, figures: [
      { ...one, id: HERO, art: "hero", faces: "right", feet: at(0.24), height: tall, mood: {} },
      { ...one, id: foe, art: "enemy/stag", faces: "left", feet: at(0.65), height: tall * 1.2, mood: {} },
    ] } as unknown as StageScene, 0, true);
    does(c);
    let low = Number.NEGATIVE_INFINITY;
    const down = (points: readonly number[]): void => { for (let i = 1; i < points.length; i += 2) low = Math.max(low, points[i]!); };
    for (const b of c.at(6000).bursts.filter((x) => x.lies === true)) lay(b as Burst, 6000, { poly: down, piece: (_pic, points) => down(points) });
    return low;
  };
  const own = (move: string, to?: string) => ({ beat: "own", who: HERO, move, ms: 300, ...(to === undefined ? {} : { to }) }) as never;
  it.each([
    ...thrown.map((card) => [`thrown by ${card}`, (c: Company) => c.beat(own(`blow:${card}`, foe), 100, 900)] as const),
    ["a limb struck off her", (c: Company) => c.beat(own("limb"), 100, 300)] as const,
    ["her shell in pieces", (c: Company) => c.beat(own("broken"), 100, 300)] as const,
    ["chips off the foe", (c: Company) => { for (let i = 0; i < 6; i++) c.beat({ beat: "hit", who: foe, amount: 30, blocked: false, by: "heavy" } as never, 100 + 200 * i, 200); }] as const,
  ])("%s", (_what, does) => {
    const low = lies(does);
    expect(low, "something lies there").toBeGreaterThan(floor - 0.3 * tall);
    expect(low, "over what is written").toBeLessThan(floor + 0.1);
  });
});
