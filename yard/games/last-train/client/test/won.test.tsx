// A fight is won (rail/scenery.ts, beds.ts, heard.ts): she brakes and stands beside who fell last, he comes down once and is
// heard to, and what plays and what rises while she stands says that she does.

import { Container, Sprite, Texture } from "pixi.js";
import { describe, expect, it } from "vitest";
import type { Beat, StageFigure } from "../../../../packages/shell/src/game.ts";
import type { Carry, SceneryView } from "../../../../packages/shell/src/stage/scenery.ts";
import { bedsHere } from "../../audio/beds.ts";
import { BEAT as JOINT, ROLL } from "../../audio/roll.ts";
import { SOUNDS } from "../../audio/sounds.ts";
import { STOPS_MS } from "../../audio/voices.ts";
import { SETTLES_MS } from "../arrival.ts";
import { PART, bedsUnder } from "../beds.ts";
import { GOES, arrives } from "../going.ts";
import { FOES, withSound } from "../heard.ts";
import { Arrival } from "../rail/arrival.ts";
import { Down, Lands } from "../rail/down.ts";
import { Funnels, MOUTHS } from "../rail/funnels.ts";
import LIES from "../rail/lies.json" with { type: "json" };
import LOOSE from "../rail/loose.json" with { type: "json" };
import { cutOf, looseOf } from "../rail/loose.ts";
import type { Going, Standing } from "../rail/parts.ts";
import { CRUISE, HARD } from "../rail/parts.ts";
import { BOOT_HEARD, HALTS_HEARD, POST_HEARD, WINS, landsHeard } from "../rail/says.ts";
import { Skid } from "../rail/skid.ts";
import type { SmokeAtlas } from "../rail/smoke-atlas.ts";
import { BEAT, Flow } from "../rail/smoke.ts";
import { Travel } from "../rail/travel.ts";
import { hand } from "../touch.ts";

/** What the smoke is told of a train that goes as `t` does. */
const told = (t: Travel, dt: number) => ({ moving: true, way: t.way, dt, rolls: Math.min(1, Math.abs(t.pace)), idles: t.idles });

describe("she stands beside what a fight paid", () => {
  // Regression (a player's look, 2026-12-24): she stood, and her wheels went on clicking under the page.
  it("and is heard to stand: her steam, no wheel, and near her end the same bell over that", () => {
    for (const part of [0, PART.fire, PART.low]) expect(bedsUnder("reward", { act: 1, boss: false, part })[0]).toBe("roll.stands");
    const [near, rests] = [bedsUnder("fight", { act: 1, boss: false, part: PART.low }), bedsUnder("reward", { act: 1, boss: false, part: PART.low })].map((beds) => beds.at(-1)!);
    const all = bedsHere({});
    expect([all[near!], all[rests!]]).toMatchObject([{ layerOf: "roll.near" }, { layerOf: "roll.stands" }]);
  });

  it("with her brakes on for as long as they are heard, from her last pull on", () => {
    const t = new Travel();
    t.load(4);
    t.stand(true, false);
    t.pulls();
    let [since, stood] = [0, 0];
    for (let ms = 0; ms < 3000 && stood === 0; ms += 8) {
      const was = t.pace;
      t.step(8);
      if (since === 0 && t.pace < was) since = ms;
      if (t.stands) stood = ms;
    }
    expect(Math.abs(since - WINS)).toBeLessThanOrEqual(16);
    expect(Math.abs(stood - since - STOPS_MS)).toBeLessThanOrEqual(16);
    expect(hand(() => 0).touch("back", { kind: "control", id: HALTS_HEARD })).toMatchObject({ sound: "train.halts", after: WINS, real: true });
  });
});

