// The foes and fights of Act 3, Over the Moon: every foe's numbers written out for each difficulty (Regular's are 15% less
// health and 15% less on each hit, the boss has a share of its own), so a number that drifts in content/foes/act3.ts fails here by name; how the fights with
// several foes open; that what a foe shows, number and carriage, is what it then does, on a train that is whole, short,
// burning or not there; the Devil's two halves, and his three ways to fight; and, for each fight, the question it asks: a line of play that answers it
// and one that does not, over the same shuffles.

import { describe, expect, it } from "vitest";
import type { Difficulty, GameState } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, bossCase, newRun, profileAfterRun, seed } from "../../../../packages/core/src/index.ts";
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
    outrider: { at: "alongside", hard: ["94", "hit 6, +2", "car:blue 12, +2"], regular: ["80", "hit 5, +2", "car:blue 10, +2"] },
    outrider_white: { at: "alongside", hard: ["94", "car:white 12, +2", "hit 6, +2"], regular: ["80", "car:white 10, +2", "hit 5, +2"] },
    outrider_yellow: { at: "alongside", hard: ["94", "hit 6, +2", "car:yellow 12, +2"], regular: ["80", "hit 5, +2", "car:yellow 10, +2"] },
    tie_burner: { at: "ahead", hard: ["300", "light:front, drag 1, hit 12, +2", "hit 38, +2", "hit 16, +2"], regular: ["255", "light:front, drag 1, hit 10, +2", "hit 32, +2", "hit 14, +2"] },
    coyote: { at: "aboard", hard: ["140", "board:rear, hit 7, +1", "again", "board:hardest, hit 12, +2", "car:mine 9, +1"], regular: ["119", "board:rear, hit 6, +1", "again", "board:hardest, hit 10, +2", "car:mine 8, +1"] },
    hound: { at: "alongside", hard: ["108", "pack 2", "pack 6, +2", "pack 2, +3"], regular: ["99", "pack 2", "pack 6, +2", "pack 2, +3"] },
    night_rider: { at: "ahead", hard: ["142", "hit 10, +2", "block 8, +1", "hit 25, +3"], regular: ["121", "hit 9, +2", "block 8, +1", "hit 21, +3"] },
    night_herd: { at: "ahead", hard: ["50", "drag 1", "block 6", "block 3"], regular: ["43", "drag 1", "block 6", "block 3"] },
    vulture: { at: "alongside", hard: ["106", "block 6", "again", "hit 8x2", "hit 9, +1", "hook:blocker", "hit 28, +2"], regular: ["100", "block 6", "again", "hit 7x2", "hit 8, +1", "hook:blocker", "hit 24, +2"] },
    mail_engine: { at: "alongside", hard: ["168", "hit 10, +1", "hit 30, +1"], regular: ["143", "hit 9, +1", "hit 26, +1"] },
    gun_car: { at: "alongside", hard: ["108", "hit 4x3", "hit 6x2, block 6"], regular: ["92", "hit 3x3", "hit 5x2, block 6"] },
    mail_van: { at: "alongside", hard: ["100", "freeze:third", "every foe +2, with no press, block 6"], regular: ["85", "freeze:third", "every foe +2, with no press, block 6"] },
    drover: { at: "alongside", hard: ["620", "hit 28, +3", "drag 1, hit 21, +3", "car:middle 34, +3"], regular: ["527", "hit 24, +3", "drag 1, hit 18, +3", "car:middle 29, +3"] },
    trestle_foreman: { at: "ahead", hard: ["260", "hit 19, +3", "drag 1, hit 14, +3", "hit 25, +3"], regular: ["221", "hit 16, +3", "drag 1, hit 12, +3", "hit 21, +3"] },
    sawyer: { at: "ahead", hard: ["102", "cut", "hit 10, +1"], regular: ["87", "cut", "hit 9, +1"] },
    hangmans_widow: { at: "alongside", hard: ["330", "hit 19, +3", "block 12, hit 16, +3", "hit 27, +3"], regular: ["281", "hit 16, +3", "block 12, hit 14, +3", "hit 23, +3"] },
    her_hook: { at: "alongside", hard: ["70", "hook:rear", "hit 8, +1"], regular: ["60", "hook:rear", "hit 7, +1"] },
    devil: { at: "alongside", hard: ["440", "hit 42, +3", "drag 1", "pull, hit 44, +3", "block 20"], regular: ["330", "hit 29, +3", "drag 1", "pull, hit 31, +3", "block 20"] },
    devil_aboard: { at: "aboard", hard: ["670", "hit 34, +4", "again", "block 20", "kick 32, hit 19x2, +4", "drag 1", "kick 32, hit 33, +4"], regular: ["503", "hit 24, +4", "again", "block 20", "kick 22, hit 13x2, +4", "drag 1", "kick 22, hit 23, +4"] },
    devil_table: { at: "alongside", hard: ["1100", "serve 20, +3", "car:beside 50, +3", "hit 40, +3"], regular: ["825", "serve 14, +3", "car:beside 35, +3", "hit 28, +3"] },
    devil_moon: { at: "alongside", hard: ["1600", "car:rear 14, +3", "hit 24, +3", "hit 36, +3"], regular: ["1200", "car:rear 10, +3", "hit 17, +3", "hit 25, +3"] },
  });

  it("starts foes of a kind a move apart, but the Coyotes, the Hounds and the Night Riders move together", () => {
    expect((["a3_outriders", "a3_coyotes", "a3_hounds", "a3_herd", "a3_birds", "a3_mail", "a3_saws", "a3_veil"] as const).map(opens)).toEqual([
      ["Ride Down", "Whitewash", "Ride Down"],
      ["Leap Aboard", "Leap Aboard"],
      ["Give Tongue", "Give Tongue", "Give Tongue"],
      ["Warming Pan", "Warming Pan", "Stand in the Road"],
      ["Circle", "Knife and Fork", "Starter"],
      ["First Class", "Express Post", "Dead Letter"],
      ["Rough Cut", "Timber", "Tail Slap"],
      ["In Full Mourning", "Chain One", "Slip Stitch"],
    ]);
  });

  it("hides the Drovers' move until something hits them that turn, and nobody else's", () => {
    expect(Object.keys(ACT3_FOES).filter((k) => foeData(k as keyof typeof ACT3_FOES).smoke === true)).toEqual(["drover"]);
  });

  // Two great blows in one turn, or two carriages gone in one, would be no question but a wall.
  it("the Vultures take turn about: one great blow a turn at most and one bag, and each bird's blow the turn after its bag", () => {
    let s = braces("a3_birds", "hard");
    const moves = Array.from({ length: 10 }, () => {
      const now = shown(s).map(([, name]) => name);
      s = turnOn(edit(s, (es) => void (es.run.hp = 900), game));
      return now;
    });
    for (const now of moves) for (const one of ["Doggy Bag", "Main Course"]) expect(now.filter((m) => m === one).length).toBeLessThan(2);
    const [bags, blows] = ["Doggy Bag", "Main Course"].map((one) => moves.flatMap((now, t) => now.flatMap((m, bird) => (m === one ? [[bird, t]] : [])))) as [number[][], number[][]];
    expect(bags.length).toBeGreaterThan(5);
    expect(blows).toEqual(bags.map(([bird, t]) => [bird, t! + 1]).filter(([, t]) => t! < moves.length));
  });

  it("puts nothing on top of a boss's own health on Hard", () => {
    expect([shown(opened("a3_devil", "hard")), shown(opened("a3_devil", "regular"))]).toEqual([[[440, "Ride"]], [[330, "Ride"]]]);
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
      ["a3_outriders", 0, 2, same("14")],
      ["a3_outriders", 1, 1, { whole: "12 on 1", short: "12 on 2", burning: "12 on 2", none: "12" }],
      ["a3_outriders", 2, 2, same("14")],
      ["a3_ties", 0, 1, { whole: "lights 1, 1 Drag, 12", short: "lights 2, 1 Drag, 12", burning: "lights 2, 1 Drag, 12", none: "1 Drag, 12" }],
      ["a3_ties", 0, 2, same("40")],
      ["a3_coyotes", 0, 1, { whole: "climbs onto 5, 7", short: "climbs onto 2, 7", burning: "climbs onto 4, 7", none: "7" }],
      ["a3_coyotes", 0, 2, { whole: "climbs onto 1, 13", short: "climbs onto 2, 13", burning: "climbs onto 2, 13", none: "13" }],
      ["a3_coyotes", 0, 3, { whole: "12 on 1", short: "12 on 2", burning: "12 on 2", none: "12" }],
      ["a3_hounds", 0, 1, same("6")],
      ["a3_hounds", 0, 2, same("18")],
      ["a3_herd", 0, 2, same("")],
      ["a3_herd", 0, 3, same("28")],
      ["a3_herd", 2, 1, same("1 Drag")],
      ["a3_birds", 2, 2, { whole: "takes 5", short: "takes 2", burning: "takes 4", none: "" }],
      ["a3_mail", 0, 2, same("31")],
      ["a3_mail", 1, 3, same("6, 6, 6")],
      ["a3_mail", 2, 1, { whole: "freezes 3", short: "freezes 2", burning: "freezes 4", none: "" }],
      ["a3_veil", 1, 1, { whole: "takes 5", short: "takes 2", burning: "takes 4", none: "" }],
      ["a3_devil", 0, 1, same("42; 1 Drag")],
      ["a3_devil", 0, 2, { whole: "takes 1, 47", short: "takes 2, 47", burning: "takes 2, 47", none: "47" }],
      // One place is beside him by then.
      ["a3_devil_table", 0, 1, same("20")],
      ["a3_devil_table", 0, 2, { whole: "53 on 1", short: "53", burning: "53", none: "53" }],
      ["a3_devil_moon", 0, 1, { whole: "14 on 5", short: "14 on 2", burning: "14 on 4", none: "14" }],
      ["a3_devil_moon", 0, 2, same("27")],
    ];
    for (const [k, n, turn, want] of rows) expect([k, n, turn, does(braces(k, "hard"), n, turn)]).toEqual([k, n, turn, want]);
  });

  it("the Sawyers take turns at the trestle, and a train that Highballs over it loses its back carriage; one that doesn't loses none", () => {
    const back = { whole: "takes 5", short: "takes 2", burning: "takes 4", none: "" };
    // By the Sawyer and the turn; on the turns between, each hits.
    const saws = (lever: string) => [[1, 1], [2, 2], [1, 3], [2, 4]].map(([n, turn]) => does(braces("a3_saws", "hard"), n!, turn!, lever));
    expect([saws(":hb"), saws("")]).toEqual([[back, back, back, back], [same(""), same(""), same(""), same("")]]);
    expect([does(braces("a3_saws", "hard"), 2, 1, ":hb"), does(braces("a3_saws", "hard"), 1, 2, ":hb")]).toEqual([same("10"), same("10")]);
  });

  // Regression (a look at him on Hard, 2026-12-23): his first move aboard took a carriage too, and a train of one was
  // dead the turn after his horse fell, of the brake and a hit together.
  it("climbs aboard with one hit, then walks up the train from the back, a carriage a move, and has the brake for 32 more where there is none left", () => {
    expect([shown(aboard("hard")), shown(aboard("regular"))]).toEqual([[[670, "Foot in the Door"]], [[503, "Foot in the Door"]]]);
    // He climbs onto the back one as he comes; he is just in, and moves from the turn after.
    expect([1, 2, 3, 4].map((turn) => does(aboard("hard"), 0, turn))).toEqual([
      same(""),
      same("40"),
      { whole: "climbs onto 5, 30, 30; 1 Drag", short: "climbs onto 2, 30, 30; 1 Drag", burning: "climbs onto 4, 30, 30; 1 Drag", none: "43, 30, 30; 1 Drag" },
      { whole: "climbs onto 4, takes 5, 49", short: "48, 49", burning: "climbs onto 3, takes 4, 49", none: "48, 49" },
    ]);
  });

  it("the Drovers, once a hit has cleared the smoke: Drag every third turn, and then the carriage in the middle", () => {
    expect([2, 3].map((turn) => does(butted("a3_drovers", "hard", turn), 0, 1))).toEqual([same("1 Drag, 24"), { whole: "40 on 3", short: "40 on 2", burning: "40 on 3", none: "40" }]);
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
/** The good ones, and small ones behind them for whoever takes the back carriage. */
const TAIL = ["headbutt@6", "brace@5"] as const;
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
/** The Hammers at the back, behind one small carriage and what stands with it. */
const BEHIND = ["headbutt@2", "coal_shovel@3", "steam_hammer@4", "coal_shovel@5", "steam_hammer@6"] as const;
/** Six carriages, the good ones in the middle. */
const WHOLE: Line = { ...PAIRS, lays: [...PAIRS.lays, ...TAIL] };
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
    fight: "a3_ties", asks: "What he lit is gone and Drag has the back when he throws the brand: have you kept a Highball for it?", deck: GUNS,
    answers: { ...PAIRS, lever: pulls((t) => t % 3 === 2) },
    not: { ...PAIRS, lever: pulls((t) => t % 3 === 0) },
  },
  {
    fight: "a3_coyotes", asks: "Fell one and the other goes mad: can you wear them both down, and drop them together?", deck: GUNS,
    answers: { ...SEATS, at: most, sight: most },
    not: { ...SEATS, at: least, sight: least },
  },
  {
    fight: "a3_hounds", asks: "Each bites harder for every hound still standing: can you drop one now?", deck: GUNS,
    answers: { ...PAIRS, at: least },
    not: { ...PAIRS, at: most },
  },
  {
    fight: "a3_herd", asks: "Two riders behind cows nobody wants hurt: can you hit the two and leave the herd be?", deck: GUNS, notDeck: JETS,
    answers: { ...PAIRS, at: first("night_rider"), lever: pulls((t) => t % 3 === 0) },
    not: { ...PAIRS, lays: ["coal_shovel@1", "scalding_jet@2", "coal_shovel@3", "scalding_jet@4"], at: first("night_rider"), lever: pulls((t) => t % 3 === 0) },
  },
  {
    fight: "a3_herd", asks: "They sing, and then they hit together: is the Highball kept for that turn?", deck: GUNS,
    answers: { ...PAIRS, at: first("night_rider"), lever: pulls((t) => t % 3 === 0) },
    not: { ...PAIRS, at: first("night_rider"), lever: pulls((t) => t % 3 === 1) },
  },
  {
    fight: "a3_birds", asks: "A card you play deals them half: do you lay your guns, and let the train shoot?", deck: GUNS,
    answers: { ...PAIRS, lays: [...PAIRS.lays, "headbutt@5"] },
    not: { lays: [], plays: ["steam_hammer", ...HITS] },
  },
  {
    fight: "a3_birds", asks: "Each in turn carries off the carriage that gained you the most Block, or the back one if none did: what do you let it take?", deck: GUNS,
    answers: { ...PAIRS, lays: ["brace@1", ...BEHIND], lever: pulls(() => true) },
    not: { ...PAIRS, lays: ["headbutt@1", ...BEHIND], lever: pulls(() => true) },
  },
  {
    fight: "a3_mail", asks: "The post makes all three stronger, and the one that hits three times the most of all: which goes first?", deck: GUNS,
    answers: { ...PAIRS, at: first("gun_car") },
    not: { ...PAIRS, at: first("mail_engine") },
  },
  {
    fight: "a3_mail", asks: "The van holds your third carriage, and the next turn the engine delivers: what stands third?", deck: GUNS,
    answers: { lays: ["coal_shovel@1", "steam_hammer@2", "brace@3", "coal_shovel@4", "steam_hammer@5"], plays: HITS },
    not: { lays: ["coal_shovel@1", "brace@2", "steam_hammer@3", "coal_shovel@4", "steam_hammer@5"], plays: HITS },
  },
  {
    fight: "a3_drovers", asks: "Drag every third turn, and in the smoke you have to count to see it coming: when do you Highball?", deck: GUNS,
    answers: { ...PAIRS, lever: pulls((t) => t % 3 === 0) },
    not: { ...PAIRS, lever: pulls((t) => t % 3 === 1) },
  },
  {
    fight: "a3_saws", asks: "While both saws stand, a Highball costs your back carriage: what stands there?", deck: GUNS,
    answers: { ...SLOW, at: first("trestle_foreman"), sight: first("trestle_foreman"), lever: pulls(() => true) },
    not: { ...SLOW, lays: ["coal_shovel@4", "steam_hammer@5", "headbutt@1", "coal_shovel@2", "steam_hammer@3"], at: first("trestle_foreman"), sight: first("trestle_foreman"), lever: pulls(() => true) },
  },
  {
    fight: "a3_veil", asks: "Her hooks take the back carriage turn about, and she is stronger for each one held: what do you feed them?", deck: GUNS,
    answers: { ...PAIRS, lays: ["coal_shovel@1", "steam_hammer@2", "headbutt@6", "coal_shovel@3", "steam_hammer@4", "headbutt@5"], at: first("hangmans_widow") },
    not: { ...PAIRS, lays: ["coal_shovel@5", "steam_hammer@6", "headbutt@1", "coal_shovel@3", "steam_hammer@4", "headbutt@2"], at: first("hangmans_widow") },
  },
  {
    fight: "a3_devil", asks: "He takes your best carriage, then climbs on and kicks them off one by one: is there a train left for him to walk?", deck: GUNS, tier: 1,
    answers: { ...WHOLE, lever: pulls((t) => t % 2 === 0) },
    not: { lays: ["coal_shovel@1", "steam_hammer@2"], plays: HITS, lever: pulls((t) => t % 2 === 0) },
  },
  {
    fight: "a3_devil_table", asks: "Only the carriages beside his table hit him, and his dinner hits for each: how near do you want to be this turn?", deck: GUNS, tier: 1,
    answers: { ...WHOLE, lever: pulls((t) => t % 3 !== 1) },
    not: { ...WHOLE, lever: pulls((t) => t % 3 === 1) },
  },
  {
    fight: "a3_devil_moon", asks: "Hits count twice at full moon and nothing in the dark, and what you keep is yours next turn: have you a Highball for the full moon?", deck: GUNS, tier: 1,
    answers: { ...WHOLE, lever: pulls((t) => t % 3 === 0) },
    not: { ...WHOLE, lever: pulls((t) => t % 3 === 1) },
  },
];

