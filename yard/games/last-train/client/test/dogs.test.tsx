// Dogs and riders on the ground beside the train, as they stand, run home, throw and are heard.

import { Container } from "pixi.js";
import { describe, expect, it } from "vitest";
import type { Beat, StageFigure } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { aspectOf } from "../art.tsx";
import { STRENGTH } from "../../content/foes.ts";
import { withSound } from "../heard.ts";
import { trainLayout } from "../layout.tsx";
import { Bearing } from "../rail/bearing.ts";
import { Marks } from "../rail/marks.ts";
import { Ropes } from "../rail/ropes.ts";
import type { Stride } from "../rail/strides.ts";
import type { FoePlace } from "../shape.tsx";

const still = { dx: 0, dy: 0, turn: 0, breathes: false, value: 1 } as const;
const dog = (id: string, x: number, art = "enemy/heeler"): StageFigure => ({ id, art, faces: "left", feet: { x, y: 600 }, height: 220, weight: "medium", kind: "fighter", dark: false });

describe("a pack beside the train", () => {
  // Regression (filmed, 2026-12-23): three hounds stood in one another's legs.
  it("stands three hounds with most of each clear of the next", () => {
    for (const [w, h] of [[1728, 934], [1280, 720]] as const) {
      const foes = [1, 2, 3].map((uid) => ({ uid, kind: "hound", place: { at: "alongside" } as FoePlace }));
      const sized = boxFor({ w, h }, "desk", true);
      if (!sized.ok) throw new Error(`${w}x${h} has no box`);
      const l = trainLayout(sized.box, { flatcars: 5, cars: {}, foes }, aspectOf);
      const [a, b, c] = l.foes;
      for (const [one, next] of [[a!, b!], [b!, c!]] as const) expect((next.feet.x - one.feet.x) / one.box.w, `at ${w}`).toBeGreaterThan(0.6);
    }
  });

  // Regression (filmed, 2026-12-23): one running home went through its mates 40 px in front of them, all in one heap.
  it("goes home behind whoever stands in its way and clear over him, and straight at its own place", () => {
    for (const art of ["enemy/heeler", "enemy/outrider"]) {
      const bearing = new Bearing();
      const [me, mate] = [dog("e2", 1000, art), dog("e1", 600, art)];
      const at = (x: number): number => {
        bearing.saw("e2", x, 600 + (bearing.carry(me, still, 0, [mate, me]).dy ?? 0));
        return bearing.carry(me, still, 0, [mate, me]).dy;
      };
      bearing.saw("e2", 600, 600);
      expect(at(600), art).toBeLessThan(-0.4 * mate.height);
      expect(at(1000), art).toBeCloseTo(0, 5);
      let was = at(300);
      for (let x = 300; x <= 1000; x += 5) {
        const is = at(x);
        expect(is, `${art} at ${x}: never nearer the eye than he is`).toBeLessThanOrEqual(0);
        expect(Math.abs(is - was), `${art} at ${x}: no jump`).toBeLessThan(12);
        was = is;
      }
    }
  });

  // Regression (filmed, 2026-12-25): one that let go of her hung over its mates in one stretched picture all the way home,
  // and nobody heard it land.
  it("comes down behind its mate on the ground it runs home on, once, on its forefeet, its nose first", () => {
    const bearing = new Bearing();
    const [me, mate] = [dog("e2", 1000), dog("e1", 600)];
    const H = me.height;
    /** Up at her for 400 ms, there for 100, and down again in 300 as it goes home in 800. */
    const up = (t: number): number => H * (t < 400 ? 1.4 * (t / 400) : t < 500 ? 1.4 : Math.max(0, 1.4 * (1 - ((t - 500) / 300) ** 2)));
    const x = (t: number): number => (t < 400 ? 1000 - t : t < 500 ? 600 : Math.min(1000, 600 + (t - 500) / 2));
    const down: number[] = [], noses: { readonly t: number; readonly nose: number }[] = [];
    bearing.strikes(me.id, 0);
    let ran = 0;
    for (let t = 8; t < 2000; t += 8) {
      const { dy, turn } = bearing.carry(me, still, t, [mate, me]);
      const y = me.feet.y - up(t) + dy;
      bearing.saw(me.id, x(t), y);
      const lift = Math.max(0, me.feet.y - bearing.lane(me.id) - y);
      noses.push({ t, nose: turn });
      if (bearing.comesDown(me, lift, t, true)) {
        down.push(t);
        expect(bearing.lane(me.id), "behind him").toBeGreaterThan(0.2 * H);
        expect(bearing.trips(me.id, t + 50)).toBeGreaterThan(0.1);
      }
      if (down.length > 0 && bearing.lane(me.id) > 0) {
        ran += 8;
        expect(lift, `on that ground at ${t}`).toBeLessThan(0.1 * H);
      }
    }
    expect(down).toHaveLength(1);
    expect(down[0]).toBeLessThan(800);
    expect(ran, "ms it runs behind him").toBeGreaterThan(100);
    expect(Math.max(...noses.filter((n) => n.t < 400).map((n) => n.nose)), "up").toBeGreaterThan(0.08);
    expect(Math.min(...noses.filter((n) => n.t > 500).map((n) => n.nose)), "down").toBeLessThan(-0.08);
    expect(noses.at(-1)!.nose).toBeCloseTo(0, 3);
    expect(bearing.trips(me.id, 2000)).toBe(0);
  });

  // Regression (filmed, 2026-12-25): the fist was heard while he who had won it was still in the air on his way home.
  it("is heard to grow stronger as it is home and draws itself up, and at once where it has no ground to do it on", () => {
    const bearing = new Bearing();
    const me = dog("e1", 1000);
    let heard = 0;
    const gains = (): void => bearing.gains(me.id, STRENGTH, 1, () => null, new Marks(), 1, () => heard++);
    bearing.saw(me.id, 600, 600);
    gains();
    for (const [x, n] of [[600, 0], [900, 0], [990, 1], [1000, 1]] as const) {
      bearing.saw(me.id, x, 600);
      bearing.frame(0, x, [me]);
      bearing.carry(me, still, x, [me]);
      expect(heard, `at ${x}`).toBe(n);
    }
    gains();
    bearing.frame(0, 2000, []);
    expect(heard, "on a carriage").toBe(2);
  });

  it("has the cue leave a foe's own growing stronger to its picture, but for a page that stands still, and hers said at once", () => {
    const strong = (who: string, level: string) => withSound({ t: "event", event: { e: "status" } as never, within: [] }, { view: { boarders: {} }, before: null, obs: null, level } as never, [{ beat: "status", who, glyph: STRENGTH, delta: 1 } as Beat]).filter((b) => b.beat === "sound" && b.sound === "mark.strong").length;
    expect([strong("e1", "light"), strong("e1", "off"), strong("hero", "light")]).toEqual([0, 1, 1]);
  });

  // Regression (a film, 2026-12-23): the Hangman went on past a train he had beaten, and his crane rose off the rail to go
  // round the place where he had stood.
  it("goes round nobody while all of them go on ahead together", () => {
    const bearing = new Bearing();
    const [he, his] = [dog("e1", 600, "enemy/hangman"), dog("e2", 1000, "enemy/hook_car")];
    for (let on = 0; on <= 900; on += 10) {
      bearing.saw("e2", 1000 - on, 600, on);
      expect(bearing.carry(his, still, 0, [he, his]).dy, `${on} px on`).toBe(0);
    }
  });

  // Regression (filmed, 2026-12-23): three hounds howled with one voice.
  it("howls with three throats, each his own the whole fight", () => {
    const enemies = [4, 5, 6].map((uid) => ({ uid, enemy: "hound", intent: null }));
    const obs = { inner: { run: { hp: 80, maxHp: 80 }, screen: { view: "encounter", enemies } } };
    const howl = (who: string) => {
      const beats: readonly Beat[] = [{ beat: "turn", who } as Beat, { beat: "attack", who, at: ["cow"], hits: 1, swing: "bite", weight: "medium" } as Beat];
      return withSound({ t: "event", event: { e: "words" } as never, within: [] }, { view: null, before: obs, obs: null } as never, beats).find((b) => b.beat === "sound" && b.sound === "voice.hound") as { rate: number; gain: number };
    };
    const rates = ["e4", "e5", "e6"].map((who) => howl(who).rate);
    expect(new Set(rates).size).toBe(3);
    expect(howl("e4").rate).toBe(rates[0]);
  });
});

