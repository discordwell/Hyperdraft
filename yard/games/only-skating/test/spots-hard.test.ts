// The hard fights' own places (mechanics/line/spots-hard.ts): what a line and a turn that go on for long cost her, where she
// sees it, and that the screens say it before it is done.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { forecastTurn } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { STARTER } from "../content/keys.ts";
import { FIST, NET, NOISE } from "../mechanics/line/spots-hard.ts";
import { bailiffsStanding } from "../mechanics/state.ts";
import type { Kind } from "../mechanics/types.ts";
import { edit, endTurn, inHand, lineIn, play, read } from "./helpers/fight.ts";
import { plantHand } from "./helpers/fixture.ts";
import { lineFor, spotFight, tricksFor, unhurt, viewOf } from "./helpers/spots.ts";
import { spotSign } from "../mechanics/line/spots.ts";

const trick = (s: GameState): GameState => {
  const at = plantHand(game, s, ["kickflip"], 9);
  return play(game, at, inHand(game, at, "kickflip")[0]!).state;
};
/** The turn with so many tricks played in it, the last from her hand. */
const tricks = (s: GameState, n: number): GameState => trick(edit(game, s, (es) => void (lineIn(game, es.state).tricksThisTurn = n - 1)));
/** So many tricks on her bar, the last played from her hand. */
const onBar = (s: GameState, n: number): GameState => trick(edit(game, s, (es) => void (lineIn(game, es.state).bar = { spin: 0, grind: 0, hands: 0, flip: n - 1 })));
/** The fight on Hard at its first turn, with nobody who does anything, no Block and all the health there is. */
const quiet = (key: string): GameState => edit(game, unhurt(spotFight(key, {}, [...STARTER, "kickflip"])), (es) => {
  es.enc.player.block = 0;
  lineIn(game, es.state).grip = 9;
  for (const e of es.enc.enemies) e.intent!.hesitate = true;
});
const bare = (s: GameState): GameState => edit(game, s, (es) => void (es.enc.player.block = 0));
const lost = (a: GameState, b: GameState): number => a.run.hp - b.run.hp;
const ride = (s: GameState): GameState => endTurn(game, s, "ride").state;
const board = (s: GameState) => viewOf(s).spot.trick!;

describe("The Oathless: the stone hand", () => {
  const S = quiet("a3-oath");
  const open = (s: GameState): GameState => edit(game, s, (es) => void (lineIn(game, es.state).spot.trick!.n = 0));
  /** What the fists take of a ride: all it costs her, less what it does with the hand open. */
  const fistsTake = (s: GameState): number => lost(s, ride(s)) - lost(s, ride(open(s)));

  it("makes a fist of every five tricks on her bar, and each hits her as her turn ends", () => {
    for (const [n, fists] of [[1, 0], [4, 0], [5, 1], [9, 1], [10, 2], [17, 3]] as const) {
      const s = bare(onBar(S, n));
      expect([n, fistsTake(s)]).toEqual([n, fists * FIST.hard]);
      expect([n, board(s).chalked]).toEqual([n, [fists * FIST.hard || null]]);
    }
  });

  it("is met by Block, but for the second of a turn, and the ends of her turn say the same before she takes one", () => {
    const s = bare(onBar(S, 10));
    for (const [n, through] of [[5, 0], [9, 0], [10, 1], [15, 1], [60, 1]] as const) {
      const held = edit(game, onBar(S, n), (es) => void (es.enc.player.block = 500));
      expect([n, lost(held, ride(held))]).toEqual([n, through * FIST.hard]);
      expect([n, viewOf(held).ride.takes]).toEqual([n, through * FIST.hard]);
    }
    const told = (x: GameState): number => forecastTurn(read(game, x), { payload: "ride" }).lost;
    expect([told(s), told(open(s))]).toEqual([lost(s, ride(s)), lost(s, ride(s)) - 2 * FIST.hard]);
  });

  it("shuts a finger a trick, and comes down for a landing as for a ride, which clears the bar first", () => {
    const at = (s: GameState): number => board(s).things["hand"]!;
    expect([at(S), at(onBar(S, 1)), at(onBar(S, 5)), at(onBar(S, 6))]).toEqual([0, 0.2, 1, 0.2]);
    const s = bare(onBar(S, 10));
    const land = (x: GameState): GameState => endTurn(game, x, `land:${read(game, x).enc.enemies[0]!.uid as number}`).state;
    expect(lost(s, land(s)) - lost(s, land(open(s)))).toBe(2 * FIST.hard);
    expect(at(land(s))).toBeLessThan(1);
  });

  it("does nothing to a turn that wins the fight", () => {
    const last = edit(game, onBar(S, 10), (es) => {
      es.enc.player.block = 0;
      es.enc.waves.splice(0);
      for (const e of es.enc.enemies) e.hp = 1;
    });
    const won = endTurn(game, last, `land:${read(game, last).enc.enemies[0]!.uid as number}`).state;
    expect([won.screen.screen, lost(last, won)]).toEqual(["reward", 0]);
  });
});

