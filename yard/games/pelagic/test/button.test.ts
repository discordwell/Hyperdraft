// The button (T4 unit fall-run, promise 20): the count and colours of basic sources from the deck's spells by the
// research's rule (docs/yard/pelagic/research/mana.md 7.1, `research/mana/table.py answer`), its one line, a change by
// hand that stands, and its place on every screen where the deck changes (11.2).

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { cardId, deckCards, legalAction, legalActions, newRun, observe, rollFenceStock, seed, step } from "../../../packages/core/src/index.ts";
import { MAP } from "../../stub-map/content/index.ts";
import { STARTER } from "../content/keys.ts";
import type { ButtonDeck, Draws } from "../mechanics/fall/button.ts";
import { answerSentence, basicsIn, buttonAnswer, buttonLine, drawsOf, needed, shortSentence, sourceCount } from "../mechanics/fall/button.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { fallHub, fallSettings } from "../mechanics/fall/gang.ts";
import { leanWeight } from "../mechanics/fall/lean.ts";
import { FALL } from "../mechanics/types.ts";
import { inHand, read } from "./helpers/fight.ts";
import { HUNT, deal, game, withFall, withFallModule } from "./helpers/fixture.ts";

/** A deck by card key, each at tier 0. */
const deckOf = (keys: readonly string[]): ButtonDeck => keys.map((k) => ({ card: cardId(idOf(k)) }));
const STARTER_SPELLS = STARTER.filter((k) => !k.startsWith("source-"));
const sources = (glow: number, drift: number): string[] => [...Array<string>(glow).fill("source-glow"), ...Array<string>(drift).fill("source-drift")];

/** Synthesis 9's example deck: the starter's spells and three cards found, over four Glow and four Drift sources. */
const EXAMPLE_SPELLS = [...STARTER_SPELLS, "lanternfish", "brittle-star", "settle"];

/** The fixture with the fall's setting and the reward roll's weight wired, on the map's fixture rows (no stop of its own). */
const mapped: Game = (() => {
  const g = withFallModule(game, { settings: fallSettings, offerWeight: leanWeight });
  return { ...g, content: { ...g.content, map: MAP } };
})();

const PRESS = `mech:${FALL}:button`;
const keys = (s: GameState): string[] => legalActions(mapped, s).map((l) => l.key as string);

function take(s: GameState, key: string): GameState {
  const l = legalAction(mapped, s, key);
  if (l === null) throw new Error(`${key} is not taken here`);
  const r = step(mapped, s, l.action, { events: false });
  if (!r.ok) throw new Error(`${key} was refused: ${r.rejected.reason}`);
  return r.state;
}

/** The button's line on a screen, as the observation shows its offer, or null where it is not offered. */
function lineOn(s: GameState): string | null {
  const v = observe(mapped, s).screen;
  const hub = "hub" in v ? (v.hub ?? []) : [];
  return hub.find((h) => h.key === PRESS)?.gives ?? null;
}

/** A run's first board: the starter deck, the map's first row to choose. */
const board = (): GameState => newRun(mapped, { seed: seed(1), difficulty: "regular" });

/** The reward screen after a fight won with Nip, the deck as given. */
function rewardAfter(deck: readonly string[]): GameState {
  const s = withFall(mapped, deal(mapped, HUNT.alone, deck), (f, es) => {
    f.mana = { glow: 0, drift: 1, heat: 0, any: 0 };
    es.enc.enemies[0]!.hp = 1;
  });
  const [nip] = inHand(mapped, s, idOf("nip"));
  const after = take(s, `play:${nip}:e${read(mapped, s).enc.enemies[0]!.uid}`);
  expect(after.screen.screen).toBe("reward");
  return after;
}

/** The Fence opened on a board, as a shop stop opens it. */
function fenceOn(s: GameState): GameState {
  const run = { ...s.run, gold: 999 };
  return { ...s, run, screen: { screen: "fence", stock: rollFenceStock(mapped, run) } };
}

/**
 * `table.py answer`'s needs (mulligan none, a hand of seven on the play, which draws as Pelagic's six and a draw does):
 * for each deck size N and sources L, the least sources of a colour for a spell of mana value M with P pips of it, at
 * (M, P) = (1,1), (2,1), (2,2), (3,1), (3,2), (4,1), (4,2), (5,3).
 */
