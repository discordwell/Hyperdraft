// The low-security lockers and SCP-261 (low-security.tsx, machine.tsx): what a page puts into them has its room, at every size they are drawn at.

import { describe, expect, it } from "vitest";
import { audio } from "../audio.ts";
import { lockersInside } from "../low-security.tsx";
import { machineInside } from "../machine.tsx";
import type { BeastObs, Model } from "../shape.tsx";
import { STOPS, stopBeats, stopOf } from "../stops.ts";

type Rect = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
const DESK = [[1500, 800], [1280, 700], [1100, 600], [900, 480]] as const;
const PHONE = [[820, 280], [688, 192], [636, 236], [540, 260]] as const;
const within = (r: Rect, w: number, h: number): boolean => r.x >= 0 && r.y >= 0 && r.x + r.w <= w && r.y + r.h <= h;
const apart = (a: Rect, b: Rect): boolean => a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
const allApart = (rs: readonly Rect[]): boolean => rs.every((a, i) => rs.slice(i + 1).every((b) => apart(a, b)));

describe("the lockers", () => {
  it.each([...DESK, ...PHONE])("%i by %i: each inside is clear of the others, on the wall, for one, two or three", (w, h) => {
    for (const n of [1, 2, 3]) {
      const inside = lockersInside(w, h, n);
      expect(inside).toHaveLength(n);
      expect(inside.every((r) => within(r, w, h))).toBe(true);
      expect(allApart(inside)).toBe(true);
    }
  });

  it("have room for a thing and its words on a phone", () => {
    for (const r of lockersInside(540, 260, 3)) expect([r.w >= 160, r.h >= 190]).toEqual([true, true]);
  });

  it("are shut before he has waited", () => expect(STOPS.chooses.shuts).toBeLessThanOrEqual(450));
});

describe("the machine", () => {
  it.each([...DESK, ...PHONE])("%i by %i: five hatches, the chute, the slot, none over another", (w, h) => {
    const m = machineInside(w, h);
    expect(m.hatches).toHaveLength(5);
    const parts = [...m.hatches, m.chute, m.slot];
    expect(parts.every((r) => within(r, w, h))).toBe(true);
    expect(allApart(parts)).toBe(true);
    expect([m.chute.w >= 130, m.chute.h >= 44]).toEqual([true, true]);
    expect(Math.min(...m.hatches.map((r) => r.h))).toBeGreaterThanOrEqual(88);
  });

  it("leaves room on a desk under each row for a tag that hangs over its rim", () => {
    for (const [w, h] of DESK) {
      const [first, , , under] = machineInside(w, h).hatches;
      expect(under!.y - first!.y - first!.h).toBeGreaterThanOrEqual(16);
    }
  });
});

// Regression (filmed for the coordinator, 2026-12-23): the card he took of those a fight gave went grey with the others,
// and swung away with the page.
describe("a card taken of those a fight gave", () => {
  const seen = (cards: readonly string[], view: "reward" | "board") =>
    ({ run: { gold: 20, relics: [], deck: cards.map((card, i) => ({ uid: i + 1, card, tier: "base" })) }, screen: view === "reward" ? { view, choice: { choice: "card", options: [{ card: "surprise" }, { card: "selfie" }] } } : { view } }) as unknown as BeastObs;
  const was = seen(["duck"], "reward"), took = seen(["duck", "selfie"], "board");

  it("is in his deck, with its sound, before the page goes", () => {
    expect(stopOf(was, took)).toEqual({ on: "keeps", nth: 1 });
    const beats = stopBeats({ t: "event", event: { e: "cardGained" } } as never, { obs: took, before: was, level: "lively" })!;
    expect(beats).toContainEqual({ beat: "sound", sound: "card.gain", after: STOPS.keeps.lands, instead: true });
    expect(STOPS.keeps.lands - STOPS.keeps.out).toBe(450);
    expect(Math.max(...beats.map((b) => (b.beat === "hold" ? b.ms : 0)))).toBeGreaterThan(STOPS.keeps.lands);
  });

  it("has the turn to the lockers heard as the page goes, not at the press", () => {
    const at = (obs: BeastObs, shown: BeastObs) => ({ obs, shown, shell: {} }) as Model;
    const lockers = { screen: { view: "reward", choice: { choice: "relic" } } } as unknown as BeastObs;
    expect(audio.model!(at(was, was), at(lockers, was))).toBeNull();
    expect(audio.model!(at(lockers, was), at(lockers, lockers))).toEqual({ sound: "turn.swing" });
  });

  it("does nothing where all of them are left", () => expect(stopOf(was, seen(["duck"], "board"))).toBeNull());
});
