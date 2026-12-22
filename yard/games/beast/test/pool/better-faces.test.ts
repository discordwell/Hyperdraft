// The better faces (2026-12-22, the cards round; LN731 to LN735). The owner: "sometimes causing more noise is an upgrade.
// And sometimes causing less noise is an upgrade." So a card is as loud on its better face as on its plain one, and a
// better face keeps the plain one and changes what multiplies. The noise rule is held over every card of the pack; then
// each face the round changed by number is played in a fight at both tiers, from one opening, and the board is read.

import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "../../../../packages/core/src/index.ts";
import { STARSTRUCK } from "../../content/keys.ts";
import type { Kind, KindFace, KindKey } from "../../mechanics/cage/cards.ts";
import { KINDS } from "../../mechanics/cage/cards.ts";
import { guestsOf } from "../../mechanics/cage/ops/crowd.ts";
import { creepOf } from "../../mechanics/cage/ops/dread.ts";
import { famOf } from "../../mechanics/cage/ops/index.ts";
import { onCameraOf } from "../../mechanics/cage/ops/show.ts";
import { key } from "../../mechanics/types.ts";
import { act, cageIn, deckOf, edit, endTurn, fightOf, frightOf, inHand, play, putIn, read, stacksOn, thingAt, toHand } from "../helpers/cage-fixture.ts";
import { toExhausted } from "../../../../packages/core/src/index.ts";

// ---- the noise rule --------------------------------------------------------------------------------------------------

/** The cards that are their noise, or multiply it: the only ones whose better face may be louder. */
const LOUDER: readonly KindKey[] = ["lights_out", "make_noise", "mic_drop", "hello"];
/**
 * Cards whose two faces differ in noise alone, so the plain face's Loud would leave them one card: each waits on a better
 * face that needs a new word (the round's part 2e). The leave ends by itself as that face is written.
 */
const WAITS: readonly KindKey[] = ["conga_line"];

const all = Object.entries(KINDS) as unknown as readonly (readonly [KindKey, Kind])[];
const sameActs = (k: Kind): boolean => JSON.stringify(k.base.ops) === JSON.stringify(k.upgraded.ops);

/** The cards that break the rule, each as "key: plain Loud/better Loud". */
const noiseFaults = (cards: readonly (readonly [KindKey, Kind])[]): string[] =>
  cards
    .filter(([key, k]) => (k.upgraded.loud < k.base.loud && !(WAITS.includes(key) && sameActs(k))) || (k.upgraded.loud > k.base.loud && !LOUDER.includes(key)))
    .map(([key, k]) => `${key}: Loud ${k.base.loud}/${k.upgraded.loud}`);

describe("a card is as loud on its better face as on its plain one", () => {
  it("no better face is quieter, and only the cards that are their noise are louder", () => {
    expect(noiseFaults(all)).toEqual([]);
  });

  it("no better face is its plain face over again", () => {
    expect(all.filter(([, k]) => sameActs(k) && k.base.loud === k.upgraded.loud).map(([key]) => key)).toEqual([]);
  });

  it("break: a quieter Selfie, a louder one, and a waiting card whose new face is quieter are each caught", () => {
    const but = (key: KindKey, upgraded: Partial<KindFace>, base: Partial<KindFace> = {}): readonly [KindKey, Kind] => {
      const k = KINDS[key] as Kind;
      return [key, { ...k, base: { ...k.base, ...base }, upgraded: { ...k.upgraded, ...upgraded } }];
    };
    expect(noiseFaults([but("selfie", { loud: 1 })])).toEqual(["selfie: Loud 0/1"]);
    expect(noiseFaults([but("selfie", {}, { loud: 1 })])).toEqual(["selfie: Loud 1/0"]);
    expect(noiseFaults([but("conga_line", { loud: 0, ops: [...(KINDS.conga_line as Kind).base.ops, { cage: "bars", n: 2 }] }, { loud: 1 })])).toEqual(["conga_line: Loud 1/0"]);
  });
});

// ---- each face played ------------------------------------------------------------------------------------------------