const MP: readonly (readonly [number, number])[] = [
  [1, 1],
  [2, 1],
  [2, 2],
  [3, 1],
  [3, 2],
  [4, 1],
  [4, 2],
  [5, 3],
];
const TABLE_PY: readonly (readonly [number, number, readonly number[]])[] = [
  [13, 5, [3, 3, 4, 2, 4, 2, 3, 3]],
  [15, 6, [4, 3, 5, 3, 4, 2, 4, 4]],
  [18, 7, [4, 4, 6, 3, 5, 3, 4, 5]],
  [20, 8, [5, 4, 7, 4, 6, 3, 5, 6]],
  [25, 10, [6, 5, 9, 5, 7, 4, 6, 7]],
  [30, 13, [8, 7, 11, 6, 9, 5, 8, 10]],
  [40, 17, [10, 9, 14, 8, 12, 7, 11, 13]],
];
const TABLE_DRAWS: Draws = { hand: 7, firstTurnDraw: false, redeal: false };

/**
 * The same needs under Pelagic's own draws (promise 19: six and a draw on turn one; a six with no source or nothing but
 * sources dealt again once, free), at (M, P) = (1,1), (2,1), (3,1), (2,2), (3,2), from the research's sums with the
 * redeal as its mulligan.
 */
const OWN: readonly (readonly [number, number, readonly number[]])[] = [
  [13, 5, [3, 3, 2, 4, 4]],
  [18, 7, [4, 4, 3, 6, 5]],
  [19, 7, [5, 4, 3, 6, 5]],
  [20, 8, [5, 4, 4, 7, 6]],
  [25, 10, [6, 5, 5, 9, 7]],
];

