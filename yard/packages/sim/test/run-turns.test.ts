// A run read turn by turn (src/run-turns.ts), on a game made up here: what was taken back, how long a turn took, cards left
// that could be played, turns in which nothing could be done to a foe, and the same thing again and again.

import { describe, expect, it } from "vitest";
import type { RunLogAction } from "@yard/protocol";
import type { Rules, TurnFacts, TurnsRead } from "../src/run-turns.ts";
import { TurnReader, longTurns, turnsOfLog, usualMs } from "../src/run-turns.ts";

type Card = { readonly id: number; readonly kind: "hit" | "guard" | "poison" };
/** One point of energy a card. A hit takes 3 from the foe at once, poison 2 as the turn ends, a guard nothing. A foe's intent is rolled anew each turn. */
type State = { readonly at: string; readonly fight: { readonly turn: number; readonly energy: number; readonly hand: readonly Card[]; readonly poison: number; readonly foes: readonly { readonly hp: number; readonly intent: number }[] } | null };

const cards = (...kinds: readonly Card["kind"][]): Card[] => kinds.map((kind, i) => ({ id: i + 1, kind }));
const begin = (at: string, hand: readonly Card[], hp = 30, energy = 2): State => ({ at, fight: { turn: 1, energy, hand, poison: 0, foes: [{ hp, intent: 1 }] } });

const rules: Rules<State> = {
  legal: ({ fight }) => (fight === null ? ["go"] : [...(fight.energy > 0 ? fight.hand.map((c) => `play:${c.id}`) : []), "endTurn"]),
  step: ({ at, fight }, key) => {
    if (fight === null) return null;
    const foe = fight.foes[0]!;
    if (key === "endTurn") return { at, fight: { ...fight, turn: fight.turn + 1, energy: 2, poison: 0, foes: [{ hp: foe.hp - fight.poison, intent: foe.intent + 1 }] } };
    const card = fight.hand.find((c) => key === `play:${c.id}`);
    if (card === undefined || fight.energy === 0) return null;
    const hp = foe.hp - (card.kind === "hit" ? 3 : 0);
    return { at, fight: hp <= 0 ? null : { ...fight, energy: fight.energy - 1, hand: fight.hand.filter((c) => c !== card), poison: fight.poison + (card.kind === "poison" ? 2 : 0), foes: [{ ...foe, hp }] } };
  },
  where: ({ at }) => ({ act: 1, fight: at }),
  say: ({ fight }, key) => `Play ${fight?.hand.find((c) => key === `play:${c.id}`)?.kind ?? key}`,
};

type More = Partial<Pick<RunLogAction, "ms" | "wait" | "undo" | "look">>;
type Press = string | (More & { readonly key: string });
/** Plays the presses in each fight, one after the other, and reads them. */
function read(...fights: readonly (readonly [State, ...Press[]])[]): TurnsRead {
  const reader = new TurnReader(rules);
  let n = 0;
  for (const [start, ...presses] of fights) {
    let s = start;
    for (const p of presses) {
      const entry: RunLogAction = { n: ++n, t: "act", ...(typeof p === "string" ? { key: p } : p) };
      const next = rules.step(s, entry.key);
      if (next === null) throw new Error(`refused: ${entry.key}`);
      reader.step({ entry, before: s, after: next });
      s = next;
    }
  }
  return reader.done();
}
const turnsOf = (r: TurnsRead, k: keyof TurnFacts): unknown[] => r.turns.map((t) => t[k]);

