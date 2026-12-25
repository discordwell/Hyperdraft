// What a scratch does to the one it lands on (rail/stumble.ts), as the page draws him: he goes back and comes up again, a
// second one sends him further, and no two take it alike. What it looks like is looked at on film, not tested here.

import { describe, expect, it } from "vitest";
import type { Beat, StageFigure } from "../../../../packages/shell/src/game.ts";
import type { Carry } from "../../../../packages/shell/src/stage/scenery.ts";
import { withSound } from "../heard.ts";
import { Bearing } from "../rail/bearing.ts";
import FOES from "../rail/foes.json" with { type: "json" };
import { Marks } from "../rail/marks.ts";
import { CLANKS_MS, stumblerOf } from "../rail/ride.ts";
import { Stumbles, throwsUp } from "../rail/stumble.ts";

const STILL = { dx: 0, dy: 0, turn: 0, breathes: false, value: 1 } as const;
const MS = 8;
const figure = (kind: string, id = "e1", faces: "left" | "right" = "left"): StageFigure => ({ id, art: `enemy/${kind}`, faces, feet: { x: 1000, y: 700 }, height: 220, weight: "medium", kind: "fighter", dark: false });
const KINDS = Object.keys(FOES).filter((k) => stumblerOf(`enemy/${k}`) !== null);

type Blow = { readonly at: number; readonly amount?: number; readonly light?: boolean };
/** How `f` is carried, frame by frame, struck so. */
function borne(f: StageFigure, blows: readonly Blow[], ms: number, strikes?: number): readonly (Carry & { readonly t: number })[] {
  const bearing = new Bearing();
  const due = [...blows];
  const out: (Carry & { readonly t: number })[] = [];
  for (let t = 0; t < ms; t += MS) {
    while (due.length > 0 && due[0]!.at <= t) {
      const { at, amount = 4, light = true } = due.shift()!;
      bearing.struck({ beat: "hit", who: f.id, amount, blocked: false, by: null, ...(light ? { light } : {}) } as Extract<Beat, { beat: "hit" }>, f, at);
    }
    if (strikes !== undefined && strikes <= t && strikes > t - MS) bearing.strikes(f.id, strikes);
    const c = bearing.carry(f, STILL, t, [f]);
    bearing.saw(f.id, f.feet.x + c.dx, f.feet.y + c.dy);
    out.push({ ...c, t });
  }
  return out;
}
/** The furthest any of them is ever driven, by his height. */
const MOST = 0.38;
const furthest = (seen: readonly Carry[]): number => Math.max(...seen.map((c) => Math.abs(c.dx)));
const stands = (c: Carry): boolean => Math.abs(c.dx) < 0.5 && Math.abs(c.dy) < 0.5 && Math.abs(c.turn) < 0.005 && Math.abs((c.tall ?? 1) - 1) < 0.005;

