// Dogs and riders on the ground beside the train, as they stand, run home, throw and are heard.

import { Container } from "pixi.js";
import { describe, expect, it } from "vitest";
import type { Beat, StageFigure } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { aspectOf } from "../art.tsx";
import { withSound } from "../heard.ts";
import { trainLayout } from "../layout.tsx";
import { Bearing } from "../rail/bearing.ts";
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
        const { dy, beyond = 0 } = bearing.carry(me, still, 0, [mate, me]);
        bearing.saw("e2", x, 600 + dy);
        // Regression (a stranger's film, 2026-12-25): the stage was not told, and drew him in front, his shadow on the row he had left.
        expect(Math.abs(beyond + dy), `${art} at ${x}: on the ground he is drawn on`).toBeLessThan(1);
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

  // Regression (filmed, 2026-12-25): the second of two on handcars hung over his empty car as he rolled in past the first one's place.
  it("goes round nobody on a handcar", () => {
    const bearing = new Bearing();
    const [first, second] = [dog("e1", 600, "enemy/brand_hand"), dog("e2", 1000, "enemy/brand_hand")];
    for (let x = 1700; x >= 600; x -= 10) {
      bearing.saw(first.id, x, 600);
      expect(bearing.carry(first, still, x, [first, second]).dy, `at ${x}`).toBe(0);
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
