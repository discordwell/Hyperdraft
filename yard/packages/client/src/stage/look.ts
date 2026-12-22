// What Acts 2 and 3 add to the picture beyond its figures (yard-acts, 2026-12-06; notes/acts-client-asks.md items 6
// to 13): the grade a reused plate takes in a later act, the lights going out (`Place.dark`, the Long Night), an overlay
// laid in a way's opening (`Way.overlay`: the mirror gone dark), the Landlord behind the chamber's mirror, and a rival
// meter read in the picture rather than counted: the water's level at Sluice Gate Nine, the concrete in the forms on
// Pour Night, the reading lamps and the office lamps lit one a box; and a case's lit windows (content CaseDef.windows). Plain data built from the observation; the stage
// (look-layer.ts) draws it.

import type { EncounterView } from "@yard/core";
import { catalogRow, personEntry, wayOpening } from "../shared/assets/resolve.ts";
import type { EncounterLayout } from "../shared/layout/encounter.ts";
import type { Point, Rect } from "../shared/layout/screens.ts";
import { figureBox, markX, openingOnScreen } from "../shared/layout/stand.ts";
import type { StagePerson } from "./scene.ts";

/** A grade as a split tone: shadows toward `low`, highlights toward `high`, `k` of the way (RGB shares). */
export type Grade = { readonly low: readonly [number, number, number]; readonly high: readonly [number, number, number]; readonly k: number };

/**
 * run-whole R12, 7.2: a reused plate under its act's grade. Act 2 is teal and violet, Act 3 chartreuse and plum (the
 * acts' cores, art-acts' looks); the lights out is the plate at a third of its value under a plum-blue night.
 */
export const GRADES = {
  act2: { low: [0.26, 0.14, 0.4], high: [0.6, 0.95, 0.9], k: 0.4 },
  act3: { low: [0.3, 0.1, 0.26], high: [0.9, 0.98, 0.5], k: 0.4 },
  dark: { low: [0.03, 0.02, 0.07], high: [0.3, 0.26, 0.42], k: 0.72 },
} as const satisfies Record<string, Grade>;

export type LevelKind = "water" | "concrete";

export type StageLook = {
  /** The plate's grade, or null for a plate painted for this act. */
  readonly grade: Grade | null;
  /** How far the room's lights are out, 0 to 1 (the Ball's dark beats are 1; the Long Night grows toward it). */
  readonly night: number;
  /** Overlays laid in a way's opening, on screen: the image key and its polygon. */
  readonly overlays: readonly { readonly key: string; readonly poly: readonly Point[] }[];
  /** The Landlord in the chamber's mirror (`scene/landlord`): its opening on screen, and how near it has leaned (0 to 1). */
  readonly landlord: { readonly poly: readonly Point[]; readonly near: number } | null;
  /**
   * A rival meter as a level: what fills, the band it fills (x from, x to, its floor), the y its top has reached, and the
   * meter's boxes it is drawn at (`boxes`: the water's level rises a box at a time and falls a box a turn after Close the
   * gate, Her Mark 4b K5, as the meter does).
   */
  readonly level: { readonly kind: LevelKind; readonly x0: number; readonly x1: number; readonly floor: number; readonly top: number; readonly boxes: number; readonly wading?: readonly Wading[] } | null;
  /** Lamps lit by a rival meter, on screen, each with its glow's radius; dark ones are not listed. */
  readonly lamps: readonly { readonly x: number; readonly y: number; readonly r: number }[];
  /** The case's windows, each its glass on screen and whether light stands behind its blind. One the painting lacks is a copy of a painted one (`copy`). */
  readonly windows: readonly LitWindow[];
  /**
   * Rule 193 (Her Mark 4c, K4): the kit's pieces set at their steps' marks along the dais as each step fills (the book
   * open, the bell beside it, the candle lit, the hymn sheet unfolded, the chalked door), so the rite stands assembled
   * before the glass opens: each picture, its foot on the floor at the mark, its height.
   */
  readonly pieces: readonly SetPiece[];
  /**
   * Things laid over the plate that its painting lacks (PLATE_PROPS), each its picture, where its waterline or foot
   * stands on screen, its width and its tilt in degrees.
   */
  readonly props: readonly StageProp[];
};

/** `copy`: which part of the plate stands here again, as shares of it, cut to the outline of its frame, and where on screen. */
export type LitWindow = { readonly lit: boolean; readonly glass: readonly Point[]; readonly copy: { readonly from: Rect; readonly to: Rect; readonly outline: readonly Point[] } | null };

