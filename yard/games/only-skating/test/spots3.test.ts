// Act 3's spots (mechanics/line/spots3.ts), fight by fight: the button says it before she does it, the ending does it, and
// the next thing either side of it does not.

import { describe, expect, it } from "vitest";
import type { EventBlock, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { STARTER, part } from "../content/keys.ts";
import { LEVEL } from "../content/level.ts";
import { bailiffsStanding, debtsOwed } from "../mechanics/state.ts";
import type { Kind, SpotDone } from "../mechanics/types.ts";
import { LINE_EV } from "../mechanics/types.ts";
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
  const all = ["kickflip", "three_sixty", "five_o", "heelflip", "kickflip", "three_sixty", "five_o", "heelflip"] as const, plain = Array.from({ length: 6 }, () => "ollie" as const);
  const dealt = (difficulty: "hard" | "regular" = "hard"): GameState => unhurt(spotFight("a3-first-brooms", { difficulty }, [...all, ...plain, ...plain]));
  /** So many tricks in her hand, and Ollies, on this turn, with nobody of theirs up to anything. */
  const holds = (tricks: number, ollies = 1, turn = 2, from: GameState = dealt()): GameState =>
    edit(game, plantHand(game, from, [...all.slice(0, tricks), ...plain.slice(0, ollies)]), (es) => {
      es.enc.turn = turn;
      es.enc.enemies.forEach((e) => { if (e.intent !== null) e.intent.hesitate = true; });
    });
  const hand = (s: GameState): number[] => read(game, s).enc.piles.hand.map((h) => h.uid as number);
  const sign = (s: GameState) => viewOf(s).spot.trick!.sign;
  /** What the end of the turn took, with 80 Block, which none of it touches. */
  const ends = (s: GameState, end: string): { readonly lost: number; readonly after: GameState } => {
    const block = withBlock(s, 80), after = endTurn(game, block, end).state;
    return { lost: block.run.hp - after.run.hp, after };
  };
  it("keeps every trick left in her hand for her next turn, on top of which she draws, and no plain card", () => {
    const s = holds(3, 1, 1), { lost, after } = ends(s, "ride");
    expect(lost, "turn 1 is free").toBe(0);
    expect([hand(after).slice(0, 3), hand(after).length]).toEqual([hand(s).slice(0, 3), 8]);
    expect(viewOf(s).ride.words).toContain("Three tricks stay in your hand.");
    expect(sign(s)).toEqual({ n: "3", marks: [], bad: false });
  });
  it("takes 5 health for each of them from turn 2 on, past her Block, for a ride and for a landing, and all of it says so before", () => {
    const s = lineFor(holds(2), 50), foe = uids(s)[0]!, says = "Two tricks stay in your hand: you lose 10 health.";
    expect(sign(s)).toEqual({ n: "2", marks: [{ does: "costs", n: "\u221210" }], bad: true });
    for (const [end, words] of [["ride", viewOf(s).ride.words], [`land:${foe}`, landing(s, foe).words]] as const) {
      expect(words).toContain(says);
      expect(ends(s, end).lost).toBe(10);
    }
    expect([viewOf(withBlock(s, 80)).ride.takes, viewOf(s).ride.trick!.mark]).toEqual([10, { does: "stays", n: "2", most: true }]);
    expect(ends(lineFor(holds(2, 1, 2, dealt("regular")), 50), "ride").lost).toBe(6);
    expect(ends(lineFor(holds(0, 2), 50), "ride").lost, "plain cards").toBe(0);
    expect(viewOf(lineFor(holds(0, 2), 50)).ride.trick).toBeUndefined();
  });
  it("fills her hand to ten and no further", () => {
    const { after } = ends(holds(8), "ride");
    expect([hand(after).length, hand(after).slice(0, 8)]).toEqual([game.content.economy.handCap, hand(holds(8)).slice(0, 8)]);
  });
  it("costs nothing with the landing that wins, whatever she holds", () => {
    const last = edit(game, lineFor(holds(4), 900), (es) => { es.enc.waves.forEach((w) => (w.came = 1)); es.enc.enemies.splice(1); }), foe = uids(last)[0]!;
    expect([landing(last, foe).landing.trick, landing(last, foe).landing.endsFight]).toEqual([undefined, true]);
    const { lost, after } = ends(last, `land:${foe}`);
    expect([lost, over(after)]).toEqual([0, true]);
  });
  it("has nobody take a trick in place of his hit, and nobody sweep up: with no trick in her hand it is a fight like any other", () => {
    const s = tricksFor(edit(game, holds(0, 3), (es) => es.enc.enemies.forEach((e) => { if (e.intent !== null) e.intent.hesitate = false; })), [[50, "spin"], [40, "grind"], [3, "flip"]]);
    expect([viewOf(s).ride.trick, viewOf(s).nextSwing, viewOf(s).closing.next > 0]).toEqual([undefined, 0, true]);
    const hits = flat(endTurn(game, s, "ride").events as unknown as LogEntry[]).filter((e) => e.e === "hit" && e.attack);
    expect(hits).toHaveLength(2);
  });
  it("counts what a part of hers keeps in her hand as any other", () => {
    const s = edit(game, holds(2, 2), (es) => void (es.run.relics = [part("cargo_shorts")])), { lost, after } = ends(s, "ride");
    expect([lost, hand(after).slice(0, 4)]).toEqual([10, hand(s)]);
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
    expect([uids(alone), hpOf(alone, mask), 999 - alone.run.hp], "his own hit, and 3 health for landing while he stands").toEqual([[mask], 236, hits(9) + 3]);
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
  it("floods at 500 as that landing ends: whoever stood there is out, it hits her for 20, and whoever steps in is dry", () => {
    const s = lineFor(withBlock(quiet(holding(499)), 0), 1);
    expect([sign(s).n, sign(s).awake]).toEqual(["500/500", true]);
    expect(landing(s, att).words).toContain("The ditch floods and takes Gallery Attendant. The flood hits you for 20.");
    const after = lands(s, att);
    expect([standing(after).map((e) => [e.enemy, e.hp]), sign(after).n, lost(s, after)]).toEqual([[["deep_trooper", 161], ["deep_trooper", 161]], "0/500", 20]);
    expect(lost(s, lands(withBlock(s, 20), att))).toBe(0);
  });
  it("hits her for nobody where the landing that floods it felled the last of the room, and not at all where it wins", () => {
    const s = lineFor(withBlock(quiet(holding(161)), 0), 339);
    expect(landing(s, att).words).toContain("The ditch floods with nobody left to take. The flood hits you for 20.");
    expect(landing(s, att).landing.trick!.mark).toEqual({ does: "out", n: "0" });
    const after = lands(s, att);
    expect([uids(after).length, sign(after).n, lost(s, after)]).toEqual([2, "0/500", 20]);
    const last = lineFor(withBlock(quiet(after), 0), 500), [x] = uids(last) as [number];
    expect(landing(last, x).landing.endsFight).toBe(true);
    const won = lands(last, x);
    expect([over(won), lost(last, won)]).toEqual([true, 0]);
  });
  it("takes nobody and holds no more for a ride", () => {
    const s = holding(400), after = endTurn(game, quiet(lineFor(s, 50)), "ride").state;
    expect([uids(after), sign(after).n, sign(lineFor(after, 0)).n]).toEqual([[att], "450/500", "400/500"]);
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
    expect([lost(700), lost(701)], "6 health for a landing short of it, whatever Block she has").toEqual([6, 0]);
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