describe("the Devil's three ways to fight", () => {
  it("wait at the end of Act 3 each for some, and never the same twice running", () => {
    const waited: string[] = [];
    let profile = NEW_PROFILE;
    for (let i = 0; i < 24; i++) {
      const s = newRun(game, { seed: seed(i), difficulty: "regular", profile });
      const run = { ...s.run, act: 3 as const };
      waited.push(bossCase(game, run));
      profile = profileAfterRun(profile, { ...s, run });
    }
    expect([...new Set(waited)].sort()).toEqual(["a3_devil", "a3_devil_moon", "a3_devil_table"]);
    expect(waited.filter((k, i) => k === waited[i - 1])).toEqual([]);
  });

  it("are told on the map each by its own name", () => {
    expect((["a3_devil", "a3_devil_table", "a3_devil_moon"] as const).map((k) => game.content.cases[fight(k)]!.name)).toEqual(["The Devil Himself", "The Devil on the Midnight Special", "The Devil in the Moon"]);
  });
});

describe("what each fight of Act 3 asks", () => {
  it("asks something in every fight", () => expect([...new Set(ASKS.map((a) => a.fight))].sort()).toEqual([...ACT3].sort()));

  // On six flatcars and 3000 health, so that a plain line of play sees the fight out.
  const costs = (key: FightKey, deck: readonly CardKey[], line: Line, tier: 0 | 1 = 0): number => Array.from({ length: 24 }, (_, i) => 3000 - plays(key, deck, line, i + 1, 6, 3000, tier).left).reduce((a, b) => a + b, 0) / 24;

  it.each(ASKS)("$fight: $asks", ({ fight: key, deck, answers, not, notDeck, tier }) => {
    const [is, other] = [costs(key, deck, answers, tier), costs(key, notDeck ?? deck, not, tier)];
    expect(is, `${is} health against ${other}`).toBeLessThan(other * 0.95);
  });

  // A train burnt early is missed later.
  it("the Devil is not beaten by burning the train at the start: Wide open on each of turns 3 to 5 costs more than it brings", () => {
    const even = pulls((t) => t % 2 === 0);
    const wide: Line = { ...WHOLE, lever: (t) => (t >= 3 && t <= 5 ? "wide" : even(t)) };
    expect(costs("a3_devil", GUNS, { ...WHOLE, lever: even }, 1)).toBeLessThan(costs("a3_devil", GUNS, wide, 1));
  });
});
