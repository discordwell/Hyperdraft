// Lines the chassis printed wrongly for every game, or in one game's words for all (harness unit HT, builder C): the
// live games' asks to the harness about the shared engine's words. Each line a game needs said its own way is a word it
// states (core text/words.ts); a game that states none reads as the first game reads today, so its text digest holds.

import { describe, expect, it } from "vitest";
import type { EncounterView, GameEvent, MapView, Observation, StatusId, Words } from "@yard/core";
import { UNKNOWN_STOP, cardLabel } from "@yard/core";
import { mapLines, narrate, renderObservation } from "../src/index.ts";
import { copy, encounterObservation, euid, uid } from "./fixtures.ts";

const shaken = "shaken" as StatusId;
const player = { unit: "player" } as const;
const rat = (n: number) => ({ unit: "enemy", uid: euid(n) }) as const;

/** The hand-written fight (fixtures.ts) under words of its own, its cards renamed where `names` says. */
function fight(words: Partial<Words> = {}, names: Readonly<Record<number, string>> = {}): Observation {
  const o = copy(encounterObservation()) as Observation & { screen: EncounterView };
  const deck = o.run.deck.map((c) => (names[c.uid] === undefined ? c : { ...c, name: names[c.uid]! }));
  return { ...o, run: { ...o.run, deck }, words: { ...o.words!, ...words } };
}

const told = (events: readonly unknown[], o: Observation): string[] => narrate([{ block: "turnEnd", label: "", children: events } as never], o, copy(o));
const drawOf = (card: number): GameEvent => ({ e: "cardMoved", card: uid(card), from: "unseen", to: "hand" }) as never;

describe("one turn's draw, split by a shuffle (ask beast T7-draw-separator)", () => {
  it("keeps one separator for the turn's two draw lines", () => {
    const o = fight({}, { 1: "Hello, Everybody!", 2: "Lean on It", 3: "Surprise!", 4: "Duck" });
    const shuffle = { e: "shuffled", from: "discard", order: [1, 2, 3] } as never;
    expect(told([drawOf(2), drawOf(1), shuffle, drawOf(4), drawOf(3)], o)).toEqual([
      "You draw Lean on It; Hello, Everybody!.",
      "The discard pile is shuffled into a new draw pile of 3.",
      "You draw Duck; Surprise!.",
    ]);
    // A turn whose cards hold no comma keeps its commas; the next turn decides its own.
    const turn = { e: "turnStarted", turn: 3 } as never;
    expect(told([drawOf(2), drawOf(3), turn, drawOf(4), drawOf(1)], o)).toEqual(["You draw Lean on It, Surprise!.", "Turn 3.", "You draw Duck; Hello, Everybody!."]);
  });
});

describe("a status that ends (ask delve T5-status-zero)", () => {
  const ends = (words: Partial<Words>) => told([{ e: "status", unit: rat(1), status: shaken, delta: -1, after: 0 }, { e: "status", unit: player, status: shaken, delta: -2, after: 0 }], fight(words));
  it("is said as a state that is over where the game says so, and as the first game says it where it states none", () => {
    expect(ends({ statusEnds: "ends" })).toEqual(["Sewer Rat 1's Shaken ends.", "Your Shaken ends."]);
    expect(ends({})).toEqual(["Sewer Rat 1 has no Shaken.", "You have no Shaken."]);
  });
});