describe("the button", () => {
  it("promise 20: the starter's line, held to table.py answer", () => {
    const answered = [...sources(3, 2), ...STARTER_SPELLS];
    const a = buttonAnswer(game, deckOf(answered));
    expect(a.basics).toEqual({ glow: 3, drift: 2, heat: 0 });
    expect(answerSentence(a)).toBe("5 sources: 3 Glow, 2 Drift, for a curve of 1.5");
    expect(shortSentence(a)).toBe("Drift is 1 short of casting Bosun on turn 2 nine times in ten.");
    expect(buttonLine(game, deckOf(answered))).toBe("5 sources: 3 Glow, 2 Drift, for a curve of 1.5. Drift is 1 short of casting Bosun on turn 2 nine times in ten.");
    // The starter as dealt holds six: the line reads what is held against the answer.
    expect(buttonLine(game, deckOf(STARTER))).toBe("You hold 6 sources; the button says 5.");
  });

  it("promise 20: the example deck's line, held to table.py answer", () => {
    const a = buttonAnswer(game, deckOf([...sources(4, 4), ...EXAMPLE_SPELLS]));
    expect(a.basics).toEqual({ glow: 4, drift: 3, heat: 0 });
    expect(answerSentence(a)).toBe("7 sources: 4 Glow, 3 Drift, for a curve of 1.5");
    expect(shortSentence(a)).toBe("Drift is 1 short of casting Bosun on turn 2 nine times in ten.");
    expect(buttonLine(game, deckOf([...sources(4, 4), ...EXAMPLE_SPELLS]))).toBe("You hold 8 sources; the button says 7.");
    expect(buttonLine(game, deckOf([...sources(4, 3), ...EXAMPLE_SPELLS]))).toBe(
      "7 sources: 4 Glow, 3 Drift, for a curve of 1.5. Drift is 1 short of casting Bosun on turn 2 nine times in ten.",
    );
  });

  it("promise 20: each colour's need is table.py answer's, sum for sum", () => {
    for (const [N, L, want] of TABLE_PY) expect(MP.map(([M, P]) => needed(N, L, M, P, TABLE_DRAWS)), `${N} cards, ${L} sources`).toEqual(want);
  });

  it("promise 20: under Pelagic's own draws, the free redeal stands as the mulligan", () => {
    const own = drawsOf(game);
    expect(own).toEqual({ hand: 6, firstTurnDraw: true, redeal: true });
    const at: readonly (readonly [number, number])[] = [
      [1, 1],
      [2, 1],
      [3, 1],
      [2, 2],
      [3, 2],
    ];
    for (const [N, L, want] of OWN) expect(at.map(([M, P]) => needed(N, L, M, P, own)), `${N} cards, ${L} sources`).toEqual(want);
  });

  it("promise 20: the count is table.py answer's S, never fewer than four", () => {
    // [spells, their mana value in all, cheap draws, table.py's S] (`half_up((n x share - 0.28 d) / (1 - share))`).
    const rows: readonly (readonly [number, number, number, number])[] = [
      [8, 12, 0, 5],
      [8, 12, 1, 4],
      [11, 16, 0, 7],
      [11, 16, 1, 6],
      [11, 17, 2, 6],
      [20, 40, 3, 11],
    ];
    for (const [n, T, d, S] of rows) expect(sourceCount(n, T, d), `${n} spells, ${T} in all, ${d} cheap`).toBe(S);
    // table.py says 1 for two cheap spells; the button never says fewer than four (11.2).
    expect(sourceCount(2, 2, 0)).toBe(4);
    expect(sourceCount(0, 0, 0)).toBe(4);
  });

  it("promise 20: pressing it sets the basics to its answer and changes no other card", () => {
    const s = board();
    expect(keys(s)).toContain(PRESS);
    expect(lineOn(s)).toBe("You hold 6 sources; the button says 5.");
    const others = deckCards(s.run).filter((c) => !c.card.startsWith("source_")).map((c) => c.uid);
    const after = take(s, PRESS);
    expect(basicsIn(mapped, deckCards(after.run))).toEqual({ glow: 3, drift: 2, heat: 0 });
    expect(deckCards(after.run).filter((c) => !c.card.startsWith("source_")).map((c) => c.uid)).toEqual(others);
    // Held as answered, it is not offered.
    expect(keys(after)).not.toContain(PRESS);
    expect(after.screen.screen).toBe("board");
  });

  it("promise 20: a change by hand stands, and the line then reads what is held against the answer", () => {
    const pressed = take(board(), PRESS);
    // One more Glow: the deck keeps it, and the line says so.
    const more = take(pressed, `setting:${FALL}:add:glow`);
    expect(basicsIn(mapped, deckCards(more.run))).toEqual({ glow: 4, drift: 2, heat: 0 });
    expect(lineOn(more)).toBe("You hold 6 sources; the button says 5.");
    // A Drift swapped for a Glow: the same count, so the line reads the colours.
    const swapped = take(more, `setting:${FALL}:remove:drift`);
    expect(basicsIn(mapped, deckCards(swapped.run))).toEqual({ glow: 4, drift: 1, heat: 0 });
    expect(lineOn(swapped)).toBe("You hold 4 Glow, 1 Drift; the button says 3 Glow, 2 Drift.");
    // A setting is never in legalActions, and ends no day.
    expect(keys(swapped).some((k) => k.startsWith("setting:"))).toBe(false);
    expect(swapped.run.day).toBe(pressed.run.day);
  });

  it("promise 20: it is offered on the board, on a reward screen and at the cleaners, and never in a fight", () => {
    const s = board();
    expect(lineOn(s)).not.toBeNull();
    const reward = rewardAfter(["nip", "source-drift", "rockfish", "grouper", "goatfish"]);
    expect(keys(reward)).toContain(PRESS);
    expect(lineOn(reward)).toBe(buttonLine(mapped, deckCards(reward.run)));
    const fence = fenceOn(s);
    expect(keys(fence)).toContain(PRESS);
    expect(lineOn(fence)).toBe("You hold 6 sources; the button says 5.");
    expect(take(fence, PRESS).screen.screen).toBe("fence");
    const fight = deal(mapped, HUNT.alone, STARTER);
    expect(keys(fight)).not.toContain(PRESS);
  });

  it("is a finite offer the players may leave, worth a health a fight", () => {
    expect(fallHub.leave?.worth?.(game, "button")).toBe(1);
  });
});
