// What the cards' own words do in a fight: who is about to swing, and what each job built on it pays.

import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "@yard/core";
import { cardUid, observe, spendAction } from "@yard/core";
import { noir as shipped } from "../src/index.ts";
import { act, edit, enc, end, flatEvents, noir, play, setHand, start } from "./verify/helpers.ts";

/** Two men at a bar who both swing this turn: the Bouncer for 12 (enemy 1) and a squad dick (enemy 2). */
const bar = (...deck: string[]): GameState =>
  edit(start(noir, { case: "last_call_at_the_gilded_bell", deck: [...deck, ...Array<string>(12 - deck.length).fill("jab")] }), (x) => void (enc(x).enemies.length = 2));
const energy = (s: GameState, n: number): GameState => edit(s, (x) => void (enc(x).player.energy = n));
const hp = (s: GameState, uid: number): number => enc(s).enemies.find((e) => e.uid === uid)?.hp ?? 0;
const hand = (s: GameState): number => enc(s).piles.hand.length;

describe("about to attack", () => {
  it("counts who swings this turn, and not a man made to Hesitate or one just in", () => {
    const s = bar("bluff", "sleeve_card");
    expect(enc(play(noir, s, 2)).player.block).toBe(10);
    expect(enc(play(noir, play(noir, s, 1, 1), 2)).player.block).toBe(5);
    const justIn = edit(s, (x) => { for (const e of enc(x).enemies) e.justIn = true; });
    expect(enc(play(noir, justIn, 2)).player.block).toBe(0);
  });

  it("splits a card on whether its own target swings: Tail Him draws from a quiet man only", () => {
    const s = bar("bluff", "tail_him");
    expect(hand(play(noir, s, 2, 1))).toBe(4);
    const quiet = play(noir, s, 1, 1);
    expect(hand(play(noir, quiet, 2, 1))).toBe(4);
    expect(hand(play(noir, quiet, 2, 2))).toBe(3);
  });

  it("Caught Red-Handed stops the blow and doubles; on a man who does nothing it is a plain hit", () => {
    const s = energy(edit(bar("caught_red_handed", "bluff"), (x) => void (enc(x).enemies[0]!.hp = 60)), 9);
    const caught = play(noir, s, 1, 1);
    expect([hp(caught, 1), enc(caught).enemies[0]!.intent?.hesitate]).toEqual([36, true]);
    expect(hp(play(noir, play(noir, s, 2, 1), 1, 1), 1)).toBe(48);
  });

  it("pays a pitch before the blows land: Peephole's 3 Block for each of the two", () => {
    const s = setHand(bar("peephole", "jab"), [1, 2]);
    expect(end(noir, s, [1]).run.hp - end(noir, s, []).run.hp).toBe(6);
  });
});

describe("a habit in play that counts what your next turn brings", () => {
  // Reported by a player, 2026-12-22: "it fills in the Paired cards of the hand you hold NOW, though it counts the hand you are about to draw".
  it("says its rule, and no number of this turn's: On the Payroll and Keep an Eye Out", () => {
    const s = play(noir, play(noir, energy(bar("on_the_payroll", "keep_an_eye_out"), 9), 1), 2);
    const o = observe(noir, s).screen;
    expect(o.view === "encounter" ? o.habits.map((h) => h.text) : []).toEqual([
      "Each turn, after you draw your hand, draw 1 card for each Paired card in it.",
      "At the start of your turn, gain 3 Block for each enemy about to attack.",
    ]);
  });
});

