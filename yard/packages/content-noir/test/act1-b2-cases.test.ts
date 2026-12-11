// Encounter v2's batch B2 (2026-12-04): ten Act 1 cases staged by hand, each
// on what a player sees: the line said over the first picture, who is in the
// picture and where, where Augie works each step, which steps are open, who
// comes in and why, and what each case's own mechanism does. The owner,
// 2026-12-04 (BRIEF 5.4): "it might make sense to simply start the
// confrontation afterwards", "the characters will need to change their
// positions relative to what they're doing", "Maybe around turn 5, more or
// harder enemies show up", and "it should still make sense".

import { describe, expect, it } from "vitest";
import type { CaseDef, EncounterView, GameState } from "@yard/core";
import { observe, spendAction } from "@yard/core";
import { noir } from "../src/index.ts";
import { act, edit, enc, end, flatEvents, gameWith, play, start } from "./verify/helpers.ts";

const screen = (s: GameState, game = noir): EncounterView => {
  const o = observe(game, s);
  if (o.screen.view !== "encounter") throw new Error(`not in an encounter: ${o.screen.view}`);
  return o.screen;
};
const people = (s: GameState) => screen(s).stage.people.map((p) => [p.name, p.at]);
const augie = (s: GameState) => screen(s).stage.augie;
const open = (s: GameState) => screen(s).beats.flatMap((b) => (b.state === "open" ? b.steps.filter((x) => !x.filled).map((x) => x.name) : []));
const beats = (s: GameState) => screen(s).beats.map((b) => [b.state, b.steps.map((x) => `${x.name}: ${x.text}`)]);
const onBoard = (s: GameState) => enc(s).enemies.map((e) => e.cast ?? (e.enemy as string));
/** Every legal target, as enemy uids: never a person or a waiting figure (rule 184). */
const targets = (s: GameState) => [...new Set(observe(noir, s).legal.flatMap((l) => (l.action.t === "play" && l.action.target !== null ? [l.action.target as number] : [])))].sort();
const uids = (s: GameState) => enc(s).enemies.map((e) => e.uid as number).sort();
const ducks = (n: number) => Array<string>(n).fill("duck");
const jabs = (n: number) => Array<string>(n).fill("jab");
/** Every enemy on the board brought to 1 HP with no Block, so the next hit puts it down. */
const lowered = (s: GameState): GameState => edit(s, (c) => { for (const e of enc(c).enemies) { e.hp = 1; e.block = 0; } });
/** Puts the first enemy standing down with the first Jab in hand. */
function fell(s: GameState): GameState {
  const low = lowered(s);
  const jab = enc(low).piles.hand.find((h) => low.run.deck[h.uid]!.card === "jab");
  if (jab === undefined) throw new Error("no Jab in hand");
  return play(noir, low, jab.uid, enc(low).enemies[0]!.uid);
}

