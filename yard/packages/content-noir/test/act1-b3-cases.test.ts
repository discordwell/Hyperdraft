// Encounter v2's batches B3 and B4 (2026-12-04): the elites, the boss's two
// variants and the eight street cases, staged by hand, each on what a player
// sees: the line said over the first picture, who is in the picture and where,
// where Augie works each step, which steps are open, who comes in and why, and
// what each case's own mechanism does. The owner, 2026-12-04 (BRIEF 5.4): "it
// might make sense to simply start the confrontation afterwards", "the
// characters will need to change their positions relative to what they're
// doing", "Maybe around turn 5, more or harder enemies show up"; and 2026-12-02
// (BRIEF 1.4): "Elite encounters: defeat the elite and also resolve the symbols."

import { describe, expect, it } from "vitest";
import type { EncounterView, GameState } from "@yard/core";
import { caseId, contentHash, createLog, initialRun, observe, progressSteps, SCHEMA, seed, spendAction, startEncounter } from "@yard/core";
import { act, edit, enc, end, flatEvents, play, start, noir } from "./verify/helpers.ts";

const screen = (s: GameState): EncounterView => {
  const o = observe(noir, s);
  if (o.screen.view !== "encounter") throw new Error(`not in an encounter: ${o.screen.view}`);
  return o.screen;
};
const people = (s: GameState) => screen(s).stage.people.map((p) => [p.name, p.at]);
const augie = (s: GameState) => screen(s).stage.augie;
const open = (s: GameState) => screen(s).beats.flatMap((b) => (b.state === "open" ? b.steps.filter((x) => !x.filled).map((x) => x.name) : []));
const beats = (s: GameState) => screen(s).beats.map((b) => [b.state, b.steps.map((x) => `${x.name}: ${x.text}`)]);
const onBoard = (s: GameState) => enc(s).enemies.map((e) => e.cast ?? (e.enemy as string));
const intents = (s: GameState) => screen(s).enemies.map((e) => e.intent?.text ?? null);
/** Every legal target, as enemy uids: never a person or a waiting figure (rule 184). */
const targets = (s: GameState) => [...new Set(observe(noir, s).legal.flatMap((l) => (l.action.t === "play" && l.action.target !== null ? [l.action.target as number] : [])))].sort();
const uids = (s: GameState) => enc(s).enemies.map((e) => e.uid as number).sort();
const ducks = (n: number) => Array<string>(n).fill("duck");
const jabs = (n: number) => Array<string>(n).fill("jab");
/** Puts the enemy at `i` on the board down with the first Jab in hand (with the energy to play it). */
function fell(s: GameState, i = 0): GameState {
  const low = edit(s, (c) => { const e = enc(c).enemies[i]!; e.hp = 1; e.block = 0; enc(c).player.energy = Math.max(enc(c).player.energy, 1); });
  const jab = enc(low).piles.hand.find((h) => low.run.deck[h.uid]!.card === "jab");
  if (jab === undefined) throw new Error("no Jab in hand");
  return play(noir, low, jab.uid, enc(low).enemies[i]!.uid);
}
/** Ends the turn spending all of `spend`, the spend limit raised to let them in. */
const spendAll = (s: GameState, spend: number[]) => end(noir, edit(s, (c) => { enc(c).turnState.spendDelta = spend.length - 2; }), spend);

/** A hard case left until day 9, with everybody in it. */
const LATE = ["word_out", "ragman_paying"];

