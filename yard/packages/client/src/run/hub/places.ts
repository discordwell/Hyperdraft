// Where things stand between cases (office-and-city.md §3.3, §3.4, §5): each open lead's pins on the map (one per
// route of a split lead), the stations of a district, the buildings of an act's days off, and a picture fitted into a
// box. Pure functions of the observation, the content and the city, so tests check them without a browser.

import type { ActNo, BoardView, CaseId, Content, LeadId, LeadView } from "@yard/core";
import type { BuildingId, City, CityDistrict, Pt } from "@yard/content-noir";
import { dayOffBuilding, noirCity, noirStory } from "@yard/content-noir";
import type { Rect } from "../../shared/layout/screens.ts";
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
export function contactOf(city: City, lead: LeadId, caseId: CaseId): string | null {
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

/**
 * Moves pins whose boxes (the ring and the tag under it, `w` by `h`, the ring's middle `top` below the box's top) meet
 * another pin's or a fixed box (a building's sign, a district's name) apart, the pins only, along the axis that parts
 * them least, until none meet or `rounds` have passed (§3.3: every pin's facts stay readable). Coincident pins part
 * across, in board order.
 */
export function separate(points: readonly { readonly x: number; readonly y: number }[], fixed: readonly Box[], w: number, h: number, top: number, rounds = 60, bounds: Box | null = null): { x: number; y: number }[] {
  // A pin's box kept inside the bounds (the picture on screen), so no tag is cut by the screen's edge.
  const keep = (p: { x: number; y: number }) => {
    if (bounds === null) return;
    p.x = Math.min(Math.max(p.x, bounds.x + w / 2), bounds.x + bounds.w - w / 2);
    p.y = Math.min(Math.max(p.y, bounds.y + top), bounds.y + bounds.h - (h - top));
  };
  const out = points.map((p) => ({ x: p.x, y: p.y }));
  out.forEach(keep);
  const boxOf = (p: { x: number; y: number }): Box => ({ x: p.x - w / 2, y: p.y - top, w, h });
  const overlap = (a: Box, b: Box) => ({ dx: Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), dy: Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) });
  const push = (p: { x: number; y: number }, a: Box, b: Box, share: number, tie: number) => {
    const o = overlap(a, b);
    if (o.dx <= 0 || o.dy <= 0) return false;
    const ca = { x: a.x + a.w / 2, y: a.y + a.h / 2 };
    const cb = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
    if (o.dx <= o.dy) p.x += (ca.x === cb.x ? tie : Math.sign(ca.x - cb.x)) * (o.dx + 2) * share;
    else p.y += (ca.y === cb.y ? tie : Math.sign(ca.y - cb.y)) * (o.dy + 2) * share;
    keep(p);
    return true;
  };
  for (let r = 0; r < rounds; r++) {
    let moved = false;
    for (let i = 0; i < out.length; i++) {
      for (let j = i + 1; j < out.length; j++) {
        const a = boxOf(out[i]!);
        const b = boxOf(out[j]!);
        if (push(out[i]!, a, b, 0.5, -1)) {
          push(out[j]!, b, a, 0.5, 1);
          moved = true;
        }
      }
      for (const f of fixed) if (push(out[i]!, boxOf(out[i]!), f, 1, 1)) moved = true;
    }
    if (!moved) break;
  }
  return out;
}

/** The run bar's height over a place's picture. */
const BAR = 36;

/**
 * A picture of aspect `w` by `h` fitted whole inside a box (`contain`), centred across; down the box, under the run bar
 * where there is room for it and centred in what is left (a 4:3 screen's spare height split above and below).
 */
export function containIn(box: { readonly w: number; readonly h: number }, w: number, h: number): Rect {
  const k = Math.min(box.w / w, box.h / h);
  const pw = w * k;
  const ph = h * k;
  const spare = box.h - ph;
  return { x: (box.w - pw) / 2, y: Math.min(spare, BAR + Math.max(0, spare - BAR) / 2), w: pw, h: ph };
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
