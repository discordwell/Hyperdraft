// Encounter v2's five proof cases as staged by hand (batch B1, 2026-12-04),
// each on what a player sees: who is in the picture and where, the line said
// over it, where Augie works, which steps are open, who comes in and why, and
// what the numbers on the screen do. The owner, 2026-12-04 (BRIEF 5.4): "the
// characters will need to change their positions relative to what they're
// doing", "it might make sense to simply start the confrontation afterwards",
// "Maybe around turn 5, more or harder enemies show up", "I don't want a
// timer", and "it should still make sense".

import { describe, expect, it } from "vitest";
import type { EncounterView, GameState } from "@yard/core";
import { observe, spendAction } from "@yard/core";
import { act, edit, enc, end, flatEvents, play, start, noir } from "./verify/helpers.ts";

const screen = (s: GameState): EncounterView => {
  const o = observe(noir, s);
  if (o.screen.view !== "encounter") throw new Error(`not in an encounter: ${o.screen.view}`);
  return o.screen;
};
const people = (s: GameState) => screen(s).stage.people.map((p) => [p.name, p.at]);
const augie = (s: GameState) => screen(s).stage.augie;
const open = (s: GameState) => screen(s).beats.flatMap((b) => (b.state === "open" ? b.steps.filter((x) => !x.filled).map((x) => x.name) : []));
const onBoard = (s: GameState) => enc(s).enemies.map((e) => e.enemy as string);
/** Every legal target, as enemy uids: never a person or a waiting figure (rule 184). */
const targets = (s: GameState) => [...new Set(observe(noir, s).legal.flatMap((l) => (l.action.t === "play" && l.action.target !== null ? [l.action.target as number] : [])))].sort();
const uids = (s: GameState) => enc(s).enemies.map((e) => e.uid as number).sort();
const ducks = (n: number) => Array<string>(n).fill("duck");

describe("Down in the Wine Cellar (encounter v2 6.1)", () => {
  // Card 1 Sweet Talk [lips], 2 and 3 Snoop [lens], 4 and 5 Duck [key]; then Case File [lens, book] and Ducks.
  const deck = ["sweet_talk", "snoop", "snoop", "duck", "duck", "case_file", "duck", "duck", "duck", "duck", "jab", "duck", "duck", "duck", "duck"];
  const cellar = () => start(noir, { case: "wine_cellar", deck, picks: [{ actor: "scene", turn: 1, action: "one_rat" }, { actor: "scene", turn: 2, action: "one_rat" }, { actor: "scene", turn: 3, action: "one_rat" }], coins: [{ wave: 0, later: true }] });

  it("opens on Bridget among the barrels saying the door locked behind him, the rats at the right, Augie crouched beside her", () => {
    const s = cellar();
    const v = screen(s);
    expect(v.stage.line).toMatchObject({ name: "Bridget", says: "I dropped the bottle in the dark when the rats came, and now the door won't open!" });
    expect(people(s)).toEqual([["Bridget", 0.07]]);
    expect(augie(s)).toMatchObject({ at: 0.15, pose: "lips" });
    expect(v.stage.place).toMatchObject({ plate: "bg/case/wine_cellar", mirror: false });
    // She is in the picture and never a target (rule 184).
    expect(targets(s)).toEqual(uids(s));
  });

  it("steps go in order, as the owner wrote them: only Calm her is open, and the bottle asks 3 (the maintainer's ruling 3)", () => {
    const v = screen(cellar());
    expect(v.beats.map((b) => [b.state, b.steps.map((x) => `${x.name}: ${x.text}`)])).toEqual([
      ["open", ["Calm her: 1 of lips"]],
      ["locked", ["Find the bottle: 3 of lens or book"]],
      ["locked", ["The locked door: 2 of key"]],
      ["locked", ["Get her out: 1 of boot or lips"]],
    ]);
  });

  it("Augie goes to the rack for the bottle and up to the door for the keys, and Bridget follows to the stair foot, then up behind him", () => {
    let s = end(noir, cellar(), [1, 2]);
    // Lips calms her, and the lens moves on to the bottle: Augie at the rack with a match.
    expect(augie(s)).toMatchObject({ at: 0.28, pose: "lens" });
    expect(people(s)).toEqual([["Bridget", 0.07]]);
    // Turn 2: Case File [lens, book] fills the bottle; the door's beat opens with Augie at the door and Bridget at the stair foot.
    s = end(noir, s, [6, 7]);
    expect(open(s)).toEqual(["The locked door"]);
    expect(augie(s)).toMatchObject({ at: { x: 0.53, lift: 0.34 }, pose: "key" });
    expect(people(s)).toEqual([["Bridget", { x: 0.42, lift: 0.04 }]]);
    expect(screen(s).stage.line).toBeNull();
  });

  // tune-summons (2026-12-06; the owner, BRIEF 5.13: "It just feels like the numbers are getting out of hand"): the drain
  // and its backup keep up to 4 rats, was 6.
  it("the drain's backup is the last wave: rats told at the drain the turn before, never past the drain's 4", () => {
    // Jabs keep the rats down to one each turn, never the last, so the drain has room to back up.
    let s = start(noir, { case: "wine_cellar", deck: Array<string>(20).fill("jab"), picks: [1, 2, 3, 4].map((turn) => ({ actor: "scene" as const, turn, action: "one_rat" })), coins: [{ wave: 0, later: true }] });
    for (let t = 1; t < 4; t++) {
      while (enc(s).enemies.length > 1) s = play(noir, s, enc(s).piles.hand[0]!.uid, enc(s).enemies[0]!.uid);
      expect(screen(s).scene.tell).toBeNull();
      s = end(noir, s, []);
    }
    // Turn 4: the coin fell on turn 5, so the drain tells it now, at the drain by the press.
    // Two stand, so the cap can still cut the three: the tell says so (rule 179).
    expect(screen(s).scene.tell).toMatchObject({ text: "3 Sewer Rats come in, up to 4 Sewer Rats on the board", at: 0.9 });
    s = end(noir, s, []);
    expect(onBoard(s)).toHaveLength(4);
    // With four standing, the backup's last way through is closed too: clearing the room would pass the case (rule 181).
    expect(screen(s).ifCleared).toMatchObject({ then: "passed" });
  });

  it("killing the last rat clears the room and brings the backup at once (rule 180); the screen said so", () => {
    let s = start(noir, { case: "wine_cellar", deck: ["jab", "jab", "jab", "shot_of_rye", "duck", ...ducks(10)] });
    expect(screen(s).ifCleared).toMatchObject({ then: "next", text: "3 Sewer Rats come in" });
    s = play(noir, s, 4);
    for (const card of [1, 2, 3]) s = play(noir, s, card, enc(s).enemies[0]!.uid);
    expect(onBoard(s)).toEqual(["sewer_rat", "sewer_rat", "sewer_rat"]);
    // The fist: no wave is left to come, so clearing the room now passes the case (rule 181).
    expect(screen(s).ifCleared).toMatchObject({ then: "passed" });
    expect(screen(s).fightThrough).toEqual({ standing: 3 });
  });
});