describe("Twelve Dollars and a Watch (encounter v2 6.6, the late elite)", () => {
  const viaduct = (deck: string[]) => start(noir, { case: "twelve_dollars_and_a_watch", flags: LATE, deck, coins: [{ wave: 1, later: false }] });

  it("the Peacoat laughs the opening line from the viaduct steps, a waiting figure and no target; the payday crowd's two dips are on the floor", () => {
    const s = viaduct(["jab", ...ducks(9)]);
    expect(screen(s).stage.line).toMatchObject({ name: "The Peacoat", says: "Twelve bucks and a watch, flatfoot. Want the time?" });
    // At the top of the lower flight, right of the dips' row (screen M3).
    expect(screen(s).stage.waiting.map((w) => [w.name, w.at])).toEqual([["The Peacoat", { x: 0.9, lift: 0.15 }]]);
    expect(onBoard(s)).toEqual(["pickpocket", "pickpocket"]);
    expect(targets(s)).toEqual(uids(s));
    // Standing and reading the crowd (screen A4, 2026-12-05: `look`).
    expect(augie(s)).toMatchObject({ at: 0.24, pose: "look" });
    expect(beats(s)).toEqual([["open", ["Through the payday crowd: 3 of lens or key"]], ["locked", ["Ask who paid him: 4 of boot or lips", "Defeat the Peacoat: Defeat the Peacoat"]]]);
  });

  it("he comes down the steps on turn 2, told on turn 1, and swings twice while the dips duck away", () => {
    let s = viaduct(ducks(15));
    expect(screen(s).scene.tell).toMatchObject({ text: "The Peacoat comes in" });
    s = end(noir, s, []);
    expect(onBoard(s)).toEqual(["pickpocket", "pickpocket", "peacoat"]);
    expect(screen(s).stage.waiting).toEqual([]);
    // Two Swings 5 twice since tune-fights (2026-12-06).
    expect(intents(s)).toEqual(["Duck Away: gains 6 Block", "Duck Away: gains 6 Block", "Two Swings 6x2"]);
  });

  it("through the crowd, who paid him and the Peacoat are open together; Augie works who paid him on the man (the jab)", () => {
    // Snoop [lens], Gumshoe [lens, key]: three of lens or key in one spend.
    const s = end(noir, viaduct(["snoop", "gumshoe", ...ducks(13)]), [1, 2]);
    expect(open(s)).toEqual(["Ask who paid him", "Defeat the Peacoat"]);
    expect(augie(s)).toMatchObject({ at: 0.34, pose: "boot" });
  });

  it("an elite is never passed: with who paid him unasked, putting everyone down brings his shipmates, and again each time the room is cleared (rule 182)", () => {
    let s = viaduct(jabs(30));
    s = fell(s);
    s = fell(s);
    // The crowd cleared on turn 1 brings the Peacoat at once (rule 180).
    expect(onBoard(s)).toEqual(["peacoat"]);
    s = fell(s);
    expect(onBoard(s)).toEqual(["goon", "goon"]);
    s = fell(s);
    s = fell(s);
    expect(s.screen.screen).toBe("encounter");
    expect(onBoard(s)).toEqual(["goon", "goon"]);
    expect(open(s)).toEqual(["Through the payday crowd"]);
  });
});