describe("The Oathless: four knights, one after another", () => {
  const up = (s: GameState) => read(game, s).enc.enemies[0]!;
  const block = (s: GameState, n: number): GameState => edit(game, s, (es) => void (es.enc.player.block = n));
  const fells = (s: GameState, n = 0): GameState => {
    const at = block(lineFor(unhurt(s), 100_000), n);
    return endTurn(game, at, `land:${up(at).uid as number}`).state;
  };

  it("the second hits her as he steps in, and the sign says for how much", () => {
    const at = block(lineFor(quiet("a3-oath"), 100_000), 0);
    expect(viewOf(at).nextSwing).toBeGreaterThan(0);
    expect(lost(at, fells(at))).toBe(viewOf(at).nextSwing);
  });

  it("the third steps in behind his sword: no landing reaches him until he has struck, and nobody closes in on her for that turn", () => {
    const second = fells(quiet("a3-oath"));
    expect([viewOf(second).nextSwing, viewOf(second).nextSays]).toEqual([0, expect.stringContaining("no landing reaches him until he has struck")]);
    const third = lineFor(unhurt(fells(second)), 100_000);
    expect(viewOf(third).lands).toEqual([]);
    const struck = ride(block(third, 500));
    expect(lost(third, ride(block(third, 0)))).toBe(viewOf(third).nextHits ?? 32);
    expect(lost(block(third, 500), struck)).toBe(0);
    expect(viewOf(lineFor(struck, 50)).lands.map((l) => l.foe)).toEqual([up(struck).uid as number]);
  });

  it("the last takes the Block she has left, and wears it", () => {
    const third = fells(fells(quiet("a3-oath")));
    const last = fells(ride(block(third, 500)), 40);
    expect(read(game, last).enc.waves.every((w) => w.came > 0)).toBe(true);
    expect(up(last).block).toBe(40);
  });
});

