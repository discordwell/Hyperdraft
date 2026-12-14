// The probe pack's 31 card kinds as data (docs/yard/only-skating/mechanic/synthesis.md section 8), and their card
// definitions. Owned by the T4 architect; the units read it and change it only through the integrator.
//
// A trick's face is its cost, its one operation to the line, `{ op: "mech", id: "line", ev: "trick", n: <adds> }`, and
// any core operations beside it (Block, a draw, energy, a status on a foe), in the order its words read. A card act
// (`CardAct`) is its own operation, `{ op: "mech", id: "line" | "debt", ev: <act>, n: 1 }`, after the trick's. Its line
// data (`mech.line`) says the rest: kind, half turns, Hold, reader. The line words every card that carries it
// (`line/words.ts`); Brace and Lockdown carry none and the chassis words them from their faces.
//
// A fix (section 8; topTier 1) adds `LineTuning.fix.adds` to a trick, `fix.per` to a reader's step, `fix.block` to a
// cover card's Block (Brace, Lockdown). Section 8 names no fix for Wind Up, Ask Them, Scout the Spot and Bail Out; each
// fixed draws one card more (the T4 architect's choice, listed in the report for the owner).

import type { ActionCardDef, CardFace, Op, Rarity } from "../../../../packages/core/src/index.ts";
import { ownStatus } from "../../../../packages/core/src/index.ts";
import { type CardKey, CARD_KEYS, STATUS, card } from "../../content/keys.ts";
import { type ByTier, type CardAct, type CardLine, type Reader, type TrickKind, DEBT, LINE } from "../types.ts";
import { LINE_TUNING } from "./tuning.ts";

/** One kind's spec: its name, rarity, cost at each tier, and what it does. `block`, `draw`, `energy` and `status` are core operations at each tier. */
type Kind = {
  readonly name: string;
  readonly rarity: Rarity;
  readonly cost: ByTier<number>;
  /** A trick (+N to the line): its kind (null: plain) and N at tier 0; tier 1 adds the fix. Absent: not a trick. */
  readonly trick?: { readonly kind: TrickKind | null; readonly adds: number };
  readonly half?: number;
  readonly hold?: number;
  /** A reader: its count and its step at tier 0; tier 1 adds the fix. */
  readonly reader?: { readonly count: Reader["count"]; readonly per: number };
  readonly acts?: readonly CardAct[];
  readonly block?: ByTier<number>;
  readonly draw?: ByTier<number>;
  readonly energy?: number;
  /** A status put on the foe the card is aimed at (Rattle, Slow): the card is aimed. */
  readonly status?: "rattled" | "slowed";
};

const F = LINE_TUNING.fix;
const plain = (adds: number) => ({ kind: null, adds }) as const;
const of = (kind: TrickKind, adds: number) => ({ kind, adds }) as const;
const same = (n: number): ByTier<number> => [n, n];
/** A fixed card with no fix of section 8's draws one card more. */
const drawOnFix = (n: number): ByTier<number> => [n, n + 1];