describe("whenever you spend 2 or more cards and none fits", () => {
  // Regression: a Fill the same turn stopped it, and nothing on the card or the relic says so.
  it.each([
    ["with no Fill", "duck", false, true], ["with a Hunch from Deduce before it", "deduce", true, true], ["with Old Partner's Fill as the turn ends", "old_partner", true, true], ["with one card that fits", "duck", false, false],
  ] as const)("%s", (_, first, plays, fires) => {
    const s = start(noir, { case: "ninth_street_shakedown", deck: [first, "duck", fires ? "duck" : "jab", ...Array<string>(12).fill("duck")], relics: ["fountain_pen", "gossip_column"] });
    const { events, state } = act(noir, plays ? play(noir, s, 1) : s, spendAction([2, 3].map(cardUid)));
    const shaken = flatEvents(events).filter((e) => e.e === "status" && e["status"] === "shaken" && (e["delta"] as number) > 0).length;
    expect([enc(state).piles.hand.length, shaken]).toEqual(fires ? [6, 2] : [5, 0]);
  });

  // Desk Job leaves a spend limit of 1, so one card in which nothing fits is enough.
  it("pays what an upgraded Working Stiff and a Desk Job say, a Fill the same turn or not, and nothing when the card fits", () => {
    const pays = (spent: string, fills: boolean) => {
      const deck = [{ card: "working_stiff", upgraded: true }, { card: "desk_job", upgraded: false }, "deduce", spent, ...Array<string>(11).fill("duck")];
      const set = play(noir, play(noir, energy(start(noir, { case: "ninth_street_shakedown", deck }), 9), 1), 2);
      const s = fills ? play(noir, set, 3) : set, next = act(noir, s, spendAction([cardUid(4)])).state;
      return [enc(next).player.statuses.grit - enc(s).player.statuses.grit, enc(next).piles.hand.length];
    };
    expect([pays("duck", false), pays("duck", true), pays("case_file", false)]).toEqual([[2, 8], [2, 8], [0, 5]]);
  });
});

describe("what a relic gives for the start of a case", () => {
  // Regression: nobody swings on turn 1, and Block or a Shaken given as you walk in was gone before anybody did.
  it("is there when they first swing: Block, Shaken and Hesitate", () => {
    const spared = (relics: string[], ends = 4): number => {
      let s = start(shipped, { case: "ninth_street_shakedown", deck: Array<string>(15).fill("snoop"), relics });
      for (let i = 0; i < ends; i++) s = end(shipped, s);
      return s.run.hp;
    };
    const less = (relic: string, ends?: number) => spared([relic], ends) - spared([], ends);
    expect([spared([], 1), less("umbrella", 2)]).toEqual([70, 8]);
    for (const id of ["ward_bosss_card", "dossier", "forged_warrant"]) expect([id, less(id) > 0]).toEqual([id, true]);
  });
});

describe("whenever a card in your hand becomes Paired", () => {
  // Regression: the three said "a card you draw", and paid as well for cards made Paired in the hand and for cards taken back.
  type Pays = { readonly relics: string[]; readonly habit?: string; readonly paid: (before: GameState, after: GameState) => number };
  const THREE: readonly (readonly [string, Pays])[] = [
    ["Matchbook", { relics: ["matchbook"], paid: (a, b) => (enc(b).player.block - enc(a).player.block) / 2 }],
    ["Two-Headed Coin", { relics: ["two_headed_coin"], paid: (a, b) => enc(b).enemies[0]!.statuses.bleeding - enc(a).enemies[0]!.statuses.bleeding }],
    ["Connections", { relics: [], habit: "connections", paid: (a, b) => (hp(a, 1) - hp(b, 1)) / 3 }],
  ];
  it.each(THREE)("%s pays once for a pair drawn, once for each card made Paired, and once for each that comes back Paired", (_, { relics, habit, paid }) => {
    const deck = [habit ?? "jab", "three_card_monte", "jimmy", "jab", "jab", "case_file", "duck", "sweet_talk", "snoop", "duck", "sweet_talk", "snoop"];
    const s = energy(start(noir, { case: "ninth_street_shakedown", deck, relics }), 9);
    const set = habit === undefined ? s : play(noir, s, 1);
    const holds = (uids: number[], x = set) => setHand(x, uids);
    // Case File draws two jabs, a pair.
    const asks = edit(holds([6]), (x) => { const p = enc(x).piles; p.unseen = [4, 5, ...p.unseen.filter((u) => u !== 4 && u !== 5)] as CardUid[]; });
    const drawn = play(noir, asks, 6);
    expect([enc(drawn).piles.hand, paid(asks, drawn)]).toMatchObject([[{ uid: 4, paired: true }, { uid: 5, paired: true }], 1]);
    // Three-Card Monte draws one card and makes the whole hand Paired: the four left in it and the one drawn.
    const monte = holds([2, 6, 7, 8, 9]);
    const made = play(noir, monte, 2);
    expect(paid(monte, made)).toBe(enc(made).piles.hand.length);
    expect(enc(made).piles.hand.every((h) => h.paired)).toBe(true);
    // Jimmy brings back the two spent last turn, Paired, and draws nothing.
    const jimmy = holds([3], end(noir, holds([4, 6]), [4, 6])), back = play(noir, jimmy, 3);
    expect([enc(back).piles.hand.map((h) => h.paired), paid(jimmy, back)]).toEqual([[true, true], 2]);
  });
});