export type StageProp = { readonly key: string; readonly x: number; readonly y: number; readonly w: number; readonly tilt: number };

/**
 * A plate's props: what its painting lacks that the picture must show, drawn in code until the art run paints it. x a
 * share of the plate, w a share of Augie's height; `on: "water"` floats it on the rival's water, its waterline at the
 * surface, rising and falling with it. Sluice Gate Nine (act2.read.md screen 435; Her Mark 4d, item 5): Dunne's green
 * hat against the open gate by its valve wheel (content's subject at 0.05). Augie lunges left at the wheel from 0.12
 * and 0.14, his back foot reaching about 0.06 and his coat about 0.05 at the water's high levels (looked at in the
 * record's frames at 1440): at 0.06 the hat lay under his foot, so it floats at the gate's edge, clear of him.
 */
const PLATE_PROPS: Readonly<Record<string, readonly { readonly key: string; readonly x: number; readonly w: number; readonly on: "water"; readonly tilt: number }[]>> = {
  // w 0.24, was 0.17: about 35 px wide at 1440 it read as debris (the 4d look, finding 5); its right edge stays left of
  // his back foot.
  "bg/case/sluice_gate_nine": [{ key: "fx/dunnes_hat", x: 0.025, w: 0.24, on: "water", tilt: -9 }],
};

export type SetPiece = { readonly key: string; readonly kind: string; readonly x: number; readonly foot: number; readonly h: number };

/**
 * Each piece's height set on the floor, as a share of Augie's: a book and a hymn sheet lie low, a bell and a candle stand
 * taller, the chalked door is a sheet with its door drawn on it. Read off the pieces' paintings against Augie's.
 */
const PIECE_H: Readonly<Record<string, number>> = { book: 0.13, bell: 0.17, candle: 0.2, chant: 0.13, chalk: 0.15 };

/** How far a set piece stands from its step's mark toward the glass, as a share of the picture: clear of Augie's feet. */
const PIECE_ASIDE = 0.035;

/**
 * A person standing in the water upstage of the fight, where the level drawn from the fight line does not reach: the
 * box of their figure and their own waterline, below which the stage draws nothing of them (scene.ts `wadeIn`), so the
 * painted water behind shows there (the strikers waist-deep by the far wall, act2.pictures.md).
 */
export type Wading = { readonly who: string; readonly x0: number; readonly x1: number; readonly top: number };

export const NO_LOOK: StageLook = { grade: null, night: 0, overlays: [], landlord: null, level: null, lamps: [], windows: [], pieces: [], props: [] };

/** The lamps a meter lights, as shares of the plate (read off the paintings on a 0.05 grid). */
const LAMPS: Readonly<Record<string, readonly (readonly [number, number])[]>> = {
  // The Reading Room's five green-shaded table lamps, left to right (act3-staged §3.2: "each box lights one").
  "bg/case/the_reading_room": [
    [0.067, 0.62],
    [0.171, 0.62],
    [0.258, 0.62],
    [0.338, 0.62],
    [0.41, 0.62],
  ],
  // Every Death in Harrow's wall brackets, nearest the desk first.
  "bg/case/every_death_in_harrow": [
    [0.78, 0.27],
    [0.845, 0.21],
    [0.935, 0.13],
  ],
};

/** A painted window as shares of its plate: its whole frame's box, the frame's outline and its glass. */
type Pane = { readonly box: Rect; readonly outline: readonly (readonly [number, number])[]; readonly glass: readonly (readonly [number, number])[] };
/** The courtroom's window nearest the bench, which stands again, smaller, for the two the painting lacks. */
const COURT_PANE: Pane = {
  box: { x: 0.775, y: 0, w: 0.0693, h: 0.3566 },
  outline: [[0.7755, 0.0787], [0.836, 0], [0.8436, 0], [0.8436, 0.3566], [0.7822, 0.3566], [0.7822, 0.1117]],
  glass: [[0.7971, 0.1117], [0.835, 0.066], [0.835, 0.3426], [0.7971, 0.354]],
};

/** A case's windows on its plate, left to right: a painted one's glass, or where the pane stands again (its box). */
const WINDOWS: Readonly<Record<string, readonly (Pane["glass"] | Rect)[]>> = {
  "bg/case/night_court": [
    { x: 0.645, y: 0.0745, w: 0.0478, h: 0.246 },
    { x: 0.7095, y: 0.0565, w: 0.0583, h: 0.3 },
    COURT_PANE.glass,
    [[0.8735, 0.028], [0.9143, 0], [0.9143, 0.3173], [0.8735, 0.33]],
    [[0.9543, 0], [1, 0], [1, 0.288], [0.9543, 0.3033]],
  ],
};

