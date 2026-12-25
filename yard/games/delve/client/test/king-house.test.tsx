// The King in his walking house as the stage draws him (skin/king-house.ts, skin/walker.ts; 2026-12-24, as asked: "legs that
// can step onto two chosen blocks; it can fall over and get up", and "His face belongs to that moment: ... so that window and
// crown stay in sight at every pair of blocks"). What is read here is the picture itself.

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { HOUSE_DRAWS, HOUSE_HELD, HOUSE_KICKS, HOUSE_KICK_HELD, HOUSE_LOSES, HOUSE_MS, HOUSE_RISES, HOUSE_STEPS, HOUSE_TRIPS, type HouseSeen } from "../house-moves.ts";
import type { Stamp } from "../skin/batch.ts";
import type { Hall } from "../skin/boss.ts";
import { figure, tallOf } from "../skin/cast.ts";
import { KingHouse } from "../skin/king-house.ts";
import { standWren } from "../skin/stage.ts";
import { PIECES, TALL } from "../skin/walker.ts";
import { REST } from "../skin/wren.ts";

type Bitmap = { width: number; height: number; data: Uint8ClampedArray };
beforeAll(() => {
  const canvas = () => {
    const c = { width: 0, height: 0, data: new Uint8ClampedArray() as Uint8ClampedArray, getContext: () => ({ createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(4 * w * h) }), putImageData: (image: { data: Uint8ClampedArray }) => void (c.data = image.data), fillRect: () => {}, drawImage: () => {} }) };
    return c;
  };
  vi.stubGlobal("document", { createElement: canvas, hidden: false });
});
afterAll(() => vi.unstubAllGlobals());

/** Where things are on each page (layout.ts): the stage, Wren, the house's place, and the course's first block under it. */
const PAGES = {
  desk: { w: 1728, h: 427, unit: 5, floor: 392, her: 225, tall: 290, his: 301, home: 1106, first: 136, step: 118, block: 112, top: 559 },
  phone: { w: 844, h: 157, unit: 2, floor: 153, her: 110, tall: 119, his: 113, home: 539, first: 144, step: 61, block: 57, top: 225 },
} as const;
type Page = keyof typeof PAGES;
const WHO = "foe:1" as FigureId;
const STANDS: HouseSeen = { lost: 0, lies: false, up: false };

/** The cells of a page, each with its colour and whose it is. */
class Cells {
  readonly at = new Map<string, readonly [who: "house" | "wren", color: number]>();
  private readonly unit: number;
  constructor(unit: number) { this.unit = unit; }
  by(who: "house" | "wren"): Stamp {
    return (image, x, y, w, _h, alpha = 1) => {
      const { width, height, data } = image as unknown as Bitmap;
      // Not what flies: dust and splinters are a cell or two.
      if (alpha < 1 || width < 4 || Math.round(w / this.unit) !== width) return;
      for (let j = 0; j < height; j++) for (let i = 0; i < width; i++) if (data[4 * (j * width + i) + 3]! > 0) this.at.set(`${Math.round(x / this.unit) + i}:${Math.round(y / this.unit) + j}`, [who, (data[4 * (j * width + i)]! << 16) | (data[4 * (j * width + i) + 1]! << 8) | data[4 * (j * width + i) + 2]!]);
    };
  }
  /** Where it is his gold: the crown, and his eyes under it. */
  gold(): number { return [...this.at.values()].filter(([who, c]) => who === "house" && c >> 16 > 200 && ((c >> 8) & 255) > 130 && ((c >> 8) & 255) < 215 && (c & 255) < 90).length; }
}

function stage(page: Page, blocks: number, seen: HouseSeen = STANDS) {
  const p = PAGES[page], house = new KingHouse(), spots = Array.from({ length: blocks }, (_, i) => p.first + i * p.step), tread = { y: p.top, w: p.block };
  const says = (h: HouseSeen, t: number, playing: boolean, jump = false) => house.seen({ who: WHO, is: "kinghouse", body: 1, rise: 0, guard: 0, share: 1, felled: false, house: h }, t, playing, jump);
  says(seen, 0, false, true);
  const draw = (t: number, still = false) => {
    const all = new Cells(p.unit), low = new Cells(p.unit), hall: Hall = { stamp: all.by("house"), w: p.w, h: p.h, unit: p.unit, k: Math.round(p.tall / p.unit) / figure("hero").h, floor: p.floor, t, her: { x: p.her, y: p.floor, tall: p.tall }, spots, tread };
    const wren = () => standWren(all.by("wren"), REST, { lead: { kind: "pick" }, off: null } as never, p.her, p.floor, hall), behind = house.isBehind(t);
    if (!behind) wren();
    house.draws({ hall, over: low.by("house"), home: p.home, y: p.floor, height: p.his, light: 0, alpha: 1, edge: null, tilt: 0, still, wren: hall.her.x });
    if (behind) wren();
    house.before(hall);
    return { all, low };
  };
  const does = (move: string, t: number, dur: number, n?: number) => house.does({ move, lands: [], t, dur, from: p.home, to: p.her, spots, n });
  return { p, spots, says, draw, does, house };
}
const picture = (c: Cells) => [...c.at].sort(([a], [b]) => (a < b ? -1 : 1));
const pairs = (blocks: number) => Array.from({ length: blocks - 2 }, (_, i) => [i, i + 2] as const);
const cases = (["desk", "phone"] as const).flatMap((page) => pairs(7).map(([a, b]) => [page, a, b] as const));

