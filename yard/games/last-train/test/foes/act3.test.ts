// The foes and fights of Act 3, Over the Moon: every foe's numbers written out for each difficulty (Regular's are 15% less
// health and 1 less on each hit), so a number that drifts in content/foes/act3.ts fails here by name; how the fights with
// several foes open; that what a foe shows, number and carriage, is what it then does, on a train that is whole, short,
// burning or not there; the Devil's two halves; and, for each fight, the question it asks: a line of play that answers it
// and one that does not, over the same shuffles.

import { describe, expect, it } from "vitest";
import type { Difficulty, GameState } from "../../../../packages/core/src/index.ts";
import { ACT3_FIGHTS } from "../../content/fights/act3.ts";
import { ACT3_FOES } from "../../content/foes/act3.ts";
import { game } from "../../content/index.ts";
import type { CardKey, FightKey } from "../../content/keys.ts";
import { card, fight } from "../../content/keys.ts";
import type { Lever } from "../../mechanics/types.ts";
import { fightStart } from "../../players/record.ts";
import { encOf } from "../helpers/ahead.ts";
import type { OnEach } from "../helpers/foe-work.ts";
import { braces, does, landsAsShown, same } from "../helpers/foe-work.ts";
import type { Line, Standing } from "../helpers/lines.ts";
import { plays } from "../helpers/lines.ts";
import { foeData, opened, opens, shown, theFoes, turnOn } from "../helpers/pack.ts";
import { act, edit } from "../helpers/train-fixture.ts";

const ACT3 = Object.keys(ACT3_FIGHTS) as FightKey[];

