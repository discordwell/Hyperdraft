// A road with only the drivers a test puts there.

import { expect } from "vitest";
import { book, fight } from "../content/index.ts";
import type { Ev, Fight, Foe } from "../fight/index.ts";

export type At = Partial<Omit<Foe, "id" | "kind" | "max">> & { readonly kind: string };
/** A fight with these drivers and no others; you are at 0, 0, and drive to the right. */
export function road(foes: readonly At[], hand: readonly string[] = ["blast", "gun"], group = "gate"): Fight {
  const s = fight.start({ seed: 3, act: book.groups[group]!.act, rank: "fight", group, foes: ["courier"], deck: hand.map((id, i) => ({ uid: `c${i}`, id, level: 0 })), artifacts: [], health: 70, healthMax: 70, rules: { ...book.numbers.rules } });
  const like = s.foes[0]!;
  return { ...s, me: { x: 0, y: 0, h: 0, len: 5 }, due: [], foes: foes.map((f, i) => ({ ...like, id: `f${i}`, max: 60, hp: 60, x: 0, y: 0, h: 0, len: 4, plan: { len: 4, turn: 0 }, ...f })) };
}
export function act(s: Fight, ...keys: string[]): { state: Fight; events: readonly Ev[] } {
  let at: { state: Fight; events: readonly Ev[] } = { state: s, events: [] };
  for (const key of keys) at = fight.step(at.state, fight.read(at.state, key) ?? expect.fail(key));
  return at;
}
export const harm = (events: readonly Ev[], to: string, card?: string): number => events.reduce((n, e) => n + (e.t === "hit" && e.to === to && (card === undefined || e.card === card) ? (e.dmg ?? 0) : 0), 0);
