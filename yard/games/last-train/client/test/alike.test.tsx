// Two alike on handcars beside the train (rail/at-rest.ts, bearing.ts `goesRound`): each stands on his own car from the
// first picture he is in, in his own time, and one is not the other twice.

import { describe, expect, it } from "vitest";
import type { StageFigure } from "../../../../packages/shell/src/game.ts";
import { AtRest, looksAt } from "../rail/at-rest.ts";
import { Bearing } from "../rail/bearing.ts";
import { CRUISE } from "../rail/parts.ts";
import { JOINT, stumblerOf } from "../rail/ride.ts";
import { stature } from "../layout.tsx";

const STILL = { dx: 0, dy: 0, turn: 0, breathes: true, value: 1 } as const;
const H = 220;
const man = (id: string, x: number, kind = "brand_hand", faces: "left" | "right" = "left"): StageFigure => ({ id, art: `enemy/${kind}`, faces, feet: { x, y: 700 }, height: H, weight: "medium", kind: "fighter", dark: false });

describe("two alike on handcars", () => {
  // Regression (filmed, 2026-12-25): the second Gandy Dancer, and the first Brand Hand, hung a third of his height over his
  // empty car for his first pictures, as he rolled in past the other's place.
  it("roll in standing on their cars, past each other's places, and go behind each other in the air alone", () => {
    for (const kind of ["gandy_dancer", "brand_hand", "yard_bull", "hook_car"]) {
      const bearing = new Bearing();
      const [a, b] = [man("e1", 600, kind), man("e2", 1000, kind)];
      for (let x = 1700; x >= 600; x -= 10) {
        bearing.saw(a.id, x, 700);
        expect(bearing.carry(a, STILL, x, [a, b]).dy, `${kind} at ${x}`).toBe(0);
      }
    }
    const bearing = new Bearing();
    const [a, b] = [man("e1", 600), man("e2", 1000)];
    bearing.strikes(b.id, 0);
    bearing.saw(b.id, 620, 700 - 0.2 * H);
    bearing.comesDown(b, 0.2 * H, 16, false);
    expect(bearing.carry(b, STILL, 16, [a, b]).dy).toBeLessThan(0);
  });

  const stood = (...men: readonly StageFigure[]): AtRest => {
    const at = new AtRest();
    at.stand(men);
    return at;
  };
  const MS = 20;
  const times = Array.from({ length: 1500 }, (_, i) => 5000 + MS * i);

  it("has the second keep his back to her, but while he looks at her, strikes at her or is struck, and be a little larger", () => {
    const [a, b] = [man("e1", 600), man("e2", 1000)];
    const at = stood(a, b);
    const about = (f: StageFigure, t: number): boolean => at.carry(f, STILL, t, t * CRUISE).about === true;
    expect(times.some((t) => about(a, t))).toBe(false);
    const away = times.filter((t) => about(b, t)).length / times.length;
    expect(away).toBeGreaterThan(0.6);
    expect(away).toBeLessThan(0.95);
    const t = times.find((x) => about(b, x) && looksAt(b.id, x).from > x + 1000)!;
    at.struck(b.id, t);
    expect([about(b, t), about(b, t + 1000)], "struck").toEqual([false, false]);
    const later = times.find((x) => x > t + 4000 && about(b, x) && looksAt(b.id, x).from > x + 1000)!;
    at.minds(b.id, later, Number.POSITIVE_INFINITY);
    expect([about(b, later + 200), about(b, later + 9000)], "on his way to her").toEqual([false, false]);
    expect(stature("brand_hand_rear")).toBeGreaterThan(stature("brand_hand"));
    // He turns at the lowest of his knees, whenever the blow came that he looks round for.
    for (let first = 0; first < 12; first++) {
      const again = stood(a, b), blow = 9000 + 700 * first;
      let was = again.carry(b, STILL, blow, blow * CRUISE);
      again.struck(b.id, blow);
      was = again.carry(b, STILL, blow, blow * CRUISE);
      for (let t = blow + 8; t < blow + 12000; t += 8) {
        const now = again.carry(b, STILL, t, t * CRUISE);
        if (now.about !== was.about) expect(now.tall, `${t - blow} ms after a blow at ${blow}`).toBeLessThan(0.96);
        was = now;
      }
    }
    // Two who face each other are two already.
    const [c, d] = [man("e1", 100, "gandy_dancer", "right"), man("e2", 600, "gandy_dancer")];
    const others = stood(c, d);
    expect(times.some((x) => [c, d].some((f) => others.carry(f, STILL, x, x * CRUISE).about === true))).toBe(false);
  });

  it("move in their own time, in their knees and never off their boots, and not much", () => {
    const [a, b] = [man("e1", 100, "gandy_dancer", "right"), man("e2", 600, "gandy_dancer")];
    const at = stood(a, b);
    const seen = times.map((t) => [a, b].map((f) => at.carry(f, STILL, t, t * CRUISE)));
    for (const i of [0, 1]) {
      const tall = seen.map((s) => s[i]!.tall ?? 1), turn = seen.map((s) => s[i]!.turn);
      expect(Math.min(...tall), "he goes down in his knees").toBeLessThan(0.98);
      expect(Math.min(...tall)).toBeGreaterThan(0.92);
      expect(Math.max(...tall)).toBeLessThan(1.02);
      expect(Math.max(...turn) - Math.min(...turn), "he leans").toBeGreaterThan(0.05);
      expect(Math.max(...turn.map(Math.abs))).toBeLessThan(0.08);
      expect(seen.every((s) => s[i]!.dy === 0 && s[i]!.dx === 0)).toBe(true);
      // No jump from one picture to the next: 4 px at his head at most.
      expect(Math.max(...tall.slice(1).map((v, n) => Math.abs(v - tall[n]!) * H))).toBeLessThan(4);
      expect(Math.max(...turn.slice(1).map((v, n) => Math.abs(v - turn[n]!) * H))).toBeLessThan(4);
    }
    const both = seen.filter((s) => (s[0]!.tall ?? 1) < 0.985 && (s[1]!.tall ?? 1) < 0.985).length;
    const either = seen.filter((s) => (s[0]!.tall ?? 1) < 0.985 || (s[1]!.tall ?? 1) < 0.985).length;
    expect(both / either, "not together").toBeLessThan(0.35);
  });

  it("are heard over each joint once, a little apart, and not while the train stands", () => {
    const men = [man("e1", 100, "gandy_dancer", "right"), man("e2", 600, "gandy_dancer")];
    const at = stood(...men);
    const heard = times.flatMap((t) => at.clanks(t * CRUISE, t, men).map((who) => ({ who, t })));
    const of = (who: string): readonly number[] => heard.filter((h) => h.who === who).map((h) => h.t);
    for (const { id } of men) {
      expect(Math.abs(of(id).length - (times.length * MS * CRUISE) / JOINT)).toBeLessThan(2);
      const own = of(id);
      expect(Math.min(...own.slice(1).map((t, i) => t - own[i]!))).toBeGreaterThan(600);
    }
    const apart = of("e2").map((t) => Math.min(...of("e1").map((u) => Math.abs(u - t))));
    expect(Math.min(...apart)).toBeGreaterThan(60);
    expect(times.flatMap((t) => at.clanks(90000 * CRUISE, t, men)).length).toBeLessThanOrEqual(2);
  });

  it("leaves the fence as it stands, and whoever stands on no handcar", () => {
    for (const kind of ["fence", "heeler", "milk_train"]) {
      const at = stood(man("e1", 600, kind), man("e2", 1000, kind));
      expect(stumblerOf(`enemy/${kind}`)).not.toBe("man");
      expect(at.carry(man("e2", 1000, kind), STILL, 9000, 3000)).toEqual(STILL);
    }
  });
});