describe("Somebody's Been in Her Room (encounter v2 6.2)", () => {
  const room = (deck: string[]) => start(noir, { case: "somebodys_been_in_her_room", deck, coins: [{ wave: 1, later: false }] });

  it("the landlady's talk is the opening line, said from the doorway, and the confrontation starts on turn 1", () => {
    // The owner, 2026-12-04: "it might make sense to simply start the confrontation afterwards".
    const s = room(["jab", ...ducks(9)]);
    const v = screen(s);
    expect(v.turn).toBe(1);
    expect(v.stage.line).toMatchObject({ name: "The landlady", says: "Two fellas went up an hour ago. Said they were her cousins." });
    expect(people(s)).toEqual([["The landlady", 0.04]]);
    expect(onBoard(s)).toEqual(["ragpicker"]);
    expect(targets(s)).toEqual(uids(s));
  });

  it("Ask who sent them and the floorboard are open together; the stairs come after, and the landlady leaves as they open", () => {
    // Sweet Talk [lips] and Case File [lens, book] fill both steps of the first beat in one spend.
    let s = room(["sweet_talk", "case_file", ...ducks(13)]);
    expect(open(s)).toEqual(["Ask who sent them", "The loose floorboard"]);
    s = end(noir, s, [1, 2]);
    expect(open(s)).toEqual(["Down the stairs"]);
    expect(people(s)).toEqual([]);
    // Out the door at the room's left edge: facing left, stepping out (screen fix 2, defect 5); not shouldering the bed.
    expect(augie(s)).toMatchObject({ at: 0.12, pose: "boot", faces: "left" });
  });

  it("the second picker waits dark at the window, lit while told, and climbs in on turn 2; the last wave comes up the fire escape on its coin turn", () => {
    let s = room(ducks(15));
    const w = screen(s).stage.waiting;
    expect(w.map((x) => [x.name, x.at, x.due])).toEqual([["Ragpicker", { x: 0.9, lift: 0.3 }, true]]);
    expect(screen(s).scene.tell).toMatchObject({ text: "1 Ragpicker comes in", at: { x: 0.9, lift: 0.3 } });
    s = end(noir, s, []);
    expect(onBoard(s)).toEqual(["ragpicker", "ragpicker"]);
    expect(screen(s).stage.waiting).toEqual([]);
    s = end(noir, s, []);
    // Turn 3: the coin fell on turn 4, so the window tells the picker and the Ragman's yard man.
    expect(screen(s).scene.tell).toMatchObject({ text: "1 Ragpicker and 1 Mugger come in", at: { x: 0.9, lift: 0.45 } });
    s = end(noir, s, []);
    expect(onBoard(s)).toEqual(["ragpicker", "ragpicker", "ragpicker", "mugger"]);
    expect(enc(s).enemies.find((e) => e.enemy === "mugger")!.cast).toBe("the Ragman's man");
  });
});