describe("one card played twice with Both", () => {
  // Regression: one Paired mark stood for both plays, so what a Paired spend pays came twice.
  it("is spent once Paired and once not, as it was played", () => {
    const deck = [{ card: "cut_me_in", upgraded: false }, { card: "inside_job", upgraded: true }, { card: "jab", upgraded: true }, "jab", "duck", "duck", ...Array<string>(8).fill("duck")];
    const s = energy(start(noir, { case: "ninth_street_shakedown", deck }), 9);
    const once = play(noir, play(noir, play(noir, setHand(s, [1, 2, 3, 4], [3, 4]), 1), 2), 3, 1);
    // It came back beside the other jab; with that one gone it is Paired with nothing.
    const back = setHand(once, [3]);
    expect(enc(back).piles.hand).toMatchObject([{ uid: 3, paired: false }]);
    const lost = (x: GameState): number => hp(x, 2) - hp(end(noir, x), 2);
    expect([lost(once), lost(play(noir, back, 3, 1))]).toEqual([6, 6]);
  });
});

describe("whenever a step fills", () => {
  /** The water tower, whose optional step one symbol fills; the last card fills it. */
  const tower = (cards: string[], relics: string[] = []): GameState =>
    energy(start(noir, { case: "chalk_on_the_water_tower", deck: [...cards, ...Array<string>(16 - cards.length).fill("duck")], relics }), 9);
  const books = (s: GameState, uid: number): GameState => play(noir, s, uid);

  // Regression: only the case's own steps set these off, though their words say a step.
  it("the optional step sets it off too: Closing Argument, Case Board, the Telephone Slug and the Getaway Car, once each", () => {
    const s = play(noir, play(noir, tower(["closing_argument", "case_board", "off_the_books"], ["telephone_slug", "getaway_car"]), 1), 2);
    const done = books(s, 3), next = end(noir, done);
    expect(enc(done).enemies.map((e, i) => enc(s).enemies[i]!.hp - e.hp)).toEqual(enc(s).enemies.map(() => 14));
    expect(enc(done).enemies.map((e) => e.statuses.shaken)).toEqual(enc(s).enemies.map(() => 1));
    expect([enc(next).player.energy, enc(next).piles.hand.length]).toEqual([5, 6]);
    const quiet = end(noir, s);
    expect([enc(quiet).player.energy, enc(quiet).piles.hand.length]).toEqual([3, 5]);
  });

  it("the optional step brings Closing In back for nothing, and only that step pays the Dime Novel", () => {
    const begun = (relics: string[]) => edit(play(noir, tower(["closing_in", "off_the_books", "snap_judgment"], relics), 1, 1), (x) => void (x.run.hp = 40));
    const s = begun(["dime_novel"]), done = books(s, 2);
    // The step itself heals too, so the relic's 6 are read against a case without it.
    expect([enc(done).piles.hand.find((h) => h.uid === 1)?.free, done.run.hp - books(begun([]), 2).run.hp]).toEqual([true, 6]);
    // Snap Judgment fills one for each card played this turn, and the tower's first step asks for five.
    const step = play(noir, edit(s, (x) => void (enc(x).turnState.played = 5)), 3);
    expect([enc(step).piles.hand.find((h) => h.uid === 1)?.free, step.run.hp]).toEqual([true, 40]);
  });
});

