// A pool op's line on a card's face (A3 r1, the contract seat, 2026-12-12): the type each family's client file fills,
// and the stub a family's line is until its part builds it. The contract's; no part writes it. A line is glyphs and
// numbers at a tier (table.tsx `opLine`); the card's sentence is its tooltip. Every op has its line, or the page goes
// blank (LN107): a stub draws the op's name, so a card the contract test would fail still draws.

import type { CourseTuning, OpOf, Where, Who } from "../../mechanics/types.ts";
import type { PoolOpName } from "../../mechanics/course/ops/family.ts";
import type { Settled } from "../../mechanics/course/tiers.ts";
import type { GlyphName } from "../shape.tsx";

/** One pool op's line at a tier, its steps read already (table.tsx `opLine`); `counted` is what it reads in the Work as laid, where the forecast gives one. */
export type Line<K extends PoolOpName> = (op: Settled<OpOf<K>>, tier: number, t: CourseTuning, counted?: number) => string;

/** A family's lines, one an op. */
export type Lines<K extends PoolOpName> = { readonly [P in K]: Line<P> };

/** The cards an op reaches, as every line marks them: one arrow for the next, two for every one to the right. */
export const REACH: Readonly<Record<Where, string>> = { next: "→", right: "→→" };

/** A glyph in a face line. */
export const g = (name: GlyphName): string => `{glyph:${name}}`;

/** The foes a line names, after its number: nothing for the front one, and for those that came in the sign of one just in (2026-12-23: the horn beside a number is how many a foe calls). */
export const WHO: Readonly<Record<Who, string>> = { front: "", farthest: " far", every: " all", lit: ` ${g("lit")}`, night: ` ${g("night")}`, arrived: ` ${g("waits")}` };

/**
 * Between two acts of one op: a card's line may break here, where the rest of an op's line is held whole (table.tsx
 * `held`). Regression (2026-12-22): Landslide's, held as one, was 98 px wide in the 86 of a card in the trader's list at the
 * smallest type, and cut at both sides.
 */
export const THEN = "\n";

/** The mark a stub line draws: the op's name after a lift, so the face is never blank and the stub is plain to see. */
export const STUB_MARK = "{glyph:lift}";

/** A stub line: the op's name. Its part replaces it with glyphs and numbers. */
export const stubLine =
  <K extends PoolOpName>(op: K): Line<K> =>
  () =>
    `${STUB_MARK}${op}`;
