// Bible part 1 section 7, worked out by hand from the numbered rules and
// replayed through the real `step`, without the example runner. Each number
// below is the hand derivation in yard/VERIFY.md, not a copy of the example
// file; under encounter v2 (2026-12-04) Find the bottle asks 3 (the
// maintainer's ruling 3), so turns 2 and 3 are the section's new replay, and
// a lens that once filled the bottle now leaves it at 1 of 3.

import { describe, expect, it } from "vitest";
import type { CaseDef, CaseId, EnemyDef, EnemyId, Game, GameState } from "@yard/core";
import { cardUid, observe, scryShown, spendAction } from "@yard/core";
import { wave } from "../../src/dsl.ts";
import { act, caseShape, enc, end, flatEvents, noir as atOnce, play, start } from "./helpers.ts";

/**
 * The bible's own cellar, its rats alone, biting for 2, with three more of them on turn 5, so its sums by hand hold
 * whatever the game's cellar does (act1-fights.test.ts plays that one, with its candle).
 */
const noir: Game = (() => {
  const rat = atOnce.content.enemies["sewer_rat" as EnemyId]!;
  const [bite] = rat.pattern.actions;
  const pattern = { ...rat.pattern, actions: [{ ...bite, effect: [{ op: "attack", amount: 2, times: 1 }] }] } as EnemyDef["pattern"];
  const { mech: _candle, ...room } = atOnce.content.cases["wine_cellar" as CaseId]!;
  const rats = room.enemies.filter((e) => "enemy" in e && e.enemy === rat.id) as unknown as Parameters<typeof wave>[0];
  const cellar: CaseDef = { ...room, enemies: rats, waves: [wave(rats, 5)] };
  return { ...atOnce, content: { ...atOnce.content, cases: { ...atOnce.content.cases, [cellar.id]: cellar }, enemies: { ...atOnce.content.enemies, [rat.id]: { ...rat, pattern } } } };
})();

// Deck order is the stated shuffle 1, so uids are: JabA 1, DuckA 2, RoughUp 3,
// Snoop 4, Shot 5, DuckB 6, CaseFile 7, JabB 8, Gumshoe 9, SweetTalk 10.
const JabA = 1, DuckA = 2, RoughUp = 3, Snoop = 4, Shot = 5, DuckB = 6, CaseFile = 7, JabB = 8, Gumshoe = 9, SweetTalk = 10;
const DECK = ["jab", "duck", "rough_up", "snoop", "shot_of_rye", "duck", "case_file", "jab", "gumshoe", "sweet_talk"];

function cellar(stated = true): GameState {
  if (!stated) return start(noir, { case: "wine_cellar", deck: DECK, picks: [{ actor: "scene", turn: 1, action: "one_rat" }] });
  return start(noir, {
    case: "wine_cellar",
    deck: DECK,
    // Shuffle 2, at turn 3: Snoop DuckA DuckB JabA RoughUp Shot CaseFile Gumshoe SweetTalk JabB (0-based deck indices).
    shuffles: [[Snoop - 1, DuckA - 1, DuckB - 1, JabA - 1, RoughUp - 1, Shot - 1, CaseFile - 1, Gumshoe - 1, SweetTalk - 1, JabB - 1]],
    // Arrivals 1, 2, 1 are the Scene's picks for turns 1, 2 and 3.
    picks: [{ actor: "scene", turn: 1, action: "one_rat" }, { actor: "scene", turn: 2, action: "two_rats" }, { actor: "scene", turn: 3, action: "one_rat" }],
  });
}

const hand = (s: GameState) => enc(s).piles.hand.map((h) => h.uid as number);
const paired = (s: GameState) => enc(s).piles.hand.filter((h) => h.paired).map((h) => h.uid as number).sort((a, b) => a - b);
const rats = (s: GameState) => enc(s).enemies.map((e) => e.uid as number);
function view(s: GameState) {
  const o = observe(noir, s);
  if (o.screen.view !== "encounter") throw new Error("not in an encounter");
  return o.screen;
}