describe("a rope thrown", () => {
  const row = { of: [100, 100], wide: 100, tall: 100, px: 1, cuts: [], hand: [10, 10], fist: [5, 20] } as unknown as Stride;
  // Regression (filmed, 2026-12-23): an Outrider's loop was in the air for one drawing and touched nothing.
  it("is over his head until it leaves his hand, round what it hits as the blow lands, held there, and in his hand again", () => {
    const ropes = new Ropes();
    const layer = new Container();
    layer.position.set(900, 500);
    new Container().addChild(ropes.root, layer);
    ropes.throw("e1", 1000, 1400, 1, () => ({ x: 300, y: 200 }), 1);
    const drawn = (t: number): { readonly left: number; readonly right: number } | null => {
      ropes.clean();
      ropes.draw("e1", t, layer, "attack", row);
      const b = ropes.root.getLocalBounds();
      return b.width === 0 ? null : { left: b.minX, right: b.maxX };
    };
    expect(ropes.loop("e1", 900)).toBeUndefined();
    expect(ropes.loop("e1", 1100)!.turn, "back over his shoulder").toBeGreaterThan(0);
    expect(drawn(1100)).toBeNull();
    for (const t of [1400, 1480, 1560]) {
      expect(ropes.loop("e1", t), `out of his hand at ${t}`).toBeNull();
      expect(drawn(t)!.left, `round it at ${t}`).toBeLessThan(300);
      expect(drawn(t)!.right, "to his hand").toBeGreaterThan(900);
    }
    expect(drawn(1800)).toBeNull();
    expect(ropes.loop("e1", 1800)).toEqual({ turn: 0, wide: expect.any(Number), high: expect.any(Number) });
    expect(ropes.loop("e1", 2200), "swung again").toMatchObject({ wide: 1, high: 1 });
    expect(ropes.loop("e1", 2201)).toBeUndefined();
  });
});