export const KINDS: Readonly<Record<CardKey, Kind>> = {
  // The starter (LN77; promise 19): plain tricks and cover, no kind, no spin, no Hold.
  ollie: { name: "Ollie", rarity: "starter", cost: same(1), trick: plain(6) },
  brace: { name: "Brace", rarity: "starter", cost: same(1), block: [5, 5 + F.block] },
  boneless: { name: "Boneless", rarity: "starter", cost: same(1), trick: plain(4), block: same(4) },
  // Flips: the Quick Line.
  kickflip: { name: "Kickflip", rarity: "common", cost: same(1), trick: of("flip", 7) },
  heelflip: { name: "Heelflip", rarity: "common", cost: same(0), trick: of("flip", 3) },
  pressure_flip: { name: "Pressure Flip", rarity: "common", cost: same(1), trick: of("flip", 5), status: "rattled" },
  late_flip: { name: "Late Flip", rarity: "uncommon", cost: same(1), trick: of("flip", 4), reader: { count: "spinning", per: 5 } },
  roll_away: { name: "Roll Away", rarity: "uncommon", cost: same(1), trick: plain(3), reader: { count: "flips", per: 6 } },
  // Grinds: the Long Line, whose Block is the cover that lets a line ride.
  fifty_fifty: { name: "50-50", rarity: "common", cost: same(1), trick: of("grind", 4), block: same(4) },
  boardslide: { name: "Boardslide", rarity: "common", cost: same(1), trick: of("grind", 3), block: same(6) },
  nosegrind: { name: "Nosegrind", rarity: "common", cost: same(2), trick: of("grind", 6), block: same(8) },
  crooked_grind: { name: "Crooked Grind", rarity: "uncommon", cost: same(1), trick: of("grind", 4), acts: ["drawIfRidden"] },
  pop_out: { name: "Pop Out", rarity: "uncommon", cost: same(1), trick: plain(3), reader: { count: "grinds", per: 6 } },
  lockdown: { name: "Lockdown", rarity: "uncommon", cost: same(1), block: [11, 11 + F.block] },
  // Grabs: Hold.
  tail_grab: { name: "Tail Grab", rarity: "common", cost: same(1), trick: of("grab", 4), hold: 1 },
  melon: { name: "Melon", rarity: "common", cost: same(1), trick: of("grab", 3), hold: 1, draw: same(1) },
  stalefish: { name: "Stalefish", rarity: "uncommon", cost: same(1), trick: of("grab", 2), hold: 2 },
  // T5 (fork hold-reader closed on its cut, LN353): Hang On reads the ride, not the Hold spent, which it alone read.
  hang_on: { name: "Hang On", rarity: "uncommon", cost: same(1), trick: plain(3), reader: { count: "ridden", per: 6 } },
  // Spin: the 720.
  // T5 r2 (looker-rules finding 10, LN85, LN88): it did Kick Turn's work less its Block at the same cost and rarity, and
  // read +0.66 in the census to Kick Turn's +2.10. Its place is the cheap half turn: it costs nothing, so a spin deck
  // winds it into a turn's line beside its costly spin tricks; Kick Turn stays the half turn that covers.
  frontside_180: { name: "Frontside 180", rarity: "common", cost: same(0), trick: of("spin", 3), half: 1 },
  kick_turn: { name: "Kick Turn", rarity: "common", cost: same(1), trick: of("spin", 3), half: 1, block: same(3) },
  three_sixty: { name: "360", rarity: "uncommon", cost: same(2), trick: of("spin", 4), half: 2 },
  five_forty: { name: "540", rarity: "rare", cost: same(2), trick: of("spin", 5), half: 3 },
  wind_up: { name: "Wind Up", rarity: "uncommon", cost: same(0), acts: ["windUp"], draw: drawOnFix(0) },
  // Debts: the Bargain.
  owe_it: { name: "Owe It", rarity: "uncommon", cost: same(1), trick: plain(3), reader: { count: "gifts", per: 4 } },
  ask_them: { name: "Ask Them", rarity: "uncommon", cost: same(0), acts: ["owe"], energy: 2, draw: drawOnFix(2) },
  borrowed_air: { name: "Borrowed Air", rarity: "uncommon", cost: same(1), trick: of("spin", 3), half: 2, acts: ["owe"] },
  // The rest of section 8.
  everybody_falls: { name: "Everybody Falls", rarity: "rare", cost: same(2), trick: plain(10), reader: { count: "bails", per: 10 } },
  scout_the_spot: { name: "Scout the Spot", rarity: "common", cost: same(0), acts: ["scout"], draw: drawOnFix(0) },
  mixtape: { name: "Mixtape", rarity: "uncommon", cost: same(1), trick: plain(2), reader: { count: "kinds", per: 2 } },
  bail_out: { name: "Bail Out", rarity: "common", cost: same(0), acts: ["bailOut"], draw: drawOnFix(0) },
  carve: { name: "Carve", rarity: "common", cost: same(1), trick: plain(4), status: "slowed" },
};

/** A kind's line data, or null for a card the chassis words alone (Brace, Lockdown). */
export function lineDataOf(key: CardKey): CardLine | null {
  const k = KINDS[key];
  if (k.trick === undefined && k.acts === undefined) return null;
  return {
    key,
    trick: k.trick !== undefined,
    kind: k.trick?.kind ?? null,
    adds: k.trick === undefined ? [0, 0] : [k.trick.adds, k.trick.adds + F.adds],
    ...(k.half === undefined ? {} : { half: k.half }),
    ...(k.hold === undefined ? {} : { hold: k.hold }),
    ...(k.reader === undefined ? {} : { reader: { count: k.reader.count, per: [k.reader.per, k.reader.per + F.per] } }),
    ...(k.acts === undefined ? {} : { acts: k.acts }),
  };
}

/** A kind's chassis face at a tier: its cost, the line's operation for a trick, each act's, then core's, as its words read. */
function faceAt(key: CardKey, tier: 0 | 1): CardFace {
  const k = KINDS[key];
  const chosen = { sel: "chosen" } as const;
  const ops: Op[] = [];
  if (k.trick !== undefined) ops.push({ op: "mech", id: LINE, ev: "trick", n: k.trick.adds + (tier === 1 ? F.adds : 0) });
  for (const act of k.acts ?? []) ops.push({ op: "mech", id: act === "owe" ? DEBT : LINE, ev: act, n: 1 });
  if (k.block !== undefined) ops.push({ op: "block", amount: k.block[tier] });
  if (k.energy !== undefined) ops.push({ op: "gainEnergy", n: k.energy });
  if (k.draw !== undefined && k.draw[tier] > 0) ops.push({ op: "draw", n: k.draw[tier] });
  if (k.status !== undefined) ops.push({ op: "applyStatus", status: ownStatus(STATUS[k.status]), stacks: 1, target: chosen });
  return { cost: k.cost[tier], keywords: [], effect: ops };
}

/** The card definition of a kind: both chassis faces, and its line data. A trick is an attack; the rest are skills. */
export function cardDefOf(key: CardKey): ActionCardDef {
  const k = KINDS[key];
  const data = lineDataOf(key);
  return {
    id: card(key),
    name: k.name,
    rarity: k.rarity,
    archetype: k.rarity === "starter" ? "starter" : "neutral",
    type: k.trick !== undefined ? "attack" : "skill",
    symbols: [],
    base: faceAt(key, 0),
    upgraded: faceAt(key, 1),
    ...(data === null ? {} : { mech: { [LINE]: data } }),
  } as ActionCardDef;
}

/** Every card the probe pack deals. */
export const CARD_DEFS: readonly ActionCardDef[] = CARD_KEYS.map(cardDefOf);
