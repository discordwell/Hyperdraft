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
import { cageTuning } from "../mechanics/cage/tuning.ts";
import type { CageState, TrophyKey } from "../mechanics/types.ts";
import { DARE } from "../mechanics/types.ts";
import type { Entry } from "./helpers/cage-fixture.ts";
import { act, cageIn, deckOf, edit, endTurn, fightOf, fixture, frighten, frightOf, play, putIn, read, stacksOn, thingAt, toHand } from "./helpers/cage-fixture.ts";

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

/** The examples, one for each kind: each plays the card at a tier and checks what its words say it does. */
const EXAMPLES: Readonly<Record<KindKey, (tier: number) => void>> = {
  // ---- the starter ----
  surprise: (t) => aimedScare("surprise", t),
  put_up_bars: (t) => {
    const { s, uid } = one("eyes", "put_up_bars", t);
    const after = play(s, uid).state;
    expect([cageIn(after).bars, moved(s, after, thingAt(s, 0)), moved(s, after, thingAt(s, 1))]).toEqual([num("put_up_bars", t, "bars"), 0, 0]);
  },
  duck: (t) => {
    const { s, uid } = one("eyes", "duck", t, inCage([1, 3]));
    const after = play(s, uid).state;
    expect([block(after) - block(s), cageIn(after).panic, cageIn(after).inCage]).toEqual([num("duck", t, "block"), {}, [thingAt(s, 1)]]);
  },
  // T5 r9: Hello, Everybody! frightens every loose thing 2 and is Loud 2 (its better face Loud 4): what is loose takes
  // both, what is in the cage its Loud alone.
  hello: (t) => {
    const { s, uid } = one("mixed", "hello", t, inCage([2, 0]));
    const after = play(s, uid).state;
    const n = num("hello", t, "scareLoose") + loud("hello", t);
    expect([moved(s, after, thingAt(s, 0)), moved(s, after, thingAt(s, 1)), cageIn(after).panic[String(thingAt(s, 2))] ?? 0]).toEqual([n, n, loud("hello", t)]);
  },

  // ---- plain finds ----
  found_you: (t) => aimedScare("found_you", t),
  jump_scare: (t) => aimedScare("jump_scare", t),
  steel_bars: (t) => {
    const { s, uid } = one("eyes", "steel_bars", t);
    expect(cageIn(play(s, uid).state).bars).toBe(num("steel_bars", t, "bars"));
  },
  take_cover: (t) => {
    const { s, uid } = one("eyes", "take_cover", t);
    expect(block(play(s, uid).state) - block(s)).toBe(num("take_cover", t, "block"));
  },
  read_rules: (t) => {
    const { s, uid } = one("eyes_alone", "read_rules", t, undefined, { filler: 10 });
    const drawn = play(s, uid).state;
    expect(hand(drawn)).toBe(hand(s) - 1 + num("read_rules", t, "draw"));
    const back = read(drawn).enc.piles.hand[0]!.uid;
    const after = act(drawn, `chooseCard:${back}`).state;
    const p = read(after).enc.piles;
    expect([hand(after), [...p.window, ...p.unseen][0]]).toEqual([hand(drawn) - 1, back]);
  },
  previously_on: (t) => {
    const { s, uid } = one("eyes_alone", "previously_on", t, (_es, c) => void (c.drawn = 2), { filler: 10 });
    expect(hand(play(s, uid).state)).toBe(hand(s) - 1 + num("previously_on", t, "drawByDrawn") + 2);
  },
  lights_out: (t) => noiseOnly("lights_out", t),
  lean_on_it: (t) => {
    const { s, uid } = one("eyes", "lean_on_it", t);
    const after = play(s, uid).state;
    expect([block(after) - block(s), cageIn(after).bars]).toEqual([num("lean_on_it", t, "block"), num("lean_on_it", t, "bars")]);
  },
  hold_still: (t) => {
    const { s, uid } = one("eyes", "hold_still", t, inCage([1, 3]));
    const after = play(s, uid).state;
    expect([cageIn(after).panic, cageIn(after).bars, cageIn(after).inCage]).toEqual([{}, num("hold_still", t, "bars"), [thingAt(s, 1)]]);
  },
  selfie: (t) => {
    const { s, uid } = one("eyes", "selfie", t);
    const [eyes, moth] = [thingAt(s, 0), thingAt(s, 1)];
    const after = play(s, uid, eyes).state;
    expect([moved(s, after, eyes), moved(s, after, moth), stacksOn(after, eyes, STARSTRUCK)]).toEqual([num("selfie", t, "scare"), 0, 1]);
  },

  // ---- the scare ----
  bump: (t) => {
    const { s, uid } = one("mixed", "bump", t, inCage([2, 0]));
    const [eyes, guard, moth] = [thingAt(s, 0), thingAt(s, 1), thingAt(s, 2)];
    const after = play(s, uid).state;
    const n = num("bump", t, "scareLoose");
    expect([moved(s, after, eyes), moved(s, after, guard), moved(s, after, moth)]).toEqual([n, n, 0]);
  },
  double_take: (t) => {
    const { s, uid } = one("eyes", "double_take", t, (es) => frighten(es, es.enc.enemies[0]!.uid, 6));
    const [eyes, moth] = [thingAt(s, 0), thingAt(s, 1)];
    const after = play(s, uid, eyes).state;
    expect([moved(s, after, eyes), moved(s, after, moth)]).toEqual([6 + loud("double_take", t), loud("double_take", t)]);
  },
  creepy_mask: (t) => {
    const { s, uid } = one("eyes", "creepy_mask", t);
    const [eyes, moth] = [thingAt(s, 0), thingAt(s, 1)];
    const after = play(s, uid, eyes).state;
    // Spooked before its own noise: its Loud lands on the eyes twice.
    expect([moved(s, after, eyes), moved(s, after, moth), cageIn(after).spooked]).toEqual([num("creepy_mask", t, "scare") + 2 * loud("creepy_mask", t), loud("creepy_mask", t), [eyes]]);
  },
  last_one: (t) => {
    const { s, uid } = one("boss", "last_one", t, (es) => {
      frighten(es, es.enc.enemies[0]!.uid, 10);
      frighten(es, es.enc.enemies[1]!.uid, 4);
    });
    const [boss, first, second] = [thingAt(s, 0), thingAt(s, 1), thingAt(s, 2)];
    const after = play(s, uid).state;
    expect(cageIn(after).inCage).toEqual([first]);
    expect([moved(s, after, boss), moved(s, after, second)]).toEqual([loud("last_one", t), loud("last_one", t)]);
  },
  peer_pressure: (t) => {
    const { s, uid } = one("eyes", "peer_pressure", t, inCage([1, 0]));
    const eyes = thingAt(s, 0);
    const after = play(s, uid, eyes).state;
    // The moth in the cage pushes 4.
    expect([moved(s, after, eyes), cageIn(after).panic]).toEqual([Math.ceil((4 * num("peer_pressure", t, "scareByPush")) / 100), {}]);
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
    expect([moved(s, after, eyes), moved(s, after, moth)]).toEqual([2 * num("never_seen", t, "scareByStatuses") + loud("never_seen", t), 2 * loud("never_seen", t)]);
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
    // The better face puts up 3 first (T5 r5 triage F4).
    expect(cageIn(play(s, uid).state).bars).toBe(t === 0 ? 14 : 20);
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
    const { s, uid } = one("eyes", "behind", t, (_es, c) => void (c.bars = 20));
    const after = play(s, uid).state;
    const down = Math.floor((20 * num("behind", t, "behind")) / 100);
    expect([cageIn(after).bars, block(after) - block(s)]).toEqual([20 - down, down]);
  },
  check_locks: (t) => {
    const { s, uid } = one("eyes_alone", "check_locks", t, (_es, c) => void (c.bars = 24), { filler: 10 });
    expect(hand(play(s, uid).state)).toBe(hand(s) - 1 + Math.floor(24 / num("check_locks", t, "drawByBars")));
  },
  scaffolding: (t) => {
    const { s, uid } = one("eyes", "scaffolding", t);
    const after = play(s, uid).state;
    expect([cageIn(after).powers.scaffold, cageIn(after).bars, exhausted(after, uid)]).toEqual([true, num("scaffolding", t, "bars"), true]);
    // Down for the fight: a door on the moth's 4 takes 4 of 10 bars.
    const shut = endTurn(edit(after, (es, c) => {
      putIn(es, c, es.enc.enemies[1]!.uid);
      c.bars = 10;
    }), "press").state;
    expect(cageIn(shut).bars).toBe(6);
  },
  lean_in_hard: (t) => {
    const { s, uid } = one("eyes", "lean_in_hard", t);
    const after = play(s, uid).state;
    expect([cageIn(after).bars, block(after) - block(s)]).toEqual([num("lean_in_hard", t, "bars"), num("lean_in_hard", t, "block")]);
  },
  squeeze_in: (t) => {
    const { s, uid } = one("eyes", "squeeze_in", t, inCage([1, 2]));
    const after = play(s, uid).state;
    // The moth pushes 4 and 2 of panic: 6.
    expect([cageIn(after).bars, exhausted(after, uid)]).toEqual([Math.floor((6 * num("squeeze_in", t, "barsByPush")) / 100), true]);
  },
  mixed_company: (t) => {
    // The eyes (Keter) and a moth (Safe) in the cage, the guard loose: two classes. Three moths in a cage would be one.
    const { s, uid } = one("mixed", "mixed_company", t, inCage([0, 0], [2, 0]));
    expect(cageIn(play(s, uid).state).bars).toBe(2 * num("mixed_company", t, "barsByClasses"));
    const moths = one("three", "mixed_company", t, inCage([0, 0], [1, 0]));
    expect(cageIn(play(moths.s, moths.uid).state).bars).toBe(num("mixed_company", t, "barsByClasses"));
  },
  slam: (t) => {
    const { s, uid } = one("eyes", "slam", t, (es, c) => {
      putIn(es, c, es.enc.enemies[1]!.uid);
      c.bars = 10;
    });
    const eyes = thingAt(s, 0);
    const after = play(s, uid).state;
    expect(read(after).enc.enemies.map((e) => e.uid)).toEqual([eyes]);
    expect([cageIn(after).bars, cageIn(after).cells.map((x) => x.heads), cageIn(after).marks, moved(s, after, eyes)]).toEqual([0, [1], [{ kind: "door", heads: 1, held: false, mid: true }], loud("slam", t)]);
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
    expect(hand(play(s, uid).state)).toBe(hand(s) - 1 + 2 * num("head_count", t, "drawByHeads"));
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
    expect([cageIn(after).hype, moved(s, after, thingAt(s, 1))]).toEqual([num("hype_man", t, "hype"), loud("hype_man", t)]);
  },
  wait_for_it: (t) => {
    const { s, uid } = one("eyes", "wait_for_it", t);
    const after = play(s, uid).state;
    expect([cageIn(after).hype, block(after) - block(s)]).toEqual([num("wait_for_it", t, "hype"), num("wait_for_it", t, "block")]);
  },
  go_viral: (t) => {
    const { s, uid } = one("eyes", "go_viral", t, (_es, c) => void (c.hype = 4));
    const after = play(s, uid).state;
    expect([cageIn(after).hype, exhausted(after, uid)]).toEqual([8, true]);
  },
  crowd_wild: (t) => {
    const { s, uid } = one("eyes", "crowd_wild", t);
    const after = play(s, uid).state;
    expect([cageIn(after).powers.wild, exhausted(after, uid)]).toEqual([num("crowd_wild", t, "wild"), true]);
    // Down for the fight: a door on two pays Hype for each.
    const shut = endTurn(edit(after, (es, c) => {
      putIn(es, c, es.enc.enemies[1]!.uid);
      c.bars = 10;
    }), "press").state;
    expect(cageIn(shut).hype).toBe(num("crowd_wild", t, "wild"));
  },
  reaction_shot: (t) => {
    const { s, uid } = one("eyes", "reaction_shot", t, inCage([1, 3]));
    const after = play(s, uid).state;
    expect([cageIn(after).hype, cageIn(after).panic]).toEqual([3 + (t === 0 ? 0 : num("reaction_shot", t, "hype")), {}]);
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
    expect([moved(s, after, thingAt(s, 0)), cageIn(after).panic, cageIn(after).hype]).toEqual([2 * num("big_reveal", t, "reveal"), {}, 0]);
  },
  cool_down: (t) => {
    const { s, uid } = one("eyes", "cool_down", t, (_es, c) => void (c.hype = 2));
    const after = play(s, uid).state;
    expect([block(after) - block(s), cageIn(after).hype]).toEqual([2 * num("cool_down", t, "cooldown"), 0]);
  },
  megaphone: (t) => {
    const { s, uid } = one("eyes", "megaphone", t);
    const after = play(s, uid).state;
    expect([cageIn(after).megaphone, exhausted(after, uid), moved(s, after, thingAt(s, 0))]).toEqual([true, false, loud("megaphone", t)]);
  },

  // ---- the Volume ----
  make_noise: (t) => {
    const { s, uids } = opening("eyes_alone", [["make_noise", t], ["lights_out", 0], ["hello", 0]]);
    const after = play(s, uids[0]!).state;
    expect([cageIn(after).powers.amp, exhausted(after, uids[0]!)]).toEqual([true, true]);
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
    expect(cageIn(after).louder).toBe(true);
    // Its Loud counts twice; its Fright on every loose thing is no Loud (T5 r9).
    expect(moved(after, play(after, uids[1]!).state, thingAt(s, 0))).toBe(2 * loud("hello", 0) + num("hello", 0, "scareLoose"));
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
  bet_i_can: (t) => dareCard("bet_i_can", t, "bars"),
  double_dare: (t) => dareCard("double_dare", t, "hype"),
};

/** An aimed scare: its number and its Loud on its target, its Loud on every other loose thing. */
function aimedScare(k: KindKey, t: number): void {
  const { s, uid } = one("eyes", k, t);
  const [eyes, moth] = [thingAt(s, 0), thingAt(s, 1)];
  const after = play(s, uid, eyes).state;
  expect([moved(s, after, eyes), moved(s, after, moth)]).toEqual([num(k, t, "scare") + loud(k, t), loud(k, t)]);
}

/** A card that is noise alone: its Loud on everything not shut in, the cage too. */
function noiseOnly(k: KindKey, t: number): void {
  const { s, uid } = one("mixed", k, t, inCage([2, 0]));
  const after = play(s, uid).state;
  const n = loud(k, t);
  expect([moved(s, after, thingAt(s, 0)), moved(s, after, thingAt(s, 1)), cageIn(after).panic[String(thingAt(s, 2))] ?? 0]).toEqual([n, n, n]);
}

/** A dare card: its bars or its Hype, one dare told to the cage, its bet to the dare, used up. */
function dareCard(k: KindKey, t: number, what: "bars" | "hype"): void {
  const { s, uid } = one("eyes", k, t);
  const after = play(s, uid).state;
  expect([cageIn(after)[what], cageIn(after).dares, bets(after), exhausted(after, uid)]).toEqual([num(k, t, what), 1, num(k, t, "bet"), true]);
}

describe("every card kind, played through the card at both faces (synthesis 4)", () => {
  it("the examples cover every kind of the pack", () => {
    expect(Object.keys(EXAMPLES).sort()).toEqual([...KIND_KEYS].sort());
  });

  for (const k of KIND_KEYS) {
    it(`${KINDS[k].name} does what its words say at both faces`, () => {
      for (const t of TIERS) EXAMPLES[k](t);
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

  // T5 r9 (looker-rules finding 3): it lifts the first card each turn that is big as printed, never the starter's Surprise!.
  it("The Bullhorn: his first card of Loud 3 or more each turn is Loud 3 more, and only the first", () => {
    const { s, uids } = opening("eyes", [["surprise", 0], ["lights_out", 0], ["lights_out", 0]], () => {}, { trophies: ["bullhorn"] });
    const [eyes, moth] = [thingAt(s, 0), thingAt(s, 1)];
    const first = play(s, uids[0]!, eyes).state;
    const second = play(first, uids[1]!).state;
    const third = play(second, uids[2]!).state;
    expect([moved(s, first, moth), moved(first, second, moth), moved(second, third, moth)]).toEqual([1, 5 + cageTuning(fixture).bullhorn, 5]);
  });

  it("Earplugs: noise does not reach the cage", () => {
    const { s, uids } = opening("eyes", [["lights_out", 0]], inCage([1, 0]), { trophies: ["earplugs"] });
    const after = play(s, uids[0]!).state;
    expect([moved(s, after, thingAt(s, 0)), cageIn(after).panic]).toEqual([5, {}]);
  });

  it("Party Popper: the first loud card each turn draws a card, and a quiet one does not", () => {
    const { s, uids } = opening("eyes_alone", [["steel_bars", 0], ["lights_out", 0], ["lights_out", 0]], () => {}, { trophies: ["popper"], filler: 10 });
    const quiet = play(s, uids[0]!).state;
    const first = play(quiet, uids[1]!).state;
    const second = play(first, uids[2]!).state;
    expect([hand(quiet) - hand(s), hand(first) - hand(quiet), hand(second) - hand(first)]).toEqual([-1, 0, -1]);
  });

  it("Crowd Pleaser: each dare taken gives Hype", () => {
    const { s, uids } = opening("eyes", [["last_to_leave", 0]], () => {}, { trophies: ["pleaser"] });
    expect(cageIn(play(s, uids[0]!).state).hype).toBe(cageTuning(fixture).pleaser);
  });

  // T5 r5 triage F7: it frightened by all of it, a cash-in that kept half its fuel; a converter reads what it spends.
  it("Confetti Cannon: The Big Reveal spends half his Hype and frightens by the half it spent", () => {
    const { s, uids } = opening("eyes", [["big_reveal", 0]], (_es, c) => void (c.hype = 4), { trophies: ["confetti"] });
    const after = play(s, uids[0]!).state;
    expect([cageIn(after).hype, moved(s, after, thingAt(s, 0))]).toEqual([2, 2 * num("big_reveal", 0, "reveal")]);
  });

  // T5 r6: the Chalk landed at the door, so a door at the turn's end raised Fright by the turn (content.counts-explained).
  it("Ring Light and The Stick of Chalk: a door slammed on two pays Hype, and the next card gives every loose thing the Chalk's Fright", () => {
    const { s, uids } = opening("three", [["slam", 0], ["put_up_bars", 0]], (es, c) => {
      inCage([0, 0], [1, 0])(es, c);
      c.bars = 20;
    }, { trophies: ["ring_light", "chalk"] });
    const left = thingAt(s, 2);
    const after = play(s, uids[0]!).state;
    // Slam's own Loud lands; the Chalk waits for the card after it.
    expect([cageIn(after).hype, moved(s, after, left), cageIn(after).chalk]).toEqual([cageTuning(fixture).ringLight, loud("slam", 0), { ready: cageTuning(fixture).chalk, pending: 0 }]);
    const next = play(after, uids[1]!).state;
    expect([moved(after, next, left), cageIn(next).chalk]).toEqual([cageTuning(fixture).chalk, { ready: 0, pending: 0 }]);
  });

  it("The Old Padlock: the first door each fight takes only the bars it needs", () => {
    const at = (trophies: readonly TrophyKey[]) => cageIn(endTurn(edit(fightOf("moths", ["duck", "duck", "duck", "duck", "duck"], { trophies }), (es, c) => {
      putIn(es, c, es.enc.enemies[0]!.uid);
      c.bars = 10;
    }), "press").state).bars;
    expect([at([]), at(["padlock"])]).toEqual([0, 6]);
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

  it("The Padded Cage: the first burst each fight leaves nothing Cornered", () => {
    const burst = (trophies: readonly TrophyKey[]) => {
      const s = edit(fightOf("moths", ["duck", "duck", "duck", "duck", "duck"], { trophies }), (es, c) => {
        putIn(es, c, es.enc.enemies[0]!.uid, 3);
        c.bars = 0;
      });
      return cageIn(endTurn(s, "press").state).cornered;
    };
    expect([Object.keys(burst([])).length, Object.keys(burst(["padded"])).length]).toEqual([1, 0]);
  });

  it("a card is played from the hand only while it is there: no aimed card names a thing in the cage", () => {
    const { s, uids } = opening("eyes", [["surprise", 0]], inCage([1, 0]));
    const keys = legalActions(fixture, s).map((l) => l.key).filter((x) => x.startsWith(`play:${uids[0]}`));
    expect(keys).toEqual([`play:${uids[0]}:e${thingAt(s, 0)}`]);
  });
});