// Regression (a player's look, 2026-12-24): the tune of the page before was gone half a second into a fight, and the fight's
// own came in after 915 ms: a hole under every opening.
it("a fight's tune comes in as the one before it goes: on the first joint half a second on", () => {
  const { begins = [0], seconds } = ROLL["roll.near"] as { readonly begins?: readonly number[]; readonly seconds: number };
  for (const at of begins) expect(Math.ceil((at + 0.5) / JOINT - 1e-6) * JOINT - at).toBeLessThan(0.55);
  expect(seconds / JOINT).toBeCloseTo(Math.round(seconds / JOINT), 6);
});

describe("her smoke", () => {
  /** She runs, stands for `stands` ms, and runs again: what `see` has of each frame. */
  function run(see: (t: Travel, flow: Flow) => void, stands: number): void {
    const [t, flow] = [new Travel(), new Flow()];
    const step = (ms: number): void => {
      for (let i = 0; i < ms; i += 16) t.step(16), flow.step(told(t, 16)), see(t, flow);
    };
    step(4000);
    if (stands > 0) t.stand(true, false), step(stands), t.stand(false, false), step(5000);
  }

  it("streams back with the land as she rolls, each puff as far as it is old", () => {
    run((t, flow) => {
      expect(flow.at).toBe(t.way);
      for (const n of [0, 3, 9]) expect(flow.drawn(Math.floor(flow.at / BEAT) - n)).toBeGreaterThanOrEqual(0);
    }, 0);
  });

  // Regression (a player's look, 2026-12-24): all of it went by the land, and hung in the air as she stood.
  it("goes on rising while she stands, and is drawn back no farther; and none of it jumps as she goes on", () => {
    let was = { at: 0, way: 0 };
    let stood = 0;
    run((t, flow) => {
      expect(flow.at - was.at, "never slower than she smokes at a stand").toBeGreaterThan(1);
      if (t.stands) {
        stood++;
        // One that has left since she stood is over the stack.
        if (stood > 200) expect(flow.drawn(Math.floor(flow.at / BEAT))).toBe(0);
      }
      expect(flow.at - was.at).toBeGreaterThanOrEqual(t.way - was.way - 1e-6);
      was = { at: flow.at, way: t.way };
    }, 6000);
    expect(stood).toBeGreaterThan(200);
    // It has gone on for as long as she stood.
    expect(was.at - was.way).toBeGreaterThan(0.1 * 5000);
  });

  it("stands straight over her on a page that opens on her standing, and on one that never moves", () => {
    for (const moving of [true, false]) {
      const flow = new Flow();
      flow.step({ moving, way: moving ? 900 : 0, dt: 0, rolls: 0, idles: moving });
      for (let n = 0; n < 8; n++) expect(flow.drawn(Math.floor(flow.at / BEAT) - n)).toBe(0);
    }
  });

  it("stops where it is with her fire out, and lies still under a picture of her", () => {
    const flow = new Flow();
    flow.step({ moving: true, way: 500, dt: 16, rolls: 1, idles: true });
    flow.step({ moving: true, way: 500, dt: 16, rolls: 0, idles: false });
    expect(flow.at).toBe(500);
    flow.step({ moving: true, way: 500, dt: 16, rolls: 0, idles: true });
    expect(flow.at).toBeGreaterThan(500);
    expect(CRUISE).toBeGreaterThan((flow.at - 500) / 16);
  });
});

