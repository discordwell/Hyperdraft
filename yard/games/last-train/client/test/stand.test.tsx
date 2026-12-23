// How the foes on the line ahead stand (scene.tsx, layout.tsx, rail/handcar.ts). From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/stand.test.tsx --maxWorkers 2

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Texture } from "pixi.js";
import { describe, expect, it } from "vitest";
import { turnsAbout } from "../../../../packages/shell/src/stage/drawing.ts";
import { game } from "../../content/index.ts";
import { drawnAs } from "../../content/keys.ts";
import type { FoeData } from "../../mechanics/types.ts";
import { TRAIN } from "../../mechanics/types.ts";
import { art, aspectOf } from "../art.tsx";
import { trainLayout } from "../layout.tsx";
import { phoneTrainLayout } from "../phone/fight.tsx";
import { Handcars } from "../rail/handcar.ts";
import type { Going } from "../rail/parts.ts";
import { Ride } from "../rail/ride.ts";
import { Travel } from "../rail/travel.ts";
import { figuresOf } from "../scene.tsx";
import type { FoePlace } from "../shape.tsx";
import { SIZES } from "../sizes.tsx";

const STANDS = JSON.parse(readFileSync(join(import.meta.dirname, "../rail/stands.json"), "utf8")) as { readonly feet: Readonly<Record<string, Readonly<Record<string, number>>>> };

const placeOf = (kind: string): string | undefined => ((game.content.enemies as Readonly<Record<string, { readonly mech?: Readonly<Record<string, unknown>> }>>)[kind]!.mech?.[TRAIN] as FoeData | undefined)?.at;
const AHEAD = [...new Set(Object.keys(game.content.enemies).filter((k) => placeOf(k) === "ahead"))];
const SIZES_SEEN = [[1728, 934], [1024, 768], [1440, 900]] as const;

/** A fight of these foes, in this order on the line ahead. */
function line(kinds: readonly string[], [w, h]: readonly [number, number] = SIZES_SEEN[0], flatcars = 4) {
  const foes = kinds.map((kind, i) => ({ uid: i + 1, kind, place: { at: "ahead" } as FoePlace }));
  const l = trainLayout({ size: { w, h } } as Parameters<typeof trainLayout>[0], { flatcars, cars: {}, foes }, aspectOf);
  return { l, figures: figuresOf(l, foes) };
}

// Regression (2026-12-23): the second Gandy Dancer, on Daisy's right, swung his pick away from the engine he hit. Which way
// a picture faces was known only of the few that the stage had turned for the first place on the line.
describe("a foe on the line ahead", () => {
  /** Which way each is painted, at rest and struck, and as it strikes: as seen in every one of its pictures (2026-12-23). */
  const SEEN: Readonly<Record<string, readonly [rest: "left" | "right", strikes: "left" | "right"]>> = {
    yard_bull: ["right", "right"],
    gandy_dancer: ["right", "right"],
    milk_train: ["right", "right"],
    rail_gang: ["left", "left"],
    wire_stringer: ["right", "right"],
    fence: ["right", "right"],
    slag_ladle: ["right", "right"],
    turntable: ["right", "right"],
    town_model: ["right", "right"],
    tie_burner: ["left", "left"],
    night_rider: ["left", "right"],
    night_herd: ["left", "right"],
    trestle_foreman: ["right", "right"],
    sawyer: ["right", "right"],
  };
  /** They run before the train on their own feet, the way it goes, until they strike. */
  const RUNS: ReadonlySet<string> = new Set(["night_rider", "night_herd"]);

  it("is known by its pictures, every kind", () => {
    expect(AHEAD.map(drawnAs).sort()).toEqual(Object.keys(SEEN).sort());
  });

  it("faces Daisy on either side of her, at rest and as it strikes", () => {
    for (const kind of AHEAD) {
      const id = drawnAs(kind);
      const { figures } = line([kind, kind]);
      const hero = figures.find((f) => f.id === "hero")!.feet.x;
      const both = figures.filter((f) => f.id.startsWith("e") && f.id !== "engine");
      expect(both.map((f) => f.feet.x < hero), `${kind}: one on each side of her`).toEqual([true, false]);
      for (const f of both)
        for (const pose of ["idle", "attack", "hit"]) {
          const painted = SEEN[id]![pose === "attack" ? 1 : 0];
          const drawn = turnsAbout(art, f.art, pose, f.faces) ? (painted === "left" ? "right" : "left") : painted;
          const want = RUNS.has(id) && pose !== "attack" ? "left" : f.feet.x < hero ? "right" : "left";
          expect(drawn, `${kind} ${pose}, ${f.feet.x < hero ? "left" : "right"} of her`).toBe(want);
        }
    }
  });
});

