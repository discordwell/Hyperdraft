// Act 3's spots (mechanics/line/spots3.ts), fight by fight: the button says it before she does it, the ending does it, and
// the next thing either side of it does not.

import { describe, expect, it } from "vitest";
import type { EventBlock, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { STARTER } from "../content/keys.ts";
import { LEVEL } from "../content/level.ts";
import { bailiffsStanding, debtsOwed } from "../mechanics/state.ts";
import type { DebtRun, Kind, SpotDone } from "../mechanics/types.ts";
import { KINDS, LINE_EV } from "../mechanics/types.ts";
import { spotKeys, spotSign } from "../mechanics/line/spots.ts";
import { debtIn, edit, endTurn, fightOf, flat, inHand, lineIn, nextFight, play, read } from "./helpers/fight.ts";
import { fight } from "../content/keys.ts";
import { plantHand } from "./helpers/fixture.ts";
import { lineFor, spotFight, standing, toCome, trickNow, tricksFor, unhurt, viewOf } from "./helpers/spots.ts";

/** What a foe of Act 3 hits for on Hard, from the number he is written with (content/act3.ts). */
const hits = (n: number): number => Math.round(n * LEVEL[3].plain.hit);

const paid = (events: readonly EventBlock[]): number => flat(events as unknown as LogEntry[]).reduce((n, e) => n + (e.e === "gold" && e.delta > 0 ? e.delta : 0), 0);
const grants = (s: GameState) => read(game, s).enc.bonusRewards;
const uids = (s: GameState): number[] => standing(s).map((e) => e.uid);
const hpOf = (s: GameState, uid: number): number => standing(s).find((e) => e.uid === uid)?.hp ?? 0;
const over = (s: GameState): boolean => s.screen.screen !== "encounter";
const landing = (s: GameState, foe: number) => viewOf(s).lands.find((l) => l.foe === foe)!;
const withGrip = (s: GameState, n: number): GameState => edit(game, s, (es) => void (lineIn(game, es.state).grip = n));
const withBlock = (s: GameState, n: number): GameState => edit(game, s, (es) => void (es.enc.player.block = n));
const waits = (s: GameState, uid: number): boolean => read(game, s).enc.enemies.find((e) => (e.uid as number) === uid)?.intent?.hesitate === true;
const spins = (n: number): (readonly [number, Kind])[] => Array.from({ length: n }, () => [10, "spin"] as const);

// The page foretells what happens: the tricks said to stay are there next turn, and take what is said. (What LAND shows it takes
// is asked of every place at once, client/test/seal.test.tsx.)
it("Attendants, on Regular: the tricks she doesn't play are in her hand next turn, and take what RIDE ON says: nothing on the first, then more for more", () => {
  const tricks = ["kickflip", "three_sixty", "five_o"] as const, plain = Array.from({ length: 6 }, () => "ollie" as const), dealt = unhurt(spotFight("a3-first-brooms", { difficulty: "regular" }, [...tricks, ...plain, ...plain]));
  const hand = (s: GameState): number[] => read(game, s).enc.piles.hand.map((h) => h.uid as number);
  const takes = (n: number, turn: number): number => {
    const s = edit(game, plantHand(game, dealt, [...tricks.slice(0, n), "ollie"]), (es) => {
      es.enc.turn = turn;
      es.enc.player.block = 80;
      es.enc.enemies.forEach((e) => { if (e.intent !== null) e.intent.hesitate = true; });
    });
    const after = endTurn(game, s, "ride").state;
    expect([s.run.hp - after.run.hp, hand(after).slice(0, n)]).toEqual([viewOf(s).ride.takes, hand(s).slice(0, n)]);
    return viewOf(s).ride.takes;
  };
  const [first, none, one, three] = [takes(3, 1), takes(0, 2), takes(1, 2), takes(3, 2)];
  expect([first, none, one > none, three > one]).toEqual([0, 0, true, true]);
});

// The card says before the press what it takes, all its kinds in one sum, and that is what it takes: past her Block, once for
// each kind in a turn, and again in the next.
describe("a price tag", () => {
  const ONE = { spin: "three_sixty", grind: "fifty_fifty", hands: "tail_grab", flip: "kickflip" } as const, hand = [...Object.values(ONE), "smith", "nosebone", "ollie"] as const;
  const tagOf = (key: string, hard: boolean) => spotSign(key, hard)!.figure.priced, tagged = spotKeys().filter((k) => tagOf(k, true) !== undefined);
  const dealt = (key: string, difficulty: "hard" | "regular"): GameState => withBlock(plantHand(game, unhurt(spotFight(key, { difficulty }, [...hand, ...hand])), hand, 30), 500);
  const says = (s: GameState, k: (typeof hand)[number]): number => viewOf(s).brings[String(inHand(game, s, k)[0])]?.priced?.costs ?? 0;
  it("hangs in rooms of Act 3 on Hard, and nowhere on Regular", () => {
    expect([tagged.length > 0, tagged.filter((k) => !k.startsWith("a3-")), spotKeys().filter((k) => tagOf(k, false) !== undefined)]).toEqual([true, [], []]);
  });
  for (const key of tagged)
    it(`${key}: a card takes what it says, whatever lies before it`, () => {
      const { own, costs } = tagOf(key, true)!, fresh = dealt(key, "hard"), said = new Set<number>();
      for (const from of hand.keys()) {
        let s = fresh;
        for (const k of [...hand.slice(from), ...hand.slice(0, from)]) {
          const takes = says(s, k), then = play(game, s, inHand(game, s, k)[0]!).state;
          expect([k, s.run.hp - then.run.hp]).toEqual([k, takes]);
          said.add(takes);
          s = then;
        }
        // Every kind is up by now, and each has been paid for once.
        expect([fresh.run.hp - s.run.hp, viewOf(s).spot.trick!.sign.priced!.due]).toEqual([(KINDS.length - 1) * costs, false]);
        expect(viewOf(edit(game, s, (es) => void es.enc.turn++)).spot.trick!.sign.priced!.due, "the next turn").toBe(true);
      }
      expect([[...said].sort((a, b) => a - b), says(fresh, ONE[own]), says(fresh, "ollie")]).toEqual([[0, costs, 2 * costs], 0, 0]);
      expect(hand.map((k) => says(dealt(key, "regular"), k))).toEqual(hand.map(() => 0));
    });
});

describe("The Play", () => {
  const S = unhurt(spotFight("a3-first-play"));
  const right = [[10, "flip"], [10, "spin"], [10, "hands"]] as const;
  it("asks for three tricks, each of another kind, in any order and nothing else: one of them goes, and 20 coin", () => {
    const [a, b] = uids(S) as [number, number];
    for (const wrong of [[[9, "grind"], ...right], [...right, [9, "hands"]], [right[0], right[1], right[0]], right.slice(0, 2)] as const) expect(landing(tricksFor(S, wrong as never), a).landing.trick).toBeUndefined();
    for (const order of [right, [right[2], right[0], right[1]], [[10, "grind"], right[1], right[2]]] as const) expect(landing(tricksFor(S, order as never), a).landing.trick?.foe).toBe(b);
    const sign = (tricks: readonly (readonly [number, Kind])[]) => viewOf(tricksFor(S, tricks as never)).spot.trick!.sign;
    expect([right, right.slice(0, 1)].map((x) => sign(x).n)).toEqual(["3/3", "1/3"]);
    expect([sign([[10, "flip"], [9, "flip"]]).n, sign([[10, "flip"], [9, "flip"]]).bad], "it is spoiled").toEqual(["0/3", true]);
    const s = tricksFor(S, right);
    const { state, events } = endTurn(game, s, `land:${a}`);
    expect(uids(state)).toEqual([a]);
    expect(paid(events)).toBe(20);
  });
  it("keeps the third one away where the landing has cleared the room", () => {
    const s = tricksFor(S, right.map(([, k]) => [400, k] as const));
    const [a] = uids(S) as [number];
    expect(landing(s, a).landing.endsFight).toBe(true);
    expect(over(endTurn(game, s, `land:${a}`).state)).toBe(true);
  });
});

describe("The Plaza", () => {
  const S = unhurt(spotFight("a3-ledges"));
  it("pays a rare card for six tricks in one line, and not for five or seven", () => {
    const foe = uids(S)[0]!;
    for (const n of [5, 7]) expect(landing(tricksFor(S, spins(n)), foe).landing.trick).toBeUndefined();
    expect(viewOf(tricksFor(S, spins(7))).spot.trick!.note).toBe("seven: too many");
    const s = tricksFor(S, spins(6).map(([, k]) => [1, k] as const));
    expect(viewOf(s).spot.trick!.note).toBe("six of six");
    expect(grants(endTurn(game, s, `land:${foe}`).state)).toEqual([{ grant: "card", tier: "rare" }]);
  });
});

describe("what a room asks for a landing", () => {
  const took = (s: GameState, foe: number, block = 0): number => s.run.hp - endTurn(game, withBlock(s, block), `land:${foe}`).state.run.hp;
  /** A landing that clears the room, so that what it costs is the place's alone. */
  const clears = (key: string, tricks: number, each = 600): readonly [GameState, number] => {
    const s = tricksFor(unhurt(spotFight(key)), Array.from({ length: tricks }, () => [each, "grind"] as const));
    return [s, uids(s)[0]!];
  };
  it("The Plaza: 2 health for each trick over six or short of it, whatever Block she has", () => {
    for (const [n, cost] of [[4, 4], [6, 0], [7, 2]] as const) {
      const [s, foe] = clears("a3-ledges", n);
      expect(took(s, foe, 50), `${n}`).toBe(cost);
      if (cost > 0) expect(landing(s, foe).words).toContain(`you lose ${cost} health.`);
    }
  });
  it("The Play: the one who steps in does it over again, a health for every two tricks; the sign says so before", () => {
    const [s, foe] = clears("a3-first-play", 5);
    expect([viewOf(s).nextSwing, took(s, foe, 50)]).toEqual([2, 2]);
    expect(landing(s, foe).words).toContain("you lose 2 health");
  });
  it("More Attendants: nothing as the next one steps in, whatever is still in her hand", () => {
    const [s, foe] = clears("a3-seen", 2);
    expect(read(game, s).enc.piles.hand.length).toBeGreaterThan(0);
    expect([viewOf(s).nextSwing, took(s, foe, 0)]).toEqual([0, 0]);
  });
  it("The Play, Again: 3 health for a landing with any Grip left", () => {
    const [s, foe] = clears("a3-rewrite", 2);
    expect([took(withGrip(s, 5), foe, 50), took(withGrip(s, 0), foe, 50)]).toEqual([3, 0]);
  });
  // Regression (2026-12-23, a fresh player): the sign went dark with its trick, and each landing took her health as before.
  it("The Play, Again: the sign says that price for as long as it is taken, though the way out is shut", () => {
    const S = unhurt(spotFight("a3-rewrite"));
    const s = endTurn(game, lineFor(S, 260), `land:${uids(S)[0]!}`).state;
    const sign = viewOf(s).spot.trick!;
    expect([sign.state, sign.still, sign.says]).toEqual(["gone", true, "Landing with any Grip left costs 3 health."]);
    expect(took(withGrip(lineFor(s, 50), 5), uids(s)[0]!, 50)).toBe(3);
  });
});

/** The health LAND says the place asks for a landing on this foe. */
const asked = (s: GameState, foe: number): number => Number(/you lose (\d+) health/.exec(landing(s, foe).costs ?? "")?.[1] ?? 0);

describe("Bad News", () => {
  const S = unhurt(spotFight("a3-blind"));
  const mask = standing(S).find((e) => e.enemy === "seer")!.uid;
  it("sends the Long Mask home after a ride on which nothing they do takes health, and after no other turn", () => {
    expect(uids(endTurn(game, withBlock(lineFor(S, 20), 500), `land:${uids(S)[0]!}`).state), "she landed").toContain(mask);
    expect(uids(endTurn(game, withBlock(S, 500), "ride").state)).not.toContain(mask);
    const hurt = endTurn(game, withBlock(S, 5), "ride").state;
    expect(uids(hurt)).toContain(mask);
    expect(uids(endTurn(game, withBlock(hurt, 500), "ride").state), "it is open all fight").not.toContain(mask);
  });
  it("keeps him out of reach while a Trooper stands, and no landing runs on to him from one; he hits from there", () => {
    const [one] = uids(S) as [number];
    expect(viewOf(lineFor(S, 900)).lands.map((l) => l.foe)).not.toContain(mask);
    const alone = endTurn(game, lineFor(S, 900), `land:${one}`).state;
    expect([uids(alone), hpOf(alone, mask), 999 - alone.run.hp], "his own hit, and what LAND says it costs while he stands").toEqual([[mask], 236, hits(9) + asked(lineFor(S, 900), one)]);
    expect(viewOf(lineFor(alone, 900)).lands.map((l) => l.foe)).toEqual([mask]);
  });
  it("says on Ride on that he goes, where nothing of theirs gets through", () => {
    expect([viewOf(withBlock(S, 500)).ride.trick?.says, viewOf(withBlock(S, 5)).ride.trick]).toEqual(["Not a scratch on her: he takes off his mask and goes.", undefined]);
  });
  it("clears the room as her turn starts where he is the last of them", () => {
    const alone = edit(game, withBlock(S, 500), (es) => void (es.enc.enemies = es.enc.enemies.filter((e) => (e.uid as number) === mask)));
    expect(standing(endTurn(game, alone, "ride").state).map((e) => e.enemy)).toEqual(["deep_trooper", "deep_trooper"]);
  });
});

describe("Next in Line", () => {
  const S = unhurt(spotFight("a3-next"));
  const [clown, bailiff] = uids(S) as [number, number];
  it("lets only the one at the front act, and puts whoever she lands on and leaves up there", () => {
    const two = endTurn(game, lineFor(S, 0), "ride").state;
    expect([waits(two, clown), waits(two, bailiff)]).toEqual([false, true]);
    const s = lineFor(two, 20);
    expect(landing(s, bailiff).landing.trick?.foe).toBe(bailiff);
    expect(landing(s, clown).landing.trick).toBeUndefined();
    const three = endTurn(game, s, `land:${bailiff}`).state;
    expect([waits(three, clown), waits(three, bailiff)]).toEqual([true, false]);
  });
  it("has him hit once for each of them who stands in line, and once when he is alone", () => {
    const alone = edit(game, S, (es) => void (es.enc.enemies = es.enc.enemies.filter((e) => (e.uid as number) === clown)));
    const took = (s: GameState): number => 999 - endTurn(game, s, "ride").state.run.hp;
    expect([took(alone), took(S)], "beside the 2 they close in for").toEqual([hits(7) + 2, 2 * hits(7) + 2]);
    expect(viewOf(S).ride.takes).toBe(2 * hits(7) + 2);
  });
  it("brings the next one in at the back as one falls, who does nothing that turn, and moves the line up", () => {
    const s = lineFor(S, 211), after = endTurn(game, s, `land:${clown}`).state;
    expect([viewOf(S).nextSwing, viewOf(S).nextHits, viewOf(S).nextComes]).toEqual([0, null, expect.stringContaining("at the back")]);
    expect([standing(after).map((e) => e.enemy), toCome(after)]).toEqual([[standing(S)[1]!.enemy, "mummer"], 1]);
    const [, last] = uids(after) as [number, number];
    expect([waits(after, bailiff), waits(after, last)]).toEqual([false, true]);
    // The Bailiff is at the front at once: his 10, once for each of the two who stand then.
    const two = endTurn(game, lineFor(S, 0), "ride").state, felled = endTurn(game, withBlock(lineFor(two, 211), 0), `land:${clown}`).state;
    expect(two.run.hp - felled.run.hp).toBe(20);
  });
  it("costs 8 health to fell two at once, whatever her Block: two new ones stand there, and nobody hits; the landing that wins is free", () => {
    const both = withBlock(lineFor(S, 371), 50), after = endTurn(game, both, `land:${clown}`).state;
    const bad = (s: GameState) => viewOf(s).spot.trick!.sign.bad === true;
    expect([bad(lineFor(S, 211)), bad(both), landing(both, clown).words.includes("you lose 8 health")]).toEqual([false, true, true]);
    expect([standing(after).map((e) => e.enemy), toCome(after), 999 - after.run.hp]).toEqual([["mummer", "mummer"], 0, 8]);
    const wins = lineFor(after, 900), won = endTurn(game, wins, `land:${uids(after)[0]!}`).state;
    expect([bad(wins), won.screen.screen, after.run.hp - won.run.hp]).toEqual([false, "reward", 0]);
  });
  // One who has come about a debt is none of the line: nobody takes his place, and felling him with another is no push.
  it("counts nobody who came about a debt", () => {
    const owing = unhurt(spotFight("a3-next", { debt: (r) => ({ ...r, owed: [{ id: 1, god: "spin", blessing: "edge", act: 1, from: "stash" }] }) }));
    let s = owing;
    for (let i = 0; i < 6 && bailiffsStanding(read(game, s)).length === 0; i++) s = endTurn(game, withBlock(lineFor(s, 0), 999), "ride").state;
    const him = bailiffsStanding(read(game, s))[0]!.uid;
    expect([viewOf(s).spot.trick!.sign.n, toCome(s)]).toEqual(["2", 2]);
    const gone = endTurn(game, edit(game, lineFor(s, 5000), (es) => void (es.enc.enemies.forEach((e) => { if ((e.uid as number) !== him) e.hp = 99999; }))), `land:${him}`).state;
    expect([uids(gone).includes(him), toCome(gone)]).toEqual([false, 2]);
  });
});

describe("Two Bidders", () => {
  const S = unhurt(spotFight("a3-bids"));
  const [a, b] = uids(S) as [number, number];
  it("has the one she didn't land on pay what he bids and go, by her first landing alone", () => {
    const card = endTurn(game, lineFor(S, 50), `land:${a}`);
    expect([uids(card.state), paid(card.events), grants(card.state)]).toEqual([[a], 0, [{ grant: "card", tier: "normal" }]]);
    const coin = endTurn(game, lineFor(S, 50), `land:${b}`);
    expect([uids(coin.state), paid(coin.events), grants(coin.state)]).toEqual([[b], 35, []]);
    const both = lineFor(S, 546);
    expect(landing(both, a).landing.trick).toBeUndefined();
    expect(trickNow(endTurn(game, both, `land:${a}`).state)!.state).toBe("gone");
  });
});

describe("The Ditch", () => {
  const S = unhurt(spotFight("a3-ditch"));
  const [att, tro] = uids(S) as [number, number];
  /** Nobody of theirs does anything of his own: what she loses is the place's. */
  const quiet = (s: GameState): GameState => edit(game, s, (es) => void es.enc.enemies.forEach((e) => { if (e.intent !== null) e.intent.hesitate = true; }));
  const sign = (s: GameState) => viewOf(s).spot.trick!.sign;
  const lands = (s: GameState, uid: number): GameState => endTurn(game, s, `land:${uid}`).state;
  const lost = (a: GameState, b: GameState): number => a.run.hp - b.run.hp;
  const holding = (n: number): GameState => lands(quiet(lineFor(S, n)), tro);
  it("fills with all she lands, whatever he had left, and says so before she lands it", () => {
    const one = lineFor(S, 499);
    expect([sign(S).n, sign(one).n, sign(one).awake]).toEqual(["0/500", "499/500", false]);
    expect(landing(one, tro).landing.trick).toBeUndefined();
    const s = lands(quiet(one), tro);
    expect([uids(s), sign(s).n, lost(S, s)]).toEqual([[att], "499/500", 0]);
  });
  it("takes nobody and holds no more for a ride", () => {
    const s = holding(400), after = endTurn(game, quiet(lineFor(s, 50)), "ride").state;
    expect([uids(after), sign(after).n, sign(lineFor(after, 0)).n]).toEqual([[att], "450/500", "400/500"]);
  });
});

// Regression (2026-12-25, somebody at the Ditch): with only a debt's Bailiff left standing the sign stood at 0 under a landing that flooded it.
it.each(["a3-ditch", "a3-private"])("the sign lights under the landing the place takes health for, with only a Bailiff left standing too (%s)", (key) => {
  const owes = (r: DebtRun): DebtRun => ({ ...r, blessings: [{ id: "regrowth", god: "grind", act: 1, debt: 1 }], owed: [{ id: 1, god: "grind", blessing: "regrowth", act: 1, from: "stash" }], nextId: 2 });
  const all = unhurt(spotFight(key, { debt: owes })), his = debtIn(game, all).standing[0]!.uid;
  const alone = edit(game, all, (es) => {
    es.enc.enemies = es.enc.enemies.filter((e) => (e.uid as number) === his);
    if (es.enc.enemies[0]!.intent !== null) es.enc.enemies[0]!.intent.hesitate = true;
  });
  const lit = (s: GameState): boolean => ((x) => x.awake === true || x.bad === true)(viewOf(s).spot.trick!.sign);
  for (const [points, costs] of [[1, false], [900, true]] as const) {
    const s = lineFor(alone, points);
    expect([lit(s), endTurn(game, s, `land:${his}`).state.run.hp < s.run.hp], `landing for ${points}`).toEqual([costs, costs]);
  }
});

describe("The Bailiffs", () => {
  const S = unhurt(spotFight("a3-early"));
  const [grind, hands] = uids(S) as [number, number, number];
  const keys = ["ollie_180", "five_o"] as const;
  const later = (s: GameState): GameState => endTurn(game, lineFor(s, 0), "ride").state;
  it("lets none of them hit on a turn without his kind, and wakes him as she plays it", () => {
    const two = later(S);
    expect(uids(two).map((u) => waits(two, u))).toEqual([true, true, true]);
    const says = (s_: GameState): readonly (number | undefined)[] => (observe(game, s_).screen as unknown as { enemies: { traits: { id: string; n?: number }[] }[] }).enemies.map((e) => e.traits.find((t) => t.id.startsWith("came_"))!.n);
    expect(says(two), "what a trick of his kind would cost her").toEqual([10, 10, 10]);
    const hand = plantHand(game, later(unhurt(fightOf(game, fight("a3-early"), [...STARTER, ...keys], { difficulty: "hard", act: 3, hp: 60 }))), keys);
    const ground = play(game, hand, inHand(game, hand, "five_o")[0]!).state;
    expect(uids(ground).map((u) => waits(ground, u))).toEqual([false, true, true]);
  });
  it("costs her 2 health for the first trick in a turn of a kind one of them stands there for, as it is played", () => {
    const hand = plantHand(game, unhurt(fightOf(game, fight("a3-early"), [...STARTER, ...keys], { difficulty: "hard", act: 3, hp: 60 })), keys);
    const spun = play(game, hand, inHand(game, hand, "ollie_180")[0]!).state;
    const ground = play(game, spun, inHand(game, spun, "five_o")[0]!).state;
    expect([999 - spun.run.hp, 999 - ground.run.hp]).toEqual([lineIn(game, spun).printed.flip > 0 ? 2 : 0, (lineIn(game, spun).printed.flip > 0 ? 2 : 0) + 2]);
  });
  it("pays 25 coin for one felled on a turn without his kind, and nothing for one with it", () => {
    const s = lineFor(later(S), 160);
    expect(landing(s, grind).landing.trick?.pays).toEqual([{ pays: "coin", n: 25 }]);
    expect(paid(endTurn(game, s, `land:${grind}`).events)).toBe(25);
    const played = edit(game, s, (es) => void (lineIn(game, es.state).printed.grind = 1));
    expect(landing(played, grind).landing.trick).toBeUndefined();
    expect(landing(played, hands).landing.trick?.n).toBe(1);
  });
  it("lets go of her oldest debt instead, while she owes one", () => {
    const owing = spotFight("a3-early", { debt: (r) => ({ ...r, owed: [{ id: 1, god: "spin", blessing: "edge", act: 1, from: "stash" }] }) });
    const s = lineFor(later(unhurt(owing)), 160);
    expect(debtsOwed(read(game, s)).map((d) => d.id)).toEqual([1]);
    expect(landing(s, grind).landing.trick?.says).toBe("Nothing for him: your oldest debt goes.");
    const { state, events } = endTurn(game, s, `land:${grind}`);
    expect([debtsOwed(read(game, state)), paid(events)]).toEqual([[], 0]);
  });
  // Regression (2026-12-23, a fresh player): the board offered somebody without a debt to let her oldest go.
  it("offers what felling one pays her: the coin, and her oldest debt only where she owes one", () => {
    const owing = spotFight("a3-early", { debt: (r) => ({ ...r, owed: [{ id: 1, god: "spin", blessing: "edge", act: 1, from: "stash" }] }) });
    expect(viewOf(S).spot.trick!.pays).toEqual([{ pays: "coin", n: 25 }]);
    expect(viewOf(owing).spot.trick!.pays).toEqual([{ pays: "here", says: "your oldest debt let go" }]);
  });
});

describe("First Night", () => {
  // Regression (2026-12-23, a fresh player): two stars earned, and five lit.
  it("leaves as many stars lit as the landing earned", () => {
    const S = unhurt(spotFight("a3-review"));
    const s = lineFor(S, 600);
    expect(landing(s, uids(s)[0]!).landing.trick?.n).toBe(2);
    const { state, events } = endTurn(game, s, `land:${uids(s)[0]!}`);
    const done = flat(events as unknown as LogEntry[]).find((e) => e.e === "mech" && e.ev === LINE_EV.spotDone) as unknown as { about: { own: SpotDone } };
    expect([done.about.own.rests, viewOf(state).spot.trick!.things["stars"]]).toEqual([2 / 5, 2 / 5]);
  });
});

describe("The Play, Again", () => {
  const S = unhurt(spotFight("a3-rewrite"));
  it("is over as she falls off, with 30 coin, and the ride says so first", () => {
    const s = lineFor(S, 20);
    const { ride } = viewOf(s);
    expect([ride.wipeOut, ride.trick?.n]).toEqual([true, 1]);
    const { state, events } = endTurn(game, s, "ride");
    expect(state.screen.screen).toBe("reward");
    expect(paid(events)).toBeGreaterThanOrEqual(30);
  });
  it("goes on while Grip or Block holds her up", () => {
    for (const s of [withGrip(lineFor(S, 20), 1), withBlock(lineFor(S, 20), 500)]) {
      expect(viewOf(s).ride.trick).toBeUndefined();
      expect(endTurn(game, s, "ride").state.screen.screen).toBe("encounter");
    }
  });
});

describe("A Long Way for a Bag", () => {
  const S = unhurt(spotFight("a3-lost"));
  it("is over as she rides past the last one of the first three, and nobody else comes", () => {
    const s = endTurn(game, lineFor(S, 330), `land:${uids(S)[0]!}`).state;
    expect(uids(s)).toHaveLength(1);
    // Regression (2026-12-23, a stranger on Hard): the sign says "Leave one up and ride on: it is over", one was left, and a
    // ride with nothing in the line did nothing.
    for (const n of [0, 5]) {
      const up = lineFor(s, n);
      expect(viewOf(up).ride.trick?.ends).toBe(true);
      const { state, events } = endTurn(game, up, "ride");
      expect(over(state)).toBe(true);
      expect(paid(events)).toBeGreaterThanOrEqual(30);
    }
  });
  // The class of the sign that went dark at The Play, Again while its price was still taken.
  it("goes on saying what each to come takes until nobody is", () => {
    const land = (s: GameState) => endTurn(game, lineFor(s, 9000), `land:${uids(s)[0]!}`).state;
    const sign = (s: GameState) => [viewOf(s).spot.trick!.still, viewOf(s).spot.trick!.says];
    const two = land(lineFor(S, 0));
    expect(sign(two)).toEqual([true, "Each to come takes 10 coin, or 3 health if you can't pay."]);
    expect(two.run.gold - land(two).run.gold).toBe(20);
    expect(sign(land(two))[0]).toBe(false);
  });
  it("is shut once the next two have come", () => {
    const s = endTurn(game, lineFor(S, 900), `land:${uids(S)[0]!}`).state;
    expect([toCome(s), trickNow(s)!.state]).toEqual([1, "gone"]);
  });
});

describe("The Stairs of Old", () => {
  const S = unhurt(spotFight("a3-famous"));
  it("asks for more than her biggest landing at an ordinary fight, and keeps the number for the next", () => {
    const first = endTurn(game, lineFor(unhurt(spotFight("a3-hook")), 484), `land:${uids(spotFight("a3-hook"))[0]!}`).state;
    const second = endTurn(game, lineFor(first, 700), `land:${uids(first)[0]!}`).state;
    const done = endTurn(game, lineFor(second, 600), `land:${uids(second)[0]!}`).state;
    const s = nextFight(game, done, fight("a3-famous"));
    expect(viewOf(s).spot.trick!.note).toBe(`700 to beat, from ${game.content.cases[fight("a3-hook")]!.name}`);
    const foe = uids(s)[0]!;
    expect(landing(lineFor(s, 700), foe).landing.trick).toBeUndefined();
    expect(landing(lineFor(s, 701), foe).landing.trick?.pays?.[0]?.pays).toBe("fix");
    expect(uids(S)).toHaveLength(2);
    const lost = (n: number): number => s.run.hp - endTurn(game, withBlock(lineFor(s, n), 50), `land:${foe}`).state.run.hp;
    expect([lost(700), lost(701)], "for a landing short of it what LAND says, whatever Block she has").toEqual([asked(lineFor(s, 700), foe), 0]);
  });
  // Regression (2026-12-24, somebody's whole evening): the number to beat was one she had never seen. With Kicker what ran on
  // past the first of them was three times the landing, and that was what the run kept.
  it("asks for what LAND said, whatever ran on past whom", () => {
    let s = unhurt(spotFight("a3-hook", { parts: ["kicker"] })), most = 0;
    while (s.screen.screen === "encounter") {
      s = lineFor(s, 900);
      most = Math.max(most, landing(s, uids(s)[0]!).landing.deals);
      s = endTurn(game, s, `land:${uids(s)[0]!}`).state;
    }
    expect(viewOf(nextFight(game, s, fight("a3-famous"))).spot.trick!.note).toMatch(new RegExp(`^${most.toLocaleString("en-US")} to beat, from `));
  });
});