describe("who falls last", () => {
  const cue = { t: "event", event: { e: "defeated", enemy: 1 }, within: [] } as never;
  const says = (enemy: string, won: boolean, level = "full"): readonly string[] => {
    const e = { uid: 1, enemy, hp: 0, maxHp: 10 };
    const before = { inner: { run: { hp: 50, maxHp: 80 }, screen: { view: "encounter", case: { id: "" }, enemies: [e] } } };
    const at = { level, view: { inner: { encounter: { enemies: [e] } } }, before, obs: null } as never;
    const beats: readonly Beat[] = [...(won ? [{ beat: "sound", sound: "case.closed" } as const] : []), { beat: "defeat", who: "e1", how: "fall", weight: "medium" }];
    return withSound(cue, at, beats).flatMap((b) => (b.beat === "sound" && b.sound !== "case.closed" ? [b.sound] : []));
  };

  // Regression (a player's look, 2026-12-24): his body was heard to roll off behind the train while he was in the air beside her.
  it("cries as he is thrown, and is heard to land as he lands, by what he is made of", () => {
    expect([says("heeler", false), says("heeler", true), says("heeler", true, "off")]).toEqual([["falls.dog"], ["thrown.dog"], ["falls.dog"]]);
    for (const [foe, { on }] of Object.entries(FOES)) {
      expect(SOUNDS, foe).toHaveProperty([says(foe, true)[0]!]);
      expect(hand(() => 0).touch("back", { kind: "control", id: landsHeard(foe) })?.sound, foe).toBe(on === "iron" ? "lands.iron" : "lands.body");
    }
    expect([BOOT_HEARD, POST_HEARD].map((id) => hand(() => 0).touch("back", { kind: "control", id })?.sound)).toEqual(["lands.boot", "lands.post"]);
  });

  it("lands once, where he comes no lower: not at the top of his flight, nor as he gives", () => {
    const lands = new Lands();
    const heights = [100, 80, 66, 60, 60, 68, 88, 120, 160, 160, 152, 150, 154, 160, 160, 160];
    expect(heights.flatMap((y, i) => (lands.at(y) ? [i] : []))[0]).toBe(9);
  });

  // Regression (a stranger's look, 2026-12-24): the Heeler lay with his four paws cut off along one line, and the Gandy
  // Dancer's rose stood in the air over him: the top of a drawing was left out, or nothing of it.
  it("lies there without what flew off him, and with all the rest of him", () => {
    expect(Object.keys(LOOSE).sort()).toEqual(["fence_rider", "gandy_dancer", "heeler", "outrider", "outrider_white", "outrider_yellow"]);
    for (const foe of Object.keys(LOOSE)) {
      const cut = cutOf(foe)!;
      expect(cut.length, foe).toBeGreaterThan(6);
      expect(cut.every((n) => n > -0.1 && n < 1.1), foe).toBe(true);
      // Regression (films, 2026-12-24): the rim round it stood in the air over him by itself, whole on a phone. It is 1.6 px
      // wide on every page, and soft, and he is drawn there at a tenth of his picture.
      const { of, h } = looseOf(foe)!;
      const topOf = (at: readonly number[]): number => Math.min(...at.filter((_, i) => i % 2 === 1));
      expect(topOf(of) - topOf(cut) * h, foe).toBeGreaterThan(28);
      const [xs, ys] = [0, 1].map((odd) => cut.filter((_, i) => i % 2 === odd)) as [number[], number[]];
      // An outline about one thing, not a strip of the drawing.
      expect(Math.max(...xs) - Math.min(...xs), foe).toBeLessThan(0.75);
      expect(LIES, foe).toHaveProperty(foe);
    }
    expect(cutOf("vulture")).toBeUndefined();
  });

  // Regression (a stranger's film, 2026-12-25): an Outrider still leans back from the blow in the first picture of his fall,
  // and his hat came off 22 px beside the one painted over his head: the page had two.
  it("loses what flies off him from where it is painted, however he leans as he is thrown", () => {
    for (const foe of Object.keys(LOOSE)) {
      for (const faces of ["left", "right"] as const) {
        const f = { id: "e1", art: `enemy/${foe}`, faces, feet: { x: 1376, y: 600 }, lies: { turn: 0, from: -0.5, to: 0.5, foot: 0.1 } } as unknown as StageFigure;
        /** The thing in the first picture of his fall, and his drawing as he leans in it. */
        const first = (lean: number) => {
          const [root, body, down] = [new Container(), new Container(), new Down({ load: () => Promise.resolve(), of: () => null } as never)];
          root.addChild(body);
          root.position.set(1376, 600);
          root.skew.x = -lean;
          body.pivot.set(600, 800);
          body.scale.set(0.3);
          down.place(f, true, 500);
          down.draw(f, root, body, { w: 1500, h: 860 }, 600, null, 500, true);
          return { thing: down.root.children.find((c) => c instanceof Sprite)!.position, body };
        };
        const [straight, leans] = [first(0), first(0.1)];
        const painted = leans.body.toGlobal(straight.body.toLocal(straight.thing));
        expect([leans.thing.x, leans.thing.y].map(Math.round), `${foe}, ${faces}`).toEqual([painted.x, painted.y].map(Math.round));
        expect(Math.abs(leans.thing.x - straight.thing.x), foe).toBeGreaterThan(10);
      }
    }
  });

  /** She brakes beside one thrown `way` px, at `at` ms and down at `lands`: he and the ground at his row, each 10 ms. */
  function falls(way: number, lands: number, at = 10, by = 1.1) {
    const t = new Travel();
    t.load(4);
    t.stand(true, false);
    t.pulls();
    const skid = new Skid(way);
    const seen: { readonly t: number; readonly off: number; readonly left: number; readonly ploughed: number; readonly down: boolean }[] = [];
    for (let ms = 10; ms < 3500; ms += 10) {
      t.step(10);
      skid.step(ms, { at, lands }, t.toRest * by, (on) => t.toRestIn(on) * by);
      seen.push({ t: ms, off: skid.off, left: t.toRest * by, ploughed: skid.ploughed, down: skid.down });
    }
    return seen;
  }

  // Regression (a stranger's look, 2026-12-24): the ground was at its fastest as he landed and ran on 550 px under him as he
  // lay, with nothing to show for it: a body that slid on glass.
  it("ploughs to a stand: the ground takes him along more and more, and they rest together", () => {
    // The Heeler comes down as her brakes go on, a heavier one a little after that.
    for (const [way, lands] of [[-60, 420], [0, 420], [140, 420], [40, 510]] as const) {
      const seen = falls(way, lands);
      const landed = seen.findIndex((s) => s.down);
      expect(seen[landed]!.t).toBeGreaterThanOrEqual(lands);
      // In the air and on the ground he never jumps, whatever the frame.
      for (const [i, s] of seen.slice(1).entries()) expect(Math.abs(s.off - seen[i]!.off), `${way}, ${s.t} ms`).toBeLessThan(20);
      const down = seen.slice(landed);
      // What ran under him is what his furrow is long, and it only grows.
      for (const [i, s] of down.slice(1).entries()) expect(s.ploughed, `${way}, ${s.t} ms`).toBeGreaterThanOrEqual(down[i]!.ploughed - 1e-6);
      const { ploughed, off, left } = seen.at(-1)!;
      expect([off, left], `${way}`).toEqual([0, 0]);
      expect(ploughed, `${way}`).toBeGreaterThan(25);
      expect(ploughed, `${way}`).toBeLessThan(260);
      // Slower and slower under him: the last quarter of the time has next to nothing of it.
      const stood = down.findIndex((s) => s.left === 0);
      expect(down[Math.round(0.75 * stood)]!.ploughed / ploughed, `${way}`).toBeGreaterThan(0.85);
    }
  });

  it("and lies as far on with the ground at once where a press ends the wait", () => {
    const skid = new Skid(100);
    skid.step(400, { at: 340, lands: 900 }, 300, () => 200);
    skid.snap();
    skid.step(410, { at: 340, lands: 900 }, 290, () => 200);
    expect([skid.down, skid.off, skid.ploughed]).toEqual([true, 290, 0]);
  });

  // Regression (the same look): she put on a highball's speed before she braked, though there was no wreck to leave behind.
  it("she only pulls harder than a run where a wreck has to go by", () => {
    const top = (least: number): number => {
      const t = new Travel();
      t.load(4);
      t.stand(true, false);
      t.pulls(least);
      let most = 0;
      for (let ms = 0; ms < 3000; ms += 8) (t.step(8), (most = Math.max(most, t.pace)));
      return most;
    };
    expect(top(0)).toBeLessThan(0.75 * HARD);
    expect(top(900)).toBeGreaterThan(0.9 * HARD);
  });
});

