// SCP-939 (mechanics/cage/foes/scp_939.ts): it bites him once for each Loud card he plays in a turn, and once
// more for each quiet turn running once he has been quiet for two on Hard, three on Regular, for his breath.

import { describe, expect, it } from "vitest";
import { observe } from "../../../../packages/core/src/index.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { quietFor } from "../../mechanics/cage/foes/scp_939.ts";
import { read } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, playIn } from "../helpers/foe-fight.ts";

/** The bites its sign says: how many, and what each would take, said before there is one. */
function bites(f: FoeFight): readonly [number, number] {
  const { screen } = observe(f.game, f.s);
  const part = screen.view === "encounter" ? screen.enemies[0]!.intent!.parts[0] : undefined;
  if (part?.part !== "hit") throw new Error("it shows no bite");
  return [part.hits, part.perHit];
}
const lost = (f: FoeFight): number => asShown(f).lost;

describe("SCP-939", () => {
  const f = foeFight(["scp_939"], ["surprise", "put_up_bars", "surprise"], { pile: ["duck", "duck", "duck", "duck", "duck"] });

  // Regression (two of forty beginner's runs on Hard, 2026-12-24, and a player by mouse, 2026-12-25): whoever played nothing Loud lost
  // nothing, turn after turn, so to sit still was the best play there was. Its sign says what it has for his breath before he plays a card.
  it.each([false, true])("hears him breathe once he has been quiet long enough, a bite more and a step nearer for each turn, until a Loud card covers it (Hard: %s)", (hard) => {
    let at = foeFight(["scp_939"], [], { hard, hp: 500, room: "boss_939", pile: ["surprise", "duck", "duck", "duck", "duck"] });
    const quiet: number[] = [];
    for (let turn = 1; turn <= quietFor(hard) + 3; turn++) {
      const [count, each] = bites(at);
      quiet.push(count);
      const turnEnds = asShown(at);
      expect(turnEnds.lost).toBe(count * each);
      at = turnEnds.after;
    }
    expect(quiet).toEqual([...Array.from({ length: quietFor(hard) }, () => 0), 1, 2, 3]);
    // One Loud card is within what it has for his breath already, and the turn after it hears nothing again.
    const hand = read(at.s, at.game).enc.piles.hand.map((h) => h.uid), one = hand.findIndex((uid) => read(at.s, at.game).run.deck[uid]!.card === kindId("surprise"));
    const played = playIn({ ...at, hand }, one, 0);
    expect(bites(played)).toEqual(bites(at));
    expect(bites(asShown(played).after)[0]).toBe(0);
  });
});