describe("Smoke Over Tar Street (encounter v2 6.3)", () => {
  // Snoop [lens] and Case File [lens, book]; then Gumshoe [lens, key] and Duck [key]; then Duck [key] and a Jab [boot].
  const deck = ["snoop", "case_file", "jab", "jab", "jab", "gumshoe", "duck", "jab", "jab", "jab", "duck", "jab", "jab", "jab", "jab"];
  const street = () => start(noir, { case: "smoke_over_tar_street", deck });

  it("no enemies, no waves, nobody to target: every Attack is a card to spend, and nothing counts turns", () => {
    const s = street();
    const v = screen(s);
    expect(v.enemies).toEqual([]);
    expect(v.ifCleared).toBeNull();
    expect(v.fightThrough).toBeNull();
    expect(v.stage.waiting).toEqual([]);
    expect(observe(noir, s).legal.some((l) => l.action.t === "play" && enc(s).piles.hand.some((h) => h.uid === (l.action as { card: number }).card && s.run.deck[h.uid]!.card === "jab"))).toBe(false);
    expect(augie(s)).toMatchObject({ at: 0.12, pose: "lens" });
  });

  it("the fire burns 6 while the door is shut and 10 from the moment it opens, by what happens, not by the turn (rule 139)", () => {
    let s = street();
    expect(screen(s).scene.intent?.text).toBe("Smoke: 6 damage to you");
    // Turn 1: Find her fills. Turn 2: Gumshoe's key and Duck's key put 2 of 3 on the door.
    s = end(noir, s, [1, 2]);
    expect(s.run.hp).toBe(64);
    s = end(noir, s, [6, 7]);
    expect(s.run.hp).toBe(58);
    expect(screen(s).scene.intent?.text).toBe("Smoke: 6 damage to you");
    expect(augie(s)).toMatchObject({ at: 0.8, pose: "force" });
    // Turn 3: the third key opens the door; the boot moves on to the window. The fire shows 10 at once, and burns 10.
    const r = act(noir, s, spendAction([11 as never, 12 as never]));
    expect(flatEvents(r.events).some((e) => e.e === "stepFilled" && e["step"] === "the_jammed_door")).toBe(true);
    s = r.state;
    expect(s.run.hp).toBe(48);
    expect(screen(s).scene.intent?.text).toBe("Flames: 10 damage to you");
    // Lottie stands in her doorway once the door is open (rule 184).
    expect(people(s)).toEqual([["Lottie Brandt", 0.86]]);
    expect(open(s)).toEqual(["Out the window"]);
  });
});