// Regression (2026-12-23): the Gandy Dancer's handcar was painted on his own drawing, so as he leapt at the engine it flew
// at the cars with him, a board under his boots.
describe("the handcar of a man on the line", () => {
  const MS = 16;
  const place = { id: "e1", art: "enemy/gandy_dancer", x: 700, y: 520, w: 110, h: 220, turn: 0 };
  const boots = { boots: 4, span: 40 };
  /** One that has stood under him a while, and how to go on: `man` is where he is drawn, or null where he is not. */
  function stood() {
    const parts = { plank: Texture.WHITE, lamp: Texture.WHITE, flange: Texture.WHITE, silver: Texture.WHITE };
    const cars = new Handcars(parts);
    let clock = 0;
    const step = (man: { readonly x: number; readonly y: number } | null, ms = MS) => {
      for (let t = 0; t < ms; t += MS) {
        clock += MS;
        const g = { moving: true, dt: MS, clock, way: 0.4 * clock, speed: 0.4, pace: 1, scale: 1, rail: 330, page: "fight", view: { left: 0, right: 1728, height: 934 }, standing: [place] } as unknown as Going;
        cars.draw(g);
        if (man !== null) cars.under(g, place, { ...man, ...boots });
      }
      const car = cars.root.children[0];
      return car === undefined ? null : { x: car.x, y: car.y, dip: car.children[0]!.y, alpha: car.alpha };
    };
    step(place, 480);
    return { step };
  }

  it("lies under his boots at rest, where he has his place", () => {
    expect(stood().step(place)).toEqual({ x: 704, y: 520, dip: 0, alpha: 1 });
  });

  it("stays on its rail as he leaps, going down 6 px and up again, and goes down again as he is back", () => {
    const { step } = stood();
    const off = step({ x: 640, y: 440 })!;
    expect(off.dip).toBeCloseTo(6, 1);
    expect([off.x, off.y]).toEqual([704, 520]);
    const away = step({ x: 380, y: 300 }, 640)!;
    expect(away.x).toBeCloseTo(704, 0);
    expect([away.y, away.dip]).toEqual([520, 0]);
    expect(step(place)!.dip).toBeCloseTo(6, 1);
    expect(step(place, 480)!.dip).toBe(0);
  });

  it("goes along under him as a blow knocks him back, on it", () => {
    const { step } = stood();
    const hit = step({ x: 718, y: 520 }, 160)!;
    expect(hit.x).toBeGreaterThan(716);
    expect(hit.dip).toBe(0);
  });

  it("rolls on empty once he has fallen, back with the land, and is gone in half a second", () => {
    const { step } = stood();
    const soon = step(null, 240)!;
    expect(soon.x).toBeGreaterThan(706);
    expect(soon.y).toBe(520);
    const later = step(null, 240)!;
    expect(later.x).toBeGreaterThan(soon.x + 40);
    expect(later.alpha).toBeLessThan(0.3);
    expect(step(null, 64)).toBeNull();
  });
});

describe("a carriage a foe comes aboard", () => {
  // Regression (2026-12-23): it went down 270 ms before he was there. His place is on it from the moment he leaps at the
  // engine, and he is drawn coming back from his blow long after.
  it("goes down 10 px as he comes down on it, and up again; no other does, nor one he stood on as the page opened", () => {
    const LANDS_AT = 400;
    const seen = (ground: boolean): { readonly deepest: readonly number[]; readonly from: number } => {
      const travel = new Travel();
      const ride = new Ride(travel);
      const plain = new Ride(travel);
      const rider = { id: "e1", rides: "car:2", feet: { x: 700, y: 250 } };
      const deepest = [0, 0];
      let from = Number.NaN;
      for (let t = 0; t < 1200; t += 8) {
        travel.step(8);
        const onGround = ground && t < 8;
        ride.boards([onGround ? { id: "e1", feet: { x: 700, y: 600 } } : rider]);
        if (!onGround) ride.aboard(rider, { x: Math.min(700, 300 + t), y: 250 });
        for (const n of [1, 2]) {
          const down = ride.vehicle(`car:${n}`, n, 700, 200, 1).dy - plain.vehicle(`car:${n}`, n, 700, 200, 1).dy;
          deepest[n - 1] = Math.max(deepest[n - 1]!, down);
          if (down > 0.5 && Number.isNaN(from)) from = t;
        }
      }
      return { deepest, from };
    };
    const { deepest: [other, his], from } = seen(true);
    expect(other).toBe(0);
    expect(his).toBeCloseTo(10, 0);
    expect(Math.abs(from - LANDS_AT), "as he comes down").toBeLessThan(33);
    expect(seen(false).deepest).toEqual([0, 0]);
  });
});