describe("Act 3's foes", () => {
  theFoes(ACT3_FOES, {
    outrider: { at: "alongside", hard: ["64", "hit 4, +1", "car:blue 9, +1"], regular: ["54", "hit 3, +1", "car:blue 8, +1"] },
    outrider_white: { at: "alongside", hard: ["64", "car:white 9, +1", "hit 4, +1"], regular: ["54", "car:white 8, +1", "hit 3, +1"] },
    outrider_yellow: { at: "alongside", hard: ["64", "hit 4, +1", "car:yellow 9, +1"], regular: ["54", "hit 3, +1", "car:yellow 8, +1"] },
    tie_burner: { at: "ahead", hard: ["235", "light:front, drag 1, hit 8, +1", "hit 14, +1", "light:front, hit 10, +1"], regular: ["200", "light:front, drag 1, hit 7, +1", "hit 13, +1", "light:front, hit 9, +1"] },
    coyote: { at: "aboard", hard: ["105", "board:rear, +1", "again", "car:mine 6, +1", "board:hardest, hit 6, +1"], regular: ["89", "board:rear, +1", "again", "car:mine 5, +1", "board:hardest, hit 5, +1"] },
    hound: { at: "alongside", hard: ["66", "pack 2, +1", "pack 1", "hit 4, +2"], regular: ["56", "pack 2, +1", "pack 1", "hit 3, +2"] },
    night_rider: { at: "ahead", hard: ["98", "hit 7, +1", "hit 9, +1"], regular: ["83", "hit 6, +1", "hit 8, +1"] },
    night_herd: { at: "ahead", hard: ["36", "drag 1", "block 6", "block 3"], regular: ["31", "drag 1", "block 6", "block 3"] },
    vulture: { at: "alongside", hard: ["70", "hit 3, +1", "hit 3x2", "hit 4, +2"], regular: ["60", "hit 2, +1", "hit 2x2", "hit 3, +2"] },
    mail_engine: { at: "alongside", hard: ["80", "hit 5, +1", "hit 5, +1"], regular: ["68", "hit 4, +1", "hit 4, +1"] },
    gun_car: { at: "alongside", hard: ["56", "hit 2x3", "hit 2x2, block 6"], regular: ["48", "hit 1x3", "hit 1x2, block 6"] },
    mail_van: { at: "alongside", hard: ["52", "every foe +1, with no press, block 6", "car:third 5"], regular: ["44", "every foe +1, with no press, block 6", "car:third 4"] },
    drover: { at: "alongside", hard: ["320", "hit 17, +1", "drag 1, hit 12, +1", "car:middle 21, +2"], regular: ["272", "hit 16, +1", "drag 1, hit 11, +1", "car:middle 20, +2"] },
    trestle_foreman: { at: "ahead", hard: ["170", "hit 11, +1", "drag 1, hit 8, +1", "hit 15, +1"], regular: ["145", "hit 10, +1", "drag 1, hit 7, +1", "hit 14, +1"] },
    sawyer: { at: "ahead", hard: ["74", "cut", "hit 5"], regular: ["63", "cut", "hit 4"] },
    hangmans_widow: { at: "alongside", hard: ["225", "hit 10, +1", "block 12, hit 8, +1", "hit 15"], regular: ["191", "hit 9, +1", "block 12, hit 7, +1", "hit 14"] },
    her_hook: { at: "alongside", hard: ["60", "hook", "hit 5"], regular: ["51", "hook", "hit 4"] },
    devil: { at: "alongside", hard: ["230", "hit 16, +1", "drag 1, hit 11, +2", "pull, hit 13, +2", "hit 9x2, +1"], regular: ["196", "hit 15, +1", "drag 1, hit 10, +2", "pull, hit 12, +2", "hit 8x2, +1"] },
    devil_aboard: { at: "aboard", hard: ["210", "kick 40, hit 12, +2", "kick 40, hit 7x2, +2"], regular: ["179", "kick 39, hit 11, +2", "kick 39, hit 6x2, +2"] },
  });

  it("starts foes of a kind a move apart, but the Coyotes and the Sawyers move together", () => {
    expect((["a3_outriders", "a3_coyotes", "a3_hounds", "a3_herd", "a3_birds", "a3_mail", "a3_saws", "a3_veil"] as const).map(opens)).toEqual([
      ["Ride Down", "Whitewash", "Ride Down"],
      ["Leap Aboard", "Leap Aboard"],
      ["Give Tongue", "Run with the Pack", "Go for the Hocks"],
      ["Warming Pan", "Lights Out", "Stand in the Road"],
      ["Starter", "Knife and Fork", "Main Course"],
      ["First Class", "Express Post", "Postage Paid"],
      ["Charge the Sawhorse", "Timber", "Timber"],
      ["In Full Mourning", "Chain One", "Slip Stitch"],
    ]);
  });

  it("hides the Drovers' move until something hits them that turn, and nobody else's", () => {
    expect(Object.keys(ACT3_FOES).filter((k) => foeData(k as keyof typeof ACT3_FOES).smoke === true)).toEqual(["drover"]);
  });

  it("puts nothing on top of a boss's own health on Hard", () => {
    expect([shown(opened("a3_devil", "hard")), shown(opened("a3_devil", "regular"))]).toEqual([[[230, "Ride"]], [[196, "Ride"]]]);
  });
});

/** Turn `turn` of a fight against one foe, hit by a Headbutt this turn, which leaves it `hp` health where that is given. */
function butted(k: FightKey, difficulty: Difficulty, turn: number, hp?: number): GameState {
  let s = fightStart(game, { caseId: fight(k), deck: Array.from({ length: 12 }, () => ({ card: card("headbutt"), tier: 0 })), hp: 900, maxHp: 900, flatcars: 5, seed: 1, difficulty });
  for (let t = 1; t < turn; t++) s = turnOn(s);
  if (hp !== undefined) s = edit(s, (es) => void (es.enc.enemies[0]!.hp = hp + 6), game);
  return act(s, `play:${encOf(s)!.piles.hand[0]!.uid}:e${encOf(s)!.enemies[0]!.uid}`, game).state;
}
/** The Devil just off his horse and onto the train. */
const aboard = (difficulty: Difficulty): GameState => butted("a3_devil", difficulty, 1, 0);