describe("a hit told by what reached health (asks delve T5-take-partial, beast T5-hit-forms)", () => {
  const hit = (amount: number, absorbed: number, taken?: number) => ({ e: "hit", source: { src: "enemy", enemy: euid(1) }, target: player, amount, absorbed, attack: true, ...(taken === undefined ? {} : { taken }) });
  const act = (events: readonly unknown[]) => ({ block: "enemyAct", label: "Sewer Rat", children: events });
  // A module says what a hit struck, by its place, beside the hit it took from.
  const struck = (h: ReturnType<typeof hit>) => ("taken" in h ? [{ e: "mech", by: "walls", ev: "struck", n: 0, told: "", about: { block: 0 } }] : []);
  const lines = (words: Partial<Words>, ...hits: ReturnType<typeof hit>[]) => {
    const o = fight({ actorLead: "name", ...words });
    return narrate([{ block: "enemyTurn", label: "", children: hits.map((h) => act([...struck(h), h])) } as never], o, copy(o));
  };

  it("says one form every time: what Block and a module took, and what you take off your health", () => {
    const w = { hits: "reached", block: "Guard", takenAfterBlock: "taken by your walls" } as const;
    // Each rat of the fixture's two acts once a turn.
    expect(lines(w, hit(16, 0, 13), hit(6, 0))).toEqual(["Sewer Rat 1 hits for 16: 13 taken by your walls, and you take 3.", "Sewer Rat 2 hits for 6 and you take 6."]);
    // A hit nothing stopped is said once where the game says so (ask delve A1-foe-hit-words).
    expect(lines({ ...w, hitOnce: true }, hit(16, 0, 13), hit(6, 0))).toEqual(["Sewer Rat 1 hits for 16: 13 taken by your walls, and you take 3.", "Sewer Rat 2 hits you for 6."]);
    expect(lines(w, hit(3, 3), hit(6, 5))).toEqual(["Sewer Rat 1 hits for 3: 3 into Guard, and you take nothing.", "Sewer Rat 2 hits for 6: 5 into Guard, and you take 1."]);
  });

  it("reads as the first game's where the game states none", () => {
    expect(lines({}, hit(16, 0, 13), hit(6, 0))).toEqual(["Sewer Rat 1: you take 16: 13 taken before Block, 0 into Block, 3 off your HP.", "Sewer Rat 2: you take 6."]);
  });

  // Ask last-train T5-car-took-words: a car takes what passes Block, and the line read "16: 11 taken before Block, 5 into
  // Block", which a player took for damage to the hero ahead of her Block. The game's words say whose the share is and
  // put it after Block (Words.takenAfterBlock), never "taken before Block".
  it("says whose a module's share is, after Block, where the game names it", () => {
    const told = lines({ hits: "reached", takenAfterBlock: "into the car it hit" }, hit(16, 5, 11), hit(6, 2, 4));
    expect(told).toEqual(["Sewer Rat 1 hits for 16: 5 into Block, 11 into the car it hit, and you take nothing.", "Sewer Rat 2 hits for 6: 2 into Block, 4 into the car it hit, and you take nothing."]);
    expect(told.join(" ")).not.toContain("before Block");
  });
});

describe("health a module takes (ask beast T4-fright-say)", () => {
  const loss = (by?: unknown) => ({ e: "hp", unit: rat(1), delta: -5, after: 0, cause: "bleeding", ...(by === undefined ? {} : { by }) });
  it("is told by the card that took it, never by an over-time status that did not", () => {
    expect(told([loss({ src: "card", card: uid(1), attack: false })], fight({ health: "nerve" }, { 1: "Surprise!" }))).toEqual(["Sewer Rat 1 loses 5 nerve to Surprise!."]);
    // With no source named: the over-time status, as before; a game with none says no status at all.
    expect(told([loss()], fight())).toEqual(["Sewer Rat 1 loses 5 to Bleeding."]);
    const none = { ...fight({ health: "nerve" }), statuses: fight().statuses!.filter((s) => s.behaviour !== "overTime") };
    expect(told([loss()], none)).toEqual(["Sewer Rat 1 loses 5 nerve."]);
  });

  // 2026-12-22: "Risen Stone loses 22 health to Risen Stone."
  it("is told as lost to nobody where the foe took it from itself", () => {
    expect(told([loss({ src: "enemy", enemy: euid(1) })], fight({ health: "nerve" }))).toEqual(["Sewer Rat 1 loses 5 nerve."]);
    expect(told([loss({ src: "enemy", enemy: euid(2) })], fight({ health: "nerve" }))).toEqual(["Sewer Rat 1 loses 5 nerve to Sewer Rat 2."]);
  });

  // 2026-12-24, a price of 6 max HP at the door of an office: "You lose 6 to Bleeding."
  it("is told as max health where that is what was paid", () => {
    expect(told([{ e: "hp", unit: player, delta: -2, after: 64, cause: "bleeding", most: 6 }], fight())).toEqual(["You lose 6 max HP."]);
  });
});

