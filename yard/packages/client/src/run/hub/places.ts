// Where things stand between cases (office-and-city.md §3.3, §3.4, §5): each open lead's pins on the map (one per
// route of a split lead), the stations of a district, the buildings of an act's days off, and a picture fitted into a
// box. Pure functions of the observation, the content and the city, so tests check them without a browser.

import type { ActNo, BoardView, CaseId, Content, LeadId, LeadView } from "@yard/core";
import type { BuildingId, City, CityDistrict, Pt } from "@yard/content-noir";
import { dayOffBuilding, noirCity, noirStory } from "@yard/content-noir";
import type { Frame, Rect } from "../../shared/layout/screens.ts";
import { spare } from "../../shared/layout/screens.ts";
import { PHONE } from "../../shared/layout/phone.ts";
import { leadCases } from "../LeadCard.tsx";

export type Pin = {
  readonly lead: LeadView;
  /** The route of a split lead (rule 147), or null. */
  readonly route: number | null;
  readonly caseId: CaseId;
  readonly district: CityDistrict;
  readonly spot: Pt;
  /** The bust on the pin, or null to show a crop of its case's place. */
  readonly contact: string | null;
};

/** The contact a lead shows: the city's, else its case's speaker when that is a bust (the person who opens up). */
function contactOf(city: City, lead: LeadId, caseId: CaseId): string | null {
  const own = city.contact[lead];
  if (own !== undefined) return own;
  const speaker = noirStory.cases.find((c) => c.case === caseId)?.speaker;
  return speaker !== undefined && speaker !== "augie" ? speaker : null;
}

/** Every open lead's pins, in the board's order; a case the city does not place stands at its act's home district's middle. */
export function pinsOf(board: BoardView, content: Content, city: City = noirCity): Pin[] {
  const out: Pin[] = [];
  for (const l of board.leads) {
    const def = content.leads[l.lead];
    const cases = def === undefined ? [] : leadCases(def);
    cases.forEach((c, i) => {
      const w = city.where[c];
      out.push({ lead: l, route: cases.length > 1 ? i : null, caseId: c, district: w?.district ?? "flats", spot: w?.spot ?? [0.2, 0.4], contact: contactOf(city, l.lead, c) });
    });
  }
  return out;
}

/** The districts that hold an open lead today: their windows light on the map (§3.3). */
export function busyDistricts(pins: readonly Pin[]): ReadonlySet<CityDistrict> {
  return new Set(pins.map((p) => p.district));
}

type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

/** A pin's box is as wide and as tall as its tag makes it: one size for them all, or each its own, in the pins' order. */
type Sizes = number | readonly number[];
const sizeAt = (s: Sizes, i: number): number => (typeof s === "number" ? s : s[i]!);

/**
 * Moves pins whose boxes (the ring and the tag under it, `w` by `h`, the ring's middle `top` below the box's top) meet
 * another pin's or a fixed box (a building's sign, a district's name) apart, the pins only, along the axis that parts
 * them least, until none meet or `rounds` have passed (§3.3: every pin's facts stay readable). Coincident pins part
 * across, in board order.
 */
