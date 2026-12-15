// The probe pack's cards (synthesis section 4, round 5's numbers): the starter's four kinds and the 49 of the pool, 53
// kinds, each as its faces' operations. Every number is a draft's; A3 writes the game's pool, the floor of which these
// are (LN246). Owned by the T4 architect: a unit that needs a change says so in its result, and the integrator makes it.
//
// A card's act is its operations, in order: `aimed` first on a card aimed at a thing (13.1), then what it does, then its
// Loud number as the cage's `loud` operation, last, on every card (0 for a quiet one): the noise lands and the run-in
// runs there (types.ts `CageCardEv`). Core's `block` and `topdeck` are the chassis's; a card's draw is the cage's
// `draw`, so the cage counts the cards a card has drawn this turn (Previously On); everything else is the cage's
// (`{ op: "mech", id: "cage", ev, n }`) or the dare's (`{ op: "mech", id: "dare", ev: "bet", n }`). A dare card tells
// the cage it was taken with its own `dared` operation (13.3). The card's words are the cage's (`cardText`,
// `cage/words.ts`), never written here.
//
// A reader with a floor is two operations, the floor and the reader (The Unboxing: `scare` 6, then `scareByHype` 3), so
// each number has one meaning.
//
// The better face (Ruth's page, the chassis's tier 1) raises a card's first number by about a half (`up`: half again,
// at least one more). A card whose only number is its Loud is quieter by one at its better face, but a card that is
// noise (Hello, Everybody!, Lights Out, Encore, You Won a House! aside) is louder by two. A power's better face, a
// doubler's and the owner's example are A3's to write; here a power is quieter by one, Double Up puts up 3 bars before
// it doubles, and A Hundred Days draws a card (T5 r5 triage F4: no better face is its base).
//
// Keys carry no word of the title (LN12): Hello, Everybody! is `hello`, Everybody Back In is `pile_in`, Behind the
// Bars is `behind`.

import type { ActionCardDef, CardFace, CardId, Op, Rarity } from "../../../../packages/core/src/index.ts";
import { cardId } from "../../../../packages/core/src/index.ts";
import type { CageCardEv, CardData, CardGroup, Route, RouteRole } from "../types.ts";
import { AIMED_EVS, CAGE, DARE } from "../types.ts";

/** Every key of the pack's content tables starts with this. */
export const PREFIX = "beast_";

/** One operation of a kind's face, before it is made a core operation. The cage's trailing `loud` is the face's `loud`, never listed here. */
export type KindOp =
  | { readonly cage: Exclude<CageCardEv, "aimed" | "loud">; readonly n: number }
  | { readonly block: number }
  | { readonly topdeck: number }
  | { readonly bet: number };

/** One face: what it does, and its Loud number (0: quiet). */
export type KindFace = { readonly ops: readonly KindOp[]; readonly loud: number };

/**
 * A card kind of section 4. `aimed`: the card is aimed at a thing (its first operation is `aimed`). `usedUp`: it leaves
 * the deck for the fight when played (core `exhaust`). `kept`: Nan never takes its last copy out (core `kept`; 2.2,
 * promise 14; T5 r5, LN255).
 */
export type Kind = {
  readonly name: string;
  readonly group: CardGroup;
  readonly route?: Route;
  readonly role?: RouteRole;
  readonly aimed: boolean;
  readonly usedUp?: true;
  readonly power?: true;
  readonly kept?: true;
  readonly rarity: Exclude<Rarity, "special">;
  readonly base: KindFace;
  readonly upgraded: KindFace;
};

const c = (ev: Exclude<CageCardEv, "aimed" | "loud">, n = 0): KindOp => ({ cage: ev, n });
const block = (n: number): KindOp => ({ block: n });
const topdeck = (n: number): KindOp => ({ topdeck: n });
const bet = (n: number): KindOp => ({ bet: n });
const face = (loud: number, ...ops: KindOp[]): KindFace => ({ ops, loud });
/** The better face's first number: half again, at least one more. */
const up = (n: number): number => n + Math.max(1, Math.round(n / 2));

