// Where everybody of a fight stands, by who they are: a radiator is low and wide, a clock tall and narrow. One pure reckoning for the page (their
// plates, their signs) and for the stage (their pictures).

import type { FigureId, Point, Rect } from "../../../packages/shell/src/game.ts";
import { type Picture, PICTURES } from "./painted.ts";

export type Body = { readonly uid: number; readonly enemy: string; readonly traits?: readonly { readonly id: string; readonly n?: number }[] };

/** The figures' feet, height and the plates' places, in the design box. `intent`: the middle of the foot of its signs. `width`: of what is seen. */
export type Placed = { readonly id: FigureId; readonly art: string; readonly feet: Point; readonly height: number; readonly width: number; readonly left: number; readonly plate: Rect; readonly intent: Point; /** How far it hangs over the floor, as a share of its height. */ readonly lift?: number; /** Where at its left it begins to be meant, if others stand in front of it. */ readonly from?: number; /** Where a card is let go over it, for a part of a thing whose plates stand in a row under it: the strip over its own. */ readonly place?: Rect; /** The middle of the thing it is a part of. */ readonly whole?: number; /** One more of the foe with this figure, which has no plate of its own: a carriage, an ant. */ readonly of?: FigureId };

/** How high each is, against one of the common size, and whether it hangs from above, or how far over the floor, in its own height. `trails`: the share of its width that only lies on the floor before it; `laps`: the share at its right that the next one may stand over, a tower's loose cables, the tail of a car in a queue; `lane`: the share at its left that those before it stand in front of, the near half of a gate with the cars at it. */
const SIZE: Readonly<Record<string, { readonly tall: number; readonly hangs?: true; readonly over?: number; readonly trails?: number; readonly laps?: number; readonly lane?: number }>> = {
  // Act 3, by the ids its pictures are ordered under.
  race: { tall: 0.4 }, printer: { tall: 1.06 }, turnstile: { tall: 0.62 }, balancer: { tall: 1.1 }, update: { tall: 0.96 }, meeting: { tall: 0.62 }, pointer: { tall: 0.7 }, regression: { tall: 1 }, pager: { tall: 0.36, over: 0.9 }, deadline: { tall: 1.12 },
  mock: { tall: 1.14 }, parcel: { tall: 0.3 }, debt: { tall: 1 }, bottleneck: { tall: 1.06, lane: 0.55 }, car: { tall: 0.34, laps: 0.35 }, consensus: { tall: 1.14, laps: 0.15 },
  cron: { tall: 1.14 }, leak: { tall: 0.56 }, zombie: { tall: 0.64 }, body: { tall: 0.34 }, cookie: { tall: 0.84 }, spam: { tall: 1.02 }, terms: { tall: 1.04 }, heisenbug: { tall: 0.74 }, watchdog: { tall: 0.74 }, daemon: { tall: 0.6 },
  krampus_list: { tall: 1.2, trails: 0.42 }, krampus_chain: { tall: 1.2 },
  timeout_small: { tall: 0.4, hangs: true }, timeout: { tall: 0.54, hangs: true }, timeout_big: { tall: 0.68, hangs: true }, firewall: { tall: 1.14 }, captcha: { tall: 1.14 },
  carriage: { tall: 0.42 },
  phish: { tall: 0.46 }, creep: { tall: 0.96 }, shoot: { tall: 0.5 }, garbage: { tall: 0.62 }, deadlock: { tall: 0.5 }, recursion: { tall: 0.62 }, recursion_mid: { tall: 0.48 }, recursion_small: { tall: 0.36 }, recursion_last: { tall: 0.26 }, rollback: { tall: 1.06 }, fork: { tall: 0.36 }, stairs: { tall: 0.8 },
  loop: { tall: 0.7 }, zone: { tall: 1 }, globe: { tall: 1.08 }, cloud: { tall: 1.06 }, queen: { tall: 0.8 }, ant: { tall: 0.3 },
};

/** Whose picture stands for a foe: three icicles are one picture in three sizes, the snowman lying down is the snowman, two heads are one goose. */
const SAME: Readonly<Record<string, string>> = { timeout_small: "timeout", timeout_big: "timeout", body: "zombie", merge2: "merge", recursion_mid: "recursion", recursion_small: "recursion", recursion_last: "recursion", lights_green: "lights", lights_white: "lights", krampus_list: "list", krampus_chain: "chain", krampus_basket: "basket" };
export const pictureOf = (enemy: string): string => SAME[enemy] ?? enemy;

