// Every card kind of the probe pack played through the engine at both faces, and the trophies the cage reads as a card
// plays (synthesis 4, 3.1, 3.2 and 8.4; the T4 r1 verifier's findings 3 and 6: a card word set by hand in a test and
// never played through its card can break with no test failing). Each example sets an opening position on the cage's
// fixture, plays the card from the hand through the engine and reads back what its words say it does. A card's numbers
// are read from its kind (`mechanics/cage/cards.ts`), so A3's numbers keep these examples, and a word that reads the
// wrong count, or none, fails them.

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, EnemyUid, Game, GameState, StatusStacks } from "../../../packages/core/src/index.ts";
import { legalActions } from "../../../packages/core/src/index.ts";
import { STARSTRUCK } from "../content/keys.ts";
import type { Kind, KindKey } from "../mechanics/cage/cards.ts";
import { KINDS, KIND_KEYS } from "../mechanics/cage/cards.ts";
import { boxed } from "../mechanics/cage/box.ts";
import { CAGE_POOL, cageTuning } from "../mechanics/cage/tuning.ts";
import type { CageState, TrophyKey } from "../mechanics/types.ts";
import { DARE } from "../mechanics/types.ts";
import { CARDS } from "../content/pool/skeleton.ts";
import type { Entry } from "./helpers/cage-fixture.ts";
import { THING, act, cageIn, deckOf, edit, endTurn, fightOf, fixture, frighten, frightOf, play, putIn, read, stacksOn, thingAt, toHand } from "./helpers/cage-fixture.ts";

type Opts = { readonly game?: Game; readonly trophies?: readonly TrophyKey[]; readonly filler?: number };

/**
 * A fight of `key` with the cards of `cards` (each at its tier) among Ducks, every one of them in the hand, and the cage
 * changed: an opening position. Returns the state and the cards' uids in the order given.
 */
function opening(key: string, cards: readonly (readonly [KindKey, number])[], change: (es: EncSim, c: CageState) => void = () => {}, opts: Opts = {}): { readonly s: GameState; readonly uids: readonly CardUid[] } {
  const game = opts.game ?? fixture;
  const deck: Entry[] = [...cards, ...Array.from({ length: opts.filler ?? 5 }, (): Entry => "duck")];
  const s0 = fightOf(key, deck, { game, trophies: opts.trophies ?? [] });
  const byKind = new Map<KindKey, CardUid[]>();
  const uids = cards.map(([k]) => {
    const left = byKind.get(k) ?? deckOf(s0, k);
    byKind.set(k, left.slice(1));
    return left[0]!;
  });
  const s = edit(s0, (es, c) => {
    for (const u of uids) toHand(es, u);
    change(es, c);
  }, game);
  return { s, uids };
}

/** One card at a tier, in the hand. */
const one = (key: string, card: KindKey, tier: number, change?: (es: EncSim, c: CageState) => void, opts: Opts = {}) => {
  const o = opening(key, [[card, tier]], change, opts);
  return { s: o.s, uid: o.uids[0]! };
};

/** What a step added to a thing's Fright. */
const moved = (before: GameState, after: GameState, uid: EnemyUid): number => frightOf(after, uid) - frightOf(before, uid);

const faceAt = (k: KindKey, tier: number) => ((KINDS[k] as Kind)[tier === 0 ? "base" : "upgraded"]);
/** A kind's number for one of its words at a tier: a cage word's `n`, or its Block, bet or put-back. */
function num(k: KindKey, tier: number, word: string): number {
  for (const o of faceAt(k, tier).ops) {
    if ("cage" in o && o.cage === word) return o.n;
    if ("block" in o && word === "block") return o.block;
    if ("bet" in o && word === "bet") return o.bet;
  }
  throw new Error(`${k} says no ${word} at tier ${tier}`);
}
/** A kind's number for a word it may carry (a floor the pool gave a probe's card, A3 r1 F2), or 0. */
function opt(k: KindKey, tier: number, word: string): number {
  try {
    return num(k, tier, word);
  } catch {
    return 0;
  }
}
/** A kind's Loud number at a tier. */
const loud = (k: KindKey, tier: number): number => faceAt(k, tier).loud;

const TIERS = [0, 1] as const;
const hand = (s: GameState): number => read(s).enc.piles.hand.length;
const block = (s: GameState): number => read(s).enc.player.block;
const exhausted = (s: GameState, uid: CardUid): boolean => read(s).enc.piles.exhausted.includes(uid);
const bets = (s: GameState): number => (read(s).enc.mech![DARE] as unknown as { bets: number }).bets;
/** Puts the things at these places in the row in the cage, each with that much panic. */
const inCage = (...at: readonly (readonly [number, number])[]) => (es: EncSim, c: CageState): void => {
  for (const [i, panic] of at) putIn(es, c, es.enc.enemies[i]!.uid, panic);
};

/**
 * The examples, one for each of the probe's kinds: each plays the card at a tier and checks what its words say it does.
 * A3 r1: the pool's new kinds are each part's to play (test/pool/<part>.test.ts), so these cover the probe's 53.
 */