/** What stands as the card is played. The room is the Counting Man (nerve 68, push 23), loose, and two Hall Moths (8, 4). */
type Opening = {
  readonly hype?: number;
  readonly noise?: number;
  readonly bars?: number;
  readonly block?: number;
  /** Cards used up this fight already. */
  readonly used?: number;
  /** The moths in the cage, each by its panic; the rest are loose, at `moth` Fright. */
  readonly caged?: readonly number[];
  readonly moth?: number;
  /** On the Counting Man, unless `mothCreep`: on the last moth. */
  readonly fright?: number;
  readonly stars?: number;
  readonly creep?: number;
  readonly mothCreep?: number;
  readonly prized?: true;
};

/** What a row reads of the board after its plays: `him` is the Counting Man, `moth` the last moth. */
const READS = {
  him: (s: GameState) => frightOf(s, thingAt(s, 0)),
  moth: (s: GameState) => frightOf(s, thingAt(s, read(s).enc.enemies.length - 1)),
  stars: (s: GameState) => stacksOn(s, thingAt(s, 0), STARSTRUCK),
  creep: (s: GameState) => creepOf(cageIn(s), thingAt(s, 0)),
  camera: (s: GameState) => onCameraOf(cageIn(s), thingAt(s, 0)),
  guest: (s: GameState) => guestsOf(cageIn(s), thingAt(s, 0)),
  hype: (s: GameState) => cageIn(s).hype,
  noise: (s: GameState) => cageIn(s).noise,
  bars: (s: GameState) => cageIn(s).bars,
  block: (s: GameState) => read(s).enc.player.block,
  panic: (s: GameState) => Object.values(cageIn(s).panic).reduce((a, b) => a + b, 0),
  cells: (s: GameState) => cageIn(s).cells.length,
  hand: (s: GameState) => read(s).enc.piles.hand.length,
  used: (s: GameState) => read(s).enc.piles.exhausted.length,
} as const;
type Reading = Partial<Record<keyof typeof READS, number>>;

/** `then`: cards played after it, at their plain faces (an aimed one at the last moth), or "door", the turn's end. */
type Row = { readonly card: KindKey; readonly from?: Opening; readonly then?: readonly (KindKey | "door")[]; readonly plain: Reading; readonly better: Reading };