describe("The School on Cable Street (encounter v2 6.6, the Hard elite)", () => {
  const STANLEY = "Stanley Kowalczyk";
  const cable = (deck: string[]) => start(noir, { case: "the_school_on_cable_street", flags: LATE, deck, coins: [{ wave: 1, later: false }] });

  // The words build (BUILD-WORDS W2, 2026-12-09): Stanley says it at the cellar door, never Augie.
  it("Stanley's opening line; three of the pack keep watch on Cable Street, one of them Stanley", () => {
    const s = cable(ducks(10));
    expect(screen(s).stage.line).toMatchObject({ who: { by: "enemy", enemy: "pickpocket", cast: "Stanley Kowalczyk" }, says: "Ma sent you, didn't she?" });
    // Mirrored (screen M3): the area steps and the cellar door are at the right, behind the lookouts.
    expect(screen(s).stage.place).toMatchObject({ plate: "bg/district/flats", mirror: true });
    expect(onBoard(s)).toEqual([STANLEY, "pickpocket", "pickpocket"]);
    expect(beats(s)).toEqual([["open", ["Past the lookouts: 3 of lips or key"]], ["locked", ["Talk Stanley out: Defeat Stanley Kowalczyk, or 2 of lips", "Defeat the Professor: Defeat the Professor"]]]);
    expect(augie(s)).toMatchObject({ at: 0.2, pose: "lips" });
  });

  it("the Professor comes up the area steps by the cellar door on turn 2, told there, with his ruler, while his lookouts duck", () => {
    let s = cable(ducks(15));
    // Told at the cellar door, right of the lookouts: he comes up behind his class and never crosses Augie.
    expect(screen(s).scene.tell).toMatchObject({ text: "The Professor comes in", at: 0.9 });
    s = end(noir, s, []);
    expect(onBoard(s)).toEqual([STANLEY, "pickpocket", "pickpocket", "professor"]);
    expect(intents(s)).toEqual(["Duck Away: gains 6 Block", "Duck Away: gains 6 Block", "Duck Away: gains 6 Block", "Rap the Knuckles: 10 damage and 2 Shaken on you"]);
  });

  it("past the lookouts the picture changes to the school, and the Professor greets his visitor; the boy and the teacher are open together", () => {
    // Sweet Talk [lips], Shot of Rye [lips], Gumshoe [lens, key]: three of lips or key.
    const s = spendAll(start(noir, { case: "the_school_on_cable_street", flags: LATE, deck: ["sweet_talk", "shot_of_rye", "gumshoe", ...ducks(12)], coins: [{ wave: 1, later: false }] }), [1, 2, 3]);
    expect(open(s)).toEqual(["Talk Stanley out", "Defeat the Professor"]);
    expect(screen(s).stage.place).toMatchObject({ plate: "bg/case/the_school_on_cable_street", mirror: false });
    expect(screen(s).stage.line).toMatchObject({ name: "The Professor", says: "Class, we have a visitor. Pockets, please." });
    expect(augie(s)).toMatchObject({ at: 0.3, pose: "lips" });
  });

  it("talked out, Stanley walks and the other dips stay (rule 146); put down, the talk is over too (ruling 12)", () => {
    // Past the lookouts on turn 1, then three lips on turn 2.
    let s = spendAll(start(noir, { case: "the_school_on_cable_street", flags: LATE, deck: ["sweet_talk", "shot_of_rye", "gumshoe", ...ducks(2), "sweet_talk", "shot_of_rye", "sweet_talk", ...ducks(10)], coins: [{ wave: 1, later: false }] }), [1, 2, 3]);
    const r = act(noir, edit(s, (c) => { enc(c).turnState.spendDelta = 1; }), spendAction([6 as never, 7 as never, 8 as never]));
    expect(flatEvents(r.events).filter((e) => e.e === "stepFilled").map((e) => e["step"])).toEqual(["talk_stanley_out"]);
    expect(onBoard(r.state)).not.toContain(STANLEY);
    expect(onBoard(r.state).filter((e) => e === "pickpocket")).toHaveLength(2);
    // Put him down before the door: the talk fills the moment its beat opens.
    let down = cable(["jab", "sweet_talk", "shot_of_rye", "gumshoe", ...ducks(11)]);
    down = fell(down, 0);
    expect(onBoard(down)).not.toContain(STANLEY);
    down = spendAll(down, [2, 3, 4]);
    expect(open(down)).toEqual(["Defeat the Professor"]);
  });
});