const EXAMPLES: Readonly<Partial<Record<KindKey, (tier: number) => void>>> = {
  // ---- the starter ----
  surprise: (t) => aimedScare("surprise", t),
  put_up_bars: (t) => {
    const { s, uid } = one("eyes", "put_up_bars", t);
    const after = play(s, uid).state;
    expect([cageIn(after).bars, moved(s, after, thingAt(s, 0)), moved(s, after, thingAt(s, 1))]).toEqual([num("put_up_bars", t, "bars"), 0, 0]);
    // Its better face pays for the clean break (2026-12-22): 3 bars more for the thing in the cage with no panic, none for the other.
    const full = one("three", "put_up_bars", t, inCage([1, 0], [2, 3]));
    expect(cageIn(play(full.s, full.uid).state).bars).toBe(num("put_up_bars", t, "bars") + opt("put_up_bars", t, "barsByClean"));
  },
  duck: (t) => {
    const { s, uid } = one("eyes", "duck", t, inCage([1, 3]));
    const after = play(s, uid).state;
    expect([block(after) - block(s), cageIn(after).panic, cageIn(after).inCage]).toEqual([num("duck", t, "block") + 2 * opt("duck", t, "blockByCalm"), { [String(thingAt(s, 1))]: 1 }, [thingAt(s, 1)]]);
  },
  // T5 r9: Hello, Everybody! frightens every loose thing 2 and is Loud 2 (its better face Loud 4): what is loose takes
  // both, what is in the cage its Loud alone.
  hello: (t) => {
    const { s, uid } = one("mixed", "hello", t, inCage([2, 0]));
    const after = play(s, uid).state;
    // Two things are loose: the eyes and the guard.
    const n = num("hello", t, "scareLoose") + (t === 0 ? 0 : 2 * num("hello", t, "scareByLoose")) + loud("hello", t);
    expect([moved(s, after, thingAt(s, 0)), moved(s, after, thingAt(s, 1)), cageIn(after).panic[String(thingAt(s, 2))] ?? 0]).toEqual([n, n, loud("hello", t)]);
  },

  // ---- plain finds ----
  found_you: (t) => aimedScare("found_you", t),
  jump_scare: (t) => aimedScare("jump_scare", t),
  // 2026-12-22: what these do later in the turn or as the next one starts is test/pool/turn.test.ts's to play.
  steel_bars: (t) => {
    const { s, uid } = one("eyes", "steel_bars", t);
    expect(cageIn(play(s, uid).state).bars).toBe(num("steel_bars", t, "bars"));
  },
  take_cover: (t) => {
    const { s, uid } = one("eyes", "take_cover", t);
    expect(block(play(s, uid).state) - block(s)).toBe(num("take_cover", t, "block") + [0, 3][t]!);
  },
  read_rules: (t) => {
    const { s, uid } = one("eyes_alone", "read_rules", t, undefined, { filler: 10 });
    const asked = play(s, uid).state;
    const once = act(asked, `chooseCard:${read(asked).enc.piles.hand[0]!.uid}`).state;
    const after = read(once).enc.pending === null ? once : act(once, "doneChoosing").state;
    expect([hand(after), read(after).enc.piles.discard.length]).toEqual([hand(s) - 1 - 1 + 2, 2]);
  },
  previously_on: (t) => {
    const { s, uid } = one("eyes", "previously_on", t, (_es, c) => void (c.drawn = 2));
    const [eyes, moth] = [thingAt(s, 0), thingAt(s, 1)];
    const after = play(s, uid, eyes).state;
    expect([moved(s, after, eyes), moved(s, after, moth)]).toEqual([num("previously_on", t, "scare") + 2 * num("previously_on", t, "scareByDrawn"), 0]);
  },
  lights_out: (t) => noiseOnly("lights_out", t),
  lean_on_it: (t) => {
    const { s, uid } = one("eyes", "lean_on_it", t);
    const after = play(s, uid).state;
    expect([block(after) - block(s), cageIn(after).bars]).toEqual([(t + 1) * num("lean_on_it", t, "blockByPlays"), (t + 1) * num("lean_on_it", t, "barsByPlays")]);
  },
  hold_still: (t) => {
    const { s, uid } = one("eyes", "hold_still", t, inCage([1, 3]));
    const after = play(s, uid).state;
    expect([cageIn(after).panic, cageIn(after).bars, cageIn(after).inCage]).toEqual([{}, num("hold_still", t, "bars") + Math.floor((3 * num("hold_still", t, "barsByCalm")) / 100), [thingAt(s, 1)]]);
  },
  selfie: (t) => {
    const { s, uid } = one("eyes", "selfie", t);
    const [eyes, moth] = [thingAt(s, 0), thingAt(s, 1)];
    const after = play(s, uid, eyes).state;
    // Its better face makes it Starstruck first, so the one it makes is one it reads.
    expect([moved(s, after, eyes), moved(s, after, moth), stacksOn(after, eyes, STARSTRUCK)]).toEqual([num("selfie", t, "scare") + opt("selfie", t, "scareByStar"), 0, 1]);
  },

  // ---- the scare ----
  bump: (t) => {
    const { s, uid } = one("mixed", "bump", t, inCage([2, 0]));
    const [eyes, guard, moth] = [thingAt(s, 0), thingAt(s, 1), thingAt(s, 2)];
    const after = play(s, uid).state;
    const n = num("bump", t, "scareLoose");
    expect([moved(s, after, eyes), moved(s, after, guard), moved(s, after, moth)]).toEqual([n, n, 0]);
  },
  // A3 r1 (synthesis 5.1): its better face frightens first, then doubles.
  double_take: (t) => {
    const { s, uid } = one("eyes", "double_take", t, (es) => frighten(es, es.enc.enemies[0]!.uid, 6));
    const [eyes, moth] = [thingAt(s, 0), thingAt(s, 1)];
    const after = play(s, uid, eyes).state;
    const scare = opt("double_take", t, "scare");
    expect([moved(s, after, eyes), moved(s, after, moth)]).toEqual([2 * (6 + scare) - 6 + loud("double_take", t), loud("double_take", t)]);
  },
  creepy_mask: (t) => {
    const { s, uid } = one("eyes", "creepy_mask", t);
    const [eyes, moth] = [thingAt(s, 0), thingAt(s, 1)];
    const after = play(s, uid, eyes).state;
    // Spooked before its own noise, twice on its better face: its Loud lands on the eyes once, and once more for each.
    const spooks = 1 + t;
    expect([moved(s, after, eyes), moved(s, after, moth), cageIn(after).spooked]).toEqual([num("creepy_mask", t, "scare") + (1 + spooks) * loud("creepy_mask", t), loud("creepy_mask", t), Array(spooks).fill(eyes)]);
    // A3 r1 (B7): a second mask stacks.
    const again = one("eyes", "creepy_mask", t, (es, c) => void c.spooked.push(es.enc.enemies[0]!.uid));
    const twice = play(again.s, again.uid, eyes).state;
    expect([moved(again.s, twice, eyes), cageIn(twice).spooked]).toEqual([num("creepy_mask", t, "scare") + (2 + spooks) * loud("creepy_mask", t), Array(1 + spooks).fill(eyes)]);
  },
  last_one: (t) => {
    const { s, uid } = one("boss", "last_one", t, (es) => {
      frighten(es, es.enc.enemies[0]!.uid, 10);
      frighten(es, es.enc.enemies[1]!.uid, 4);
    });
    const [boss, first, second] = [thingAt(s, 0), thingAt(s, 1), thingAt(s, 2)];
    const after = play(s, uid).state;
    // One of the two moths is at half its nerve: it alone runs in, at exactly its nerve, and nothing else hears it.
    expect([cageIn(after).inCage, cageIn(after).panic]).toEqual([[first], {}]);
    expect([moved(s, after, boss), moved(s, after, second)]).toEqual([0, 0]);
  },
  // A3 r2 (judge-bold B21, judge-sameness 1.2): aimed, its floor and its number for each head in the cage on its thing.
  peer_pressure: (t) => {
    const { s, uid } = one("eyes", "peer_pressure", t, inCage([1, 0]));
    const eyes = thingAt(s, 0);
    const after = play(s, uid, eyes).state;
    // One moth in the cage: one head.
    expect([moved(s, after, eyes), cageIn(after).panic]).toEqual([num("peer_pressure", t, "scare") + num("peer_pressure", t, "scareByHeads") + loud("peer_pressure", t), {}]);
  },
  never_seen: (t) => {
    const { s, uid } = one("eyes", "never_seen", t, (es, c) => {
      const eyes = es.enc.enemies[0]!;
      (eyes.statuses as unknown as StatusStacks)[STARSTRUCK] = 1;
      c.prized.push(eyes.uid);
      c.spooked.push(es.enc.enemies[1]!.uid);
    });
    const [eyes, moth] = [thingAt(s, 0), thingAt(s, 1)];
    // Starstruck and a prize on the eyes: two different statuses. The moth's Spooked is the moth's.
    const after = play(s, uid, eyes).state;
    expect([moved(s, after, eyes), moved(s, after, moth)]).toEqual([opt("never_seen", t, "scare") + 2 * num("never_seen", t, "scareByStatuses") + loud("never_seen", t), 2 * loud("never_seen", t)]);
  },

  // ---- the prize ----
  prize: (t) => {
    const { s, uid } = one("eyes", "prize", t);
    const [eyes, moth] = [thingAt(s, 0), thingAt(s, 1)];
    const after = play(s, uid, eyes).state;
    const enemies = read(after).enc.enemies;
    expect([enemies[0]!.intent?.hesitate, enemies[1]!.intent?.hesitate, cageIn(after).prized, exhausted(after, uid)]).toEqual([true, false, [eyes], true]);
    expect(moved(s, after, moth)).toBe(loud("prize", t));
  },
  house: (t) => {
    const { s, uid } = one("eyes", "house", t);
    const after = play(s, uid).state;
    expect([read(after).enc.enemies.map((e) => e.intent?.hesitate), cageIn(after).prized.length, exhausted(after, uid)]).toEqual([[true, true], 2, true]);
  },

  // ---- the cage: bars ----
  double_up: (t) => {
    const { s, uid } = one("eyes", "double_up", t, (_es, c) => void (c.bars = 7));
    // Its floor first, then it doubles (T5 r5 triage F4; A3 r1, the fixer's F2).
    expect(cageIn(play(s, uid).state).bars).toBe(2 * (7 + opt("double_up", t, "bars")));
  },
  rattle: (t) => {
    const { s, uid } = one("eyes", "rattle", t, (es, c) => {
      c.bars = 20;
      putIn(es, c, es.enc.enemies[1]!.uid);
    });
    const after = play(s, uid).state;
    // T5 r7: its share of the bars comes down, and every loose thing takes that much Fright; the rest stand.
    const down = Math.floor((20 * num("rattle", t, "rattle")) / 100);
    expect([moved(s, after, thingAt(s, 0)), cageIn(after).bars, cageIn(after).panic]).toEqual([down, 20 - down, {}]);
  },
  behind: (t) => {
    // Twenty bars: 10 more Block, or a Block for each at its better face, and every bar still up.
    const { s, uid } = one("eyes", "behind", t, (_es, c) => void (c.bars = 20));
    const after = play(s, uid).state;
    expect([cageIn(after).bars, block(after) - block(s)]).toEqual([20, num("behind", t, "block") + [10, 20][t]!]);
  },
  check_locks: (t) => {
    const { s, uid } = one("eyes_alone", "check_locks", t, (_es, c) => void c.cells.push(...[1, 2].map((heads) => ({ heads, kinds: ["moth"], classes: ["safe" as const], row: 0, hundred: false }))), { filler: 10 });
    const after = play(s, uid).state;
    const draws = 1 + 2 * num("check_locks", t, "drawByCells");
    expect([hand(after) - hand(s) + 1, cageIn(after).bars]).toEqual([draws, draws * num("check_locks", t, t === 0 ? "barsByDrew" : "barsByDrawn")]);
  },
  scaffolding: (t) => {
    const { s, uid } = one("eyes", "scaffolding", t);
    const after = play(s, uid).state;
    expect([cageIn(after).powers.scaffold, cageIn(after).bars, exhausted(after, uid)]).toEqual([1, num("scaffolding", t, "bars"), true]);
    // A3 r1 (B5): a second copy down puts up its bars at such a door; the better face's own go up at every one.
    const own = t === 0 ? 0 : num("scaffolding", t, "scaffoldMore");
    const two = endTurn(edit(after, (es, c) => {
      putIn(es, c, es.enc.enemies[1]!.uid);
      c.bars = 10;
      c.powers.scaffold = 2;
    }), "press").state;
    expect(cageIn(two).bars).toBe(6 + own + CAGE_POOL.scaffoldBars);
    // Down for the fight: a door on the moth's 4 takes 4 of 10 bars.
    const shut = endTurn(edit(after, (es, c) => {
      putIn(es, c, es.enc.enemies[1]!.uid);
      c.bars = 10;
    }), "press").state;
    expect(cageIn(shut).bars).toBe(6 + own);
  },
  // A3 r1 (synthesis 5.7): its bars, and Block for each head in the cage.
  lean_in_hard: (t) => {
    const { s, uid } = one("eyes", "lean_in_hard", t, inCage([1, 0]));
    const after = play(s, uid).state;
    expect([cageIn(after).bars, block(after) - block(s)]).toEqual([num("lean_in_hard", t, "bars"), num("lean_in_hard", t, "blockByHeads")]);
  },
  squeeze_in: (t) => {
    const { s, uid } = one("eyes", "squeeze_in", t, inCage([1, 2]));
    const after = play(s, uid).state;
    // The moth pushes 4 and 2 of panic: 6.
    expect([cageIn(after).bars, exhausted(after, uid)]).toEqual([opt("squeeze_in", t, "bars") + Math.floor((6 * num("squeeze_in", t, "barsByPush")) / 100), t === 0]);
  },
  mixed_company: (t) => {
    // The eyes (Keter) and a moth (Safe) in the cage, the guard loose: two classes. Three moths in a cage would be one.
    const { s, uid } = one("mixed", "mixed_company", t, inCage([0, 0], [2, 0]));
    const floor = opt("mixed_company", t, "bars");
    expect(cageIn(play(s, uid).state).bars).toBe(floor + 2 * num("mixed_company", t, "barsByClasses"));
    const moths = one("three", "mixed_company", t, inCage([0, 0], [1, 0]));
    expect(cageIn(play(moths.s, moths.uid).state).bars).toBe(floor + num("mixed_company", t, "barsByClasses"));
  },
  slam: (t) => {
    const { s, uid } = one("eyes", "slam", t, (es, c) => {
      putIn(es, c, es.enc.enemies[1]!.uid);
      c.bars = 10;
    });
    const eyes = thingAt(s, 0);
    const after = play(s, uid).state;
    expect(read(after).enc.enemies.map((e) => e.uid)).toEqual([eyes]);
    // A3 r2 (judge-sameness 1.1): the door, then its Fright on what is still loose, then its Loud.
    expect([cageIn(after).bars, cageIn(after).cells.map((x) => x.heads), cageIn(after).marks, moved(s, after, eyes)]).toEqual([0, [1], [{ kind: "door", heads: 1, held: false, mid: true, spare: 6 }], num("slam", t, "scareLoose") + (t === 0 ? 0 : num("slam", t, "scareByShut")) + loud("slam", t)]);
    // On short bars nothing shuts, no mark is made, and only its noise lands.
    const short = one("eyes", "slam", t, (es, c) => {
      putIn(es, c, es.enc.enemies[1]!.uid);
      c.bars = 2;
    });
    const noisy = play(short.s, short.uid).state;
    expect([read(noisy).enc.enemies.length, cageIn(noisy).marks, cageIn(noisy).bars]).toEqual([2, [], 2]);
  },

  // ---- the crowd ----
  pile_in: (t) => {
    const { s, uid } = one("eyes", "pile_in", t);
    const after = play(s, uid).state;
    expect([cageIn(after).powers.echo, exhausted(after, uid)]).toEqual([num("pile_in", t, "echo"), true]);
  },
  head_count: (t) => {
    const { s, uid } = one("three", "head_count", t, inCage([0, 0], [1, 0]), { filler: 10 });
    expect(hand(play(s, uid).state)).toBe(hand(s) - 1 + opt("head_count", t, "draw") + 2 * num("head_count", t, "drawByHeads"));
  },

  // ---- the Show ----
  // T5 r8 (LN250): a card for every 4 Hype, its own gain counted.
  turn_it_up: (t) => {
    const { s, uid } = one("eyes", "turn_it_up", t);
    const gain = num("turn_it_up", t, "hype");
    const after = play(s, uid).state;
    expect([cageIn(after).hype, hand(after)]).toEqual([gain, hand(s) - 1 + Math.floor(gain / num("turn_it_up", t, "drawByHype"))]);
  },
  hype_man: (t) => {
    const { s, uid } = one("eyes", "hype_man", t);
    const after = play(s, uid).state;
    expect([cageIn(after).hype, moved(s, after, thingAt(s, 1))]).toEqual([num("hype_man", t, "hype") + read(s).enc.enemies.length * num("hype_man", t, "hypeByLoose"), loud("hype_man", t)]);
  },
  wait_for_it: (t) => {
    const { s, uid } = one("eyes", "wait_for_it", t);
    const after = play(s, uid).state;
    expect([cageIn(after).hype, exhausted(after, uid)]).toEqual([0, true]);
    expect(cageIn(endTurn(after, "press").state).hype).toBe(hand(after) * num("wait_for_it", t, "hypeByLeft"));
  },
  // A3 r1 (B1): not used up, so it comes round again; its better face gains Hype before it doubles.
  go_viral: (t) => {
    const { s, uid } = one("eyes", "go_viral", t, (_es, c) => void (c.hype = 4));
    const after = play(s, uid).state;
    expect([cageIn(after).hype, exhausted(after, uid)]).toEqual([2 * (4 + opt("go_viral", t, "hype")), false]);
  },
  crowd_wild: (t) => {
    const { s, uid } = one("eyes", "crowd_wild", t);
    const after = play(s, uid).state;
    const gain = opt("crowd_wild", t, "hype");
    expect([cageIn(after).powers.wild, cageIn(after).hype, exhausted(after, uid)]).toEqual([num("crowd_wild", t, "wild"), gain, true]);
    // Down for the fight: a door pays Hype for each thing it shuts on.
    const shut = endTurn(edit(after, (es, c) => {
      putIn(es, c, es.enc.enemies[1]!.uid);
      c.bars = 10;
    }), "press").state;
    expect(cageIn(shut).hype).toBe(gain + num("crowd_wild", t, "wild"));
  },
  reaction_shot: (t) => {
    const { s, uid } = one("eyes", "reaction_shot", t, inCage([1, 3]));
    const after = play(s, uid).state;
    expect([cageIn(after).hype, cageIn(after).panic]).toEqual([Math.floor((3 * num("reaction_shot", t, "hypeByPanic")) / 100) + num("reaction_shot", t, "hype"), {}]);
  },
  unboxing: (t) => {
    const { s, uid } = one("eyes", "unboxing", t, (_es, c) => void (c.hype = 2));
    const eyes = thingAt(s, 0);
    const after = play(s, uid, eyes).state;
    expect([moved(s, after, eyes), cageIn(after).hype]).toEqual([num("unboxing", t, "scare") + 2 * num("unboxing", t, "scareByHype") + loud("unboxing", t), 2]);
  },
  crowd_barrier: (t) => {
    const { s, uid } = one("eyes", "crowd_barrier", t, (_es, c) => void (c.hype = 3));
    const after = play(s, uid).state;
    expect([cageIn(after).bars, cageIn(after).hype]).toEqual([num("crowd_barrier", t, "bars") + 3 * num("crowd_barrier", t, "barsByHype"), 3]);
  },
  big_reveal: (t) => {
    const { s, uid } = one("eyes", "big_reveal", t, (es, c) => {
      c.hype = 2;
      putIn(es, c, es.enc.enemies[1]!.uid);
    });
    const after = play(s, uid).state;
    expect([moved(s, after, thingAt(s, 0)), cageIn(after).panic, cageIn(after).hype]).toEqual([opt("big_reveal", t, "scareLoose") + 2 * num("big_reveal", t, "reveal") + loud("big_reveal", t), {}, 0]);
  },
  cool_down: (t) => {
    const { s, uid } = one("eyes", "cool_down", t, (_es, c) => void (c.hype = 2));
    const after = play(s, uid).state;
    expect([block(after) - block(s), cageIn(after).hype]).toEqual([opt("cool_down", t, "block") + 2 * num("cool_down", t, "cooldown"), 0]);
  },
  megaphone: (t) => {
    const { s, uid } = one("eyes", "megaphone", t);
    const after = play(s, uid).state;
    expect([cageIn(after).megaphone, exhausted(after, uid), moved(s, after, thingAt(s, 0))]).toEqual([1, false, loud("megaphone", t)]);
  },

  // ---- the Volume ----
  make_noise: (t) => {
    const { s, uids } = opening("eyes_alone", [["make_noise", t], ["lights_out", 0], ["hello", 0]]);
    const after = play(s, uids[0]!).state;
    expect([cageIn(after).powers.amp, exhausted(after, uids[0]!)]).toEqual([1, true]);
    // Lights Out's 5 is of the big noise's size: it counts twice. Hello, Everybody!'s Loud 2 is under it (T5 r9): once,
    // beside its Fright on every loose thing.
    const eyes = thingAt(s, 0);
    const lit = play(after, uids[1]!).state;
    expect(moved(after, lit, eyes)).toBe(2 * loud("lights_out", 0));
    expect(moved(lit, play(lit, uids[2]!).state, eyes)).toBe(num("hello", 0, "scareLoose") + loud("hello", 0));
  },
  air_horn: (t) => {
    const { s, uid } = one("eyes", "air_horn", t, (_es, c) => void (c.noise = 4));
    const after = play(s, uid).state;
    const n = num("air_horn", t, "scareLoose") + 4 * num("air_horn", t, "scareByNoise") + loud("air_horn", t);
    expect([moved(s, after, thingAt(s, 0)), moved(s, after, thingAt(s, 1))]).toEqual([n, n]);
  },
  wall_of_sound: (t) => {
    const { s, uid } = one("eyes", "wall_of_sound", t, (_es, c) => void (c.noise = 4));
    expect(cageIn(play(s, uid).state).bars).toBe(num("wall_of_sound", t, "bars") + 4 * num("wall_of_sound", t, "barsByNoise"));
  },
  louder: (t) => {
    const { s, uids } = opening("eyes_alone", [["louder", t], ["hello", 0]]);
    const after = play(s, uids[0]!).state;
    expect(cageIn(after).louder).toBe(1 + t);
    // Its Loud counts once more, or twice more on the better face; its Fright on every loose thing is no Loud (T5 r9).
    expect(moved(after, play(after, uids[1]!).state, thingAt(s, 0))).toBe((2 + t) * loud("hello", 0) + num("hello", 0, "scareLoose"));
  },
  encore: (t) => {
    const { s, uid } = one("eyes", "encore", t);
    const after = play(s, uid).state;
    expect([hand(after), moved(s, after, thingAt(s, 1))]).toEqual([hand(s), loud("encore", t)]);
  },

  // ---- the owner's example ----
  hundred_days: (t) => {
    const { s, uid } = one("eyes", "hundred_days", t, (es, c) => {
      inCage([0, 0], [1, 0])(es, c);
      c.bars = 5;
    });
    const after = play(s, uid).state;
    expect([read(after).enc.enemies.map((e) => e.uid), cageIn(after).cells.map((x) => x.hundred), cageIn(after).bars, exhausted(after, uid)]).toEqual([[thingAt(s, 1)], [true], 5, true]);
  },

  // ---- dares ----
  last_to_leave: (t) => dareCard("last_to_leave", t, "bars"),
  // A3 r1 (synthesis 5.10): it spreads Fright on every loose thing.
  bet_i_can: (t) => {
    const { s, uid } = one("eyes", "bet_i_can", t);
    const after = play(s, uid).state;
    expect([moved(s, after, thingAt(s, 0)), cageIn(after).dares, bets(after), exhausted(after, uid)]).toEqual([num("bet_i_can", t, "scareLoose") + loud("bet_i_can", t), 1, num("bet_i_can", t, "bet"), true]);
  },
  double_dare: (t) => dareCard("double_dare", t, "hype"),
};

