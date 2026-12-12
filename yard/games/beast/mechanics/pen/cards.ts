// The probe pack's cards (synthesis section 3, round 3's numbers): the starter's five kinds and the 27 pool cards, each
// as its faces' operations. Every number is a draft's; A3 writes the game's pool. Owned by the T4 architect: a unit
// that needs a change says so in its result, and the integrator makes it.
//
// A card's act is its operations, in order: `aimed` first on a card aimed at a thing (11.1), then what it does, then
// its Loud number as the `loud` operation, last. Core's `block` and `draw` are the chassis's; everything else is the
// pen's (`{ op: "mech", id: "pen", ev, n }`) or the dare's (`{ op: "mech", id: "dare", ev: "bet", n }`). The card's
// words are the modules' (`cardOp.text`, `pen/words.ts`), never written here.
//
// The better face (Ruth's page, the chassis's tier 1) raises a card's numbers by about two fifths, at least one; a
// doubler's or a power's better face is quiet. A card that is noise (Hello, Everybody!, Lights Out, I Bet I Can) is
// louder by 2. The Loud number of every other card stays.
//
// Keys carry no word of the title (LN12): Hello, Everybody! is `hello`, Everybody Back In is `pile_in`.

import type { ActionCardDef, CardFace, CardId, Op } from "../../../../packages/core/src/index.ts";
import { cardId } from "../../../../packages/core/src/index.ts";
import type { CardData, CardGroup, PenCardEv, Route } from "../types.ts";
import { DARE, PEN } from "../types.ts";

/** Every key of the pack's content tables starts with this. */
export const PREFIX = "beast_";

/** One operation of a kind's face, before it is made a core operation. */
export type KindOp =
  | { readonly pen: PenCardEv; readonly n: number }
  | { readonly block: number }
  | { readonly draw: number }
  | { readonly bet: number };

/** One face: what it does, and its Loud number (0: quiet). */
export type KindFace = { readonly ops: readonly KindOp[]; readonly loud: number };

/** A card kind of section 3. `aimed`: the card is aimed at a thing (its first operation is `aimed`). */
export type Kind = {
  readonly name: string;
  readonly group: CardGroup;
  readonly route?: Route;
  readonly aimed: boolean;
  readonly usedUp?: boolean;
  readonly rarity: "starter" | "common" | "uncommon" | "rare";
  readonly base: KindFace;
  readonly upgraded: KindFace;
};

const pen = (ev: PenCardEv, n = 0): KindOp => ({ pen: ev, n });
const face = (loud: number, ...ops: KindOp[]): KindFace => ({ ops, loud });