describe("The Ragman's Vault (encounter v2 6.6, the boss with sorkin_tickets)", () => {
  // Rule 146 (screen M3, 2026-12-04) had the Debtors wear the names of people the run met, and once showed two June Laceys.
  // The words build (BUILD-WORDS W7, 2026-12-09) took the names off: the vault's three are Debtors, strangers' faces.
  it("opens on three Debtors with no name among them, even with Night Court closed", () => {
    const run = initialRun(noir, { seed: seed(1), difficulty: "regular", forced: {}, hp: 70, gold: 99, relics: [], flags: [] });
    run.closed = [caseId("night_court")];
    for (const sd of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const r = { ...structuredClone(run), seed: seed(sd) };
      const state: GameState = { schema: SCHEMA, contentHash: contentHash(noir.content), run: r, screen: { screen: "board" } };
      startEncounter({ game: noir, state, log: createLog(false) }, { caseId: caseId("sorkins_vault"), soured: false, street: null });
      const casts = (observe(noir, state).screen as EncounterView).enemies.filter((e) => e.enemy === "debtor").map((e) => e.cast);
      expect(casts, `seed ${sd}`).toEqual([null, null, null]);
    }
  });

  const vault = (deck: string[], upgraded = false) => start(noir, { case: "sorkins_vault", deck: deck.map((card) => ({ card, upgraded })) });

  // The words table cuts Augie's line (2026-12-09): the plan's arrival opens every form (BUILD-WORDS C1; owner-lines.md,
  // day 12), the Ragman up the ladder in the dark where he waits, Dot behind her bars (the words build's lookers).
  it("a heist: the Ragman's line from where he waits, Dot behind her bars, three Debtors and a rat at the vault", () => {
    const s = vault(ducks(10));
    expect(screen(s).stage.line).toMatchObject({ who: { by: "enemy", enemy: "ragman" }, says: "Come about a debt, Mr. Sloane? You know this one. You witnessed it, at my stove." });
    expect(screen(s).stage.waiting.map((w) => w.enemy)).toEqual(["ragman"]);
    expect(screen(s).stage.people).toMatchObject([{ who: "dot", figure: "person.dot_vault" }]);
    expect(onBoard(s).filter((e) => e !== "sewer_rat")).toHaveLength(3);
    expect(enc(s).enemies.map((e) => e.enemy)).toEqual(["debtor", "debtor", "debtor", "sewer_rat"]);
    expect(augie(s)).toMatchObject({ at: 0.3, pose: "key" });
    expect(beats(s)).toEqual([
      ["open", ["The vault door: 2 of key"]],
      // tune-fights (2026-12-06): the tickets 3 and the debts 4 (were 4 and 3).
      ["locked", ["The tickets: 3 of lens or book"]],
      ["locked", ["Read out their debts: 4 of lips or book", "Defeat the Ragman: Defeat the Ragman"]],
    ]);
  });

  it("reading the tickets brings him down the ladder to his three shields, and he says so; just in, he shows his Call a Debtor for the turn after", () => {
    // Gumshoe [lens, key] twice: the door's 2 of key, and 2 lens held for the tickets; then two Case Files [lens, book].
    let s = vault(["gumshoe", "gumshoe", ...ducks(3), "case_file", "case_file", ...ducks(13)]);
    s = end(noir, s, [1, 2]);
    expect(open(s)).toEqual(["The tickets"]);
    const r = act(noir, s, spendAction([6 as never, 7 as never]));
    const ev = flatEvents(r.events);
    expect(ev.find((e) => e.e === "waveIn")).toMatchObject({ wave: 0, why: "called" });
    s = r.state;
    expect(enc(s).enemies.map((e) => e.enemy)).toEqual(["debtor", "debtor", "debtor", "sewer_rat", "ragman"]);
    expect(open(s)).toEqual(["Read out their debts", "Defeat the Ragman"]);
    // Rule 138: with him in the room, the read says what it does to him.
    expect(screen(s).beats[2]!.steps[0]!.onFill).toBe("When it fills, every Debtor flees, the Ragman's Call Another Debtor becomes Two Hooks and the Ragman's Collect becomes Hooked Pole.");
    expect(screen(s).stage.line).toMatchObject({ name: "The Ragman", says: "Reading my tickets, Mr. Sloane? Every one's a debt." });
    // Rule 54 (2026-12-06, BRIEF 5.8): he came in during the end of the turn, so he sat that enemy turn out, and the
    // Open the Ledger he showed as he came in is his move in the next one.
    expect(ev.some((e) => e.e === "intent" && e["action"] === "open_the_ledger")).toBe(true);
    expect(enc(s).enemies.at(-1)!.cursor.taken).toBe(1);
    // Up to 2 since tune-summons (2026-12-06; the owner's BRIEF 5.13): with his three guards up it brings none.
    expect(intents(s).at(-1)).toBe("Call a Debtor: 1 Debtor arrives, up to 2 Debtors");
  });

  // Story v2 C1 (Her Mark 4d): the door open, Dot is out of the vault and stands behind Augie on her own figure.
  it("the vault door open, Dot steps out from behind her bars and stands behind Augie", () => {
    let s = vault(["gumshoe", "gumshoe", ...ducks(13)]);
    expect(screen(s).stage.people).toMatchObject([{ who: "dot", figure: "person.dot_vault" }]);
    s = end(noir, s, [1, 2]);
    expect(open(s)).toEqual(["The tickets"]);
    expect(screen(s).stage.people.map((p) => [p.who, p.figure ?? null, p.at])).toEqual([["dot", null, 0.04]]);
    expect(augie(s).at).toBeGreaterThan(0.04);
  });

  it("put the guards down first and he comes down at once to no shields, and his Call a Debtor brings one", () => {
    let s = vault(jabs(15));
    for (let i = 0; i < 4; i++) s = fell(s);
    expect(enc(s).enemies.map((e) => e.enemy)).toEqual(["ragman"]);
    expect(intents(s)).toEqual(["Call a Debtor: 1 Debtor arrives"]);
  });
});