/** A3 r2 (judge-buildable 5): the pool's plain cards no test file named, played through the real step. */
const UNNAMED: Readonly<Partial<Record<KindKey, (tier: number) => void>>> = {
  cardboard_box: (t) => {
    const { s, uid } = one("eyes", "cardboard_box", t, undefined, { filler: 10 });
    const asked = play(s, uid).state;
    const in1 = read(asked).enc.piles.hand[0]!.uid;
    const once = act(asked, `chooseCard:${in1}`).state;
    const after = read(once).enc.pending === null ? once : act(once, "doneChoosing").state;
    expect([cageIn(after).bars, hand(after), boxed(read(after))]).toEqual([num("cardboard_box", t, "bars"), hand(s) - 1 - 1, [in1]]);
  },
  // 2026-12-22: twice, or three times on its better face, then its Loud once (test/pool/aims.test.ts plays each hit).
  over_shoulder: (t) => {
    const { s, uid } = one("eyes", "over_shoulder", t);
    const [eyes, moth] = [thingAt(s, 0), thingAt(s, 1)];
    const after = play(s, uid, eyes).state;
    expect([moved(s, after, eyes), moved(s, after, moth)]).toEqual([(2 + t) * num("over_shoulder", t, "scare") + loud("over_shoulder", t), loud("over_shoulder", t)]);
  },
  sneak_peek: (t) => {
    const { s, uid } = one("eyes_alone", "sneak_peek", t, undefined, { filler: 10 });
    const looking = play(s, uid).state;
    // Its look pauses with the top cards shown; any answer, then its draw.
    const pending = JSON.stringify(read(looking).enc.pending);
    expect(pending).toContain("scryPlace");
    expect((JSON.parse(pending) as { choice: { revealed: unknown[] } }).choice.revealed).toHaveLength(t === 0 ? 3 : 5);
    const answer = legalActions(fixture, looking)[0]!;
    const after = act(looking, answer.key).state;
    expect(hand(after)).toBe(hand(s) - 1 + num("sneak_peek", t, "draw"));
  },
};

