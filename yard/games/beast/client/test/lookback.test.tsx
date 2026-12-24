// "Why did I lose?" on this game's own fights (packages/lookback, 2026-12-24): a fight lost by one planted blunder, bars
// kept in the hand while the cage bursts, is told as that turn and that card; and every kind of step the engine names on
// the page has its words.

import { describe, expect, it } from "vitest";
import { lostBeforeAnUpdate, lostOnPurpose } from "../../../../packages/lookback/test/lost-on-purpose.ts";
import { startOf, turnsOf } from "../../../../packages/lookback/src/fight.ts";
import type { CardId, GameState } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import type { ActionKey } from "../../../../packages/shell/src/engine.ts";
import { game } from "../../content/index.ts";
import { STARTER, kindId } from "../../mechanics/cage/cards.ts";
import { clientWith } from "../index.tsx";
import { DRESS } from "../dress.tsx";
import { rules, words } from "../lookback.worker.ts";

const client = clientWith(DRESS);
const on = lostOnPurpose(rules, words);

/** Act 1's fights with ten health left, the first deck with a bar more, on one shuffle after another. */
function* fights(): Generator<GameState> {
  const deck = [...STARTER, "steel_bars" as const].map((k) => ({ card: kindId(k) as CardId, upgraded: false, tier: 0 }));
  for (const seed of [77, 78, 79, 80])
    for (const c of Object.values(game.content.cases).filter((x) => x.act === 1 && x.tier !== "boss")) yield encounterState(game, { caseId: c.id, difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 10 }, seed);
}

describe("a lost fight looked back at", () => {
  it("names the turn the bars stayed in the hand while the cage burst, counts both ways and shows them", async () => {
    const p = on.planted(fights(), "kept", (card) => /bars/i.test(card)), all = await on.told(p.fight), t = all.at(-1)!;
    expect(t.end).toBe("found");
    expect(t.lines.length).toBeLessThanOrEqual(4);
    expect(t.lines[0]).toContain(`Turn ${p.turn.n}. `);
    expect(t.lines.slice(0, 2).join(" ")).toContain(p.card);
    const { state, ways } = t.show!;
    expect(state).toEqual(startOf(turnsOf(rules, p.fight)!.find((x) => x.n === p.turn.n)!));
    expect(ways).toHaveLength(2);
  });
});

// Every kind of step the engine gives a name on the page that the shared words cannot turn into what was done.
describe("the words for a step", () => {
  it.each([
    ["End turn: shut the door on two", "shut the door on two"],
    ["End turn: hold the door (take 28)", "held the door for 28 health"],
    ["End turn: hold the door", "held the door"],
    ["End turn: the cage bursts (3 get out)", "let the cage burst"],
    ["End turn: the bars give (it hits for 15)", "let the bars give"],
    ["End turn: the bars hold (3 break)", "ended the turn"],
    ["Put in the box Louder!+", "put Louder!+ in the box"],
    ["Put on top Louder!", "put Louder! on top of the draw pile"],
    ["Scry: keep Double Take, Creepy Mask; discard Duck", "kept Double Take, Creepy Mask on top of the draw pile, in this order"],
    ["Scry: discard Duck", "discarded Duck"],
  ])("%s", (name, did) => expect(words.step!("x" as ActionKey, name)!.did).toBe(did));

  it("leaves a card played and a plain end of the turn to the shared words", () => {
    for (const name of ["Play Duck", "Play Surprise on Floodlight Moth 2", "End turn"]) expect(words.step!("x" as ActionKey, name)).toBeNull();
  });
});

it("a run lost before an update can still be asked about after it", () => {
  const fight = lostBeforeAnUpdate(client, (keys) => keys.find((k) => /^endTurn/.test(k)));
  expect(fight).toMatchObject({ lost: true, whole: true });
});
it("the client has the worker the button asks", () => expect(client.lookback).toBeTypeOf("function"));
