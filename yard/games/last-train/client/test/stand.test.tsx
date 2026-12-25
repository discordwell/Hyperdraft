// How the foes on the line ahead stand (scene.tsx, layout.tsx, rail/handcar.ts). From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/stand.test.tsx --maxWorkers 2

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Texture } from "pixi.js";
import { describe, expect, it } from "vitest";
import type { Beat } from "../../../../packages/shell/src/game.ts";
import type { PoseArt } from "../../../../packages/shell/src/stage/actors.ts";
import { ActorView } from "../../../../packages/shell/src/stage/actors.ts";
import { Director } from "../../../../packages/shell/src/stage/director.ts";
import { turnsAbout } from "../../../../packages/shell/src/stage/drawing.ts";
import { boxOf } from "../../../../packages/shell/src/stage/figure-box.ts";
import type { StageTokens } from "../../../../packages/shell/src/stage/light.ts";
import type { Sample } from "../../../../packages/shell/src/stage/rig.ts";
import { game } from "../../content/index.ts";
import { FOES } from "../../content/foes.ts";
import type { FoeKey } from "../../content/keys.ts";
import { drawnAs } from "../../content/keys.ts";
import type { FoeData } from "../../mechanics/types.ts";
import { TRAIN } from "../../mechanics/types.ts";
import { art, aspectOf, stage } from "../art.tsx";
import { trainLayout } from "../layout.tsx";
import { phoneTrainLayout } from "../phone/fight.tsx";
import { Bearing } from "../rail/bearing.ts";
import { Handcars } from "../rail/handcar.ts";
import { sideTrack, trackUnder } from "../rail/land.ts";
import type { Going } from "../rail/parts.ts";
import { gaitOf, Ride } from "../rail/ride.ts";
import { Travel } from "../rail/travel.ts";
import { figuresOf } from "../scene.tsx";
import type { FoePlace } from "../shape.tsx";
import { SIZES } from "../sizes.tsx";
import { nightLine } from "../skin.tsx";

const STANDS = JSON.parse(readFileSync(join(import.meta.dirname, "../rail/stands.json"), "utf8")) as { readonly loads: Readonly<Record<string, number>>; readonly feet: Readonly<Record<string, Readonly<Record<string, number>>>>; readonly wheels: Readonly<Record<string, Readonly<Record<string, readonly (readonly number[])[]>>>> };