// 2026-12-22, Delve: the log had no line for the fall of a Risen Stone that splits, since the line that it drops her
// cards came right after it and was taken for a second telling of it.
describe("a module's line about a foe, beside what the chassis did to it", () => {
  const fell = [{ e: "hit", source: { src: "card", card: uid(1) }, target: rat(1), amount: 6, absorbed: 0, attack: true }, { e: "defeated", enemy: euid(1), how: "killed" }];
  const says = (about: object) => ({ e: "mech", by: "m", ev: "x", n: 1, told: "Sewer Rat 1 drops your card.", about: { foe: euid(1), own: {}, ...about } });

  it("stands with the chassis's own lines, and in their place only where it tells the same again", () => {
    const o = fight();
    expect(told([...fell, says({})], o)).toEqual([...told(fell, o), "Sewer Rat 1 drops your card."]);
    expect(told(fell, o)).toContain("Sewer Rat 1 is defeated.");
    expect(told([...fell, says({ retells: true })], o)).toEqual(["Sewer Rat 1 drops your card."]);
  });
});

describe("the run's money (ask beast T4-money-words)", () => {
  it("is named by the game's word on the run line and in the log, and a gain of nothing is not told", () => {
    // The fixture's words with no sign for money, as a game writes it that says nothing of dollars.
    const { sums: _, ...plain } = fight({ money: "prize money" }).words!;
    const o = { ...fight(), words: plain };
    expect(renderObservation(o).split("\n")[0]).toContain(", prize money 99,");
    const sums = [{ e: "gold", delta: 12, after: 111 }, { e: "gold", delta: 0, after: 111 }, { e: "gold", delta: -11, after: 100 }];
    expect(told(sums, o)).toEqual(["+12 prize money, 111 in all.", "-11 prize money, 100 in all."]);
    // Harrow's money is dollars, the sign before the number (2026-12-23).
    expect(told(sums, fight())).toEqual(["+$12, $111 in all.", "-$11, $100 in all."]);
  });
});

describe("a move the coming blow stops (ask beast T4-cage-words)", () => {
  it("says why in the game's words where its foes are not killed", () => {
    const falling = (words: Partial<Words>) => {
      const o = fight(words) as Observation & { screen: EncounterView };
      const e = o.screen.enemies[0]!;
      (o.screen as { enemies: EncounterView["enemies"] }).enemies = [{ ...e, intent: { ...e.intent!, nothing: "falls" } }, o.screen.enemies[1]!];
      return renderObservation(o).split("\n").find((l) => l.startsWith("  Sewer Rat 1"))!;
    };
    expect(falling({ outFirst: "it is shut in first" })).toContain("“Bite 2” does nothing now: it is shut in first");
    expect(falling({})).toContain("“Bite 2” does nothing now: it is gone before it can act");
  });
});

// Ask last-train T5-nothing-now-lay: a move read as changing nothing ("Hook the Back Car") was read against the train as
// it stands, and the lay riding the turn's end gave it a car to hook; a first-timer read the note as "a lay is safe".
describe("a forecast where the turn can end more than one way", () => {
  /** The fixture's fight with its first rat's move changing nothing, and the turn's end offered `ends` ways. */
  const screen = (words: Partial<Words>, ends: number) => {
    const o = fight(words) as Observation & { screen: EncounterView };
    const e = o.screen.enemies[0]!;
    (o.screen as { enemies: EncounterView["enemies"] }).enemies = [{ ...e, intent: { ...e.intent!, text: "Hook the Back Car: hooks your rear car", nothing: "noEffect" } }, o.screen.enemies[1]!];
    const end = o.legal.find((l) => l.action.t === "endTurn")!;
    const others = o.legal.filter((l) => l.action.t !== "endTurn");
    const more = Array.from({ length: ends - 1 }, (_, i) => ({ ...end, key: `endTurn:lay${i}`, action: { t: "endTurn", payload: `lay${i}` } }));
    return renderObservation({ ...o, legal: [...others, end, ...more] } as Observation).split("\n");
  };
  const rat1 = (lines: readonly string[]) => lines.find((l) => l.startsWith("  Sewer Rat 1"))!;
  const incoming = (lines: readonly string[]) => lines.find((l) => l.startsWith("Incoming:"))!;

  it("says the move does nothing only on the plain end, and Incoming holds for it, in the game's words", () => {
    const said = screen({ plainEnd: "if you lay nothing" }, 3);
    expect(rat1(said)).toContain("“Hook the Back Car: hooks your rear car” does nothing now if you lay nothing: it would change nothing");
    expect(incoming(said)).toMatch(/^Incoming: \d+, \d+ after Block if you lay nothing/);
  });

  it("says nothing more with one way to end the turn, or where the game states no words, as the first game reads", () => {
    for (const lines of [screen({ plainEnd: "if you lay nothing" }, 1), screen({}, 3)]) {
      expect(rat1(lines)).toContain("“Hook the Back Car: hooks your rear car” does nothing now: it would change nothing");
      expect(incoming(lines)).not.toContain("lay");
    }
  });
});

