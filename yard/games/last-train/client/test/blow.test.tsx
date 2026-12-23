import { describe, expect, it } from "vitest";
import { blowOf } from "../rail/blow.ts";
import { plateCount } from "../rail/plates.ts";
import { projectileFamilyOf, shotDestination, shotWindow } from "../rail/strike.ts";
import { COUPLE_LAND_MS, COUPLE_SETTLE_MS } from "../rail/ride.ts";
import { hookCarriageTop, Lost } from "../rail/lost.ts";
import { Plates } from "../rail/plates.ts";
import { Container, Graphics, Sprite, Texture } from "pixi.js";
import { Couplings } from "../rail/couple.ts";

describe("visible blow steps", () => {
  it("uses the four damage steps and makes a scratch a nudge", () => {
    expect(blowOf(2)).toMatchObject({ kind: "scratch", nudge: true, force: 0 });
    expect(blowOf(6)).toMatchObject({ kind: "hit", nudge: false, force: 0 });
    expect(blowOf(14).force).toBeLessThanOrEqual(0.1);
    expect(blowOf(15).force).toBeGreaterThanOrEqual(0.3);
    expect(blowOf(30)).toMatchObject({ kind: "crushing", force: 0.6 });
    expect(blowOf(2, true).kind).toBe("hit");
    expect(blowOf(9).throw).toBeCloseTo(14, 0);
    expect(blowOf(25).throw).toBeCloseTo(26, 0);
    expect(blowOf(60).throw).toBeCloseTo(40, 0);
    expect(blowOf(60).throw / blowOf(6).throw).toBeGreaterThan(2.9);
  });

  it("keeps the shot's arrival on the attack's contact at every replay pace", () => {
    for (const pace of [1, 2, 4, 3.6]) {
      const lead = 100 / pace;
      const at = 1200 / pace;
      const w = shotWindow(at, lead);
      expect(w.land).toBe(at + lead);
      expect(w.land - w.launch).toBeCloseTo(Math.min(90, lead), 10);
    }
  });

  it("routes projectile shapes by card kind", () => {
    expect([projectileFamilyOf("steam_hammer"), projectileFamilyOf("buckshot"), projectileFamilyOf("unknown")]).toEqual(["steam", "shot", "slug"]);
  });

  it("ends a shot at its contact star", () => {
    expect(shotDestination({ id: "car:1", art: "car_headbutt", x: 400, y: 350, w: 180, h: 120, turn: 0 }, { id: "foe:1", art: "enemy/heeler", x: 900, y: 360, w: 260, h: 200, turn: 0 })).toEqual({ x: 770, y: 260 });
  });

  it("keeps a coupling's landing on the clank inside its 210 ms window", () => {
    expect(COUPLE_LAND_MS).toBe(70);
    expect(COUPLE_SETTLE_MS).toBe(210);
    expect(COUPLE_LAND_MS).toBeLessThan(COUPLE_SETTLE_MS);
  });

  it("puts one visible Block plate over each five points, up to six", () => {
    expect([0, 1, 5, 6, 25, 26, 30, 31, 80].map(plateCount)).toEqual([0, 1, 1, 2, 5, 6, 6, 6, 6]);
  });

  it("draws the standing plates and the sparks from a held Block hit", () => {
    const art = { width: 1500, height: 500, feetX: 760, bottom: 500, left: 0, right: 1500, top: 0, texture: undefined } as never;
    const outlines = { of: () => ({ art }) } as never;
    const plates = new Plates(outlines);
    const layer = new Container();
    plates.setBlock(20);
    plates.frameAt(200, true, { id: "engine", art: "engine", x: 700, y: 400, w: 500, h: 170, turn: 0 });
    plates.dress(layer, { art: "engine", pose: "idle", w: 500 });
    const front = plates.front.children[0] as Container;
    const standing = layer.children[0] as Container;
    expect(standing.visible).toBe(true);
    // The layer is the engine's drawing from its top left corner: the plates are placed in the painting's own pixels there.
    expect([standing.position.x, standing.position.y]).toEqual([0, 0]);
    expect(standing.scale.x).toBeCloseTo(front.scale.x);
    expect(front.position.x).toBeGreaterThan(400);
    expect(front.position.y).toBeGreaterThan(0);
    expect(standing.children.filter((child) => child.visible)).toHaveLength(4);
    expect((standing.children[0] as Graphics).position.x).toBe(722);
    expect((standing.children[0] as Graphics).position.y).toBe(269);
    plates.hit(300, 10, true);
    plates.frameAt(300, true, { id: "engine", art: "engine", x: 700, y: 400, w: 500, h: 170, turn: 0 });
    plates.dress(layer, { art: "engine", pose: "idle", w: 500 });
    expect(front.visible).toBe(true);
    expect(standing.children.filter((child) => child.visible)).toHaveLength(4);
    expect(front.children.filter((child) => child.visible)).toHaveLength(8);
    plates.destroy();
  });

  it("places every standing plate from frameAt, including a small gain", () => {
    const art = { width: 1500, height: 500, feetX: 760, bottom: 500, left: 0, right: 1500, top: 0, texture: Texture.WHITE } as never;
    const outlines = { of: () => ({ art }) } as never;
    const plates = new Plates(outlines);
    const engine = { id: "engine", art: "engine", x: 700, y: 400, w: 500, h: 170, turn: 0 } as const;
    const front = plates.front.children[0] as Container;
    const layer = new Container();
    for (const [block, count] of [[2, 1], [10, 2], [15, 3]] as const) {
      plates.setBlock(block);
      plates.frameAt(block * 10, true, engine);
      plates.dress(layer, { art: "engine", pose: "idle", w: 500 });
      expect(layer.children[0]!.visible).toBe(true);
      expect((layer.children[0] as Container).children.filter((child) => child.visible)).toHaveLength(count);
    }
    plates.destroy();
  });

  it("lets the carriage down onto a flatcar that stays on the rail, and strikes no spark before it lands", () => {
    const art = { width: 100, height: 100, feetX: 50, bottom: 100, left: 0, right: 100, top: 0, texture: Texture.WHITE } as never;
    const couplings = new Couplings({ of: () => ({ art }) } as never);
    const flat = { id: "car:1", art: "car_flat", x: 500, y: 500, w: 110, h: 30, turn: 0 };
    const whole = { ...flat, art: "car_headbutt", w: 180, h: 120 };
    couplings.start("car:1", 0, flat, "car_headbutt");
    const going = (stage: number, standing: typeof flat) => ({ moving: true, stage, clock: stage, dt: 33, stride: 0, way: 0, speed: 0, pace: 1, rush: 0, scale: 1, rail: 500, view: { left: 0, right: 1440, height: 900 }, page: "fight" as const, act: 1 as const, heat: 0, fire: 0, night: 0, engine: { id: "engine", art: "engine", x: 0, y: 500, w: 200, h: 100, turn: 0 }, standing: [standing] });
    const [empty, carriage, , , spark] = (couplings.front.children[0] as Container).children as [Container, Container, Container, Container, Container];
    // The page still has the bare flatcar, and draws it: only the carriage is ours.
    couplings.frame(going(0, flat));
    expect(couplings.hides("car:1", "car_flat", 0)).toBe(false);
    expect([empty.visible, carriage.visible, spark.visible]).toEqual([false, true, false]);
    expect(carriage.position.y).toBe(-120);
    couplings.frame(going(33, flat));
    expect(carriage.position.y).toBeGreaterThan(-120);
    expect(carriage.position.y).toBeLessThan(-40);
    // The page has the carriage before ours is down: its own waits, and the flatcar is drawn under the fall.
    couplings.frame(going(66, whole));
    expect(couplings.hides("car:1", "car_headbutt", 66)).toBe(true);
    expect([empty.visible, carriage.visible, spark.visible]).toEqual([true, true, false]);
    couplings.frame(going(COUPLE_LAND_MS, whole));
    expect(couplings.hides("car:1", "car_headbutt", COUPLE_LAND_MS)).toBe(false);
    expect([empty.visible, carriage.visible, spark.visible]).toEqual([false, false, true]);
    couplings.destroy();
  });

  it("leaves a carriage loss quiet until its painting has an outline", () => {
    const lost = new Lost({ of: () => null } as never);
    lost.start("loose", "car:1", 0, { id: "car:1", art: "car_unknown", x: 500, y: 350, w: 180, h: 120, turn: 0 }, []);
    expect(lost.front.children.every((child) => !child.visible)).toBe(true);
    lost.destroy();
  });

  it("keeps the torn painting and its scraps opaque from the bite frame", () => {
    const art = { width: 100, height: 100, feetX: 50, bottom: 100, left: 0, right: 100, top: 0, texture: Texture.WHITE } as never;
    const lost = new Lost({ of: () => ({ art }) } as never);
    lost.start("loose", "car:1", 0, { id: "car:1", art: "car_headbutt", x: 500, y: 350, w: 180, h: 120, turn: 0 }, []);
    lost.frame({ moving: true, stage: 0, clock: 0, dt: 33, stride: 0, way: 0, speed: 0, pace: 1, rush: 0, scale: 1, rail: 500, view: { left: 0, right: 1440, height: 900 }, page: "fight", act: 1, heat: 0, fire: 0, night: 0, engine: { id: "engine", art: "engine", x: 0, y: 500, w: 200, h: 100, turn: 0 }, standing: [] });
    const root = lost.front.children[0] as Container;
    const sprites = root.children.filter((x): x is Sprite => x instanceof Sprite && x.visible);
    expect(sprites).toHaveLength(7);
    expect(sprites.every((x) => x.alpha === 1)).toBe(true);
    expect(lost.hides("car:1", true)).toBe(true);
    lost.reconcile([{ id: "car:1", art: "car_headbutt", x: 500, y: 350, w: 180, h: 120, turn: 0 }]);
    expect(lost.hides("car:1", true)).toBe(true);
    lost.reconcile([{ id: "car:1", art: "car_empty", x: 500, y: 350, w: 180, h: 120, turn: 0 }]);
    expect(lost.hides("car:1", true)).toBe(false);
    lost.destroy();
  });

  it("keeps a hooked carriage under the crane's drawn hook while it walks home", () => {
    const art = { width: 100, height: 100, feetX: 50, bottom: 100, left: 0, right: 100, top: 0, texture: undefined } as never;
    const outline = { art } as never;
    const lost = new Lost({ of: () => outline } as never);
    const carriage = { id: "car:1", art: "car_headbutt", x: 400, y: 500, w: 180, h: 120, turn: 0 } as const;
    const hangman = { id: "hangman", art: "enemy/hangman", x: 700, y: 500, w: 200, h: 200, turn: 0 } as const;
    const hookCar = { id: "hook-car", art: "enemy/hook_car", x: 620, y: 500, w: 160, h: 160, turn: 0 } as const;
    lost.start("hook", "car:1", 0, carriage, [hangman, hookCar]);
    const standing = [hangman, hookCar, carriage] as const;
    for (let age = 132; age < 200; age += 33) {
      const crane = { x: 620 + age * 0.4, y: 500 - age * 0.1, width: 160, height: 160, turn: 0 } as const;
      lost.frame({ moving: true, stage: age, clock: age, dt: 33, stride: 0, way: 0, speed: 0, pace: 1, rush: 0, scale: 1, rail: 500, view: { left: 0, right: 1440, height: 900 }, page: "fight", act: 1, heat: 0, fire: 0, night: 0, engine: standing[0]!, standing, drawn: (who) => who === "hook-car" ? crane : null });
      const sprite = (lost.front.children[0] as { readonly children: readonly { readonly position: { readonly x: number; readonly y: number }; readonly scale: { readonly y: number } }[] }).children[2]!;
      const top = sprite.position.y - 100 * sprite.scale.y;
      const hook = hookCarriageTop(crane, carriage, age);
      expect(Math.hypot(sprite.position.x - hook.x, top + carriage.h / 3 - hook.y)).toBeLessThan(12);
    }
    lost.destroy();
  });

  it("puts a hooked carriage down and keeps the copy while the page owns the load", () => {
    const art = { width: 100, height: 100, feetX: 50, bottom: 100, left: 0, right: 100, top: 0, texture: Texture.WHITE } as never;
    const lost = new Lost({ of: () => ({ art }) } as never);
    const carriage = { id: "car:1", art: "car_headbutt", x: 400, y: 500, w: 180, h: 120, turn: 0 } as const;
    lost.start("hook", "car:1", 0, carriage, [{ id: "hook", art: "enemy/hook_car", x: 700, y: 500, w: 200, h: 200, turn: 0 }]);
    const frame = (stage: number) => lost.frame({ moving: true, stage, clock: stage, dt: 33, stride: 0, way: 0, speed: 0, pace: 1, rush: 0, scale: 1, rail: 500, view: { left: 0, right: 1440, height: 900 }, page: "fight", act: 1, heat: 0, fire: 0, night: 0, engine: { id: "engine", art: "engine", x: 0, y: 500, w: 200, h: 100, turn: 0 }, standing: [{ id: "hook", art: "enemy/hook_car", x: 700, y: 500, w: 200, h: 200, turn: 0 }], drawn: () => ({ x: 700, y: 500, width: 200, height: 200, turn: 0 }) });
    frame(500);
    const root = lost.front.children[0] as Container;
    expect(root.visible).toBe(true);
    frame(800);
    expect(root.visible).toBe(true);
    const placed = (root.children[2] as Sprite).position.y;
    expect(placed).toBeCloseTo(500 - 200 * 0.12, 0);
    frame(1000);
    expect(root.visible).toBe(true);
    lost.destroy();
  });
});

