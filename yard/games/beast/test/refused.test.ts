// A card the cage refuses, played on the pack through the engine (cage.picks' edge: a card that is used up and would do
// nothing at all is refused, so it is not spent for nothing).
//
// Regression (A1 r1, the verifier's finding 1): Go Viral's better face is quiet and only doubles the Hype, and it could
// be played at no Hype: used up for nothing, where Squeeze In on an empty cage is refused for that reason.

import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "../../../packages/core/src/index.ts";
import { caseId, legalActions, step } from "../../../packages/core/src/index.ts";
import { cannotPlay } from "../../../packages/core/src/engine/encounter.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../content/index.ts";
import { PREFIX } from "../content/keys.ts";
import { STARTER, kindId } from "../mechanics/cage/cards.ts";
import type { CageState } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";
import { edit, read } from "./helpers/cage-fixture.ts";

/** Three Hall Moths, the starter and one Go Viral at the face given, Go Viral in hand, at a Hype. */
function withViral(upgraded: boolean, hype: number): { readonly s: GameState; readonly uid: CardUid } {
  const deck = [...STARTER.map((k) => ({ card: kindId(k), upgraded: false })), { card: kindId("go_viral"), upgraded, tier: upgraded ? 1 : 0 }];
  const s0 = encounterState(pack, { caseId: caseId(`${PREFIX}moths`), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, 1);
  const uid = (Object.keys(s0.run.deck).map(Number) as CardUid[]).find((u) => s0.run.deck[u]!.card === kindId("go_viral"))!;
  const s = edit(
    s0,
    (es, c) => {
      const p = es.enc.piles;
      for (const pile of [p.unseen, p.discard, p.window] as CardUid[][]) {
        const i = pile.indexOf(uid);
        if (i >= 0) pile.splice(i, 1);
      }
      if (!p.hand.some((h) => h.uid === uid)) p.hand.push({ uid, paired: false });
      c.hype = hype;
    },
    pack,
  );
  return { s, uid };
}

const playable = (s: GameState, uid: CardUid): boolean => legalActions(pack, s).some((l) => l.key === `play:${uid}`);
const why = (s: GameState, uid: CardUid): string | null => cannotPlay(read(s, pack), uid);

describe("a used-up card that would do nothing at all is refused", () => {
  it("Go Viral's quiet better face is refused at no Hype, with the reason", () => {
    const { s, uid } = withViral(true, 0);
    expect(playable(s, uid)).toBe(false);
    expect(why(s, uid)).toBe("you have no Hype to double");
  });

  it("with Hype it plays and doubles it; its base face, Loud 1, plays at no Hype for its noise", () => {
    const some = withViral(true, 3);
    expect(playable(some.s, some.uid)).toBe(true);
    const r = step(pack, some.s, { t: "play", card: some.uid, target: null });
    if (!r.ok) throw new Error("Go Viral was refused");
    expect((read(r.state, pack).enc.mech![CAGE] as unknown as CageState).hype).toBe(6);
    const base = withViral(false, 0);
    expect(playable(base.s, base.uid)).toBe(true);
  });
});