describe("the hidden stops the map counts (ask beast T5-unknown-passed)", () => {
  // Row 0: 0a (taken) and 0b; row 1: 1a hidden off the way, 1b known; row 2: 2a hidden ahead.
  const map: MapView = {
    stops: [
      { id: "0a", kind: "fight", row: 0, col: 0, been: "taken", says: "" },
      { id: "0b", kind: UNKNOWN_STOP, row: 0, col: 1, been: "passed", says: "" },
      { id: "1a", kind: UNKNOWN_STOP, row: 1, col: 0, says: "" },
      { id: "1b", kind: "rest", row: 1, col: 1, says: "heal 20" },
      { id: "2a", kind: UNKNOWN_STOP, row: 2, col: 0, says: "" },
    ],
    paths: [["0a", "1b"], ["0b", "1a"], ["1a", "2a"], ["1b", "2a"]],
    kinds: { fight: "Fight", rest: "Rest", [UNKNOWN_STOP]: "Unknown" },
    at: "0a",
    next: ["1b"],
    rows: 2,
    hidden: 2,
  } as never;

  it("counts only the hidden stops still ahead on a path from where the player stands", () => {
    expect(mapLines(map)).toContain("  1 stop is unknown until reached.");
    expect(mapLines({ ...map, at: "1b", stops: map.stops.map((s) => (s.id === "1b" ? { ...s, been: "taken" } : s.id === "2a" ? { ...s, kind: "fight", says: "a card" } : s)) } as never).join("\n")).not.toContain("unknown until reached");
  });
});

describe("the hero's way in (ask beast T5-wayin-case)", () => {
  it("leads with the hero's name in a capital, as a scene line does, and leaves another speaker's as written", () => {
    const at = (who: unknown, name: string) => {
      const o = fight({ hero: "the Beast" }) as Observation & { screen: EncounterView };
      (o.screen as { stage: EncounterView["stage"] }).stage = { ...o.screen.stage, line: { who, name, says: "There are moths as big as dogs." } as never };
      return renderObservation(o).split("\n").find((l) => l.includes("moths as big as dogs"));
    };
    expect(at({ by: "augie" }, "the Beast")).toBe("The Beast: “There are moths as big as dogs.”");
    expect(at({ by: "person", person: "nan" }, "the landlady")).toBe("the landlady: “There are moths as big as dogs.”");
  });
});

describe("a hidden foe whose next move the screen names (ask delve T5-hidden-incoming)", () => {
  it("is said in Incoming by its move, and the hidden-intents clause covers only the foes nothing names", () => {
    const incoming = (shown: boolean) => {
      const o = fight({ foeNumbers: "every" }) as Observation & { screen: EncounterView };
      const [a, b] = o.screen.enemies;
      const moves = { opener: ["Strike"], then: { kind: "cycle", order: ["Bite"] }, ...(shown ? { next: 0 } : {}) } as const;
      (o.screen as { enemies: EncounterView["enemies"] }).enemies = [{ ...a!, intentHidden: true, moves }, b!];
      return renderObservation(o).split("\n").find((l) => l.startsWith("Incoming:"));
    };
    expect(incoming(true)).toBe("Incoming: 3, 3 after Block; Sewer Rat 1 will Strike");
    expect(incoming(false)).toBe("Incoming: 3, 3 after Block, and what the hidden intents bring");
  });
});

describe("a foe's name through a fight (ask beast T5-foe-names)", () => {
  it("keeps its number once its twin is caged, on the Enemies list, the caged lines and the narration", () => {
    const o = fight({ foeNumbers: "twins" }) as Observation & { screen: EncounterView };
    const [a, b] = o.screen.enemies;
    (o.screen as { enemies: EncounterView["enemies"] }).enemies = [a!];
    (o.screen as { caged: EncounterView["caged"] }).caged = [{ uid: b!.uid, enemy: b!.enemy, name: b!.name, cast: null }];
    const text = renderObservation(o).split("\n");
    expect(text.filter((l) => l.startsWith("  Sewer Rat"))).toEqual([expect.stringMatching(/^ {2}Sewer Rat 1: /), "  Sewer Rat 2 is caught."]);
    expect(narrate([{ e: "hit", source: { src: "card", card: uid(1) }, target: { unit: "enemy", uid: 1 }, amount: 6, absorbed: 0, attack: true } as never], o, copy(o))).toEqual(["Sewer Rat 1 takes 6."]);
  });
});