function separate(points: readonly { readonly x: number; readonly y: number }[], fixed: readonly Box[], wide: Sizes, tall: Sizes, top: number, rounds = 60, bounds: Box | null = null): { x: number; y: number }[] {
  // A pin's box kept inside the bounds (the picture on screen), so no tag is cut by the screen's edge.
  const keep = (p: { x: number; y: number }, i: number) => {
    if (bounds === null) return;
    const w = sizeAt(wide, i);
    p.x = Math.min(Math.max(p.x, bounds.x + w / 2), bounds.x + bounds.w - w / 2);
    p.y = Math.min(Math.max(p.y, bounds.y + top), bounds.y + bounds.h - (sizeAt(tall, i) - top));
  };
  const out = points.map((p) => ({ x: p.x, y: p.y }));
  out.forEach(keep);
  const boxOf = (i: number): Box => ({ x: out[i]!.x - sizeAt(wide, i) / 2, y: out[i]!.y - top, w: sizeAt(wide, i), h: sizeAt(tall, i) });
  const overlap = (a: Box, b: Box) => ({ dx: Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), dy: Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) });
  const push = (i: number, a: Box, b: Box, share: number, tie: number) => {
    const p = out[i]!;
    const o = overlap(a, b);
    if (o.dx <= 0 || o.dy <= 0) return false;
    const ca = { x: a.x + a.w / 2, y: a.y + a.h / 2 };
    const cb = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
    if (o.dx <= o.dy) p.x += (ca.x === cb.x ? tie : Math.sign(ca.x - cb.x)) * (o.dx + 2) * share;
    else p.y += (ca.y === cb.y ? tie : Math.sign(ca.y - cb.y)) * (o.dy + 2) * share;
    keep(p, i);
    return true;
  };
  for (let r = 0; r < rounds; r++) {
    let moved = false;
    for (let i = 0; i < out.length; i++) {
      for (let j = i + 1; j < out.length; j++) {
        const a = boxOf(i);
        const b = boxOf(j);
        if (push(i, a, b, 0.5, -1)) {
          push(j, b, a, 0.5, 1);
          moved = true;
        }
      }
      for (const f of fixed) if (push(i, boxOf(i), f, 1, 1)) moved = true;
    }
    if (!moved) break;
  }
  return out;
}

/**
 * After `separate`, each pin whose box still meets a fixed box or a pin placed before it, moved to the nearest spot
 * inside `bounds` where it meets none, searched in rings round where it stood. In a crowd `separate` pushes pins back and
 * forth between their neighbours and the signs and ends with rings on rings (unit hermark-phone, verify r1: a pin under
 * another, 19 of 32 facts out of reach). Where no spot is clear of everything (a small phone's crowded map), clear of the
 * pins at least: a pin under a pin hides its facts (mend r1: at 750 by 340 a lead's pin lay under another's face).
 * A district's name moves nobody here: it waits till it is pointed at (`coveredNames`). Regression (2026-12-27): on a
 * phone the four names, which are up on the first map alone, sent a lead of the Flats across the city to Crown Hill.
 */
export function untangle(points: readonly { readonly x: number; readonly y: number }[], fixed: readonly Box[], wide: Sizes, tall: Sizes, top: number, bounds: Box): { x: number; y: number }[] {
  type P = { readonly x: number; readonly y: number };
  const meet = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const boxOf = (p: P, i: number): Box => ({ x: p.x - sizeAt(wide, i) / 2, y: p.y - top, w: sizeAt(wide, i), h: sizeAt(tall, i) });
  const inside = (p: P, i: number) => ({
    x: Math.min(Math.max(p.x, bounds.x + sizeAt(wide, i) / 2), bounds.x + bounds.w - sizeAt(wide, i) / 2),
    y: Math.min(Math.max(p.y, bounds.y + top), bounds.y + bounds.h - (sizeAt(tall, i) - top)),
  });
  const reach = Math.hypot(bounds.w, bounds.h);
  const nearest = (i: number, off: readonly Box[]): { x: number; y: number } | null => {
    const p0 = points[i]!;
    const ok = (c: P) => !off.some((b) => meet(boxOf(c, i), b));
    if (ok(inside(p0, i))) return inside(p0, i);
    for (let r = 6; r <= reach; r += 6) {
      const steps = Math.max(8, Math.round((2 * Math.PI * r) / 12));
      for (let k = 0; k < steps; k++) {
        const a = (2 * Math.PI * k) / steps;
        const c = inside({ x: p0.x + r * Math.cos(a), y: p0.y + r * Math.sin(a) }, i);
        if (ok(c)) return c;
      }
    }
    return null;
  };
  // Placed in the board's order; one left with no clear spot by those before it is placed first instead.
  const all = (order: readonly number[]): { readonly at: { x: number; y: number }[]; readonly stuck: number | null } => {
    const at: { x: number; y: number }[] = [];
    const placed: Box[] = [];
    let stuck: number | null = null;
    for (const i of order) {
      const clear = nearest(i, [...fixed, ...placed]);
      if (clear === null) stuck ??= i;
      at[i] = clear ?? nearest(i, placed) ?? inside(points[i]!, i);
      placed.push(boxOf(at[i]!, i));
    }
    return { at, stuck };
  };
  let order: readonly number[] = points.map((_, i) => i);
  for (let n = 0; n <= points.length; n++) {
    const { at, stuck } = all(order);
    if (stuck === null) return at;
    order = [stuck, ...order.filter((i) => i !== stuck)];
  }
  return all(points.map((_, i) => i)).at;
}

