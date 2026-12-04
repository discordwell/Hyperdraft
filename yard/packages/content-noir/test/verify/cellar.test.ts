// Bible part 1 section 7, worked out by hand from the numbered rules and
// replayed through the real `step`, without the example runner. Each number
// below is the hand derivation in yard/VERIFY.md, not a copy of the example file.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { observe, scriedCard } from "@yard/core";
import { act, caseShape, enc, end, flatEvents, noir, play, start } from "./helpers.ts";

// Deck order is the stated shuffle 1, so uids are: JabA 1, DuckA 2, RoughUp 3,
// Snoop 4, Shot 5, DuckB 6, CaseFile 7, JabB 8, Gumshoe 9, SweetTalk 10.
const JabA = 1, DuckA = 2, RoughUp = 3, Snoop = 4, Shot = 5, DuckB = 6, CaseFile = 7, JabB = 8, Gumshoe = 9, SweetTalk = 10;
const DECK = ["jab", "duck", "rough_up", "snoop", "shot_of_rye", "duck", "case_file", "jab", "gumshoe", "sweet_talk"];

function cellar(stated = true): GameState {
  if (!stated) return start(noir, { case: "wine_cellar", deck: DECK, picks: [{ actor: "scene", turn: 1, action: "one_rat" }] });
  return start(noir, {
    case: "wine_cellar",
    deck: DECK,
    // Shuffle 2: Shot DuckA Snoop JabA RoughUp; shuffle 3: SweetTalk DuckB CaseFile Gumshoe JabB Shot DuckA (0-based deck indices).
    shuffles: [[Shot - 1, DuckA - 1, Snoop - 1, JabA - 1, RoughUp - 1], [SweetTalk - 1, DuckB - 1, CaseFile - 1, Gumshoe - 1, JabB - 1, Shot - 1, DuckA - 1]],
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
    const r = act(noir, s, { t: "endTurn", spend: [Snoop, Shot] as never, optionalFirst: false });
    s = r.state;
    const ev = flatEvents(r.events);
    expect(ev.some((e) => e.e === "hunch")).toBe(false);
    expect(ev.some((e) => e.e === "floor")).toBe(false);
    expect(caseShape(s)).toEqual(["done", "1/2", "0/2", "0/1"]);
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

  it("line C, turn 2: Case File reshuffles without itself, Shot pairs with Sweet Talk, Shaken makes R4 bite 1 into Block 5", () => {
    let s = cellar();
    s = play(noir, s, JabA, 1);
    s = play(noir, s, RoughUp, 2);
    s = end(noir, s, [Snoop, Shot]);
    const cf = act(noir, s, { t: "play", card: CaseFile as never, target: null });
    // Rule 16: Case File is still resolving, so the shuffled pile is the other five.
    expect(flatEvents(cf.events).find((e) => e.e === "shuffled")).toMatchObject({ order: [Shot, DuckA, Snoop, JabA, RoughUp] });
    s = cf.state;
    expect(enc(s).piles.discard).toEqual([CaseFile]);
    expect(hand(s)).toEqual([DuckB, JabB, Gumshoe, SweetTalk, Shot, DuckA]);
    expect(paired(s)).toEqual([Shot, SweetTalk]);
    expect(enc(s).player.energy).toBe(2);
    s = play(noir, s, Shot);
    expect(enc(s).player.energy).toBe(3);
    expect(enc(s).player.drunk).toBe(1);
    s = play(noir, s, JabB, 3);
    expect(rats(s)).toEqual([4]);
    s = play(noir, s, DuckA);
    expect(enc(s).player.block).toBe(5);
    s = play(noir, s, SweetTalk, 4);
    expect(enc(s).enemies[0]!.statuses.shaken).toBe(2);
    expect(enc(s).player.energy).toBe(0);
    expect(view(s).enemies[0]!.intent?.text).toBe("Bite 1");
    expect(view(s).incoming.total).toBe(1);
    // Spend limit 2 (rule 23): Drunk 1 is under the free line, and Drunk never touches the spend limit (rule 165).
    const r = act(noir, s, { t: "endTurn", spend: [DuckB, Gumshoe] as never, optionalFirst: false });
    const ev = flatEvents(r.events);
    // Rule 65: 2 x 0.75 = 1.5, rounded down to 1, all into Block (5 to 4).
    const hit = ev.find((e) => e.e === "hit");
    expect(hit).toMatchObject({ amount: 1, absorbed: 1 });
    const blockAfterHit = ev.filter((e) => e.e === "block" && (e["unit"] as { unit: string }).unit === "player");
    expect(blockAfterHit[0]).toMatchObject({ after: 4 });
    s = r.state;
    expect(caseShape(s)).toEqual(["done", "done", "done", "0/1"]);
    expect(s.run.hp).toBe(68);
    expect(rats(s)).toEqual([4, 5, 6]);
    // Turn 3 starts: Block removed, Drunk 1 -> 0.
    expect(enc(s).player.block).toBe(0);
    expect(enc(s).player.drunk).toBe(0);
    expect(enc(s).enemies[0]!.statuses.shaken).toBe(1);
    const v = view(s);
    expect(v.enemies.map((e) => e.intent?.text)).toEqual(["Bite 1", "Bite 2", "Bite 2"]);
    expect(v.scene.intent?.text).toBe("1 Sewer Rat arrives");
  });

  it("line C, turn 3: three cards from the pile, then the stated shuffle; Jab A and Rough Up pair; Sweet Talk's lips closes the case before the rats act", () => {
    let s = cellar();
    s = play(noir, s, JabA, 1);
    s = play(noir, s, RoughUp, 2);
    s = end(noir, s, [Snoop, Shot]);
    s = play(noir, s, CaseFile);
    s = play(noir, s, Shot);
    s = play(noir, s, JabB, 3);
    s = play(noir, s, DuckA);
    s = play(noir, s, SweetTalk, 4);
    s = end(noir, s, [DuckB, Gumshoe]);
    expect(hand(s)).toEqual([Snoop, JabA, RoughUp, SweetTalk, DuckB]);
    expect(paired(s)).toEqual([JabA, RoughUp]);
    const r = act(noir, s, { t: "endTurn", spend: [SweetTalk] as never, optionalFirst: false });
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

  it("line A: drink and fight, Snoop's lens is lost and one spent card earns no Floor; no damage; 2 rats after", () => {
    let s = cellar();
    s = play(noir, s, Shot);
    expect(enc(s).player.energy).toBe(4);
    s = play(noir, s, JabA, 1);
    s = play(noir, s, RoughUp, 2);
    s = play(noir, s, DuckA);
    s = end(noir, s, [Snoop]);
    expect(caseShape(s)).toEqual(["0/1", "0/2", "0/2", "0/1"]);
    expect(s.run.hp).toBe(70);
    expect(rats(s)).toEqual([3, 4]);
  });

  it("line A2: fight and Floor, Snoop and Duck A fit nothing, so the Floor's wild fills step 1; 2 damage", () => {
    let s = cellar();
    s = play(noir, s, Shot);
    s = play(noir, s, JabA, 1);
    s = play(noir, s, RoughUp, 2);
    const r = act(noir, s, { t: "endTurn", spend: [DuckA, Snoop] as never, optionalFirst: false });
    expect(flatEvents(r.events).some((e) => e.e === "floor")).toBe(true);
    s = r.state;
    expect(caseShape(s)).toEqual(["done", "0/2", "0/2", "0/1"]);
    expect(s.run.hp).toBe(68);
    expect(rats(s)).toEqual([3, 4]);
  });

  it("line B: dig, scry 3 shows Duck B, Case File, Jab B; discard two; draw Case File, which draws Gumshoe and Sweet Talk; 3 rats after, the draw pile empty", () => {
    // The stated shuffles belong to line C; line B reshuffles at turn 2 with its own roll.
    let s = cellar(false);
    s = play(noir, s, Snoop);
    expect(scriedCard(enc(s))).toBe(DuckB);
    s = act(noir, s, { t: "scryPlace", at: "discard" }).state;
    expect(scriedCard(enc(s))).toBe(CaseFile);
    s = act(noir, s, { t: "scryPlace", at: 0 }).state;
    expect(scriedCard(enc(s))).toBe(JabB);
    s = act(noir, s, { t: "scryPlace", at: "discard" }).state;
    expect(hand(s)).toEqual([JabA, DuckA, RoughUp, Shot, CaseFile]);
    s = play(noir, s, CaseFile);
    expect(hand(s)).toEqual([JabA, DuckA, RoughUp, Shot, Gumshoe, SweetTalk]);
    expect(enc(s).piles.window.length + enc(s).piles.unseen.length).toBe(0);
    s = play(noir, s, Shot);
    s = play(noir, s, JabA, 1);
    s = play(noir, s, DuckA);
    expect(enc(s).player.energy).toBe(0);
    s = end(noir, s, [SweetTalk, Gumshoe]);
    expect(caseShape(s)).toEqual(["done", "1/2", "0/2", "0/1"]);
    expect(s.run.hp).toBe(70);
    expect(rats(s)).toEqual([2, 3, 4]);
  });
});