describe("The Roofs (encounter v2 6.6, the boss with ragman_warned)", () => {
  // tune-fights (2026-12-06): both Debtors on the roof with him, and the steps resized (the maintainer's ruling 29).
  // The words table cuts the Roofs' own opening (2026-12-09): the plan's arrival opens all three forms (BUILD-WORDS C1),
  // Dot in the last pigeon loft.
  it("the warned Ragman on the roofs in the rain, his two Debtors in front of him; the chase comes first, at the pigeon loft", () => {
    const s = start(noir, { case: "the_roofs", deck: ducks(10) });
    expect(screen(s).stage.line).toMatchObject({ who: { by: "enemy", enemy: "ragman" }, says: "Come about a debt, Mr. Sloane? You know this one. You witnessed it, at my stove." });
    expect(screen(s).stage.people).toMatchObject([{ who: "dot", figure: "person.dot_loft" }]);
    expect(screen(s).stage.place).toMatchObject({ plate: "bg/case/the_roofs", mirror: false });
    expect(enc(s).enemies.map((e) => e.enemy)).toEqual(["debtor", "debtor", "ragman"]);
    expect(augie(s)).toMatchObject({ at: 0.3, pose: "force" });
    expect(beats(s)).toEqual([
      ["open", ["Across the pigeon lofts: 3 of boot or key"]],
      ["locked", ["Read out their debts: 5 of lips or book", "The book on his wrist: 2 of lens or book", "Defeat the Ragman: Defeat the Ragman"]],
    ]);
  });

  it("across the lofts the camera turns round, and the debts and the man are open together", () => {
    // Gumshoe [lens, key] twice, Rough Up and Jab [boot]: four of boot or key in one turn of four spends.
    const s = spendAll(start(noir, { case: "the_roofs", deck: ["gumshoe", "gumshoe", "rough_up", "jab", ...ducks(11)] }), [1, 2, 3, 4]);
    // The two lenses the lofts had no use for have the book off his wrist.
    expect(open(s)).toEqual(["Read out their debts", "Defeat the Ragman"]);
    expect(screen(s).stage.place).toMatchObject({ plate: "bg/case/the_roofs", mirror: true });
  });
});

