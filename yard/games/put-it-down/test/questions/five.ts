// The proofs of what is asked of the five keys of 12-24 (../../wiki/questions.ts), by a question's id, in the form of ../helpers/proof.ts.

import { expect } from "vitest";
import { type Fight, BUMP, MID } from "../../fight/beam.ts";
import { QUESTIONS, num } from "../../wiki/questions.ts";
import type { Proofs } from "../helpers/proof.ts";
import { type One, act, landing } from "../landing.ts";

const LOTS = 900;
/** Level, these on it, all of these keys in the hand (`c1` the first), and black keys enough for them. */
const table = (who: readonly One[], keys: readonly string[], more: Partial<Fight> = {}): Fight => ((f) => ({ ...f, hand: f.cards.map((c) => c.uid), draw: [], gone: [], breath: [9, 9] as [number, number], ...more }))(landing([7, 7], who, keys));
const press = (f: Fight, ...keys: readonly string[]): Fight => keys.reduce(act, f);
const want = (f: Fight, id: string): number | undefined => f.who.find((w) => w.id === id)?.want;
const off = (was: Fight, now: Fight, id: string): number => want(was, id)! - want(now, id)!;
const answer = (id: string): string => Object.values(QUESTIONS).flat().find((q) => q.id === id)!.a;

export const PROOFS: Proofs = {
  "racket-itself": {
    says: "yes", shows: "somebody at his end and a crate at hers, which rolls off: once by itself, once with a second crate before it, once with Hum Along played first",
    run: () => {
      const RACKET = num("racket", "racket"), roll = (crates: readonly One[], ...first: readonly string[]): number => ((f) => off(f, press(f, "lift:1=6"), "night"))(press(table([["night", 0, LOTS], ...crates], ["racket", "hum"]), "play:c1", ...first));
      expect(roll([])).toBe(0);
      expect([roll([["crate", 8]]), roll([["crate", 8]], "play:c2"), roll([["crate", 7], ["crate", 8]])]).toEqual([RACKET, 2 * RACKET, RACKET + 2 * RACKET]);
      expect(answer("racket-itself")).toContain(`${RACKET} less, and the second ${2 * RACKET}`);
    },
  },
  "heavier-crate": {
    says: "no", shows: "a crate put down right beside somebody, with no key before it, with the plain one and with the tuned one",
    run: () => {
      const f = table([["night", 1, LOTS]], ["toolbox", "heavier", "heavier+"]), beside = (...first: readonly string[]): number => off(f, press(f, ...first, "play:c1@e0"), "night");
      expect([beside(), beside("play:c2"), beside("play:c3")]).toEqual([BUMP, BUMP, 2 * BUMP]);
    },
  },
  "nosaw-end": {
    says: "no", shows: "three at her end, which lies on the floor when the turn ends, or one rung over it; and the same three at his while hers lies there",
    run: () => {
      const at = (place: number): Fight => table([["sitter", place, LOTS], ["widow", place + 1, LOTS], ["night", place - 1, LOTS]], ["nosaw"], { hold: [0, 0] }), low = (f: Fight, h: number): number => ((g) => g.reach[1] + g.reach[0])(press({ ...f, tips: 1 }, "play:c1", `lift:1=${h}`, "end"));
      const f = at(7), all = f.reach[0] + f.reach[1], hers = (h: number): number => f.reach[1] - press(f, "play:c1", `lift:1=${h}`, "end").reach[1];
      expect(hers(0)).toBe(0);
      expect(hers(1)).toBeGreaterThan(0);
      // The other end hangs as high as ever, and who gets on again there weighs.
      const his = table([["widow", -1, LOTS, 0], ["keeper", -1, LOTS, 0], ["sitter", 7, LOTS]], ["nosaw"]);
      expect(low(his, 0)).toBeLessThan(all);
    },
  },
  "thatlldo-dots": {
    says: "fact", shows: "the man with his lunch (2 dots) and the widow (3): one throw at 1, 2, 3 and 4, and each is halved at his own slope alone",
    run: () => {
      const f = (id: string): Fight => table([[id, 4, LOTS]], ["thatlldo"]), halved = (id: string, by: number): boolean => off(f(id), press(f(id), "play:c1", `lift:1=${7 - by}`), id) >= LOTS / 2;
      expect([1, 2, 3, 4].map((by) => halved("sitter", by))).toEqual([false, true, false, false]);
      expect([1, 2, 3, 4].map((by) => halved("widow", by))).toEqual([false, false, true, false]);
      const near = table([["widow", 4, LOTS]], ["thatlldo", "near"]);
      expect(off(near, press(near, "play:c1", "play:c2", "lift:1=6"), "widow")).toBeGreaterThanOrEqual(LOTS / 2);
    },
  },
  "ifhegoes-alone": {
    says: "no", shows: "one with 1 left falls off where three others are: the one on the floor there, the one on that half of the lid, the one on the middle seat, and one who waits for that end and one who waits for the other",
    run: () => {
      const f = table([["widow", 8, 1], ["night", -1, 2, 1], ["keeper", 6, 1], ["sitter", MID, 90]], ["ifhegoes+", "ifhegoes+"], { waits: [{ id: "boy", want: 60, side: 1 }, { id: "aunt", want: 60, side: 0 }] });
      // The caretaker holds on at 1; nobody but the widow goes.
      const g = press({ ...f, who: f.who.map((w) => (w.id === "widow" ? { ...w, loose: true } : w)) }, "play:c1", "play:c2", "lift:1=6");
      expect(want(g, "widow")).toBeUndefined();
      expect([want(g, "night")! >= 1, want(g, "keeper"), want(g, "sitter")]).toEqual([true, 1, 90]);
      expect(g.waits.map((w) => w.want)).toEqual([15, 60]);
    },
  },
};
