// The Turn family's cards (the cards round's Part 2a, 2026-12-22), each played in a fight at both its faces and the board
// read: what counts this turn and this hand (Found You!, Jump Scare, Extra! Extra!, Lean on It, Cold Spot, Wait For It),
// what comes with the next turn (Steel Bars, Take Cover), who leaves him alone (Cardboard Box), and the hand traded in
// (New Plan).

import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "../../../../packages/core/src/index.ts";
import { hesitate } from "../../../../packages/core/src/index.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { boxed } from "../../mechanics/cage/box.ts";
import type { Entry } from "../helpers/cage-fixture.ts";
import { act, edit, endTurn, fightOf, inHand, play, read, thingAt, toHand } from "../helpers/cage-fixture.ts";

/** A fight with these cards in his hand, in this order, over a deck of quiet cards that do nothing here. */
function fight(hand: readonly Entry[], room = "eyes"): GameState {
  const s = fightOf(room, [...hand, ...Array.from({ length: 12 }, (): Entry => "mic_drop")]);
  return edit(s, (es) => {
    const p = es.enc.piles;
    for (const h of p.hand.splice(0)) p.unseen.push(h.uid);
    for (const uid of [...p.unseen].filter((u) => u <= hand.length)) toHand(es, uid);
    p.hand.sort((a, b) => a.uid - b.uid);
  });
}
/** Plays the first card of a kind in his hand. */
const cast = (s: GameState, k: KindKey, at: number | null = null): GameState => play(s, inHand(s, k)[0]!, at === null ? null : thingAt(s, at)).state;
/** The things make no move this turn. */
const quiet = (s: GameState): GameState => edit(s, (es) => es.enc.enemies.forEach((e) => hesitate(es, e.uid)));

const choose = (s: GameState, card: CardUid): GameState => act(s, `chooseCard:${card}`).state;

// Wait For It's hand waits in it from the turn's end to the next one's start. A fight saved while Cardboard Box still put
// cards by (until 2026-12-24) holds one in it during his turn, and goes on.
describe("a card in the box", () => {

  it("a fight saved as he picked one for it goes on: the card goes in, and comes back with the next turn", () => {
    const s = fight(["read_rules", "jump_scare"]);
    const asked = edit(cast(s, "read_rules"), (es) => {
      const choice = es.enc.pending!.choice as { by: { id: string; ev: string } };
      choice.by = { ...choice.by, ev: "box" };
    });
    const card = inHand(asked, "jump_scare")[0]!;
    const on = (t: GameState): GameState => choose(JSON.parse(JSON.stringify(t)) as GameState, card);
    expect(boxed(read(on(asked)))).toEqual([card]);
    const next = endTurn(quiet(on(asked)), "press").state;
    expect(read(next).enc.piles.hand.map((h) => h.uid)).toContain(card);
  });
});