describe("what a card's words and its pitch do for each other", () => {
  const steps = (s: GameState): number[] => { const o = observe(noir, s).screen; return o.view === "encounter" ? o.beats.flatMap((b) => b.steps).map((x) => x.placed) : []; };
  const placed = (s: GameState): number => steps(s).reduce((a, b) => a + b, 0);

  it("Stool Pigeon moves the case by 2 and every man in the room hits 2 harder", () => {
    const s = bar("stool_pigeon");
    const t = play(noir, s, 1);
    expect(placed(t) - placed(s)).toBe(2);
    expect(enc(t).enemies.every((e) => e.statuses.grit === 2)).toBe(true);
  });

  it("Snap Judgment fills 1 for each card played before it", () => {
    const s = energy(bar("snap_judgment", "duck", "duck"), 9);
    expect(placed(play(noir, play(noir, play(noir, s, 2), 3), 1)) - placed(s)).toBe(2);
  });

  it("Stack the Deck puts 2 cards and 2 energy into next turn", () => {
    let s = play(noir, bar("stack_the_deck", "duck", "duck"), 1);
    for (const card of [2, 3]) s = act(noir, s, { t: "chooseCard", card: card as CardUid }).state;
    const next = end(noir, s);
    expect(enc(next).player.energy).toBe(5);
    expect(enc(next).piles.hand.map((h) => h.uid)).toEqual(expect.arrayContaining([2, 3]));
  });

  it("Throw Out the Duds burns 3 cards, and pitched later hits everyone 3 for each", () => {
    const s = energy(setHand(bar("throw_out_the_duds", "throw_out_the_duds", "duck", "duck", "duck"), [1, 2, 3, 4, 5]), 9);
    let t = play(noir, s, 1);
    for (const card of [3, 4, 5]) t = act(noir, t, { t: "chooseCard", card: card as CardUid }).state;
    const after = end(noir, t, [2]);
    expect([hp(t, 1) - hp(after, 1), hp(t, 2) - hp(after, 2)]).toEqual([9, 9]);
  });

  it("Grease Palm pitched gives next turn a third pitch", () => {
    const limit = (x: GameState): number => { const o = observe(noir, x).screen; return o.view === "encounter" ? o.spendLimit : -1; };
    expect(limit(end(noir, bar("grease_palm"), [1])) - limit(end(noir, bar("grease_palm"), []))).toBe(1);
  });
});

