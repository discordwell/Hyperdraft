// The foes and fights of Act 3, Over the Moon: every foe's numbers written out for each difficulty (Regular's are 15% less
// health and 15% less on each hit), so a number that drifts in content/foes/act3.ts fails here by name; how the fights with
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
    outrider: { at: "alongside", hard: ["80", "hit 6, +1", "car:blue 12, +1"], regular: ["68", "hit 5, +1", "car:blue 11, +1"] },
    outrider_white: { at: "alongside", hard: ["80", "car:white 12, +1", "hit 6, +1"], regular: ["68", "car:white 11, +1", "hit 5, +1"] },
    outrider_yellow: { at: "alongside", hard: ["80", "hit 6, +1", "car:yellow 12, +1"], regular: ["68", "hit 5, +1", "car:yellow 11, +1"] },
    tie_burner: { at: "ahead", hard: ["300", "light:front, drag 1, hit 13, +1", "hit 22, +1", "light:front, hit 16, +1"], regular: ["255", "light:front, drag 1, hit 12, +1", "hit 20, +1", "light:front, hit 14, +1"] },
    coyote: { at: "aboard", hard: ["145", "board:rear, +1", "again", "car:mine 10, +1", "board:hardest, hit 10, +1"], regular: ["123", "board:rear, +1", "again", "car:mine 9, +1", "board:hardest, hit 9, +1"] },
    hound: { at: "alongside", hard: ["90", "pack 3, +1", "pack 2", "hit 9, +2"], regular: ["77", "pack 3, +1", "pack 2", "hit 8, +2"] },
    night_rider: { at: "ahead", hard: ["125", "hit 12, +1", "hit 15, +1"], regular: ["106", "hit 11, +1", "hit 14, +1"] },
    night_herd: { at: "ahead", hard: ["46", "drag 1", "block 6", "block 3"], regular: ["39", "drag 1", "block 6", "block 3"] },
    vulture: { at: "alongside", hard: ["105", "hit 6, +1", "hit 5x2", "hit 8, +2"], regular: ["89", "hit 5, +1", "hit 4x2", "hit 7, +2"] },
    mail_engine: { at: "alongside", hard: ["140", "hit 11, +1", "hit 12, +1"], regular: ["119", "hit 10, +1", "hit 11, +1"] },
    gun_car: { at: "alongside", hard: ["90", "hit 4x3", "hit 5x2, block 6"], regular: ["77", "hit 3x3", "hit 4x2, block 6"] },
    mail_van: { at: "alongside", hard: ["82", "every foe +1, with no press, block 6", "car:third 10"], regular: ["70", "every foe +1, with no press, block 6", "car:third 9"] },
    drover: { at: "alongside", hard: ["540", "hit 28, +1", "drag 1, hit 20, +1", "car:middle 34, +2"], regular: ["459", "hit 25, +1", "drag 1, hit 18, +1", "car:middle 31, +2"] },
    trestle_foreman: { at: "ahead", hard: ["300", "hit 19, +1", "drag 1, hit 14, +1", "hit 25, +1"], regular: ["255", "hit 17, +1", "drag 1, hit 13, +1", "hit 23, +1"] },
    sawyer: { at: "ahead", hard: ["110", "cut", "hit 9"], regular: ["94", "cut", "hit 8"] },
    hangmans_widow: { at: "alongside", hard: ["350", "hit 17, +1", "block 12, hit 14, +1", "hit 24"], regular: ["298", "hit 15, +1", "block 12, hit 13, +1", "hit 22"] },
    her_hook: { at: "alongside", hard: ["80", "hook", "hit 8"], regular: ["68", "hook", "hit 7"] },
    devil: { at: "alongside", hard: ["390", "hit 30, +1", "drag 1, hit 22, +2", "pull, hit 25, +2", "hit 17x2, +1"], regular: ["332", "hit 27, +1", "drag 1, hit 20, +2", "pull, hit 23, +2", "hit 15x2, +1"] },
    devil_aboard: { at: "aboard", hard: ["370", "kick 40, hit 24, +2", "kick 40, hit 15x2, +2"], regular: ["315", "kick 36, hit 22, +2", "kick 36, hit 14x2, +2"] },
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
    expect([shown(opened("a3_devil", "hard")), shown(opened("a3_devil", "regular"))]).toEqual([[[390, "Ride"]], [[332, "Ride"]]]);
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
      ["a3_outriders", 0, 2, same("13")],
      ["a3_outriders", 1, 1, { whole: "12 on 1", short: "12 on 2", burning: "12 on 2", none: "12" }],
      ["a3_outriders", 2, 2, same("13")],
      ["a3_ties", 0, 1, { whole: "lights 1, 1 Drag, 13", short: "lights 2, 1 Drag, 13", burning: "lights 2, 1 Drag, 13", none: "1 Drag, 13" }],
      ["a3_ties", 0, 3, { whole: "lights 1, 18", short: "lights 2, 18", burning: "lights 2, 18", none: "18" }],
      ["a3_coyotes", 0, 1, { whole: "climbs onto 5", short: "climbs onto 2", burning: "climbs onto 4", none: "" }],
      ["a3_coyotes", 0, 2, { whole: "11 on 5", short: "11 on 2", burning: "11 on 4", none: "11" }],
      ["a3_coyotes", 0, 3, { whole: "climbs onto 1, 12", short: "climbs onto 2, 12", burning: "climbs onto 2, 12", none: "12" }],
      ["a3_hounds", 0, 1, same("9")],
      ["a3_herd", 2, 1, same("1 Drag")],
      ["a3_mail", 1, 3, same("5, 5, 5")],
      ["a3_mail", 2, 2, { whole: "11 on 3", short: "11 on 2", burning: "11 on 4", none: "11" }],
      ["a3_saws", 1, 1, { whole: "takes 5", short: "takes 2", burning: "takes 4", none: "" }],
      ["a3_veil", 1, 1, { whole: "takes 5", short: "takes 2", burning: "takes 4", none: "" }],
      ["a3_devil", 0, 2, same("1 Drag, 23")],
      ["a3_devil", 0, 3, { whole: "takes 1, 28", short: "takes 2, 28", burning: "takes 2, 28", none: "28" }],
    ];
    for (const [k, n, turn, want] of rows) expect([k, n, turn, does(braces(k, "hard"), n, turn)]).toEqual([k, n, turn, want]);
  });

  it("walks up the train from the back, a carriage a move, and has the brake for 40 more where there is none left", () => {
    expect([shown(aboard("hard")), shown(aboard("regular"))]).toEqual([[[370, "Mind the Step"]], [[315, "Mind the Step"]]]);
    // He is just in, and moves from the turn after.
    expect([1, 2, 3].map((turn) => does(aboard("hard"), 0, turn))).toEqual([
      same(""),
      { whole: "climbs onto 5, 30", short: "climbs onto 2, 30", burning: "climbs onto 4, 30", none: "46, 30" },
      { whole: "climbs onto 4, takes 5, 24, 24", short: "49, 24, 24", burning: "climbs onto 3, takes 4, 24, 24", none: "49, 24, 24" },
    ]);
  });

  it("the Drovers, once a hit has cleared the smoke: Drag every third turn, and then the carriage in the middle", () => {
    expect([2, 3].map((turn) => does(butted("a3_drovers", "hard", turn), 0, 1))).toEqual([same("1 Drag, 21"), { whole: "36 on 3", short: "36 on 2", burning: "36 on 3", none: "36" }]);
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
type Asks = { readonly fight: FightKey; readonly asks: string; readonly deck: readonly CardKey[]; readonly answers: Line; readonly not: Line; readonly notDeck?: readonly CardKey[]; /** 1: with every card upgraded, where the plain ones would not see the fight out. */ readonly tier?: 0 | 1 };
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
    fight: "a3_devil", asks: "He takes your best carriage, then climbs on and kicks them off one by one: is there a train left for him to walk?", deck: GUNS, tier: 1,
    answers: WHOLE,
    not: { lays: ["coal_shovel@1", "steam_hammer@2"], plays: HITS },
  },
];

