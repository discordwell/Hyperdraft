// SCP-939 (mechanics/cage/foes/scp_939.ts): it bites him once for each Loud card he plays in a turn, and from turn 12 once
// more each turn, for his breath.

import { describe, expect, it } from "vitest";
import { observe } from "../../../../packages/core/src/index.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { BREATH_FROM } from "../../mechanics/cage/foes/scp_939.ts";
import { read } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, moveOf, playIn } from "../helpers/foe-fight.ts";

/** The bites its sign says: how many, and what each would take, said before there is one. */
function bites(f: FoeFight): readonly [number, number] {
  const { screen } = observe(f.game, f.s);
  const part = screen.view === "encounter" ? screen.enemies[0]!.intent!.parts[0] : undefined;
  if (part?.part !== "hit") throw new Error("it shows no bite");
  return [part.hits, part.perHit];
}
const lost = (f: FoeFight): number => asShown(f).lost;
const [LOUD, QUIET, AGAIN] = [0, 1, 2];

describe("SCP-939", () => {
  const f = foeFight(["scp_939"], ["surprise", "put_up_bars", "surprise"], { pile: ["duck", "duck", "duck", "duck", "duck"] });

  it("counts a bite for each Loud card as it is played, and none for a quiet one", () => {
    const each = bites(f)[1];
    expect(each).toBeGreaterThan(0);
    const [quiet, once] = [playIn(f, QUIET), playIn(f, LOUD, 0)];
    const twice = playIn(once, AGAIN, 0);
    expect([f, quiet, once, twice].map(bites)).toEqual([[0, each], [0, each], [1, each], [2, each]]);
    expect([f, quiet, once, twice].map(lost)).toEqual([0, 0, each, 2 * each]);
    expect(moveOf(twice, 0)).toBe(`Follow Your Voice ${each}x2 (once for each Loud card you play this turn)`);
  });

  it("starts from none again the turn after", () => {
    const next = asShown(playIn(f, LOUD, 0)).after;
    expect([bites(next)[0], lost(next)]).toEqual([0, 0]);
  });

  it("does not hear a card whose noise Indoor Voice takes away", () => {
    const g = playIn(foeFight(["scp_939"], ["surprise", "jump_scare"], { trophies: ["indoor"] }), LOUD, 0);
    expect([bites(g)[0], bites(playIn(g, 1, 0))[0]]).toEqual([0, 1]);
  });

  it("bites as often on Hard, and as hard", () => {
    const g = foeFight(["scp_939"], ["surprise"], { hard: true, room: "boss_939" });
    expect(bites(playIn(g, 0, 0))).toEqual([1, bites(f)[1]]);
  });

  it("hears him from inside the cage, and bites for it if the cage bursts", () => {
    const g = foeFight([{ key: "scp_939", in: true }], ["hello"], { bars: 4 });
    const heard = playIn(g, 0);
    expect([bites(g)[0], bites(heard)[0]]).toEqual([0, 1]);
    expect(asShown(heard).lost).toBeGreaterThan(asShown(g).lost);
  });

  // Regression (2026-12-24, two of forty beginner's runs on Hard): whoever played nothing Loud lost nothing, turn after turn,
  // and stood before it for more than a hundred of them. As asked: "From turn 12 it hears you breathe: one bite more each turn."
  it.each([false, true])("hears him breathe from turn 12, one bite more each turn, on its sign before he plays a card (Hard: %s)", (hard) => {
    let at = foeFight(["scp_939"], [], { hard, hp: 500, room: "boss_939", pile: ["surprise", "duck", "duck", "duck", "duck"] });
    const quiet: number[] = [], loud: number[] = [];
    for (let turn = 1; turn <= 15; turn++) {
      const [count, each] = bites(at);
      quiet.push(count);
      if (turn > 1) {
        // His five cards are his hand each turn: the one that is Loud is one bite more, whatever his breath brings.
        const hand = read(at.s, at.game).enc.piles.hand.map((h) => h.uid), one = hand.findIndex((uid) => read(at.s, at.game).run.deck[uid]!.card === kindId("surprise"));
        const played = playIn({ ...at, hand }, one, 0);
        loud.push(bites(played)[0] - count);
        expect(lost(played)).toBe(bites(played)[0] * each);
      }
      // What the sign says and the health the page says are what he loses (`asShown`).
      const turnEnds = asShown(at);
      expect(turnEnds.lost).toBe(count * each);
      at = turnEnds.after;
    }
    expect(quiet).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 4]);
    expect(new Set(loud)).toEqual(new Set([1]));
  });

  it("says in the text game how many of its bites are for his breath", () => {
    let f = foeFight(["scp_939"], [], { hp: 500 });
    for (let turn = 1; turn <= BREATH_FROM; turn++) f = asShown(f).after;
    expect(moveOf(f, 0)).toMatch(/x2 \(once for each Loud card you play this turn; 2 for your breath\)$/);
  });
});
