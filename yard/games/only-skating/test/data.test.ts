// The line's data on content, its check, and the line's state made and emptied (T4 unit line-bar; synthesis 6.3, 9.1;
// promise 18's starter half). The checks run on the fixture (test/helpers/fixture.ts), whose cards, foes and fights
// carry the line's data as the pack's will.

import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { ActionCardDef, CaseDef, Content, Game, Json } from "../../../packages/core/src/index.ts";
import { caseId } from "../../../packages/core/src/index.ts";
import { plan } from "../bible/plan.ts";
import { caseLineOf, cardLineOf, foeLineOf, isPlain, lineCheck, symbolsAt } from "../mechanics/line/data.ts";
import { freshLine } from "../mechanics/line/state.ts";
import type { CardLine, CaseLine } from "../mechanics/types.ts";
import { KINDS, LINE, barOf, barSize, emptyBar } from "../mechanics/types.ts";
import { STARTER } from "../content/keys.ts";
import { read } from "./helpers/fight.ts";
import { FOE, FX, failsAsExample, fixture, lineState, plantFight, withContent, withTuning } from "./helpers/fixture.ts";

const defIn = (game: Game, key: string): ActionCardDef => game.content.cards[key as never]! as ActionCardDef;

/** The game with one card changed: its line data, or the whole definition. */
function withCard(key: string, change: (d: ActionCardDef) => ActionCardDef, game: Game = fixture): Game {
  const def = defIn(game, key);
  return withContent((c: Content) => ({ ...c, cards: { ...c.cards, [def.id]: change(def) } }), game);
}
const withCardLine = (key: string, change: (d: CardLine) => unknown, game: Game = fixture): Game =>
  withCard(key, (def) => ({ ...def, mech: { ...def.mech, [LINE]: change(def.mech![LINE] as unknown as CardLine) as Json } }), game);

/** The game with one case's line data changed. */
function withCaseLine(key: string, change: (d: CaseLine) => unknown, game: Game = fixture): Game {
  const id = caseId(key);
  const k = game.content.cases[id]!;
  const planted: CaseDef = { ...k, mech: { [LINE]: change(k.mech![LINE] as unknown as CaseLine) as Json } };
  return withContent((c: Content) => ({ ...c, cases: { ...c.cases, [id]: planted } }), game);
}

const codes = (game: Game): string[] => lineCheck(game).map((f) => f.code);

/** Promise 18, the starter's half (LN661): the starter holds one weak trick of each kind, one symbol each, and the check finds nothing more. */
function promise18Starter(game: Game): void {
  expect(codes(game)).not.toContain("line.starter-prints");
  const ofKind = barOf({});
  for (const id of game.content.starterDeck) {
    const d = cardLineOf(game, game.content.cards[id]!);
    if (d === null || isPlain(d, 0)) continue;
    const print = symbolsAt(d, 0);
    expect(barSize(print), `${game.content.cards[id]!.name} prints one symbol`).toBe(1);
    for (const k of KINDS) ofKind[k] += print[k];
  }
  expect(ofKind).toEqual(barOf({ spin: 1, grind: 1, hands: 1, flip: 1 }));
}