describe("one who is scratched", () => {
  it("of every kind goes back and is in his place again, with no jump on his way", () => {
    for (const kind of KINDS) {
      const seen = borne(figure(kind), [{ at: 0 }], 2400);
      expect(furthest(seen), kind).toBeGreaterThan(kind === "riverboat_queen" ? 3 : 8);
      expect(stands(seen.at(-1)!), kind).toBe(true);
      seen.slice(1).forEach((c, i) => expect(Math.abs(c.dx - seen[i]!.dx), `${kind} at ${c.t}`).toBeLessThan(12));
    }
  });

  // Seen on film (2026-12-24): a machine ahead of her was pushed off from her, against the page's own edge, and stood still.
  it("falls behind with the land, to the right, on either side of her, and one aboard goes back from what he faces", () => {
    const way = (kind: string, faces: "left" | "right", rides?: string): number => Math.sign(borne({ ...figure(kind, "e1", faces), ...(rides === undefined ? {} : { rides }) }, [{ at: 0 }], 200).at(-1)!.dx);
    for (const kind of ["coyote", "outrider", "vulture", "gandy_dancer", "milk_train"]) expect([way(kind, "left"), way(kind, "right")], kind).toEqual([1, 1]);
    expect([way("brand_hand", "left", "car:2"), way("brand_hand", "right", "car:2")]).toEqual([1, -1]);
  });

  it("goes down under what comes from over it, whoever of its kind it is, and takes the next one another way", () => {
    /** How it bears itself after the last of these blows, moment by moment. */
    const borneBy = (kind: string, id: string, above: readonly boolean[]): readonly number[] => {
      const stumbles = new Stumbles();
      above.forEach((from, i) => stumbles.hit(figure(kind, id), 4, 1500 * i, { above: from }));
      return [60, 100, 140, 180, 220, 260, 300].flatMap((ms) => {
        const { nose, sinks, trips, down } = stumbles.at(id, 1500 * (above.length - 1) + ms)!;
        return [nose, sinks, trips, down];
      });
    };
    /** 1 for the same way, however hard; less for another. */
    const alike = (a: readonly number[], b: readonly number[]): number => a.reduce((sum, x, i) => sum + x * b[i]!, 0) / (Math.hypot(...a) * Math.hypot(...b));
    const ids = Array.from({ length: 12 }, (_, i) => `e${i}`);
    for (const kind of KINDS) {
      const under = borneBy(kind, "e0", [true]);
      for (const id of ids) {
        expect(alike(under, borneBy(kind, id, [true])), `${kind} ${id}`).toBeGreaterThan(0.85);
        expect(alike(under, borneBy(kind, id, [true, true])), `${kind} ${id}, twice`).toBeLessThan(0.8);
      }
      expect(Math.min(...ids.map((id) => alike(under, borneBy(kind, id, [false])))), kind).toBeLessThan(0.8);
    }
  });

  it("is sent further by the next blow before he is up again, and by no number of them far from his plate", () => {
    for (const kind of KINDS) {
      const one = borne(figure(kind), [{ at: 0 }], 2400), two = borne(figure(kind), [{ at: 0 }, { at: 300 }], 2400);
      expect(furthest(two) / furthest(one), kind).toBeGreaterThan(1.2);
      const many = borne(figure(kind), Array.from({ length: 16 }, (_, i) => ({ at: 130 * i, amount: 5 })), 4600);
      expect(furthest(many), kind).toBeLessThan(MOST * 220);
      expect(furthest(many), kind).toBeGreaterThanOrEqual(furthest(two) - 0.01);
      expect(stands(many.at(-1)!), kind).toBe(true);
      // While they go on he only loses ground: his way up begins after the last of them.
      const during = many.filter((c) => c.t < 130 * 15).map((c) => Math.abs(c.dx));
      during.slice(1).forEach((x, i) => expect(x, kind).toBeGreaterThanOrEqual(during[i]! - 0.01));
    }
  });

  it("does not take two running alike, nor do two of a kind", () => {
    const apart = (a: readonly Carry[], b: readonly Carry[]): number => Math.max(...a.map((c, i) => Math.abs(c.turn - b[i]!.turn) * 220 + Math.abs(c.dy - b[i]!.dy) + 220 * Math.abs((c.tall ?? 1) - (b[i]!.tall ?? 1)) + Math.abs(c.dx - b[i]!.dx)));
    for (const kind of ["gandy_dancer", "milk_train", "outrider", "vulture", "coyote", "rustler"]) {
      const blows = [{ at: 0 }, { at: 1600 }];
      const his = borne(figure(kind, "e1"), blows, 3200);
      expect(apart(his.slice(0, 200), his.slice(200, 400)), `${kind}, two running`).toBeGreaterThan(5);
      const others = ["e2", "e3", "e4"].map((id) => apart(his.slice(0, 200), borne(figure(kind, id), blows, 1600)));
      expect(Math.min(...others), `${kind}, beside another`).toBeGreaterThan(1.5);
      expect(Math.max(...others), `${kind}, beside another`).toBeGreaterThan(5);
    }
  });

  // Regression (two builds of the stumble looked at side by side, 2026-12-25): two Gandy Dancers struck by one blow rocked back
  // and forward as one, on the same picture, and so did the first and the third of a row of three.
  it("takes one blow another way than whoever stands beside him, and a beast slips a moment after the one before it", () => {
    const row = (kind: string, n: number, t: number, stumbles = new Stumbles()): { readonly bears: readonly string[]; readonly slips: readonly number[] } => {
      const slips = Array.from({ length: n }, (_, i) => stumbles.hit(figure(kind, `e${i + 1}`), 4, t)!.at - t);
      // By the way he leans and goes down, moment by moment, whatever his strength.
      const bears = slips.map((at, i) => [60, 120, 180, 260].map((ms) => { const { nose, down, sinks, trips } = stumbles.at(`e${i + 1}`, t + at + ms)!; return [nose, down, sinks, trips].map((v) => Math.sign(Math.round(v * 200))).join(); }).join(" "));
      return { bears, slips };
    };
    for (const kind of ["gandy_dancer", "heeler", "outrider", "vulture", "rustler"]) {
      const stumbles = new Stumbles();
      for (const t of [0, 300, 600, 2600]) expect(new Set(row(kind, 3, t, stumbles).bears).size, `${kind} at ${t}`).toBe(3);
    }
    for (const kind of ["heeler", "outrider", "rustler"]) expect(row(kind, 3, 0).slips, kind).toEqual([0, 50, 90]);
    expect(row("gandy_dancer", 3, 0).slips).toEqual([0, 0, 0]);
  });

  it("is a stiff post where he is three of them on a sleeper", () => {
    const seen = borne(figure("fence"), [{ at: 0, amount: 5 }, { at: 400, amount: 5 }], 1200);
    expect(Math.max(...seen.map((c) => Math.abs(c.turn)))).toBeLessThan((2.6 * Math.PI) / 180);
    expect(seen.every((c) => (c.tall ?? 1) === 1)).toBe(true);
  });

  // On Fast one was still on his way home as the next struck him, and two stumbles ran into one.
  it("is as much sooner in his place as the turn is played faster", () => {
    const home = (pace: number): number => {
      const stumbles = new Stumbles();
      stumbles.hit(figure("gandy_dancer"), 4, 0, { pace });
      return Array.from({ length: 200 }, (_, i) => 10 * i).find((t) => t > 200 && (stumbles.at("e1", t)?.back ?? 0) < 0.01)!;
    };
    expect(home(0.5) / home(1)).toBeLessThan(0.65);
  });

  it("strikes from his own place, however many have landed on him", () => {
    for (const kind of KINDS) {
      const seen = borne(figure(kind), [{ at: 0 }, { at: 120 }, { at: 240 }], 800, 320);
      for (const c of seen) if (c.t >= 320 + 140) expect(stands(c), `${kind} at ${c.t}`).toBe(true);
    }
  });

  it("goes on from where he is as a harder blow lands on him", () => {
    for (const kind of KINDS) {
      const seen = borne(figure(kind), [{ at: 0 }, { at: 200, amount: 9, light: false }], 2400);
      const at = seen.findIndex((c) => c.t >= 200);
      expect(Math.abs(seen[at]!.dx - seen[at - 1]!.dx), kind).toBeLessThan(2);
      expect(stands(seen.at(-1)!), kind).toBe(true);
    }
  });
});