/** Each kind's feet and its picture's two sides at rest, in the picture's own px, as measured on the pictures. */
const drawnFrom = (kind: string, x: number, height: number, flipped: boolean): readonly [number, number] => {
  const id = drawnAs(kind);
  const [left, top, right, bottom] = SIZES[`char.${id}.idle`]!.box;
  const feet = STANDS.feet[id]!["idle"]!;
  const k = height / (bottom - top);
  return flipped ? [x - (right - feet) * k, x + (feet - left) * k] : [x - (feet - left) * k, x + (right - feet) * k];
};

// Regression (2026-12-23): the first foe on the line ahead stood half out of the page, cut by the window's left edge: it was
// placed by its picture's middle, and it stands by its feet.
describe("the first foe on the line ahead", () => {
  it("is drawn whole, 24 px inside the window or more, alone or with others behind it", () => {
    for (const size of [...SIZES_SEEN, [844, 640]] as const)
      for (const kind of AHEAD)
        for (const kinds of [[kind], [kind, kind], [kind, kind, kind]]) {
          const { l, figures } = line(kinds, size);
          const f = figures.find((x) => x.id === "e1")!;
          const [from, to] = drawnFrom(kind, f.feet.x, f.height, turnsAbout(art, f.art, "idle", f.faces));
          const name = `${kinds.join(", ")} at ${size.join("x")}`;
          expect(from, name).toBeGreaterThanOrEqual(24 - 0.5);
          const box = l.foes[0]!.box;
          expect([box.x, box.x + box.w], `${name}: its box is where it is drawn`).toEqual([expect.closeTo(from, 0), expect.closeTo(to, 0)]);
        }
  });

  it("has Daisy's plate past him where he stands alone, no further than under her engine", () => {
    for (const kind of AHEAD) {
      const { l } = line([kind]);
      const box = l.foes[0]!.box;
      const under = l.engine.box.x + l.engine.box.w - l.hero.plate.w;
      expect(l.hero.plate.x, kind).toBeGreaterThanOrEqual(Math.min(under, box.x + box.w) - 1);
      expect(l.hero.plate.x, kind).toBeLessThanOrEqual(l.engine.box.x + l.engine.box.w);
    }
  });
});

// Regression (seen on the page, 2026-12-23): the second Coyote ran beside the train with the end of its tail past the window's side.
describe("two foes beside the train", () => {
  it("are drawn whole inside the window, every kind", () => {
    for (const [w, h] of SIZES_SEEN)
      for (const kind of Object.keys(game.content.enemies).filter((k) => !AHEAD.includes(k))) {
        const foes = [1, 2].map((uid) => ({ uid, kind, place: { at: "alongside" } as FoePlace }));
        const l = trainLayout({ size: { w, h } } as Parameters<typeof trainLayout>[0], { flatcars: 4, cars: {}, foes }, aspectOf);
        for (const f of figuresOf(l, foes).filter((x) => x.id === "e1" || x.id === "e2")) {
          const [from, to] = drawnFrom(kind, f.feet.x, f.height, turnsAbout(art, f.art, "idle", f.faces));
          expect([from >= 0, to <= w], `${kind} ${f.id} at ${w}x${h}: ${Math.round(from)} to ${Math.round(to)}`).toEqual([true, true]);
        }
      }
  });
});

describe("a foe ahead on a phone", () => {
  it("is drawn whole inside the page, by its feet", () => {
    for (const size of [[844, 390], [932, 430], [667, 375]] as const)
      for (const kind of AHEAD)
        for (const n of [1, 2]) {
          const foes = Array.from({ length: n }, (_, i) => ({ uid: i + 1, kind, place: { at: "ahead" } as FoePlace }));
          const l = phoneTrainLayout({ size: { w: size[0], h: size[1] } } as Parameters<typeof phoneTrainLayout>[0], { flatcars: 4, cars: {}, foes }, aspectOf);
          for (const f of figuresOf(l, foes).filter((x) => /^e\d/.test(x.id))) {
            const [from] = drawnFrom(kind, f.feet.x, f.height, turnsAbout(art, f.art, "idle", f.faces));
            expect(from, `${n} ${kind} at ${size.join("x")}: ${f.id}`).toBeGreaterThanOrEqual(0);
          }
        }
  });
});
