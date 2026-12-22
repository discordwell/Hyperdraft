// The fall's data (T4 unit fall-play): every card built by `cardDefOf` carries `pocket` and the one PLAY operation, and
// the hand is kept by `pocket` alone (promise 28); `fallCheck` refuses what does not parse, and a card that does not
// carry `pocket`. Practised faces under F10's two arms.

import { describe, expect, it } from "vitest";
import type { ActionCardDef, Game, GameState } from "../../../packages/core/src/index.ts";
import { cardId } from "../../../packages/core/src/index.ts";
import { NAMED_CARDS } from "../content/cards.ts";
import { KIT, STARTER } from "../content/keys.ts";
import { cardDefOf, cardOf, faceAt, fallCheck, idOf, oneNumberRaised } from "../mechanics/fall/data.ts";
import type { Clause, FallCard } from "../mechanics/types.ts";
import { FALL } from "../mechanics/types.ts";
import { endTurn, read } from "./helpers/fight.ts";
import { HUNT, deal, failsItsCheck, game } from "./helpers/fixture.ts";

/** `g` with one named card's def changed (a planted copy of the content). Every named card is a skill (`cardDefOf`). */
function withCard(g: Game, key: string, change: (def: ActionCardDef) => ActionCardDef): Game {
  const id = cardId(idOf(key));
  const def = g.content.cards[id];
  if (def === undefined || def.type !== "skill") throw new Error(`no named card ${key}`);
  return { ...g, content: { ...g.content, cards: { ...g.content.cards, [id]: change(def) } } };
}

const hand = (g: Game, s: GameState): number[] => read(g, s).enc.piles.hand.map((h) => h.uid as number);

/** Promise 28, as `g` holds it: the fall's check finds every card carrying `pocket`, and with no keepsake the hand is kept. */
function keptByPocket(g: Game): void {
  expect(fallCheck(g).filter((f) => f.code === "fall.pocket")).toEqual([]);
  let s = deal(g, HUNT.alone, STARTER);
  const turn1 = hand(g, s);
  s = endTurn(g, s).state;
  expect(read(g, s).run.relics).toEqual([]);
  expect(hand(g, s).slice(0, turn1.length)).toEqual(turn1);
}

describe("the fall's data", () => {
  it("promise 28: every Pelagic card carries pocket, and the hand is kept by it alone, with no keepsake", () => {
    keptByPocket(game);
    for (const def of Object.values(game.content.cards)) {
      if (def.type === "junk") continue;
      expect(def.base.keywords).toContain("pocket");
      expect(def.upgraded.keywords).toContain("pocket");
    }
  });

  it("break: a card without pocket caught by fallCheck", () => {
    const planted = withCard(game, "nip", (def) => ({ ...def, base: { ...def.base, keywords: [] } }));
    expect(fallCheck(planted).map((f) => [f.code, f.path])).toContainEqual(["fall.pocket", `cards.${idOf("nip")}.base.keywords`]);
    failsItsCheck(() => keptByPocket(planted));
  });

  it("the fixture's content passes the fall's check", () => {
    expect(fallCheck(game)).toEqual([]);
  });

  it("every named card is built by cardDefOf: the one PLAY operation, no energy, its data on mech.fall", () => {
    for (const [key, card] of Object.entries(NAMED_CARDS)) {
      const def = cardDefOf(key, card);
      expect(def.id).toBe(idOf(key));
      if (def.type === "junk") throw new Error("a named card is no junk");
      expect(def.base.cost).toBe(0);
      expect(def.base.effect).toHaveLength(1);
      expect(def.base.effect[0]).toMatchObject({ op: "mech", id: FALL, ev: "play" });
      expect((def.base.effect[0] as { target?: unknown }).target !== undefined).toBe(card.data.aim !== undefined);
      // A follower's and a source's card stands in the exhausted pile while it is on the floor (promise 29).
      expect(def.base.keywords.includes("exhaust")).toBe(card.data.kind !== "trick");
      expect(cardOf(game, def.id)).toEqual(card.data);
    }
  });

  it("fallCheck names a card face that is not the one PLAY operation, costs energy, or stands wrongly", () => {
    const planted = withCard(game, "jet", (def) => ({ ...def, upgraded: { ...def.upgraded, cost: 1, keywords: ["pocket", "exhaust"], effect: [] } }));
    const codes = fallCheck(planted).map((f) => f.code);
    expect(codes).toEqual(expect.arrayContaining(["fall.play-op", "fall.energy", "fall.stands"]));
  });

  it("fallCheck names fall data that does not parse: an unknown clause, keyword or keepsake rule", () => {
    const broken = { kind: "trick", faces: [{ cost: { generic: 0, pips: {} }, does: [{ do: "explode" }] }, { cost: { generic: 0, pips: {} }, does: [], keywords: [{ kw: "wings" }] }] };
    const planted = withCard(game, "jet", (def) => ({ ...def, mech: { [FALL]: broken } }));
    const relics = { ...planted.content.relics, odd: { id: "odd", name: "Odd", rarity: "common", passives: { triggers: [], statics: [] }, mech: { [FALL]: { k: "nothing" } } } };
    const codes = fallCheck({ ...planted, content: { ...planted.content, relics: relics as typeof planted.content.relics } }).map((f) => f.code);
    expect(codes).toEqual(expect.arrayContaining(["fall.clause", "fall.keyword", "fall.keepsake"]));
    // A card that does not parse is no fall card: nothing reads it.
    expect(cardOf(planted, cardId(idOf("jet")))).toBeNull();
  });

  it("a practised face is the card's own under F10 forms, and one number raised under its other arm", () => {
    const rockfish = NAMED_CARDS["rockfish"]!.data;
    expect(faceAt(game, rockfish, 1)).toEqual(rockfish.faces[1]);
    const raised = oneNumberRaised(rockfish.faces[0]);
    expect(raised.body).toEqual({ power: rockfish.faces[0].body!.power + 1, toughness: rockfish.faces[0].body!.toughness });
    expect(raised.cost).toEqual(rockfish.faces[0].cost);
    const jet: FallCard = NAMED_CARDS["jet"]!.data;
    const [hit] = jet.faces[0].does as readonly Extract<Clause, { do: "damage" }>[];
    expect(oneNumberRaised(jet.faces[0]).does).toEqual([{ ...hit, n: (hit!.n as number) + 1 }]);
  });

  it("every contract key the fall makes an id from is a content id once idOf has it", () => {
    for (const key of [...Object.keys(NAMED_CARDS), ...KIT]) expect(() => cardId(idOf(key))).not.toThrow();
  });
});