export const KINDS = {
  // ---- the starter (10 cards) ----
  surprise: { name: "Surprise!", group: "starter", aimed: true, rarity: "starter", base: face(1, pen("scare", 5)), upgraded: face(1, pen("scare", 7)) },
  put_up_bars: { name: "Put Up Bars", group: "starter", aimed: false, rarity: "starter", base: face(1, pen("bars", 6)), upgraded: face(1, pen("bars", 9)) },
  lean: { name: "Lean on It", group: "starter", aimed: false, rarity: "starter", base: face(0, { block: 5 }, pen("bars", 2)), upgraded: face(0, { block: 7 }, pen("bars", 3)) },
  // 2026-12-12, LN153 (the owner: "there needs to be a way to deal with monsters that get too scared"): Duck calms
  // everything past its nerve back down to it, so every deck holds a quiet answer from the first fight. He ducks out of
  // sight, and what was screaming at him settles. Duck was the starter's one card with no word to the pen.
  duck: { name: "Duck", group: "starter", aimed: false, rarity: "starter", base: face(0, { block: 6 }, pen("calm")), upgraded: face(0, { block: 9 }, pen("calm")) },
  hello: { name: "Hello, Everybody!", group: "starter", aimed: false, rarity: "starter", base: face(4), upgraded: face(6) },

  // ---- plain finds ----
  // Round 2's numbers given back (T5 r1, F10; LN37): T3 r3 cut these three by a quarter for Hype's margin over plain at
  // Act 3's size, and no reading shows the cut bought it (the Hype deck read 0.77 of plain at Act 2's size with them cut).
  found_you: { name: "Found You!", group: "plain", aimed: true, rarity: "common", base: face(2, pen("scare", 12)), upgraded: face(2, pen("scare", 17)) },
  steel_bars: { name: "Steel Bars", group: "plain", aimed: false, rarity: "common", base: face(2, pen("bars", 13)), upgraded: face(2, pen("bars", 18)) },
  take_cover: { name: "Take Cover", group: "plain", aimed: false, rarity: "common", base: face(0, { block: 12 }), upgraded: face(0, { block: 17 }) },
  read_rules: { name: "Read Me the Rules", group: "plain", aimed: false, rarity: "common", base: face(0, { draw: 2 }), upgraded: face(0, { draw: 3 }) },
  lights_out: { name: "Lights Out", group: "plain", aimed: false, rarity: "common", base: face(5), upgraded: face(7) },
  hold_door: { name: "Hold the Door", group: "plain", aimed: false, rarity: "common", base: face(0, pen("bars", 5), pen("still")), upgraded: face(0, pen("bars", 7), pen("still")) },

  // ---- the pot ----
  // 8 (T5 r4, LN42; was 5): two prizes and a doubling made 20, short of a fresh moth's gap at Act 2's size, so the pot
  // lured only things already near their nerve and was spent on them at every press (its scalers were played at a pot
  // of 10 to 14), and no pot deck a strong player builds came level with the strongest plain decks (best 15.42 health
  // lost a fight). At 8 the built pot deck loses 6.26 at Act 2's size, and with seventeen cards at Act 3's size beats the
  // boss 5 to 7 times of 12 where the strongest plain deck beats him 4 and its own deck unscaled none (synthesis 7.1).
  // Names of four words at most (T7 r6, 2026-12-12): a card's name stands whole on a hand card at rest, and five words read
  // as a block on the fight screen (screen.words-at-rest-fight, L108). Were "A Prize Nobody Asked For", "You Haven't Heard
  // the Prize!" and "Never Seen Anything Like It"; the frame fight-hand-7 failed on the last at 1440 by 900.
  prize: { name: "A Prize Nobody Wanted", group: "pot", route: "pot", aimed: false, rarity: "common", base: face(1, pen("pot", 8)), upgraded: face(1, pen("pot", 11)) },
  raise_stakes: { name: "Raise the Stakes", group: "pot", route: "pot", aimed: false, rarity: "uncommon", base: face(1, pen("potDouble")), upgraded: face(0, pen("potDouble")) },
  heard_prize: { name: "And the Prize Is...", group: "pot", route: "pot", aimed: true, rarity: "uncommon", base: face(1, pen("frightByPot", 2)), upgraded: face(1, pen("frightByPot", 3)) },

  // ---- the hundred days ----
  week: { name: "A Week Goes By", group: "days", route: "days", aimed: false, rarity: "common", base: face(0, pen("bars", 2), { block: 4 }, pen("days", 7)), upgraded: face(0, pen("bars", 3), { block: 6 }, pen("days", 10)) },
  tally: { name: "Tally", group: "days", route: "days", aimed: false, rarity: "common", base: face(0, { draw: 1 }, pen("days", 2)), upgraded: face(0, { draw: 1 }, pen("days", 3)) },
  jump_cut: { name: "Jump Cut", group: "days", route: "days", aimed: false, rarity: "uncommon", base: face(1, pen("daysDouble")), upgraded: face(0, pen("daysDouble")) },
  day_hundred: { name: "Day One Hundred", group: "days", route: "days", aimed: false, rarity: "uncommon", base: face(0, pen("frightByDays", 0)), upgraded: face(0, pen("frightByDays", 4)) },

  // ---- Hype ----
  turn_up: { name: "Turn It Up", group: "hype", route: "hype", aimed: false, rarity: "common", base: face(1, pen("hype", 3)), upgraded: face(1, pen("hype", 5)) },
  hype_man: { name: "Hype Man", group: "hype", route: "hype", aimed: false, rarity: "common", base: face(3, pen("hype", 5)), upgraded: face(3, pen("hype", 7)) },
  // Wait For It 4 Hype and Crowd Barrier three times it (T5 r4, LN42; were 2 and twice): Hype came 2 a Wait For It, so
  // its scalers read 4 to 6 as they were played (The Unboxing at 3.9, Crowd Barrier at 6.2) and each did what one plain
  // find does. Bars are what the route's deck lacked beside the plain deck: The Unboxing at 4 a Hype read no better.
  // Now the built Hype deck loses 4.09 health a fight at Act 2's size against the strongest plain deck's 4.34, and 9.07
  // with its two scalers swapped for Steel Bars and Found You!; at Act 3's size with seventeen cards it beats the boss
  // 9 times of 12 where the strongest plain deck beats him 4 (synthesis 7.1).
  wait_for_it: { name: "Wait For It", group: "hype", route: "hype", aimed: false, rarity: "common", base: face(0, pen("hype", 4), { block: 4 }), upgraded: face(0, pen("hype", 6), { block: 6 }) },
  megaphone: { name: "Megaphone", group: "hype", route: "hype", aimed: false, usedUp: true, rarity: "rare", base: face(1, pen("megaphone")), upgraded: face(0, pen("megaphone")) },
  unboxing: { name: "The Unboxing", group: "hype", route: "hype", aimed: true, rarity: "uncommon", base: face(1, pen("frightByHype", 3)), upgraded: face(1, pen("frightByHype", 4)) },
  crowd_barrier: { name: "Crowd Barrier", group: "hype", route: "hype", aimed: false, rarity: "uncommon", base: face(1, pen("barsByHype", 3)), upgraded: face(1, pen("barsByHype", 4)) },

  // ---- a held door (no route, 7.4) ----
  pile_in: { name: "Everybody Back In", group: "held", aimed: false, usedUp: true, rarity: "rare", base: face(1, pen("chain", 2)), upgraded: face(1, pen("chain", 3)) },
  squeeze_in: { name: "Squeeze In", group: "held", aimed: false, rarity: "uncommon", base: face(1, pen("barsByHeld", 5)), upgraded: face(1, pen("barsByHeld", 7)) },
  head_count: { name: "Head Count", group: "held", aimed: false, rarity: "uncommon", base: face(0, pen("drawByHeld", 3)), upgraded: face(0, pen("drawByHeld", 4)) },
  room_for_one: { name: "Room for One More", group: "held", aimed: true, rarity: "common", base: face(1, pen("bars", 5), pen("scare", 4)), upgraded: face(1, pen("bars", 7), pen("scare", 6)) },

  // ---- variety ----
  mixed_company: { name: "Mixed Company", group: "variety", aimed: false, rarity: "uncommon", base: face(1, pen("barsByKinds", 6)), upgraded: face(1, pen("barsByKinds", 8)) },
  // 6 a status (T5 r1, F11; LN79): only Shaken is on a thing as a strong player meets it, and at 4 it frightened a
  // Shaken thing less than Surprise! does for the same Loud 1.
  never_seen: { name: "Never Seen This Before", group: "variety", aimed: true, rarity: "uncommon", base: face(1, pen("frightByStatuses", 6)), upgraded: face(1, pen("frightByStatuses", 8)) },

  // ---- dares (5): the pen fires the bars, the dare the bet ----
  last_to_leave: { name: "Last to Leave", group: "dare", aimed: false, rarity: "common", base: face(0, pen("bars", 10), { bet: 1 }), upgraded: face(0, pen("bars", 14), { bet: 1 }) },
  // T5 r2 (finding R6; LN79, LN85, LN86): Loud 6 and a bet read below a dead card in the starter (19.4 health lost a
  // fight against 16.2) and level with one in its own dare deck. Its cause: a deck's noise is plenty and its bars are
  // short, so its 6 landed on things already at their nerve as panic, pushing the pen it bet would hold (with panic
  // off the gap closed, 15.5 against 15.0), and its pay was money the hatch had little to sell for. It now carries the
  // bars for the two it bets on, at Loud 4: 13.4 lost a fight, and the dare deck clears 7 acts in 10 against a dead
  // card's 5 (10 dev seeds, the reference player). Its better face is louder by 2 and holds 3 more.
  bet_i_can: { name: "I Bet I Can", group: "dare", aimed: false, rarity: "common", base: face(4, pen("bars", 8), { bet: 2 }), upgraded: face(6, pen("bars", 11), { bet: 2 }) },
} as const satisfies Record<string, Kind>;