/** An aimed scare: its number and its Loud on its target, its Loud on every other loose thing, and a splash on every loose thing where it has one (A3 r1: Jump Scare). */
function aimedScare(k: KindKey, t: number): void {
  const { s, uid } = one("eyes", k, t);
  const [eyes, moth] = [thingAt(s, 0), thingAt(s, 1)];
  const after = play(s, uid, eyes).state;
  const splash = opt(k, t, "scareLoose");
  expect([moved(s, after, eyes), moved(s, after, moth)]).toEqual([num(k, t, "scare") + opt(k, t, "scareFirst") + splash + loud(k, t), splash + loud(k, t)]);
}

/** A card that is noise alone: its Loud on everything not shut in, the cage too. */
function noiseOnly(k: KindKey, t: number): void {
  const { s, uid } = one("mixed", k, t, inCage([2, 0]));
  const after = play(s, uid).state;
  const n = loud(k, t);
  // Lights Out's better face makes no panic (2026-12-22): the thing in the cage stands as it stood.
  const soft = faceAt(k, t).ops.some((o) => "cage" in o && o.cage === "softNoise");
  expect([moved(s, after, thingAt(s, 0)), moved(s, after, thingAt(s, 1)), cageIn(after).panic[String(thingAt(s, 2))] ?? 0]).toEqual([n, n, soft ? 0 : n]);
}

