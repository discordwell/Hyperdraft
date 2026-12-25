// A run read turn by turn (src/run-turns.ts), on a game made up here: what was taken back, how long a turn took, cards left
// that could be played, turns in which nothing could be done to a foe, and the same thing again and again.

import { describe, expect, it } from "vitest";
import type { RunLogAction } from "@yard/protocol";
import type { Rules, TurnFacts, TurnsRead } from "../src/run-turns.ts";
import { TurnReader } from "../src/run-turns.ts";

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
  // 2026-12-24: a turn that ended the fight was told as one with cards left unplayed.
  it("counts the cards left that could still be played, and none where there was nothing to pay with or a play ended the fight", () => {
    const hand = cards("hit", "guard", "hit");
    expect(turnsOf(read([begin("Rats", hand), "play:1", "endTurn"]), "left")).toEqual([2]);
    expect(turnsOf(read([begin("Rats", hand), "play:1", "play:2", "endTurn"]), "left")).toEqual([0]);
    expect(turnsOf(read([begin("Rats", hand, 3), "play:1"]), "left")).toEqual([null]);
  });

  // 2026-12-24 (BRIEF 5.13): a foe's own next intent was told as something done to him.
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
});

