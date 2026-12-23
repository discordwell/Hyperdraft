// Act 3's spots (mechanics/line/spots3.ts), fight by fight: the button says it before she does it, the ending does it, and
// the next thing either side of it does not.

import { describe, expect, it } from "vitest";
import type { EventBlock, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { STARTER } from "../content/keys.ts";
import { LEVEL } from "../content/level.ts";
import { debtsOwed } from "../mechanics/state.ts";
import type { Kind } from "../mechanics/types.ts";
import { edit, endTurn, fightOf, flat, inHand, lineIn, nextFight, play, read } from "./helpers/fight.ts";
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

describe("Attendants", () => {
  const S = unhurt(spotFight("a3-first-brooms"));
  it("has each of them take the last trick off a line she rides, and nobody hits her", () => {
    const s = tricksFor(S, [[50, "spin"], [40, "grind"], [3, "flip"], [2, "hands"]]);
    const { ride } = viewOf(s);
    expect([ride.trick?.n, ride.takes, viewOf(s).closing.next]).toEqual([2, 0, 0]);
    const after = endTurn(game, s, "ride").state;
    expect(after.run.hp).toBe(999);
    expect(lineIn(game, after).cards.map((c) => c.points)).toEqual([50, 40]);
  });
  it("has the one who finds nothing to take hit her, and both of them where the line is empty", () => {
    const one = endTurn(game, tricksFor(S, [[50, "spin"]]), "ride").state;
    expect(lineIn(game, one).cards).toHaveLength(0);
    expect(one.run.hp).toBeLessThan(999);
    expect(viewOf(lineFor(S, 0)).ride.trick).toBeUndefined();
  });
});

describe("The Play", () => {
  const S = edit(game, unhurt(spotFight("a3-first-play")), (es) => void (lineIn(game, es.state).record = { best: 0, firsts: ["flip", "spin", "hands"] }));
  const right = [[10, "flip"], [10, "spin"], [10, "hands"]] as const;
  it("asks for the first three kinds of her last fight, in order and nothing else: one of them goes, and 20 coin", () => {
    const [a, b] = uids(S) as [number, number];
    for (const wrong of [[[9, "grind"], ...right], [...right, [9, "grind"]], [right[1], right[0], right[2]], right.slice(0, 2)] as const) expect(landing(tricksFor(S, wrong as never), a).landing.trick).toBeUndefined();
    const s = tricksFor(S, right);
    expect(viewOf(s).spot.trick!.asks.map((x) => x.has)).toEqual([true, true, true]);
    expect(viewOf(tricksFor(S, [[10, "flip"]])).spot.trick!.asks.map((x) => x.has)).toEqual([true, false, false]);
    expect(viewOf(tricksFor(S, [[10, "flip"], [9, "grind"]])).spot.trick!.asks.map((x) => x.has), "it is spoiled").toEqual([false, false, false]);
    expect(landing(s, a).landing.trick?.foe).toBe(b);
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
  it("remembers how she began the fight before", () => {
    const last = tricksFor(unhurt(spotFight("a3-lost")), [[900, "grind"], [900, "hands"], [900, "grind"], [900, "flip"]]);
    let s = endTurn(game, last, `land:${uids(last)[0]!}`).state;
    s = tricksFor(s, spins(3).map(([, k]) => [900, k] as const));
    s = endTurn(game, s, `land:${uids(s)[0]!}`).state;
    expect(over(s)).toBe(true);
    const next = nextFight(game, s, fight("a3-first-play"));
    expect(viewOf(next).spot.trick!.asks.map((x) => x.kind)).toEqual(["grind", "hands", "grind"]);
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
  it("The Play: the one who steps in does it over again, a health for each trick; the sign says so before", () => {
    const [s, foe] = clears("a3-first-play", 5);
    expect([viewOf(s).nextSwing, took(s, foe, 50)]).toEqual([5, 5]);
    expect(landing(s, foe).words).toContain("you lose 5 health");
  });
  it("Attendants: 2 health for each card still in her hand as the next one steps in", () => {
    const [s, foe] = clears("a3-first-brooms", 2);
    const cards = read(game, s).enc.piles.hand.length;
    expect(cards).toBeGreaterThan(0);
    expect([viewOf(s).nextSwing, took(s, foe, 50)]).toEqual([2 * cards, 2 * cards]);
  });
  it("More Attendants: 2 health for each hand trick in a landing, whatever Block she has", () => {
    const S = unhurt(spotFight("a3-seen"));
    const s = tricksFor(S, [[300, "hands"], [300, "hands"], [300, "grind"]]);
    expect(took(s, uids(s)[0]!, 50)).toBe(4);
  });
  it("The Play, Again: 6 health for a landing with any Grip left", () => {
    const [s, foe] = clears("a3-rewrite", 2);
    expect([took(withGrip(s, 5), foe, 50), took(withGrip(s, 0), foe, 50)]).toEqual([6, 0]);
  });
  // Regression (2026-12-23, a fresh player): the sign went dark with its trick, and each landing took her 6 health as before.
  it("The Play, Again: the sign says that price for as long as it is taken, though the way out is shut", () => {
    const S = unhurt(spotFight("a3-rewrite"));
    const s = endTurn(game, lineFor(S, 260), `land:${uids(S)[0]!}`).state;
    const sign = viewOf(s).spot.trick!;
    expect([sign.state, sign.still, sign.says]).toEqual(["gone", true, "Landing with any Grip left costs 6 health."]);
    expect(took(withGrip(lineFor(s, 50), 5), uids(s)[0]!, 50)).toBe(6);
  });
  it("A Long Way for a Bag: 5 health for each of the next two, and the sign says both", () => {
    const [s, foe] = clears("a3-lost", 2);
    expect([viewOf(s).nextSwing, took(s, foe, 50)]).toEqual([10, 10]);
  });
  it("First Night: the next Critic costs her 4 health for each star of her first landing, whenever he comes, whatever Block she has", () => {
    const S = unhurt(spotFight("a3-review"));
    const foe = uids(S)[0]!;
    expect([viewOf(lineFor(S, 1000)).nextSwing, took(lineFor(S, 1000), foe, 50)]).toEqual([12, 12]);
    const second = lineFor(endTurn(game, lineFor(S, 260), `land:${foe}`).state, 2000);
    expect([viewOf(second).nextSwing, took(second, uids(second)[0]!, 50)], "one star, though this one is bigger").toEqual([4, 4]);
  });
});

describe("More Attendants", () => {
  const S = unhurt(spotFight("a3-seen"));
  const [a, b] = uids(S) as [number, number];
  it("has the one who steps in stand behind the rope: she can't reach him in her next turn, and he acts at its end", () => {
    const in_ = endTurn(game, lineFor(S, 500), `land:${a}`).state;
    const him = uids(in_)[0]!;
    expect([in_.run.hp, viewOf(lineFor(in_, 300)).lands, waits(in_, him)], "nothing touched").toEqual([999, [], false]);
    const after = endTurn(game, withGrip(lineFor(in_, 300), 1), "ride").state;
    expect(999 - after.run.hp, "his own hit, and nobody closes in").toBe(hits(9));
    expect(viewOf(after).lands.map((l) => l.foe)).toEqual([him]);
  });
  it("ropes off whoever a landing leaves standing: no hit from him now, and out of reach for a turn", () => {
    const s = lineFor(S, 100);
    expect(landing(s, a).landing.trick?.foe).toBe(a);
    const next = endTurn(game, s, `land:${a}`).state;
    const both = endTurn(game, lineFor(S, 0), "ride").state;
    expect(999 - next.run.hp, "one of them hit, not two").toBeLessThan(999 - both.run.hp);
    expect(viewOf(lineFor(next, 100)).lands.map((l) => l.foe)).toEqual([b]);
    const past = endTurn(game, lineFor(next, 900), `land:${b}`).state;
    expect(hpOf(past, a), "nor does a landing run on to him").toBe(211 - 100);
    expect(viewOf(lineFor(past, 100)).lands.map((l) => l.foe), "the rope is down").toEqual([a]);
  });
  it("says whom it will be where the landing fells one and runs on", () => {
    expect(landing(lineFor(S, 250), a).landing.trick?.foe).toBe(b);
    expect(landing(lineFor(S, 211), a).landing.trick).toBeUndefined();
  });
  it("leaves her only the ride where the last of them is roped off", () => {
    const one = endTurn(game, lineFor(S, 211), `land:${a}`).state;
    const roped = lineFor(endTurn(game, lineFor(one, 50), `land:${b}`).state, 300);
    expect(viewOf(roped).lands).toEqual([]);
    expect(endTurn(game, roped, "ride").state.screen.screen).toBe("encounter");
  });
});

describe("The Forewarned", () => {
  const keys = ["ollie_180", "ollie_180", "ollie_180", "ollie_180"] as const;
  const four = plantHand(game, edit(game, unhurt(fightOf(game, fight("a3-masks"), [...STARTER, ...keys], { difficulty: "hard", act: 3, hp: 60 })), (es) => void (es.enc.player.energy = 9)), keys);
  const next = (s: GameState): GameState => play(game, s, inHand(game, s, "ollie_180")[0]!).state;
  it("counts the third trick of a turn for nothing, and twice once a fourth has followed it", () => {
    const two = next(next(four));
    const each = viewOf(two).points.tricks / 2;
    expect(each).toBeGreaterThan(0);
    const three = next(two);
    expect(viewOf(three).points.tricks).toBe(each * 2);
    expect(viewOf(three).cards.map((c) => c.points)).toEqual([each, each, 0]);
    expect(viewOf(next(three)).points.tricks).toBe(each * 5);
  });
});

describe("The Ditch", () => {
  const S = unhurt(spotFight("a3-ditch"));
  const [a, b] = uids(S) as [number, number];
  it("washes away everyone she has landed on as she rides on, before they act, and hits her for 20, which Block stops", () => {
    expect(viewOf(lineFor(S, 40)).ride.trick, "nobody is wet yet").toBeUndefined();
    const wet = endTurn(game, lineFor(S, 40), `land:${b}`).state;
    const s = lineFor(wet, 5);
    expect(viewOf(s).ride.trick?.n).toBe(1);
    const after = endTurn(game, s, "ride").state;
    expect(uids(after)).toEqual([a]);
    expect(lineIn(game, after).cards).toHaveLength(1);
    const guarded = endTurn(game, withBlock(s, 500), "ride").state;
    expect(guarded.run.hp).toBe(s.run.hp);
    // The Attendant hits as he would have; the rest of it is the water's.
    const last = (from: GameState): GameState => edit(game, from, (es) => void (es.enc.enemies = es.enc.enemies.filter((e) => (e.uid as number) === a)));
    const plain = s.run.hp - endTurn(game, last(s), "ride").state.run.hp;
    expect(s.run.hp - after.run.hp - plain).toBe(20);
    expect(viewOf(s).ride.takes).toBe(s.run.hp - after.run.hp);
  });
});

describe("First Night", () => {
  const S = unhurt(spotFight("a3-review"));
  const foe = uids(S)[0]!;
  it("pays 20 coin a star for the first landing, a star at 250 and one more each doubling, with no last one", () => {
    for (const [n, coin] of [[249, 0], [250, 20], [499, 20], [500, 40], [8000, 120], [256_000, 220]] as const) {
      const { state, events } = endTurn(game, lineFor(S, n), `land:${foe}`);
      expect(paid(events), `${n}`).toBe(coin);
      if (!over(state)) expect(trickNow(state)!.state, `${n}`).toBe(coin === 0 ? "gone" : "done");
    }
  });
});

describe("One for the Wall", () => {
  const S = unhurt(spotFight("a3-hook"));
  const [other, him] = uids(S) as [number, number];
  const hung = edit(game, tricksFor(S, [[30, "spin"], [10, "grind"]]), (es) => void (lineIn(game, es.state).cards[0]!.framed = him));
  it("counts the trick in his frame twice in a landing on him, and the card keeps as much for good", () => {
    expect(landing(hung, him).landing.trickPoints).toBe(70);
    expect(landing(hung, other).landing.trickPoints).toBe(10);
    const card = lineIn(game, hung).cards[0]!.uid;
    const after = endTurn(game, hung, `land:${him}`);
    expect(lineIn(game, after.state).notches[card]).toBe(30);
    expect(trickNow(after.state)!.state).toBe("done");
    expect(JSON.stringify(after.events), "and it is seen to go to the deck").toContain(`"pays":[{"pays":"better","n":30,"of":${card},"kind":"spin"}]`);
  });
  it("is his own doing: he frames the best trick of a line she rides", () => {
    const rode = endTurn(game, tricksFor(S, [[90, "spin"], [10, "grind"], [9, "grind"], [8, "grind"]]), "ride").state;
    expect(lineIn(game, rode).cards.find((c) => c.framed === him)?.points).toBe(90);
    expect(viewOf(tricksFor(S, [[90, "spin"], [10, "grind"], [9, "grind"], [8, "grind"]])).ride.trick?.name, "and Ride on says so").toBe("Into the frame");
  });
});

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
    expect([uids(alone), hpOf(alone, mask), 999 - alone.run.hp], "his own hit, and 6 health for landing while he stands").toEqual([[mask], 236, hits(7) + 6]);
    expect(viewOf(lineFor(alone, 900)).lands.map((l) => l.foe)).toEqual([mask]);
  });
  it("says on Ride on that he goes, where nothing of theirs gets through", () => {
    expect([viewOf(withBlock(S, 500)).ride.trick?.says, viewOf(withBlock(S, 5)).ride.trick]).toEqual(["Not a scratch on her: he takes off his mask and goes.", undefined]);
  });
  it("wins the fight as her turn starts where he is the last of them", () => {
    const alone = edit(game, withBlock(S, 500), (es) => void (es.enc.enemies = es.enc.enemies.filter((e) => (e.uid as number) === mask)));
    expect(endTurn(game, alone, "ride").state.screen.screen).toBe("reward");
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
  it("has him hit once for each of them, the one still to come too", () => {
    const alone = edit(game, S, (es) => void (es.enc.enemies = es.enc.enemies.filter((e) => (e.uid as number) === clown)));
    const took = (s: GameState): number => 999 - endTurn(game, s, "ride").state.run.hp;
    expect([took(alone), took(S)], "beside the 2 they close in for").toEqual([2 * hits(7) + 2, 3 * hits(7) + 2]);
    expect(viewOf(S).ride.takes).toBe(3 * hits(7) + 2);
  });
  it("has the next one act the turn the first falls", () => {
    const two = endTurn(game, lineFor(S, 0), "ride").state;
    const after = endTurn(game, lineFor(two, 211), `land:${clown}`).state;
    expect(two.run.hp - after.run.hp, "his own 10, and one for the one still to come").toBe(20);
  });
});

describe("Two Bidders", () => {
  const S = unhurt(spotFight("a3-bids"));
  const [a, b] = uids(S) as [number, number];
  it("has the one she didn't land on pay what he bids and go, by her first landing alone", () => {
    const card = endTurn(game, lineFor(S, 50), `land:${a}`);
    expect([uids(card.state), paid(card.events), grants(card.state)]).toEqual([[a], 0, [{ grant: "upgraded", n: 1 }]]);
    const coin = endTurn(game, lineFor(S, 50), `land:${b}`);
    expect([uids(coin.state), paid(coin.events), grants(coin.state)]).toEqual([[b], 35, []]);
    const both = lineFor(S, 546);
    expect(landing(both, a).landing.trick).toBeUndefined();
    expect(trickNow(endTurn(game, both, `land:${a}`).state)!.state).toBe("gone");
  });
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
  it("costs her 4 health for the first trick in a turn of a kind one of them stands there for, as it is played", () => {
    const hand = plantHand(game, unhurt(fightOf(game, fight("a3-early"), [...STARTER, ...keys], { difficulty: "hard", act: 3, hp: 60 })), keys);
    const spun = play(game, hand, inHand(game, hand, "ollie_180")[0]!).state;
    const ground = play(game, spun, inHand(game, spun, "five_o")[0]!).state;
    expect([999 - spun.run.hp, 999 - ground.run.hp]).toEqual([lineIn(game, spun).printed.flip > 0 ? 4 : 0, (lineIn(game, spun).printed.flip > 0 ? 4 : 0) + 4]);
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
  it("is shut once the next two have come", () => {
    const s = endTurn(game, lineFor(S, 900), `land:${uids(S)[0]!}`).state;
    expect([toCome(s), trickNow(s)!.state]).toEqual([0, "gone"]);
  });
});

describe("The Stairs of Old", () => {
  const S = unhurt(spotFight("a3-famous"));
  it("asks for more than her biggest landing at an ordinary fight, and keeps the number for the next", () => {
    const first = endTurn(game, lineFor(unhurt(spotFight("a3-hook")), 484), `land:${uids(spotFight("a3-hook"))[0]!}`).state;
    const second = endTurn(game, lineFor(first, 700), `land:${uids(first)[0]!}`).state;
    const done = endTurn(game, lineFor(second, 600), `land:${uids(second)[0]!}`).state;
    const s = nextFight(game, done, fight("a3-famous"));
    expect(viewOf(s).spot.trick!.note).toBe("700 to beat");
    const foe = uids(s)[0]!;
    expect(landing(lineFor(s, 700), foe).landing.trick).toBeUndefined();
    expect(landing(lineFor(s, 701), foe).landing.trick?.pays?.[0]?.pays).toBe("fix");
    expect(uids(S)).toHaveLength(2);
    const lost = (n: number): number => s.run.hp - endTurn(game, withBlock(lineFor(s, n), 50), `land:${foe}`).state.run.hp;
    expect([lost(700), lost(701)], "8 health for a landing short of it, whatever Block she has").toEqual([8, 0]);
  });
});