describe("the street cases (encounter v2 6.6, batch B4)", () => {
  it("Rats in the Coal Cellar: the super's voice opens it; a rat up the chute each turn, until the chute is blocked", () => {
    let s = start(noir, { case: "rats_in_the_coal_cellar_act1", deck: ducks(20) });
    expect(screen(s).stage.line).toMatchObject({ name: "The super", says: "Dollar's yours if you light it. I ain't going down." });
    expect(screen(s).stage.place).toMatchObject({ mirror: true });
    expect(augie(s)).toMatchObject({ at: 0.15, pose: "force", faces: "left" });
    expect(screen(s).scene.intent?.text).toBe("1 Sewer Rat arrives");
    // Four Ducks [key] fill the chute's 4 of boot or key.
    s = spendAll(s, [1, 2, 3, 4]);
    expect(open(s)).toEqual(["Light the furnace"]);
    // Rule 139: the shown intent of the old action changes at once; the new one does nothing, and rule 49 shows it by
    // name (teeth, 2026-12-07: a Scene shows an intent every turn).
    expect(screen(s).scene.intent).toMatchObject({ text: "Boarded up", parts: [], nothing: null });
    const rats = enc(s).enemies.length;
    s = end(noir, s, []);
    expect(enc(s).enemies.length).toBe(rats);
  });

  it("Two Drunks Swinging: the big one's line; the little one jostles on turn 1; the betting crowd stands Augie a drink every other turn", () => {
    let s = start(noir, { case: "two_drunks_swinging_act1", deck: ducks(20) });
    expect(screen(s).stage.line).toMatchObject({ name: "the big one", says: "Nobody talks about Rosie like that. Nobody!" });
    expect(onBoard(s)).toEqual(["the big one", "the little one"]);
    expect(intents(s)).toEqual(["Swing: 4 damage and gains 2 Grit", "Jostle 6"]);
    expect(screen(s).scene.intent?.text).toBe("A drink for you: adds a temporary Sneaky Pete to your hand");
    s = end(noir, s, []);
    expect(enc(s).piles.hand.map((h) => s.run.deck[h.uid]!.card)).toContain("sneaky_pete");
    // Rule 49 (teeth, 2026-12-07): the crowd's turn of bets does nothing and shows by name.
    expect(screen(s).scene.intent).toMatchObject({ text: "Laying bets", parts: [], nothing: null });
  });

  it("The Ragman's Cart: the yard bull leans on the warehouse wall; put the picker down early and the coat is done when its beat opens, the Debtor holding the bull off", () => {
    let s = start(noir, { case: "the_ragmans_cart_act1", deck: ["jab", "snoop", "case_file", "case_file", ...ducks(11)] });
    expect(screen(s).stage.line).toMatchObject({ name: "Ragpicker", says: "Finders keepers. Dead man don't need a coat." });
    expect(screen(s).stage.waiting.map((w) => [w.cast ?? w.name, w.at])).toEqual([["the yard bull", 0.9], ["Pickpocket", 0.9]]);
    s = fell(s, 0);
    expect(enc(s).enemies.map((e) => e.enemy)).toEqual(["debtor"]);
    // Snoop [lens] and two Case Files [lens, book]: Which cart's 5 of lens or book.
    const r = act(noir, edit(s, (c) => { enc(c).turnState.spendDelta = 1; }), spendAction([2 as never, 3 as never, 4 as never]));
    expect(flatEvents(r.events).filter((e) => e.e === "stepFilled").map((e) => e["step"])).toEqual(["which_cart", "the_good_coat"]);
    expect(r.state.screen.screen).not.toBe("encounter");
  });

  it("Coffee in the Jungle: Old Tuesday's line from his fire; after asking him, the camera turns round to the lean-tos and he is out of the picture", () => {
    // Sweet Talk [lips], Case File [book], Shot of Rye [lips] and Case File [book]: the last 4 of the 5 of lips or book.
    let s = start(noir, { case: "coffee_in_the_jungle_act1", deck: ["sweet_talk", "case_file", "shot_of_rye", "case_file", ...ducks(12)] });
    expect(screen(s).stage.line).toMatchObject({ name: "Old Tuesday", says: "That's him, Sloane. He won't listen to me, but he might listen to you." });
    expect(people(s)).toEqual([["Old Tuesday", 0.07]]);
    expect(onBoard(s)).toEqual(["the_new_man", "the_road_kid", "the_new_mans_partner", "the_bindle_stiff"]);
    expect(augie(s)).toMatchObject({ at: 0.16, pose: "lips" });
    s = spendAll(edit(s, (c) => { progressSteps(enc(c).progress)[0]!.placed = 1; }), [1, 2, 3, 4]);
    expect(open(s)).toEqual(["Off his bindle"]);
    expect(screen(s).stage.place).toMatchObject({ plate: "bg/case/coffee_in_the_jungle_act1", mirror: true });
    expect(people(s)).toEqual([]);
  });
});
