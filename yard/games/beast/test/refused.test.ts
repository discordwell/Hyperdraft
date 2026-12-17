// A card the cage refuses, played on the pack through the engine (cage.picks' edge: a card that is used up and would do
// nothing at all is refused, so it is not spent for nothing).
//
// Regression (A1 r1, the verifier's finding 1): Go Viral's better face is quiet and only doubles the Hype, and it could
// be played at no Hype: used up for nothing, where Squeeze In on an empty cage is refused for that reason.
//
// Regression (A1 r2, the verifier's finding 1): the refusal read Go Viral's quiet face alone, so three more states spent a
// card for nothing: Make Some Noise!'s quiet face with its power already down, its base face (Loud 1) so under Indoor
// Voice, and Go Viral's base face (Loud 1) at no Hype under Indoor Voice.

import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "../../../packages/core/src/index.ts";
import { caseId, legalActions, step } from "../../../packages/core/src/index.ts";
import { cannotPlay } from "../../../packages/core/src/engine/encounter.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../content/index.ts";
import { PREFIX, trophyId } from "../content/keys.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { STARTER, kindId } from "../mechanics/cage/cards.ts";
import { REFUSED } from "../mechanics/cage/words.ts";
import type { CageState, TrophyKey } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";
import { edit, read } from "./helpers/cage-fixture.ts";

/** Three Hall Moths, the starter and one card of a kind at the face given, that card in hand, the cage changed, the trophies held. */
function withCard(kind: KindKey, upgraded: boolean, change: (c: CageState) => void, trophies: readonly TrophyKey[] = []): { readonly s: GameState; readonly uid: CardUid } {
  const deck = [...STARTER.map((k) => ({ card: kindId(k), upgraded: false })), { card: kindId(kind), upgraded, tier: upgraded ? 1 : 0 }];
  const s0 = encounterState(pack, { caseId: caseId(`${PREFIX}moths`), difficulty: "regular", soured: false, deck, relics: trophies.map(trophyId), flags: [], hp: 70 }, 1);
  const uid = (Object.keys(s0.run.deck).map(Number) as CardUid[]).find((u) => s0.run.deck[u]!.card === kindId(kind))!;
  const s = edit(
    s0,
    (es, c) => {
      const p = es.enc.piles;
      for (const pile of [p.unseen, p.discard, p.window] as CardUid[][]) {
        const i = pile.indexOf(uid);
        if (i >= 0) pile.splice(i, 1);
      }
      if (!p.hand.some((h) => h.uid === uid)) p.hand.push({ uid, paired: false });
      change(c);
    },
    pack,
  );
  return { s, uid };
}

/** Go Viral at the face given, at a Hype, the trophies held. */
const withViral = (upgraded: boolean, hype: number, trophies: readonly TrophyKey[] = []) =>
  withCard("go_viral", upgraded, (c) => void (c.hype = hype), trophies);

/** Make Some Noise! at the face given, its power already down or not, the trophies held. */
const withNoise = (upgraded: boolean, down: boolean, trophies: readonly TrophyKey[] = []) =>
  withCard("make_noise", upgraded, (c) => void (c.powers.amp = down), trophies);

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

describe("a used-up card is refused by what it would do, not by its printed words", () => {
  it("Make Some Noise!'s quiet face is refused with its power already down, and plays while it is not", () => {
    const down = withNoise(true, true);
    expect(playable(down.s, down.uid)).toBe(false);
    expect(why(down.s, down.uid)).toBe(REFUSED.powerDown(false));
    const up = withNoise(true, false);
    expect(playable(up.s, up.uid)).toBe(true);
  });

  it("Make Some Noise!'s base face, Loud 1, with its power down: refused under Indoor Voice, played for its noise without it", () => {
    const quietened = withNoise(false, true, ["indoor"]);
    expect(playable(quietened.s, quietened.uid)).toBe(false);
    expect(why(quietened.s, quietened.uid)).toBe(REFUSED.powerDown(true));
    const heard = withNoise(false, true);
    expect(playable(heard.s, heard.uid)).toBe(true);
  });

  it("Go Viral's base face, Loud 1, at no Hype: refused under Indoor Voice, with both reasons", () => {
    const quietened = withViral(false, 0, ["indoor"]);
    expect(playable(quietened.s, quietened.uid)).toBe(false);
    expect(why(quietened.s, quietened.uid)).toBe(REFUSED.hypeNone(true));
  });

  it("a quiet card with nothing else to do still plays while The Stick of Chalk's Fright waits for the next card", () => {
    const chalked = withCard("make_noise", true, (c) => {
      c.powers.amp = true;
      c.chalk.ready = 3;
    }, ["chalk"]);
    expect(playable(chalked.s, chalked.uid)).toBe(true);
  });

  it("an aimed used-up card is never refused by the room for what it would do to its thing", () => {
    const prize = withCard("prize", true, () => undefined);
    expect(why(prize.s, prize.uid)).toBeNull();
  });
});