describe("what Act 3's foes say, they do", () => {
  it.each(ACT3)("%s: every number its foes show lands, on a train that is whole, short, burning or not there, on each difficulty", (k) => {
    for (const difficulty of ["hard", "regular"] as const) landsAsShown(braces(k, difficulty), 6);
  });

  it("the Devil's second half too, walking up the train", () => {
    for (const difficulty of ["hard", "regular"] as const) landsAsShown(aboard(difficulty), 4);
  });

  // By the foe's place on the board and the turn; every carriage of these trains is white.
  it("goes for the carriage a move names, the next one there when that has burned up, and Daisy when there is none", () => {
    const rows: readonly (readonly [FightKey, number, number, OnEach])[] = [
      ["a3_outriders", 0, 2, same("10")],
      ["a3_outriders", 1, 1, { whole: "9 on 1", short: "9 on 2", burning: "9 on 2", none: "9" }],
      ["a3_outriders", 2, 2, same("10")],
      ["a3_ties", 0, 1, { whole: "lights 1, 1 Drag, 8", short: "lights 2, 1 Drag, 8", burning: "lights 2, 1 Drag, 8", none: "1 Drag, 8" }],
      ["a3_ties", 0, 3, { whole: "lights 1, 12", short: "lights 2, 12", burning: "lights 2, 12", none: "12" }],
      ["a3_coyotes", 0, 1, { whole: "climbs onto 5", short: "climbs onto 2", burning: "climbs onto 4", none: "" }],
      ["a3_coyotes", 0, 2, { whole: "7 on 5", short: "7 on 2", burning: "7 on 4", none: "7" }],
      ["a3_coyotes", 0, 3, { whole: "climbs onto 1, 8", short: "climbs onto 2, 8", burning: "climbs onto 2, 8", none: "8" }],
      ["a3_hounds", 0, 1, same("6")],
      ["a3_herd", 2, 1, same("1 Drag")],
      ["a3_mail", 1, 3, same("3, 3, 3")],
      ["a3_mail", 2, 2, { whole: "6 on 3", short: "6 on 2", burning: "6 on 4", none: "6" }],
      ["a3_saws", 1, 1, { whole: "takes 5", short: "takes 2", burning: "takes 4", none: "" }],
      ["a3_veil", 1, 1, { whole: "takes 5", short: "takes 2", burning: "takes 4", none: "" }],
      ["a3_devil", 0, 2, same("1 Drag, 12")],
      ["a3_devil", 0, 3, { whole: "takes 1, 16", short: "takes 2, 16", burning: "takes 2, 16", none: "16" }],
    ];
    for (const [k, n, turn, want] of rows) expect([k, n, turn, does(braces(k, "hard"), n, turn)]).toEqual([k, n, turn, want]);
  });

  it("walks up the train from the back, a carriage a move, and has the brake for 40 more where there is none left", () => {
    expect([shown(aboard("hard")), shown(aboard("regular"))]).toEqual([[[210, "Mind the Step"]], [[179, "Mind the Step"]]]);
    // He is just in, and moves from the turn after.
    expect([1, 2, 3].map((turn) => does(aboard("hard"), 0, turn))).toEqual([
      same(""),
      { whole: "climbs onto 5, 18", short: "climbs onto 2, 18", burning: "climbs onto 4, 18", none: "46, 18" },
      { whole: "climbs onto 4, takes 5, 16, 16", short: "49, 16, 16", burning: "climbs onto 3, takes 4, 16, 16", none: "49, 16, 16" },
    ]);
  });

  it("the Drovers, once a hit has cleared the smoke: Drag every third turn, and then the carriage in the middle", () => {
    expect([2, 3].map((turn) => does(butted("a3_drovers", "hard", turn), 0, 1))).toEqual([same("1 Drag, 13"), { whole: "23 on 3", short: "23 on 2", burning: "23 on 3", none: "23" }]);
    for (const difficulty of ["hard", "regular"] as const) for (const turn of [1, 2, 3, 4]) landsAsShown(butted("a3_drovers", difficulty, turn), 1);
  });
});