describe("a run read turn by turn", () => {
  it("tells its fights and their turns apart, one named as the last too; a turn it was left in is none of them", () => {
    const hits = cards("hit", "hit", "hit");
    const r = read([begin("Rats", hits, 6), "endTurn", "play:1", "play:2"], [begin("Rats", hits), "endTurn", "endTurn", "play:1"]);
    expect(r.turns.map(({ act, fight, nth, turn }) => [act, fight, nth, turn])).toEqual([[1, "Rats", 1, 1], [1, "Rats", 1, 2], [1, "Rats", 2, 1], [1, "Rats", 2, 2]]);
  });

  it("counts the cards left that could still be played, and none where there was nothing to pay with or a play ended the fight", () => {
    const hand = cards("hit", "guard", "hit");
    expect(turnsOf(read([begin("Rats", hand), "play:1", "endTurn"]), "left")).toEqual([2]);
    expect(turnsOf(read([begin("Rats", hand), "play:1", "play:2", "endTurn"]), "left")).toEqual([0]);
    expect(turnsOf(read([begin("Rats", hand, 3), "play:1"]), "left")).toEqual([null]);
  });

  it("finds the turns in which nothing they could do changed anything for a foe, whether or not they did it", () => {
    const moved = (...kinds: readonly Card["kind"][]) => turnsOf(read([begin("Rats", cards(...kinds)), "endTurn"]), "moved");
    // His own next intent is not something done to him.
    expect(moved("guard", "guard")).toEqual([false]);
    expect(moved()).toEqual([false]);
    expect(moved("guard", "hit")).toEqual([true]);
    // What tells only as the turn ends counts too.
    expect(moved("guard", "poison")).toEqual([true]);
    // It was open at the turn's start, though not at its end.
    expect(turnsOf(read([begin("Rats", cards("guard", "guard", "hit")), "play:1", "play:2", "endTurn"]), "moved")).toEqual([true]);
  });

  it("adds up the player's own time and what was taken back; a page left open counts as two minutes", () => {
    const r = read([begin("Rats", cards("hit", "hit")), { key: "play:1", ms: 5000, wait: 1000, undo: ["play:2", "play:1"] }, { key: "endTurn", ms: 3_600_000 }, { key: "endTurn", ms: 2000 }]);
    expect(turnsOf(r, "ms")).toEqual([124_000, 2000]);
    expect(turnsOf(r, "back")).toEqual([2, 0]);
    expect(turnsOf(read([begin("Rats", []), "endTurn"]), "ms")).toEqual([null]);
  });

  it("names a move taken back, or a thing looked at, more than three times in one turn; not a button a hand rests on", () => {
    const four = (x: string): string[] => [x, x, x, x];
    const r = read([begin("Rats", cards("hit", "guard")), { key: "play:2", undo: four("play:1"), look: [...four("tip:Weak: deals less"), ...four("tip:Undo the last card"), "tip:Block"] }, "endTurn", { key: "endTurn", undo: ["play:1", "play:1", "play:1"] }]);
    expect(r.again).toEqual([
      { what: "Play hit", how: "taken back", times: 4, at: { act: 1, fight: "Rats", nth: 1, turn: 1 } },
      { what: "Weak", how: "looked at", times: 4, at: { act: 1, fight: "Rats", nth: 1, turn: 1 } },
    ]);
  });

  it("holds a log's own words to what a page may hold", () => {
    const look = Array.from({ length: 4 }, () => "tip:<img src=x>\n# [Done](http)");
    expect(read([begin("Rats", []), { key: "endTurn", look }]).again[0]!.what).toBe("img src x Done http");
  });

  it("asks a choice that follows a turn's end nothing: what was left is what was in hand as it was ended", () => {
    // After the end, one card must be put away before the next turn begins.
    type S = State & { readonly choosing?: boolean };
    const after: Rules<S> = {
      ...rules,
      legal: (s) => (s.choosing === true ? s.fight!.hand.map((c) => `away:${c.id}`) : rules.legal(s)),
      step: (s, key) => (s.choosing === true ? { ...rules.step({ ...s, fight: { ...s.fight!, hand: s.fight!.hand.slice(1) } }, "endTurn")!, choosing: false } : key === "endTurn" ? { ...s, choosing: true } : rules.step(s, key)),
    };
    const reader = new TurnReader(after);
    let s: S = begin("Rats", cards("guard", "guard", "guard"));
    for (const [i, key] of ["play:1", "endTurn", "away:2"].entries()) {
      const next = after.step(s, key)!;
      reader.step({ entry: { t: "act", n: i + 1, key }, before: s, after: next });
      s = next;
    }
    expect(reader.done().turns).toMatchObject([{ turn: 1, left: 2, moved: false }]);
  });
});

describe("a log that cannot be played again", () => {
  const act = (n: number, key: string, more: Partial<Pick<RunLogAction, "ms" | "undo">> = {}): RunLogAction => ({ t: "act", n, key, ...more });
  it("still says of each turn how long it took and what was taken back", () => {
    const r = turnsOfLog([act(1, "play:1", { ms: 1000, undo: ["play:2"] }), act(2, "endTurn:4,9", { ms: 2000 }), act(3, "f:end", { ms: 500 }), act(4, "play:3")])!;
    expect(r.turns).toEqual([
      { act: null, fight: null, nth: 0, turn: 1, ms: 3000, back: 1, left: null, moved: null },
      { act: null, fight: null, nth: 0, turn: 2, ms: 500, back: 0, left: null, moved: null },
    ]);
  });
  it("says nothing of a game that ends its turns by another word", () => {
    expect(turnsOfLog([act(1, "work"), act(2, "bend:3")])).toBeNull();
  });
});

describe("a turn's time", () => {
  const ms = (...all: readonly (number | null)[]) => all.map((x) => ({ ms: x }));
  it("is long at three times the usual one", () => {
    const turns = ms(10, 40, 9, null, 30, 10);
    expect(usualMs(turns)).toBe(10);
    expect(longTurns(turns).map((t) => t.ms)).toEqual([40, 30]);
    expect(usualMs(ms(null))).toBeNull();
    expect(longTurns(ms(null))).toEqual([]);
  });
});
