// A card the cage refuses, played on the pack through the engine (cage.picks' edge: a card that is used up and would do
// nothing at all is refused, so it is not spent for nothing).
//
// Regression (A1 r1, the verifier's finding 1): Go Viral's better face is quiet and only doubles the Hype, and it could
// be played at no Hype: used up for nothing, where Squeeze In on an empty cage is refused for that reason.
//
// Regression (A1 r2, the verifier's finding 1): the refusal read Go Viral's quiet face alone, so three more states spent a
// card for nothing: Make Some Noise!'s quiet face with its power already down, its base face (Loud 1) so under Indoor
// Voice, and Go Viral's base face (Loud 1) at no Hype under Indoor Voice. A3 r1: a power's second copy now counts (F4).

import { describe, expect, it } from "vitest";
import type { ActionCardDef, CardId, CardUid, Game, GameState, Op } from "../../../packages/core/src/index.ts";
import { cardId, caseId, legalActions, step } from "../../../packages/core/src/index.ts";
import { cannotPlay } from "../../../packages/core/src/engine/encounter.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../content/index.ts";
import { PREFIX, trophyId } from "../content/keys.ts";
import { STARTER, kindId } from "../mechanics/cage/cards.ts";
import { REFUSED } from "../mechanics/cage/words.ts";
import type { CageState, TrophyKey } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";
import { edit, read } from "./helpers/cage-fixture.ts";

/**
 * A3 r1: the pool made Go Viral a card that comes round (B1) and every power count its copies (the fixer's F4), so the
 * regressions' cards are the probe's faces as test cards of their own, in a copy of the pack: the rule they hold is the
 * cage's (index.ts `spentForNothing`), whatever card carries the faces.
 */
const VIRAL_ID = cardId(`${PREFIX}test_viral`);
const POWER_ID = cardId(`${PREFIX}test_power`);
const cageOp = (ev: string, n = 0): Op => ({ op: "mech", id: CAGE, ev, n }) as Op;
/** The probe's Go Viral: used up, Hype doubled, Loud 1 at its base face, quiet at its better. */
const VIRAL: ActionCardDef = { ...(pack.content.cards[kindId("hype_man")] as ActionCardDef), id: VIRAL_ID, name: "Test Viral", base: { cost: 0, keywords: ["exhaust"], effect: [cageOp("doubleHype"), cageOp("loud", 1)] }, upgraded: { cost: 0, keywords: ["exhaust"], effect: [cageOp("doubleHype"), cageOp("loud", 0)] } };
/** The probe's Make Some Noise!: a power down for the fight, Loud 1 at its base face, quiet at its better. */
const POWER: ActionCardDef = { ...(pack.content.cards[kindId("hype_man")] as ActionCardDef), id: POWER_ID, name: "Test Power", base: { cost: 0, keywords: ["exhaust"], effect: [cageOp("amp"), cageOp("loud", 1)] }, upgraded: { cost: 0, keywords: ["exhaust"], effect: [cageOp("amp"), cageOp("loud", 0)] } };
const game: Game = { ...pack, content: { ...pack.content, cards: { ...pack.content.cards, [VIRAL_ID]: VIRAL, [POWER_ID]: POWER } } };

/** Three Hall Moths, the starter and one card at the face given, that card in hand, the cage changed, the trophies held. */
function withCard(card: CardId, upgraded: boolean, change: (c: CageState) => void, trophies: readonly TrophyKey[] = []): { readonly s: GameState; readonly uid: CardUid } {
  const deck = [...STARTER.map((k) => ({ card: kindId(k), upgraded: false })), { card, upgraded, tier: upgraded ? 1 : 0 }];
  const s0 = encounterState(game, { caseId: caseId(`${PREFIX}moths`), difficulty: "regular", soured: false, deck, relics: trophies.map(trophyId), flags: [], hp: 70 }, 1);
  const uid = (Object.keys(s0.run.deck).map(Number) as CardUid[]).find((u) => s0.run.deck[u]!.card === card)!;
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
    game,
  );
  return { s, uid };
}

/** The probe's Go Viral at the face given, at a Hype, the trophies held. */
const withViral = (upgraded: boolean, hype: number, trophies: readonly TrophyKey[] = []) => withCard(VIRAL_ID, upgraded, (c) => void (c.hype = hype), trophies);

/** The probe's Make Some Noise! at the face given, with its copies already down, the trophies held. */
const withNoise = (upgraded: boolean, down: number, trophies: readonly TrophyKey[] = []) => withCard(POWER_ID, upgraded, (c) => void (c.powers.amp = down), trophies);

const playable = (s: GameState, uid: CardUid): boolean => legalActions(game, s).some((l) => l.key === `play:${uid}`);
const why = (s: GameState, uid: CardUid): string | null => cannotPlay(read(s, game), uid);

describe("a used-up card that would do nothing at all is refused", () => {
  it("a used-up quiet face that only doubles Hype is refused at no Hype, with the reason", () => {
    const { s, uid } = withViral(true, 0);
    expect(playable(s, uid)).toBe(false);
    expect(why(s, uid)).toBe("you have no Hype to double");
  });

  it("with Hype it plays and doubles it; its base face, Loud 1, plays at no Hype for its noise", () => {
    const some = withViral(true, 3);
    expect(playable(some.s, some.uid)).toBe(true);
    const r = step(game, some.s, { t: "play", card: some.uid, target: null });
    if (!r.ok) throw new Error("the card was refused");
    expect((read(r.state, game).enc.mech![CAGE] as unknown as CageState).hype).toBe(6);
    const base = withViral(false, 0);
    expect(playable(base.s, base.uid)).toBe(true);
  });
});

describe("a used-up card is refused by what it would do, not by its printed words", () => {
  // A3 r1 (the fixer's F4): a power's copies stack, so a second copy down does its act again and is never refused.
  it("a power with a copy already down plays, quiet or under Indoor Voice: its count grows", () => {
    for (const [upgraded, trophies] of [[true, []], [false, ["indoor"]]] as const) {
      const down = withNoise(upgraded, 1, trophies);
      expect(playable(down.s, down.uid)).toBe(true);
      const r = step(game, down.s, { t: "play", card: down.uid, target: null });
      if (!r.ok) throw new Error("the power was refused");
      expect((read(r.state, game).enc.mech![CAGE] as unknown as CageState).powers.amp).toBe(2);
    }
  });

  it("a used-up face of Loud 1 that doubles no Hype: refused under Indoor Voice, with both reasons", () => {
    const quietened = withViral(false, 0, ["indoor"]);
    expect(playable(quietened.s, quietened.uid)).toBe(false);
    expect(why(quietened.s, quietened.uid)).toBe(REFUSED.hypeNone(true));
  });

  it("a quiet card with nothing else to do still plays while The Stick of Chalk's Fright waits for the next card", () => {
    const chalked = withCard(VIRAL_ID, true, (c) => {
      c.hype = 0;
      c.chalk.ready = 3;
    }, ["chalk"]);
    expect(playable(chalked.s, chalked.uid)).toBe(true);
  });

  it("an aimed used-up card is never refused by the room for what it would do to its thing", () => {
    const prize = withCard(kindId("prize"), true, () => undefined);
    expect(why(prize.s, prize.uid)).toBeNull();
  });
});