export const KINDS = {
  // ---- the starter (10 cards; 2.2): three kinds kept ----
  surprise: { name: "Surprise!", group: "starter", aimed: true, rarity: "starter", base: face(1, c("scare", 5)), upgraded: face(1, c("scare", up(5))) },
  put_up_bars: { name: "Put Up Bars", group: "starter", aimed: false, kept: true, rarity: "starter", base: face(0, c("bars", 6)), upgraded: face(0, c("bars", up(6))) },
  duck: { name: "Duck", group: "starter", aimed: false, kept: true, rarity: "starter", base: face(0, block(5), c("calm")), upgraded: face(0, block(up(5)), c("calm")) },
  // T5 r9 (looker-rules finding 2; LN297, LN139): its Loud is under the big line, its Fright on what is loose as it was
  // (2 and Loud 2, where it was Loud 4). At Loud 4 the kept card was the starter's one big card, so Party Popper drew from
  // it on half the turns and the Volume's readers paid for it, a count every deck holds (bare, Popper over The Old
  // Padlock +9.0 points of runs won; ignoring Hello, -10.5). As Loud 2 alone it took a quarter of the starter's Fright and
  // cost every opening 5 to 26 points of runs won. Its better face, louder by two, is big: Ruth's page makes it the Volume's.
  hello: { name: "Hello, Everybody!", group: "starter", aimed: false, kept: true, rarity: "starter", base: face(2, c("scareLoose", 2)), upgraded: face(4, c("scareLoose", 2)) },

  // ---- plain finds ----
  found_you: { name: "Found You!", group: "plain", aimed: true, rarity: "common", base: face(2, c("scare", 9)), upgraded: face(2, c("scare", up(9))) },
  jump_scare: { name: "Jump Scare", group: "plain", aimed: true, rarity: "common", base: face(3, c("scare", 12)), upgraded: face(3, c("scare", up(12))) },
  steel_bars: { name: "Steel Bars", group: "plain", aimed: false, rarity: "common", base: face(0, c("bars", 10)), upgraded: face(0, c("bars", up(10))) },
  // T5 r9 (looker-rules finding 7; LN253, LN141): a quiet Block card costs only its place, so its number is its price.
  // In the bare starter, where the census reads it, Take Cover at 9 led Jump Scare by +8.5 [+2.2, +14.8] points of runs
  // won and Lean on It at 5 and 4 by +7.5 [+1.1, +13.9]; at 8, and at 4 and 4, each reads level with it (-0.5, -3.0).
  // Lean In Hard read level as it was (-1.0). A point lower overshot (Take Cover 7 -17 under round 9's first arm; Lean
  // on It 4 and 3 -6.5 under Jump Scare).
  take_cover: { name: "Take Cover", group: "plain", aimed: false, rarity: "common", base: face(0, block(8)), upgraded: face(0, block(up(8))) },
  // 2.2, round 5: a plain draw of two puts a card back on the draw pile (core `topdeck`), so a turn stays five cards.
  read_rules: { name: "Read Me the Rules", group: "plain", aimed: false, rarity: "common", base: face(0, c("draw", 2), topdeck(1)), upgraded: face(0, c("draw", up(2)), topdeck(1)) },
  previously_on: { name: "Previously On", group: "plain", aimed: false, rarity: "uncommon", base: face(0, c("drawByDrawn", 1)), upgraded: face(0, c("drawByDrawn", up(1))) },
  lights_out: { name: "Lights Out", group: "plain", aimed: false, rarity: "common", base: face(5), upgraded: face(7) },
  lean_on_it: { name: "Lean on It", group: "plain", aimed: false, rarity: "common", base: face(0, block(4), c("bars", 4)), upgraded: face(0, block(up(4)), c("bars", 4)) },
  hold_still: { name: "Hold Still", group: "plain", aimed: false, rarity: "common", base: face(0, c("calm"), c("bars", 4)), upgraded: face(0, c("calm"), c("bars", up(4))) },
  selfie: { name: "Selfie", group: "plain", aimed: true, rarity: "common", base: face(0, c("scare", 4), c("star")), upgraded: face(0, c("scare", up(4)), c("star")) },

  // ---- the scare ----
  bump: { name: "Bump in the Night", group: "scare", aimed: false, rarity: "common", base: face(0, c("scareLoose", 3)), upgraded: face(0, c("scareLoose", up(3))) },
  double_take: { name: "Double Take", group: "scare", aimed: true, rarity: "uncommon", base: face(1, c("doubleFright")), upgraded: face(0, c("doubleFright")) },
  creepy_mask: { name: "Creepy Mask", group: "scare", aimed: true, rarity: "common", base: face(1, c("scare", 4), c("spook")), upgraded: face(1, c("scare", up(4)), c("spook")) },
  // 13.5, G2: the module picks the thing; `canPlay` refuses it while none fits.
  last_one: { name: "Last One In", group: "scare", aimed: false, rarity: "uncommon", base: face(1, c("runNow")), upgraded: face(0, c("runNow")) },
  peer_pressure: { name: "Peer Pressure", group: "scare", aimed: true, rarity: "uncommon", base: face(0, c("scareByPush", 50)), upgraded: face(0, c("scareByPush", up(50))) },
  never_seen: { name: "Never Seen Anything Like It", group: "scare", aimed: true, rarity: "uncommon", base: face(1, c("scareByStatuses", 4)), upgraded: face(1, c("scareByStatuses", up(4))) },

  // ---- the prize (section 9: each used up) ----
  prize: { name: "A Prize Nobody Asked For", group: "prize", aimed: true, usedUp: true, rarity: "common", base: face(1, c("prize")), upgraded: face(0, c("prize")) },
  house: { name: "You Won a House!", group: "prize", aimed: false, usedUp: true, rarity: "rare", base: face(4, c("prizeAll")), upgraded: face(3, c("prizeAll")) },

  // ---- the cage: bars ----
  // T5 r5 triage F4: its better face was its base, so Ruth's page sold nothing; a floor first, as a reader has (promise 17).
  double_up: { name: "Double Up", group: "cage", aimed: false, rarity: "uncommon", base: face(0, c("double")), upgraded: face(0, c("bars", 3), c("double")) },
  rattle: { name: "Rattle the Bars", group: "cage", aimed: false, rarity: "uncommon", base: face(0, c("rattle", 50)), upgraded: face(0, c("rattle", up(50))) },
  behind: { name: "Behind the Bars", group: "cage", aimed: false, rarity: "uncommon", base: face(0, c("behind", 50)), upgraded: face(0, c("behind", up(50))) },
  check_locks: { name: "Check the Locks", group: "cage", aimed: false, rarity: "uncommon", base: face(0, c("drawByBars", 8)), upgraded: face(0, c("drawByBars", 6)) },
  scaffolding: { name: "Scaffolding", group: "cage", aimed: false, usedUp: true, power: true, rarity: "rare", base: face(0, c("scaffold"), c("bars", 4)), upgraded: face(0, c("scaffold"), c("bars", up(4))) },
  lean_in_hard: { name: "Lean In Hard", group: "cage", aimed: false, rarity: "common", base: face(0, c("bars", 7), block(3)), upgraded: face(0, c("bars", up(7)), block(3)) },
  squeeze_in: { name: "Squeeze In", group: "cage", aimed: false, usedUp: true, rarity: "uncommon", base: face(0, c("barsByPush", 100)), upgraded: face(0, c("barsByPush", up(100))) },
  mixed_company: { name: "Mixed Company", group: "cage", aimed: false, rarity: "uncommon", base: face(0, c("barsByClasses", 5)), upgraded: face(0, c("barsByClasses", up(5))) },
  slam: { name: "Slam the Door", group: "cage", aimed: false, rarity: "uncommon", base: face(3, c("shutNow")), upgraded: face(2, c("shutNow")) },

  // ---- the crowd ----
  pile_in: { name: "Everybody Back In", group: "crowd", aimed: false, usedUp: true, power: true, rarity: "rare", base: face(1, c("echo", 25)), upgraded: face(0, c("echo", 25)) },
  head_count: { name: "Head Count", group: "crowd", aimed: false, rarity: "uncommon", base: face(0, c("drawByHeads", 1)), upgraded: face(0, c("drawByHeads", up(1))) },

  // ---- the Show: Hype (8.1) ----
  // T5 r8 (LN250, looker-rules finding 5): its draw reads Hype, so the Show's lead is its own count's. Drawing one card
  // whatever the Hype, it carried the route: the Show cleared 13 acts of 40 at fork gate's closed arm with it, 4 with a
  // Found You! in its place and 2 with no draw; drawing for every 4 Hype, 12.
  turn_it_up: { name: "Turn It Up", group: "show", route: "show", role: "maker", aimed: false, rarity: "common", base: face(1, c("hype", 3), c("drawByHype", 4)), upgraded: face(1, c("hype", up(3)), c("drawByHype", 4)) },
  hype_man: { name: "Hype Man", group: "show", route: "show", role: "maker", aimed: false, rarity: "common", base: face(3, c("hype", 5)), upgraded: face(3, c("hype", up(5))) },
  wait_for_it: { name: "Wait For It", group: "show", route: "show", role: "maker", aimed: false, rarity: "common", base: face(0, c("hype", 2), block(4)), upgraded: face(0, c("hype", up(2)), block(4)) },
  go_viral: { name: "Go Viral", group: "show", route: "show", role: "maker", aimed: false, usedUp: true, rarity: "rare", base: face(1, c("doubleHype")), upgraded: face(0, c("doubleHype")) },
  crowd_wild: { name: "The Crowd Goes Wild", group: "show", route: "show", role: "maker", aimed: false, usedUp: true, power: true, rarity: "rare", base: face(1, c("wild", 1)), upgraded: face(0, c("wild", 1)) },
  reaction_shot: { name: "Reaction Shot", group: "show", route: "show", role: "maker", aimed: false, rarity: "uncommon", base: face(0, c("hypeByPanic")), upgraded: face(0, c("hype", 2), c("hypeByPanic")) },
  unboxing: { name: "The Unboxing", group: "show", route: "show", role: "reader", aimed: true, rarity: "uncommon", base: face(1, c("scare", 6), c("scareByHype", 3)), upgraded: face(1, c("scare", up(6)), c("scareByHype", 3)) },
  crowd_barrier: { name: "Crowd Barrier", group: "show", route: "show", role: "reader", aimed: false, rarity: "uncommon", base: face(1, c("bars", 6), c("barsByHype", 2)), upgraded: face(1, c("bars", up(6)), c("barsByHype", 2)) },
  big_reveal: { name: "The Big Reveal", group: "show", route: "show", role: "reader", aimed: false, rarity: "rare", base: face(0, c("reveal", 3)), upgraded: face(0, c("reveal", up(3))) },
  cool_down: { name: "Cool Down", group: "show", route: "show", role: "reader", aimed: false, rarity: "uncommon", base: face(0, c("cooldown", 3)), upgraded: face(0, c("cooldown", up(3))) },
  megaphone: { name: "Megaphone", group: "show", route: "show", role: "reader", aimed: false, rarity: "rare", base: face(1, c("megaphone")), upgraded: face(0, c("megaphone")) },

  // ---- the Volume: the turn's big noise (8.2) ----
  make_noise: { name: "Make Some Noise!", group: "volume", route: "volume", role: "reader", aimed: false, usedUp: true, power: true, rarity: "rare", base: face(1, c("amp")), upgraded: face(0, c("amp")) },
  // T5 r7 (LN354): quiet, so its Fright reaches only what is loose. At Loud 2 it panicked a cage the big cards had
  // filled, and the reading's players held it in hand on 35 of the 71 turns the big noise stood: a reader the cage could
  // not afford to play.
  air_horn: { name: "Air Horn", group: "volume", route: "volume", role: "reader", aimed: false, rarity: "uncommon", base: face(0, c("scareLoose", 3), c("scareByNoise", 4)), upgraded: face(0, c("scareLoose", up(3)), c("scareByNoise", 4)) },
  wall_of_sound: { name: "Wall of Sound", group: "volume", route: "volume", role: "reader", aimed: false, rarity: "uncommon", base: face(0, c("bars", 6), c("barsByNoise", 3)), upgraded: face(0, c("bars", up(6)), c("barsByNoise", 3)) },
  louder: { name: "Louder!", group: "volume", route: "volume", role: "maker", aimed: false, rarity: "uncommon", base: face(1, c("louder")), upgraded: face(0, c("louder")) },
  encore: { name: "Encore", group: "volume", route: "volume", role: "maker", aimed: false, rarity: "common", base: face(3, c("draw", 1)), upgraded: face(5, c("draw", 1)) },

  // ---- the owner's example (section 5) ----
  // T5 r5 triage F4: its better face was its base, so Ruth's page sold nothing; it now draws the card it takes the place of.
  hundred_days: { name: "A Hundred Days", group: "example", aimed: false, usedUp: true, rarity: "rare", base: face(0, c("lockOne")), upgraded: face(0, c("lockOne"), c("draw", 1)) },

  // ---- dares (section 6): the cage fires the bars or the Hype and counts the dare, the dare fires the bet; each used up ----
  last_to_leave: { name: "Last to Leave", group: "dare", aimed: false, usedUp: true, rarity: "common", base: face(0, c("bars", 10), c("dared"), bet(2)), upgraded: face(0, c("bars", up(10)), c("dared"), bet(2)) },
  bet_i_can: { name: "I Bet I Can", group: "dare", aimed: false, usedUp: true, rarity: "uncommon", base: face(4, c("bars", 8), c("dared"), bet(3)), upgraded: face(4, c("bars", up(8)), c("dared"), bet(3)) },
  // T5 r7 (the dud census, LN85): it bet on a cell of three in rooms of one to three, so it lost most of its bets (-0.16
  // fights a run against a dead card); on two it pays +0.16 [+0.04, +0.29] (fixer's census probe, strongest, 200 runs).
  double_dare: { name: "Double Dare", group: "dare", aimed: false, usedUp: true, rarity: "uncommon", base: face(2, c("hype", 4), c("dared"), bet(2)), upgraded: face(2, c("hype", up(4)), c("dared"), bet(2)) },
} as const satisfies Record<string, Kind>;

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
  if ("bet" in o) return { op: "mech", id: DARE, ev: "bet", n: o.bet } as Op;
  const needsTarget = aimed && AIMED_EVS.includes(o.cage);
  return { op: "mech", id: CAGE, ev: o.cage, n: o.n, ...(needsTarget ? { target: chosen } : {}) } as Op;
}

/** A face as core reads it: `aimed` first on an aimed card, its operations, then its Loud number, always. Every card is free. */
function faceOf(k: Kind, f: KindFace): CardFace {
  const lead: Op[] = k.aimed ? [{ op: "mech", id: CAGE, ev: "aimed", n: 0, target: chosen } as Op] : [];
  const loud: Op = { op: "mech", id: CAGE, ev: "loud", n: f.loud } as Op;
  return { cost: 0, keywords: k.usedUp === true ? ["exhaust"] : [], effect: [...lead, ...f.ops.map((o) => opOf(o, k.aimed)), loud] };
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
  } as ActionCardDef;
}
