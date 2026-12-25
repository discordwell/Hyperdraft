// Where everybody of a fight stands, by who they are: a radiator is low and wide, a clock tall and narrow. One pure reckoning for the page (their
// plates, their signs) and for the stage (their pictures).

import type { FigureId, Point, Rect } from "../../../packages/shell/src/game.ts";
import { PICTURES } from "./painted.ts";

export type Body = { readonly uid: number; readonly enemy: string };

/** The figures' feet, height and the plates' places, in the design box. `intent`: the middle of the foot of its signs. `width`: of what is seen. */
export type Placed = { readonly id: FigureId; readonly art: string; readonly feet: Point; readonly height: number; readonly width: number; readonly left: number; readonly plate: Rect; readonly intent: Point; /** How far it hangs over the floor, as a share of its height. */ readonly lift?: number; /** The middle of the thing it is a part of. */ readonly whole?: number };

/** How high each is, against one of the common size, and whether it hangs from above, or how far over the floor, in its own height. `trails`: the share of its width that only lies on the floor before it. */
const SIZE: Readonly<Record<string, { readonly tall: number; readonly hangs?: true; readonly over?: number; readonly trails?: number }>> = {
  // Act 3, by the ids its pictures are ordered under.
  race: { tall: 0.4 }, printer: { tall: 1.06 }, turnstile: { tall: 0.62 }, balancer: { tall: 1.1 }, update: { tall: 0.96 }, meeting: { tall: 0.62 }, pointer: { tall: 0.7 }, regression: { tall: 1 }, pager: { tall: 0.36, over: 0.9 }, deadline: { tall: 1.12 },
  mock: { tall: 1.14 }, parcel: { tall: 0.3 }, debt: { tall: 1 }, bottleneck: { tall: 1.06 }, car: { tall: 0.34 }, consensus: { tall: 1.14 },
  cron: { tall: 1.14 }, leak: { tall: 0.56 }, zombie: { tall: 0.64 }, body: { tall: 0.34 }, cookie: { tall: 0.84 }, spam: { tall: 1.02 }, heisenbug: { tall: 0.74 }, watchdog: { tall: 0.74 }, daemon: { tall: 0.6 },
  krampus_list: { tall: 1.2, trails: 0.42 }, krampus_chain: { tall: 1.2 },
  timeout_small: { tall: 0.4, hangs: true }, timeout: { tall: 0.54, hangs: true }, timeout_big: { tall: 0.68, hangs: true }, firewall: { tall: 1.14 }, captcha: { tall: 1.14 },
  phish: { tall: 0.46 }, creep: { tall: 0.96 }, shoot: { tall: 0.5 }, garbage: { tall: 0.62 }, deadlock: { tall: 0.5 }, recursion: { tall: 0.62 }, recursion_mid: { tall: 0.48 }, recursion_small: { tall: 0.36 }, recursion_last: { tall: 0.26 }, rollback: { tall: 1.06 }, fork: { tall: 0.36 }, stairs: { tall: 0.8 },
  loop: { tall: 0.7 }, zone: { tall: 1 }, globe: { tall: 1.08 }, cloud: { tall: 1.06 }, queen: { tall: 0.8 }, ant: { tall: 0.3 },
};

/** Whose picture stands for a foe: three icicles are one picture in three sizes, the snowman lying down is the snowman, two heads are one goose. */
const SAME: Readonly<Record<string, string>> = { timeout_small: "timeout", timeout_big: "timeout", body: "zombie", merge2: "merge", recursion_mid: "recursion", recursion_small: "recursion", recursion_last: "recursion", lights_green: "lights", lights_white: "lights", krampus_list: "list", krampus_chain: "chain", krampus_basket: "basket" };
export const pictureOf = (enemy: string): string => SAME[enemy] ?? enemy;

/**
 * Foes that are parts of one thing: a goose with two heads, a cupboard with four drawers. The thing is drawn once, for as long as any part of it
 * stands (theatre.tsx), and each part has its signs and its plate where it is on it. `at`: the part's middle and its height over the floor as shares
 * of the thing's height, by its place among them; `side`: which side of the thing its plate and signs stand on, or under and over it.
 */
type Whole = { readonly tall: number; readonly part: (b: Body) => number; readonly at: readonly { readonly x: number; readonly up: number; readonly side?: -1 | 1 }[] };
export const WHOLES: Readonly<Record<string, Whole>> = {
  merge: { tall: 1.12, part: (b) => (b.enemy === "merge" ? 0 : 1), at: [{ x: -0.36, up: 0.82 }, { x: 0.36, up: 1 }] },
  lights: { tall: 1.26, part: (b) => ["lights", "lights_green", "lights_white"].indexOf(b.enemy), at: [{ x: -0.44, up: 1 }, { x: 0, up: 0.82 }, { x: 0.44, up: 0.64 }] },
  // He and the basket between his knees; its signs stand in the air left of him, over its rim.
  krampus_basket: { tall: 1.2, part: (b) => (b.enemy === "basket" ? 1 : 0), at: [{ x: 0.06, up: 1.01 }, { x: -0.24, up: 0.7 }] },
  legacy: { tall: 1.3, part: (b) => b.uid % 4, at: [{ x: -0.2, up: 0.74, side: -1 }, { x: 0.2, up: 0.74, side: 1 }, { x: -0.2, up: 0.34, side: -1 }, { x: 0.2, up: 0.34, side: 1 }] },
};
export const wholeOf = (enemy: string): string | null => (enemy === "merge2" ? "merge" : enemy === "basket" ? "krampus_basket" : enemy.startsWith("lights_") ? "lights" : enemy in WHOLES ? enemy : null);

