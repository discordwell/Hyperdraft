// Her plain sources follow her deck by themselves: six of them, seven for a bigger deck, in the colours its cards ask
// for, a special source standing where a plain one would.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { deckCards, legalActions, step } from "../../../packages/core/src/index.ts";
import { DECK_CARDS, game } from "../content/index.ts";
import { STARTER } from "../content/keys.ts";
import { plainSources, sourcesLine } from "../mechanics/fall/button.ts";
import { FALL_TUNING } from "../mechanics/fall/tuning.ts";
import type { Colour } from "../mechanics/types.ts";
import { COLOURS } from "../mechanics/types.ts";
import { collecting, fresh, id, plain, taking } from "./helpers/run.ts";

const deck = (...keys: readonly string[]) => keys.map((k) => ({ card: id(k), tier: 0 }));
const total = (n: Readonly<Record<Colour, number>>): number => COLOURS.reduce((sum, c) => sum + n[c], 0);
/** Cards of the pack in one colour alone that ask for this much of it, by key. */
const asking = (colour: Colour, pips: number): string[] =>
  Object.entries(DECK_CARDS).filter(([, c]) => c.data.kind !== "source" && c.data.colours.length === 1 && c.data.faces[0].cost.pips[colour] === pips).map(([k]) => k);

describe("how many sources, and of which colours", () => {
  it("is three Glow and three Drift for the deck a run starts with", () => {
    expect(plainSources(game, deck(...STARTER))).toEqual({ glow: 3, drift: 3, heat: 0 });
  });

  it("is seven from twelve cards on", () => {
    const eleven = Array.from({ length: FALL_TUNING.sources.from - 1 }, () => "rockfish");
    expect(total(plainSources(game, deck(...eleven, "goatfish")))).toBe(FALL_TUNING.sources.more);
    expect(total(plainSources(game, deck(...eleven)))).toBe(FALL_TUNING.sources.few);
  });

  it("gives a colour no fewer than its dearest card asks for, however few of them there are", () => {
    for (const c of COLOURS) {
      const many = asking(COLOURS.find((x) => x !== c)!, 1).slice(0, 5);
      for (const [key, card] of Object.entries(DECK_CARDS)) {
        const pips = card.data.faces[0].cost.pips[c] ?? 0;
        if (pips > 0) expect(plainSources(game, deck(...many, ...many, ...many, key))[c], key).toBeGreaterThanOrEqual(pips);
      }
    }
  });

  it("lets a special source take the place of a plain one of its colour", () => {
    const special = Object.entries(DECK_CARDS).filter(([, c]) => c.data.kind === "source" && c.data.source?.basic !== true);
    expect(special.length).toBeGreaterThan(0);
    const bare = plainSources(game, deck(...STARTER));
    for (const [key, card] of special) {
      const with1 = plainSources(game, deck(...STARTER, key));
      expect(total(with1), key).toBe(FALL_TUNING.sources.few - 1);
      const mine = card.data.colours.filter((c) => bare[c] > 0);
      if (mine.length > 0) expect(mine.some((c) => with1[c] === bare[c] - 1), key).toBe(true);
    }
  });

  it("keeps the colours a deck holds when none of its cards asks for one", () => {
    expect(plainSources(game, deck("rockfish", "wreckfish", "nip", "source-heat", "source-heat"))).toEqual({ glow: 0, drift: 0, heat: FALL_TUNING.sources.few });
  });
});

describe("her sources in a run", () => {
  const start = fresh(collecting(false));

  it("follow a card as she takes it, with no press of hers", () => {
    const [heat] = asking("heat", 1);
    expect(plain(start)).toEqual({ glow: 3, drift: 3, heat: 0 });
    const s = taking(collecting(false), start, [heat!, heat!]);
    expect(plain(s).heat).toBeGreaterThan(0);
    expect(total(plain(s))).toBe(FALL_TUNING.sources.more);
  });

  it("are right on every page of a run and in every fight, whatever she takes", () => {
    const g = collecting(false);
    let s: GameState = start;
    const right = (at: Game, x: GameState) => plainSources(at, deckCards(x.run));
    for (let i = 0; i < 25; i++) {
      const options = Object.keys(DECK_CARDS).filter((k) => DECK_CARDS[k]!.rarity !== "starter" && DECK_CARDS[k]!.data.source?.basic !== true);
      s = taking(g, s, [options[(i * 7) % options.length]!]);
      expect(plain(s), `after ${i + 1} cards`).toEqual(right(g, s));
      const next = legalActions(g, s).find((l) => l.action.t === "travel");
      const r = next === undefined ? null : step(g, s, next.action);
      if (r?.ok === true) expect(plain(r.state)).toEqual(right(g, r.state));
    }
  });

  it("are said in one line", () => {
    expect(sourcesLine(game, deckCards(start.run))).toBe("6 sources: 3 Glow, 3 Drift");
    const special = Object.keys(DECK_CARDS).find((k) => DECK_CARDS[k]!.data.kind === "source" && DECK_CARDS[k]!.data.colours.join() === "glow" && DECK_CARDS[k]!.data.source?.basic !== true)!;
    expect(sourcesLine(game, deckCards(taking(collecting(false), start, [special]).run))).toBe("6 sources: 2 Glow, 3 Drift, 1 other");
  });
});