describe("Night Court (encounter v2 6.6)", () => {
  const court = (deck: string[], coin = false) => start(noir, { case: "night_court", deck, coins: [{ wave: 0, later: coin }] });

  it("the desk sergeant's line is said before turn 1, June sits behind the rail out of the fight, and the Nightbird and a Pickpocket are on the floor", () => {
    const s = court(["jab", ...ducks(9)]);
    const v = screen(s);
    expect(v.turn).toBe(1);
    expect(v.stage.line).toMatchObject({ name: "The desk sergeant", says: "Better be quick, Sloane. This girl says she saw Dot Pruitt run, and the Ragman's lawyer is on his way." });
    // The desk sergeant at the left, the one who says it (the words build's screen look, 2026-12-09).
    expect(people(s)).toEqual([["The desk sergeant", 0.05], ["June Lacey", 0.34]]);
    expect(onBoard(s)).toEqual(["nightbird", "pickpocket"]);
    expect(targets(s)).toEqual(uids(s));
    expect(augie(s)).toMatchObject({ at: 0.26, pose: "lips" });
  });

  it("in order: June's story, then out before the lawyer; June slips out as the second opens, and Augie goes for the side door", () => {
    // Snoop [lens], Sweet Talk [lips], Case File [lens, book], Snoop [lens]: four of lens or lips in one spend (tune-attrition,
    // 2026-12-05: June's story asks 4).
    let s = court(["snoop", "sweet_talk", "case_file", "snoop", ...ducks(12)]);
    expect(beats(s)).toEqual([["open", ["June's story: 4 of lens or lips"]], ["locked", ["Out before the lawyer: 3 of boot or book"]]]);
    s = end(noir, edit(s, (c) => { enc(c).turnState.spendDelta = 2; }), [1, 2, 3, 4]);
    expect(open(s)).toEqual(["Out before the lawyer"]);
    expect(people(s)).toEqual([]);
    expect(augie(s)).toMatchObject({ at: 0.24, pose: "boot" });
  });

  it("the lawyer's men, the last wave, are told the turn before they come in on their coin's turn", () => {
    let s = court(ducks(20));
    for (let t = 1; t < 3; t++) s = end(noir, s, []);
    expect(screen(s).scene.tell).toMatchObject({ text: "1 Mugger and 1 Pickpocket come in" });
    s = end(noir, s, []);
    expect(onBoard(s)).toEqual(expect.arrayContaining(["the lawyer's man", "pickpocket"]));
  });
});

describe("Fulton Street at Dawn (encounter v2 6.6)", () => {
  // The words build (BUILD-WORDS W2, 2026-12-09): Dot's old crew says the line from the stoop, never Augie.
  it("the crew's line says Dot isn't there, no one is drawn but the fight, and three steps go in order", () => {
    const s = start(noir, { case: "fulton_street_at_dawn", deck: ducks(10) });
    expect(screen(s).stage.line).toMatchObject({ who: { by: "enemy", enemy: "pickpocket" }, says: "Dot ain't here, mister, and we don't know nothing." });
    expect(people(s)).toEqual([]);
    expect(beats(s)).toEqual([
      ["open", ["Which one has her scarf: 2 of lens or lips"]],
      ["locked", ["Corner him: 2 of boot or key"]],
      ["locked", ["What Dot took: 2 of lips or book"]],
    ]);
    // Standing and watching the two of them (screen A4, 2026-12-05: `look`).
    expect(augie(s)).toMatchObject({ at: 0.22, pose: "look" });
  });

  // tune-attrition (2026-12-05): the Mugger comes back down the street on turn 2; the rest of the crew are a Mugger and a Pickpocket.
  it("cornering him is a step on a person (the jab); the Mugger is back on turn 2, and the rest of the crew come on their coin's turn", () => {
    let s = start(noir, { case: "fulton_street_at_dawn", deck: ["snoop", "sweet_talk", ...ducks(20)], coins: [{ wave: 1, later: true }] });
    s = end(noir, s, [1, 2]);
    expect(augie(s)).toMatchObject({ at: 0.36, pose: "boot" });
    expect(onBoard(s)).toEqual(["pickpocket", "mugger"]);
    for (let t = 2; t < 4; t++) s = end(noir, s, []);
    expect(screen(s).scene.tell).toMatchObject({ text: "1 Mugger and 1 Pickpocket come in" });
    s = end(noir, s, []);
    expect(onBoard(s)).toEqual(["pickpocket", "mugger", "mugger", "pickpocket"]);
  });
});