describe("what each fight of Act 3 asks", () => {
  it("asks something in every fight", () => expect(ASKS.map((a) => a.fight).sort()).toEqual([...ACT3].sort()));

  // On six flatcars and 900 health, so that a plain line of play sees the fight out.
  const costs = (key: FightKey, deck: readonly CardKey[], line: Line, tier: 0 | 1 = 0): number => Array.from({ length: 24 }, (_, i) => 900 - plays(key, deck, line, i + 1, 6, 900, tier).left).reduce((a, b) => a + b, 0) / 24;

  it.each(ASKS)("$fight: $asks", ({ fight: key, deck, answers, not, notDeck, tier }) => {
    const [is, other] = [costs(key, deck, answers, tier), costs(key, notDeck ?? deck, not, tier)];
    expect(is, `${is} health against ${other}`).toBeLessThan(other * 0.95);
  });

  // A train burnt early is missed later.
  it("the Devil is not beaten by burning the train at the start: Wide open on each of turns 3 to 5 costs more than it brings", () => {
    const wide: Line = { ...WHOLE, lever: (t) => (t >= 3 && t <= 5 ? "wide" : "end") };
    expect(costs("a3_devil", GUNS, WHOLE, 1)).toBeLessThan(costs("a3_devil", GUNS, wide, 1));
  });
});
