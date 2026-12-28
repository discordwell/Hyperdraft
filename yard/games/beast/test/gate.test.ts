// The Doorman at the front gate, in the three ways he comes back (KEPT.md: bugs 7 and 14 to 18, rulings 1, 2, 9, 11, 31 and
// 32): mechanics/cage/gate.ts, field.ts, bag.ts, foes/scp_2317.ts and foes/gate_fire.ts.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { legalActions, observe } from "../../../packages/core/src/index.ts";
import { encounterState, makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { ACT_THREE, GATES, RISEN } from "../content/act3/index.ts";
import { UNLOCKED_SAYS } from "../content/act3/script.ts";
import { ACT_THREE_THINGS, DOOR_SWINGS } from "../content/act3/things.ts";
import { HARD, LOOSE } from "../content/fights.ts";
import { risenBlowOf } from "../content/hard.ts";
import { game } from "../content/index.ts";
import { COUNTED, fightId, thingId } from "../content/keys.ts";
import { FREE_CARDS } from "../mechanics/cage/bag-words.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import { caseDataOf, queueOf } from "../mechanics/cage/data.ts";
import { CHAINS, LOCK } from "../mechanics/cage/foes/scp_2317.ts";
import { asksText } from "../mechanics/cage/foes/words.ts";
import type { DoormanGate, GateWay } from "../mechanics/types.ts";
import { GATE_WAYS } from "../mechanics/types.ts";
import { act, cageIn, deckOf, edit, endTurn, flat, play, putIn, read, toHand, won } from "./helpers/cage-fixture.ts";
import { asShown, foeFight, lineOf, playIn } from "./helpers/foe-fight.ts";

const ducks = (n: number): KindKey[] => Array.from({ length: n }, () => "duck");
/** The flag of every Hard room, in the acts' order: walked past, its first thing waits at the gate. */
const WALKED = HARD.map((c) => LOOSE[c]!);
const gateOf = (way: GateWay) => caseDataOf(game, GATES[way]).gate as DoormanGate;
/** The yard's own two, last in his line. */
const OWN = (caseDataOf(game, GATES.queue).calls ?? []) as readonly string[];
const FIRST = game.content.cases[GATES.queue]!.enemies[0]!.enemy as string;

type With = { readonly deck?: readonly KindKey[]; readonly flags?: readonly string[]; readonly hard?: boolean; readonly hp?: number };
const fight = (way: GateWay, { deck = ducks(12), flags = [], hard = false, hp = 70 }: With = {}, seed = 1): GameState =>
  encounterState(game, { caseId: GATES[way], difficulty: hard ? "hard" : "regular", soured: false, deck: deck.map((k) => ({ card: kindId(k), upgraded: false, tier: 0 })), relics: [], flags: flags as never, hp, act: 3 }, seed);
const board = (s: GameState): string[] => (s.screen.screen === "encounter" ? read(s, game).enc.enemies.map((e) => e.enemy as string) : []);
const him = (s: GameState) => read(s, game).enc.enemies[0]!;

type Set = { readonly bars?: number; readonly block?: number; readonly nerve?: number; readonly in?: true };
/** The fight with him whole and healthy, these bars and this Block, and the Doorman at this much nerve or in the cage. */
const set = (s: GameState, to: Set): GameState =>
  edit(s, (es, c) => {
    es.run.hp = es.run.maxHp;
    es.enc.player.block = to.block ?? 0;
    c.bars = to.bars ?? 0;
    if (to.nerve !== undefined) es.enc.enemies[0]!.hp = to.nerve;
    if (to.in === true) putIn(es, c, es.enc.enemies[0]!.uid);
  }, game);
const ends = (s: GameState, to: Set = {}) => endTurn(set(s, to), "press", game);
const lost = (s: GameState): number => s.run.maxHp - s.run.hp;
/** Whom he let in and who stands loose there. */
const letIn = (s: GameState) => read(s, game).enc.enemies.slice(1).filter((e) => !cageIn(s, game).inCage.includes(e.uid as never));
/** The first turn of his second form. */
const second = (way: GateWay, opts?: With): GameState => ends(fight(way, opts), { in: true, bars: 999 }).state;
/** What his sign says he hits for now, blow by blow, and what it says is still to come. */
const signOf = (s: GameState) => {
  const { screen } = observe(game, s), parts = screen.view === "encounter" ? screen.enemies[0]!.intent!.parts : [];
  const said = (ev: string): number | null => parts.flatMap((p) => (p.part === "mech" && p.ev === ev ? [p.n] : []))[0] ?? null;
  return { hit: parts.flatMap((p) => (p.part === "hit" ? [p.perHit] : []))[0] ?? null, throws: said("throws"), winds: said("winds") };
};

describe("the Doorman", () => {
  // BRIEF 5.69. Until 2026-12-26 he came back with less to frighten than before in two of the three ways, under another name in each, and brought nobody.
  it.each(GATE_WAYS)("is fought alone, comes back changed once he is shut in, and is done with once he is shut in again (%s)", (way) => {
    const s = fight(way, { flags: WALKED.slice(0, 3) });
    expect(board(s)).toEqual([FIRST]);
    const back = ends(s, { in: true, bars: 999 });
    expect(board(back.state)[0]).toBe(gateOf(way).risen);
    expect(flat(back.events).some((e) => e.e === "mech" && e.ev === "unlocked" && e.told?.includes(UNLOCKED_SAYS))).toBe(true);
    const [was, is] = [s, back.state].map((x) => ({ name: game.content.enemies[him(x).enemy]!.name, nerve: him(x).maxHp }));
    expect([is!.name === was!.name, is!.name]).toEqual([false, game.content.enemies[RISEN.queue]!.name]);
    expect(is!.nerve).toBeGreaterThan(was!.nerve);
    // Somebody comes in for him. With all of those shut in it goes on, and with him shut in they go too.
    const later = ends(ends(back.state, { block: 99 }).state, { block: 99 }).state;
    expect(letIn(later)).not.toEqual([]);
    const without = edit(set(later, { bars: 999 }), (es, c) => { for (const e of letIn(later)) putIn(es, c, e.uid); }, game);
    expect(board(endTurn(without, "press", game).state)[0]).toBe(gateOf(way).risen);
    expect(won(ends(later, { in: true, bars: 999 }).state)).toBe(true);
  });

  it("is shut in by A Hundred Days whatever the bars, once to come back and once for good", () => {
    const hundred = (s: GameState): GameState => {
      const at = edit(set(s, { in: true }), (es) => toHand(es, deckOf(s, "hundred_days").find((u) => !es.enc.piles.exhausted.includes(u))!), game);
      return act(at, legalActions(game, at).find((l) => l.action.t === "play" && at.run.deck[l.action.card]!.card === kindId("hundred_days"))!.key, game).state;
    };
    const back = hundred(fight("queue", { deck: [...ducks(8), "hundred_days", "hundred_days"] }));
    expect(board(back)).toEqual([gateOf("queue").risen]);
    expect(won(hundred(back))).toBe(true);
  });

  it("hits 1 harder for each card past the ones he lets in free", () => {
    const took = (cards: number): number => lost(ends(fight("queue", { deck: ducks(cards) })).state);
    expect([FREE_CARDS, FREE_CARDS + 1, FREE_CARDS + 5].map((n) => took(n) - took(10))).toEqual([0, 1, 5]);
  });

  it("has his own door swing back on him where Block takes the whole hit, and it can take the last of what he needs to break", () => {
    for (const s of [fight("queue"), second("queue")]) {
      const { hit } = signOf(s), nerve = him(s).hp;
      expect(him(ends(s, { block: hit! }).state).hp).toBe(nerve - DOOR_SWINGS);
      expect(him(ends(s, { block: hit! - 1 }).state).hp).toBe(nerve);
      expect(him(ends(s, { block: 99, nerve: DOOR_SWINGS + 1 }).state).hp).toBe(1);
      expect(board(ends(s, { nerve: 1 }).state)[0]).toBe(him(s).enemy);
    }
    // Whatever the bars: the first form comes back changed, and the second is done with.
    expect(board(ends(fight("queue"), { block: 99, nerve: DOOR_SWINGS, bars: 3 }).state)).toEqual([gateOf("queue").risen]);
    expect(won(ends(second("queue"), { block: 99, nerve: DOOR_SWINGS, bars: 3 }).state)).toBe(true);
  });

  it("gets out of each burst with half as much nerve as the time before, in either form", () => {
    for (const from of [fight("queue"), second("queue")]) {
      let s = from;
      const left = [him(s).maxHp];
      for (let i = 0; i < 4; i++) {
        s = ends(edit(s, (es) => void es.enc.enemies.splice(1), game), { in: true }).state;
        left.push(him(s).hp);
      }
      expect(left.slice(1).map((n, i) => Math.abs(n - left[i]! / 2) < 1)).toEqual([true, true, true, true]);
    }
  });

  it("hits every other turn in his second form, one blow of what stood over him the turn before, and whoever he let in moves only on the turn between", () => {
    // Four cards over, so that his count and the bag are both in what he says.
    let s = second("queue", { deck: ducks(FREE_CARDS + 4), flags: WALKED.slice(0, 1) }), told: number | null = null, guests = 0;
    for (let turn = 1; turn <= 7; turn++) {
      const { hit, winds } = signOf(s), [he, ...others] = read(s, game).enc.enemies;
      expect(hit !== null, `turn ${turn}`).toBe(turn % 2 === 1);
      if (hit === null) {
        told = winds;
        expect(told).toBeGreaterThan(0);
        // They count as high as he does.
        expect(others.map((e) => (e.statuses as Record<string, number>)[COUNTED])).toEqual(others.map(() => (he!.statuses as Record<string, number>)[COUNTED]));
      } else if (told !== null) expect(hit).toBe(told);
      if (turn > 1) expect(others.map((e) => e.intent!.hesitate)).toEqual(others.map(() => hit !== null));
      s = ends(s).state;
      if (hit !== null) expect(lost(s)).toBe(hit);
      guests = Math.max(guests, others.length);
    }
    expect(guests).toBeGreaterThan(1);
  });

  // BRIEF 5.165.
  it("has a door in his coat for each card put to work: nothing to his first form, and in his second he reaches through one more a turn, each worth more, and says so before", () => {
    const deck: readonly KindKey[] = ["help_me_out", "scaffolding", "night_shift", ...ducks(9)], shut = fight("queue", { deck });
    let open = shut;
    for (const k of deck.slice(0, 3)) {
      const uid = deckOf(open, k)[0]!, r = play(edit(open, (es) => toHand(es, uid), game), uid, null, game);
      expect(flat(r.events).filter((e) => e.e === "mech" && e.ev === "keyHung")).toHaveLength(1);
      open = r.state;
    }
    expect([signOf(open).hit, lost(ends(open).state)]).toEqual([signOf(shut).hit, lost(ends(shut).state)]);
    // What the doors add to his count, turn by turn, beside the same fight with the cards left unplayed.
    let two = [open, shut].map((s) => ends(s, { in: true, bars: 999 }).state), told: number | null = null;
    const more = Array.from({ length: 5 }, () => {
      const [a, b] = two.map((s) => (him(s).statuses as Record<string, number>)[COUNTED] ?? 0), { hit, winds } = signOf(two[0]!);
      if (hit !== null && told !== null) expect(hit).toBe(told);
      told = winds ?? told;
      two = two.map((s) => ends(s).state);
      return a! - b!;
    });
    expect(more[0]).toBeGreaterThan(0);
    expect(more).toEqual([1, 1 + 2, 1 + 2 + 3, 1 + 2 + 3, 1 + 2 + 3].map((n) => n * more[0]!));
  });

  it("is shut in at his last nerve by the test player, who does not wait behind the bars", () => {
    let s = edit(fight("queue", { deck: ["hello", ...ducks(4)] }), (es, c) => {
      es.enc.enemies[0]!.hp = 2;
      c.bars = 80;
    }, game);
    const player = makeBot(game, { bot: "greedy" });
    player.reset();
    for (let k = ""; !k.startsWith("endTurn"); s = act(s, k, game).state) k = player.decide(observe(game, s), publicModel(game, s)).key;
    expect(board(s)).toEqual([gateOf("queue").risen]);
  });

  it("ends within 16 turns, one way or the other, for a deck of Block and Fright with no bars", () => {
    // "buffering" is the card Hard puts in, which is of no kind.
    const deck: KindKey[] = ["buffering" as string as KindKey, "hello", ...Array.from({ length: 6 }, (): KindKey => "surprise"), "boo", "boo", "jump_scare", "jump_scare", "jump_scare", ...ducks(4), "dont_flinch", "dont_flinch", "dont_flinch", "take_cover", "take_cover", "cool_down"];
    const player = makeBot(game, { bot: "greedy" });
    player.reset();
    let s = fight("queue", { deck, hard: true, hp: 60 }), turns = 0;
    while (s.screen.screen === "encounter" && ["one", "two"].includes(cageIn(s, game).gate!.stage) && turns <= 40) {
      const { key } = player.decide(observe(game, s), publicModel(game, s));
      s = act(s, key, game).state;
      if (key.startsWith("endTurn")) turns++;
    }
    expect(turns).toBeLessThanOrEqual(16);
  });
});

describe("whom the run walked past", () => {
  const lineFor = (flags: readonly string[]): readonly string[] => queueOf(game, flags);

  it("has one of the first four places in his line, and nobody comes in first in most runs", () => {
    const orders = (xs: readonly string[]): string[][] => (xs.length === 0 ? [[]] : xs.flatMap((x, i) => orders(xs.filter((_, k) => k !== i)).map((o) => [x, ...o])));
    const [a, b, c] = [0, 3, 6].map((i) => orders(WALKED.slice(i, i + 3)));
    const lines = a!.flatMap((x) => b!.flatMap((y) => c!.map((z) => [...x, ...y, ...z])));
    const first = new Map<string, number>();
    for (const flags of lines) {
      const line = lineFor(flags);
      expect(line.indexOf(lineFor(flags.slice(-1))[0]!)).toBeLessThan(4);
      first.set(line[0]!, (first.get(line[0]!) ?? 0) + 1);
    }
    expect(Math.max(...first.values()) / lines.length).toBeLessThan(0.3);
  });

  /** Who comes in over his second form's next turns, each with the share of the nerve it comes with, and whoever stood there twice. */
  const comeIn = (flags: readonly string[]) => {
    let s = second("queue", { flags });
    const came = new Map<string, number>(), twice: string[] = [];
    for (let turn = 0; turn < 6; turn++) {
      s = ends(s, { block: 99 }).state;
      for (const e of read(s, game).enc.enemies.slice(1)) if (!came.has(e.enemy)) came.set(e.enemy, e.hp / e.maxHp);
      twice.push(...board(s).filter((e, i, all) => all.indexOf(e) !== i));
    }
    return { came: [...came], twice };
  };

  it("comes in tired before the yard's own two, who come whole", () => {
    const { came } = comeIn(WALKED.slice(0, 1));
    expect(came.map(([e]) => e)).toEqual([...lineFor(WALKED.slice(0, 1)), OWN[0]]);
    expect(came.map(([, share]) => Math.round(share * 10))).toEqual([3, 10]);
  });

  it("calls the next in his line and nobody twice, where it calls somebody itself", () => {
    const cure = WALKED.filter((f) => lineFor([f])[0]!.endsWith("scp_049"));
    expect(cure).toHaveLength(1);
    expect(comeIn(cure).twice).toEqual([]);
  });
});

describe("the Doorman at the Chains", () => {
  const chainsOn = (s: GameState) => {
    const { foes, inCage } = cageIn(s, game);
    return foes![String(inCage[0])]!.chains!;
  };

  it("comes back with SCP-2317 in the cage and with nobody the run walked past, and takes one chain off it a turn, seven in all", () => {
    let s = second("chains", { flags: WALKED.slice(0, 2) });
    const off: number[] = [], his = (caseDataOf(game, GATES.chains).calls ?? []) as readonly string[];
    for (let turn = 0; turn < CHAINS.of + 2; turn++) {
      expect(board(s).filter((e) => !his.includes(e))).toEqual([gateOf("chains").risen, gateOf("chains").with]);
      off.push(chainsOn(s).off);
      s = ends(s, { bars: 90 }).state;
    }
    expect(off).toEqual([1, 2, 3, 4, 5, 6, 7, 7, 7]);
  });

  it("throws a lock on the turn he winds up, and lands the great hit the turn after, harder on Hard", () => {
    const four = (hard: boolean): number[] => {
      let s = second("chains", { hard });
      return [0, 1, 2, 3].map(() => {
        const sign = signOf(s);
        // Without whom he let in, who hits on the turns between.
        s = ends(edit(s, (es) => void es.enc.enemies.splice(2), game), { bars: 90 }).state;
        expect(lost(s)).toBe(sign.throws ?? sign.hit);
        if (sign.winds !== null) expect(signOf(s).hit).toBe(sign.winds);
        return lost(s);
      });
    };
    const [regular, hard] = [four(false), four(true)], more = risenBlowOf("chains").blow!;
    expect(more).toBeGreaterThan(0);
    expect([regular[0], regular[2]]).toEqual([LOCK.regular, LOCK.regular]);
    expect(hard).toEqual([LOCK.hard, regular[1]! + more, LOCK.hard, regular[3]! + more]);
  });

  it("throws the last lock that came off in a fight saved before he threw any, and none where his move is taken", () => {
    const old = edit(second("chains"), (_, c) => void (c.foes![String(c.inCage[0])]!.chains = { off: 1, of: CHAINS.of, each: CHAINS.each }), game);
    expect(lost(ends(old, { bars: 90 }).state)).toBe(LOCK.regular);
    const still = edit(second("chains"), (es) => void (es.enc.enemies[0]!.intent = { ...es.enc.enemies[0]!.intent!, hesitate: true }), game);
    expect(lost(ends(still, { bars: 90 }).state)).toBe(0);
  });
});

describe("the Doorman and the Fire", () => {
  it("burns the last card played, or the biggest number of the hand: it is gone for the fight and lands with every hit from then on", () => {
    // The two cards say 6 and 4; five Ducks of 5 are dealt after them.
    const f = playIn(playIn(foeFight(["gate_fire"], ["surprise", "hello"], { hp: 300 }), 0, 0), 1), burned = asShown(f);
    expect(burned.lost).toBe(0);
    expect(read(burned.after.s, game).enc.piles.exhausted).toEqual([f.hand[1]]);
    const plain = signOf(foeFight(["gate_fire"], [], { hp: 300, pile: [] }).s).winds!;
    expect(lineOf(burned.after, 0).foe!.fire!.fed).toBe(4);
    expect(asShown(burned.after).lost).toBe(plain + 4 + 5);
  });

  // Regression (a player, 2026-12-28): he held up a card of the hand as the turn began, and his page said only that he burns the last one played.
  it("says why it is a card of the hand until one that burns is played", () => {
    const f = foeFight(["gate_fire"], ["surprise", "hello"], { hp: 300 }), says = (x: typeof f) => asksText(lineOf(x, 0)).join(" "), none = "You have played no card that burns yet";
    expect(says(f)).toContain(`${none}, so he takes the biggest number in your hand: Surprise! burns as the turn ends, for 6.`);
    expect(says(playIn(f, 1))).toContain("Hello, Everybody! burns as the turn ends, for 4.");
    expect(says(playIn(f, 1))).not.toContain(none);
  });

  // 2026-12-25: Patchwork Bear's Block for it came with the next card he played, after the hit it was burned for.
  it("has a card count as used up as it burns, before the hit it feeds, and not again with his next card", () => {
    const [bare, bear] = [[], ["gift_bag"] as const].map((trophies) => {
      const f = foeFight([{ key: "gate_fire", move: ACT_THREE_THINGS.gate_fire.moves[1]!.name }], ["hello"], { hp: 300, trophies }), blockOf = (s: GameState) => read(s, game).enc.player.block;
      const { after, lost } = asShown(f), [next] = read(after.s, game).enc.piles.hand;
      // The Block he starts the fight with counts too.
      return { stopped: lost + blockOf(f.s), later: blockOf(play(after.s, next!.uid, null, game).state) };
    });
    expect([bare!.stopped > bear!.stopped, bear!.later]).toEqual([true, bare!.later]);
  });
});

describe("what an act holds to its end", () => {
  // Beside the Grey Man, whose room has nobody else, one more who fights on.
  it("lets go of the hand once the Grey Man is shut in", () => {
    const room = game.content.cases[fightId("boss")]!, moth = { ...room.enemies[0]!, enemy: thingId("moth") };
    const both: Game = { ...game, content: { ...game.content, cases: { ...game.content.cases, [room.id]: { ...room, enemies: [...room.enemies, moth] } } } };
    const start = (g: Game) => encounterState(g, { caseId: room.id, difficulty: "regular", soured: false, deck: ducks(12).map((k) => ({ card: kindId(k), upgraded: false, tier: 0 })), relics: [], flags: [], hp: 70 }, 1);
    /** The hand after two cards. */
    const handAfterTwo = (from: GameState): number => {
      let s = from;
      for (let i = 0; i < 2; i++) s = act(s, legalActions(both, s).find((l) => l.action.t === "play")!.key, both).state;
      return read(s, both).enc.piles.hand.length;
    };
    const s = start(both), grey = read(s, both).enc.enemies.findIndex((e) => e.enemy === thingId("grey"));
    const free = endTurn(edit(s, (es, c) => {
      putIn(es, c, es.enc.enemies[grey]!.uid);
      c.bars = es.enc.player.block = 999;
    }, both), "press", both).state;
    expect(board(free)).toEqual([thingId("moth")]);
    expect([handAfterTwo(s), handAfterTwo(free)]).toEqual([2, 3]);
  });

  it("shows SCP-3125 in a cage at its end only where the run shut it in", () => {
    const always = (ACT_THREE.act.ending ?? []).flatMap((slot) => slot.filter((c) => c.when.length === 0).map((c) => c.panel));
    expect(always).not.toEqual([]);
    expect(always).not.toContain("scene/a3-end");
  });
});