describe("rules bent", () => {
  const steps = (s: GameState): number => { const o = observe(noir, s).screen; return o.view === "encounter" ? o.beats.flatMap((b) => b.steps).reduce((n, x) => n + x.placed, 0) : 0; };
  const habit = (id: string): GameState => play(noir, bar(id), 1);

  it("Back Alley Rules hits back once for each man who attacked, and not a man who Hesitated", () => {
    const t = end(noir, habit("back_alley_rules"));
    const s = habit("back_alley_rules");
    expect([hp(s, 1) - hp(t, 1), hp(s, 2) - hp(t, 2)]).toEqual([8, 8]);
    const calmed = end(noir, play(noir, energy(play(noir, bar("back_alley_rules", "bluff"), 1), 3), 2, 1));
    expect([hp(s, 1) - hp(calmed, 1), hp(s, 2) - hp(calmed, 2)]).toEqual([0, 8]);
  });

  it("Back Alley Rules can win the fight in their turn", () => {
    const s = edit(habit("back_alley_rules"), (x) => { for (const e of enc(x).enemies) e.hp = 8; });
    const over = end(noir, s);
    expect(over.screen.screen === "encounter" ? enc(over).enemies.filter((e) => e.uid <= 2) : []).toEqual([]);
  });

  it("Every Move He Makes leaves whoever swung open to you next turn", () => {
    expect(enc(end(noir, habit("every_move_he_makes"))).enemies.slice(0, 2).map((e) => e.statuses.exposed)).toEqual([2, 2]);
  });

  it("Night Shift keeps what Block is left, for one pitch less a turn", () => {
    const s = edit(habit("night_shift"), (x) => void (enc(x).player.block = 60));
    expect(enc(end(noir, s)).player.block).toBe(60 - (s.run.hp - end(noir, habit("night_shift")).run.hp));
    const o = observe(noir, s).screen;
    expect(o.view === "encounter" && o.spendLimit).toBe(1);
  });

  it("Double Shift does the next card twice for one price, and only that one", () => {
    const s = energy(bar("double_shift", "duck", "duck"), 5);
    const once = play(noir, play(noir, s, 1), 2);
    expect([enc(once).player.block, enc(once).player.energy]).toEqual([10, 3]);
    expect(enc(play(noir, once, 3)).player.block).toBe(15);
  });

  it("Rumor Mill puts on the other man what the first one has, and leaves his Grit to him", () => {
    const s = edit(bar("rumor_mill"), (x) => { enc(x).enemies[0]!.statuses.bleeding = 5; enc(x).enemies[0]!.statuses.grit = 3; });
    const t = play(noir, s, 1, 1);
    expect(enc(t).enemies.map((e) => [e.statuses.exposed, e.statuses.shaken, e.statuses.bleeding, e.statuses.grit])).toEqual([[1, 1, 5, 3], ...enc(s).enemies.slice(1).map(() => [1, 1, 5, 0])]);
  });

  it("Deduce is a Hunch: a wild on the case, and what waits on a Hunch happens", () => {
    const s = edit(play(noir, energy(bar("the_big_picture", "deduce"), 5), 1), (x) => void (enc(x).enemies[0]!.hp = 60));
    const t = play(noir, s, 2);
    expect(steps(t) - steps(s)).toBe(1);
    expect(hp(t, 1)).toBe(50);
  });

  it("Settle the Score counts every card pitched so far", () => {
    const s = setHand(bar("settle_the_score", "duck", "duck"), [2, 3]);
    const next = setHand(end(noir, s, [2, 3]), [1]);
    expect(enc(play(noir, next, 1, 1)).enemies[0]!.statuses.bleeding).toBe(2);
  });

  it("Three-Card Monte makes the whole hand Paired", () => {
    expect(enc(play(noir, bar("three_card_monte"), 1)).piles.hand.every((h) => h.paired)).toBe(true);
  });

  it("Mutual Friend turns a man's blow on the others, with his Grit and their Exposed, and you take none of it", () => {
    const s = edit(bar("mutual_friend"), (x) => { const [a, b] = enc(x).enemies; a!.statuses.grit = 3; b!.statuses.exposed = 1; b!.hp = 60; });
    const t = play(noir, s, 1, 1);
    const alone = edit(s, (x) => { enc(x).enemies[1]!.intent!.hesitate = true; enc(x).player.statuses.exposed = 3; });
    expect(60 - hp(t, 2)).toBe(alone.run.hp - end(noir, alone).run.hp);
    expect([hp(t, 1), enc(t).enemies[0]!.intent?.hesitate]).toEqual([hp(s, 1), true]);
    const jab = play(noir, bar("bluff", "mutual_friend"), 1, 1);
    expect(hp(play(noir, jab, 2, 1), 2)).toBe(hp(jab, 2));
  });

  it("Double Cross hits hardest a man who has been talked out of it", () => {
    const s = edit(bar("double_cross", "bluff"), (x) => void (enc(x).enemies[0]!.hp = 60));
    expect([hp(play(noir, s, 1, 1), 1), hp(play(noir, play(noir, s, 2, 1), 1, 1), 1)]).toEqual([53, 44]);
  });

  it("Kidney Punch lands twice as the first card of a turn", () => {
    const s = edit(bar("kidney_punch", "duck"), (x) => void (enc(x).enemies[0]!.hp = 60));
    expect([hp(play(noir, s, 1, 1), 1), hp(play(noir, play(noir, s, 2), 1, 1), 1)]).toEqual([48, 54]);
  });

  it("Kickback pays next turn for each Paired card played", () => {
    const s = edit(habit("kickback"), (x) => { for (const h of enc(x).piles.hand) h.paired = true; });
    const [a, b] = enc(s).piles.hand.map((h) => h.uid as number);
    expect(enc(end(noir, play(noir, play(noir, energy(s, 5), a!, 1), b!, 1))).player.energy).toBe(5);
  });

  it("Knock Down, Drag Out hits once for each turn gone by", () => {
    const s = edit(bar("knock_down_drag_out"), (x) => { enc(x).enemies[0]!.hp = 90; enc(x).turn = 6; });
    expect(hp(play(noir, s, 1, 1), 1)).toBe(60);
  });

  it("Cross-Reference draws until the hand shows 4 symbols, and not at all when it does", () => {
    const deck = ["cross_reference", "duck", "duck", "duck", "duck", "snoop", "duck", "sweet_talk", "jab", "jab", "jab", "jab"];
    const s = setHand(start(noir, { case: "last_call_at_the_gilded_bell", deck }), [1, 2]);
    const o = observe(noir, play(noir, s, 1)).screen;
    const shown = o.view === "encounter" ? new Set(o.hand.flatMap((c) => c.symbols)) : new Set();
    expect([...shown].sort()).toEqual(["boot", "key", "lens", "lips"]);
    const full = setHand(start(noir, { case: "last_call_at_the_gilded_bell", deck }), [1, 2, 6, 8, 9]);
    expect(hand(play(noir, full, 1))).toBe(4);
  });

  it("Morning Edition draws one more for each man coming in next turn", () => {
    const s = setHand(bar("morning_edition"), [1]);
    const none = edit(s, (x) => { for (const w of enc(x).waves) w.due = enc(x).turn + 3; });
    const due = edit(none, (x) => { const w = enc(x).waves.find((y) => y.came === 0)!; w.due = enc(x).turn + 1; w.brings = [0, 1]; });
    expect([hand(play(noir, none, 1)), hand(play(noir, due, 1))]).toEqual([1, 3]);
  });
});