/** A dare card: its bars or its Hype, one dare told to the cage, its bet to the dare, used up. */
function dareCard(k: KindKey, t: number, what: "bars" | "hype"): void {
  const { s, uid } = one("eyes", k, t);
  const after = play(s, uid).state;
  expect([cageIn(after)[what], cageIn(after).dares, bets(after), exhausted(after, uid)]).toEqual([num(k, t, what), 1, num(k, t, "bet"), true]);
}

describe("every card kind, played through the card at both faces (synthesis 4)", () => {
  it("the examples cover every kind of the probe's in the pack", () => {
    const probe = KIND_KEYS.filter((k) => (CARDS as Readonly<Record<string, { readonly probe: boolean } | undefined>>)[k]?.probe === true);
    expect(Object.keys(EXAMPLES).sort()).toEqual([...probe].sort());
  });

  for (const k of KIND_KEYS.filter((x) => EXAMPLES[x] !== undefined)) {
    it(`${KINDS[k].name} does what its words say at both faces`, () => {
      for (const t of TIERS) EXAMPLES[k]!(t);
    });
  }

  // A3 r2 (judge-buildable 5): three of the pool's plain cards no test file named, each played through the real step.
  for (const k of Object.keys(UNNAMED) as KindKey[]) {
    it(`${KINDS[k].name} does what its words say at both faces`, () => {
      for (const t of TIERS) UNNAMED[k]!(t);
    });
  }
});