describe("The Jungle Under the Viaduct (encounter v2 6.6, the midpoint's set piece)", () => {
  const jungle = (deck: string[], flags: string[] = []) => start(noir, { case: "the_jungle_under_the_viaduct", deck, flags, coins: [{ wave: 3, later: false }] });

  it("Old Tuesday's line opens it from his fire, out of the fight; a Buzzard and the road kid square up", () => {
    const s = jungle(["jab", ...ducks(9)]);
    expect(screen(s).stage.line).toMatchObject({ name: "Old Tuesday", says: "They can tell a cop by his shoes, Sloane." });
    expect(people(s)).toEqual([["Old Tuesday", 0.06]]);
    expect(onBoard(s)).toEqual(["jungle_buzzard", "the road kid"]);
    expect(targets(s)).toEqual(uids(s));
    // The kid jostles on enemy turn 1 (lint 16); the Buzzard swigs and passes you the bottle.
    expect(screen(s).enemies.map((e) => e.intent?.text)).toEqual(["Swig: gains 2 Grit and adds a temporary Sneaky Pete to your hand", "Jostle 5"]);
  });

  it("talking in sends both off, which clears the room: the first yard bull comes through the arch at once, and the bedroll and the way out open together", () => {
    const r = act(noir, jungle(["sweet_talk", "shot_of_rye", ...ducks(13)]), spendAction([1 as never, 2 as never]));
    const ev = flatEvents(r.events);
    // Wave 0 is the razor man the calendar brings from day 9 (rule 185): before it, it brings no one and the next comes.
    expect(ev.filter((e) => e.e === "waveIn").map((e) => [e["wave"], e["why"]])).toEqual([[0, "cleared"], [1, "cleared"]]);
    expect(ev.find((e) => e.e === "waveIn" && e["wave"] === 1)).toMatchObject({ from: { x: 0.8, lift: 0.35 } });
    const s = r.state;
    expect(onBoard(s)).toEqual(["yard_bull"]);
    expect(open(s)).toEqual(["Dot's bedroll", "Out past the bulls"]);
    expect(augie(s)).toMatchObject({ at: 0.18, pose: "lens" });
    expect(screen(s).stage.line).toMatchObject({ name: "Old Tuesday", says: "Hers is the third bedroll from the fire." });
  });

  it("every line meets the bulls: putting the two down instead brings the first bull just the same", () => {
    let s = jungle([...jabs(5), ...ducks(10)]);
    s = fell(s);
    expect(onBoard(s)).toEqual(["the road kid"]);
    s = fell(s);
    expect(onBoard(s)).toEqual(["yard_bull"]);
  });

  // tune-attrition (2026-12-05): the last wave is a bull and his stoolie (the second bull comes with them from day 5).
  it("the last wave is a bull and his stoolie: once it is in, the fist shows the three to beat; with fire_unanswered the Goon still to come keeps it dark", () => {
    const run = (flags: string[]) => {
      let s = end(noir, jungle(["sweet_talk", "shot_of_rye", ...ducks(23)], flags), [1, 2]);
      expect(screen(s).fightThrough).toBeNull();
      s = end(noir, s, []);
      expect(screen(s).scene.tell).toMatchObject({ text: "1 Yard Bull and 1 Pickpocket come in", at: { x: 0.8, lift: 0.35 } });
      return end(noir, s, []);
    };
    expect(onBoard(run([]))).toEqual(["yard_bull", "yard_bull", "pickpocket"]);
    expect(screen(run([])).fightThrough).toEqual({ standing: 3 });
    expect(screen(run(["fire_unanswered"])).fightThrough).toBeNull();
    expect(screen(run(["fire_unanswered"])).ifCleared).toMatchObject({ then: "next", text: "1 Goon comes in" });
  });
});