describe("The Huntsman: his net goes over the kind she did most", () => {
  const DECK = [...STARTER, "fifty_fifty", "boardslide", "nosegrind", "frontside_180", "smith", "kickflip"];
  const S = edit(game, unhurt(spotFight("a2-hunt", {}, DECK)), (es) => {
    es.enc.player.block = 0;
    lineIn(game, es.state).grip = 9;
    for (const e of es.enc.enemies) e.intent!.hesitate = true;
  });
  const PLAIN = "ollie", GRIND = "boardslide", GRIND2 = "nosegrind", SPIN = "frontside_180", BOTH = "smith";
  /** She plays these in this turn, one after another, and what each costs her health is told. */
  const does = (s: GameState, keys: readonly string[]): { readonly s: GameState; readonly cost: readonly number[] } => {
    const cost: number[] = [];
    let at = plantHand(game, s, keys, 20);
    for (const k of keys) {
      const next = play(game, at, inHand(game, at, k)[0]!).state;
      cost.push(lost(at, next));
      at = next;
    }
    return { s: at, cost };
  };
  const over = (s: GameState): Kind | null => board(s).net!.over;
  /** Her next turn after one with these tricks in it. */
  const after = (s: GameState, keys: readonly string[]): GameState => ride(does(s, keys).s);
  const him = (s: GameState) => read(game, s).enc.enemies.find((e) => e.enemy === "huntsman")!;

  it("hangs over nothing on her first turn, and as that ends goes to the kind of most of its tricks, or of two level the last", () => {
    const first = does(S, [GRIND, GRIND2, SPIN]);
    expect(first.cost).toEqual([0, 0, 0]);
    expect([over(first.s), board(first.s).sign.rests, board(first.s).net!.next]).toEqual([null, false, "grind"]);
    expect([over(ride(first.s)), board(ride(first.s)).sign]).toEqual(["grind", { marks: [{ does: "costs", n: "\u22124" }], kind: "grind", rests: false }]);
    expect(over(after(S, [GRIND, SPIN]))).toBe("spin");
    expect(over(after(S, [SPIN, GRIND]))).toBe("grind");
    // The one trick of a third kind after them doesn't make it neither.
    expect(over(after(S, [GRIND, GRIND2, SPIN, "ollie_180", "kickflip"]))).toBe("spin");
    expect([over(after(S, [PLAIN])), over(after(S, []))]).toEqual([null, null]);
  });

  it("costs her health for each trick with a symbol of that kind as she plays it, past her Block, and the card says so before", () => {
    const s = edit(game, after(S, [GRIND, GRIND2, SPIN]), (es) => void (es.enc.player.block = 80));
    for (const [k, n] of [[GRIND, NET.hard], [BOTH, NET.hard], [SPIN, 0], [PLAIN, 0]] as const) {
      const hand = plantHand(game, s, [k], 20), uid = inHand(game, hand, k)[0]!, done = play(game, hand, uid).state;
      expect([k, lost(hand, done), viewOf(hand).brings[String(uid)]?.netted?.costs ?? 0]).toEqual([k, n, n]);
      expect(read(game, done).enc.player.block).toBeGreaterThanOrEqual(80);
      expect(viewOf(done).cards).toHaveLength(viewOf(s).cards.length + 1);
    }
  });

  it("takes it as often as the trick happens, as the card says", () => {
    const s = edit(game, after(S, [SPIN]), (es) => void (lineIn(game, es.state).cards = []));
    const hand = edit(game, plantHand(game, s, [SPIN], 20), (es) => void es.run.relics.push("twin_tail" as never));
    const uid = inHand(game, hand, SPIN)[0]!, says = viewOf(hand).brings[String(uid)]!;
    expect([says.goes, says.netted]).toEqual([2, { kind: "spin", costs: 2 * NET.hard }]);
    expect(lost(hand, play(game, hand, uid).state)).toBe(2 * NET.hard);
  });

  it("costs half of that on Regular, and he casts it on a turn he has lost", () => {
    const r = edit(game, unhurt(spotFight("a2-hunt", { difficulty: "regular" }, DECK)), (es) => void (es.enc.enemies[0]!.intent!.hesitate = true));
    expect(does(after(r, [GRIND]), [GRIND]).cost).toEqual([NET.regular]);
  });

  it("goes on when he gets back up, and is gone once he is down for good though a Bailiff still stands", () => {
    const owing = edit(game, unhurt(spotFight("a2-hunt", { debt: (r) => ({ ...r, owed: [{ id: 1, god: "spin", blessing: "edge", act: 1, from: "stash" }] }) }, DECK)), (es) => void (es.enc.enemies[0]!.hp = 9000));
    let s = owing;
    for (let i = 0; i < 6 && bailiffsStanding(read(game, s)).length === 0; i++) s = after(edit(game, s, (es) => void (es.enc.player.block = 999)), []);
    expect(bailiffsStanding(read(game, s))).toHaveLength(1);
    const falls = (keys: readonly string[]): GameState => {
      const at = edit(game, does(s, keys).s, (es) => void (es.enc.enemies.find((e) => e.enemy === "huntsman")!.hp = 1));
      return endTurn(game, at, `land:${him(at).uid as number}`).state;
    };
    const up = falls([GRIND, SPIN]);
    expect([him(up).hp > 1, over(up), does(up, [SPIN]).cost]).toEqual([true, "spin", [NET.hard]]);
    const down = falls([GRIND, SPIN, "kickflip"]);
    expect([him(down), over(down), board(down).sign.rests, does(down, ["kickflip"]).cost]).toEqual([undefined, null, true, [0]]);
  });

  it("takes no Grip off a line that rides, however long", () => {
    const s = edit(game, lineFor(S, 200), (es) => { lineIn(game, es.state).grip = 2; for (const e of es.enc.enemies) e.intent!.hesitate = false; });
    expect(lineIn(game, ride(s)).grip).toBeGreaterThanOrEqual(1);
    expect(lineIn(game, ride(s)).grip).toBe(lineIn(game, ride(lineFor(s, 1))).grip);
  });

  it("goes on without one where a fight was saved before it hung there", () => {
    const old = edit(game, S, (es) => void (lineIn(game, es.state).spot.trick = null));
    expect(does(after(old, [GRIND]), [GRIND]).cost).toEqual([0]);
  });
});