// ---- what each fight asks ---------------------------------------------------------------------------------------------

const many = (n: number, k: CardKey): CardKey[] => Array.from({ length: n }, () => k);
const BUTTS: readonly CardKey[] = [...many(5, "headbutt"), ...many(4, "brace")];
/** Hammers to hit with, and Shovels to pay for them. */
const GUNS: readonly CardKey[] = [...BUTTS, ...many(4, "steam_hammer"), ...many(3, "coal_shovel")];
/** The Hammers' place taken by what hits every foe. */
const JETS: readonly CardKey[] = [...BUTTS, ...many(4, "scalding_jet"), ...many(3, "coal_shovel")];
const HITS = ["headbutt", "brace"] as const;
const least = (foes: readonly Standing[]): Standing => foes.reduce((a, b) => (b.hp < a.hp ? b : a));
const most = (foes: readonly Standing[]): Standing => foes.reduce((a, b) => (b.hp > a.hp ? b : a));
const first = (kind: string) => (foes: readonly Standing[]): Standing => foes.find((f) => f.kind === kind) ?? least(foes);
/** A Highball on the turns named, and the plain end on the rest. */
const pulls = (on: (turn: number) => boolean) => (turn: number): Lever => (on(turn) ? "highball" : "end");
/** The Hammers on 2 and 4 with a Shovel before each. */
const PAIRS: Line = { lays: ["coal_shovel@1", "steam_hammer@2", "coal_shovel@3", "steam_hammer@4"], plays: HITS };
/** The same with a Headbutt between the pairs' place and the caboose, and no more than two laid a turn. */
const SLOW: Line = { lays: ["coal_shovel@1", "steam_hammer@2", "headbutt@5", "coal_shovel@3", "steam_hammer@4"], aTurn: 2, plays: HITS };