describe("Closing Time at the Anchor (encounter v2 6.6)", () => {
  const bar = (deck: string[]) => start(noir, { case: "closing_time_at_the_anchor", deck, picks: [1, 2, 3, 4, 5].map((turn) => ({ actor: 1, turn, action: "punch" })) });

  // tune-attrition (2026-12-05): Haller is a Mugger and one of his two friends sits with him (the lead: "with two friends").
  it("Haller says the opening line, named as the screen names him, drinking at the end of the bar with a friend", () => {
    const s = bar(ducks(10));
    expect(screen(s).stage.line).toMatchObject({ who: { by: "enemy", enemy: "mugger", cast: "Fritz Haller" }, name: "Fritz Haller", says: "Bridget sent you? Then tell her we're square." });
    expect(onBoard(s)).toEqual(["Fritz Haller", "pickpocket"]);
    expect(beats(s)).toEqual([["open", ["Corner Haller: Defeat Fritz Haller, or 3 of boot or lips"]], ["locked", ["Get the letter: 5 of boot or lips"]]]);
    expect(augie(s)).toMatchObject({ at: 0.34, pose: "boot" });
  });

  it("put Haller down and the corner is done: his friend still stands, and is who is asked who wants the letter", () => {
    const r = act(noir, lowered(bar([...jabs(2), ...ducks(10)])), { t: "play", card: 1 as never, target: 1 as never });
    const ev = flatEvents(r.events);
    expect(ev.filter((e) => e.e === "stepFilled").map((e) => e["step"])).toEqual(["corner_haller"]);
    expect(ev.find((e) => e.e === "waveIn")).toBeUndefined();
    expect(onBoard(r.state)).toEqual(["pickpocket"]);
    expect(open(r.state)).toEqual(["Get the letter"]);
    expect(augie(r.state)).toMatchObject({ at: 0.32, pose: "lips" });
  });

  it("beating Haller, his friend and the dockers passes the case, and letter_found is set as cracking sets it (the owner: \"beat it out of him\")", () => {
    let s = bar([...jabs(20)]);
    // Four to put down, three Jabs a turn: the fourth on turn 2.
    for (let i = 0; i < 3 && s.screen.screen === "encounter"; i++) s = fell(s);
    if (s.screen.screen === "encounter") s = fell(end(noir, s, []));
    expect(s.screen.screen).not.toBe("encounter");
    expect(s.run.lastEncounter).toMatchObject({ result: "victory", way: "passed" });
    expect(s.run.flags).toContain("letter_found");
  });

  it("a beat's line by a speaker under a cast name is not said once that one is down (rule 175)", () => {
    const base = noir.content.cases["closing_time_at_the_anchor" as never] as CaseDef;
    const withLine: CaseDef = { ...base, id: "t_anchor_line" as never, beats: [base.beats[0]!, { ...base.beats[1]!, line: { who: { by: "enemy", enemy: "mugger" as never, cast: "Fritz Haller" }, says: "Ask the man who's paying." } }] };
    const g = gameWith({ cases: [withLine] });
    const down = start(g, { case: "t_anchor_line", deck: [...jabs(2), ...ducks(10)] });
    const r = act(g, lowered(down), { t: "play", card: 1 as never, target: 1 as never });
    expect(flatEvents(r.events).find((e) => e.e === "beatOpened")).toMatchObject({ beat: 1, line: null });
    // Cornered by talk, he is still there to say it.
    const talk = start(g, { case: "t_anchor_line", deck: ["sweet_talk", "shot_of_rye", "jab", ...ducks(10)] });
    const t = act(g, edit(talk, (c) => { enc(c).turnState.spendDelta = 1; }), spendAction([1 as never, 2 as never, 3 as never]));
    expect(flatEvents(t.events).find((e) => e.e === "beatOpened")).toMatchObject({ beat: 1, line: { says: "Ask the man who's paying." } });
    expect(screen(t.state, g).stage.line).toMatchObject({ name: "Fritz Haller" });
  });
});