const placeOf = (kind: string): string | undefined => ((game.content.enemies as Readonly<Record<string, { readonly mech?: Readonly<Record<string, unknown>> }>>)[kind]!.mech?.[TRAIN] as FoeData | undefined)?.at;
const AHEAD = [...new Set(Object.keys(game.content.enemies).filter((k) => placeOf(k) === "ahead"))];
/** The house the Company Town throws: it lies as it fell, on no wheels, and faces nobody. */
const HOUSE = "company_house";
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
    expect(AHEAD.map(drawnAs).sort()).toEqual([...Object.keys(SEEN), HOUSE].sort());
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
          if (id === HOUSE) {
            expect(turnsAbout(art, f.art, pose, f.faces), `the house, ${pose}`).toBe(false);
            continue;
          }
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
    const step = (man: { readonly x: number; readonly y: number; readonly behind?: number; readonly struck?: number } | null, ms = MS) => {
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

  // Regression (a stranger's look, 2026-12-24): its deck lay where its wheels belong, and every man on the line stood 11 px
  // over it all fight, with his shadow in the gap.
  it("stands on the rail with its wheels, under his boots, wherever his place says only the row of the ground", () => {
    const ground = { ...place, row: 520, y: 509 };
    const parts = { plank: Texture.WHITE, lamp: Texture.WHITE, flange: Texture.WHITE, silver: Texture.WHITE };
    const lift = new Ride(new Travel()).foe("e1", place.art, place.h, 0.3)!.dy;
    const cars = new Handcars(parts);
    const g = { moving: true, dt: MS, clock: MS, way: 6, speed: 0.4, pace: 1, scale: 1, rail: 330, page: "fight", view: { left: 0, right: 1728, height: 934 }, standing: [ground] } as unknown as Going;
    cars.under(g, ground, { x: 700, y: 520 + lift, ...boots });
    const car = cars.root.children[0]!;
    // He dips and sways a px or two on it.
    expect(Math.abs(520 + lift - car.y)).toBeLessThan(2.5);
    const rim = car.children[1]!;
    expect(car.y + rim.y + rim.height / 2).toBeCloseTo(trackUnder({ standing: [ground], rail: 330 }), 0);
    // A machine beside him runs on the same rail.
    expect(trackUnder({ standing: [{ ...ground, art: "enemy/turntable" }], rail: 330 })).toBe(trackUnder({ standing: [ground], rail: 330 }));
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

  it("stays under him as far as a long train drives him back, and nods at every scratch", () => {
    const { step } = stood();
    for (const [i, x] of [730, 745, 752].entries()) {
      const at = step({ x, y: 520, struck: 1000 * (i + 1) })!;
      expect(at.dip, `scratch ${i + 1}`).toBeGreaterThan(4);
      const under = step({ x, y: 520, struck: 1000 * (i + 1) }, 200)!;
      expect(under.x - 4, `under him at ${x}`).toBeGreaterThan(x - 3);
    }
    const home = step({ ...place, struck: 3000 }, 480)!;
    expect(home.x, "home with him").toBeCloseTo(704, 0);
    expect(home.dip).toBe(0);
  });

  // Regression (a stranger's look, 2026-12-24): it faded within half a second where it stood in the grass beside him, and the
  // rail it had run on melted out of the ground after it.
  it("is left behind with the land without him, whole, until it is off the page, and its rail with it", () => {
    const parts = { plank: Texture.WHITE, lamp: Texture.WHITE, flange: Texture.WHITE, silver: Texture.WHITE };
    for (const stops of [false, true]) {
      const cars = new Handcars(parts);
      const track = { mesh: { alpha: 0, visible: false }, height: 30, draw: () => {} };
      const lay = sideTrack(track as unknown as Parameters<typeof sideTrack>[0]);
      let [clock, way, last] = [0, 0, 0];
      const run = (ms: number, man: typeof place | null, pace: number, page = "fight") => {
        for (let t = 0; t < ms; t += MS) {
          clock += MS;
          way += 0.4 * pace * MS;
          const g = { moving: true, dt: MS, clock, way, speed: 0.4 * pace, rush: 0, pace, scale: 1, rail: 330, page, falls: false, unlaid: 0, view: { left: 0, right: 1728, height: 934 }, standing: man === null ? [] : [{ ...man, row: 520 }] } as unknown as Going;
          cars.draw(g);
          if (man !== null) cars.under(g, man, { ...man, ...boots });
          lay(g);
          const car = cars.root.children[0];
          if (car === undefined) return null;
          expect(car.x, "never back").toBeGreaterThanOrEqual(last - 0.01);
          [last] = [car.x];
        }
        return { x: last, alpha: cars.root.children[0]!.alpha, rail: track.mesh.alpha };
      };
      run(1200, place, 1);
      const gone = run(900, null, stops ? 0.4 : 1)!;
      expect(gone.x).toBeGreaterThan(stops ? 760 : 900);
      expect(gone.alpha).toBe(1);
      expect(gone.rail).toBeCloseTo(0.9, 2);
      // She stands: it rests in the grass with all the rest of the ground. Else it is gone past the page's edge.
      const later = run(6000, null, stops ? 0 : 1);
      if (stops) expect(later).toEqual({ ...gone, rail: expect.closeTo(0.9, 2) });
      else expect([later, last > 1728]).toEqual([null, true]);
      if (!stops) expect(run(1500, null, 1)).toBeNull();
    }
  });

  // Regression (films, 2026-12-24): the rail rose under the Devil as he leapt from it onto the train, and stood in the air.
  it("runs on a rail that stays on the ground, whatever lifts him off it", () => {
    const stands = { ...place, art: "enemy/devil_aboard", row: 520 };
    const on = trackUnder({ standing: [stands], rail: 330 });
    expect(on).toBe(520);
    expect(trackUnder({ standing: [{ ...stands, y: 470 }], rail: 330 })).toBe(on);
    // On his way up to her train he has no place on the ground any more, and no rail is laid under him.
    const { row: _, ...leaps } = { ...stands, y: 380 };
    expect(trackUnder({ standing: [leaps], rail: 330 })).toBe(Number.POSITIVE_INFINITY);
  });

  // Regression (films, 2026-12-24): it stood ready on its rail while the Devil was still in the air.
  it("rolls in empty under one who was thrown, and goes down as he is on it", () => {
    const { step } = stood();
    const comes = step({ x: 700, y: 520, behind: 300 })!;
    expect(comes.x).toBeCloseTo(1004, 0);
    step({ x: 700, y: 520, behind: 300 }, 480);
    const here = step(place)!;
    expect([here.x, here.dip > 0]).toEqual([704, true]);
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

// Regression (a player's look, 2026-12-23): the Rustler stood with 15 px of sky under his boots every turn on a carriage whose
// highest point is a lever or a horn, and had come there over the train with no foot on it.
describe("a foe who comes aboard", () => {
  // The bare flatcar's own picture is another one (art.tsx `paintedId`).
  const LOADS = Object.entries(STANDS.loads).filter(([car]) => car !== "car_empty");
  const BOARDERS = ["rustler", "brand_hand", "tuba", "coyote"];

  it("has his boots on the load, wherever his head clears the run bar", () => {
    for (const [w, h] of SIZES_SEEN)
      for (const kind of BOARDERS)
        for (const [car, under] of LOADS) {
          const foes = [{ uid: 1, kind, place: { at: "aboard", flatcar: 2 } as FoePlace }];
          const l = trainLayout({ size: { w, h } } as Parameters<typeof trainLayout>[0], { flatcars: 3, cars: { "2": car }, foes }, aspectOf);
          const [foe, on] = [l.foes[0]!, l.cars[1]!];
          const sky = on.box.y + under * on.box.h - foe.feet.y;
          expect(sky, `${kind} on ${car} at ${w}x${h}`).toBeLessThan(1);
          if (foe.feet.y - foe.height > l.bar.h + 5) expect(sky, `${kind} on ${car} at ${w}x${h}`).toBeGreaterThan(-1);
        }
  });

  it("goes back from the engine along the train, two steps on it, in order and under the run bar", () => {
    for (const [w, h] of SIZES_SEEN)
      for (const n of [1, 2, 3, 4]) {
        const foes = [{ uid: 1, kind: "rustler", place: { at: "aboard", flatcar: n } as FoePlace }];
        const l = trainLayout({ size: { w, h } } as Parameters<typeof trainLayout>[0], { flatcars: 4, cars: { "1": "car_brace", "2": "car_brace" }, foes }, aspectOf);
        const him = figuresOf(l, foes).find((f) => f.id === "e1")!;
        const way = [...him.climbs!.over, him.feet];
        expect(way.length).toBe(3);
        expect(way.map((p) => p.x)).toEqual(way.map((p) => p.x).sort((a, b) => a - b));
        expect(way[0]!.x, "the tender, behind the cab").toBeGreaterThan(l.engine.box.x + 0.75 * l.engine.box.w);
        for (const p of way) expect(p.y - him.height).toBeGreaterThanOrEqual(l.bar.h);
      }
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
  // Regression (a player's look, 2026-12-25): the shell was not told how wide a foe is drawn and took a dog for a man, so
  // the card that struck him stopped on him and lay over the blow.
  it("has for the shell the box he is drawn in, which the card that strikes him stops beside", () => {
    for (const kind of Object.keys(game.content.enemies).filter((k) => k !== HOUSE))
      for (const size of SIZES_SEEN) {
        const him = line([kind], size).figures.find((f) => f.id === "e1")!;
        const box = boxOf(him), wide = him.height * aspectOf(him.art);
        expect(box.w, `${kind} at ${size.join("x")}`).toBeCloseTo(wide, 0);
        expect(box.x + box.w / 2).toBeCloseTo(him.feet.x);
      }
  });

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

/** A kind's picture in a pose as the stage has it, turned to face `faces`: its painted part, its feet and its head, which is taken for the middle third of its top. */
function pictureOf(key: string, pose: string, faces: "left" | "right"): PoseArt {
  const id = key.replace("enemy/", "");
  const { w, h, box } = SIZES[`char.${id}.${pose}`]!;
  const share = art.footAt?.(key, pose) ?? null;
  const feet = share !== null ? share * w : STANDS.feet[id]![pose]!;
  const turned = turnsAbout(art, key, pose, faces);
  const [left, right] = turned ? [w - box[2], w - box[0]] : [box[0], box[2]];
  const third = (right - left) / 3;
  const middle = (box[1] + box[3]) / 2;
  return { texture: Texture.WHITE, status: "picture", width: w, height: h, top: box[1], bottom: box[3], left, right, feetX: turned ? w - feet : feet, headLeft: left + third, headRight: right - third, ends: { left: middle, right: middle }, bands: [] };
}

type Seen = { readonly t: number; readonly pose: string; /** Its painted part's left end and its right, its feet, and how it is turned and leaned. */ readonly from: number; readonly to: number; readonly feet: number; readonly sample: Sample };

/** The first foe on the line as the stage draws it, frame by frame, while `beats` land: each at its time, for so long; `lost`: when she is. */
function filmed(kind: string, size: readonly [number, number], beats: readonly { readonly beat: Beat; readonly t: number; readonly ms: number }[], ms: number, lost?: number): readonly Seen[] {
  const { figures } = line([kind, kind], size);
  const f = figures.find((x) => x.id === "e1")!;
  const view = new ActorView({ ...nightLine.tokens.stage, keyline: null } as StageTokens);
  const inner = view as unknown as { arts: Map<string, PoseArt>; idle: PoseArt };
  for (const pose of stage.poses(f.art)) inner.arts.set(pose, pictureOf(f.art, pose, f.faces as "left" | "right"));
  inner.idle = inner.arts.get("idle")!;
  const own = <T,>(who: string, read: () => T): T | null => (who === "e1" ? read() : null);
  const rig = () => d.rigs.get("e1")!;
  const travel = new Travel();
  const ride = new Ride(travel);
  const bearing = new Bearing();
  let now = 0;
  const d = new Director({
    poses: stage.poses,
    looks: stage.looks,
    pictured: () => true,
    front: (who, pose) => own(who, () => view.front(rig(), pose)),
    back: (who, pose) => own(who, () => view.back(rig(), pose)),
    head: (who, pose) => own(who, () => view.headIn(rig(), pose)),
    sway: (who) => own(who, () => { const c = ride.foe("e1", f.art, f.height, 0); return c === null ? null : travel.leads(bearing.carry(f, c, now, [f]), 1); }),
  });
  d.place({ rect: { x: 0, y: 0, w: size[0], h: size[1] }, backdrop: "", figures, acting: null } as unknown as Parameters<typeof d.place>[0], 0);
  const seen: Seen[] = [];
  const due = [...beats];
  for (now = 0; now < ms; now += 8) {
    if (now === lost) travel.fire(false, false, false);
    travel.step(8);
    while (due.length > 0 && due[0]!.t <= now) {
      const { beat, t, ms: lasts } = due.shift()!;
      d.beat(beat, t, lasts);
      if (beat.beat === "hit" && beat.who === "e1") bearing.struck(beat, f, t);
    }
    const at = d.sampleOf(rig(), now, { now, reduced: false, level: "light" });
    const s = view.inside(rig(), at, d.edgeBehind(rig(), now, at.pose));
    const a = inner.arts.get(s.pose) ?? inner.idle;
    view.draw(rig(), s, { flash: null, ink: null, stone: null, dark: null, splitA: null, splitB: null } as never, null);
    view.root.updateLocalTransform();
    const x = (px: number, py: number) => view.root.localTransform.apply({ x: (px - a.feetX) * view.body.scale.x, y: (py - a.bottom) * view.body.scale.y }).x;
    const ends = [x(a.left, a.ends.left), x(a.headLeft, a.top), x(a.headRight, a.top), x(a.right, a.ends.right)];
    seen.push({ t: now, pose: s.pose, from: Math.min(...ends), to: Math.max(...ends), feet: s.x, sample: s });
    bearing.saw("e1", s.x, s.y);
  }
  return seen;
}
const struck = (amount: number, t = 200) => ({ beat: { beat: "hit", who: "e1", amount, blocked: false, by: null } as Beat, t, ms: 300 });

// Regression (a player's look, 2026-12-23): struck 24 px from the page's edge, the Milk Train stood half out of the page for
// 170 ms and the Gandy Dancer lost a boot, and the Yard Bull his arm as he came home from his blow. The step in that a
// struck drawing needs ran out while it was still drawn; the rest drawing then came in from where the struck one had its
// head; a man's spring threw his head back out; and a machine's foot was taken for whatever of it reached the rail.
// Regression (2026-12-23): the Rail Gang's car, which has no struck picture, was nowhere for the frame it stood again: its
// lean came back over no time at all, which the shell divided by.
describe("the first foe on the line, struck", () => {
  it("stays whole inside the page, every kind, however hard the blow", () => {
    for (const size of SIZES_SEEN)
      for (const kind of AHEAD)
        for (const amount of [2, 8, 25, 60])
          for (const s of filmed(kind, size, [struck(amount)], 1200)) expect(s.from, `${kind} struck for ${amount} at ${size.join("x")}, ${s.pose} at ${s.t} ms`).toBeGreaterThanOrEqual(0);
  });

  it("stays so as he strikes and comes home", () => {
    const attack: Beat = { beat: "attack", who: "e1", at: ["hero"], hits: 1, swing: "blow", weight: "heavy" };
    const lands: Beat = { beat: "hit", who: "hero", amount: 9, blocked: false, by: null };
    for (const size of SIZES_SEEN)
      for (const kind of AHEAD) for (const s of filmed(kind, size, [{ beat: attack, t: 200, ms: 700 }, { beat: lands, t: 900, ms: 300 }], 2600)) expect(s.from, `${kind} at ${size.join("x")}, ${s.pose} at ${s.t} ms`).toBeGreaterThanOrEqual(0);
  });

  // Regression (a film, 2026-12-24): the stage's edge held the Yard Bull on the page of a lost run while his handcar went on
  // without him, and he was gone from one frame to the next as the page turned.
  it("goes on out of the page as she is lost, every kind that goes at all", () => {
    for (const kind of AHEAD.filter((k) => gaitOf(`enemy/${k}`) !== null)) expect(filmed(kind, SIZES_SEEN[0], [], 1600, 200).at(-1)!.to, kind).toBeLessThan(0);
  });

  // His standing picture upside down would be worse than one that jumps up.
  it("rolls off its back in the picture of it there, never in the one it stands in", () => {
    for (const amount of [2, 8, 25, 60]) {
      const over = filmed("heeler", SIZES_SEEN[0], [struck(amount)], 1200).filter((s) => (s.sample.tall ?? 1) < 0);
      expect(over.length, `struck for ${amount}`).toBeGreaterThan(3);
      expect(new Set(over.map((s) => s.pose))).toEqual(new Set(["hit"]));
    }
  });

  it("gives ground no further than that, and not the way the blow came from but as far as his struck picture needs", () => {
    for (const kind of AHEAD) {
      const seen = filmed(kind, SIZES_SEEN[0], [struck(8)], 1200);
      const rest = seen[0]!.feet;
      const { height } = line([kind, kind]).figures.find((f) => f.id === "e1")!;
      expect(Math.max(...seen.map((s) => Math.abs(s.feet - rest))) / height, kind).toBeLessThan(0.32);
    }
  });
});

// Regression (a player's look, 2026-12-23): the Yard Bull slid 60 px along beside his handcar before he rose at the engine,
// came down 45 px past its end and glided back onto it: his way there and back was laid as steps, and his leap within it.
describe("a man on a handcar, striking", () => {
  // Not the Fence, which strikes nobody.
  const MEN = AHEAD.filter((k) => stage.looks(`enemy/${drawnAs(k)}`).leaps === "springs" && FOES[k as FoeKey].cycle?.some((m) => m.how !== undefined));
  const swing = (hits: number): Beat => ({ beat: "attack", who: "e1", at: ["hero"], hits, swing: "blow", weight: "heavy" });
  const lands: Beat = { beat: "hit", who: "hero", amount: 9, blocked: false, by: null };
  const LANDS_AT = 900;
  const film = (kind: string, size: readonly [number, number]) => filmed(kind, size, [{ beat: swing(1), t: 400, ms: LANDS_AT - 400 }, { beat: lands, t: LANDS_AT, ms: 300 }], 2200);

  it("is every one the game stands on a handcar who strikes", () => {
    expect(MEN.length).toBeGreaterThan(5);
  });

  it("is over his handcar's deck whenever his feet are down, and is at the engine as his blow lands", () => {
    for (const size of [...SIZES_SEEN, [844, 640]] as const)
      for (const kind of MEN) {
        const seen = film(kind, size);
        const { figures } = line([kind, kind], size);
        const [him, hero] = ["e1", "hero"].map((id) => figures.find((f) => f.id === id)!) as [(typeof figures)[number], (typeof figures)[number]];
        const name = `${kind} at ${size.join("x")}`;
        const rest = seen[0]!.sample;
        for (const s of seen) if (rest.y - s.sample.y < 0.02 * him.height) expect(Math.abs(s.feet - rest.x), `${name}, ${s.t} ms`).toBeLessThan(0.12 * him.height);
        const at = seen.find((s) => s.t >= LANDS_AT)!;
        expect(rest.y - at.sample.y, `${name}: up at her`).toBeGreaterThan(0.2 * him.height);
        expect(at.sample.x - rest.x, `${name}: out to her`).toBeGreaterThan(0.5 * (hero.feet.x - him.feet.x) - 0.6 * him.height);
      }
  });

  // Regression (a film, 2026-12-23): the Yard Bull's growl was heard for 120 ms over a man at rest, and one frame of a crouch.
  it("leans back from the start of his attack, where he is heard, until he is off", () => {
    for (const kind of MEN) {
      const seen = film(kind, SIZES_SEEN[0]);
      const rest = seen[0]!.sample;
      const off = seen.find((s) => s.t > 400 && rest.y - s.sample.y > 4)!.t;
      expect(off, kind).toBeGreaterThan(560);
      for (const s of seen) if (s.t >= 500 && s.t < off - 20) expect(Math.abs(s.sample.skew - rest.skew), `${kind}, ${s.t} ms`).toBeGreaterThan(0.04);
    }
  });

  it("comes down on it once, at rest again within 700 ms of his blow, and the deck goes down under him then", () => {
    for (const kind of MEN) {
      const seen = film(kind, SIZES_SEEN[0]);
      const { figures } = line([kind, kind]);
      const f = figures.find((x) => x.id === "e1")!;
      const rest = seen[0]!.sample;
      const cars = new Handcars({ plank: Texture.WHITE, lamp: Texture.WHITE, flange: Texture.WHITE, silver: Texture.WHITE });
      const place = { id: "e1", art: f.art, x: f.feet.x, y: f.feet.y, w: 110, h: f.height, turn: 0 };
      const landed: number[] = [];
      let up = false;
      for (const [i, s] of seen.entries()) {
        const g = { moving: true, dt: 8, clock: s.t, way: 0.4 * s.t, speed: 0.4, pace: 1, scale: 1, rail: 330, page: "fight", view: { left: 0, right: 1728, height: 934 }, standing: [place] } as unknown as Going;
        cars.draw(g);
        cars.under(g, place, { x: s.sample.x, y: s.sample.y + f.feet.y - rest.y, boots: 0, span: 40 });
        const down = rest.y - s.sample.y < 0.04 * f.height;
        if (down && up) {
          landed.push(s.t);
          expect(cars.root.children[0]!.children[0]!.y, `${kind}: the deck as he lands, frame ${i}`).toBeGreaterThan(4);
        }
        up = !down;
      }
      expect(landed.length, kind).toBe(1);
      expect(landed[0]! - LANDS_AT, kind).toBeLessThan(560);
      const still = seen.findLast((s) => Math.abs(s.feet - rest.x) > 6)!;
      expect(still.t - LANDS_AT, kind).toBeLessThan(700);
    }
  });
});

describe("a machine on its rail", () => {
  const MACHINES = AHEAD.filter((k) => k !== HOUSE && stage.looks(`enemy/${drawnAs(k)}`).rigid === true);

  it("is a Milk Train, a Rail Gang's car, a Slag Ladle, a Turntable or a Town's model", () => {
    expect(MACHINES.map(drawnAs).sort()).toEqual(["milk_train", "rail_gang", "slag_ladle", "town_model", "turntable"]);
  });

  it("rocks on its hind wheels as it is struck, no more than 5 degrees and never nose down, and stands again in half a second", () => {
    for (const kind of MACHINES) {
      const seen = filmed(kind, SIZES_SEEN[0], [struck(8)], 1200);
      const tipped = seen.map((s) => -s.sample.rotation * (180 / Math.PI));
      expect(Math.max(...tipped), kind).toBeGreaterThan(3);
      expect(Math.max(...tipped), kind).toBeLessThan(5);
      expect(Math.min(...tipped), kind).toBeGreaterThan(-0.6);
      const last = seen.findLast((_, i) => tipped[i]! > 0.6)!;
      expect(last.t - 200, kind).toBeLessThan(600);
    }
  });

  it("keeps its hind wheels where they stood from its rest picture into the one it is struck in", () => {
    for (const kind of MACHINES.filter((k) => stage.poses(`enemy/${drawnAs(k)}`).includes("hit"))) {
      const id = drawnAs(kind);
      const hind = (pose: string): number => {
        const p = pictureOf(`enemy/${id}`, pose, "right");
        const { w: wide, box } = SIZES[`char.${id}.${pose}`]!;
        const turned = turnsAbout(art, `enemy/${id}`, pose, "right");
        const at = STANDS.wheels[id]![pose]!.filter((w) => w[2]! < 0.22 * (box[3] - box[1])).map((w) => (turned ? wide - w[0]! : w[0]!));
        return Math.min(...at) - p.feetX;
      };
      expect(hind("hit"), kind).toBeCloseTo(hind("idle"), 0);
    }
  });
});

describe("a foe's three pictures", () => {
  const POSES = ["attack", "hit"] as const;
  const boxOf = (id: string, pose: string) => SIZES[`char.${id}.${pose}`]?.box;
  const FOES = [...new Set(Object.keys(game.content.enemies).map(drawnAs))].filter((id) => POSES.every((p) => boxOf(id, p) !== undefined));

  it("stand on one ground, every foe's", () => {
    expect(FOES.length).toBeGreaterThan(40);
    for (const id of FOES)
      for (const pose of POSES) {
        if (id === "vulture" && pose === "hit") continue; // in the air: its tail hangs down as it is struck
        const [rest, at] = [boxOf(id, "idle")!, boxOf(id, pose)!];
        expect(SIZES[`char.${id}.${pose}`], `${id} ${pose}`).toMatchObject({ w: SIZES[`char.${id}.idle`]!.w, h: SIZES[`char.${id}.idle`]!.h });
        expect(Math.abs(at[3] - rest[3]) / (rest[3] - rest[1]), `${id} ${pose}`).toBeLessThan(0.03);
      }
  });

  it("are of one size: a machine seen from the side has as large a wheel in all three", () => {
    for (const id of ["company_town", "gun_car", "hangman", "her_hook", "hook_car", "mail_engine", "mail_van", "milk_train", "rail_gang"]) {
      const largest = (pose: string): number => Math.max(...STANDS.wheels[id]![pose]!.map((w) => w[2]!));
      for (const pose of POSES) expect(Math.abs(largest(pose) / largest("idle") - 1), `${id} ${pose}`).toBeLessThan(0.03);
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