/** A map pin's box for parting (§3.3): its ring and the tag under it, the ring's middle `top` below the box's top; `w` until its tag is measured. */
const PIN_BOX = { w: 136, h: 76, top: 26 } as const;
/** How far under a pin's middle its tag begins (hub/style.ts `.pin`, `.pin-tag`), and a breath under it. */
const TAG_DROP = 29;
/** The least gap between two pins' tags. */
const TAG_GAP = 6;
/** How far a loose pin leans (hub/style.ts `.pin[data-loose]`), in radians. */
const LEAN = (14 * Math.PI) / 180;

/** A pin's tag as it is drawn, and whether its pin hangs loose. */
export type Tag = { readonly w: number; readonly h: number; readonly loose: boolean };

/** A tag's box under its pin: a loose one leans about the pin, so one end hangs lower and it swings to the side. */
export function tagBox(t: Tag): { readonly w: number; readonly h: number } {
  if (!t.loose) return t;
  const swing = (PIN_BOX.top + t.h) * Math.sin(LEAN);
  return { w: t.w * Math.cos(LEAN) + 2 * swing, h: t.h + (t.w / 2) * Math.sin(LEAN) };
}

/** Where the map's pins stand: parted by `separate`, then untangled. `tags`, each one's tag as drawn, once it is; `names`, the districts' names that are up, which a pin gives way to where it can. */
export function pinSpots(points: readonly { readonly x: number; readonly y: number }[], fixed: readonly Box[], bounds: Box, tags: readonly Tag[] = [], names: readonly Box[] = []): { x: number; y: number }[] {
  const boxes = points.map((_, i) => (tags[i] === undefined ? null : tagBox(tags[i])));
  const wide = boxes.map((b) => (b === null ? PIN_BOX.w : Math.max(2 * PIN_BOX.top, b.w + TAG_GAP)));
  const tall = boxes.map((b) => (b === null ? PIN_BOX.h : PIN_BOX.top + TAG_DROP + b.h));
  return untangle(separate(points, [...fixed, ...names], wide, tall, PIN_BOX.top, 60, bounds), fixed, wide, tall, PIN_BOX.top, bounds);
}

/**
 * Which of the districts' names a pin or its tag lies on, however they were parted. Regression (2026-12-24): on a phone's
 * first map two names of the four were half read under a pin's tag.
 */
export function coveredNames(names: readonly Box[], pins: readonly { readonly x: number; readonly y: number }[], tags: readonly Tag[]): readonly boolean[] {
  return names.map((n) =>
    pins.some((p, i) => {
      const t = tags[i] === undefined ? null : tagBox(tags[i]);
      const half = Math.max(PIN_BOX.top, (t === null ? PIN_BOX.w : t.w) / 2);
      const foot = t === null ? PIN_BOX.h - PIN_BOX.top : TAG_DROP + t.h;
      return p.x + half > n.x && p.x - half < n.x + n.w && p.y + foot > n.y && p.y - PIN_BOX.top < n.y + n.h;
    }),
  );
}

/**
 * A picture of aspect `w` by `h` fitted whole inside a box (`contain`), in its middle.
 */
export function containIn(box: { readonly w: number; readonly h: number }, w: number, h: number): Rect {
  const k = Math.min(box.w / w, box.h / h);
  const pw = w * k;
  const ph = h * k;
  const spare = box.h - ph;
  return { x: (box.w - pw) / 2, y: spare / 2, w: pw, h: ph };
}

