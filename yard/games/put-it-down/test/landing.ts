// A landing to try a rule on: the piano hanging so (a tip begins level whatever it hangs like), these people on it or beside it, these keys in the hand.

import { expect } from "vitest";
import type { FightAct } from "../../../packages/run/src/index.ts";
import { book } from "../content/index.ts";
import { type End, type Fight, add, people, plan } from "../fight/beam.ts";
import { door } from "../fight/door.ts";

export type One = readonly [id: string, place: number, want?: number, side?: End];
/** `keys`: `c1` is the first of them; a `+` behind one is a tuned one. */
export function landing(h: readonly [number, number], who: readonly One[], keys: readonly string[] = [], reach: readonly [number, number] = [8, 8]): Fight {
  const f = door.start({ seed: 3, act: 1, rank: "fight", group: "lunch", foes: [], deck: keys.map((id, i) => ({ uid: `c${i + 1}`, id: id.replace("+", ""), level: id.endsWith("+") ? 1 : 0 })), artifacts: [], health: 16, healthMax: 16, rules: { mends: 0, price: 1, rest: 1, foeHits: 1, ...book.numbers.rules } as never });
  for (const [id, place, want, side] of who) add(f, id, side ?? 1, want).place = place;
  f.h = [...h];
  f.reach = [...reach];
  f.stood = Object.fromEntries(f.who.map((w) => [w.uid, w.place]));
  plan(f);
  return f;
}
/** What stands there after an act. */
export const act = (f: Fight, key: string): Fight => {
  const a = door.read(f, key) as FightAct;
  expect(a, key).not.toBeNull();
  return door.step(f, a).state;
};
export const wants = (f: Fight): Readonly<Record<string, number>> => Object.fromEntries(people(f).map((w) => [w.id, w.want]));
