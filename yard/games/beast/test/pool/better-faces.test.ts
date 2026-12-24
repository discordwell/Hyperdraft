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
import { listOpen, listTakes, toExhausted } from "../../../../packages/core/src/index.ts";

// ---- the noise rule --------------------------------------------------------------------------------------------------

/** The cards that are their noise, or multiply it: the only ones whose better face may be louder. */
const LOUDER: readonly KindKey[] = ["lights_out", "mic_drop"];
const all = Object.entries(KINDS) as unknown as readonly (readonly [KindKey, Kind])[];
const sameActs = (k: Kind): boolean => JSON.stringify(k.base.ops) === JSON.stringify(k.upgraded.ops);

/** The cards that break the rule, each as "key: plain Loud/better Loud". */
const noiseFaults = (cards: readonly (readonly [KindKey, Kind])[]): string[] =>
  cards
    .filter(([key, k]) => k.upgraded.loud < k.base.loud || (k.upgraded.loud > k.base.loud && !LOUDER.includes(key)))
    .map(([key, k]) => `${key}: Loud ${k.base.loud}/${k.upgraded.loud}`);

describe("a card is as loud on its better face as on its plain one", () => {
  it("no better face is quieter, and only the cards that are their noise are louder", () => {
    expect(noiseFaults(all)).toEqual([]);
  });

  it("no better face is its plain face over again", () => {
    expect(all.filter(([, k]) => sameActs(k) && k.base.loud === k.upgraded.loud).map(([key]) => key)).toEqual([]);
  });

  it("break: a quieter Selfie, a louder one, and a card whose better face is quieter are each caught", () => {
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

/** What stands as the card is played. The room is the Counting Man (nerve 68, push 23), loose, and two D-Class (8, 4). */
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
  health: (s: GameState) => read(s).run.hp,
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
  { card: "trick_or_treat", plain: { him: 0, creep: 6, hand: 0 }, better: { him: 0, creep: 6, hand: 1 } },
  { card: "slam", from: { caged: [0], bars: 4 }, plain: { him: 4 + 3, cells: 1 }, better: { him: 4 + 2 + 3, cells: 1 } },
  { card: "hundred_days", from: { caged: [5, 3] }, plain: { cells: 1, panic: 3, hand: 0 }, better: { cells: 1, panic: 0, hand: 0 } },
  // Its 4 bars hold one D-Class, and the other gets out at half of 8.
  { card: "final_round", from: { caged: [0, 0], bars: 4 }, plain: { him: 1, cells: 1, moth: 4 + 1, bars: 0 }, better: { him: 1, cells: 1, moth: 4 + 1, bars: 0 } },
  // The Show.
  { card: "thumbnail", from: { hype: 5 }, plain: { him: 6 + 1, camera: 1, hype: 5 + 1 }, better: { him: 6 + 1, camera: 2, hype: 5 + 2 } },
  { card: "unboxing", from: { hype: 5 }, plain: { him: 6 + 3 * 5 + 1 }, better: { him: 6 + 4 * 5 + 1 } },
  { card: "cool_down", from: { hype: 5 }, plain: { block: 5 + 3 * 5, hype: 0 }, better: { block: 5 + 4 * 5, hype: 0 } },
  { card: "reaction_shot", then: ["door"], plain: { hype: 3 * 3 }, better: { hype: 5 * 3 } },
  { card: "like_sub", from: { caged: [0] }, plain: { camera: 1, hype: 2, panic: 2 }, better: { camera: 1, hype: 2 + 2, panic: 2 } },
  { card: "turn_it_up", from: { hype: 6 }, plain: { hype: 8, him: 1 }, better: { hype: 9, him: 1 } },
  { card: "hype_man", from: { caged: [0] }, plain: { hype: 2 + 2 * 2, him: 3, panic: 3 }, better: { hype: 2 + 3 * 2, him: 3, panic: 3 } },
  { card: "going_live", from: { noise: 9 }, plain: { hype: 1 + 9, hand: 0, him: 0 }, better: { hype: 1 + 9, hand: 1, him: 0 } },
  // The turn's start gives 1 for each of the three loose, and the better face's 1 beside them (2026-12-24: for each On Camera).
  { card: "live_stream", then: ["door"], plain: { hype: 2 + 3 }, better: { hype: 2 + 1 + 3 } },
  { card: "live_stream", then: ["like_sub", "door"], plain: { hype: 2 + 3 + 3 }, better: { hype: 2 + 3 + 1 + 3 } },
  { card: "go_viral", from: { hype: 5 }, plain: { hype: 10, him: 4 }, better: { hype: 14, him: 4 } },
  { card: "crowd_wild", from: { caged: [0, 0], bars: 20 }, then: ["door"], plain: { hype: 2 + 2 * 2, cells: 1 }, better: { hype: 2 + 3 * 2, cells: 1 } },
  // It takes a card for 3 Hype, or two for 2 each, and cannot pay for another.
  { card: "big_reveal", from: { hype: 5 }, plain: { hype: 2, hand: 1 }, better: { hype: 1, hand: 2 } },
  { card: "megaphone", from: { hype: 5 }, plain: { hype: 5, him: 1, hand: 1 }, better: { hype: 5, him: 1, hand: 2 } },
  // Like and Subscribe's Loud reaches three things that give Hype, so its card pays Hype three times, and the 1 more comes once.
  { card: "front_row", then: ["like_sub"], plain: { hype: 3, block: 3 }, better: { hype: 3, block: 3 + 1 } },
  { card: "superfan", from: { caged: [0] }, then: ["turn_it_up"], plain: { hype: 2 + 2, him: 2 + 2 + 2 + 1 }, better: { hype: 3 + 3, him: 2 + 3 + 3 + 1 } },
  // The Volume.
  { card: "air_horn", from: { noise: 4 }, plain: { him: 3 + 3 * 4 }, better: { him: 3 + 4 * 4 } },
  { card: "wall_of_sound", from: { caged: [0] }, then: ["lights_out"], plain: { bars: 5, him: 5, panic: 0 }, better: { bars: 2 * 5, him: 5, panic: 0 } },
  { card: "louder", from: { caged: [0] }, then: ["lights_out"], plain: { him: 3 * 1 + 3 * 5, noise: 1 + 5, panic: 0, moth: 0 }, better: { him: 4 * 1 + 4 * 5, noise: 1 + 5, panic: 0, moth: 0 } },
  { card: "stage_dive", from: { caged: [0] }, plain: { him: 18, health: 70 }, better: { him: 26, health: 70 } },
  { card: "speaker_stack", then: ["lights_out"], plain: { bars: 4 + 5, him: 2 + 5 }, better: { bars: 4 + 7, him: 2 + 5 } },
  // The Dread.
  { card: "look_behind", from: { creep: 3 }, plain: { him: 5 + 1, creep: 6 }, better: { him: 9 + 1, creep: 6 } },
  // The Counting Man is about to hit for 6.
  { card: "boo", from: { creep: 5 }, plain: { him: 6 }, better: { him: 2 * 6 } },
  // The moth holds 4, and 1 more from the card; a scare runs it in, and it copies all of its 5, or one and a half times it.
  { card: "contagious", from: { caged: [0], moth: 6, mothCreep: 4 }, then: ["surprise"], plain: { creep: 1 + 5 }, better: { creep: 1 + 7 } },
  { card: "nightmare_fuel", from: { creep: 3 }, plain: { him: 2, creep: 3 }, better: { him: 2, creep: 6 } },
  { card: "monster_vents", then: ["door"], plain: { him: 6 }, better: { him: 9 } },
  { card: "double_feature", plain: { him: 1, creep: 1 }, better: { him: 1, creep: 3 } },
  // The Crowd.
  { card: "plus_one", plain: { him: 5 + 1, guest: 1 }, better: { him: 5 + 4 + 1, guest: 1 } },
  { card: "lean_in_hard", from: { caged: [0, 0] }, plain: { bars: 6, block: 2 * 2 }, better: { bars: 6, block: 4 * 2 } },
  { card: "squeeze_in", from: { caged: [4] }, plain: { bars: 4 + 4 + 3, used: 1 }, better: { bars: 4 + 4 + 3, used: 0 } },
  { card: "mixed_company", from: { caged: [0, 0] }, plain: { bars: 3 + 6 }, better: { bars: 3 + 9 } },
  { card: "peer_pressure", from: { caged: [0, 0] }, plain: { him: 4 + 4 }, better: { him: 12 } },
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
  // Every one of the fourteen Ducks, wherever it is.
  { card: "clear_shelves", plain: { used: 14, block: 14 * 4 }, better: { used: 14, block: 14 * 6 } },
  { card: "bars_house", from: { used: 3 }, plain: { bars: 6 + 3 * 3 }, better: { bars: 6 + 5 * 3 } },
  { card: "giveaway", then: ["gift_card"], plain: { him: 2 + 3 * 2 }, better: { him: 2 + 4 * 2 } },
  { card: "bury_tape", from: { used: 3 }, plain: { hand: 1, used: 3 }, better: { hand: 2, used: 2 } },
  { card: "gift_card", from: { used: 3 }, plain: { block: 6, hand: 1, used: 4 }, better: { block: 6 + 2 * 3, hand: 1, used: 4 } },
  // It gives away the four spare cards, and draws as many or one more.
  { card: "jumble_sale", plain: { used: 4, hand: 4, him: 3, noise: 3 }, better: { used: 4, hand: 5, him: 3, noise: 3 } },
  { card: "quiet_set", from: { caged: [8] }, then: ["lights_out", "lights_out"], plain: { panic: 5, him: 5, hand: 1 }, better: { panic: 0, him: 0, hand: 1 } },
  { card: "knitted", plain: { him: 1, creep: 3, guest: 1 }, better: { him: 1, creep: 6, guest: 1 } },
];

/** Cards of the hand a give-away takes, beside the row's own. */
const SPARE = 4;
const GIVES: readonly KindKey[] = ["give_away", "bargain_bin", "clear_shelves", "jumble_sale"];

/** Answers every ask with the hand's last Duck, a spare card, and every page with the first card he can take from it. */
function answered(s: GameState): GameState {
  let st = s;
  while (st.screen.screen === "encounter" && st.screen.enc.pending !== null) st = act(st, `chooseCard:${listOpen(st.screen.enc) === null ? inHand(st, "duck").at(-1)! : listTakes(read(st))[0]!}`).state;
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
    // A card came before it this turn, so what a row reads is the card's own work and never Creeped Out landing.
    es.enc.turnState.played = 1;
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

  it("Look Behind You doubles the Creeped Out on every loose thing, at both faces", () => {
    const room = ([0, 1] as const).map((tier) => {
      const s = board({ card: "look_behind", from: { creep: 3, mothCreep: 2 }, plain: {}, better: {} }, tier);
      return [0, 1, 2].map((i) => creepOf(cageIn(s), thingAt(s, i)));
    });
    expect(room).toEqual([[6, 0, 4], [6, 0, 4]]);
  });
});
