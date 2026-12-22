// A card played into the line (T4 unit line-bar; synthesis 2.1, 5.2, 9.1 `cardOp`): trick and plain points, a reader of
// each count read as it is played, the card acts, the rope, and the draw and energy after a ride. Promise 18, as a
// function of the game it reads so each break runs the same example on a planted copy. The plays go through core's
// play on planted fights (test/helpers/fixture.ts `plantFight`, `playIn`), whatever state the turn's hooks are in.

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, Game, GameState, Mechanic } from "../../../packages/core/src/index.ts";
import { defOf } from "../../../packages/core/src/index.ts";
import { STARTER } from "../content/keys.ts";
import { lineAfterDraw, lineCanPlay, lineCardOp, lineDraw, readerNow } from "../mechanics/line/cardop.ts";
import { cardLineOf, isPlain, lineCheck, symbolsAt } from "../mechanics/line/data.ts";
import { line } from "../mechanics/line/index.ts";
import { freshLine } from "../mechanics/line/state.ts";
import { LINE_TUNING } from "../mechanics/line/tuning.ts";
import type { BlessingId, DebtRun, Kind, LineState } from "../mechanics/types.ts";
import { KINDS, barOf } from "../mechanics/types.ts";
import type { FightOpts } from "./helpers/fight.ts";
import { read } from "./helpers/fight.ts";
import { FIXTURE_CARDS, FX, FX_MIX, failsAsExample, fixture, handUid, lineState, plantFight, plantHand, playIn, withLine, withTuning } from "./helpers/fixture.ts";

function handed(key: string, cards: readonly string[], opts: FightOpts = {}, game: Game = fixture): GameState {
  return plantHand(game, plantFight(key, [...STARTER, ...cards], opts, game), cards);
}

function playAll(game: Game, s: GameState, cards: readonly string[]): void {
  for (const k of cards) playIn(game, s, handUid(game, s, k));
}

/** Plays these cards and gives the line's state and the sim after. */
function after(cards: readonly string[], opts: FightOpts = {}, key: string = FX.ramp, game: Game = fixture, set: (s: LineState, es: EncSim) => void = () => {}): { readonly s: LineState; readonly es: EncSim } {
  const st = handed(key, cards, opts, game);
  set(lineState(game, st), read(game, st));
  playAll(game, st, cards);
  return { s: lineState(game, st), es: read(game, st) };
}

/** The points the last card played added to the line. */
const lastAdded = (s: LineState): number => s.cards[s.cards.length - 1]!.points;

const holding =
  (ids: readonly BlessingId[], awake = true): NonNullable<FightOpts["debt"]> =>
  (r: DebtRun) => ({ ...r, blessings: ids.map((id, i) => ({ id, god: "hands" as Kind, act: 1, debt: i + 1, awake })) });

/** A copy of the line whose card operation runs `before` around the real one, for a planted break. */
function lineAround(wrap: (es: EncSim, s: LineState, card: CardUid, run: () => void) => void): Game {
  const op = line.cardOp!;
  const planted = { ...line, cardOp: { ...op, apply: (es: EncSim, s: LineState, ev: string, n: number, at: { readonly card: CardUid; readonly target: never }) => (ev === "trick" ? wrap(es, s, at.card, () => op.apply(es, s, ev, n, at)) : op.apply(es, s, ev, n, at)) } };
  return withLine(planted as unknown as Mechanic);
}

/**
 * Promise 18: a reader counts symbols other cards put on the bar, never its own, and no reader counts a plain card;
 * the starter holds one weak trick of each kind (LN661).
 */
function promise18(game: Game): void {
  // Carve after a 360: three for each of the 360's two spins, not its own.
  expect(lastAdded(after(["three_sixty", "carve"], {}, FX.ramp, game).s)).toBe(3 + 3 * 2);
  // Carve after an Ollie, a plain card: nothing to count.
  expect(lastAdded(after(["ollie", "carve"], {}, FX.ramp, game).s)).toBe(3);
  // Showboat after a Double Flip; Grinder's Due after a Long Rail.
  expect(lastAdded(after(["double_flip", "showboat"], {}, FX.ramp, game).s)).toBe(3 + 5 * 2);
  expect(lastAdded(after(["long_rail", "darkslide"], {}, FX.ramp, game).s)).toBe(2 + 4 * 3);
  // Lean On It reads the Block of the grind tricks in the line: a plain card's Block (Brace's, Boneless's) is none of it.
  // T4 r4 verifier, finding 3: it read the Block she held, which the starter gives.
  expect(lastAdded(after(["brace", "boneless", "lean_on_it"], {}, FX.ramp, game).s), "Lean On It beside the starter's Block").toBe(0);
  expect(lastAdded(after(["brace", "fifty_fifty", "lean_on_it"], {}, FX.ramp, game).s), "half Fifty-Fifty's 5, none of Brace's").toBe(2);
  // Every reader in hand says what it would add; played, it adds that, its own print never among what it read.
  const all = ["smith", "hang_on", "kickflip", ...readers(game)];
  const st = plantHand(game, plantFight(FX.ramp, [...STARTER, ...all], {}, game), all, 99);
  playAll(game, st, ["smith", "hang_on", "kickflip"]);
  for (const k of readers(game)) {
    const uid = handUid(game, st, k);
    const now = readerNow(read(game, st), lineState(game, st), uid as CardUid)?.n ?? null;
    const d = cardLineOf(game, defOf(game, read(game, st).run, uid as CardUid))!;
    const blockBefore = read(game, st).enc.player.block;
    playIn(game, st, uid);
    const s = lineState(game, st);
    if (d.reader!.pays === "points") expect(lastAdded(s) - d.points[0], `${k} adds what it said`).toBe(now);
    else expect(read(game, st).enc.player.block - blockBefore - (block(game, k) ?? 0), `${k} gives the Block it said`).toBe(now);
  }
  // The starter holds one weak trick of each kind and nothing else that prints (LN661).
  expect(lineCheck(game).filter((f) => f.code === "line.starter-prints")).toEqual([]);
  const printing = game.content.starterDeck.filter((id) => {
    const d = cardLineOf(game, game.content.cards[id]!);
    return d !== null && !isPlain(d, 0);
  });
  expect(printing, "one trick of each kind").toHaveLength(KINDS.length);
}