/** Which painted pose stands for a pose the stage asks of him: his two blows by turns. The way back out of a hit is the hit once more, or it is over before it is seen. */
export const HIS: Readonly<Record<string, string>> = { idle: "rest", play: "act", attack: "swing", attack2: "act", guard: "guard", hit: "hit", recover: "hit", open: "open", dry: "dry" };
export const hisPose = (pose: string): string => `santa.${HIS[pose] ?? "rest"}`;

const COMMON = 310, GAP = 14;
const shape = (picture: string): { readonly wide: number; readonly foot: number } => { const p = PICTURES[`${picture}.rest`]; return p === undefined ? { wide: 0.5, foot: 0.5 } : { wide: p.w / p.h, foot: p.foot ?? 0.5 }; };

/** `u`: how large all is drawn, against a desk. `from`, `to`: the part of the floor that is the foes'. `room`: how high a figure may be. `ceiling`: where what hangs hangs from. `plateY`: the row of the plates. */
export function standing(bodies: readonly Body[], on: { readonly from: number; readonly to: number; readonly floor: number; readonly room: number; readonly ceiling: number; readonly plateY: number; readonly plateH: number; readonly u: number }): readonly Placed[] {
  const base = Math.min(COMMON * on.u, on.room / 1.14), PLATE = on.u < 1 ? 128 : 216, PLATE_LEAST = on.u < 1 ? 92 : 148, low = on.u < 1 ? 16 : 26;
  type Slot = { readonly of: readonly Body[]; readonly whole: string | null; readonly h: number; readonly w: number; readonly stands: number; readonly foot: number; readonly room: number };
  const slots: Slot[] = [];
  for (const b of bodies) {
    const whole = wholeOf(b.enemy);
    if (whole !== null && slots.some((s) => s.whole === whole)) continue;
    const s = shape(pictureOf(whole ?? b.enemy)), h = Math.min(on.room, base * (whole === null ? (SIZE[b.enemy]?.tall ?? 1) : WHOLES[whole]!.tall)), w = h * s.wide, stands = w * (1 - (SIZE[b.enemy]?.trails ?? 0));
    const of = whole === null ? [b] : bodies.filter((x) => wholeOf(x.enemy) === whole), sides = whole !== null && on.u === 1 && WHOLES[whole]!.at.some((a) => a.side !== undefined);
    slots.push({ of, whole, h, w, stands, foot: s.foot, room: sides ? w + 2 * (PLATE + GAP) : Math.max(stands, of.length * (PLATE_LEAST + GAP) - GAP) });
  }
  // Too wide for the floor, all are drawn smaller alike; room to spare goes between them, but no more than a stride.
  const free = on.to - on.from - GAP * (slots.length - 1), wide = slots.reduce((n, s) => n + s.room, 0), k = Math.min(1, free / Math.max(1, wide));
  const gap = GAP + Math.min(70, Math.max(0, free - wide) / (slots.length + 1));
  let x = (on.from + on.to - wide * k - gap * (slots.length - 1)) / 2;
  return slots.flatMap((s): Placed[] => {
    const h = s.h * k, w = s.w * k, room = s.room * k, mid = x + room / 2, left = mid + (s.stands * k) / 2 - w;
    x += room + gap;
    if (s.whole === null) {
      const b = s.of[0]!, plate = Math.min(PLATE, room + gap - 6), hangs = SIZE[b.enemy]?.hangs === true, over = hangs ? on.floor - on.ceiling - h : (SIZE[b.enemy]?.over ?? 0) * h;
      return [{ id: `e${b.uid}`, art: `enemy/${b.enemy}`, feet: { x: left + w * s.foot, y: on.floor }, height: h, width: w, left, plate: { x: Math.round(mid - plate / 2), y: on.plateY, w: Math.round(plate), h: on.plateH }, intent: { x: mid, y: on.floor - over - h - 12 }, ...(over > 0 ? { lift: over / h } : {}) }];
    }
    const def = WHOLES[s.whole]!;
    return s.of.map((b, i): Placed => {
      const at = def.at[def.part(b)]!, cx = mid + at.x * h, y = on.floor - at.up * h, part = { id: `e${b.uid}`, art: `enemy/${s.whole}~${def.part(b)}`, feet: { x: cx, y: at.side === undefined ? on.floor : y + h * 0.2 }, height: at.side === undefined ? h * at.up : h * 0.25, width: h * 0.3, left: cx - h * 0.15, whole: mid };
      const one = (room - GAP * (s.of.length - 1)) / s.of.length, row = mid - room / 2 + i * (one + GAP);
      if (at.side === undefined || on.u < 1) return { ...part, plate: { x: Math.round(row), y: on.plateY, w: Math.round(one), h: on.plateH }, intent: at.side === undefined ? { x: cx, y: y - 10 } : { x: mid, y: on.floor - h - 8 } };
      const px = at.side < 0 ? left - GAP - PLATE * k : left + w + GAP;
      return { ...part, plate: { x: Math.round(px), y: Math.round(y + low), w: Math.round(PLATE * k), h: on.plateH }, intent: { x: px + (PLATE * k) / 2, y: y + low - 26 } };
    });
  });
}

/** Where the thing itself stands: its feet and height, read off its `n`th part. */
export function wholeAt(whole: string, n: number, part: { readonly feet: Point; readonly height: number }, floor: number): { readonly feet: Point; readonly height: number } {
  const at = WHOLES[whole]!.at[n]!, h = at.side === undefined ? part.height / at.up : part.height / 0.25, s = shape(whole), w = h * s.wide;
  return { feet: { x: part.feet.x - at.x * h - w / 2 + w * s.foot, y: floor }, height: h };
}
