// The pack's cards (synthesis section 4, round 5's numbers; A3 r1's pool): each kind as its faces' operations. A3 r1's
// contract (2026-12-17; the run's results/A3/r1/p1/contract.md) moved the kinds into one file a part
// (mechanics/cage/pool/<part>.ts) and their shape into kind.ts, so the pool's parts write side by side; this file joins
// them into the pack's kinds, the probe's 53 in the order the pack dealt them, then the pool's, and makes each a card.
// The contract's file: no part writes it.
//
// A card's act is its operations, in order: `aimed` first on a card aimed at a thing (13.1), then what it does, then its
// Loud number as the cage's `loud` operation, last, on every card (0 for a quiet one): the noise lands and the run-in
// runs there (types.ts `CageCardEv`). Core's `block` and `topdeck` are the chassis's; a card's draw is the cage's
// `draw`, so the cage counts the cards drawn this turn after the deal (Extra! Extra!); everything else is the cage's
// (`{ op: "mech", id: "cage", ev, n }`) or the dare's (`{ op: "mech", id: "dare", ev: "bet", n }`). A dare card tells
// the cage it was taken with its own `dared` operation (13.3). The card's words are the cage's (`cardText`,
// `cage/words.ts`), never written here.
//
// A reader with a floor is two operations, the floor and the reader (Worth the Hype: `scare` 6, then `scareByHype` 3), so
// each number has one meaning.
//
// The better face (Ruth's page, the chassis's tier 1) raises a card's first number by about a half (`up`: half again,
// at least one more). A card whose only number is its Loud is quieter by one at its better face, but a card that is
// noise (Hello, Everybody!, Scream in the Dark, Encore, You Won a House! aside) is louder by two. A power's better face, a
// doubler's and the owner's example are A3's to write; here a power is quieter by one, Double Up puts up 3 bars before
// it doubles, and A Hundred Days draws a card (T5 r5 triage F4: no better face is its base).
//
// Keys carry no word of the title (LN12): Hello, Everybody! is `hello`, Everybody Back In is `pile_in`, Behind the
// Bars is `blockByBars`.
//
// As asked, 2026-12-24: a name and its picture point at what the thing does, for somebody who knows nothing of the
// trade it comes from.

import type { ActionCardDef, CardFace, CardId, Keyword, Op } from "../../../../packages/core/src/index.ts";
import { cardId } from "../../../../packages/core/src/index.ts";
import type { CardData } from "../types.ts";
import { AIMED_EVS, CAGE, DARE } from "../types.ts";
import type { Kind, KindFace, KindOp } from "./kind.ts";
import { PREFIX } from "./kind.ts";
import { BUILD_KINDS } from "./pool/build.ts";
import { CROWD_KINDS } from "./pool/crowd.ts";
import { DARE_KINDS } from "./pool/dares.ts";
import { DREAD_KINDS } from "./pool/dread.ts";
import { GIVEAWAY_KINDS } from "./pool/giveaway.ts";
import { MARKS_KINDS } from "./pool/marks.ts";
import { MACHINE_KINDS } from "./pool/nan.ts";
import { PLAIN_KINDS } from "./pool/plain.ts";
import { SHOW_KINDS } from "./pool/show.ts";
import { STARTER_KINDS } from "./pool/starter.ts";
import { VOLUME_KINDS } from "./pool/volume.ts";

export { PREFIX };
export type { Kind, KindFace, KindOp };

// The Shop's own cards come last, so no card of a fight's pool moves in the order the pack deals by.
const ALL = { ...STARTER_KINDS, ...PLAIN_KINDS, ...MARKS_KINDS, ...SHOW_KINDS, ...VOLUME_KINDS, ...DREAD_KINDS, ...CROWD_KINDS, ...BUILD_KINDS, ...GIVEAWAY_KINDS, ...DARE_KINDS, ...MACHINE_KINDS };

/**
 * The probe's 53 kinds in the order its cards.ts listed them, which is the order the pack's cards are dealt and offered
 * by (core reads the content's tables in order): the pool keeps it, so a seed deals as it did, and adds its own kinds
 * after, part by part.
 */