describe("a day with one way on, gone straight on (builder B's line, harness unit HU)", () => {
  // Content `oneWay` "on" (ask delve T7-forced-day): the core goes straight on from a day whose one way is a lead, and its
  // leadGone says why. The text game said nothing of it, so a run read as a fight that began with no reason.
  const gone = (straightOn?: 120 | 132 | "one"): GameEvent => ({ e: "leadGone", lead: "l", title: "The Ice Cave", why: "followed", ...(straightOn === undefined ? {} : { straightOn }) }) as never;

  it("says why the run went straight on, in the rule's own reason", () => {
    const o = fight();
    expect(told([gone("one")], o)).toEqual(["“The Ice Cave” is the one way on today: you go straight to it."]);
    expect(told([gone(120)], o)).toEqual(["“The Ice Cave” cannot wait past today: you go straight to it."]);
    expect(told([gone(132)], o)).toEqual(["“The Ice Cave” cannot wait past today: you go straight to it."]);
  });

  it("says nothing of a lead the player chose, as before", () => {
    expect(told([gone()], fight())).toEqual([]);
  });
});

describe("the narration's words a game states (asks beast T7-relic-word, T7-health-forms, T5-close-speaker; delve A1-foe-hit-words)", () => {
  it("says a hit on a foe that nothing stopped once, in the reached form, where the game says so", () => {
    const onFoe = { e: "hit", source: { src: "player" }, target: rat(1), amount: 5, absorbed: 0, attack: true };
    expect(told([onFoe], fight({ hits: "reached", hitOnce: true }))).toEqual(["Sewer Rat 1 takes 5."]);
    expect(told([onFoe], fight({ hits: "reached" }))).toEqual(["Sewer Rat 1 is hit for 5 and it takes 5."]);
  });

  it("names a relic by the game's word for one", () => {
    const relic = { e: "relic", relic: "r1" } as never;
    const o = fight({ relic: "trophy" });
    expect(told([relic], o)[0]).toMatch(/^Trophy: /);
    expect(told([relic], fight())[0]).toMatch(/^Relic: /);
  });

  it("says what a thing loses by the game's noun for it, where its health word is a label", () => {
    const loss = { e: "hp", unit: rat(1), delta: -5, after: 0, cause: "bleeding", by: { src: "card", card: uid(1), attack: false } };
    expect(told([loss], fight({ health: "nerve left", healthLost: "nerve" }, { 1: "Surprise!" }))).toEqual(["Sewer Rat 1 loses 5 nerve to Surprise!."]);
    expect(told([loss], fight({ health: "nerve left" }, { 1: "Surprise!" }))).toEqual(["Sewer Rat 1 loses 5 nerve left to Surprise!."]);
  });

  // Regression (ask beast T4-hero-lost, 2026-12-13): a game stating what a thing loses ("nerve") and the hero's health
  // ("health") said a held door's price as "You lose 6 nerve."
  it("says the hero's loss in the hero's health word and a foe's in the game's noun for what a thing loses", () => {
    const by = { src: "card", card: uid(1), attack: false };
    const words = { health: "nerve left", healthLost: "nerve", heroHealth: "health" };
    const both = [{ e: "hp", unit: player, delta: -6, after: 60, cause: "bleeding", by }, { e: "hp", unit: rat(1), delta: -5, after: 0, cause: "bleeding", by }];
    expect(told(both, fight(words, { 1: "Hold the Door" }))).toEqual(["You lose 6 health to Hold the Door.", "Sewer Rat 1 loses 5 nerve to Hold the Door."]);
    // A game that states only what a thing loses says it of the hero too, as before.
    expect(told(both.slice(0, 1), fight({ healthLost: "nerve" }, { 1: "Hold the Door" }))).toEqual(["You lose 6 nerve to Hold the Door."]);
  });

  it("names the hero as the speaker of a case's closing line where the game says the close is the hero's", () => {
    const close = { e: "told", case: "c1", says: "I've shut his door for him, and he waved." } as never;
    expect(told([close], fight({ hero: "The Beast", toldBy: "hero" }))).toEqual(["The Beast: “I've shut his door for him, and he waved.”"]);
    expect(told([close], fight())).toEqual(["I've shut his door for him, and he waved."]);
  });
});