describe("cards that ask for a different turn", () => {
  const shaken = (s: GameState, uid: number): number => enc(s).enemies.find((e) => e.uid === uid)?.statuses.shaken ?? 0;
  const steps = (s: GameState): number => { const o = observe(noir, s).screen; return o.view === "encounter" ? o.beats.flatMap((b) => b.steps).reduce((n, x) => n + x.placed, 0) : 0; };
  const uids = (s: GameState): number[] => enc(s).piles.hand.map((h) => h.uid as number);

  it("Talk Him Down shakes a man by 2, and one with 10 health or less for each Shaken on him walks out", () => {
    const at = (health: number, before: number) => edit(bar("talk_him_down"), (x) => { enc(x).enemies[0]!.hp = health; enc(x).enemies[0]!.statuses.shaken = before; });
    expect([shaken(play(noir, at(21, 0), 1, 1), 1), hp(play(noir, at(21, 0), 1, 1), 1)]).toEqual([2, 21]);
    expect(enc(play(noir, at(20, 0), 1, 1)).enemies.some((e) => e.uid === 1)).toBe(false);
    expect(enc(play(noir, at(50, 3), 1, 1)).enemies.some((e) => e.uid === 1)).toBe(false);
  });

  it("A Little Pressure goes back to the hand, for as long as there is energy", () => {
    const s = play(noir, play(noir, bar("a_little_pressure"), 1, 1), 1, 1);
    expect([enc(s).enemies[0]!.statuses.bleeding, enc(s).player.energy, uids(s).includes(1)]).toEqual([6, 1, true]);
  });

  it("Dig In is worth 8 more for each one played this case, whichever copy", () => {
    const one = play(noir, energy(bar("dig_in", "dig_in"), 5), 1);
    expect(enc(one).player.block).toBe(4);
    expect(enc(play(noir, one, 2)).player.block).toBe(4 + 12);
  });

  it("Closing In comes back from the discard for nothing when a step fills, played or pitched", () => {
    const s = energy(bar("closing_in", "snap_judgment", "duck", "duck", "duck"), 9);
    const played = play(noir, play(noir, play(noir, play(noir, play(noir, s, 1, 1), 3), 4), 5), 2);
    expect(steps(played)).toBeGreaterThan(steps(s));
    expect(enc(played).piles.hand.find((h) => h.uid === 1)).toMatchObject({ free: true });
    const left = enc(played).player.energy;
    expect(enc(play(noir, played, 1, 1)).player.energy).toBe(left);
  });

  it("Closing In comes back for nothing when its own hit fills the step, and goes to the discard pile when it fills none (regression: it stayed in the discard pile)", () => {
    const at = (hpLeft: number) => edit(start(noir, { case: "closing_time_at_the_anchor", deck: ["closing_in", ...Array<string>(11).fill("duck")] }), (x) => void (enc(x).enemies[0]!.hp = hpLeft));
    const filled = play(noir, at(6), 1, 1);
    expect(enc(filled).piles.hand.find((h) => h.uid === 1)).toMatchObject({ free: true });
    const again = play(noir, filled, 1, enc(filled).enemies[0]!.uid);
    expect([enc(again).player.energy, enc(again).piles.discard]).toEqual([enc(filled).player.energy, [1]]);
    expect(enc(play(noir, at(7), 1, 1)).piles.discard).toEqual([1]);
  });

  it("Method fills 1 for each symbol the first time it is pitched, and never again", () => {
    const by = (method: boolean): number[] => {
      const s = setHand(bar("method", "duck", "duck", "snoop"), [1, 2, 3, 4]);
      const once = end(noir, method ? play(noir, s, 1) : s, [2]);
      const twice = end(noir, setHand(once, [3]), [3]);
      return [steps(once) - steps(s), steps(twice) - steps(once)];
    };
    expect(by(true)[0]! - by(false)[0]!).toBe(1);
    expect(by(true)[1]).toBe(by(false)[1]);
  });

  it("Anything Goes makes every symbol in the hand wild for the turn, and no longer", () => {
    const s = play(noir, bar("see_through_him", "duck", "snoop"), 1);
    const feet = (x: GameState) => { const o = observe(noir, x).screen; return o.view === "encounter" ? o.hand.flatMap((c) => c.symbols) : []; };
    expect(new Set(feet(s))).toEqual(new Set(["wild"]));
    expect(feet(end(noir, s)).some((x) => x !== "wild")).toBe(true);
  });

  it("Jimmy takes back what was spent last turn, Paired, with the room to pitch one more; upgraded, free", () => {
    const spent = end(noir, setHand(bar("duck", "snoop", "jimmy"), [1, 2, 3]), [1, 2]);
    const held = setHand(spent, [3]);
    const hand = enc(play(noir, held, 3)).piles.hand;
    expect(hand.map((h) => [h.uid, h.paired]).sort()).toEqual([[1, true], [2, true]]);
    expect([held, play(noir, held, 3), end(noir, play(noir, held, 3))].map((x) => enc(x).turnState.spendDelta)).toEqual([0, 1, 0]);
    const upgraded = edit(held, (x) => { x.run.deck[3 as CardUid] = { ...x.run.deck[3 as CardUid]!, tier: 1 }; });
    expect(enc(play(noir, upgraded, 3)).piles.hand.every((h) => h.free === true)).toBe(true);
  });

  it("Called Shot does nothing now and lands 18 next turn, on whoever has the most health if its man is gone", () => {
    const s = edit(bar("called_shot"), (x) => { enc(x).enemies[0]!.hp = 50; enc(x).enemies[1]!.hp = 45; });
    const called = play(noir, s, 1, 1);
    expect([hp(called, 1), hp(end(noir, called), 1)]).toEqual([50, 32]);
    const gone = edit(called, (x) => void enc(x).enemies.shift());
    expect(hp(end(noir, gone), 2)).toBe(45 - 18);
  });
});
