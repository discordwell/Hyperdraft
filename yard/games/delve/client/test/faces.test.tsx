// What a card says on its face (2026-12-23, as asked): words and no signs, the first thing it does before all else, on
// every card and at every level; and what stands in for words, the light on the cards it reads.

import { describe, expect, it } from "vitest";
import type { CardFace } from "../../../../packages/shell/src/game.ts";
import type { CaseId, GameState } from "../../../../packages/core/src/index.ts";
import { cloneState, observe } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { fightId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { cardData } from "../../mechanics/course/data.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, STARTER, kindId } from "../../mechanics/course/kinds.ts";
import { rowFace } from "../course.tsx";
import { cardsRead } from "../reads.tsx";
import type { DelveObs } from "../shape.tsx";
import { pinnedOf, tierPinned } from "../skin.tsx";
import { turnOf } from "../turn.tsx";
import { cardFace, upgradesOf } from "../wiki.tsx";

const KEYS = (Object.keys(KINDS) as KindKey[]).filter((k) => cardData(game, kindId(k)) !== null);

/** Every card, at every level its page draws. */
const FACES = Object.values(game.content.cards).flatMap((def) => ((face) => [face, ...(upgradesOf(face, null) ?? [])])(cardFace(def.id)!));

describe("a card's face", () => {
  it("is words: no sign on it, at any level", () => {
    expect(FACES.length).toBeGreaterThan(300);
    expect(FACES.filter((f) => /\{|\}|\u00d7\d+\//.test(`${f.first ?? ""}${f.text}`)).map((f) => `${f.title}: ${f.first} ${f.text}`)).toEqual([]);
    expect(FACES.filter((f) => `${f.first ?? ""}${f.text}` === "").map((f) => f.title)).toEqual([]);
  });

  it("opens on the first thing it does, a few letters of it, on two cards of three and on every card of the first hand", () => {
    const first = new Map(KEYS.map((k) => [k, cardFace(kindId(k))!.first ?? ""]));
    expect(Math.max(...[...first.values()].map((f) => f.length))).toBeLessThanOrEqual(12);
    expect([...first.values()].filter((f) => f !== "").length).toBeGreaterThan((KEYS.length * 2) / 3 - 2);
    expect([...new Set(STARTER)].filter((k) => first.get(k) === "")).toEqual([]);
  });

  it("says its level by the notches of its frame, not in words", () => {
    const pick = [cardFace(kindId("pick"))!, ...upgradesOf(cardFace(kindId("pick"))!, null)!];
    expect(pick.map((f) => tierPinned(f.pinned))).toEqual([1, 2, 3, 4]);
    expect(pinnedOf(2)).toBe("2");
    for (const f of pick) expect(`${f.first} ${f.text}`).not.toMatch(/level/);
  });

  it("of a card that can't be laid says what it does to you", () => {
    const rubble = cardFace("delve_rubble") as CardFace;
    expect(rubble.text).toContain("You can't lay it.");
  });
});

/** The meadow's first fight with these cards in the hand, and those with a block laid there. */
function set(cards: readonly (readonly [KindKey, number | null, number?])[]): { readonly o: DelveObs; readonly uids: readonly number[]; readonly s: GameState } {
  const s = cloneState(encounterState(game, { caseId: fightId(1) as CaseId, difficulty: "regular", soured: false, deck: cards.map(([k, , tier]) => ({ card: kindId(k), upgraded: true, tier: tier ?? 1 })), relics: [], flags: [], hp: 70 }, 1));
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  for (const e of s.screen.enc.enemies) e.hp = 999;
  const free = s.screen.enc.piles.hand.map((h) => h.uid as unknown as number);
  const uids = cards.map(([k]) => free.splice(free.findIndex((u) => s.run.deck[u as never]?.card === kindId(k)), 1)[0]!);
  const row = cards.flatMap(([, at], i) => (at === null ? [] : [{ uid: uids[i]!, at }]));
  return { s, uids, o: { inner: observe(game, s), row, turn: turnOf(game, s, row) } as unknown as DelveObs };
}
/** Which of these cards the first of them lights. */
const lights = (...cards: readonly (readonly [KindKey, number | null])[]): readonly KindKey[] => {
  const { o, uids } = set(cards), lit = cardsRead(o, uids[0]!);
  return cards.filter((_, i) => lit.includes(uids[i]!)).map(([k]) => k);
};

describe("the cards a card reads light up while it is pointed at", () => {
  it("a Temper's are the tools: in the hand every one, laid those to its right", () => {
    expect(lights(["temper", null], ["pick", null], ["brace", null], ["hammer", null], ["chisel", 2])).toEqual(["pick", "hammer", "chisel"]);
    expect(lights(["temper", 1], ["pick", 0], ["chisel", 2], ["brace", 3], ["adze", null])).toEqual(["chisel"]);
  });

  it("a Cairn's are the cards to its right, once it lies somewhere", () => {
    expect(lights(["cairn", 1], ["pick", 0], ["brace", 2], ["hammer", 3], ["wall", null])).toEqual(["brace", "hammer"]);
    expect(lights(["cairn", null], ["pick", 0], ["brace", 2])).toEqual([]);
  });

  it("a Hone's is the next card alone, and a Pick reads none", () => {
    expect(lights(["hone", 0], ["pick", 1], ["brace", 2])).toEqual(["pick"]);
    expect(lights(["hone", 0], ["pick", 2])).toEqual([]);
    expect(lights(["pick", 0], ["brace", 1], ["wall", null])).toEqual([]);
  });

  it("a card that counts a kind lights that kind, in the hand and on the row", () => {
    expect(lights(["drive", null], ["cairn", 0], ["brace", 1], ["cairn", null])).toEqual(["cairn", "cairn"]);
  });
});

describe("a laid card that opens on no number", () => {
  it("opens on what it does now, and in the hand on its words", () => {
    const { o, uids } = set([["eyes", 0, 3], ["brace", 1]]);
    const lifts = o.turn!.fires.find((f) => f.uid === uids[1])!.tier - 1;
    expect(lifts).toBeGreaterThan(1);
    expect(rowFace(o, uids[0]!)!.face.first).toBe(`+${lifts} levels`);
    // Light the Room opens on the level it gives the next card, whatever is lit (2026-12-24).
    const alone = set([["lightroom", 0]]);
    expect(rowFace(alone.o, alone.uids[0]!)!.face.first).toBe("+1 level");
  });
});