// Regression (ask beast T4-row-counts, 2026-12-13): the enemy row printed "Counted 1" where the game's words say the
// count adds ("Counted +1"), and would print "Starstruck 1" for a state that is on or off.
describe("a status on the text game's rows, as the game counts it", () => {
  const rowsOf = (words: Partial<Words>): [string, string] => {
    const o = fight(words) as Observation & { screen: EncounterView };
    const e = o.screen.enemies[0]!;
    (o.screen as { enemies: EncounterView["enemies"] }).enemies = [{ ...e, statuses: { ...e.statuses, [shaken]: 2 } }, ...o.screen.enemies.slice(1)];
    (o.screen as { statuses: EncounterView["statuses"] }).statuses = { ...o.screen.statuses, [shaken]: 3 };
    const text = renderObservation(o).split("\n");
    return [text.find((l) => l.startsWith("You:"))!, text.find((l) => l.startsWith("  Sewer Rat 1"))!];
  };
  it("says a status with no count by its name, one that adds as +N, and every other as the first game does", () => {
    const [you, rat1] = rowsOf({ statusCounts: { shaken: "adds" } });
    expect([you.includes("Shaken +3"), rat1.includes("Shaken +2")]).toEqual([true, true]);
    const [you0, rat0] = rowsOf({ statusCounts: { shaken: "none" } });
    expect([/Shaken(?! \d)/.test(you0), /Shaken(?! \d)/.test(rat0), rat0.includes("Shaken 2")]).toEqual([true, true, false]);
    const [youN, ratN] = rowsOf({});
    expect([youN.includes("Shaken 3"), ratN.includes("Shaken 2")]).toEqual([true, true]);
  });
});

// Regression (ask delve A1-scene-narration, 2026-12-13): a map scene's narrated line read as the hero's speech.
describe("a map scene's line on the text game", () => {
  it("prints a narrator's line plain and a speaker's with the name, as an ending's", () => {
    const map = { stops: [], paths: [], kinds: {}, at: null, next: [], rows: 0, hidden: 0, scenes: [{ id: "s", panels: [{ panel: "p", lines: [{ who: "hero", name: "Wren", says: "Your pick breaks into an old tunnel.", narrated: true }, { who: "x", name: "the old man", says: "Mind the lamp." }] }] }] };
    const o = fight({ hero: "Wren" });
    const text = renderObservation({ ...o, run: { ...o.run, map } } as never);
    expect(text).toContain("Your pick breaks into an old tunnel.");
    expect(text).not.toContain("Wren: “Your pick");
    expect(text).toContain("The old man: “Mind the lamp.”");
  });
});