/**
 * Where a place's picture stands on its page: whole (`containIn`), but on a box wider than the picture's own shape it
 * fills the box from edge to edge at that shape, from its top edge down, what is over cut from its foot. Nothing is stretched,
 * so whatever is measured on the picture keeps its place on it.
 */
export function placeRect(frame: Frame, w: number, h: number): Rect {
  const box = frame.size;
  if (spare(frame) === 0 || box.w / box.h <= w / h) return containIn(box, w, h);
  return { x: 0, y: 0, w: box.w, h: (box.w * h) / w };
}

/** A point of the picture in the box's pixels. */
export const onPicture = (r: Rect, p: Pt): { x: number; y: number } => ({ x: r.x + p[0] * r.w, y: r.y + p[1] * r.h });

export type DayOffKind = "rest" | "study" | "fence";

/** The act's buildings for its days off, each with the days off it holds (the office holds Rest and Study, every act). */
export function buildingsOf(act: ActNo): readonly { readonly id: BuildingId; readonly offs: readonly DayOffKind[] }[] {
  const by = new Map<BuildingId, DayOffKind[]>();
  for (const off of ["rest", "study", "fence"] as const) {
    const b = dayOffBuilding(act, off);
    by.set(b, [...(by.get(b) ?? []), off]);
  }
  return [...by].map(([id, offs]) => ({ id, offs }));
}

/** The place a day off is taken in this act, as its scene names it: the cot, the desk lamp, or the act's Fence. */
export function dayOffPlace(act: ActNo, off: DayOffKind): string {
  return off === "rest" ? "The cot" : off === "study" ? "The desk lamp" : noirCity.buildings[noirCity.acts[act].fence].name;
}

/** Splits a story line's `*italic*` runs (a paper's name), for drawing; the words themselves are kept. */
export function italicRuns(line: string): { readonly text: string; readonly italic: boolean }[] {
  return line.split(/(\*[^*]+\*)/).filter((t) => t !== "").map((t) => (t.startsWith("*") && t.endsWith("*") ? { text: t.slice(1, -1), italic: true } : { text: t, italic: false }));
}

/** A line as plain words, its italic marks gone (counting words, the live region). */
export const plainStory = (line: string): string => line.replace(/\*/g, "");

/**
 * The arrivals' presses in the office, each round the middle of its own thing, a tap wide and tall at least, and inside the
 * picture. Two that share a place (two leads by the telephone, or at the window) split it side by side, and two small ones
 * beside each other part in the middle between them. Regressions (unit hermark-phone, mend r1): a second lead at the window
 * lay over the first; (2026-12-24) on a desk its card could not be taken up at the telephone; (2026-12-28, a first player by
 * thumb) a small thing's press grew to its right only, and its frame stood on the desk beside the note.
 */
export function arrivalPresses(rects: readonly Rect[], pic: Rect): Rect[] {
  const same = (a: Rect, b: Rect) => a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h;
  const grown = rects.map((r, i) => {
    const group = rects.flatMap((o, j) => (same(o, r) ? [j] : []));
    const part = r.w / group.length;
    const w = Math.max(part, PHONE.tap);
    const h = Math.min(Math.max(r.h, PHONE.tap), pic.h);
    const within = (v: number, most: number): number => Math.max(0, Math.min(v, most));
    return { x: within(r.x + (group.indexOf(i) + 0.5) * part - w / 2, pic.w - w), y: within(r.y + (r.h - h) / 2, pic.h - h), w, h };
  });
  return grown.map((r) => {
    const beside = grown.filter((o) => o !== r && o.x !== r.x && o.x < r.x + r.w && r.x < o.x + o.w && o.y < r.y + r.h && r.y < o.y + o.h);
    const from = Math.max(r.x, ...beside.filter((o) => o.x < r.x).map((o) => (o.x + o.w + r.x) / 2));
    const to = Math.min(r.x + r.w, ...beside.filter((o) => o.x > r.x).map((o) => (r.x + r.w + o.x) / 2));
    return { ...r, x: from, w: to - from };
  });
}