// Regression (a stranger's look, 2026-12-24): the car with the prizes was not there, 620 px in on the next picture, and crept
// on from there for a quarter of a second; and it was heard to roll in after that.
describe("the car with what a fight paid", () => {
  /** How far a bezier's value is at `u` of its time. */
  const eased = (easing: string, u: number): number => {
    const [x1, y1, x2, y2] = easing.match(/[\d.]+/g)!.map(Number) as [number, number, number, number];
    const at = (a: number, b: number, s: number): number => 3 * a * s * (1 - s) ** 2 + 3 * b * s ** 2 * (1 - s) + s ** 3;
    let [lo, hi] = [0, 1];
    for (let i = 0; i < 40; i++) at(x1, x2, (lo + hi) / 2) < u ? (lo = (lo + hi) / 2) : (hi = (lo + hi) / 2);
    return at(y1, y2, lo);
  };

  it("rolls in on its brakes, and can be taken from no later than before", () => {
    for (const pace of [1, 0.5]) {
      const car = arrives(0, { along: true, waits: GOES.after }, pace);
      expect(car.brakes).toBe(true);
      expect(car.seen).toBeCloseTo((GOES.after + 0.4 * GOES.runs) * pace, 6);
      expect(car.delay).toBeGreaterThan(0);
      // Seen, it has its last few steps to go; and no two pictures are a third of the page apart.
      expect(eased(car.easing, (car.seen - car.delay) / car.duration)).toBeGreaterThan(0.93);
      const n = Math.round((60 * car.duration) / 1000);
      const steps = Array.from({ length: n }, (_, i) => eased(car.easing, (i + 1) / n) - eased(car.easing, i / n));
      if (pace === 1) expect(Math.max(...steps)).toBeLessThan(0.08);
      for (const [i, s] of steps.slice(1).entries()) expect(s, `picture ${i + 1}`).toBeLessThanOrEqual(steps[i]! + 1e-3);
    }
  });

  it("comes as it did where a page follows a page", () => {
    expect(arrives(1, { along: true, waits: 0 }, 1)).toMatchObject({ delay: GOES.apart, duration: GOES.runs, brakes: false });
    expect(arrives(1, { along: false, waits: GOES.after }, 1)).toMatchObject({ delay: GOES.after + GOES.apart, duration: GOES.rises, brakes: false });
  });
});