/** Which rival meter is read as what in the picture, by its name in content. */
const METER_LOOK: Readonly<Record<string, "water" | "concrete" | "lamps" | "night">> = {
  "The water rises": "water",
  "The pour": "concrete",
  "The reading lamps": "lamps",
  "The office lamps": "lamps",
  "The Long Night": "night",
};

/** The water's top at meter 0 to 3, as a share of the detective's height above the floor: ankles, knees, waist, chest (act2-staged 10.6). */
export const WATER = [0.07, 0.27, 0.5, 0.7];

/**
 * How deep a person stands who is in the water upstage, at the least, as a share of their height: the waist
 * (act2.pictures.md, Sluice Gate Nine: "the striking miners waist-deep by the far wall"). Regression (the Her Mark 4b
 * look, finding 5): the strikers stood raised onto the gate's wheel, small and dry above the drawn water.
 */
export const WADE = 0.5;

/** The plates whose reverse shot looks through the opened glass at the house of windows (`scene/landlord`): the chamber's. */
const HOUSE_GLASS: ReadonlySet<string> = new Set(["bg/case/under_crown_hill"]);

/** The Landlord's pattern leans closer on enemy turns 1, 4, 7 (content act3/spine.ts `landlord`): how many by turn `t`, at most 4. */
const leansBy = (turn: number): number => Math.min(4, turn <= 1 ? 0 : Math.floor((turn - 2) / 3) + 1);

export type LookInput = {
  readonly layout: EncounterLayout;
  readonly enc: EncounterView;
  readonly act: number;
  readonly plateKey: string;
  readonly mirror: boolean;
  readonly dark: boolean;
  readonly ways: EncounterView["stage"]["place"]["ways"];
  readonly people: readonly StagePerson[];
  readonly augieHeight: number;
  /** The case's windows as presented, true while lit. */
  readonly windows: readonly boolean[];
};