/** Every reader card of the game the deck can hold one of each of. */
const readers = (game: Game): string[] => FIXTURE_CARDS.filter((k) => cardLineOf(game, game.content.cards[(k === FX_MIX ? FX_MIX : k) as never]!)?.reader !== undefined);

/** A card's own Block on its face at tier 0, beside what its reader gives. */
function block(game: Game, k: string): number | undefined {
  const def = game.content.cards[k as never]!;
  if (def.type === "junk") return undefined;
  const op = def.base.effect.find((o) => o.op === "block");
  return op === undefined ? 0 : ((op as { readonly amount: number }).amount as number);
}

describe("a card played into the line", () => {
  it("promise 18: a reader counts the symbols other cards put on the bar, never its own, and no plain card; the starter holds one trick of each kind", () => {
    promise18(fixture);
  });

  it("break: a reader that counts its own symbol, caught by promise 18", () => {
    const own = lineAround((es, s, card, run) => {
      const d = cardLineOf(es.game, defOf(es.game, es.run, card))!;
      if (d.reader === undefined) return run();
      const print = symbolsAt(d, 0);
      for (const k of KINDS) s.bar[k] += print[k];
      run();
      for (const k of KINDS) s.bar[k] -= print[k];
    });
    failsAsExample(() => promise18(own));
  });

  it("break: a reader that counts a plain card, caught by promise 18", () => {
    const plain = lineAround((es, s, card, run) => {
      const d = cardLineOf(es.game, defOf(es.game, es.run, card))!;
      const plains = s.cards.filter((c) => c.plain).length;
      if (d.reader === undefined || plains === 0) return run();
      for (const k of KINDS) s.bar[k] += plains;
      run();
      for (const k of KINDS) s.bar[k] -= plains;
    });
    failsAsExample(() => promise18(plain));
  });

  it("a card's points are trick points when it prints a symbol and plain points when it prints none; a reader's are trick points", () => {
    const { s } = after(["kickflip", "ollie", "owe_it"], { debt: holding(["callus", "more"]) });
    expect([s.trickPoints, s.plainPoints]).toEqual([9 + 2 * 3, 6 + 3]);
    expect(s.cards.map((c) => [c.key, c.points, c.plain])).toEqual([
      ["kickflip", 9, false],
      ["ollie", 6, true],
      ["owe_it", 3 + 6, true],
    ]);
  });

  it("a reader of each count the line keeps: Dig In and Late Grab pay Block, the rest points, each as it is played", () => {
    expect(after(["long_rail", "dig_in"]).es.enc.player.block, "Long Rail's 6 and 3 for each of its grinds").toBe(6 + 9);
    expect(lastAdded(after(["hang_on", "hold_tight"]).s), "two Hands held with two Grip").toBe(2 + 4 * 2);
    const spent = handed(FX.ramp, ["hang_on", "hold_tight"]);
    playIn(fixture, spent, handUid(fixture, spent, "hang_on"));
    lineState(fixture, spent).grip = 1;
    playIn(fixture, spent, handUid(fixture, spent, "hold_tight"));
    expect(lastAdded(lineState(fixture, spent)), "two Hands, but one Grip left").toBe(2 + 4 * 1);
    expect(after(["hang_on", "late_grab"]).es.enc.player.block).toBe(2 * 2);
    expect(lastAdded(after(["smith", FX_MIX]).s), "kinds on the bar").toBe(2 + 3 * 2);
    expect(lastAdded(after(["long_way_round"], {}, FX.ramp, fixture, (s) => void (s.ridden = 2)).s)).toBe(3 + 8 * 2);
    expect(lastAdded(after(["fifty_fifty", "boardslide", "lean_on_it"]).s), "half the 5 and 6 Block of two grind tricks").toBe(5);
    expect(lastAdded(after(["owe_it"], { debt: holding(["callus", "more"], false) }).s), "a blessing asleep is not counted").toBe(3);
    expect(lastAdded(after(["pay_them_back"], { debt: (r) => ({ ...r, letGo: [1, 2] }) }).s)).toBe(3 + 6 * 2);
  });

  it("the card acts: a Wind Up waits for the next spin trick, Scab Over keeps her Block, Death Grip arms its free wipe-out", () => {
    const { s } = after(["wind_up", "scab_over", "handplant"]);
    expect([s.windUps, s.keepBlock, s.deathGrip]).toEqual([1, true, { armed: true, spent: false }]);
  });

  it("a word to the line it does not know is an error", () => {
    const st = handed(FX.ramp, ["kickflip"]);
    const es = read(fixture, st);
    expect(() => lineCardOp.apply(es, lineState(fixture, st), "bail", 1, { card: handUid(fixture, st, "kickflip") as CardUid, target: null })).toThrow(/does not know/);
  });

  it("Shrine Nose: the turn's first trick adds 6 for the energy it costs, a plain card first takes none of it; Cracked Deck: each trick its points more a blessing awake", () => {
    expect(after(["ollie", "kickflip", "pop_shove_it"], { parts: ["shrine_nose"] }).s.cards.map((c) => c.points)).toEqual([6, 9 + LINE_TUNING.parts.shrineNose, 5]);
    expect(after(["ollie", "kickflip"], { parts: ["cracked_deck"], debt: holding(["callus", "more"]) }).s.cards.map((c) => c.points)).toEqual([6, 9 + 2 * LINE_TUNING.parts.crackedDeck]);
  });

  it("a card that prints a grind cannot be played while she is Roped, and says so; another kind can", () => {
    const st = handed(FX.ramp, ["fifty_fifty", "smith", "kickflip"]);
    const s = lineState(fixture, st);
    s.roped = true;
    const es = read(fixture, st);
    const can = (k: string) => lineCanPlay(es, s, handUid(fixture, st, k) as CardUid, null as never);
    expect([can("fifty_fifty"), can("smith"), can("kickflip")]).toEqual(["Roped: no grinds this turn.", "Roped: no grinds this turn.", null]);
  });

  it("after a ride (`rode`, never the closing-in count: T5 r7): Night Wheels draws three more and Afterglow gives an energy; a wipe-out takes one, once", () => {
    const st = plantFight(FX.ramp, STARTER, { parts: ["night_wheels"], debt: holding(["afterglow"]) });
    const s = lineState(fixture, st);
    const es = read(fixture, st);
    expect(lineDraw(es, s, 5)).toBe(5);
    s.closing = 1;
    expect(lineDraw(es, s, 5), "the count alone draws nothing").toBe(5);
    s.rode = true;
    expect(lineDraw(es, s, 5)).toBe(5 + LINE_TUNING.parts.nightWheels);
    es.enc.player.energy = 3;
    s.wipedOut = true;
    lineAfterDraw(es, s);
    expect([es.enc.player.energy, s.wipedOut], "one off for the wipe-out, one back for Afterglow").toEqual([3, false]);
    s.rode = false;
    s.wipedOut = true;
    lineAfterDraw(es, s);
    expect(es.enc.player.energy).toBe(2);
  });

  it("the codex arm locks a played trick out of the deck until she lands: held out at the draw, back in the discard pile at the landing", () => {
    const codex = withTuning({ bargain: "codex" });
    const st = handed(FX.ramp, ["kickflip", "ollie"], {}, codex);
    playAll(codex, st, ["kickflip", "ollie"]);
    const s = lineState(codex, st);
    const es = read(codex, st);
    const kick = s.cards[0]!.uid;
    expect(s.locked, "the trick, not the plain card").toEqual([kick]);
    lineDraw(es, s, 5);
    expect([es.enc.piles.discard.includes(kick as CardUid), es.enc.piles.exhausted.includes(kick as CardUid)]).toEqual([false, true]);
    freshLine(es, s);
    expect([es.enc.piles.discard.includes(kick as CardUid), es.enc.piles.exhausted.includes(kick as CardUid), s.locked]).toEqual([true, false, []]);
  });

  it("what a reader in hand would add now, and nothing for a card that reads nothing", () => {
    const st = handed(FX.ramp, ["three_sixty", "carve", "kickflip"]);
    playIn(fixture, st, handUid(fixture, st, "three_sixty"));
    const es = read(fixture, st);
    const s = lineState(fixture, st);
    expect(readerNow(es, s, handUid(fixture, st, "carve") as CardUid)?.n).toBe(6);
    expect(readerNow(es, s, handUid(fixture, st, "kickflip") as CardUid)).toBeNull();
    expect(barOf(symbolsAt(cardLineOf(fixture, fixture.content.cards["carve" as never]!)!, 0))).toEqual(barOf({ spin: 1 }));
  });
});