describe("The King's walking house", () => {
  it("stands as tall as the stage is told", () => expect(tallOf("enemy/delve_kinghouse")).toBe(TALL));

  it.each(cases)("on a %s puts a foot on blocks %i and %i, each on its own, and he is seen in his window", (page, a, b) => {
    const s = stage(page, 7, { ...STANDS, up: true }), gold = s.draw(0).all.gold();
    s.says({ ...STANDS, up: true }, 100, true);
    s.does(HOUSE_STEPS, 100, HOUSE_MS.steps, a);
    s.does(HOUSE_STEPS, 100 + HOUSE_MS.steps, HOUSE_MS.then, b);
    for (const [land, block] of [[100 + HOUSE_MS.steps, a], [100 + HOUSE_MS.steps + HOUSE_MS.then, b]] as const) {
      for (let t = 0; t < land - 20; t += 40) if (t > land - 400) s.draw(t);
      const { all, low } = s.draw(land + 1), under = [...low.at.keys()].map((k) => k.split(":").map((n) => Number(n) * s.p.unit) as [number, number]);
      // The soles: the lowest three rows about the block's own middle.
      const mine = under.filter(([x]) => Math.abs(x - s.spots[block]!) < s.p.step * .75), floor = Math.max(...mine.map(([, y]) => y)), sole = mine.filter(([, y]) => y > floor - 3 * s.p.unit).map(([x]) => x);
      expect(floor, "down on its top").toBeGreaterThan(s.p.top);
      expect(floor).toBeLessThan(s.p.top + s.p.block * .45);
      expect(Math.min(...sole), "and nowhere beside it").toBeGreaterThan(s.spots[block]! - s.p.block / 2 - 3 * s.p.unit);
      expect(Math.max(...sole)).toBeLessThan(s.spots[block]! + s.p.block / 2 + 3 * s.p.unit);
      expect(all.gold(), "his crown").toBeGreaterThan(gold * .6);
    }
  });

  // 2026-12-24, as asked: "the left foot stops on top of the wall and does not come down to the block, the right one comes down as it does now, then the house goes over".
  it.each([["desk", HOUSE_HELD, HOUSE_STEPS], ["desk", HOUSE_STEPS, HOUSE_HELD], ["phone", HOUSE_HELD, HOUSE_STEPS], ["phone", HOUSE_STEPS, HOUSE_HELD]] as const)("on a %s keeps a held foot up on its wall till it goes over (%s, %s)", (page, left, right) => {
    const s = stage(page, 5, { ...STANDS, up: true }), falls = 100 + HOUSE_MS.steps + HOUSE_MS.then + 1800;
    s.says({ ...STANDS, up: true }, 100, true);
    s.does(left, 100, HOUSE_MS.steps, 0);
    // What the first foot broke may take a while to be told.
    const second = 100 + HOUSE_MS.steps + 900;
    for (let t = 100; t < second; t += 40) s.draw(t);
    s.does(right, second, HOUSE_MS.then, 2);
    for (let t = second; t < falls; t += 40) s.draw(t);
    const { all, low } = s.draw(falls, true);
    /** How low the foot over a block is, in px of the page. */
    const sole = (block: number) => Math.max(...[...all.at.entries(), ...low.at.entries()].filter(([, [who]]) => who === "house").map(([k]) => k.split(":").map((n) => Number(n) * s.p.unit) as [number, number]).filter(([x]) => Math.abs(x - s.spots[block]!) < s.p.step * .4).map(([, y]) => y));
    const [held, down] = left === HOUSE_HELD ? [0, 2] : [2, 0];
    expect(sole(down), "one is down on its block").toBeGreaterThan(s.p.top);
    expect(sole(down) - sole(held), "the other stands higher by a wall").toBeGreaterThan(s.p.block * .25);
  });

  it("goes over where a wall holds its foot, lies there on any page that has it so, and stands again once it has got up", () => {
    const s = stage("desk", 5), up = picture(s.draw(0, true).all);
    s.says(STANDS, 100, true);
    s.does(HOUSE_HELD, 100, HOUSE_MS.steps, 0);
    s.does(HOUSE_TRIPS, 100 + HOUSE_MS.steps, HOUSE_MS.trips);
    for (let t = 100; t < 4000; t += 50) s.draw(t);
    const lies = picture(s.draw(4000, true).all);
    expect(lies).not.toEqual(up);
    s.says({ ...STANDS, lies: true }, 4100, false);
    expect(picture(s.draw(4200, true).all)).toEqual(lies);
    expect(picture(stage("desk", 5, { ...STANDS, lies: true }).draw(0, true).all)).toEqual(lies);
    s.says({ ...STANDS, lies: true }, 5000, true);
    s.does(HOUSE_RISES, 5000, HOUSE_MS.rises);
    for (let t = 5000; t < 8000; t += 50) s.draw(t);
    s.says(STANDS, 8000, false);
    expect(picture(s.draw(8100, true).all)).toEqual(up);
  });

  // 2026-12-24, as asked: "the free leg draws back during her turn (that is the wind-up one sees before she works), and strikes the one block".
  const kicks = (["desk", "phone"] as const).flatMap((page) => ([["left", 0], ["left", 2], ["right", 2], ["right", 4]] as const).map(([foot, block]) => [page, foot, block] as const));
  it.each(kicks)("on a %s kicks with its %s foot on block %i and nowhere beside it, he is seen in his window, and a wall there keeps the foot up", (page, foot, block) => {
    const lies = { ...STANDS, lies: true, kicks: foot }, lands = 100 + HOUSE_MS.kicks;
    const soles = [HOUSE_KICKS, HOUSE_KICK_HELD].map((move) => {
      const s = stage(page, 5, lies), gold = s.draw(0, true).all.gold();
      s.says(lies, 100, true);
      s.does(move, 100, HOUSE_MS.kicks, block);
      for (let t = 100; t < lands; t += 40) s.draw(t);
      const { all, low } = s.draw(lands + 1), under = [...low.at.keys()].map((k) => k.split(":").map((n) => Number(n) * s.p.unit) as [number, number]);
      const floor = Math.max(...under.map(([, y]) => y)), sole = under.filter(([, y]) => y > floor - 3 * s.p.unit).map(([x]) => x);
      expect(Math.min(...sole)).toBeGreaterThan(s.spots[block]! - s.p.block / 2 - 3 * s.p.unit);
      expect(Math.max(...sole)).toBeLessThan(s.spots[block]! + s.p.block / 2 + 3 * s.p.unit);
      expect(all.gold(), "his crown").toBeGreaterThan(gold * .5);
      return floor - s.p.top;
    });
    expect(soles[0], "down on its top").toBeGreaterThan(0);
    expect(soles[0]).toBeLessThan(PAGES[page].block * .45);
    expect(soles[0]! - soles[1]!, "higher by a wall").toBeGreaterThan(PAGES[page].block * .25);
  });

  it.each([["left", 0], ["right", 1]] as const)("lies with its %s leg free, draws that back as her turn starts, and stands at home again after its kick", (foot, n) => {
    const s = stage("desk", 5), up = picture(s.draw(0, true).all), lies = { ...STANDS, lies: true, kicks: foot };
    s.says(STANDS, 100, true);
    s.does(HOUSE_TRIPS, 100, HOUSE_MS.trips, n);
    for (let t = 100; t < 2000; t += 50) s.draw(t);
    const down = picture(s.draw(2000, true).all);
    s.does(HOUSE_DRAWS, 2000, 0);
    s.says(lies, 2010, false);
    for (let t = 2000; t < 3000; t += 50) s.draw(t);
    const drawn = picture(s.draw(3000, true).all);
    expect(drawn).not.toEqual(down);
    // A page that opens on it has the same picture.
    expect(picture(stage("desk", 5, lies).draw(0, true).all)).toEqual(drawn);
    s.says(lies, 3100, true);
    s.does(HOUSE_KICKS, 3100, HOUSE_MS.kicks, 2);
    for (let t = 3100; t < 4400; t += 50) s.draw(t);
    s.does(HOUSE_RISES, 4400, HOUSE_MS.rises);
    for (let t = 4400; t < 8000; t += 50) s.draw(t);
    s.says(STANDS, 8000, false);
    expect(picture(s.draw(8100, true).all)).toEqual(up);
  });

  it("has as many pieces off it as have fallen, and each is seen on its way to its block", () => {
    const s = stage("desk", 5), looks = PIECES.map((_, i) => picture(stage("desk", 5, { ...STANDS, lost: i + 1 }).draw(0, true).all));
    expect(new Set([picture(s.draw(0, true).all), ...looks].map((x) => JSON.stringify(x))).size).toBe(PIECES.length + 1);
    s.says(STANDS, 100, true);
    PIECES.forEach((_, i) => {
      const t = 100 + 2000 * i;
      s.does(HOUSE_LOSES, t, HOUSE_MS.loses, i);
      s.draw(t);
      expect(s.draw(t + HOUSE_MS.loses * .9).low.at.size, "over the course").toBeGreaterThan(100);
      expect(picture(s.draw(t + 1900, true).all)).toEqual(looks[i]);
    });
  });
});
