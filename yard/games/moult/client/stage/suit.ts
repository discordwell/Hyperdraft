// The King at Nineteen: three lords inside one suit. Each has his window in it, and the part of it he works; his next move
// and his health stand on a slip beside that, and a line goes from it to his face. All of it by the suit's own height: how
// far before its feet, and how high over the ground.

import type { EnemyView } from "../../../../packages/core/src/index.ts";
import type { Placed } from "../table.tsx";

export const SUIT = "king_at_nineteen";
type Lord = {
  /** What of the picture is his (`part-<name>`, and `gap-<name>` when he is dead: tools/mend.json). */
  readonly part: "head" | "claw" | "legs";
  readonly face: readonly [before: number, up: number];
  /** What a hand points at to have him. */
  readonly body: { readonly before: number; readonly behind: number; readonly from: number; readonly to: number };
  /** Which edge of his slip is next to the suit and where, and where it begins from above. */
  readonly slip: readonly [before: number, up: number];
};
const LORDS: Readonly<Record<string, Lord>> = {
  lord_head: { part: "head", face: [0.045, 0.743], body: { before: 0.4, behind: 0.12, from: 0.65, to: 0.9 }, slip: [0.46, 0.93] },
  lord_claw: { part: "claw", face: [-0.105, 0.686], body: { before: -0.06, behind: 0.4, from: 0.6, to: 1 }, slip: [-0.41, 0.96] },
  lord_legs: { part: "legs", face: [0.05, 0.512], body: { before: 0.24, behind: 0.12, from: 0, to: 0.54 }, slip: [0.25, 0.33] },
};
export const PARTS = Object.keys(LORDS);
export const lordOf = (foe: string): Lord | undefined => LORDS[foe];
/** Whether he is in the suit, which is there with him. */
export const inSuit = (foe: string, all: readonly { readonly enemy: string }[]): boolean => lordOf(foe) !== undefined && all.some((e) => e.enemy === SUIT);

/** The suit is on its knees with whoever is left in it. */
export const onKnees = (foes: readonly EnemyView[]): boolean => foes.some((e) => lordOf(e.enemy as string) !== undefined && e.intent?.action === "kneels");
/** How high his sign is, over his health. */
const SIGN_H = 40;
/** A phone's plate has its numbers so much farther down. */
const PHONE_UP = -9;
/** Where the page has a lord whose suit it has placed: his slip, his sign on it, and what of the suit is his; his face lower and farther forward while it is on its knees. */
export function lordAt(id: Placed["id"], foe: string, suit: Placed, kneels: boolean, phone = false): Placed {
  const l = LORDS[foe]!, h = suit.height, wide = phone ? 104 : 132, x = suit.feet.x, y = suit.feet.y;
  const mid = Math.round(x - l.slip[0] * h - Math.sign(l.slip[0]) * (wide / 2 + 7)), top = Math.round(y - (phone ? Math.max(l.slip[1], 0.5) : l.slip[1]) * h);
  return {
    id, feet: { x, y: Math.round(y - l.body.from * h) }, height: Math.round((l.body.to - l.body.from) * h), before: l.body.before * h, behind: l.body.behind * h,
    intent: { x: mid, y: top + SIGN_H }, plate: { x: Math.round(mid - wide / 2), y: top + SIGN_H + (phone ? PHONE_UP : 5), w: wide, h: 26 },
    face: { x: Math.round(x - (l.face[0] + (kneels ? 0.14 * l.face[1] ** 2 : 0)) * h), y: Math.round(y - l.face[1] * (kneels ? 0.83 : 1) * h) },
  };
}
