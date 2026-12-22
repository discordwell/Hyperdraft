// The train's data on content and its check (unit module; mechanics/train/data.ts): each card's, foe's and case's
// `mech.train` parsed at the boundary, and every fault the check lists caught on a planted definition of the fixture.

import { describe, expect, it } from "vitest";
import type { ActionCardDef, CardDef, CaseDef, Content, EnemyDef, Game, Json } from "../../../packages/core/src/index.ts";
import { cardId } from "../../../packages/core/src/index.ts";
import { CARD_KEYS, CINDER, card, fitting } from "../content/keys.ts";
import { KINDS, cardDefOf } from "../mechanics/train/cards.ts";
import { caseData, cardData, dataOf, foeData, trainCheck } from "../mechanics/train/data.ts";
import { TRAIN } from "../mechanics/types.ts";
import { GANG, HEELER, fixture, withContent } from "./helpers/train-fixture.ts";

/** The fixture with one card's definition changed. */
const withCard = (key: (typeof CARD_KEYS)[number], change: (d: ActionCardDef) => CardDef): Game =>
  withContent((c) => ({ ...c, cards: { ...c.cards, [card(key)]: change(c.cards[card(key)] as ActionCardDef) } }));

/** The fixture with one card's train data changed. */
const withData = (key: (typeof CARD_KEYS)[number], change: (data: Record<string, unknown>) => unknown): Game =>
  withCard(key, (d) => ({ ...d, mech: { [TRAIN]: change({ ...(d.mech![TRAIN] as Record<string, unknown>) }) as Json } }));

/** The fixture with one enemy's definition changed. */
const withEnemy = (uid: typeof GANG, change: (d: EnemyDef) => EnemyDef): Game => withContent((c) => ({ ...c, enemies: { ...c.enemies, [uid]: change(c.enemies[uid]!) } }));

/** The codes of the check's faults. */
const codes = (game: Game): string[] => trainCheck(game).map((f) => f.code);

describe("the train's data on content", () => {
  it("reads every card kind's data as its definition carries it, and none on the Cinder", () => {
    for (const key of CARD_KEYS) expect(cardData(cardDefOf(key))).toEqual(cardDefOf(key).mech![TRAIN]);
    expect(cardData(fixture.content.cards[CINDER]!)).toBeNull();
    const table = dataOf(fixture);
    for (const key of CARD_KEYS) expect(table(key)?.played).toEqual(KINDS[key].played);
    expect(table("cinder")).toBeNull();
  });

  it("reads each foe's place and each case's trouble mark", () => {
    expect(foeData(fixture.content.enemies[GANG]!)).toEqual({ at: "ahead" });
    expect(foeData(fixture.content.enemies[HEELER]!)).toEqual({ at: "alongside" });
    const marks = Object.values(fixture.content.cases).map((c) => caseData(c)?.trouble);
    expect(marks.every((m) => m === "ahead" || m === "alongside" || m === "aboard")).toBe(true);
  });

  it("finds no fault in the fixture", () => {
    expect(trainCheck(fixture)).toEqual([]);
  });
});