describe("the line's data", () => {
  it("reads each card's, foe's and fight's line data; a card the chassis words alone carries none", () => {
    expect(cardLineOf(fixture, defIn(fixture, "kick_turn"))).toEqual({ key: "kick_turn", kind: "spin", points: [7, 7], symbols: [{ spin: 1 }, { spin: 2 }] });
    expect(cardLineOf(fixture, defIn(fixture, "dig_in"))?.reader).toEqual({ count: "otherGrinds", pays: "block", per: [3, 3] });
    expect(cardLineOf(fixture, defIn(fixture, "brace"))).toBeNull();
    expect(foeLineOf(fixture, FOE.velvet)).toEqual({ party: "collectors", role: "velvet" });
    expect(caseLineOf(fixture, caseId(FX.park))).toEqual({ spot: "bowl", kinds: ["spin", "grind", "hands", "flip"], ultimate: "always", park: true });
  });

  it("what a card prints at each tier, and whether it is plain there: Boneless is plain and fixed prints a Hands", () => {
    const boneless = cardLineOf(fixture, defIn(fixture, "boneless"))!;
    expect([isPlain(boneless, 0), isPlain(boneless, 1)]).toEqual([true, false]);
    expect(symbolsAt(boneless, 1)).toEqual(barOf({ hands: 1 }));
    expect(symbolsAt(cardLineOf(fixture, defIn(fixture, "smith"))!, 0)).toEqual(barOf({ spin: 1, grind: 1 }));
  });

  it("finds nothing wrong with the fixture", () => {
    expect(lineCheck(fixture)).toEqual([]);
  });

  it("names data that does not parse, a face that disagrees with its data, a word the line does not know", () => {
    expect(codes(withCardLine("kickflip", (d) => ({ ...d, kind: "jump" })))).toContain("line.card-data");
    expect(codes(withCardLine("kickflip", (d) => ({ ...d, kind: "spin" }))), "filed under a kind it does not print").toContain("line.card-data");
    expect(codes(withCardLine("kickflip", (d) => ({ ...d, symbols: [{ flip: 1 }] }))), "one tier only").toContain("line.card-data");
    expect(codes(withCardLine("carve", (d) => ({ ...d, reader: { count: "ollies", pays: "points", per: [1, 1] } })))).toContain("line.card-data");
    expect(codes(withCardLine("kickflip", (d) => ({ ...d, points: [10, 9] }))), "the face adds 9").toContain("line.card-face");
    expect(codes(withCardLine("kickflip", (d) => ({ ...d, acts: ["windUp"] }))), "an act the face does not say").toContain("line.card-face");
    expect(codes(withCard("kickflip", (d) => ({ ...d, base: { ...d.base, effect: [...d.base.effect, { op: "mech", id: LINE, ev: "bail", n: 1 }] } })))).toContain("line.card-face");
    expect(codes(withCard("brace", (d) => ({ ...d, base: { ...d.base, effect: [{ op: "mech", id: LINE, ev: "trick", n: 0 }] } }))), "says something to the line with no data").toContain("line.card-data");
  });

  it("names a fight with no spot, one whose first kind is not its shape's, and a Last Park that does not wear every kind", () => {
    expect(codes(withCaseLine(FX.ramp, () => undefined))).toContain("line.case-data");
    expect(codes(withCaseLine(FX.ramp, (d) => ({ ...d, kinds: ["spin"] })))).toContain("line.case-shape");
    expect(codes(withCaseLine(FX.park, (d) => ({ ...d, kinds: ["spin", "grind"] })))).toContain("line.park-kinds");
    expect(codes(withCaseLine(FX.ramp, (d) => ({ ...d, kinds: ["flip", "flip"] }))), "a kind twice").toContain("line.case-data");
  });

  it("promise 18 (LN661): the starter holds one weak trick of each kind", () => {
    promise18Starter(fixture);
  });

  it("break: an Ollie that prints a spin (a second spin in the starter), caught by promise 18", () => {
    const planted = withCard("ollie", (d) => ({ ...d, type: "attack", mech: { [LINE]: { ...(d.mech![LINE] as unknown as CardLine), kind: "spin", symbols: [{ spin: 1 }, { spin: 1 }] } as unknown as Json } }));
    failsAsExample(() => promise18Starter(planted));
  });

  /** The gate's mechanic.contract on a game: its faults, none when it passes. */
  const contract = async (game: Game): Promise<readonly { readonly code: string }[]> => {
    const check = (await import("../../../harness/checks/mechanic/contract.check.ts")).default;
    const v = await check.run(game, { gameId: "only-skating", plan, root: fileURLToPath(new URL("../../..", import.meta.url)), stamp: {} as never, workers: 1, plant: null });
    return v.state === "pass" ? [] : ((v as { readonly faults?: readonly { readonly code: string }[] }).faults ?? [{ code: v.state }]);
  };

  it("the fixture passes the gate's mechanic.contract: both modules' members, both checks, every card's words and the probe's walks", async () => {
    expect(await contract(fixture)).toEqual([]);
  });
});

describe("the line's state", () => {
  it("opens empty at the case's spot, the closing-in count at 0, with Slate Tape's Grip", () => {
    const s = lineState(fixture, plantFight(FX.ramp, STARTER, { parts: ["slate_tape"] }));
    expect([s.cards, s.trickPoints, s.plainPoints, s.bar, s.closing, s.held, s.grip]).toEqual([[], 0, 0, emptyBar(), 0, 0, 1]);
    expect(s.spot).toEqual({ shape: "ramp", kinds: ["flip"], ultimate: false, bonus: true });
    expect(lineState(fixture, plantFight(FX.park, STARTER)).spot).toEqual({ shape: "bowl", kinds: ["spin", "grind", "hands", "flip"], ultimate: true, bonus: true });
  });

  it("carries the Ultimate bonus a case marks `codex` only in the codex arm", () => {
    const marked = withCaseLine(FX.ramp, (d) => ({ ...d, ultimate: "codex" }));
    expect(lineState(marked, plantFight(FX.ramp, STARTER, {}, marked)).spot.ultimate).toBe(false);
    const codex = withTuning({ bargain: "codex" }, marked);
    expect(lineState(codex, plantFight(FX.ramp, STARTER, {}, codex)).spot.ultimate).toBe(true);
  });

  it("a fight whose case carries no line data is a floor of spin", () => {
    const bare = withCaseLine(FX.ramp, () => undefined);
    expect(lineState(bare, plantFight(FX.ramp, STARTER, {}, bare)).spot).toMatchObject({ shape: "floor", kinds: ["spin"] });
  });

  it("is emptied after a landing: cards, points, bar, Wind Ups, paid rides, held, sand and the mark; the count back to 0; Grip stays in the session arm and goes in the codex arm", () => {
    const empty = (game: Game) => {
      const st = plantFight(FX.ramp, STARTER, {}, game);
      const s = lineState(game, st);
      Object.assign(s, { cards: [{ uid: 1, key: "kickflip", tier: 0, points: 9, plain: false, put: barOf({ flip: 1 }) }], trickPoints: 9, plainPoints: 6, bar: barOf({ flip: 1 }), windUps: 1, paidRides: 2, closing: 3, held: 6, sand: 4, marked: true, grip: 2, keepBlock: true, riding: "deadHang" });
      freshLine(read(game, st), s);
      return s;
    };
    const s = empty(fixture);
    expect([s.cards, s.trickPoints, s.plainPoints, s.bar, s.windUps, s.paidRides, s.closing, s.held, s.sand, s.marked, s.riding]).toEqual([[], 0, 0, emptyBar(), 0, 0, 0, 0, 0, false, null]);
    expect([s.grip, s.keepBlock], "Grip lasts the fight; Scab Over's kept Block stands").toEqual([2, true]);
    expect(empty(withTuning({ bargain: "codex" })).grip).toBe(0);
  });
});