// Regression (a stranger's look, 2026-12-24): the cloud the Riverboat Queen came out of broke off as the hand was dealt, and
// her two funnels were cold for the whole of her fight.
describe("the Riverboat Queen's funnels", () => {
  const she: Standing = { id: "e1", art: "enemy/riverboat_queen", x: 900, y: 700, w: 640, h: 380, turn: 0 };
  const rolls = [Texture.WHITE, Texture.WHITE, Texture.WHITE];
  const atlas = { soot: Texture.WHITE, smoke: { 1: rolls, 2: rolls, 3: rolls } } as unknown as SmokeAtlas;
  function sails(first: { readonly moving: boolean; readonly comes: boolean }) {
    const f = new Funnels(atlas);
    let way = 0;
    const step = (boat: Standing | null, ms: number, by: { readonly comes?: boolean; readonly pace?: number; readonly moving?: boolean } = {}) => {
      const { comes = false, pace = 1, moving = true } = by;
      for (let t = 0; t < ms; t += 16) {
        way += moving ? CRUISE * pace * 16 : 0;
        f.draw({ moving, dt: 16, way: moving ? way : 0, idles: true, scale: 0.6, rail: 330, act: 2, view: { left: 0, right: 1728, height: 934 } } as unknown as Going, boat, comes);
      }
      return f.front.children.filter((p) => p.scale.x !== 0 && p.alpha > 0.02);
    };
    const seen = step(she, 16, first);
    return { step, seen };
  }
  /** How near the nearest puff is to each mouth, px. */
  const near = (seen: readonly { readonly x: number; readonly y: number }[]): readonly number[] => MOUTHS.map(([along, up]) => Math.min(...seen.map((p) => Math.hypot(p.x - she.x - along * she.w, p.y - she.y + up * she.h))));

  it("smoke for as long as she keeps up, both of them, back over the land", () => {
    const { step, seen } = sails({ moving: true, comes: true });
    expect(seen).toEqual([]);
    expect(step(she, 3000, { comes: true })).toEqual([]);
    for (const ms of [400, 5000, 60_000]) {
      const smoke = step(she, ms);
      for (const [i, d] of near(smoke).entries()) expect(d, `funnel ${i}, after ${ms} ms more`).toBeLessThan(70);
    }
    const smoke = step(she, 16);
    expect(Math.max(...smoke.map((p) => p.x))).toBeGreaterThan(she.x + 180);
    // Thin: what stands on the last cars is read through it.
    expect(Math.max(...smoke.map((p) => p.alpha))).toBeLessThan(0.6);
  });

  // Regression (a film, 2026-12-24): the scene lets go of her a moment before she is level. Her cloud faded there and then,
  // and her funnels stood cold for half a second as the hand was dealt.
  it("take over from the cloud she came in without a hole", () => {
    const [a, f] = [new Arrival(atlas), new Funnels(atlas)];
    const foe = { id: she.id, art: she.art, feet: { x: she.x, y: she.y }, height: she.h };
    const [ms, seen] = [4000, [] as number[]];
    a.place("boat", [{ ...foe, comes: ms - SETTLES_MS } as unknown as StageFigure], { left: 0, right: 1728 } as SceneryView, 0, true);
    for (let t = 16; t < 1.5 * ms; t += 16) {
      if (t > 0.9 * ms) a.place("boat", [foe as unknown as StageFigure], { left: 0, right: 1728 } as SceneryView, t, true);
      const g = { moving: true, dt: 16, way: CRUISE * t, idles: true, scale: 0.6, speed: CRUISE, rail: 330, act: 2, view: { left: 0, right: 1728, height: 934 } } as unknown as Going;
      const boat = { ...she, x: she.x + a.carry({ dx: 0, dy: 0, turn: 0 } as Carry, t).dx };
      a.draw(g, 934, t, boat);
      f.draw(g, boat, a.clouds(boat.id, t));
      const smoke = [...a.front.children, ...f.front.children].filter((p) => p.scale.x !== 0 && p.alpha > 0.15);
      if (t > 0.7 * ms) seen.push(Math.min(...MOUTHS.map(([along, up]) => Math.min(...smoke.map((p) => Math.hypot(p.x - boat.x - along * boat.w, p.y - boat.y + up * boat.h))))));
    }
    expect(Math.max(...seen)).toBeLessThan(75);
  });

  it("have smoked all along on a page that opens on her, and hang so where nothing moves", () => {
    expect(sails({ moving: true, comes: false }).seen.length).toBeGreaterThan(12);
    const { step, seen } = sails({ moving: false, comes: false });
    expect(seen.length).toBeGreaterThan(12);
    const at = seen.map((p) => [p.x, p.y]);
    expect(step(she, 500, { moving: false }).map((p) => [p.x, p.y])).toEqual(at);
    for (const d of near(seen)) expect(d).toBeLessThan(70);
  });

  it("give no more as she falls, and what is in the air goes up and is gone by itself, though the train stands", () => {
    const { step } = sails({ moving: true, comes: false });
    const before = step(she, 2000).length;
    const after = step(null, 200, { pace: 0 });
    expect(after.length).toBeGreaterThan(before / 2);
    expect(step(null, 6000, { pace: 0 })).toEqual([]);
  });
});
