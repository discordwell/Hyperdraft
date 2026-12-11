// T5 r4's findings (the run's results/T5/r4/p0/looker-*.md; LN42): one test for each defect the fixer took, each failing
// until the defect is fixed at its cause. A finding's id is its looker's (R for the rules looker's numbered findings).

import { describe, expect, it } from "vitest";
import type { CardUid, Game, GameState } from "../../../packages/core/src/index.ts";
import { caseId, relicId } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../content/index.ts";
import { trophyId } from "../content/keys.ts";
import type { KindKey } from "../mechanics/pen/cards.ts";
import { STARTER, kindId } from "../mechanics/pen/cards.ts";
import { penValue } from "../mechanics/pen/value.ts";
import type { TrophyKey } from "../mechanics/types.ts";
import { sized } from "../players/sizes.ts";
import { deckOf, edit, holdIn, penIn, play, press, read, toHand } from "./helpers/pen-fixture.ts";

/** A fight of the real pack: the case by its key, the deck by kind, the run's trophies, on a seed (as probes-r3's). */
function packFight(key: string, deck: readonly KindKey[], trophies: readonly TrophyKey[] = [], seed = 1, hp = 70): GameState {
  return encounterState(
    pack,
    { caseId: caseId(`beast_${key}`), difficulty: "regular", soured: false, deck: deck.map((k) => ({ card: kindId(k), upgraded: false, tier: 0 })), relics: trophies.map((k) => relicId(trophyId(k))), flags: [], hp },
    seed,
  );
}

const value = (s: GameState): number => penValue(read(s, pack), penIn(s, pack));

/** A fight of the pack at an act's size, the named cards put in hand (the first copies of each kind), Hard. */
function sizedFight(act: 1 | 2 | 3, key: string, deck: readonly KindKey[], inHand: readonly KindKey[]): { readonly game: Game; readonly s: GameState; readonly uids: readonly CardUid[] } {
  const game = sized(pack, { act, bps: 10_000 });
  const s0 = encounterState(game, { caseId: caseId(`beast_${key}`), difficulty: "hard", soured: false, deck: deck.map((k) => ({ card: kindId(k), upgraded: false, tier: 0 })), relics: [], flags: [], hp: 70 }, 1);
  const taken = new Set<CardUid>();
  const uids = inHand.map((k) => {
    const u = deckOf(s0, k).find((x) => !taken.has(x))!;
    taken.add(u);
    return u;
  });
  const s = edit(s0, (es) => {
    for (const h of [...es.enc.piles.hand]) es.enc.piles.discard.push(h.uid);
    es.enc.piles.hand = [];
    for (const u of uids) toHand(es, u);
  }, game);
  return { game, s, uids };
}

/** Each card played in order (none aimed), then the door: the state after the press. */
function playAll(game: Game, s: GameState, uids: readonly CardUid[], door: "hold" | "shut"): GameState {
  let st = s;
  for (const u of uids) st = play(st, u, null, game).state;
  return press(st, door, game).state;
}

describe("R2: the leaf prices a held door by its catch, not by the cards the deck owns", () => {
  // The boss fight's opening with both moths held behind bars that hold them and the Counting Man loose, far from his
  // nerve: the board on which the reference player, with one Head Count, Everybody Back In or Jump Cut in the starter,
  // held the moths for a card it never played, threw their bars down at last and lost the boss (dev seed 1000003).
  const heldMoths = (eleventh: KindKey): GameState =>
    edit(packFight("boss", [...STARTER, eleventh]), (es, p) => {
      const moths = es.enc.enemies.filter((e) => e.enemy === "beast_moth");
      for (const m of moths) {
        m.hp = 0;
        holdIn(es, p, m.uid);
      }
      p.bars = 14;
    }, pack);

  it("a held-door card the hand has not drawn adds nothing to the held moths: Head Count's deck prices them as a dead card's", () => {
    // Day One Hundred with no days does nothing, and is quiet as Head Count is. Before the fix each held moth was worth 2
    // more for each held-door card the deck owned.
    expect(value(heldMoths("head_count"))).toBe(value(heldMoths("day_hundred")));
  });

  it("Jump Cut adds no day of its own: a deck whose one day card is Jump Cut prices a held door as a deck of no day card", () => {
    // Turn It Up is as loud as Jump Cut and reads nothing. Before the fix Jump Cut was counted as an adder and a reader,
    // so holding at all was worth 5 more, and every day on the door 0.13 where it is worth 0.05.
    expect(value(heldMoths("jump_cut"))).toBe(value(heldMoths("turn_up")));
    const withDays = (k: KindKey): number => value(edit(heldMoths(k), (_es, p) => void (p.days = 12), pack));
    expect(withDays("jump_cut")).toBe(withDays("turn_up"));
  });
});

// LN42 (finding 1): each route read beside the strongest plain decks of its size. Each test below holds the cause the
// fixer found and tested for one route's shortfall, on the route's own arranged turn against the plain card it competes
// with for the slot; the readings are in the fixer's report.
describe("R1, the pot: the arranged pot covers a grown thing's gap", () => {
  // Cause: a prize of 5 made two prizes and a doubling 20, short of a fresh moth's 24 at Act 2's size, so the pot lured
  // only things already near their nerve and was spent on them at every press (usage at Act 2: the pot at 10 to 14 when
  // its scalers were played). At 8, the same turn covers a fresh moth's gap, and the moth pushes nothing.
  it("two A Prize Nobody Asked For and a Raise the Stakes bring a fresh Hall Moth of Act 2's size in at the press, pushing nothing", () => {
    const { game, s, uids } = sizedFight(2, "moths", ["prize", "prize", "raise_stakes", "duck", "duck", "duck", "duck", "duck"], ["prize", "prize", "raise_stakes"]);
    const after = playAll(game, s, uids, "hold");
    const p = penIn(after, game);
    expect(p.inside).toHaveLength(1);
    // Its whole push (strain 18) was paid by the prize: the pen holds it with no bar.
    expect(Object.values(p.took)[0]).toBeGreaterThanOrEqual(18);
    expect(p.bars).toBe(0);
  });
});

describe("R1, Hype: the arranged count is bars past what a plain find puts up", () => {
  // Cause: Hype came 2 a Wait For It, so the scalers read 4 to 6 (usage at Act 2: Crowd Barrier played at Hype 6.2,
  // The Unboxing at 3.9) and did what one plain find does; the route's deck had fewer bars than the plain deck. Retuned
  // on the bars side (Wait For It 4 Hype, Crowd Barrier three times it); Fright from The Unboxing at 4 a Hype read no
  // better (10.57 against 10.32).
  it("a Crowd Barrier after two Wait For It puts up more bars than a Steel Bars", () => {
    const { game, s, uids } = sizedFight(2, "moths", ["wait_for_it", "wait_for_it", "crowd_barrier", "steel_bars", "duck", "duck", "duck", "duck"], ["wait_for_it", "wait_for_it", "crowd_barrier", "steel_bars"]);
    const [w1, w2, barrier, steel] = uids as [CardUid, CardUid, CardUid, CardUid];
    const built = play(play(s, w1, null, game).state, w2, null, game).state;
    const barsOf = (st: GameState): number => penIn(st, game).bars;
    const byBarrier = barsOf(play(built, barrier, null, game).state) - barsOf(built);
    const bySteel = barsOf(play(built, steel, null, game).state) - barsOf(built);
    expect(byBarrier).toBeGreaterThan(bySteel);
  });
});