describe("The Teeming, Grown: what is awake in the pit", () => {
  const S = quiet("a2-road");
  const crawlers = (s: GameState): number => read(game, s).enc.enemies.length;
  const calm = (s: GameState): GameState => edit(game, s, (es) => void (lineIn(game, es.state).spot.trick!.n = 0));

  it("wakes one for every six tricks of a turn: each bites her as the turn ends, and climbs up beside the others", () => {
    for (const [n, up] of [[5, 0], [6, 1], [12, 2]] as const) {
      const s = bare(tricks(S, n));
      expect([n, lost(s, ride(s)) - lost(s, ride(calm(s)))]).toEqual([n, up * NOISE.hard]);
      expect([n, crawlers(ride(s))]).toEqual([n, crawlers(S) + up]);
      expect([n, board(s).chalked]).toEqual([n, [up * NOISE.hard || null]]);
    }
  });

  it("holds no more of them than there is beam, and those who found no place bite all the same", () => {
    const s = bare(tricks(S, 24));
    expect(crawlers(ride(s))).toBe(5);
    expect(lost(s, ride(s)) - lost(s, ride(calm(s)))).toBe(4 * NOISE.hard);
  });

  it("keeps nobody back who was to come: a room cleared with noise brings the next one and those it woke", () => {
    const s = bare(tricks(S, 6));
    const all = lineFor(s, 100_000);
    const next = endTurn(game, edit(game, all, (es) => void es.enc.enemies.splice(1)), `land:${read(game, all).enc.enemies[0]!.uid as number}`).state;
    expect(read(game, next).enc.waves.filter((w) => w.came === 0)).toHaveLength(1);
    expect(crawlers(next)).toBe(5);
  });
});