/** A fight's question, a line that answers it and one that does not; the second's deck is the first's where none is given. */
type Asks = { readonly fight: FightKey; readonly asks: string; readonly deck: readonly CardKey[]; readonly answers: Line; readonly not: Line; readonly notDeck?: readonly CardKey[] };
/** Two cheap ones laid first, at the back, for whoever climbs on there. */
const SEATS: Line = { lays: ["headbutt@6", "brace@5", "steam_hammer@2", "coal_shovel@1", "steam_hammer@4", "coal_shovel@3"], aTurn: 2, plays: HITS };
/** Six carriages, the good ones in the middle. */
const WHOLE: Line = { ...PAIRS, lays: [...PAIRS.lays, "headbutt@6", "brace@5"] };
const ASKS: readonly Asks[] = [
  {
    fight: "a3_outriders", asks: "Each shoots the first carriage of its paint, or Daisy where there is none: which paint is your train short of?", deck: GUNS,
    answers: { ...SLOW, at: first("outrider_white") },
    not: { ...SLOW, at: first("outrider_yellow") },
  },
  {
    fight: "a3_ties", asks: "He sets the front carriage alight: what do you stand there to do its work twice?", deck: GUNS,
    answers: { lays: ["steam_hammer@1", "coal_shovel@2", "headbutt@3", "brace@3", "steam_hammer@5", "coal_shovel@4"], plays: HITS },
    not: { lays: ["steam_hammer@3", "coal_shovel@2", "headbutt@1", "brace@1", "steam_hammer@5", "coal_shovel@4"], plays: HITS },
  },
  {
    fight: "a3_coyotes", asks: "Fell one and the other goes mad: can you wear them both down, and drop them together?", deck: GUNS,
    answers: { ...SEATS, at: most, sight: most },
    not: { ...SEATS, at: least, sight: least },
  },
  {
    fight: "a3_hounds", asks: "Each bites once for every hound still standing: can you drop one now?", deck: GUNS,
    answers: { ...PAIRS, at: least },
    not: { ...PAIRS, at: most },
  },
  {
    fight: "a3_herd", asks: "Two riders behind cows nobody wants hurt: can you hit the two and leave the herd be?", deck: GUNS, notDeck: JETS,
    answers: { ...PAIRS, at: first("night_rider"), lever: pulls((t) => t % 3 === 0) },
    not: { ...PAIRS, lays: ["coal_shovel@1", "scalding_jet@2", "coal_shovel@3", "scalding_jet@4"], at: first("night_rider"), lever: pulls((t) => t % 3 === 0) },
  },
  {
    fight: "a3_birds", asks: "A card you play deals them half: do you lay your guns, and let the train shoot?", deck: GUNS,
    answers: { ...PAIRS, lays: [...PAIRS.lays, "headbutt@5"] },
    not: { lays: [], plays: ["steam_hammer", ...HITS] },
  },
  {
    fight: "a3_mail", asks: "The post makes all three stronger, and the one that hits three times the most of all: which goes first?", deck: GUNS,
    answers: { ...PAIRS, at: first("gun_car") },
    not: { ...PAIRS, at: first("mail_engine") },
  },
  {
    fight: "a3_drovers", asks: "Drag every third turn, and in the smoke you have to count to see it coming: when do you Highball?", deck: GUNS,
    answers: { ...PAIRS, lever: pulls((t) => t % 3 === 0) },
    not: { ...PAIRS, lever: pulls((t) => t % 3 === 1) },
  },
  {
    fight: "a3_saws", asks: "The saws have your back carriage every other turn, unless you Highball: have you kept one for it?", deck: GUNS,
    answers: { ...SLOW, lever: pulls((t) => t > 1 && t % 2 === 1) },
    not: { ...SLOW, lever: pulls((t) => t % 2 === 0) },
  },
  {
    fight: "a3_veil", asks: "Her hooks take the back carriage turn about, and she is stronger for each one held: what do you feed them?", deck: GUNS,
    answers: { ...PAIRS, lays: ["coal_shovel@1", "steam_hammer@2", "headbutt@6", "coal_shovel@3", "steam_hammer@4", "headbutt@5"], at: first("hangmans_widow") },
    not: { ...PAIRS, lays: ["coal_shovel@5", "steam_hammer@6", "headbutt@1", "coal_shovel@3", "steam_hammer@4", "headbutt@2"], at: first("hangmans_widow") },
  },
  {
    fight: "a3_devil", asks: "He takes your best carriage, then climbs on and kicks them off one by one: is there a train left for him to walk?", deck: GUNS,
    answers: WHOLE,
    not: { lays: ["coal_shovel@1", "steam_hammer@2"], plays: HITS },
  },
];

describe("what each fight of Act 3 asks", () => {
  it("asks something in every fight", () => expect(ASKS.map((a) => a.fight).sort()).toEqual([...ACT3].sort()));

  // On six flatcars and 300 health, so that a plain line of play sees the fight out.
  const costs = (key: FightKey, deck: readonly CardKey[], line: Line): number => Array.from({ length: 24 }, (_, i) => 300 - plays(key, deck, line, i + 1, 6, 300).left).reduce((a, b) => a + b, 0) / 24;

  it.each(ASKS)("$fight: $asks", ({ fight: key, deck, answers, not, notDeck }) => {
    const [is, other] = [costs(key, deck, answers), costs(key, notDeck ?? deck, not)];
    expect(is, `${is} health against ${other}`).toBeLessThan(other * 0.95);
  });

  // A train burnt early is missed later.
  it("the Devil is not beaten by burning the train at the start: Wide open on his first turns costs more than it brings", () => {
    const wide: Line = { ...WHOLE, lever: (t) => (t === 3 ? "wide" : "end") };
    expect(costs("a3_devil", GUNS, WHOLE)).toBeLessThan(costs("a3_devil", GUNS, wide));
  });
});
