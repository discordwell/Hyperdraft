// The card kinds of section 3 of docs/yard/delve/mechanic/synthesis.md (the twenty, and the Cairn and Drive Home T5 r2
// added), at draft numbers, written in the course's vocabulary (types.ts `CourseOp`), and the card definition
// each makes. The probe pack's cards are these; A3 writes the pool in the same words. A3 r1's contract seat (2026-12-12)
// moved each kind to its part's file under content/pool/ (one an archetype, and the starter's), and this file joins them. Every number is the section's (M
// and D come from the card's tier, 2.7). Names are this world's (the story's section 12; T3 round 3): one card changed
// its name, Pail of Daylight to False Dawn; its key stays `pail`. The T4 architect wrote rounds 5 and 6's data here
// (round 4, 2026-12-10): the three roads' scalers, `feeds` and `beside`.
//
// A card's width is its face's cost, the same on both faces (section 11). Its face carries no operation: the course
// fires it (`course/work.ts`), and its words are the course's (`cardText`, X4b).

import type { ActionCardDef, CardFace, Rarity } from "../../../../packages/core/src/index.ts";
import { cardId } from "../../../../packages/core/src/index.ts";
import type { CourseCardData } from "../types.ts";
import { CAIRN_KINDS } from "../../content/pool/cairn.ts";
import { EDGE_KINDS } from "../../content/pool/edge.ts";
import { LAMPLIGHT_KINDS } from "../../content/pool/lamplight.ts";
import { LODE_KINDS } from "../../content/pool/lode.ts";
import { MASON_KINDS } from "../../content/pool/mason.ts";
import { NEUTRAL_KINDS } from "../../content/pool/neutral.ts";
import { QUARRY_KINDS } from "../../content/pool/quarry.ts";
import { STARTER_KINDS } from "../../content/pool/starter.ts";
import { TRADER_KINDS } from "../../content/pool/trader.ts";

/**
 * A card kind: its name, its width, how the chassis lists it, and its course data. A3 r1 (LN77): the starter's kinds are
 * rarity "starter" again, which no reward offers; a second wall or Lampstone comes from Keld's bench, and every reward
 * kind is common, uncommon or rare (T5 r4 looker-rules R1 had given the starter's kinds a reward's rarity).
 */
export type Kind = {
  readonly name: string;
  readonly width: 1 | 2 | 3;
  readonly type: "attack" | "skill";
  readonly rarity: Rarity;
  readonly course: CourseCardData;
  /**
   * ADDENDUM-12 part 2 (2026-12-19; LN538): sold on the trader's second shelf alone (core `CardDef.fenceOnly`), never a
   * fight's reward, an event's or a start deck's (content/pool/trader.ts).
   */
  readonly fenceOnly?: true;
};

/**
 * The kinds T3 and T5 built, in the order the probe pack held them: the pack's cards, the forks' decks and every seeded
 * run deal by this order, so the pool keeps it, and each part's new kinds come after (A3 r1, the contract seat).
 */
const TODAY = {
  pick: STARTER_KINDS.pick,
  mattock: STARTER_KINDS.mattock,
  sledge: EDGE_KINDS.sledge,
  chisel: STARTER_KINDS.chisel,
  drive: CAIRN_KINDS.drive,
  brace: STARTER_KINDS.brace,
  swing: NEUTRAL_KINDS.swing,
  grain: NEUTRAL_KINDS.grain,
  prop: NEUTRAL_KINDS.prop,
  wall: STARTER_KINDS.wall,
  lamp: STARTER_KINDS.lamp,
  cairn: CAIRN_KINDS.cairn,
  hone: EDGE_KINDS.hone,
  topple: MASON_KINDS.topple,
  dazzle: LAMPLIGHT_KINDS.dazzle,
  pail: LAMPLIGHT_KINDS.pail,
  muffle: LODE_KINDS.muffle,
  burst: LODE_KINDS.burst,
  temper: EDGE_KINDS.temper,
  fold: MASON_KINDS.fold,
  lightroom: LAMPLIGHT_KINDS.lightroom,
  lode: LODE_KINDS.lode,
} as const;

/**
 * Every kind of the pack (A3 r1): the starter's and each part's file under content/pool/, one an archetype. A kind is
 * here once its part has written it; the decided pool's every card is content/pool/skeleton.ts, and
 * test/pool/contract.test.ts holds each written kind to its skeleton entry.
 */
export const KINDS = {
  ...TODAY,
  ...STARTER_KINDS,
  ...CAIRN_KINDS,
  ...MASON_KINDS,
  ...EDGE_KINDS,
  ...LAMPLIGHT_KINDS,
  ...LODE_KINDS,
  ...QUARRY_KINDS,
  ...NEUTRAL_KINDS,
  ...TRADER_KINDS,
} as const satisfies Record<string, Kind>;

export type KindKey = keyof typeof KINDS;

/** A kind's content id: `delve_<key>`. */
export const kindId = (key: KindKey) => cardId(`delve_${key}`);

/**
 * The starter: plain hits and guards, at stone. LN109 (2026-12-11, the maintainer; LN44, LN70, LN77): three Picks, a
 * Mattock, a Chisel, three Braces, a Drystone Wall and a Lampstone. Drive Home, the Cairn, Read the Grain and Swing
 * Through left it for the rewards and the first morning's choice (content/seeds.ts), since the starter's own Cairn and
 * movers made Drive Home carry every deck (`bold.far-stronger`: 55% of the starter's damage for 30% of the effort) and
 * left no reward worth taking. T5 r2 (LN27) had put the Cairn and Drive Home in the starter for the meadow's first
 * minute; T5 r8's fixer read that line again on this starter (the run's results/T5/r8/p1/fixer.md).
 */
export const STARTER: readonly KindKey[] = ["pick", "pick", "pick", "mattock", "chisel", "brace", "brace", "brace", "wall", "lamp"];

/** The card definition a kind makes: both faces cost its width and carry no operation; `mech.course` is its data. */
export function cardDefOf(key: KindKey): ActionCardDef {
  const k: Kind = KINDS[key];
  const face: CardFace = { cost: k.width, keywords: [], effect: [] };
  return {
    id: kindId(key),
    name: k.name,
    rarity: k.rarity,
    archetype: STARTER.includes(key) ? "starter" : "neutral",
    type: k.type,
    symbols: [],
    base: face,
    upgraded: face,
    mech: { course: k.course },
    ...(k.fenceOnly === true ? { fenceOnly: true as const } : {}),
  };
}