describe("the text game's map and board in the game's words (asks beast T7-unknown-ahead; HU check, not held 4)", () => {
  const MAP: MapView = { stops: [{ id: "1a", kind: "fight", row: 0, col: 0, says: "a card" }, { id: "2a", kind: UNKNOWN_STOP, row: 1, col: 0, says: "" }, { id: "3a", kind: "boss", row: 2, col: 0, says: "a relic" }], paths: [["1a", "2a"], ["2a", "3a"]], kinds: { fight: "Fight", [UNKNOWN_STOP]: "Unknown", boss: "Boss" }, at: null, next: ["1a"], rows: 2, hidden: 1 } as never;
  it("says what a stop hidden on purpose may hold, where the game says it", () => {
    expect(mapLines(MAP, { unknownHolds: "a fight, a find or a person" }).at(-1)).toBe("  1 stop is unknown until reached: it may be a fight, a find or a person.");
    expect(mapLines(MAP).at(-1)).toBe("  1 stop is unknown until reached.");
    expect(mapLines(MAP, { unknownHolds: "a fight", unknownUntil: "until you come to the stop before" }).at(-1)).toBe("  1 stop is unknown until you come to the stop before: it may be a fight.");
  });

  // Regression (ask beast T4-zero-pay, 2026-12-13): the core words a fight's money in the game's own word, and the line
  // read "Fight, 0 prize money and a card" of a fight that pays no money.
  it("says no money of a stop whose tier pays none, in any money word, and money where it pays", () => {
    const pays = (gold: number) => ({ gold, relic: false, card: true, takes: [] });
    const map = (says: string, gold: number) => ({ ...MAP, stops: [{ id: "1a", kind: "fight", row: 0, col: 0, says, pays: pays(gold) }], hidden: 0 }) as never;
    const ahead = (m: MapView, w = {}) => mapLines(m, w).find((l) => l.includes("Ahead"));
    expect(ahead(map("0 prize money and a card", 0), { money: "prize money" })).toBe("  Ahead: Fight, a card.");
    expect(ahead(map("0 prize money, a trophy and a card", 0), { money: "prize money", relic: "trophy" })).toBe("  Ahead: Fight, a trophy and a card.");
    expect(ahead(map("40 prize money and a card", 40), { money: "prize money" })).toBe("  Ahead: Fight, 40 prize money and a card.");
    // The first game's words, as before: "0 gold" dropped, a lone "0 gold" kept, "40 gold" said.
    expect(ahead(map("0 gold and a card", 0))).toBe("  Ahead: Fight, a card.");
    expect(ahead(map("40 gold and a card", 40))).toBe("  Ahead: Fight, 40 gold and a card.");
  });

  // A tier's gold as a range (core `LeadPay.goldRange`, LN540): it pays nothing only when its most is 0, though its
  // middle (`gold`) is 0 for "0 to 1"; and it is said in the game's words as a flat pay is.
  it("says the money of a range that may pay 0, none of one whose most is 0, and a range in the game's words", () => {
    const map = (says: string, goldRange: { min: number; max: number }) => ({ ...MAP, stops: [{ id: "1a", kind: "fight", row: 0, col: 0, says, pays: { gold: Math.floor((goldRange.min + goldRange.max) / 2), goldRange, relic: false, card: true, takes: [] } }], hidden: 0 }) as never;
    const ahead = (m: MapView, w = {}) => mapLines(m, w).find((l) => l.includes("Ahead"));
    expect(ahead(map("0 to 1 gold and a card", { min: 0, max: 1 }))).toBe("  Ahead: Fight, 0 to 1 gold and a card.");
    expect(ahead(map("0 to 1 prize money and a card", { min: 0, max: 1 }), { money: "prize money" })).toBe("  Ahead: Fight, 0 to 1 prize money and a card.");
    expect(ahead(map("0 gold and a card", { min: 0, max: 0 }))).toBe("  Ahead: Fight, a card.");
    expect(ahead(map("10 to 20 gold, a relic and a card", { min: 10, max: 20 }), { money: "prize money", relic: "trophy" })).toBe("  Ahead: Fight, 10 to 20 prize money, a trophy and a card.");
  });
});

describe("the lead board's days ahead and its harder lead, in the game's words (HU check, not held 4)", () => {
  const lead = (title: string, harder: boolean, redPencil: boolean) => ({ lead: title, title, text: "", hints: [], routes: [], lastDay: 4, reward: "15 gold.", pays: [], cold: "it goes cold.", goesCold: { cold: "day" }, redPencil, soured: false, sameCase: [], pushedOutNext: false, ...(harder ? { harder: true } : {}) });
  const board = (words: Partial<Words>): Observation => {
    const o = fight(words);
    const screen = { view: "board", leads: [lead("The Quiet Yard", true, false), lead("Big Sal", true, true), lead("The Docks", false, false)], offDutyLeft: 0, offDutyNot: null, offDutyUsable: 0, offDutyLosers: [], restHeals: 0, mustFollow: null, noDaysOff: true, ahead: { day: 1, lastDay: 9, days: [{ day: 5, kind: "midpoint", name: "The Docks" }, { day: 9, kind: "boss", name: "The Ragman" }], people: { boss: { title: "The Ragman's Den", who: { name: "The Ragman" }, day: 9 }, midpoint: { title: "The Docks", who: null, day: 5 } } } };
    return { ...o, legal: [], screen } as never;
  };
  it("says what lies ahead and marks a lead to a harder fight where the game words them, and nothing new where it does not", () => {
    const said = renderObservation(board({ ahead: "Ahead", harderMark: "harder" }));
    expect(said).toContain("  Ahead: day 5, The Docks; day 9, The Ragman (the act's boss).");
    expect(said).toContain("  The act ends with The Ragman's Den, with The Ragman. On day 5: The Docks.");
    expect(said).toContain("  The Quiet Yard (harder)");
    expect(said).toContain("  Big Sal (hard case)");
    const plain = renderObservation(board({ ahead: undefined, harderMark: undefined } as unknown as Partial<Words>));
    expect(plain).not.toContain("Ahead:");
    expect(plain).not.toContain("(harder)");
  });
});