const PROBE_ORDER: readonly string[] = ["surprise", "put_up_bars", "duck", "hello", "found_you", "jump_scare", "steel_bars", "take_cover", "read_rules", "previously_on", "lights_out", "lean_on_it", "hold_still", "selfie", "bump", "double_take", "creepy_mask", "last_one", "peer_pressure", "never_seen", "prize", "house", "double_up", "rattle", "behind", "check_locks", "scaffolding", "lean_in_hard", "squeeze_in", "mixed_company", "slam", "pile_in", "head_count", "turn_it_up", "hype_man", "wait_for_it", "go_viral", "crowd_wild", "reaction_shot", "unboxing", "crowd_barrier", "big_reveal", "cool_down", "megaphone", "make_noise", "air_horn", "wall_of_sound", "louder", "encore", "hundred_days", "last_to_leave", "bet_i_can", "double_dare"];

/** Every kind of the pack, by key: the probe's in their order, then the pool's. */
export const KINDS: typeof ALL = Object.fromEntries(
  [...PROBE_ORDER.filter((k) => k in ALL), ...Object.keys(ALL).filter((k) => !PROBE_ORDER.includes(k))].map((k) => [k, (ALL as Readonly<Record<string, Kind>>)[k]!]),
) as typeof ALL;

export type KindKey = keyof typeof KINDS;
export const KIND_KEYS = Object.keys(KINDS) as KindKey[];

/** The starter (2.2): four Surprise!, three Put Up Bars, two Duck and Hello, Everybody!. */
export const STARTER: readonly KindKey[] = ["surprise", "surprise", "surprise", "surprise", "put_up_bars", "put_up_bars", "put_up_bars", "duck", "duck", "hello"];

/** A kind's card id in the pack. */
export const kindId = (k: KindKey): CardId => cardId(`${PREFIX}${k}`);

const chosen = { sel: "chosen" } as const;

/** One kind operation as a core operation: a cage word aimed at the card's target where it needs one. */
function opOf(o: KindOp, aimed: boolean): Op {
  if ("block" in o) return { op: "block", amount: o.block } as Op;
  if ("topdeck" in o) return { op: "topdeck", n: o.topdeck } as Op;
  if ("scry" in o) return { op: "scry", n: o.scry } as Op;
  if ("giveAway" in o) return { op: "exhaustFromHand", n: o.giveAway } as Op;
  if ("off" in o) return { op: "scry", id: CAGE, ev: o.off, n: 0 } as unknown as Op;
  if ("bet" in o) return { op: "mech", id: DARE, ev: o.as, n: o.bet } as Op;
  const needsTarget = aimed && AIMED_EVS.includes(o.cage);
  return { op: "mech", id: CAGE, ev: o.cage, n: o.n, ...(needsTarget ? { target: chosen } : {}) } as Op;
}

/** A face as core reads it: `aimed` first on an aimed card, its operations, then its Loud number, always. Every card is free. */
function faceOf(k: Kind, f: KindFace): CardFace {
  const lead: Op[] = k.aimed ? [{ op: "mech", id: CAGE, ev: "aimed", n: 0, target: chosen } as Op] : [];
  const loud: Op = { op: "mech", id: CAGE, ev: "loud", n: f.loud } as Op;
  const keywords: Keyword[] = [...(k.usedUp === true && f.again !== true ? (["exhaust"] as const) : []), ...(k.pocket === true ? (["pocket"] as const) : [])];
  return { cost: 0, keywords, effect: [...lead, ...f.ops.map((o) => opOf(o, k.aimed)), loud] };
}

/** The card definition a kind makes: `beast_<key>`, both faces free, `mech.cage` its group, route, role and Loud numbers. */
export function cardDefOf(key: KindKey): ActionCardDef {
  const k: Kind = KINDS[key];
  const data: CardData = {
    group: k.group,
    ...(k.route === undefined ? {} : { route: k.route }),
    ...(k.role === undefined ? {} : { role: k.role }),
    loud: { base: k.base.loud, upgraded: k.upgraded.loud },
    ...(k.power === true ? { power: true as const } : {}),
  };
  return {
    id: kindId(key),
    name: k.name,
    rarity: k.rarity,
    archetype: "neutral",
    type: k.aimed ? "attack" : "skill",
    symbols: [],
    base: faceOf(k, k.base),
    upgraded: faceOf(k, k.upgraded),
    mech: { [CAGE]: data },
    ...(k.kept === true ? { kept: true as const } : {}),
    ...(k.fenceOnly === true ? { fenceOnly: true as const } : {}),
    ...(k.onlyOne === true ? { onlyOne: true as const } : {}),
  } as ActionCardDef;
}
