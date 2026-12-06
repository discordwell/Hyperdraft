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

/**
 * Spreads points closer than `min` px round their common middle (§3.3: "pins closer than 44 px fan out round their
 * spot"), keeping their order; points already apart stay where they are.
 */
export function fanOut(points: readonly { readonly x: number; readonly y: number }[], min: number): { x: number; y: number }[] {
  const root = points.map((_, i) => i);
  const find = (i: number): number => (root[i] === i ? i : (root[i] = find(root[i]!)));
  for (let i = 0; i < points.length; i++)
    for (let j = 0; j < i; j++) if (Math.hypot(points[i]!.x - points[j]!.x, points[i]!.y - points[j]!.y) < min) root[find(i)] = find(j);
  const groups = new Map<number, number[]>();
  points.forEach((_, i) => groups.set(find(i), [...(groups.get(find(i)) ?? []), i]));
  const out = points.map((p) => ({ x: p.x, y: p.y }));
  for (const g of groups.values()) {
    if (g.length < 2) continue;
    const cx = g.reduce((a, i) => a + points[i]!.x, 0) / g.length;
    const cy = g.reduce((a, i) => a + points[i]!.y, 0) / g.length;
    // A ring whose neighbours stand `min` apart.
    const r = g.length === 2 ? min / 2 : min / (2 * Math.sin(Math.PI / g.length));
    g.forEach((i, k) => {
      const t = Math.PI + (2 * Math.PI * k) / g.length;
      out[i] = { x: cx + r * Math.cos(t), y: cy + r * Math.sin(t) };
    });
  }
  return out;
}

/** A picture of aspect `w` by `h` fitted whole inside a box, centred across and at the top (`contain`). */
export function containIn(box: { readonly w: number; readonly h: number }, w: number, h: number): Rect {
  const k = Math.min(box.w / w, box.h / h);
  const pw = w * k;
  const ph = h * k;
  return { x: (box.w - pw) / 2, y: 0, w: pw, h: ph };
}

/** A point of the picture in the box's pixels. */
export const onPicture = (r: Rect, p: Pt): { x: number; y: number } => ({ x: r.x + p[0] * r.w, y: r.y + p[1] * r.h });

export type DayOffKind = "rest" | "study" | "fence";

/** The act's buildings for its days off, each with the days off it holds (Act 1's office holds Rest and Study). */
export function buildingsOf(act: ActNo): readonly { readonly id: BuildingId; readonly offs: readonly DayOffKind[] }[] {
  const by = new Map<BuildingId, DayOffKind[]>();
  for (const off of ["rest", "study", "fence"] as const) {
    const b = dayOffBuilding(act, off);
    by.set(b, [...(by.get(b) ?? []), off]);
  }
  return [...by].map(([id, offs]) => ({ id, offs }));
}

/** The place a day off is taken in this act, as its scene names it. */
export function dayOffPlace(act: ActNo, off: DayOffKind): string {
  const b = noirCity.acts[act][off];
  return b === "cot" ? "The cot" : b === "desk" ? "The desk lamp" : noirCity.buildings[b].name;
}

/** Splits a story line's `*italic*` runs (a paper's name), for drawing; the words themselves are kept. */
export function italicRuns(line: string): { readonly text: string; readonly italic: boolean }[] {
  return line.split(/(\*[^*]+\*)/).filter((t) => t !== "").map((t) => (t.startsWith("*") && t.endsWith("*") ? { text: t.slice(1, -1), italic: true } : { text: t, italic: false }));
}

/** A line as plain words, its italic marks gone (counting words, the live region). */
export const plainStory = (line: string): string => line.replace(/\*/g, "");