describe("a status's count as the game says it (asks beast T5-status-count, T7-shaken-count)", () => {
  it("says a state on or off by its name, a hit's bonus by what it adds, and a count as before where the game says nothing", () => {
    const on = { e: "status", unit: rat(1), status: shaken, delta: 1, after: 1 };
    expect(told([on], fight({ statusCounts: { shaken: "none" } }))).toEqual(["Sewer Rat 1 is Shaken."]);
    expect(told([on], fight({ statusCounts: { shaken: "adds" } }))).toEqual(["Sewer Rat 1 has Shaken +1."]);
    expect(told([on], fight())).toEqual(["Sewer Rat 1 has 1 Shaken."]);
  });
});

// Asks last-train T5-lead-id and T5-cinder-name: the narration named only what a screen before or after the step showed,
// so a lead the day went straight to read "New lead: lead_a1_heelers", and a Cinder made and gone within one step read
// "Card #20 goes on top of your draw pile".
describe("what the step's own events name", () => {
  it("names a lead the day goes straight to by its title", () => {
    const events = [
      { e: "leadArrived", lead: "lead_a1_heelers", lastDay: 5, soured: false },
      { e: "leadGone", lead: "lead_a1_heelers", title: "Heelers", why: "followed", straightOn: "one" },
    ];
    expect(told(events, fight())).toEqual(["New lead: Heelers, open until day 5.", "“Heelers” is the one way on today: you go straight to it."]);
  });

  it("names a card made and gone within the step by its kind: a copy a screen shows, else its kind in words", () => {
    const o = fight();
    const shown = o.run.deck[0]!;
    const made = (card: number, def: string) => [
      { e: "cardGained", card, def, tier: 0, lifetime: "fight" },
      { e: "cardMoved", card, from: "deck", to: "unseen", index: 0 },
    ];
    const lines = told([...made(20, "cinder"), ...made(21, shown.card)], o);
    expect(lines.join("\n")).not.toMatch(/card #2[01]/i);
    expect(lines.join("\n")).toContain("Cinder");
    expect(lines.join("\n")).toContain(cardLabel(shown));
  });
});

describe("what your next turn finds gone (Mothlight's lead, 2026-12-23: 32 said, 34 lost)", () => {
  it("is said after Incoming where it is not the hits past Block alone, at least so much where what is hidden only adds to it", () => {
    const said = (lost: number, unknown: readonly unknown[] = [], least?: true) => {
      const o = fight({ heroHealth: "health" }) as Observation & { screen: EncounterView };
      Object.assign(o.screen.incoming, { lost, unknown, least });
      return renderObservation(o).split("\n").find((l) => l.startsWith("Incoming:"));
    };
    expect([said(3), said(5), said(5, [{}], true), said(5, [{}])]).toEqual(["Incoming: 3, 3 after Block", "Incoming: 3, 3 after Block; 5 health lost by your next turn", "Incoming: 3, 3 after Block; at least 5 health lost by your next turn", "Incoming: 3, 3 after Block; 5 health lost by your next turn, as far as you can see"]);
  });
});

describe("a foe whose name is of several (Pelagic's players, 2026-12-23: \"Rattails hits for 3\")", () => {
  it("hit and are hit, and a foe of one name beside them hits", () => {
    const o = fight({ hits: "reached", hitOnce: true, actorLead: "name", foeNumbers: "twins" }) as Observation & { screen: EncounterView };
    const [a, b] = o.screen.enemies;
    (o.screen as { enemies: EncounterView["enemies"] }).enemies = [{ ...a!, name: "Rattails", several: true }, { ...b!, name: "Tiger Shark" }];
    const hit = (target: unknown, amount: number) => ({ e: "hit", target, amount, attack: true, absorbed: 0 });
    const events = ["Rattails", "Tiger Shark"].map((label) => ({ block: "enemyAct", label, children: [hit(player, 3)] }));
    const mine = [a!, b!].map((e) => hit({ unit: "enemy", uid: e.uid }, 4));
    expect(narrate([{ block: "turnEnd", label: "", children: [...events, { block: "play", label: "", children: mine }] }] as never, o, copy(o))).toEqual(["Rattails hit you for 3.", "Tiger Shark hits you for 3.", "Rattails take 4.", "Tiger Shark takes 4."]);
  });
});
