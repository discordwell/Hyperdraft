import { describe, expect, it } from "vitest";
import { blowOf } from "../rail/blow.ts";
import { plateCount } from "../rail/plates.ts";
import { projectileFamilyOf, shotDestination, shotWindow } from "../rail/strike.ts";
import { COUPLE_LAND_MS, COUPLE_SETTLE_MS } from "../rail/ride.ts";
import { hookCarriageTop, Lost } from "../rail/lost.ts";

describe("visible blow steps", () => {
  it("uses the four damage steps and makes a scratch a nudge", () => {
    expect(blowOf(2)).toMatchObject({ kind: "scratch", nudge: true, force: 0 });
    expect(blowOf(6)).toMatchObject({ kind: "hit", nudge: false, force: 0 });
    expect(blowOf(14).force).toBeLessThanOrEqual(0.1);
    expect(blowOf(15).force).toBeGreaterThanOrEqual(0.3);
    expect(blowOf(30)).toMatchObject({ kind: "crushing", force: 0.6 });
    expect(blowOf(2, true)).toMatchObject({ kind: "hit", felled: true });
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
    expect(shotDestination({ id: "car:1", art: "car_headbutt", x: 400, y: 350, w: 180, h: 120, turn: 0 }, { id: "foe:1", art: "enemy/heeler", x: 900, y: 360, w: 260, h: 200, turn: 0 })).toEqual({ x: 894.8, y: 260 });
  });

  it("keeps a coupling's landing on the clank inside its 210 ms window", () => {
    expect(COUPLE_LAND_MS).toBe(70);
    expect(COUPLE_SETTLE_MS).toBe(210);
    expect(COUPLE_LAND_MS).toBeLessThan(COUPLE_SETTLE_MS);
  });

  it("puts one visible Block plate over each five points, up to six", () => {
    expect([0, 1, 5, 6, 25, 26, 30, 31, 80].map(plateCount)).toEqual([0, 1, 1, 2, 5, 6, 6, 6, 6]);
  });

  it("leaves a carriage loss quiet until its painting has an outline", () => {
    const lost = new Lost({ of: () => null } as never);
    lost.start("loose", "car:1", 0, { id: "car:1", art: "car_unknown", x: 500, y: 350, w: 180, h: 120, turn: 0 }, []);
    expect(lost.front.children.every((child) => !child.visible)).toBe(true);
    lost.destroy();
  });

  it("keeps a hooked carriage under the crane's drawn hook while it walks home", () => {
    const art = { width: 100, height: 100, feetX: 50, bottom: 100, left: 0, right: 100, top: 0, texture: undefined } as never;
    const outline = { art } as never;
    const lost = new Lost({ of: () => outline } as never);
    const carriage = { id: "car:1", art: "car_headbutt", x: 400, y: 500, w: 180, h: 120, turn: 0 } as const;
    lost.start("hook", "car:1", 0, carriage, [{ id: "hook", art: "enemy/hook_car", x: 700, y: 500, w: 200, h: 200, turn: 0 }]);
    const standing = [{ id: "hook", art: "enemy/hook_car", x: 700, y: 500, w: 200, h: 200, turn: 0 }, carriage] as const;
    for (let age = 0; age <= 420; age += 33) {
      const crane = { x: 700 + age * 0.4, y: 500 - age * 0.1, width: 200, height: 200, turn: 0 } as const;
      lost.frame({ moving: true, stage: age, clock: age, dt: 33, stride: 0, way: 0, speed: 0, pace: 1, rush: 0, scale: 1, rail: 500, view: { left: 0, right: 1440, height: 900 }, page: "fight", act: 1, heat: 0, fire: 0, night: 0, engine: standing[0]!, standing, drawn: (who) => who === "hook" ? crane : null });
      const sprite = (lost.front.children[0] as { readonly children: readonly { readonly position: { readonly x: number; readonly y: number }; readonly scale: { readonly y: number } }[] }).children[1]!;
      const top = sprite.position.y - 100 * sprite.scale.y;
      const hook = hookCarriageTop(crane, carriage, age);
      expect(Math.hypot(sprite.position.x - hook.x, top - hook.y)).toBeLessThan(12);
    }
    lost.destroy();
  });
});