describe("the train's check, each fault on a planted definition", () => {
  it("break: a card with no train data, caught by train.check", () => {
    expect(codes(withCard("headbutt", ({ mech: _m, ...rest }) => rest))).toEqual(["train.card-data"]);
  });

  it("break: an act the train does not know, caught by train.check", () => {
    expect(codes(withData("headbutt", (d) => ({ ...d, played: [[{ do: "smash", n: 6 }], [{ do: "hit", n: 9 }]] })))).toEqual(["train.card-data"]);
  });

  it("break: a face given at one tier only, caught by train.check", () => {
    expect(codes(withData("brace", (d) => ({ ...d, coupled: [[{ do: "block", n: 2 }]] })))).toEqual(["train.card-data"]);
  });

  it("break: a carriage that activates another when it hears a hit, caught by train.check", () => {
    expect(codes(withData("salvage_crew", (d) => ({ ...d, coupled: [[{ do: "on", hears: "carHit", then: [{ do: "fire", car: "ahead" }] }], [{ do: "on", hears: "carHit", then: [{ do: "draw", n: 1 }] }]] })))).toEqual(["train.card-data"]);
    // Under `lost` it may: Dead Man's Switch fires every other car as it leaves.
    expect(codes(withData("salvage_crew", (d) => ({ ...d, coupled: [[{ do: "on", hears: "lost", then: [{ do: "fire", car: "ahead" }] }], [{ do: "on", hears: "lost", then: [{ do: "fireAll" }] }]] })))).toEqual([]);
  });

  it("break: a chassis face that is not the one play operation, caught by train.check", () => {
    expect(codes(withCard("brace", (d) => ({ ...d, base: { ...d.base, effect: [...d.base.effect, { op: "draw", n: 1 }] } })))).toEqual(["train.face"]);
    expect(codes(withCard("brace", (d) => ({ ...d, upgraded: { ...d.upgraded, effect: [{ op: "block", amount: 8 }] } })))).toEqual(["train.face"]);
  });

  it("break: an aimed card whose Played face does nothing to its target, caught by train.check", () => {
    expect(codes(withData("headbutt", (d) => ({ ...d, played: [[{ do: "block", n: 5 }], [{ do: "hit", n: 9 }]] })))).toEqual(["train.aim"]);
  });

  it("break: a card aimed at no one that aims the train at a foe the player picks, caught by train.check", () => {
    expect(codes(withData("brace", (d) => ({ ...d, played: [[{ do: "aim", at: "target" }], [{ do: "block", n: 8 }]] })))).toEqual(["train.aim"]);
    expect(codes(withData("brace", (d) => ({ ...d, coupled: [[{ do: "aim", at: "target" }], [{ do: "block", n: 3 }]] })))).toEqual(["train.aim"]);
  });

  it("break: two cards of one kind, caught by train.check", () => {
    expect(codes(withData("brace", (d) => ({ ...d, key: "headbutt" })))).toEqual(["train.card-key"]);
  });

  it("break: an enemy with no train data, caught by train.check", () => {
    expect(codes(withEnemy(GANG, ({ mech: _m, ...rest }) => rest))).toEqual(["train.foe-data"]);
  });

  it("break: a Company Town whose model is no enemy of the game, caught by train.check", () => {
    const town = { at: "alongside", role: "town", town: { model: "fx_nobody", hp: 10, step: 4, shell: 6 } };
    expect(codes(withEnemy(HEELER, (d) => ({ ...d, mech: { [TRAIN]: town } })))).toEqual(["train.town-model"]);
    expect(codes(withEnemy(HEELER, (d) => ({ ...d, mech: { [TRAIN]: { ...town, town: { ...town.town, model: GANG } } } })))).toEqual([]);
  });

  it("break: an enemy that says a word the train does not hear, caught by train.check", () => {
    const shove: EnemyDef["pattern"]["actions"][number] = { ...fixture.content.enemies[GANG]!.pattern.actions[1]!, effect: [{ op: "mech", id: TRAIN, ev: "derail", n: 1 }] };
    expect(codes(withEnemy(GANG, (d) => ({ ...d, pattern: { ...d.pattern, actions: [d.pattern.actions[0], shove] } })))).toEqual(["train.enemy-ev"]);
  });

  it("break: an attack aimed at a carriage the train does not name, caught by train.check", () => {
    const snap: EnemyDef["pattern"]["actions"][number] = { ...fixture.content.enemies[HEELER]!.pattern.actions[0], effect: [{ op: "attack", amount: 5, times: 1, flags: ["car:roof"] }] };
    expect(codes(withEnemy(HEELER, (d) => ({ ...d, pattern: { ...d.pattern, actions: [snap, d.pattern.actions[1]!] } })))).toEqual(["train.car-flag"]);
  });

  it("break: a case with no trouble mark, caught by train.check", () => {
    const [first] = Object.values(fixture.content.cases) as CaseDef[];
    expect(codes(withContent((c) => ({ ...c, cases: { ...c.cases, [first!.id]: { ...first!, mech: {} } } })))).toEqual(["train.case-data"]);
  });

  it("break: a fitting the content lacks, caught by train.check", () => {
    const relics: Content["relics"] = { ...fixture.content.relics };
    delete (relics as Record<string, unknown>)[fitting("headlamp")];
    expect(codes(withContent((c) => ({ ...c, relics })))).toEqual(["train.fitting"]);
  });

  it("leaves junk alone: the hard setting's junk and the Cinder carry no data", () => {
    expect(fixture.content.cards[cardId("scaffold_junk")]?.type).toBe("junk");
    expect(trainCheck(fixture).filter((f) => f.path.includes("junk") || f.path.includes("cinder"))).toEqual([]);
  });
});