describe("what is thrown up", () => {
  const thrown = (kind: string, high: number): { readonly from: number; readonly y: number } | null => {
    const f = figure(kind), marks = new Marks();
    throwsUp(marks, 100, f, { at: () => ({ x: f.feet.x, y: f.feet.y - high }), gone: () => 0, wheel: () => ({ x: 1100, y: f.feet.y }) }, 1);
    for (let t = 100; t < 600; t += 10) {
      marks.draw(t, true);
      const b = marks.root.getBounds();
      if (b.width > 0) return { from: t - 100, y: b.y + b.height };
    }
    return null;
  };

  // Regression (filmed, 2026-12-25): a dog struck as he leapt home from his bite left a puff of dust at the height of his mate's chest.
  it("lies on his row of the ground, and is not there at all while he is in the air", () => {
    expect(thrown("heeler", 15)!.y).toBeGreaterThan(690);
    expect(thrown("heeler", 15)!.y).toBeLessThan(715);
    expect(thrown("heeler", 90)).toBeNull();
    expect(thrown("gandy_dancer", 90)).toBeNull();
  });

  it("comes from under a handcar's wheel as that is heard to give", () => {
    expect(thrown("gandy_dancer", 11)!.from).toBeCloseTo(CLANKS_MS, -1);
  });
});

describe("a scratch", () => {
  const said = (kind: string, how: { readonly gain?: number; readonly level?: string; readonly aboard?: boolean } = {}): readonly string[] => gives(kind, how).map((b) => b.sound);
  const rate = (kind: string, hp: number): number | undefined => gives(kind, { hp })[0]!.rate;
  const gives = (kind: string, how: { readonly gain?: number; readonly level?: string; readonly aboard?: boolean; readonly hp?: number }): readonly Extract<Beat, { beat: "sound" }>[] => {
    const obs = { inner: { run: { hp: 80, maxHp: 80 }, screen: { view: "encounter", enemies: [{ uid: 4, enemy: kind, intent: null, hp: how.hp ?? 40, statuses: {} }], case: { id: "" } } } };
    const beats = [{ beat: "hit", who: "e4", amount: 4, blocked: false, by: null, light: true }, ...(how.gain === undefined ? [] : [{ beat: "sound", sound: "hit.attack", gain: how.gain }])] as unknown as readonly Beat[];
    const at = { view: { boarders: how.aboard === true ? { "2": 4 } : {} }, before: obs, obs: null, level: how.level ?? "light" } as never;
    return withSound({ t: "event", event: { e: "hit", target: { unit: "enemy", enemy: 4 }, amount: 4, absorbed: 0 } as never, within: [] }, at, beats).flatMap((b) => (b.beat === "sound" && b.sound.startsWith("gives.") ? [b] : []));
  };

  it("has a handcar give at another height each time", () => {
    const rates = [40, 36, 32, 28].map((hp) => rate("gandy_dancer", hp));
    rates.slice(1).forEach((r, i) => expect(r).not.toBe(rates[i]));
  });

  it("is heard in what gives under him, the first time the train goes by, and never where nothing moves", () => {
    for (const [kind, sound] of [["gandy_dancer", "handcar"], ["milk_train", "springs"], ["outrider", "hooves"], ["heeler", "claws"], ["rustler", "boots"], ["vulture", "wings"], ["riverboat_queen", "hull"]] as const) {
      expect(said(kind), kind).toEqual([`gives.${sound}`]);
      expect(said(kind, { gain: -2 }), `${kind}, the train's second time by`).toEqual([]);
      expect(said(kind, { level: "off" }), `${kind}, with the motion off`).toEqual([]);
    }
    expect(said("gandy_dancer", { aboard: true }), "no handcar on her carriage").toEqual(["gives.boots"]);
  });
});
