// The train's data on content and its check (mechanics/train/data.ts): each card's, foe's and case's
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
    expect(codes(withData("salvage_crew", (d) => ({ ...d, coupled: [[{ do: "on", hears: "dealt", then: [{ do: "activate", who: "ahead" }] }], [{ do: "on", hears: "dealt", then: [{ do: "draw", n: 1 }] }]] })))).toEqual(["train.card-data"]);
    // Under `lost` it may: Dead Man's Switch activates every other carriage as it leaves.
    expect(codes(withData("salvage_crew", (d) => ({ ...d, coupled: [[{ do: "on", hears: "lost", then: [{ do: "activate", who: "ahead" }] }], [{ do: "on", hears: "lost", then: [{ do: "activate", who: "others" }] }]] })))).toEqual([]);
  });

  it("break: a chassis face that is not the one play operation, caught by train.check", () => {
    expect(codes(withCard("brace", (d) => ({ ...d, base: { ...d.base, effect: [...d.base.effect, { op: "draw", n: 1 }] } })))).toEqual(["train.face"]);
    expect(codes(withCard("brace", (d) => ({ ...d, upgraded: { ...d.upgraded, effect: [{ op: "block", amount: 8 }] } })))).toEqual(["train.face"]);
  });

  it("break: an aimed card whose Played face does nothing to its target, caught by train.check", () => {
    expect(codes(withData("headbutt", (d) => ({ ...d, played: [[{ do: "block", n: 5 }], [{ do: "hit", n: 9 }]] })))).toEqual(["train.aim"]);
  });

  it("break: a card aimed at no one that Flags a foe the player picks, caught by train.check", () => {
    expect(codes(withData("brace", (d) => ({ ...d, played: [[{ do: "flag", n: 1 }], [{ do: "block", n: 8 }]] })))).toEqual(["train.aim"]);
    // Every foe needs no target, and a carriage Flags the foe the train aims at.
    expect(codes(withData("brace", (d) => ({ ...d, played: [[{ do: "flag", n: 1, to: "all" }], [{ do: "block", n: 8 }]], coupled: [[{ do: "flag", n: 1 }], [{ do: "block", n: 3 }]] })))).toEqual([]);
  });

  it("break: an act where it can do nothing, or would never end, caught by train.check", () => {
    const upgraded = [{ do: "block", n: 8 }];
    const face = (which: "played" | "coupled", acts: readonly unknown[]): string[] => codes(withData("brace", (d) => ({ ...d, [which]: [acts, upgraded] })));
    // A played card stands on no carriage: it has no cows of its own to put aboard, and no carriage ahead of it or beside it.
    expect(face("played", [{ do: "cows", n: 1, who: "self" }])).toEqual(["train.card-data"]);
    expect(face("played", [{ do: "light", who: "ahead" }])).toEqual(["train.card-data"]);
    // A carriage that activated again on its own hit would do it for ever; as it hears a card played it may.
    expect(face("coupled", [{ do: "on", hears: "dealt", then: [{ do: "activate", who: "self" }] }])).toEqual(["train.card-data"]);
    expect(face("coupled", [{ do: "on", hears: "played", first: 1, then: [{ do: "activate", who: "self" }] }])).toEqual([]);
    // A pass starts no pass.
    expect(face("coupled", [{ do: "highball" }])).toEqual(["train.card-data"]);
    // What was taken, where nothing was; what was heard, where nothing is; and a count the train doesn't keep.
    expect(face("coupled", [{ do: "hit", n: 4, per: "took" }])).toEqual(["train.card-data"]);
    expect(face("coupled", [{ do: "spend", n: "all" }, { do: "hit", n: 4, per: "took" }])).toEqual([]);
    expect(face("coupled", [{ do: "hit", n: 4, per: "heard" }])).toEqual(["train.card-data"]);
    expect(face("coupled", [{ do: "if", when: { count: "drag" }, then: [] }])).toEqual(["train.card-data"]);
  });

  // The owner's rule of 24 December 2026: nothing kept past a fight gets better by staying in one that is won. So a side of a
  // card, or a pass, gives no money and no health, and what a fight won gives counts nothing.
  it("break: money or health a longer fight would give more of, caught by train.check", () => {
    const upgraded = [{ do: "block", n: 8 }];
    const face = (which: "played" | "coupled" | "inDeck", acts: readonly unknown[], better: readonly unknown[] = upgraded): string[] => codes(withData("brace", (d) => ({ ...d, [which]: [acts, better] })));
    const rules = (...acts: readonly unknown[]): string[] => {
      const id = fitting("cab_lantern");
      return codes(withContent((c) => ({ ...c, relics: { ...c.relics, [id]: { ...c.relics[id]!, mech: { rules: acts } as unknown as Json } } })));
    };
    const won = (more: object = {}, then: object = { do: "scrip", n: 1 }) => ({ do: "on", hears: "won", then: [then], ...more });
    for (const gives of [{ do: "scrip", n: 1 }, { do: "heal", n: 1 }]) {
      for (const side of ["played", "coupled"] as const) expect(face(side, [gives])).toEqual(["train.card-data"]);
      expect(face("coupled", [{ do: "on", hears: "felled", then: [gives] }])).toEqual(["train.card-data"]);
      expect(rules({ do: "on", hears: "pass", then: [gives] })).toEqual(["train.fitting-rules"]);
      expect([rules(won({}, gives)), face("inDeck", [won({}, gives)], [won({}, gives)])]).toEqual([[], []]);
    }
    for (const longer of [won({}, { do: "heal", n: 1, per: "heat" }), won({ when: { count: "cars", least: 5 } }), won({ atLeast: 2 }), won({ first: 1 })]) {
      expect(rules(longer), JSON.stringify(longer)).toEqual(["train.fitting-rules"]);
      expect(face("inDeck", [longer], [longer]), JSON.stringify(longer)).toEqual(["train.card-data"]);
    }
  });

  it("break: a card in the deck that does something in the middle of a fight, or a side that couples itself, caught by train.check", () => {
    const deck = (rule: object): string[] => codes(withData("brace", (d) => ({ ...d, inDeck: [[rule], [rule]] })));
    const rides = { do: "couple", from: "self", n: 1 };
    expect(deck({ do: "on", hears: "fight", then: [rides] })).toEqual([]);
    for (const wrong of [{ do: "on", hears: "pass", then: [{ do: "heat", n: 1 }] }, { do: "while", what: "keepHand" }, { do: "on", hears: "won", then: [rides] }]) expect(deck(wrong)).toEqual(["train.card-data"]);
    expect(codes(withData("brace", (d) => ({ ...d, played: [[rides], [{ do: "block", n: 8 }]] })))).toEqual(["train.card-data"]);
  });

  it("break: a rule that doesn't say how long it lasts, or says it where it can't, caught by train.check", () => {
    const face = (which: "played" | "coupled", rule: Record<string, unknown>): string[] => codes(withData("brace", (d) => ({ ...d, [which]: [[rule], [{ do: "block", n: 8 }]] })));
    const kept = { do: "while", what: "keepBlock" };
    // A carriage's lasts as long as it rides; one a card leaves says how long.
    expect([face("coupled", kept), face("coupled", { ...kept, till: "fight" })]).toEqual([[], ["train.card-data"]]);
    expect([face("played", { ...kept, till: "nextTurn" }), face("played", kept)]).toEqual([[], ["train.card-data"]]);
  });

  it("break: a fitting whose rules are no rules, or that sets a carriage going where it would never end, caught by train.check", () => {
    const withRules = (rules: readonly unknown[]): string[] => {
      const id = fitting("cab_lantern");
      return codes(withContent((c) => ({ ...c, relics: { ...c.relics, [id]: { ...c.relics[id]!, mech: { rules } as unknown as Json } } })));
    };
    expect(withRules([{ do: "on", hears: "lost", then: [{ do: "energy", n: 1 }] }])).toEqual([]);
    expect(withRules([{ do: "energy", n: 1 }])).toEqual(["train.fitting-rules"]);
    expect(withRules([{ do: "on", hears: "turnEnd", then: [{ do: "activate", who: "all" }] }])).toEqual([]);
    expect(withRules([{ do: "on", hears: "dealt", then: [{ do: "activate", who: "all" }] }])).toEqual(["train.fitting-rules"]);
    expect(withRules([{ do: "while", what: "moreGlory", n: 1 }])).toEqual(["train.fitting-rules"]);
  });

  it("break: two cards of one kind, caught by train.check", () => {
    expect(codes(withData("brace", (d) => ({ ...d, key: "headbutt" })))).toEqual(["train.card-key"]);
  });

  it("break: an enemy with no train data, caught by train.check", () => {
    expect(codes(withEnemy(GANG, ({ mech: _m, ...rest }) => rest))).toEqual(["train.foe-data"]);
  });

  it("reads a foe that stands in the way, and a foe's word that sets a carriage alight", () => {
    expect(codes(withEnemy(GANG, (d) => ({ ...d, mech: { [TRAIN]: { at: "ahead", inWay: true } } })))).toEqual([]);
    expect(codes(withEnemy(GANG, (d) => ({ ...d, mech: { [TRAIN]: { at: "ahead", inWay: "yes" } } })))).toEqual(["train.foe-data"]);
    const pour = (ev: string): string[] => {
      const act: EnemyDef["pattern"]["actions"][number] = { ...fixture.content.enemies[GANG]!.pattern.actions[1]!, effect: [{ op: "mech", id: TRAIN, ev, n: 0 }] };
      return codes(withEnemy(GANG, (d) => ({ ...d, pattern: { ...d.pattern, actions: [d.pattern.actions[0], act] } })));
    };
    expect([pour("light:front"), pour("light:hardest"), pour("light:roof"), pour("light")]).toEqual([[], [], ["train.enemy-ev"], ["train.enemy-ev"]]);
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
    delete (relics as Record<string, unknown>)[fitting("cab_lantern")];
    expect(codes(withContent((c) => ({ ...c, relics })))).toEqual(["train.fitting"]);
  });

  it("leaves junk alone: the hard setting's junk and the Cinder carry no data", () => {
    expect(fixture.content.cards[cardId("scaffold_junk")]?.type).toBe("junk");
    expect(trainCheck(fixture).filter((f) => f.path.includes("junk") || f.path.includes("cinder"))).toEqual([]);
  });
});