/** How a foe looks for as long as it is so, by what it carries (content/green.ts, red.ts): the state its picture is painted in, `<id>.<state>`; null as it looks at first. */
const LOOKS: Readonly<Record<string, (n: (trait: string) => number | undefined) => string | null>> = {
  watchdog: (n) => (n("wants") === 0 ? "fed" : null),
  globe: (n) => (n("broken") === undefined ? null : "broken"), deadlock: (n) => (n("locked") === undefined ? null : "both"), recursion_last: () => "last",
  update: (n) => (n("weak") !== undefined ? "down" : (n("down") ?? 3) <= 2 ? "half" : null), balancer: (n) => (n("ajar") === undefined ? null : "open"),
  debt: (n) => (n("taken") === undefined ? null : "empty"), consensus: (n) => (n("vote") === undefined ? null : "lit"),
};
export const looksOf = (b: Body): string | null => LOOKS[b.enemy]?.((id) => { const t = b.traits?.find((x) => x.id === id); return t === undefined ? undefined : (t.n ?? 0); }) ?? null;
/** The stage's key of a foe's picture: one in another state is the same figure drawn otherwise (stage/director.ts `figureIn`). */
const artOf = (b: Body): string => { const s = looksOf(b); return `enemy/${b.enemy}${s === null ? "" : `+${s}`}`; };

/**
 * One body that is many: a carriage behind the locomotive for each it has, an ant on the road for each there is. `is`: whose picture they are;
 * `n`: how many beside the body itself. `at`: where the i-th of them stands from the body's right edge, and how large, in widths of one.
 */
type Many = { readonly is: string; readonly n: (b: Body) => number; readonly at: (i: number, n: number) => { readonly x: number; readonly up: number; readonly k: number }; /** How wide a floor they take, in the common height; none for one that takes what they need. */ readonly wide?: number };
const ofTrait = (b: Body, id: string): number => b.traits?.find((t) => t.id === id)?.n ?? 0;
/** Each carriage a little further off round the bend. */
const SHRINKS = 0.84;
const MANY: Readonly<Record<string, Many>> = {
  loop: { is: "carriage", n: (b) => Math.min(9, ofTrait(b, "carriages")), at: (i) => ({ x: (1 - SHRINKS ** i) / (1 - SHRINKS), up: 0.1 * i, k: SHRINKS ** i }) },
  // The road comes up from far off at the right, in two rows that do not keep step.
  ant: { is: "ant", n: (b) => Math.min(40, Math.max(0, ofTrait(b, "ants") - 1)), wide: 1.5, at: (i, n) => { const t = (i + 1) / Math.max(8, n); return { x: t, up: 0.95 * t + (i % 2 === 0 ? 0.34 * (1 - t * 0.6) : 0), k: 1 - 0.5 * t }; } },
};

/**
 * Foes that are parts of one thing: a goose with two heads, a cupboard with four drawers. The thing is drawn once, for as long as any part of it
 * stands (theatre.tsx), and each part has its signs and its plate where it is on it. `at`: the part's middle and its height over the floor as shares
 * of the thing's height, by its place among them; `side`: which side of the thing its plate and signs stand on, or under and over it.
 */