describe("Big Sal's Back Office (encounter v2 6.4)", () => {
  const office = (deck: string[]) => start(noir, { case: "big_sals_back_office", flags: ["ragman_paying"], deck, hp: 999 });

  // tune-fights (2026-12-06): one boy at the door, and Sal up from his desk on turn 2 at the latest, told on turn 1.
  it("opens on Sal behind his desk, a waiting figure who says the opening line and gets up on turn 2, and his boy at the right", () => {
    const s = office(["jab", ...ducks(9)]);
    const v = screen(s);
    expect(v.stage.line).toMatchObject({ who: { by: "enemy", enemy: "big_sal" }, name: "Big Sal", says: "Sloane. You come to pay, or to borrow?" });
    expect(v.stage.waiting.map((w) => [w.name, w.at, w.due])).toEqual([["Big Sal", { x: 0.5, lift: 0.1 }, true]]);
    expect(onBoard(s)).toEqual(["goon"]);
    // He is drawn but is no target until he comes in (rule 184).
    expect(targets(s)).toEqual(uids(s));
    expect(open(s)).toEqual(["Talk terms"]);
    expect(screen(s).beats[0]!.steps[0]!.onFill).toBe("When it fills, the next wave comes in.");
    // An elite is never passed: no fist (rule 182).
    expect(v.fightThrough).toBeNull();
    expect(v.ifCleared).toMatchObject({ then: "next", text: "Big Sal comes in" });
  });

  it("the talk done, Sal stands at once (rule 176), the camera turns round so the desk is on Augie's side, and he says so", () => {
    const r = act(noir, office(ducks(10)), spendAction([1 as never, 2 as never]));
    const ev = flatEvents(r.events);
    expect(ev.find((e) => e.e === "waveIn")).toMatchObject({ wave: 0, why: "called", from: { x: 0.5, lift: 0.1 } });
    expect(ev.find((e) => e.e === "beatOpened")).toMatchObject({ beat: 1, line: { who: { by: "enemy", enemy: "big_sal" }, says: "Boys." } });
    // The line was said as the beat opened, during your turn, and is gone by the next one (rule 175).
    const s = r.state;
    expect(onBoard(s)).toEqual(["goon", "big_sal"]);
    expect(screen(s).stage.place.mirror).toBe(true);
    expect(open(s)).toEqual(["The ledger", "Defeat Big Sal"]);
    expect(augie(s)).toMatchObject({ at: 0.33, pose: "book" });
    expect(screen(s).stage.waiting).toEqual([]);
  });

  // Found by the check (core2-check.md): a cleared room brings Sal before anyone talks terms, and a player can put him
  // down before the talk. Filling the talk then opened his beat with his "That's enough talk." from a dead man. The
  // owner, 2026-12-04: "it should still make sense."
  // The maintainer's ruling 12 (2026-12-04): "Talk terms, or put Sal down. A step that names a person fills only while
  // that person is there, or has a second way." Before it, the talk filled later with nobody to talk to.
  it("Sal put down before the talk: the talk is over too, so it fills as he falls, its call brings his collectors, and his beat opens with no line from him and his Defeat filled (rules 37, 35, 175)", () => {
    // Cards 1 and 2 Jabs. Each Jab finishes an enemy brought to 1 HP by hand.
    let s = office(["jab", "jab", ...ducks(8)]);
    const down = (st: GameState): GameState =>
      edit(st, (c) => {
        for (const e of enc(c).enemies) e.hp = 1;
      });
    s = play(noir, down(s), 1, enc(s).enemies[0]!.uid);
    // His boy down on turn 1, the room is cleared and Sal comes in (rule 180).
    expect(onBoard(s)).toEqual(["big_sal"]);
    const r = act(noir, down(s), { t: "play", card: 2 as never, target: enc(s).enemies[0]!.uid });
    const ev = flatEvents(r.events);
    expect(ev.filter((e) => e.e === "stepFilled").map((e) => e["step"])).toEqual(["talk_terms", "defeat_big_sal"]);
    expect(ev.find((e) => e.e === "waveIn")).toMatchObject({ wave: 1, why: "called" });
    expect(ev.find((e) => e.e === "beatOpened")).toMatchObject({ beat: 1, line: null });
    expect(onBoard(r.state)).toEqual(["goon", "mugger"]);
    expect(screen(r.state).stage.line).toBeNull();
  });

  it("his collectors, a Goon and a Mugger, are the last wave, on turn 5 or 6", () => {
    let s = start(noir, { case: "big_sals_back_office", flags: ["ragman_paying"], deck: ducks(20), hp: 999, coins: [{ wave: 1, later: false }] });
    for (let t = 1; t < 4; t++) s = end(noir, s, []);
    expect(screen(s).scene.tell).toMatchObject({ text: "1 Goon and 1 Mugger come in" });
    s = end(noir, s, []);
    // Sal got up on turn 2 with nobody talking terms (tune-fights, 2026-12-06); his collectors join him and his boy.
    expect(onBoard(s)).toEqual(["goon", "big_sal", "goon", "mugger"]);
    expect(screen(s).stage.waiting).toEqual([]);
  });
});