describe("The Ashworth Study (encounter v2 6.6)", () => {
  const studyOf = (deck: string[]) => start(noir, { case: "ashworth_study", deck, picks: [1, 2, 3, 4].map((turn) => ({ actor: 2, turn, action: "punch" })) });

  // The words table cuts the housekeeper's warning (2026-12-09): Bridget holds the kitchen door in the picture.
  it("opens with no line; the Butler and the footman are in the study", () => {
    const s = studyOf(ducks(10));
    expect(screen(s).stage.line).toBeNull();
    expect(people(s)).toEqual([]);
    expect(onBoard(s)).toEqual(["butler", "the footman"]);
    expect(beats(s)).toEqual([["open", ["Search the study: 4 of lens or key"]], ["locked", ["The locked cabinet: 2 of key"]]]);
  });

  it("the Butler turns the lamps down on his second action, shown a turn ahead, and the search asks for lens alone, keeping what was found", () => {
    let s = studyOf(["snoop", ...ducks(14)]);
    s = end(noir, s, [1]);
    expect(screen(s).enemies[0]!.intent?.text).toBe('Turn Down the Lamps: Advance 1 and "Search the study" now asks 4 of lens');
    s = end(noir, s, []);
    expect(beats(s)[0]).toEqual(["open", ["Search the study: 4 of lens"]]);
    expect(screen(s).beats[0]!.steps[0]!).toMatchObject({ goals: [{ accepts: ["lens"], count: 4 }], placed: 1 });
  });

  it("put the Butler down on turn 1 and the lamps stay lit and the letter unburned", () => {
    let s = studyOf(["haymaker", "jab", ...ducks(13)]);
    s = play(noir, s, 1, 1);
    s = play(noir, s, 2, 1);
    expect(onBoard(s)).toEqual(["the footman"]);
    s = end(noir, end(noir, s, []), []);
    expect(beats(s)[0]).toEqual(["open", ["Search the study: 4 of lens or key"]]);
    expect(screen(s).meter?.filled).toBe(0);
  });

  it("the cabinet is reached by the reverse shot: the bookcase comes to Augie's side", () => {
    // Cross-Reference [lens, key, book] and Gumshoe [lens, key]: the search's 4 in one spend.
    const s = end(noir, studyOf(["cross_reference", "gumshoe", ...ducks(13)]), [1, 2]);
    expect(open(s)).toEqual(["The locked cabinet"]);
    expect(screen(s).stage.place).toMatchObject({ plate: "bg/case/ashworth_study", mirror: true });
    expect(augie(s)).toMatchObject({ at: 0.14, pose: "key" });
  });
});

describe("Chalk on the Water Tower (encounter v2 6.6)", () => {
  const yards = (deck: string[]) => start(noir, { case: "chalk_on_the_water_tower", deck, coins: [{ wave: 1, later: false }] });

  it("the brakeman's line is a voice; the gate bull and a Ragpicker are at the tower, and the mark is read by matchlight at its leg", () => {
    const s = yards(ducks(10));
    expect(screen(s).stage.line).toMatchObject({ name: "The brakeman", says: "Buy me another and maybe I'll remember." });
    expect(onBoard(s)).toEqual(["the gate bull", "ragpicker"]);
    expect(screen(s).stage.place).toMatchObject({ plate: "bg/case/chalk_on_the_water_tower", mirror: false });
    // Standing at the chalk on the tower's left leg, turned to it (screen A4, 2026-12-05).
    expect(augie(s)).toMatchObject({ at: 0.36, pose: "look", faces: "left" });
    // The Ragpicker hooks on enemy turn 1 while the bull lanterns up (lint 16).
    expect(screen(s).enemies.map((e) => e.intent?.text)).toEqual(["Raise the Lantern: gains 8 Block", "Hook 6"]);
  });

  it("the fence is through the gate bull or over it: the bull put down before its beat opens fills it as the beat opens (rules 35, 37), on the reverse shot", () => {
    // Cross-Reference [lens, key, book] and Case File [lens, book]: the mark's 4 of lens or book in one spend.
    let s = yards(["jab", "cross_reference", "case_file", ...ducks(12)]);
    const low = edit(s, (c) => { enc(c).enemies[0]!.hp = 1; });
    s = play(noir, low, 1, enc(low).enemies[0]!.uid);
    expect(onBoard(s)).toEqual(["ragpicker"]);
    const r = act(noir, s, spendAction([2 as never, 3 as never]));
    expect(flatEvents(r.events).filter((e) => e.e === "stepFilled").map((e) => e["step"])).toEqual(["the_mark_by_matchlight", "over_the_fence"]);
    expect(r.state.screen.screen).not.toBe("encounter");
  });

  it("the mark read, the camera turns round to the fence; the bulls turning out are told at the yard office, then at the edge once the picture has turned", () => {
    let s = yards(ducks(20));
    for (let t = 1; t < 3; t++) s = end(noir, s, []);
    expect(screen(s).scene.tell).toMatchObject({ text: "1 Yard Bull and 1 Mugger come in", at: { x: 0.8, lift: 0.4 } });
    const read = end(noir, yards(["cross_reference", "case_file", ...ducks(13)]), [1, 2]);
    expect(open(read)).toEqual(["Over the fence"]);
    expect(screen(read).stage.place).toMatchObject({ mirror: true });
    expect(augie(read)).toMatchObject({ at: 0.3, pose: "force" });
  });
});