describe("Private View: what clearing a room costs", () => {
  const S = edit(game, quiet("a3-private"), (es) => void (es.run.gold = 100));
  const uids = (s: GameState): number[] => read(game, s).enc.enemies.map((e) => e.uid as number);
  const [mummer, framer] = uids(S) as [number, number];
  const shielded = (s: GameState): GameState => edit(game, s, (es) => void (es.enc.player.block = 80));
  const calm = (s: GameState): GameState => edit(game, s, (es) => void es.enc.enemies.forEach((e) => { if (e.intent !== null) e.intent.hesitate = true; }));
  /** Three tricks of one kind and one of another, more than enough for both. */
  const mostly = (s: GameState, kind: Kind): GameState => shielded(tricksFor(s, [[200, kind], [200, kind], [200, kind], [200, kind === "hands" ? "spin" : "hands"]]));
  const lands = (s: GameState, uid: number): GameState => endTurn(game, s, `land:${uid}`).state;
  const hand = (s: GameState): number => read(game, s).enc.piles.hand.length;
  /** Her usual hand: after a landing that leaves one of them up, which costs nothing. */
  const one = lands(lineFor(S, 211), mummer), usual = hand(one);
  const paid = (a: GameState, b: GameState): readonly [health: number, coin: number, cards: number] => [lost(a, b), a.run.gold - b.run.gold, usual - hand(b)];
  const KINDS_PAY = [["spin", [8, 0, 0]], ["grind", [8, 0, 0]], ["hands", [0, 25, 0]], ["flip", [0, 0, 1]]] as const;

  it("is paid by the head, whatever her Block: health, or coin for mostly hand tricks, or a card of her next hand for mostly flips", () => {
    for (const [kind, [health, coin, cards]] of KINDS_PAY) {
      const s = mostly(S, kind);
      expect([kind, ...paid(s, lands(s, mummer))]).toEqual([kind, 2 * health, 2 * coin, 2 * cards]);
    }
    const level = shielded(tricksFor(S, [[300, "spin"], [300, "spin"], [300, "flip"], [300, "flip"]]));
    expect(paid(level, lands(level, mummer))).toEqual([16, 0, 0]);
  });

  it("costs nothing for a landing that leaves one of them up, and half for the one that fells the other", () => {
    expect(paid(S, one)).toEqual([0, 0, 0]);
    expect(uids(one)).toEqual([framer]);
    for (const [kind, each] of KINDS_PAY) {
      const s = mostly(calm(one), kind);
      expect([kind, ...paid(s, lands(s, framer))]).toEqual([kind, ...each]);
    }
  });

  it("says before it what then goes: on its sign, on the button and beside who is next in", () => {
    const at = (kind: Kind) => { const s = mostly(S, kind), v = viewOf(s); return { bad: v.spot.trick!.sign.bad, pays: v.spot.trick!.sign.tags!.filter((t) => t.lit).map((t) => t.mark), cloth: v.spot.trick!.things["cloth"], next: v.nextDoes, words: v.lands.find((l) => l.foe === mummer)!.words }; };
    expect(at("spin")).toMatchObject({ bad: true, pays: [{ does: "costs", n: "\u22128" }], cloth: 1, next: null, words: expect.stringContaining("you lose 16 health") });
    expect(at("hands")).toMatchObject({ bad: true, pays: [{ does: "coin", n: "25" }], next: { does: "fee", n: 50 }, words: expect.stringContaining("they take 50 coin") });
    expect(at("flip")).toMatchObject({ bad: true, pays: [{ does: "short", n: "1" }], next: { does: "lift", n: 2 }, words: expect.stringContaining("cuts two cards from your next hand") });
    // One that leaves somebody up is no bad news, and the cloth stays on.
    const small = viewOf(tricksFor(S, [[20, "spin"]])).spot.trick!;
    expect([small.sign.bad, small.things["cloth"]]).toEqual([false, 0]);
  });

  // Regression (2026-12-24, somebody new, with no coin at all): the sign, LAND, who is next in and the words all said 50 coin,
  // and nothing was taken; with 30 they said 50 and took 30.
  it.each([
    [0, 1, 8, 0], [24, 1, 8, 0], [25, 1, 0, 25], [30, 1, 0, 25], [60, 1, 0, 25],
    [0, 2, 16, 0], [24, 2, 16, 0], [25, 2, 8, 25], [30, 2, 8, 25], [60, 2, 0, 50],
  ])("with %i coin and %i who fall takes %i health and %i coin, and says just that before", (purse, fall, health, coin) => {
    const s = edit(game, mostly(fall === 1 ? calm(one) : S, "hands"), (es) => void (es.run.gold = purse)), on = fall === 1 ? framer : mummer;
    expect(paid(s, lands(s, on)).slice(0, 2)).toEqual([health, coin]);
    const v = viewOf(s), { sign, says } = v.spot.trick!, { words, lets } = v.lands.find((l) => l.foe === on)!;
    expect(sign.tags!.find((t) => t.lit)!.mark).toEqual(coin > 0 ? { does: "coin", n: "25" } : { does: "costs", n: "\u22128" });
    expect(v.nextDoes?.mark).toEqual(coin > 0 ? { does: "coin", n: `${coin}` } : undefined);
    expect(lets?.mark).toEqual(coin > 0 ? { does: "coin", n: `${coin}` } : undefined);
    const said = (text: string): readonly number[] => [Number(/(\d+) health/.exec(text)?.[1] ?? 0), Number(/(\d+) coin/.exec(text)?.[1] ?? 0)];
    expect(said(words.slice(words.indexOf("It clears")))).toEqual([health, coin]);
    expect(said(says)).toEqual(coin === 0 ? [8, 0] : health === 0 ? [0, 25] : [health, coin]);
    if (coin > 0) expect(said(v.nextDoes!.asks)).toEqual([health, 25]);
  });

  // Regression (2026-12-24, somebody new): the sign had only what her line would pay with, so the other two prices were found
  // out by paying.
  it("has all three prices beside the cloth, and only the one her line would pay is lit", () => {
    const tags = (s: GameState) => viewOf(s).spot.trick!.sign.tags!, lit = (s: GameState): readonly string[] => tags(s).filter((t) => t.lit).map((t) => t.kinds.join());
    expect(tags(S).map((t) => [t.kinds.join(), t.mark.does, t.mark.n])).toEqual([["spin,grind", "costs", "\u22128"], ["hands", "coin", "25"], ["flip", "short", "1"]]);
    const level = tricksFor(S, [[20, "flip"], [20, "hands"]]);
    expect([S, mostly(S, "grind"), mostly(S, "hands"), mostly(S, "flip"), level].map(lit)).toEqual([[], ["spin,grind"], ["hands"], ["flip"], ["spin,grind"]]);
    expect(spotSign("a3-private", false)!.figure.tags!.map((t) => t.mark.n)).toEqual(["\u22125", "15", "1"]);
  });

  it("says on its sentence what her bar and her purse make of it", () => {
    const says = (s: GameState): string => viewOf(s).spot.trick!.says;
    expect([says(S), says(mostly(S, "grind"))].every((x) => x.includes("8 health for each"))).toBe(true);
    expect(says(mostly(S, "hands"))).toContain("25 coin for each");
    expect(says(mostly(S, "flip"))).toContain("a card off your next hand for each");
  });

  it("takes nothing for the landing that wins or for a ride", () => {
    const last = edit(game, mostly(S, "spin"), (es) => void es.enc.waves.splice(0));
    expect(viewOf(last).spot.trick!.sign.rests).toBe(true);
    const won = lands(last, mummer);
    expect([won.screen.screen, lost(last, won)]).toEqual(["reward", 0]);
    const s = mostly(S, "spin");
    expect(lost(s, ride(s))).toBe(0);
  });

  it("is paid for a landing on all of them at once as well", () => {
    const s = shielded(lineFor(plantHand(game, unhurt(spotFight("a3-private", {}, [...STARTER, "cannonball"])), ["cannonball"], 9), 1000));
    const flips = edit(game, s, (es) => void (lineIn(game, es.state).bar = { spin: 0, grind: 0, hands: 0, flip: 9 }));
    const cleared = play(game, flips, inHand(game, flips, "cannonball")[0]!).state;
    expect(uids(cleared).some((uid) => uid === mummer || uid === framer)).toBe(false);
    expect(usual - hand(endTurn(game, cleared, "ride").state)).toBe(2);
  });
});

describe("whoever comes later in a hard fight of Act 3", () => {
  it("costs her something as he steps in, so a room cleared every turn is no turn without a price", () => {
    let s = quiet("a3-private");
    while (read(game, s).enc.waves.some((w) => w.came === 0)) {
      const at = bare(lineFor(unhurt(s), 100_000));
      expect(viewOf(at).nextSwing).toBe(0);
      s = endTurn(game, at, `land:${read(game, at).enc.enemies[0]!.uid as number}`).state;
      expect(lost(at, s)).toBeGreaterThan(0);
    }
  });
});
