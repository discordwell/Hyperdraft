// The run's first choice drawn from a longer list (ask delve A3-seeds; content `FirstChoice.draw`): three of six cards,
// by the run's key, in their listed order, the same for one seed and not the same for every seed; absent, every card
// listed is offered. Its relics likewise (ask beast A3-nan-draw; content `FirstChoice.drawRelics`).

import { describe, expect, it } from "vitest";
import type { CardId, FirstChoice, Game, GameState } from "../../src/index.ts";
import { legalAction, newRun, observe, relicId, seed, step } from "../../src/index.ts";
import { game as scaffold } from "../../../../harness/scaffold/content/index.ts";

const SIX = Object.keys(scaffold.content.cards).filter((c) => !c.endsWith("junk")).slice(0, 5) as CardId[];
const listed = [...SIX, SIX[0]!.replace("strike", "heavy") as CardId].filter((c, i, a) => a.indexOf(c) === i);
const withChoice = (draw?: number): Game => ({ ...scaffold, content: { ...scaffold.content, firstChoice: { at: "start", cards: listed, ...(draw === undefined ? {} : { draw }) } } }) as Game;
const offered = (g: Game, n: number): string[] => {
  const s = newRun(g, { seed: seed(n), difficulty: "regular" });
  if (s.screen.screen !== "reward") throw new Error("no first choice");
  const head = s.screen.queue[0]!;
  if (head.choice !== "card") throw new Error("not a card choice");
  return head.options.map((o) => o.card);
};

describe("the run's first choice", () => {
  it("offers `draw` of its cards by the run's key, in their listed order", () => {
    const g = withChoice(3);
    const seen = new Set<string>();
    for (const n of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const got = offered(g, n);
      expect(got).toHaveLength(3);
      expect(got).toEqual(listed.filter((c) => got.includes(c)));
      expect(offered(g, n)).toEqual(got);
      seen.add(got.join(","));
    }
    expect(seen.size).toBeGreaterThan(1);
  });

  it("offers every card listed where it draws none", () => {
    expect(offered(withChoice(), 1)).toEqual(listed);
  });
});

// The scaffold holds no relics: six plain ones, with no passives, stand in for an opening's list.
const RELICS = ["a", "b", "c", "d", "e", "f"].map((x) => relicId(`opening_${x}`));
const relicTable = Object.fromEntries(RELICS.map((id) => [id, { id, name: id, rarity: "common", passives: { triggers: [], statics: [] } }]));
const withRelics = (drawRelics?: number, sureRelics?: FirstChoice["sureRelics"]): Game =>
  ({ ...scaffold, content: { ...scaffold.content, relics: { ...scaffold.content.relics, ...relicTable }, firstChoice: { at: "start", relics: RELICS, ...(drawRelics === undefined ? {} : { drawRelics }), ...(sureRelics === undefined ? {} : { sureRelics }) } } }) as Game;
const relicsOffered = (g: Game, n: number): string[] => {
  const s = newRun(g, { seed: seed(n), difficulty: "regular" });
  if (s.screen.screen !== "reward") throw new Error("no first choice");
  const head = s.screen.queue[0]!;
  if (head.choice !== "prizeRelic") throw new Error("not a relic choice");
  return [...head.options];
};

describe("the run's first choice of relics (ask beast A3-nan-draw)", () => {
  it("offers `drawRelics` of its relics by the run's key, in their listed order, not the same in every run", () => {
    expect(RELICS.length).toBeGreaterThanOrEqual(5);
    const g = withRelics(3);
    const seen = new Set<string>();
    for (const n of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const got = relicsOffered(g, n);
      expect(got).toHaveLength(3);
      expect(got).toEqual(RELICS.filter((r) => got.includes(r)));
      expect(relicsOffered(g, n)).toEqual(got);
      seen.add(got.join(","));
    }
    expect(seen.size).toBeGreaterThan(1);
  });

  it("offers every relic listed where it draws none", () => {
    expect(relicsOffered(withRelics(), 1)).toEqual(RELICS);
  });

  // 2026-12-22, the Beast: one opening in six held no trophy that did a thing for the first deck.
  it("holds one of `sureRelics` in every offer, and draws the others from all that are left", () => {
    const sure = [RELICS[1]!, RELICS[4]!];
    const g = withRelics(3, sure);
    const runs = 600;
    const came = new Map(RELICS.map((r) => [r, 0]));
    for (let n = 1; n <= runs; n++) {
      const got = relicsOffered(g, n);
      expect(got).toEqual(RELICS.filter((r) => got.includes(r)));
      expect(got).toHaveLength(3);
      expect(got.some((r) => sure.includes(r as (typeof sure)[number]))).toBe(true);
      for (const r of got) came.set(r as (typeof RELICS)[number], came.get(r as (typeof RELICS)[number])! + 1);
    }
    // One of the two first, then two of the five left: 1/2 + 1/2 * 2/5 for a sure one, 2/5 for another.
    for (const r of RELICS) expect(Math.abs(came.get(r)! / runs - (sure.includes(r) ? 0.7 : 0.4)), r).toBeLessThan(0.08);
  });
});