describe("The Packard on Pier Nine (encounter v2 6.6)", () => {
  it("the padlock is outside, at the door in the pier wall; when it gives, the picture changes to the warehouse with the rats inside", () => {
    let s = start(noir, { case: "the_gray_homburg", deck: ["duck", "gumshoe", ...ducks(13)] });
    expect(screen(s).stage.place).toMatchObject({ plate: "bg/district/narrows", mirror: true });
    expect(augie(s)).toMatchObject({ at: 0.36, pose: "key" });
    const r = act(noir, s, spendAction([1 as never, 2 as never]));
    expect(flatEvents(r.events).find((e) => e.e === "beatOpened")).toMatchObject({ beat: 1, place: { plate: "bg/case/the_gray_homburg", mirror: true } });
    s = r.state;
    expect(open(s)).toEqual(["The crates"]);
    // Crouched at the crates stacked at his left (screen A4, 2026-12-05).
    expect(augie(s)).toMatchObject({ at: 0.16, pose: "lens", faces: "left" });
    expect(onBoard(s).every((e) => e === "sewer_rat")).toBe(true);
  });

  it("the crates, then the bill of lading in the crate with the mirrors; the Packard's driver comes back in by the warehouse door", () => {
    let s = start(noir, { case: "the_gray_homburg", deck: ["duck", "gumshoe", ...ducks(23)], coins: [{ wave: 1, later: false }] });
    expect(beats(s).map((b) => b[1])).toEqual([["The new padlock: 2 of key"], ["The crates: 3 of lens or book"], ["The shipping papers: 2 of book"]]);
    s = end(noir, s, [1, 2]);
    for (let t = 2; t < 3; t++) s = end(noir, s, []);
    expect(screen(s).scene.tell).toMatchObject({ text: "1 Mugger comes in", at: 0.87 });
    s = end(noir, s, []);
    expect(onBoard(s)).toContain("the Packard's driver");
  });
});

describe("No Name on the Tag (encounter v2 6.6)", () => {
  // The words table cuts Doc's line (2026-12-09): his card already shows he is helping.
  it("opens with no line; the morgue is mirrored so the slab with the coat is on Augie's side; a picker is at the coat", () => {
    const s = start(noir, { case: "a_clean_pair_of_hands", deck: ducks(10) });
    expect(screen(s).stage.line).toBeNull();
    expect(screen(s).stage.place).toMatchObject({ plate: "bg/case/a_clean_pair_of_hands", mirror: true });
    expect(onBoard(s)).toEqual(["ragpicker"]);
    expect(beats(s)).toEqual([["open", ["The coat lining: 2 of lens"]], ["locked", ["Who he was: 4 of lips or book"]]]);
    expect(augie(s)).toMatchObject({ at: 0.3, pose: "lens" });
  });

  it("the second picker comes in by the coal hatch on turn 2, told there; the last two come by it together", () => {
    let s = start(noir, { case: "a_clean_pair_of_hands", deck: ducks(20), coins: [{ wave: 1, later: false }] });
    expect(screen(s).scene.tell).toMatchObject({ text: "1 Ragpicker comes in", at: { x: 0.93, lift: 0.05 } });
    s = end(noir, s, []);
    expect(onBoard(s)).toEqual(["ragpicker", "ragpicker"]);
    s = end(noir, s, []);
    expect(screen(s).scene.tell).toMatchObject({ text: "2 Ragpickers come in" });
    s = end(noir, s, []);
    expect(onBoard(s)).toEqual(["ragpicker", "ragpicker", "ragpicker", "ragpicker"]);
  });
});

