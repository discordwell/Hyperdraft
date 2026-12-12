// What the pool's parts test an op with (A3 r1, the contract seat, 2026-12-12): a card written inline as course data,
// laid in a row, and one Work run on a fake fight (test/helpers/fake-port.ts), with no pack and no engine. A part's own
// test (test/pool/<part>.test.ts) plays each of its ops this way; the cards of the pack it writes are held by
// test/pool/contract.test.ts. The contract's; no part writes it.

import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import { work } from "../../mechanics/course/work.ts";
import { dataOf } from "../helpers/fake-port.ts";
import type { FakeFight } from "../helpers/fake-port.ts";
import { courseOf, fakeFight } from "../helpers/fake-port.ts";
import type { Built, CourseCardData, CourseState, CourseTuning, LaidCard, Place, Tier, WorkRules } from "../../mechanics/types.ts";
import { game } from "../../content/index.ts";
import { POOL } from "../../content/pool/skeleton.ts";
import type { Part } from "../../mechanics/course/ops/family.ts";

/** Stone, the starter's tier: M 5 and D 2 at the draft tuning. */
export const STONE: Tier = 1;

/** M at `tier` on the draft ladder (types.ts `CourseTuning.magnitude`). */
export const M = (tier: Tier = STONE): number => COURSE_TUNING.magnitude[tier]!;

/** A Size of `m` M and `plus`. */
export const size = (m: number, plus = 0) => ({ m, plus });

/** A card written inline: its id (`pool_<name>`) and its course data. */
export type Inline = { readonly card: string; readonly data: CourseCardData };

/** A card with course data `data`, under the id `pool_<name>`. */
export const inline = (name: string, data: CourseCardData): Inline => ({ card: `pool_${name}`, data });

/** A move that does `ops`. */
export const move = (name: string, ...ops: CourseCardData["ops"]): Inline => inline(name, { kind: "move", ops });

/** A thing that stands and does `ops` at every Work. */
export const stands = (name: string, ...ops: CourseCardData["ops"]): Inline => inline(name, { kind: "stands", ops });

/** An inline card laid with its first block at `at`, at `tier`, `width` wide. */
export const laid = (uid: number, c: Inline, at: number, tier: Tier = STONE, width = 1): LaidCard => ({ uid, at, card: c.card, width, tier, data: c.data });

/** The Work's rules on `place`, reading inline cards first, then the pack's kinds (fake-port's `dataOf`). */
export function rulesWith(place: Place, cards: readonly Inline[], t: Partial<CourseTuning> = {}): WorkRules {
  const own = new Map(cards.map((c) => [c.card, c.data]));
  return { place, t: { ...COURSE_TUNING, ...t }, data: (card) => own.get(card) ?? dataOf(card), starterTier: STONE };
}

/** One Work of `row` on a fresh course of `place` against `foes`; what the fake fight recorded, and the course after. */
export function workOnce(
  row: readonly LaidCard[],
  opts: { readonly place?: Place; readonly foes?: Parameters<typeof fakeFight>[0]; readonly course?: Partial<CourseState>; readonly t?: Partial<CourseTuning>; readonly cards?: readonly Inline[]; readonly fight?: (f: FakeFight) => void } = {},
): { readonly f: FakeFight; readonly c: CourseState } {
  const place = opts.place ?? "fell";
  const c = courseOf(place, opts.course ?? {});
  const f = fakeFight(opts.foes ?? [{}]);
  opts.fight?.(f);
  const cards: Inline[] = [...(opts.cards ?? [])];
  for (const l of row) if (!cards.some((x) => x.card === l.card) && l.card.startsWith("pool_")) cards.push({ card: l.card, data: l.data });
  work(c, row, f.port, rulesWith(place, cards, opts.t ?? {}));
  return { f, c };
}

/** A thing of an inline card standing at the Work's start: on block `at`, or beside the course with `at` -1. */
export const built = (uid: number, c: Inline, at: number, extra: Partial<Built> = {}): Built => ({ uid, card: c.card, tier: STONE, at, width: at < 0 ? 0 : 1, health: 0, flat: false, n: 0, ...extra });

/** The cards the skeleton gives `part` that the pack does not hold yet. */
export const unwritten = (part: Part): string[] => Object.entries(POOL).filter(([k, c]) => c.part === part && game.content.cards[`delve_${k}` as keyof typeof game.content.cards] === undefined).map(([k]) => k);