const ROWS: readonly Row[] = [
  // The marks and the plain finds.
  { card: "selfie", from: { stars: 2 }, plain: { him: 4, stars: 3 }, better: { him: 4 + 4 * 3, stars: 3 } },
  { card: "double_take", from: { fright: 10, caged: [0] }, plain: { him: 2 * 10 + 1, panic: 1 }, better: { him: 2 * (10 + 3) + 1, panic: 1 } },
  { card: "never_seen", from: { stars: 1, creep: 3, prized: true }, plain: { him: 3 + 6 * 3 + 1 }, better: { him: 3 + 9 * 3 + 1 } },
  { card: "short_circuit", from: { stars: 2 }, plain: { him: 5 + 6 * 2 + 2, stars: 0 }, better: { him: 5 + 6 * 2 + 2, stars: 0 } },
  { card: "creepy_mask", plain: { him: 4 + 2 }, better: { him: 4 + 3 } },
  { card: "over_shoulder", plain: { him: 2 * 4 + 1 }, better: { him: 3 * 4 + 1 } },
  // Its own Jittery answers its next hits: 1, then 1 + 1, then 2 + 1, then 3 + 1.
  { card: "peekaboo", plain: { him: 1 + 2 + 3 }, better: { him: 1 + 2 + 3 + 4 } },
  { card: "shout_out", from: { stars: 2, creep: 3, prized: true }, plain: { him: 5 + 1, hype: 1 + 2 * 3 }, better: { him: 5 + 1, hype: 1 + 3 * 3 } },
  { card: "trick_or_treat", plain: { him: 2 * 2, creep: 2 }, better: { him: 2 * 2, creep: 3 } },
  { card: "slam", from: { caged: [0], bars: 4 }, plain: { him: 4 + 3, cells: 1 }, better: { him: 6 + 3, cells: 1 } },
  { card: "hundred_days", from: { caged: [5, 3] }, plain: { cells: 1, panic: 3, hand: 0 }, better: { cells: 1, panic: 0, hand: 0 } },
  { card: "cut_to_black", from: { caged: [0] }, plain: { him: 8 + 1, panic: 1 }, better: { him: 11 + 1, panic: 1 } },
  { card: "final_round", from: { caged: [0], bars: 4 }, plain: { him: 1, cells: 1, block: 0 }, better: { him: 1, cells: 1, block: 5 } },
  // The Show.
  { card: "thumbnail", from: { hype: 5 }, plain: { him: 5 + 1, block: 5, camera: 1, hype: 5 + 1 }, better: { him: 5 + 1, block: 5, camera: 2, hype: 5 + 2 } },
  { card: "unboxing", from: { hype: 5 }, plain: { him: 6 + 3 * 5 + 1 }, better: { him: 6 + 4 * 5 + 1 } },
  { card: "crowd_barrier", from: { hype: 5 }, plain: { bars: 6 + 2 * 5, him: 1 }, better: { bars: 6 + 3 * 5, him: 1 } },
  { card: "cool_down", from: { hype: 5 }, plain: { block: 5 + 3 * 5, hype: 0 }, better: { block: 5 + 4 * 5, hype: 0 } },
  // Half again of 4 + 3, rounded down.
  { card: "reaction_shot", from: { caged: [4, 3] }, plain: { block: 5, hype: 2 + 7, panic: 0, bars: 0 }, better: { block: 5, hype: 2 + 10, panic: 0, bars: 0 } },
  { card: "like_sub", from: { caged: [0] }, plain: { camera: 1, hype: 2, panic: 2 }, better: { camera: 1, hype: 2 + 2, panic: 2 } },
  { card: "turn_it_up", from: { hype: 6 }, plain: { hype: 9, hand: 2 }, better: { hype: 9, hand: 3 } },
  { card: "hype_man", from: { caged: [0] }, plain: { hype: 2 + 2 * 2, him: 3, panic: 3 }, better: { hype: 2 + 3 * 2, him: 3, panic: 3 } },
  { card: "going_live", from: { noise: 9 }, plain: { hype: 1 + 9, hand: 1, him: 0 }, better: { hype: 1 + 9, hand: 2, him: 0 } },
  // The turn's start gives the better face's 1 with nothing On Camera, and 1 for the On Camera on the Counting Man.
  { card: "live_stream", then: ["door"], plain: { hype: 2 }, better: { hype: 2 + 1 } },
  { card: "live_stream", then: ["like_sub", "door"], plain: { hype: 2 + 3 + 3 }, better: { hype: 2 + 3 + 1 + 3 } },
  { card: "go_viral", from: { hype: 5 }, plain: { hype: 10, him: 4 }, better: { hype: 14, him: 4 } },
  { card: "crowd_wild", from: { caged: [0, 0], bars: 20 }, then: ["door"], plain: { hype: 2 + 2 * 2, cells: 1 }, better: { hype: 2 + 3 * 2, cells: 1 } },
  { card: "big_reveal", from: { hype: 5 }, plain: { him: 4 + 3 * 5, hype: 0 }, better: { him: 4 + 4 * 5, hype: 0 } },
  { card: "megaphone", from: { hype: 5 }, plain: { hype: 5, him: 1, hand: 1 }, better: { hype: 8, him: 1, hand: 1 } },
  // Like and Subscribe's Loud reaches three things On Camera, so its card pays Hype three times, and the 1 more comes once.
  { card: "front_row", then: ["like_sub"], plain: { hype: 3, block: 3 }, better: { hype: 3, block: 3 + 1 } },
  { card: "superfan", from: { caged: [0] }, then: ["wait_for_it"], plain: { hype: 2 + 3, him: 2 + 2 + 3, block: 5 }, better: { hype: 3 + 4, him: 2 + 3 + 4, block: 5 } },
  // The Volume.
  { card: "air_horn", from: { noise: 4 }, plain: { him: 3 + 4 * 4 }, better: { him: 3 + 5 * 4 } },
  { card: "wall_of_sound", from: { noise: 4 }, plain: { bars: 6 + 3 * 4 }, better: { bars: 6 + 4 * 4 } },
  { card: "louder", from: { caged: [0] }, then: ["lights_out"], plain: { him: 2 * 1 + 2 * 5, noise: 2 * 5 }, better: { him: 3 * 1 + 3 * 5, noise: 3 * 5 } },
  { card: "speaker_stack", then: ["lights_out"], plain: { bars: 4 + 5, him: 2 + 5 }, better: { bars: 4 + 7, him: 2 + 5 } },
  // The Dread.
  { card: "look_behind", plain: { him: 7 + 1 }, better: { him: 7 + 1 } },
  { card: "overnight", plain: { him: 2, creep: 0 }, better: { him: 2, creep: 2 } },
  { card: "boo", from: { creep: 5 }, plain: { him: 4 + 2 * 5 + 2 }, better: { him: 4 + 3 * 5 + 2 } },
  // The moth holds 4, and 1 more from the card; a scare runs it in, and it copies all of its 5, or one and a half times it.
  { card: "contagious", from: { caged: [0], moth: 6, mothCreep: 4 }, then: ["surprise"], plain: { creep: 1 + 5 }, better: { creep: 1 + 7 } },
  { card: "nightmare_fuel", from: { caged: [0, 0], bars: 20 }, then: ["door"], plain: { creep: 2, cells: 1 }, better: { creep: 3, cells: 1 } },
  { card: "double_feature", plain: { him: 1, creep: 1 }, better: { him: 1, creep: 3 } },
  // The Crowd.
  { card: "plus_one", plain: { him: 5 + 1, guest: 1 }, better: { him: 5 + 1, guest: 2 } },
  { card: "lean_in_hard", from: { caged: [0, 0] }, plain: { bars: 6, block: 2 * 2 }, better: { bars: 6, block: 4 * 2 } },
  { card: "squeeze_in", from: { caged: [4] }, plain: { bars: 4 + 4 + 3 }, better: { bars: 12 + 3 } },
  { card: "mixed_company", from: { caged: [0, 0] }, plain: { bars: 3 + 6 }, better: { bars: 3 + 9 } },
  { card: "peer_pressure", from: { caged: [0, 0] }, plain: { him: 2 + 3 * 2 }, better: { him: 2 + 5 * 2 } },
  { card: "group_photo", from: { caged: [0, 0] }, plain: { hype: 1 + 2 * 2 }, better: { hype: 1 + 3 * 2 } },
  { card: "bring_friend", plain: { him: 5 + 5 + 1, moth: 1 }, better: { him: 5 + 9 + 1, moth: 1 } },
  // The card's own Loud runs the loose moth in: a third of its nerve of 8, or half.
  { card: "pile_in", from: { caged: [0], moth: 7 }, plain: { him: 1 + 2, panic: 1 }, better: { him: 1 + 4, panic: 1 } },
  // Two heads push 14: 12 bars leave the door open, and 16 shut it.
  { card: "packed_house", from: { caged: [6, 0] }, plain: { cells: 0, bars: 4 + 4 * 2 }, better: { cells: 1, bars: 0 } },
  { card: "help_me_out", from: { caged: [0], moth: 6 }, plain: { bars: 4 + 2 }, better: { bars: 4 + 3 } },
  // The Build.
  { card: "carry_set", from: { block: 11 }, plain: { bars: 7 + 5, block: 6 }, better: { bars: 7 + 11, block: 0 } },
  { card: "deluxe_cage", then: ["put_up_bars"], plain: { bars: 6 + 9 }, better: { bars: 8 + 12 } },
  // The Giveaway: it gives away as many as it may.
  { card: "give_away", then: [], plain: { used: 1 }, better: { used: 2 } },
  { card: "bargain_bin", from: { used: 2 }, plain: { him: 4 + 4 * 3 + 1, used: 3 }, better: { him: 4 + 6 * 3 + 1, used: 3 } },
  { card: "clear_shelves", plain: { used: 2, block: 8 }, better: { used: 3, block: 8 } },
  { card: "bars_house", from: { used: 3 }, plain: { bars: 6 + 3 * 3 }, better: { bars: 6 + 5 * 3 } },
  { card: "giveaway", then: ["free_samples"], plain: { him: 2 + 3 * 2 }, better: { him: 2 + 4 * 2 } },
  { card: "bury_tape", from: { used: 3 }, plain: { hype: 2 * 3 }, better: { hype: 3 * 3 } },
  { card: "gift_card", from: { used: 3 }, plain: { block: 6, hand: 1, used: 4 }, better: { block: 6 + 2 * 3, hand: 1, used: 4 } },
  // It gives away the four spare cards, draws as many or one more, and is as loud as that.
  { card: "jumble_sale", plain: { used: 4, hand: 4, him: 4, noise: 4 }, better: { used: 4, hand: 5, him: 4, noise: 4 } },
  { card: "quiet_set", from: { caged: [8] }, then: ["lights_out", "lights_out"], plain: { panic: 5, him: 5, hand: 2 }, better: { panic: 0, him: 0, hand: 2 } },
  { card: "knitted", plain: { him: 1, creep: 3, guest: 1 }, better: { him: 1, creep: 3, guest: 2 } },
];