type Whole = { readonly tall: number; /** Drawn as a picture in this state. */ readonly looks?: string; readonly part: (b: Body, i: number) => number; /** The part whose thing it is, by its place: beaten, it takes all of it along. */ readonly body?: number; readonly at: readonly { readonly x: number; readonly up: number; readonly side?: -1 | 1; /** Where a part that lies on the body is on the picture: from where to where of the middle, and how far up. */ readonly lies?: { readonly from: number; readonly to: number; readonly up: number } }[] };
export const WHOLES: Readonly<Record<string, Whole>> = {
  merge: { tall: 1.12, part: (b) => (b.enemy === "merge" ? 0 : 1), at: [{ x: -0.36, up: 0.82 }, { x: 0.36, up: 1 }] },
  lights: { tall: 1.26, part: (b) => ["lights", "lights_green", "lights_white"].indexOf(b.enemy), at: [{ x: -0.44, up: 0.95 }, { x: 0, up: 0.77 }, { x: 0.44, up: 0.58 }] },
  // The two crabs with their claws shut on each other, until one is hit.
  deadlock: { tall: 0.5, looks: "both", part: (_, i) => i, at: [{ x: -0.72, up: 1 }, { x: 0.72, up: 1 }] },
  // He and the basket between his knees; its signs stand in the air left of him, over its rim.
  krampus_basket: { tall: 1.2, body: 0, part: (b) => (b.enemy === "basket" ? 1 : 0), at: [{ x: 0.06, up: 1.01 }, { x: -0.24, up: 0.7, lies: { from: -0.26, to: 0.07, up: 0.54 } }] },
  legacy: { tall: 1.3, part: (b) => b.uid % 4, at: [{ x: -0.2, up: 0.74, side: -1 }, { x: 0.2, up: 0.74, side: 1 }, { x: -0.2, up: 0.34, side: -1 }, { x: 0.2, up: 0.34, side: 1 }] },
};
export const wholeOf = (enemy: string): string | null => (enemy === "merge2" ? "merge" : enemy === "basket" ? "krampus_basket" : enemy.startsWith("lights_") ? "lights" : enemy in WHOLES ? enemy : null);
/** The picture of a whole thing, and of one foe as it looks now. */
const wholePicture = (whole: string): string => `${pictureOf(whole)}${((l) => (l === undefined ? "" : `.${l}`))(WHOLES[whole]!.looks)}`;
const stateIn = (b: Body): string => `${pictureOf(b.enemy)}${((l) => (l === null ? "" : `.${l}`))(looksOf(b))}`;
/** The thing a foe is a part of now: two crabs are one only while neither lets go, once they are painted so. */
const partOf = (b: Body, bodies: readonly Body[]): string | null => (b.enemy === "deadlock" && (looksOf(b) === null || bodies.filter((x) => x.enemy === b.enemy).length < 2 || PICTURES["deadlock.both"] === undefined) ? null : wholeOf(b.enemy));

/** Which painted pose stands for a pose the stage asks of him: his two blows by turns. The way back out of a hit is the hit once more, or it is over before it is seen. */
export const HIS: Readonly<Record<string, string>> = { idle: "rest", play: "act", attack: "swing", attack2: "act", guard: "guard", hit: "hit", recover: "hit", open: "open", dry: "dry", down: "down" };
export const hisPose = (pose: string): string => `santa.${HIS[pose] ?? "rest"}`;

/** `LEAST`: smaller than this they are not drawn to keep the desk in sight. */
const COMMON = 310, GAP = 14, LEAST = 0.68;
/** Those that stand edge to edge, on one rail. */
const JOINED = "balancer";
/** The picture of somebody: `<id>` at rest, `<id>.<state>` in a state or a pose; one that is not painted in that state is drawn as at rest. */
export const pictured = (name: string): Picture | undefined => PICTURES[name] ?? PICTURES[`${name.split(".")[0]}.rest`];
/** `picture`: whose, with `.<state>` where it is in one; `tall`: how high it is in that state against itself at rest, all being painted at one scale. */
const shape = (picture: string): { readonly wide: number; readonly foot: number; readonly tall: number } => { const p = pictured(picture); return p === undefined ? { wide: 0.5, foot: 0.5, tall: 1 } : { wide: p.w / p.h, foot: p.foot ?? 0.5, tall: p.h / pictured(picture.split(".")[0]!)!.h }; };

/** Whether a foe hangs from above: whoever sleeps under it is in sight. */
export const hangs = (enemy: string | undefined): boolean => SIZE[enemy ?? ""]?.hangs === true;

/** Where somebody sleeps: at the right edge, a step behind those who fight. In the stage's px. */
export const sleeperAt = (w: number, feet: number, u: number): Rect => ({ x: w - 300 * u, y: feet - 14 - 200 * u, w: 300 * u, h: 200 * u });