/** Their collector and the Mugger wait by the telephone pole, a step back, both inside the picture (screen M3). */
const BY_THE_POLE = { x: 0.9, lift: 0.08 };

describe("Ninth Street Shakedown (encounter v2 6.6)", () => {
  it("the collector waits across the street by the pole, drawn and no target, lit the turn before he comes over with his muscle", () => {
    let s = start(noir, { case: "ninth_street_shakedown", deck: ["jab", ...ducks(19)], coins: [{ wave: 1, later: false }] });
    expect(screen(s).stage.waiting.map((w) => [w.name, w.cast, w.at, w.due])).toEqual([["Mack", "the collector", BY_THE_POLE, false], ["Mugger", null, BY_THE_POLE, false]]);
    expect(targets(s)).toEqual(uids(s));
    for (let t = 1; t < 3; t++) s = end(noir, s, []);
    expect(screen(s).stage.waiting.map((w) => w.due)).toEqual([true, true]);
    s = end(noir, s, []);
    expect(onBoard(s)).toEqual(["mugger", "pickpocket", "the collector", "mugger"]);
    expect(screen(s).stage.waiting).toEqual([]);
  });

  it("in order: what they took, then run them off", () => {
    // tune-attrition (2026-12-05): running them off asks 5.
    let s = start(noir, { case: "ninth_street_shakedown", deck: ["jab", "snoop", ...ducks(13)] });
    expect(beats(s)).toEqual([["open", ["What they took: 2 of boot or lens"]], ["locked", ["Run them off: 5 of boot or lips"]]]);
    s = end(noir, s, [1, 2]);
    expect(open(s)).toEqual(["Run them off"]);
    expect(augie(s)).toMatchObject({ at: 0.34, pose: "boot" });
  });
});

describe("Sorkin Writes Everything Down (encounter v2 6.6)", () => {
  it("Sorkin denies it from behind his desk, out of the fight; the room is mirrored so the ticket drawers are on Augie's side", () => {
    const s = start(noir, { case: "sorkin_writes_everything_down", deck: ["jab", ...ducks(9)] });
    expect(screen(s).stage.line).toMatchObject({ name: "Abe Sorkin", says: "The girl? Never heard of her. The Ragman? Never heard of him." });
    // Beside the drawers at his desk's end, left of the fight's row (screen M3).
    expect(people(s)).toEqual([["Abe Sorkin", 0.47]]);
    expect(screen(s).stage.place).toMatchObject({ plate: "bg/case/sorkin_writes_everything_down", mirror: true });
    expect(targets(s)).toEqual(uids(s));
    expect(beats(s)).toEqual([["open", ["Sorkin's tickets: 3 of book"]], ["locked", ["Who buys the silver: 3 of lens or book"]]]);
    expect(augie(s)).toMatchObject({ at: 0.3, pose: "book" });
  });

  // The maintainer's ruling 18 (2026-12-04, his choice, flagged for the owner): "The Ragman is also warned when Sorkin's
  // case is passed by fighting: a brawl in the policy bank is heard uptown."
  it("beating everyone passes the case, which stops the runner and still sets sorkin_tickets, and the brawl warns the Ragman", () => {
    let s = start(noir, { case: "sorkin_writes_everything_down", deck: jabs(30) });
    for (let i = 0; i < 12 && s.screen.screen === "encounter"; i++) {
      if (enc(s).piles.hand.length === 0 || enc(s).player.energy === 0) s = end(noir, s, []);
      else s = fell(s);
    }
    expect(s.run.lastEncounter).toMatchObject({ result: "victory", way: "passed" });
    expect(s.run.flags).toContain("sorkin_tickets");
    expect(s.run.flags).toContain("ragman_warned");
  });
});