describe("the wine cellar by hand (section 7)", () => {
  it("start [95]: three rats show Bite 2, the Scene shows 1 rat, turn 1 draws the stated five with no pairs", () => {
    const s = cellar();
    const v = view(s);
    expect(v.enemies.map((e) => e.intent?.text)).toEqual(["Bite 2", "Bite 2", "Bite 2"]);
    expect(v.scene.intent?.text).toBe("1 Sewer Rat arrives");
    expect(v.incoming.total).toBe(6);
    expect(hand(s)).toEqual([JabA, DuckA, RoughUp, Snoop, Shot]);
    expect(paired(s)).toEqual([]);
    expect(enc(s).player.energy).toBe(3);
    expect(enc(s).player.drunk).toBe(0);
    expect(enc(s).piles.unseen).toEqual([DuckB, CaseFile, JabB, Gumshoe, SweetTalk]);
  });

  it("line C, turn 1: two kills, Rough Up's Exposed lands on nothing, lips fills step 1 and lens moves on, R3 bites 2, R4 arrives", () => {
    let s = cellar();
    s = play(noir, s, JabA, 1);
    expect(rats(s)).toEqual([2, 3]);
    s = play(noir, s, RoughUp, 2);
    expect(rats(s)).toEqual([3]);
    expect(enc(s).player.energy).toBe(0);
    const r = act(noir, s, spendAction([Snoop, Shot] as never));
    s = r.state;
    const ev = flatEvents(r.events);
    expect(ev.some((e) => e.e === "hunch")).toBe(false);
    expect(ev.some((e) => e.e === "floor")).toBe(false);
    expect(caseShape(s)).toEqual(["done", "1/3", "0/2", "0/1"]);
    expect(s.run.hp).toBe(68);
    expect(rats(s)).toEqual([3, 4]);
    // Turn 2: Drunk stays 0 (Shot was spent, rule 10), the whole draw pile is the hand.
    expect(enc(s).turn).toBe(2);
    expect(enc(s).player.drunk).toBe(0);
    expect(enc(s).player.energy).toBe(3);
    expect(hand(s)).toEqual([DuckB, CaseFile, JabB, Gumshoe, SweetTalk]);
    expect(paired(s)).toEqual([]);
    expect([...enc(s).piles.discard].sort((a, b) => a - b)).toEqual([JabA, DuckA, RoughUp, Snoop, Shot]);
    const v = view(s);
    expect(v.enemies.map((e) => e.intent?.text)).toEqual(["Bite 2", "Bite 2"]);
    expect(v.scene.intent?.text).toBe("2 Sewer Rats arrive");
    expect(v.incoming.total).toBe(4);
  });

  it("line C, turn 2: Jab B kills R3, Duck B blocks, Sweet Talk leaves R4 Shaken and standing; Case File and Gumshoe fill the bottle, a book is lost and the key moves on", () => {
    let s = cellar();
    s = play(noir, s, JabA, 1);
    s = play(noir, s, RoughUp, 2);
    s = end(noir, s, [Snoop, Shot]);
    s = play(noir, s, JabB, 3);
    expect(rats(s)).toEqual([4]);
    s = play(noir, s, DuckB);
    expect(enc(s).player.block).toBe(5);
    s = play(noir, s, SweetTalk, 4);
    expect(enc(s).enemies[0]!.statuses.shaken).toBe(2);
    expect(enc(s).player.energy).toBe(0);
    expect(view(s).enemies[0]!.intent?.text).toBe("Bite 1");
    expect(view(s).incoming.total).toBe(1);
    // Rule 180: R4 is the last rat, so killing it would bring the drain's backup in now; the screen says so.
    expect(view(s).ifCleared).toMatchObject({ then: "next", text: "3 Sewer Rats come in" });
    const r = act(noir, s, spendAction([CaseFile, Gumshoe] as never));
    const ev = flatEvents(r.events);
    // Lens, book, lens and key: no Hunch (3 kinds, rule 26). The two lenses fill step 2 (27); the book is lost (28)
    // and the key moves on to step 3 (33).
    expect(ev.some((e) => e.e === "hunch")).toBe(false);
    expect(ev.filter((e) => e.e === "symbolsLost")).toEqual([{ e: "symbolsLost", n: 1, symbols: ["book"], wilds: 0 }]);
    // Rule 65: 2 x 0.75 = 1.5, rounded down to 1, all into Block (5 to 4).
    const hit = ev.find((e) => e.e === "hit");
    expect(hit).toMatchObject({ amount: 1, absorbed: 1 });
    s = r.state;
    expect(caseShape(s)).toEqual(["done", "done", "1/2", "0/1"]);
    expect(s.run.hp).toBe(68);
    expect(rats(s)).toEqual([4, 5, 6]);
    // Turn 3 starts: Block removed, Drunk 0; the draw pile was empty, so all ten are shuffled (19).
    expect(enc(s).player.block).toBe(0);
    expect(enc(s).player.drunk).toBe(0);
    expect(enc(s).enemies[0]!.statuses.shaken).toBe(1);
    const v = view(s);
    expect(v.enemies.map((e) => e.intent?.text)).toEqual(["Bite 1", "Bite 2", "Bite 2"]);
    expect(v.scene.intent?.text).toBe("1 Sewer Rat arrives");
    expect(v.scene.tell).toBeNull();
  });

  it("line C, turn 3: the stated shuffle of ten; the Ducks pair and Jab A and Rough Up pair; a key and a boot close the case before the rats act", () => {
    let s = cellar();
    s = play(noir, s, JabA, 1);
    s = play(noir, s, RoughUp, 2);
    s = end(noir, s, [Snoop, Shot]);
    s = play(noir, s, JabB, 3);
    s = play(noir, s, DuckB);
    s = play(noir, s, SweetTalk, 4);
    s = end(noir, s, [CaseFile, Gumshoe]);
    expect(hand(s)).toEqual([Snoop, DuckA, DuckB, JabA, RoughUp]);
    expect(paired(s)).toEqual([DuckA, RoughUp, DuckB, JabA].sort((a, b) => a - b));
    const r = act(noir, s, spendAction([JabA, DuckA] as never));
    expect(flatEvents(r.events).some((e) => e.e === "hit")).toBe(false);
    s = r.state;
    expect(s.screen.screen).toBe("reward");
    expect(s.run.lastEncounter).toEqual({ case: "wine_cellar", result: "victory", way: "cracked", turns: 3 });
    // Rule 96: heal 5 capped at 70 (rule 98); 15 gold.
    expect(s.run.hp).toBe(70);
    expect(s.run.gold).toBe(114);
    if (s.screen.screen !== "reward") throw new Error("no reward");
    expect(s.screen.queue[0]?.choice).toBe("card");
    expect(s.screen.queue[0]?.options.length).toBe(3);
  });

  // Ruling 16 (2026-12-04): "symbols are held only on a turn when no open step takes any symbol at all (the open beat
  // has only its Defeat left). On any other turn a symbol no open step takes is lost, as before ruling 10."
  it("line A: drink and fight, Snoop's lens is lost with Calm her open (rule 28) and one spent card earns no Floor; no damage; 2 rats after", () => {
    let s = cellar();
    s = play(noir, s, Shot);
    expect(enc(s).player.energy).toBe(4);
    s = play(noir, s, JabA, 1);
    s = play(noir, s, RoughUp, 2);
    s = play(noir, s, DuckA);
    s = end(noir, s, [Snoop]);
    expect(caseShape(s)).toEqual(["0/1", "0/3", "0/2", "0/1"]);
    expect(enc(s).progress.held).toEqual({ symbols: [], wilds: 0 });
    expect(s.run.hp).toBe(70);
    expect(rats(s)).toEqual([3, 4]);
  });

  // Rule 29 with ruling 16: two spent cards that put nothing on the case, nothing held, earn the Floor's wild.
  it("line A2: fight and spend, Snoop's lens and Duck A's key are lost with Calm her open, so the Floor's wild calms her; 2 damage", () => {
    let s = cellar();
    s = play(noir, s, Shot);
    s = play(noir, s, JabA, 1);
    s = play(noir, s, RoughUp, 2);
    const r = act(noir, s, spendAction([DuckA, Snoop] as never));
    expect(flatEvents(r.events).filter((e) => e.e === "floor")).toEqual([{ e: "floor", wilds: 1 }]);
    s = r.state;
    expect(caseShape(s)).toEqual(["done", "0/3", "0/2", "0/1"]);
    expect(enc(s).progress.held).toEqual({ symbols: [], wilds: 0 });
    expect(s.run.hp).toBe(68);
    expect(rats(s)).toEqual([3, 4]);
  });

  it("line B: dig, scry 3 shows Duck B, Case File, Jab B; discard two; draw Case File, which draws Gumshoe and Sweet Talk; 3 rats after, the draw pile empty", () => {
    // The stated shuffles belong to line C; line B reshuffles at turn 2 with its own roll.
    let s = cellar(false);
    s = play(noir, s, Snoop);
    expect(scryShown(enc(s))).toEqual([DuckB, CaseFile, JabB]);
    s = act(noir, s, { t: "scryPlace", window: [cardUid(CaseFile)] }).state;
    expect(hand(s)).toEqual([JabA, DuckA, RoughUp, Shot, CaseFile]);
    s = play(noir, s, CaseFile);
    expect(hand(s)).toEqual([JabA, DuckA, RoughUp, Shot, Gumshoe, SweetTalk]);
    expect(enc(s).piles.window.length + enc(s).piles.unseen.length).toBe(0);
    s = play(noir, s, Shot);
    s = play(noir, s, JabA, 1);
    s = play(noir, s, DuckA);
    expect(enc(s).player.energy).toBe(0);
    s = end(noir, s, [SweetTalk, Gumshoe]);
    expect(caseShape(s)).toEqual(["done", "1/3", "0/2", "0/1"]);
    // Gumshoe's key cannot go on the bottle, and with the bottle open it is lost, not held for the door (rule 28, ruling 16).
    expect(enc(s).progress.held).toEqual({ symbols: [], wilds: 0 });
    expect(s.run.hp).toBe(70);
    expect(rats(s)).toEqual([2, 3, 4]);
  });
});