describe("the trophies the cage reads as a card plays and a door shuts (synthesis 3.1, 3.2, 8.4)", () => {
  it("Indoor Voice: a card of Loud 1 lands no noise; a louder card lands all of it", () => {
    const { s, uids } = opening("eyes", [["surprise", 0], ["lights_out", 0]], () => {}, { trophies: ["indoor"] });
    const [eyes, moth] = [thingAt(s, 0), thingAt(s, 1)];
    const first = play(s, uids[0]!, eyes).state;
    expect([moved(s, first, eyes), moved(s, first, moth)]).toEqual([5, 0]);
    expect(moved(first, play(first, uids[1]!).state, moth)).toBe(5);
  });

  // T5 r9 (looker-rules finding 3): it never lifts the starter's Surprise! before a big card. A3 r1 (synthesis 3, B14): it
  // lifts every card big as printed, and a card aimed after one this turn.
  it("The Bullhorn: every card of Loud 3 or more as printed is Loud more, and a card aimed after one this turn", () => {
    const { s, uids } = opening("eyes", [["surprise", 0], ["lights_out", 0], ["lights_out", 0], ["surprise", 0]], () => {}, { trophies: ["bullhorn"] });
    const [eyes, moth] = [thingAt(s, 0), thingAt(s, 1)];
    const first = play(s, uids[0]!, eyes).state;
    const second = play(first, uids[1]!).state;
    const third = play(second, uids[2]!).state;
    const fourth = play(third, uids[3]!, eyes).state;
    const lift = cageTuning(fixture).bullhorn;
    expect([moved(s, first, moth), moved(first, second, moth), moved(second, third, moth), moved(third, fourth, moth)]).toEqual([1, 5 + lift, 5 + lift, 1 + CAGE_POOL.bullhornAimed]);
  });

  it("Earplugs: noise does not reach the cage", () => {
    const { s, uids } = opening("eyes", [["lights_out", 0]], inCage([1, 0]), { trophies: ["earplugs"] });
    const after = play(s, uids[0]!).state;
    expect([moved(s, after, thingAt(s, 0)), cageIn(after).panic]).toEqual([5, {}]);
  });

  // A3 r1 (synthesis 3, B8): every card of Loud 3 or more draws, not the first of the turn alone.
  it("Party Popper: every card of Loud 3 or more draws a card, and a quiet one does not", () => {
    const { s, uids } = opening("eyes_alone", [["put_up_bars", 0], ["lights_out", 0], ["lights_out", 0]], () => {}, { trophies: ["popper"], filler: 10 });
    const quiet = play(s, uids[0]!).state;
    const first = play(quiet, uids[1]!).state;
    const second = play(first, uids[2]!).state;
    expect([hand(quiet) - hand(s), hand(first) - hand(quiet), hand(second) - hand(first)]).toEqual([-1, 0, 0]);
  });

  it("Crowd Pleaser: each dare taken gives Hype", () => {
    const { s, uids } = opening("eyes", [["last_to_leave", 0]], () => {}, { trophies: ["pleaser"] });
    expect(cageIn(play(s, uids[0]!).state).hype).toBe(cageTuning(fixture).pleaser);
  });

  // T5 r5 triage F7: it frightened by all of it, a cash-in that kept half its fuel; a converter reads what it spends.
  it("Confetti Cannon: The Big Reveal spends half his Hype and frightens by the half it spent", () => {
    const { s, uids } = opening("eyes", [["big_reveal", 0]], (_es, c) => void (c.hype = 4), { trophies: ["confetti"] });
    const after = play(s, uids[0]!).state;
    expect([cageIn(after).hype, moved(s, after, thingAt(s, 0))]).toEqual([2, opt("big_reveal", 0, "scareLoose") + 2 * num("big_reveal", 0, "reveal") + loud("big_reveal", 0)]);
  });

  // T5 r6: the Chalk landed at the door, so a door at the turn's end raised Fright by the turn (content.counts-explained).
  it("Ring Light and The Stick of Chalk: a door slammed on two pays Hype, and the next card gives every loose thing the Chalk's Fright", () => {
    const { s, uids } = opening("three", [["slam", 0], ["put_up_bars", 0]], (es, c) => {
      inCage([0, 0], [1, 0])(es, c);
      c.bars = 20;
    }, { trophies: ["ring_light", "chalk"] });
    const left = thingAt(s, 2);
    const after = play(s, uids[0]!).state;
    // Slam's own Fright and Loud land; the Chalk waits for the card after it.
    expect([cageIn(after).hype, moved(s, after, left), cageIn(after).chalk]).toEqual([cageTuning(fixture).ringLight, num("slam", 0, "scareLoose") + loud("slam", 0), { ready: cageTuning(fixture).chalk, pending: 0 }]);
    const next = play(after, uids[1]!).state;
    expect([moved(after, next, left), cageIn(next).chalk]).toEqual([cageTuning(fixture).chalk, { ready: 0, pending: 0 }]);
  });

  // A3 r1 (synthesis 2, no first): every door leaves half the bars it did not need.
  it("The Old Padlock: every door leaves half the bars it did not need standing", () => {
    const at = (trophies: readonly TrophyKey[]) => cageIn(endTurn(edit(fightOf("moths", ["duck", "duck", "duck", "duck", "duck"], { trophies }), (es, c) => {
      putIn(es, c, es.enc.enemies[0]!.uid);
      c.bars = 10;
    }), "press").state).bars;
    expect([at([]), at(["padlock"])]).toEqual([0, 3]);
  });

  it("Spare Key: holding the door costs its price a bar short", () => {
    const held = (trophies: readonly TrophyKey[]) => {
      const s = edit(fightOf("moths", ["duck", "duck", "duck", "duck", "duck"], { trophies }), (es, c) => {
        putIn(es, c, es.enc.enemies[0]!.uid);
        c.bars = 1;
      });
      return s.run.hp - endTurn(s, "hold").state.run.hp;
    };
    // 3 bars short; the moth left loose hits after, the same in both.
    expect(held([]) - held(["spare_key"])).toBe(3 * (cageTuning(fixture).doorPrice - cageTuning(fixture).spareKey));
  });

  // A3 r1 (the fixer's F10, no first): every burst lets things out at three quarters of the nerve, still Cornered.
  it("The Padded Cage: a burst lets things out at three quarters of their nerve, Cornered", () => {
    const burst = (trophies: readonly TrophyKey[]) => {
      const s = edit(fightOf("moths", ["duck", "duck", "duck", "duck", "duck"], { trophies }), (es, c) => {
        putIn(es, c, es.enc.enemies[0]!.uid, 3);
        c.bars = 0;
      });
      const after = endTurn(s, "press").state;
      const moth = read(after).enc.enemies[0]!;
      return [Object.keys(cageIn(after).cornered).length, moth.maxHp - moth.hp];
    };
    expect([burst([]), burst(["padded"])]).toEqual([[1, Math.floor(THING.moth.nerve / 2)], [1, Math.floor((THING.moth.nerve * CAGE_POOL.paddedBps) / 10000)]]);
  });

  it("a card is played from the hand only while it is there: no aimed card names a thing in the cage", () => {
    const { s, uids } = opening("eyes", [["surprise", 0]], inCage([1, 0]));
    const keys = legalActions(fixture, s).map((l) => l.key).filter((x) => x.startsWith(`play:${uids[0]}`));
    expect(keys).toEqual([`play:${uids[0]}:e${thingAt(s, 0)}`]);
  });
});