/** Cards of the hand a give-away takes, beside the row's own. */
const SPARE = 4;
const GIVES: readonly KindKey[] = ["give_away", "bargain_bin", "clear_shelves", "bury_tape", "jumble_sale"];

/** Answers every ask with the hand's last Duck, a spare card. */
function answered(s: GameState): GameState {
  let st = s;
  while (st.screen.screen === "encounter" && st.screen.enc.pending !== null) st = act(st, `chooseCard:${inHand(st, "duck").at(-1)!}`).state;
  return st;
}

/** The board after a row's plays at a tier, from its opening. */
function board(row: Row, tier: 0 | 1): GameState {
  const o = row.from ?? {};
  const then = (row.then ?? []).filter((x) => x !== "door");
  const deck = [[row.card, tier] as const, ...then, ...Array.from({ length: 14 }, () => "duck" as const)];
  let s = edit(fightOf("boss", deck), (es, c) => {
    const p = es.enc.piles;
    for (const h of [...p.hand]) p.unseen.push(h.uid);
    p.hand = [];
    const [him, , last] = es.enc.enemies;
    for (const uid of [...p.unseen].filter((u) => es.run.deck[u]!.card.endsWith("_duck")).slice(0, o.used ?? 0)) toExhausted(es, uid as CardUid);
    him!.hp -= o.fright ?? 0;
    last!.hp -= o.moth ?? 0;
    (o.caged ?? []).forEach((panic, i) => putIn(es, c, es.enc.enemies[i + 1]!.uid, panic));
    if (o.stars !== undefined) (him!.statuses as Record<string, number>)[STARSTRUCK] = o.stars;
    if (o.creep !== undefined) famOf(c, "dread").creep[key(him!.uid)] = { "-": o.creep };
    if (o.mothCreep !== undefined) famOf(c, "dread").creep[key(last!.uid)] = { "-": o.mothCreep };
    if (o.prized) c.prized.push(him!.uid);
    c.hype = o.hype ?? 0;
    c.noise = o.noise ?? 0;
    c.bars = o.bars ?? 0;
    es.enc.player.block = o.block ?? 0;
  });
  s = edit(s, (es) => {
    [row.card, ...then].forEach((k, i, all) => toHand(es, deckOf(s, k)[all.slice(0, i).filter((x) => x === k).length]!));
    if (GIVES.includes(row.card)) for (const uid of es.enc.piles.unseen.filter((u) => es.run.deck[u]!.card.endsWith("_duck")).slice(0, SPARE)) toHand(es, uid);
  });
  for (const k of [row.card, ...(row.then ?? [])]) {
    if (k === "door") s = endTurn(s, "press").state;
    else s = answered(play(s, inHand(s, k)[0]!, (KINDS[k] as Kind).aimed ? thingAt(s, k === row.card ? 0 : 2) : null).state);
  }
  return s;
}

const readAs = (s: GameState, want: Reading): Reading => Object.fromEntries(Object.keys(want).map((k) => [k, READS[k as keyof typeof READS](s)]));

describe("each better face the round changed by number, played in a fight beside its plain one", () => {
  it.each(ROWS.map((r) => [(KINDS[r.card] as Kind).name, r] as const))("%s", (_name, row) => {
    expect({ plain: readAs(board(row, 0), row.plain), better: readAs(board(row, 1), row.better) }).toEqual({ plain: row.plain, better: row.better });
  });

  it("Look Behind You puts its Creeped Out on every other loose thing, twice as much", () => {
    const others = ([0, 1] as const).map((tier) => {
      const s = board({ card: "look_behind", plain: {}, better: {} }, tier);
      return [0, 1, 2].map((i) => creepOf(cageIn(s), thingAt(s, i)));
    });
    expect(others).toEqual([[0, 2, 2], [0, 4, 4]]);
  });
});