/** `u`: how large all is drawn, against a desk. `from`, `to`: the part of the floor that is the foes', and `edge`: how far they may go where they would get too small on it. `room`: how high a figure may be. `ceiling`: where what hangs hangs from. `plateY`: the row of the plates. */
export function standing(bodies: readonly Body[], on: { readonly from: number; readonly to: number; readonly edge: number; readonly floor: number; readonly room: number; readonly ceiling: number; readonly plateY: number; readonly plateH: number; /** Where his own plate ends: none of theirs begins before it. */ readonly past: number; readonly u: number }): readonly Placed[] {
  const base = Math.min(COMMON * on.u, on.room / 1.14), PLATE = on.u < 1 ? 128 : 216, PLATE_LEAST = on.u < 1 ? 92 : 148, low = on.u < 1 ? 16 : 26;
  type Slot = { readonly of: readonly Body[]; readonly whole: string | null; readonly h: number; readonly w: number; readonly stands: number; readonly lap: number; readonly lane: number; readonly foot: number; readonly room: number; readonly many: readonly { readonly x: number; readonly up: number; readonly h: number; readonly w: number; readonly foot: number }[] };
  const slots: Slot[] = [];
  for (const b of bodies) {
    const whole = partOf(b, bodies);
    if (whole !== null && slots.some((s) => s.whole === whole)) continue;
    const s = shape(whole === null ? stateIn(b) : wholePicture(whole)), h = Math.min(on.room, base * (whole === null ? (SIZE[b.enemy]?.tall ?? 1) * (b.enemy in SAME ? 1 : s.tall) : WHOLES[whole]!.tall)), w = h * s.wide, lap = w * (SIZE[b.enemy]?.laps ?? 0), lane = slots.length === 0 ? 0 : (SIZE[b.enemy]?.lane ?? 0), stands = w * (1 - (SIZE[b.enemy]?.trails ?? 0) - lane) - lap;
    const of = whole === null ? [b] : bodies.filter((x) => partOf(x, bodies) === whole), sides = whole !== null && on.u === 1 && WHOLES[whole]!.at.some((a) => a.side !== undefined);
    const m = whole === null ? MANY[b.enemy] : undefined, n = m?.n(b) ?? 0, one = shape(m?.is ?? ""), oh = base * (SIZE[m?.is ?? ""]?.tall ?? 1), ow = oh * one.wide, road = (m?.wide ?? 0) * base;
    const many = Array.from({ length: n }, (_, i) => { const a = m!.at(i, n); return { x: w + (m!.wide === undefined ? a.x * ow : a.x * Math.max(0, road - w - ow * 0.5)), up: a.up * oh, h: oh * a.k, w: ow * a.k, foot: one.foot }; });
    if (b.enemy === JOINED) { slots.push({ of, whole, many: [], h, w, stands, lap, lane, foot: s.foot, room: Math.max(w, PLATE_LEAST + 6) - GAP }); continue; }
    const reaches = Math.max(stands, road, ...many.map((o) => o.x + o.w));
    slots.push({ of, whole, many, h, w, stands, lap, lane, foot: s.foot, room: many.length > 0 ? reaches : sides ? w + 2 * (PLATE + GAP) : Math.max(stands, of.length * (PLATE_LEAST + GAP) - GAP) });
  }
  // Too wide for the floor, all are drawn smaller alike; room to spare goes between them, but no more than a stride.
  const wide = slots.reduce((n, s) => n + s.room, slots.at(-1)?.lap ?? 0), gaps0 = GAP * (slots.length - 1), to = Math.min(on.edge, Math.max(on.to, on.from + LEAST * wide + gaps0)), free = to - on.from - gaps0, k = Math.min(1, free / Math.max(1, wide));
  const gap = GAP + Math.min(70, Math.max(0, free - wide) / Math.max(1, slots.length - 1));
  const joined = (s: Slot | undefined): boolean => s?.of[0]!.enemy === JOINED, gaps = slots.map((s, i) => (i === slots.length - 1 ? 0 : joined(s) && joined(slots[i + 1]) ? GAP * k : gap));
  /** Regression (a newcomer on a phone, 2026-12-27): with four foes there the first one's plate lay on the end of his, where one sees what he is about to lose. */
  const clear = (px: number, w: number): { readonly x: number; readonly w: number } => { const left = Math.max(px, on.past); return { x: Math.round(left), w: Math.round(w - (left - px)) }; };
  let x = (on.from + to - wide * k - gaps.reduce((n, g) => n + g, 0)) / 2;
  return slots.flatMap((s, nth): Placed[] => {
    const h = s.h * k, w = s.w * k, room = s.room * k, mid = x + (s.many.length > 0 ? Math.max(w, PLATE_LEAST) / 2 : room / 2), left = mid + (s.stands / 2 + s.lap) * k - w;
    x += room + gaps[nth]!;
    if (s.whole === null) {
      const b = s.of[0]!, plate = Math.min(PLATE, (s.many.length > 0 ? Math.max(w, PLATE_LEAST) : room) + (joined(s) ? GAP * k : gap) - 6), over = hangs(b.enemy) ? on.floor - on.ceiling - h : (SIZE[b.enemy]?.over ?? 0) * h;
      // The furthest first: whoever is nearer is drawn over them.
      const others = s.many.map((o, i): Placed => ({ id: `e${b.uid}-${i}`, of: `e${b.uid}`, art: `enemy/${MANY[b.enemy]!.is}`, feet: { x: left + (o.x + o.w * o.foot) * k, y: on.floor - o.up * k }, height: o.h * k, width: o.w * k, left: left + o.x * k, plate: { x: 0, y: 0, w: 0, h: 0 }, intent: { x: 0, y: 0 } })).reverse();
      // A step back from those who stand in front of it: the stage draws by the feet.
      return [...others, { id: `e${b.uid}`, art: artOf(b), feet: { x: left + w * s.foot, y: on.floor - (s.lane > 0 ? 8 * on.u : 0) }, ...(s.lane > 0 ? { from: mid - room / 2 } : {}), height: h, width: w, left, plate: { ...clear(mid - plate / 2, plate), y: on.plateY, h: on.plateH }, intent: { x: mid, y: on.floor - over - h - 12 }, ...(over > 0 ? { lift: over / h } : {}) }];
    }
    const def = WHOLES[s.whole]!, place = (b: Body, i: number): number => def.at[def.part(b, i)]!.x;
    // Their plates stand in the order the parts have on the picture: his basket is left of him.
    const rowed = s.of.map((b, i) => ({ i, x: place(b, i) })).sort((a, b) => a.x - b.x).map((p) => p.i);
    return s.of.map((b, i): Placed => {
      const n = def.part(b, i), at = def.at[n]!, cx = mid + at.x * h, y = on.floor - at.up * h, part = { id: `e${b.uid}`, art: `enemy/${s.whole}~${n}`, feet: { x: cx, y: at.side === undefined ? on.floor : y + h * 0.2 }, height: at.side === undefined ? h * at.up : h * 0.25, width: h * 0.3, left: cx - h * 0.15, whole: mid };
      const one = (room - GAP * (s.of.length - 1)) / s.of.length, row = mid - room / 2 + rowed.indexOf(i) * (one + GAP);
      const plate = { ...clear(row, one), y: on.plateY, h: on.plateH }, foot = on.plateY + on.plateH, strip = (top: number): Rect => ({ x: plate.x - 2, y: top, w: plate.w + 4, h: foot - top });
      // Whose thing it is has all of it but what is another part's: whoever pulls a card at Krampus's face means him, and at the basket the basket.
      if (at.side === undefined || on.u < 1) return { ...part, place: def.body === undefined ? strip(on.floor - h) : at.lies !== undefined ? ((x, r) => ({ x, y: on.floor - h * at.lies!.up, w: r - x, h: foot - on.floor + h * at.lies!.up }))(Math.min(plate.x - 2, mid + at.lies.from * h), Math.max(plate.x + plate.w + 2, mid + at.lies.to * h)) : ((r) => ({ x: Math.min(left, plate.x - 2), y: on.floor - h, w: r - Math.min(left, plate.x - 2), h: foot - on.floor + h }))(Math.max(left + w, plate.x + plate.w + 2)), plate, intent: at.side === undefined ? { x: on.u < 1 && def.body === undefined ? plate.x + plate.w / 2 : cx, y: y - 10 } : /* On a phone the row of its hits is wider than its plate, and begins with it. */ on.u < 1 ? { x: plate.x + 70, y: plate.y - 24 } : { x: plate.x + plate.w / 2, y: on.floor - h - 8 } };
      const px = at.side < 0 ? left - GAP - PLATE * k : left + w + GAP;
      return { ...part, plate: { x: Math.round(px), y: Math.round(y + low), w: Math.round(PLATE * k), h: on.plateH }, intent: { x: px + (PLATE * k) / 2, y: y + low - 26 } };
    });
  });
}

/** The box of the thing's picture on the page, by where its `n`th part is placed. */
export function wholeBox(whole: string, n: number, f: Placed): Rect {
  const { up } = WHOLES[whole]!.at[n]!, h = f.height / up, w = h * shape(wholePicture(whole)).wide;
  return { x: f.whole! - w / 2, y: f.feet.y - h, w, h };
}

/** Where the thing itself stands: its feet and height, read off its `n`th part. */
export function wholeAt(whole: string, n: number, part: { readonly feet: Point; readonly height: number }, floor: number): { readonly feet: Point; readonly height: number } {
  const at = WHOLES[whole]!.at[n]!, h = at.side === undefined ? part.height / at.up : part.height / 0.25, s = shape(wholePicture(whole)), w = h * s.wide;
  return { feet: { x: part.feet.x - at.x * h - w / 2 + w * s.foot, y: floor }, height: h };
}