export type KindKey = keyof typeof KINDS;

/** The starter (3): four Surprise!, two Put Up Bars, two Lean on It, a Duck and Hello, Everybody!. */
export const STARTER: readonly KindKey[] = ["surprise", "surprise", "surprise", "surprise", "put_up_bars", "put_up_bars", "lean", "lean", "duck", "hello"];

/** A kind's card id in the pack. */
export const kindId = (k: KindKey): CardId => cardId(`${PREFIX}${k}`);

const chosen = { sel: "chosen" } as const;

/** One kind operation as a core operation: a pen word aimed at the card's target where it needs one. */
function opOf(o: KindOp, aimed: boolean): Op {
  if ("block" in o) return { op: "block", amount: o.block } as Op;
  if ("draw" in o) return { op: "draw", n: o.draw } as Op;
  if ("bet" in o) return { op: "mech", id: DARE, ev: "bet", n: o.bet } as Op;
  const needsTarget = aimed && (o.pen === "scare" || o.pen === "frightByPot" || o.pen === "frightByHype" || o.pen === "frightByStatuses");
  return { op: "mech", id: PEN, ev: o.pen, n: o.n, ...(needsTarget ? { target: chosen } : {}) } as Op;
}

/** A face as core reads it: `aimed` first on an aimed card, its operations, then its Loud number. Every card is free. */
function faceOf(k: Kind, f: KindFace): CardFace {
  const lead: Op[] = k.aimed ? [{ op: "mech", id: PEN, ev: "aimed", n: 0, target: chosen } as Op] : [];
  const loud: Op[] = f.loud > 0 ? [{ op: "mech", id: PEN, ev: "loud", n: f.loud } as Op] : [];
  return { cost: 0, keywords: k.usedUp === true ? ["exhaust"] : [], effect: [...lead, ...f.ops.map((o) => opOf(o, k.aimed)), ...loud] };
}

/** The card definition a kind makes: `beast_<key>`, both faces free, `mech.pen` its group, route and Loud numbers. */
export function cardDefOf(key: KindKey): ActionCardDef {
  const k: Kind = KINDS[key];
  const data: CardData = { group: k.group, ...(k.route === undefined ? {} : { route: k.route }), loud: { base: k.base.loud, upgraded: k.upgraded.loud } };
  const scares = [k.base, k.upgraded].some((f) => f.ops.some((o) => "pen" in o && (o.pen === "scare" || o.pen.startsWith("fright"))));
  return {
    id: kindId(key),
    name: k.name,
    rarity: k.rarity,
    archetype: "neutral",
    type: scares ? "attack" : "skill",
    symbols: [],
    base: faceOf(k, k.base),
    upgraded: faceOf(k, k.upgraded),
    mech: { [PEN]: data },
  } as ActionCardDef;
}