export function lookOf(i: LookInput): StageLook {
  const pic: Rect = i.layout.picture;
  const row = catalogRow(i.plateKey);
  const reused = i.act >= 2 && row !== null && row.act !== i.act;
  const grade = !reused ? null : i.act === 2 ? GRADES.act2 : GRADES.act3;
  const meter = i.enc.meter;
  const as = meter === null ? undefined : METER_LOOK[meter.name];
  const share = meter === null ? 0 : meter.filled / Math.max(1, meter.size);
  const night = i.dark ? 1 : as === "night" ? (meter!.filled >= meter!.size ? 1 : share * 0.45) : 0;
  const overlays = i.ways.flatMap((w) => {
    if (w.overlay === undefined) return [];
    const poly = wayOpening(i.plateKey, w.id);
    return poly === null ? [] : [{ key: w.overlay.replace(".", "/"), poly: openingOnScreen(pic, poly, i.mirror) }];
  });
  const mirror = wayOpening(i.plateKey, "mirror");
  // The house of windows behind the glass (the split's ruling 21, Her Mark 4c): in the Ashworth House's reverse shot,
  // once the glass has opened (beat 2), the Landlord's figure stands full in it, as near as it comes.
  const behind = i.mirror && HOUSE_GLASS.has(i.plateKey);
  const landlord = mirror === null ? null : behind ? { poly: openingOnScreen(pic, mirror, i.mirror), near: 1 } : i.enc.scene.name === "The Landlord" ? { poly: openingOnScreen(pic, mirror, i.mirror), near: leansBy(i.enc.turn) / 4 } : null;
  let level: StageLook["level"] = null;
  if (as === "water") {
    const boxes = Math.min(WATER.length - 1, meter!.filled);
    const top = i.layout.floor - WATER[boxes]! * i.augieHeight;
    // Down to the picture's foot: the whole floor in front of the fight is under it. A person standing upstage, whose
    // feet are above that, stands in it to their own waterline, at least waist-deep, across their figure.
    const wading = i.people.flatMap((p): Wading[] => {
      const own = p.feet.y - Math.max(WADE, WATER[boxes]!) * p.height;
      if (p.clip !== null || p.feet.y <= own || own >= top) return [];
      const art = personEntry(p.drawn ?? p.who);
      const box = figureBox(p.feet, p.height, art?.canvas ?? null, art?.anchor ?? null);
      return [{ who: p.who, x0: box.x, x1: box.x + box.w, top: own }];
    });
    level = { kind: "water", x0: pic.x, x1: pic.x + pic.w, floor: pic.y + pic.h, top, boxes, ...(wading.length > 0 ? { wading } : {}) };
  } else if (as === "concrete") {
    const men = i.people.find((p) => p.who === "men_in_the_forms");
    if (men !== undefined)
      level = { kind: "concrete", x0: men.feet.x - men.height * 0.42, x1: men.feet.x + men.height * 0.42, floor: men.feet.y, top: men.feet.y - (0.12 + 0.6 * share) * men.height, boxes: meter!.filled };
  }
  const lampsAt = as === "lamps" ? (LAMPS[i.plateKey] ?? []) : [];
  const lamps = lampsAt.slice(0, meter?.filled ?? 0).map(([x, y]) => ({ x: pic.x + (i.mirror ? 1 - x : x) * pic.w, y: pic.y + y * pic.h, r: pic.h * 0.07 }));
  const onPic = ([x, y]: readonly [number, number]): Point => ({ x: pic.x + (i.mirror ? 1 - x : x) * pic.w, y: pic.y + y * pic.h });
  const windows = (WINDOWS[i.plateKey] ?? []).slice(0, i.windows.length).map((w, n): LitWindow => {
    const lit = i.windows[n]!;
    if (!("w" in w)) return { lit, glass: w.map(onPic), copy: null };
    const p = COURT_PANE;
    const there = ([x, y]: readonly [number, number]) => onPic([w.x + ((x - p.box.x) / p.box.w) * w.w, w.y + ((y - p.box.y) / p.box.h) * w.h]);
    const [a, b] = [onPic([w.x, w.y]), onPic([w.x + w.w, w.y + w.h])];
    return { lit, glass: p.glass.map(there), copy: { from: p.box, to: { x: Math.min(a.x, b.x), y: a.y, w: Math.abs(b.x - a.x), h: b.y - a.y }, outline: p.outline.map(there) } };
  });
  // The rite's pieces stand where they were set while the room is seen as it was set (the reverse shot behind the glass
  // looks the other way: none there).
  const pieces = i.mirror
    ? []
    : (i.enc.beats ?? []).flatMap((b) => b.steps).flatMap((s): SetPiece[] => {
        if (s.piece === undefined || !s.filled) return [];
        const x = pic.x + (markX(s.at) + (s.faces === "left" ? -PIECE_ASIDE : PIECE_ASIDE)) * pic.w;
        return [{ key: s.piece.picture, kind: s.piece.kind, x, foot: i.layout.floor + pic.h * 0.015, h: (PIECE_H[s.piece.kind] ?? 0.15) * i.augieHeight }];
      });
  // A prop on the water rides its surface: none while no water stands (the level is the water's).
  const props = (PLATE_PROPS[i.plateKey] ?? []).flatMap((p): StageProp[] => (level === null || level.kind !== p.on ? [] : [{ key: p.key, x: pic.x + (i.mirror ? 1 - p.x : p.x) * pic.w, y: level.top, w: p.w * i.augieHeight, tilt: i.mirror ? -p.tilt : p.tilt }]));
  return { grade, night, overlays, landlord, level, lamps, windows, pieces, props };
}

/** A split tone as a colour matrix (Pixi's 4 by 5, row major): `k` of the way to `low + L * (high - low)`, L the luminance. */
export function gradeMatrix(g: Grade): number[] {
  const w = [0.3, 0.59, 0.11];
  const m: number[] = [];
  for (let c = 0; c < 3; c++) {
    for (let i = 0; i < 3; i++) m.push((c === i ? 1 - g.k : 0) + g.k * (g.high[c]! - g.low[c]!) * w[i]!);
    m.push(0, g.k * g.low[c]!);
  }
  m.push(0, 0, 0, 1, 0);
  return m;
}

/** Two grades one after the other as one: `b` over `a`'s output (the reused plate's grade, then the lights going out). */
export function mixGrade(a: Grade | null, night: number): Grade | null {
  if (night <= 0) return a;
  const d = GRADES.dark;
  if (a === null) return { ...d, k: d.k * night };
  const lerp = (x: readonly number[], y: readonly number[]) => x.map((v, n) => v + (y[n]! - v) * night) as unknown as readonly [number, number, number];
  return { low: lerp(a.low, d.low), high: lerp(a.high, d.high), k: a.k + (d.k - a.k) * night };
}