/** The scaffold's run opening on its listed cards, the first of them with two partners. */
const [BIG, OTHER, FEED, FEED2] = listed as [CardId, CardId, CardId, CardId];
const PARTNERS: NonNullable<FirstChoice["partners"]> = { [BIG]: [{ card: FEED, says: "It feeds." }, { card: FEED2 }] };
const opened = (partners?: FirstChoice["partners"]): Game =>
  ({ ...scaffold, content: { ...scaffold.content, firstChoice: { at: "start", cards: [BIG, OTHER], ...(partners === undefined ? {} : { partners }) } } }) as Game;
const start = (g: Game, n: number): GameState => newRun(g, { seed: seed(n), difficulty: "regular" });
const optionsOf = (s: GameState) => {
  const head = s.screen.screen === "reward" ? s.screen.queue[0] : undefined;
  if (head?.choice !== "card") throw new Error("not a card choice");
  return head.options;
};
const take = (g: Game, s: GameState, card: CardId) => {
  const r = step(g, s, legalAction(g, s, `takeCard:${card}`)!.action, { events: true });
  if (!r.ok) throw new Error("refused");
  return r;
};
const deckOf = (s: GameState): string[] => Object.values(s.run.deck).map((c) => `${c.card}@${c.tier}`);

describe("a first choice whose cards come with partners (ask delve J)", () => {
  const paired = opened(PARTNERS);
  const plain = opened();

  it("draws one of a card's partners by the run's key, at the starter's tier, and none for a card that names none", () => {
    const seen = new Set<string>();
    for (let n = 1; n <= 12; n++) {
      const [big, other] = optionsOf(start(paired, n));
      expect([FEED, FEED2]).toContain(big!.partner!.card);
      expect(big!.partner!.tier).toBe(big!.tier);
      expect(other).not.toHaveProperty("partner");
      seen.add(big!.partner!.card);
    }
    expect(seen.size).toBe(2);
  });

  it("moves no other draw of the run", () => {
    for (let n = 1; n <= 6; n++) {
      const strip = (s: GameState): unknown => JSON.parse(JSON.stringify(s, (k, v: unknown) => (k === "partner" || k === "contentHash" ? undefined : v)));
      expect(strip(start(paired, n))).toEqual(strip(start(plain, n)));
      const a = take(paired, start(paired, n), OTHER).state;
      const b = take(plain, start(plain, n), OTHER).state;
      expect(strip(a)).toEqual(strip(b));
    }
  });

  it("gives both cards in one action, each with its own event, the card before its partner", () => {
    const s = start(paired, 3);
    const partner = optionsOf(s)[0]!.partner!;
    expect(observe(paired, s).legal.map((l) => l.key)).toEqual([`takeCard:${BIG}`, `takeCard:${OTHER}`, "skipCard"]);
    const r = take(paired, s, BIG);
    expect(JSON.stringify(r.events).match(/"e":"cardGained"/g)).toHaveLength(2);
    expect(deckOf(r.state).slice(deckOf(s).length)).toEqual([`${BIG}@0`, `${partner.card}@${partner.tier}`]);
    expect(r.state.screen.screen).not.toBe("reward");
  });

  it("shows the partner's face and the pair's line on the page's view", () => {
    for (let n = 1; n <= 12; n++) {
      const s = start(paired, n);
      const obs = observe(paired, s);
      if (obs.screen.view !== "reward" || obs.screen.choice.choice !== "card") throw new Error("not a card choice");
      const [big, other] = obs.screen.choice.options;
      const id = optionsOf(s)[0]!.partner!.card;
      expect(big!.partner).toMatchObject({ card: id, name: paired.content.cards[id]!.name });
      expect(big!.says).toBe(id === FEED ? "It feeds." : undefined);
      expect(other).not.toHaveProperty("partner");
    }
  });

  // A run saved on its first choice before the game named partners keeps the choice it was dealt.
  it("opens a save that stands on a first choice with no partners, and gives the one card", () => {
    const saved = start(plain, 3);
    expect(observe(paired, saved).screen).toEqual(observe(plain, saved).screen);
    expect(deckOf(take(paired, saved, BIG).state)).toHaveLength(deckOf(saved).length + 1);
  });

  it("refuses a partner the game has no card for", () => {
    expect(() => start(opened({ [BIG]: [{ card: "nobody" as CardId }] }), 1)).toThrow("firstChoice offers nobody");
  });
});