describe("The Ragman's Loft (encounter v2 6.5)", () => {
  // Turn 1: Index Cards [boot, lips, book] and Cross-Reference [lens, key, book] make a Hunch of all five.
  const deck = ["index_cards", "cross_reference", "duck", "duck", "duck", ...ducks(10)];
  const cage = () => start(noir, { case: "the_ledger_cage", deck, hp: 999 });

  // The words table cuts the Loft's own question (2026-12-09): the plan's arrival line opens all three forms (BUILD-WORDS
  // C1), so the Loft does not ask twice; Dot behind the cage's wire.
  it("opens on the Ragman by his cage with a Debtor in front, and Read out their debts open first", () => {
    const s = cage();
    const v = screen(s);
    expect(v.stage.line).toMatchObject({ who: { by: "enemy", enemy: "ragman" }, says: "Come about a debt, Mr. Sloane? You know this one. You witnessed it, at my stove." });
    expect(v.stage.people).toMatchObject([{ who: "dot", figure: "person.dot_cage" }]);
    expect(onBoard(s)).toEqual(["debtor", "ragman"]);
    expect(open(s)).toEqual(["Read out their debts"]);
    expect(augie(s)).toMatchObject({ at: 0.22, pose: "lips" });
    expect(v.fightThrough).toBeNull();
    expect(v.ifCleared).toMatchObject({ then: "next", text: "2 Ragpickers come in" });
  });

  it("reading the debts sends the Debtors out and the camera round to the cage; The book on his wrist then opens beside his defeat", () => {
    const r = act(noir, cage(), spendAction([1 as never, 2 as never]));
    const ev = flatEvents(r.events);
    expect(ev.filter((e) => e.e === "stepFilled").map((e) => e["step"])).toEqual(["read_the_debts", "the_wire_cage"]);
    expect(ev.some((e) => e.e === "defeated" && e["how"] === "fled")).toBe(true);
    const s = r.state;
    expect(screen(s).stage.place).toMatchObject({ plate: "bg/case/the_ledger_cage", mirror: true });
    expect(open(s)).toEqual(["The book on his wrist", "Defeat the Ragman"]);
    // After the read he fights (the maintainer's ruling 1): Hooked Pole in Foreclose's place, Count It Twice in Call in a Debt's.
    expect(screen(s).beats[0]!.steps[0]!.onFill).toBe("When it fills, every Debtor flees, the Ragman's Call Another Debtor becomes Two Hooks and the Ragman's Collect becomes Hooked Pole.");
  });

  it("his fall with no Debtor standing clears the room: his pickers come up at once, and again each time it clears (rule 182)", () => {
    // Turn 1 reads the debts and opens the cage; turn 2's Jabs take whoever stands, each brought to 1 HP by hand.
    let s = start(noir, { case: "the_ledger_cage", deck: ["index_cards", "cross_reference", "jab", "jab", "jab", ...Array<string>(10).fill("jab")], hp: 999 });
    s = end(noir, s, [1, 2]);
    const knock = (st: GameState): GameState => {
      const down = edit(st, (c) => {
        for (const e of enc(c).enemies) e.hp = 1;
      });
      return play(noir, down, enc(down).piles.hand[0]!.uid, enc(down).enemies[0]!.uid);
    };
    // The Debtor his opener brought in falls first; the room is not clear while he stands.
    const debtor = enc(s).enemies.findIndex((e) => e.enemy === "debtor");
    expect(debtor).toBeGreaterThanOrEqual(0);
    s = edit(s, (c) => {
      enc(c).enemies[debtor]!.hp = 1;
    });
    s = play(noir, s, enc(s).piles.hand[0]!.uid, enc(s).enemies[debtor]!.uid);
    expect(onBoard(s)).toEqual(["ragman"]);
    const r = act(noir, edit(s, (c) => { enc(c).enemies[0]!.hp = 1; }), { t: "play", card: enc(s).piles.hand[0]!.uid as never, target: enc(s).enemies[0]!.uid });
    expect(flatEvents(r.events).filter((e) => e.e === "waveIn").map((e) => e["why"])).toEqual(["cleared"]);
    s = r.state;
    expect(onBoard(s)).toEqual(["ragpicker", "ragpicker"]);
    // Defeat the Ragman filled as he fell (rule 35); Dot's page holds the beat open.
    expect(open(s)).toEqual(["The book on his wrist"]);
    expect(screen(s).ifCleared).toMatchObject({ then: "again", text: "2 Ragpickers come in again" });
    // Out of energy: the pickers act, and next turn both go down.
    s = end(noir, s, []);
    s = knock(s);
    const again = act(noir, edit(s, (c) => { enc(c).enemies[0]!.hp = 1; }), { t: "play", card: enc(s).piles.hand[0]!.uid as never, target: enc(s).enemies[0]!.uid });
    expect(flatEvents(again.events).filter((e) => e.e === "waveIn").map((e) => e["why"])).toEqual(["again"]);
    expect(onBoard(again.state)).toEqual(["ragpicker", "ragpicker"]);
  });
});
