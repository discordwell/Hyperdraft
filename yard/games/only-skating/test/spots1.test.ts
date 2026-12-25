// Act 1's tricks (mechanics/line/spots1.ts), fight by fight: the button says it before she does it, the ending does it, it
// does and pays what the board says, and the next thing to it doesn't.

import { describe, expect, it } from "vitest";
import type { EventBlock, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { bossesOf, casesOfBoss, gameForRun, newRun, openStops, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { STARTER, fight } from "../content/keys.ts";
import { caseLineOf } from "../mechanics/line/data.ts";
import { holdsMark } from "../mechanics/line/spot-verbs.ts";
import { spotTraits } from "../mechanics/line/spots.ts";
import type { Kind } from "../mechanics/types.ts";
import { act, edit, endTurn, flat, inHand, lineIn, mechEvents, nextFight, play, read } from "./helpers/fight.ts";
import { plantHand } from "./helpers/fixture.ts";
import { lineFor, spotFight, standing, trickNow, tricksFor, unhurt, viewOf } from "./helpers/spots.ts";

const grants = (s: GameState) => read(game, s).enc.bonusRewards;
const hpOf = (s: GameState, uid: number): number => standing(s).find((e) => e.uid === uid)!.hp;
/** The fight with nobody holding a Block. */
const bare = (s: GameState): GameState => edit(game, s, (es) => es.enc.enemies.forEach((e) => void (e.block = 0)));
const uids = (s: GameState): readonly number[] => standing(s).map((e) => e.uid);
const over = (s: GameState): boolean => s.screen.screen !== "encounter";
const waitsNow = (s: GameState, uid: number): boolean => read(game, s).enc.enemies.find((e) => (e.uid as number) === uid)?.intent?.hesitate === true;
const landing = (s: GameState, foe: number) => viewOf(s).lands.find((l) => l.foe === foe)!;
const energy = (s: GameState, n: number): GameState => edit(game, s, (es) => void (es.enc.player.energy = n));
const blocks = (entries: readonly LogEntry[]): EventBlock[] => entries.flatMap((x) => ("block" in x ? [x, ...blocks(x.children)] : []));
/** Who made a move in a step, by name, in order; and what hit her in it outside of anybody's move. */
const acted = (events: readonly EventBlock[]): string[] => blocks(events).flatMap((b) => (b.block === "enemyAct" && b.children.some((c) => !("e" in c && c.e === "block" && c.after === 0)) ? [b.label] : []));
const placeHit = (events: readonly EventBlock[]): number[] => {
  const hers = (entries: readonly LogEntry[]): number[] => entries.flatMap((x) => ("block" in x ? (x.block === "enemyAct" ? [] : hers(x.children)) : x.e === "hit" && x.target.unit === "player" ? [x.amount] : []));
  return hers(events);
};
const hitFor = (events: readonly EventBlock[], uid: number): number[] => flat(events as unknown as LogEntry[]).flatMap((e) => (e.e === "hit" && e.target.unit === "enemy" && (e.target.uid as number) === uid ? [e.amount] : []));
const many = (n: number, k: Kind = "spin"): readonly (readonly [number, Kind])[] => Array.from({ length: n }, () => [4, k] as const);

describe("New Boots", () => {
  it("is bare floor: a first fight has no kind that pays double and no trick to read", () => {
    const line = lineIn(game, spotFight("a1-new-boots"));
    expect(caseLineOf(game, fight("a1-new-boots"))).toMatchObject({ bare: true });
    expect([line.spot.bonus, line.spot.trick]).toEqual([false, null]);
  });
});

describe("Boots on the Stair", () => {
  const S = unhurt(spotFight("a1-first-boots"));
  it("a ride throws the back two down the stairs, and only the front one hits her", () => {
    expect(viewOf(S).ride.trick?.n).toBe(2);
    const { state: after, events } = endTurn(game, S, "ride");
    expect(acted(events)).toHaveLength(1);
    expect(acted(endTurn(game, after, "ride").events), "they're back up the next turn").toHaveLength(3);
    expect(trickNow(after)!.state).toBe("done");
    expect(viewOf(after).ride.trick, "once").toBeUndefined();
  });
  it("still does with two of them up, and has nobody to throw with one", () => {
    const [a, b] = uids(S);
    const two = unhurt(endTurn(game, lineFor(S, hpOf(S, a!)), `land:${a}`).state);
    expect(viewOf(two).ride.trick?.n).toBe(1);
    const one = endTurn(game, lineFor(two, hpOf(two, b!)), `land:${b}`).state;
    expect(trickNow(one)!.state).toBe("gone");
  });
});

describe("The Pram", () => {
  const S = lineFor(unhurt(spotFight("a1-first-shrine")), 5);
  it("goes down the stairs at the end of any turn with an energy left, and the front Wright after it", () => {
    const [front, back] = uids(S);
    for (const payload of ["ride", `land:${back}`]) {
      const { state: after, events } = endTurn(game, S, payload);
      expect(acted(events), payload).toHaveLength(1);
      expect(lineIn(game, after).seized.some((x) => x.by === front), payload).toBe(false);
      expect(viewOf(after).ride.trick, "he brings it back up").toBeDefined();
    }
    expect(viewOf(S).ride.trick).toMatchObject({ later: true });
  });
  it("wants the energy at the turn's end: none left, nobody runs", () => {
    const spent = energy(S, 0);
    expect(viewOf(spent).ride.trick).toBeUndefined();
    expect(acted(endTurn(game, spent, "ride").events)).toHaveLength(2);
  });
  it("is not set off by a landing in the middle of the turn", () => {
    const twice = lineFor(unhurt(spotFight("a1-first-shrine", { parts: ["double_set"] })), 5);
    const landed = endTurn(game, twice, `land:${uids(S)[1]!}`);
    expect(acted(landed.events), "her turn goes on").toEqual([]);
    expect(uids(landed.state).some((uid) => waitsNow(landed.state, uid))).toBe(false);
    expect(acted(endTurn(game, landed.state, "ride").events)).toHaveLength(1);
  });
});

describe("Morning Bell", () => {
  it("rings on every second turn, and no Sister does a thing on it", () => {
    let s = lineFor(unhurt(spotFight("a1-first-bell")), 0);
    const hit: number[] = [];
    for (let turn = 1; turn <= 4; turn++) {
      const e = endTurn(game, s, "ride");
      hit.push(acted(e.events).length);
      s = unhurt(e.state);
    }
    expect(hit).toEqual([2, 0, 2, 0]);
  });
});

describe("Pressed Men", () => {
  const S = unhurt(spotFight("a1-sacks"));
  const him = standing(S).find((e) => e.enemy === "sergeant")!.uid;
  const men = uids(S).filter((uid) => uid !== him);
  it("is over too where a card of the landing fells the Sergeant after it, and LAND says so", () => {
    const dealt = plantHand(game, unhurt(spotFight("a1-sacks", {}, [...STARTER, "dominoes"])), ["dominoes"]), chief = standing(dealt).find((e) => e.enemy === "sergeant")!.uid;
    const s = play(game, dealt, inHand(game, dealt, "dominoes")[0]!).state, first = uids(s).find((uid) => uid !== chief)!, { deals } = landing(s, first).landing;
    // Nothing of it carries on to the Sergeant, and he has less than Dominoes takes off him.
    const at = edit(game, s, (es) => es.enc.enemies.forEach((e) => void Object.assign(e, { block: 0, hp: (e.uid as number) === first ? deals : (e.uid as number) === chief ? deals - 1 : e.maxHp })));
    const l = landing(at, first);
    expect(l.landing.fells).toEqual([first]);
    expect(l.words).toContain("His last man goes home, and it's over.");
    expect(over(endTurn(game, at, `land:${first}`).state)).toBe(true);
  });
  it("is over when the Sergeant falls with his men up, and each who goes home takes health off whoever waits at the gate", () => {
    const s = lineFor(S, hpOf(S, him));
    expect(landing(s, him).landing.trick?.says).toBe("His two men go home, and it's over.");
    // Regression (2026-12-23, a fresh player): its tag said "They go home" and not how many, and what it pays was never seen.
    expect(landing(s, him).landing.trick?.name).toBe("2 go home");
    expect(landing(s, him).landing.trick?.pays).toEqual([{ pays: "here", says: "100 health off whoever waits at the gate", later: true }]);
    expect(landing(s, him).landing.endsFight).toBe(true);
    const out = endTurn(game, s, `land:${him}`);
    expect(over(out.state)).toBe(true);
    expect(out.state.run.hp, "nobody hits her after it").toBe(S.run.hp);
    const boss = unhurt(nextFight(game, out.state, fight("a1-boss")));
    expect(holdsMark(lineIn(game, boss), "home")).toBe(2);
    const greatest = (at: GameState) => read(game, at).enc.enemies.reduce((most, e) => (e.maxHp > most.maxHp ? e : most));
    const told = (at: GameState) => spotTraits(read(game, at), lineIn(game, at), greatest(at).uid as never).find((t) => t.id === "sent_home")?.name;
    // Every boss of the act, whoever this run was dealt; and nobody after his first turn.
    for (const kase of bossesOf(game.content.acts[0]).flatMap(casesOfBoss)) {
      const met = unhurt(nextFight(game, out.state, kase));
      expect([greatest(met).maxHp - greatest(met).hp, told(met)], kase).toEqual([100, "\u2212100"]);
      const alone = unhurt(nextFight(game, S, kase));
      expect([greatest(alone).maxHp - greatest(alone).hp, told(alone)], kase).toEqual([0, undefined]);
      expect(told(endTurn(game, met, "ride").state), kase).toBeUndefined();
    }
  });
  // Regression (2026-12-23, a fresh player): the button said ALL DOWN and nothing of the trick, and the men went home anyway.
  it("sends home only the men a landing said it would: none by one that fells all three", () => {
    const s = lineFor(S, uids(S).reduce((n, uid) => n + hpOf(S, uid), 0));
    const price = landing(s, him).landing;
    expect([price.trick, price.endsFight, [...price.fells].sort()]).toEqual([undefined, true, [...uids(S)].sort()]);
    const out = endTurn(game, s, `land:${him}`);
    expect(over(out.state)).toBe(true);
    expect(mechEvents(out.events).map((e) => e.ev)).not.toContain("spotDone");
    expect(holdsMark(lineIn(game, nextFight(game, out.state, fight("a1-boss"))), "home")).toBe(0);
  });
  it("is worth one man with one of them down, and nothing with none left", () => {
    const one = unhurt(endTurn(game, lineFor(S, hpOf(S, men[0]!)), `land:${men[0]!}`).state);
    expect(landing(lineFor(bare(one), hpOf(one, him)), him).landing.trick?.n).toBe(1);
    expect(landing(lineFor(bare(one), 99), him).landing.trick, "a landing that fells them both").toBeUndefined();
    const none = unhurt(endTurn(game, lineFor(one, hpOf(one, men[1]!)), `land:${men[1]!}`).state);
    expect(trickNow(none)!.state).toBe("gone");
  });
});

describe("The Foot of the Stair", () => {
  const S = unhurt(spotFight("a1-pilgrims"));
  it("pays a second card for a landing with one trick in it, whatever plain cards are with it", () => {
    const [a] = uids(S);
    const one = tricksFor(S, many(1));
    const withPlain = edit(game, one, (es) => {
      const line = lineIn(game, es.state);
      line.cards.push({ uid: 99, key: "ollie", tier: 0, points: 6, plain: true, put: { spin: 0, grind: 0, hands: 0, flip: 0 } });
      line.plainPoints = 6;
    });
    for (const s of [one, withPlain]) {
      expect(landing(s, a!).landing.trick).toBeDefined();
      expect(grants(endTurn(game, s, `land:${a}`).state)).toEqual([{ grant: "card", tier: "normal" }]);
    }
    for (const s of [lineFor(S, 6), tricksFor(S, many(2))]) expect(landing(s, a!).landing.trick).toBeUndefined();
    expect(viewOf(one).ride.trick, "a ride is no landing").toBeUndefined();
  });
});

describe("On Their Knees", () => {
  const S = unhurt(spotFight("a1-knees"));
  const [a] = uids(S);
  const land = (s: GameState, n: number): GameState => unhurt(edit(game, endTurn(game, lineFor(s, n), `land:${a}`).state, (es) => es.enc.enemies.forEach((e) => void ((e.hp = 34), (e.block = 0)))));
  it("pays a Throw for three landings, each for more than the one before, with a ride between if she likes", () => {
    const one = land(S, 5);
    expect(viewOf(one).spot.trick?.note).toBe("one up: beat 5");
    const two = land(one, 7);
    expect(viewOf(two).spot.trick?.note).toBe("two up: beat 7");
    const rode = unhurt(endTurn(game, lineFor(two, 0), "ride").state);
    const last = lineFor(rode, 8);
    expect(landing(last, a!).landing.trick?.step).toBeUndefined();
    expect(grants(endTurn(game, last, `land:${a}`).state)).toEqual([{ grant: "deck", does: "remove", n: 1 }]);
  });
  it("begins again at a landing that isn't more", () => {
    const again = land(land(S, 9), 9);
    expect(viewOf(again).spot.trick?.note).toBe("one up: beat 9");
  });
});

describe("Hung from a Wheel", () => {
  const S = unhurt(spotFight("a1-hung"));
  const [a] = uids(S);
  it("pays 25 coin for three tricks or more that start and end with one kind", () => {
    const paid = (tricks: readonly Kind[]): boolean => landing(tricksFor(S, tricks.map((k) => [3, k] as const)), a!).landing.trick !== undefined;
    expect([paid(["spin", "flip", "spin"]), paid(["grind", "grind", "flip", "grind"])]).toEqual([true, true]);
    expect([paid(["spin", "spin"]), paid(["spin", "flip", "grind"])]).toEqual([false, false]);
    const s = tricksFor(S, [[3, "spin"], [3, "flip"], [3, "spin"]]);
    expect(endTurn(game, s, `land:${a}`).state.run.gold - s.run.gold).toBe(25);
  });
});

describe("The Rite", () => {
  const keys = ["kickflip"] as const;
  const S = plantHand(game, unhurt(spotFight("a1-rite", {}, [...STARTER, ...keys])), keys);
  const card = inHand(game, S, "kickflip")[0]!;
  const front = uids(S)[0]!;
  const taken = endTurn(game, play(game, S, card).state, "ride");
  it("the front Wright takes the last trick she played, and nobody else takes one", () => {
    expect(viewOf(play(game, S, card).state).ride.trick).toMatchObject({ step: true, name: "He takes it" });
    expect(lineIn(game, taken.state).seized).toEqual([{ by: front, uid: card }]);
  });
  it("left up through the next turn he does nothing on it, and the card is Fixed for good and hers when he falls", () => {
    // Both a little hurt, so that the other one's mending is seen.
    const s = edit(game, unhurt(lineFor(taken.state, 0)), (es) => es.enc.enemies.forEach((e) => void (e.hp -= 9)));
    expect(viewOf(s).ride.trick?.says).toMatch(/it's Fixed/);
    const done = endTurn(game, s, "ride");
    expect(acted(done.events), "the other one only").toHaveLength(1);
    expect(grants(done.state)).toEqual([{ grant: "deck", does: "upgrade", n: 1, of: [card] }]);
    expect(trickNow(done.state)!.state).toBe("done");
  });
  it("felled before that he has blessed nothing, and she has it back", () => {
    const s = lineFor(unhurt(taken.state), hpOf(taken.state, front));
    const after = endTurn(game, s, `land:${front}`).state;
    expect(lineIn(game, after).seized).toEqual([]);
    expect(trickNow(after)!.state).toBe("gone");
    expect(grants(after)).toEqual([]);
    // Up again under Encore he has none of it either, and the landing says nothing of a blessing.
    const encore = gameForRun(game, { tuning: "deal-encore" }), land = viewOf(s, encore).lands.find((l) => l.foe === front)!;
    expect([land.landing.up.includes(front), land.landing.trick]).toEqual([true, undefined]);
    expect(grants(endTurn(encore, s, `land:${front}`).state)).toEqual([]);
  });
  it("is not said to bless it where a card of the landing fells him before he can", () => {
    const deck = plantHand(game, unhurt(spotFight("a1-rite", {}, [...STARTER, ...keys, "dominoes"])), [...keys, "dominoes"]), last = inHand(game, deck, "kickflip")[0]!;
    const next = plantHand(game, unhurt(endTurn(game, play(game, deck, last).state, "ride").state), ["dominoes"]), s = play(game, next, inHand(game, next, "dominoes")[0]!).state;
    const [him, other] = uids(s) as [number, number], { deals } = landing(s, other).landing;
    const at = edit(game, s, (es) => es.enc.enemies.forEach((e) => void Object.assign(e, { block: 0, hp: (e.uid as number) === other ? deals : deals - 1 })));
    expect(landing(s, other).words).toContain("it's Fixed");
    expect(landing(at, other).landing.fells).not.toContain(him);
    expect(landing(at, other).words).not.toContain("it's Fixed");
    const after = endTurn(gameForRun(game, { tuning: "deal-encore" }), at, `land:${other}`);
    expect(grants(after.state)).toEqual([]);
  });
  it("makes one that is Fixed already 4 points better for good", () => {
    const fixed = edit(game, unhurt(lineFor(taken.state, 0)), (es) => void ((es.run.deck[card as never] as { tier: number }).tier = 1));
    const done = endTurn(game, fixed, "ride").state;
    expect(lineIn(game, done).notches[card]).toBe(4);
    expect(grants(done)).toEqual([]);
  });
});

describe("Wanted", () => {
  const S = unhurt(spotFight("a1-poster", {}, [...STARTER, "kickflip", "manual"]));
  const him = standing(S).find((e) => e.enemy === "provost")!.uid;
  // Her run's most done is spins where she has done nothing yet.
  it("the Provost's Man does nothing till he has seen the kind she does most, and does what he shows from then on", () => {
    expect(waitsNow(S, him)).toBe(true);
    expect(viewOf(S).spot.trick?.says).toBe("The Provost's Man does nothing until he sees you do a spin.");
    const flip = plantHand(game, S, ["kickflip"]);
    const quiet = play(game, flip, inHand(game, flip, "kickflip")[0]!).state;
    expect(waitsNow(quiet, him)).toBe(true);
    const seen = endTurn(game, S, "ride");
    expect(acted(seen.events)).toEqual(["Trooper"]);
    expect(waitsNow(seen.state, him), "and the next turn").toBe(true);
  });
  it("won unseen, every Provost of the act loses his first move", () => {
    const s = lineFor(edit(game, S, (es) => es.enc.enemies.forEach((e) => void (e.hp = 5))), 60);
    expect(landing(s, him).landing.trick?.says).toBe("Nobody can say it was you.");
    const out = endTurn(game, s, `land:${him}`).state;
    expect(over(out)).toBe(true);
    for (const key of ["a1-curfew", "a1-example"]) {
      const next = nextFight(game, out, fight(key));
      const provost = standing(next).find((e) => e.enemy === "provost" || e.enemy === "marshal")!.uid;
      expect(waitsNow(next, provost), key).toBe(true);
    }
  });
  // Regression (2026-12-25, somebody new to it): the landing let her debt go, so its Bailiff left with health to spare and
  // the fight was won unseen, and the next Provost made his first move all the same.
  it("is won unseen too where the last one leaves with his paid debt", () => {
    const owed = unhurt(spotFight("a1-poster", { debt: (r) => ({ ...r, blessings: [{ id: "afterglow", god: "flip", act: 1, debt: 1 }], owed: [{ id: 1, god: "flip", blessing: "afterglow", act: 1, from: "stash" }], nextId: 2 }) }));
    const s = edit(game, tricksFor(owed, many(4, "flip")), (es) => es.enc.enemies.forEach((e) => void Object.assign(e, { block: 0, hp: e.enemy.startsWith("bailiff") ? 9000 : 1 })));
    const out = endTurn(game, s, `land:${him}`).state;
    expect(over(out), "the Bailiff left").toBe(true);
    const next = nextFight(game, out, fight("a1-curfew"));
    expect(waitsNow(next, standing(next).find((e) => e.enemy === "provost")!.uid)).toBe(true);
  });
});

describe("The Bells", () => {
  const S = unhurt(spotFight("a1-bells"));
  // Regression (2026-12-23, a fresh player): "Trooper 1 stands at 6. Trooper takes 18 and falls."
  it("doesn't say where the man under it stands where the bell fells him", () => {
    const [trooper, sergeant] = uids(S);
    const words = (foe: number): string => viewOf(tricksFor(S, [[12, "flip"]])).lands.find((l) => l.foe === foe)!.words;
    expect(words(trooper!)).toContain("The first bell comes down on Trooper 1 for 18.");
    expect(words(trooper!)).not.toContain("stands at");
    expect(words(sergeant!)).toContain("Sergeant stands at 24.");
  });
  const [a, b, c] = uids(S);
  it("one trick, two or three brings down that bell on whoever is under it, each once, and the tip is for all three", () => {
    const first = tricksFor(S, many(1));
    expect(landing(first, b!).landing.trick).toMatchObject({ n: 1, foe: a, step: true, thing: "fall-1" });
    const one = endTurn(game, first, `land:${b}`);
    expect(standing(one.state).some((e) => e.uid === a), "18 fells a Trooper").toBe(false);
    expect(viewOf(one.state).spot.trick?.things).toMatchObject({ "fall-1": 1, "fall-2": 0, "fall-3": 0 });
    const s1 = unhurt(one.state);
    expect(landing(tricksFor(s1, many(1)), b!).landing.trick, "it's down").toBeUndefined();
    expect(landing(tricksFor(s1, many(4)), b!).landing.trick, "there is no fourth").toBeUndefined();
    const three = endTurn(game, tricksFor(s1, many(3)), `land:${b}`);
    const s2 = edit(game, unhurt(three.state), (es) => es.enc.enemies.forEach((e) => void (e.hp = 60)));
    expect(standing(s2).some((e) => e.uid === c)).toBe(false);
    const last = tricksFor(s2, many(2));
    expect(landing(last, b!).landing.trick?.step).toBeUndefined();
    const done = endTurn(game, last, `land:${b}`);
    expect(trickNow(done.state)!.state).toBe("done");
    expect(holdsMark(lineIn(game, done.state), "tip")).toBe(1);
    expect(hitFor(done.events, b!)).toContain(18);
  });
  it("falls on the floor where nobody is under it", () => {
    const alone = edit(game, S, (es) => void (es.enc.enemies = es.enc.enemies.filter((e) => (e.uid as number) !== a)));
    const done = endTurn(game, tricksFor(alone, many(1)), `land:${b}`);
    expect(landing(tricksFor(alone, many(1)), b!).landing.trick?.says).toBe("The first bell comes down on the floor.");
    expect(viewOf(done.state).spot.trick?.on).toEqual([1]);
  });
});

describe("After the Bell", () => {
  const S = unhurt(spotFight("a1-curfew"));
  it("nobody finds her in the dark: a ride costs only their closing in, and the first landing lights it up", () => {
    const [a] = uids(S);
    expect(uids(S).some((uid) => waitsNow(S, uid)), "they show what a landing would bring").toBe(false);
    const rode = endTurn(game, S, "ride");
    expect(uids(rode.state).some((uid) => waitsNow(rode.state, uid))).toBe(false);
    const lit = endTurn(game, lineFor(S, 3), `land:${a}`);
    expect(acted(lit.events), "they do what they show at once").toHaveLength(2);
    expect(acted(rode.events)).toEqual([]);
    expect(trickNow(lit.state)!.state).toBe("gone");
    expect(uids(lit.state).some((uid) => waitsNow(lit.state, uid))).toBe(false);
  });
});

describe("Fair Shares", () => {
  const S = unhurt(spotFight("a1-shares"));
  it("a landing that fells exactly one of them costs the rest their move, every time", () => {
    const [w, t1, t2] = uids(S);
    const his = hpOf(S, t1!);
    const one = endTurn(game, lineFor(S, his), `land:${t1}`);
    expect(landing(lineFor(S, his), t1!).landing.trick?.n).toBe(3);
    expect(acted(one.events)).toEqual([]);
    const again = endTurn(game, lineFor(unhurt(one.state), his), `land:${t2}`);
    expect(acted(again.events)).toEqual([]);
    for (const s of [lineFor(S, his - 1), lineFor(S, 2 * his)]) expect(landing(s, t1!).landing.trick, "none, or two at once").toBeUndefined();
    expect(landing(lineFor(S, 400), w!).landing.trick).toBeUndefined();
  });
});

describe("The Night Tram", () => {
  const S = edit(game, unhurt(spotFight("a1-again")), (es) => es.enc.enemies.forEach((e) => void (e.hp = 60)));
  const two = unhurt(endTurn(game, lineFor(S, 0), "ride").state);
  it("goes through at the end of every second turn: 25 to each of them, and to her only if she landed", () => {
    expect(mechEvents(endTurn(game, S, "ride").events).some((e) => e.ev === "spotMoved")).toBe(false);
    const clear = edit(game, two, (es) => es.enc.enemies.forEach((e) => void (e.block = 0)));
    const rode = endTurn(game, clear, "ride");
    for (const uid of uids(clear)) expect(hitFor(rode.events, uid)).toEqual([25]);
    expect(placeHit(rode.events)).not.toContain(25);
    const landed = endTurn(game, lineFor(clear, 5), `land:${uids(clear)[0]!}`);
    expect(placeHit(landed.events)).toEqual([25]);
    expect(viewOf(lineFor(clear, 5)).lands[0]!.landing.trick?.says).toBe("The tram hits each of them for 25, and you.");
  });
});

describe("The Polished Floor", () => {
  const S = edit(game, unhurt(spotFight("a1-marble", {}, [...STARTER, "kickflip", "manual", "manual"])), (es) => es.enc.enemies.forEach((e) => void (e.block = 0)));
  it("gives a Double of the first trick, where more are up than they polish away", () => {
    const polishing = uids(S).length;
    const short = tricksFor(S, many(polishing));
    const long = tricksFor(S, many(polishing + 1));
    expect(viewOf(short).ride.trick).toBeUndefined();
    const first = lineIn(game, long).cards[0]!.uid;
    const after = endTurn(game, long, "ride").state;
    expect(grants(after)).toEqual([{ grant: "deck", does: "copy", n: 1, of: [first] }]);
    expect(lineIn(game, after).cards.map((x) => x.uid), "it is still up").toContain(first);
  });
});

describe("The Stoppered Floor", () => {
  const keys = ["fifty_fifty", "fifty_fifty", "kickflip"] as const;
  const S = plantHand(game, unhurt(spotFight("a1-label", {}, [...STARTER, ...keys])), keys);
  it("the first grind scores nothing and hits the front one for 12, and the next scores", () => {
    const [front] = uids(S);
    const one = play(game, S, inHand(game, S, "fifty_fifty")[0]!);
    expect(lineIn(game, one.state).trickPoints).toBe(0);
    expect(hitFor(one.events, front!)).toEqual([12]);
    expect(viewOf(one.state).spot.trick?.says).toBe("That's the stopper gone for this turn.");
    const two = play(game, one.state, inHand(game, one.state, "fifty_fifty")[0]!);
    expect(lineIn(game, two.state).trickPoints).toBeGreaterThan(0);
    expect(hitFor(two.events, front!)).toEqual([]);
  });
  it("is on the kind she played most the turn before", () => {
    const flips = play(game, S, inHand(game, S, "kickflip")[0]!).state;
    const next = endTurn(game, flips, "ride").state;
    expect(viewOf(next).spot.trick?.says).toMatch(/^Your first (flip|kickflip)/);
  });
});

describe("The Statue", () => {
  const S = unhurt(spotFight("a1-statue"));
  const knight = standing(S).find((e) => e.enemy === "knight")!.uid;
  const other = uids(S).find((uid) => uid !== knight)!;
  it("falls on the Attendant for a landing of 12 or less on the knight", () => {
    const tap = lineFor(S, 12);
    expect(landing(tap, knight).landing.trick?.foe).toBe(other);
    expect(landing(tap, other).landing.trick).toBeUndefined();
    expect(landing(lineFor(S, 13), knight).landing.trick).toBeUndefined();
    const after = endTurn(game, tap, `land:${knight}`);
    expect(uids(after.state)).toEqual([knight]);
    expect(acted(after.events), "and he is off his feet himself").toEqual([]);
  });
});

describe("The Bridge", () => {
  const S = unhurt(spotFight("a1-bridge"));
  const shows = (s: GameState, move: string): GameState => edit(game, s, (es) => es.enc.enemies.forEach((e) => void (e.intent !== null && (e.intent = { ...e.intent, action: move as never }))));
  it("the Hammer misses a ride, and any stop of the next row is open once", () => {
    expect(viewOf(S).ride.trick, "he shows his wall").toBeUndefined();
    const up = shows(S, "knight_1");
    expect(viewOf(up).ride.trick).toBeDefined();
    const after = endTurn(game, up, "ride");
    expect(acted(after.events)).toEqual([]);
    expect(trickNow(after.state)!.state).toBe("done");
    // The run's own map, a row up from here: every stop of it for one step, and by the paths again after that.
    const map = newRun(game, { seed: seed(3), difficulty: "hard" }).run.map!;
    const here = map.stops.find((x) => x.row === 1)!;
    const run = { ...after.state.run, map: { ...map, at: here.id, open: true as const } };
    const row = (n: number) => map.stops.filter((x) => x.row === n).map((x) => x.id);
    expect(here.to.length).toBeLessThan(row(2).length);
    expect(openStops(game, run).map((x) => x.id)).toEqual(row(2));
    const out = here.to.length === 0 ? "" : row(2).find((id) => !here.to.includes(id))!;
    const there = act(game, { ...after.state, run, screen: { screen: "board" } }, `travel:${out}`).state;
    expect(there.run.map!.at).toBe(out);
    expect(there.run.map!.open).toBeUndefined();
  });
});

describe("a trick under the street", () => {
  it("is what the place does already, said: nothing to do, and nothing beside the kinds' double", () => {
    for (const key of ["a1-under-robe", "a1-under-safety", "a1-under-hush"]) {
      const v = viewOf(spotFight(key));
      expect(v.spot.trick?.state, key).toBe("open");
      expect(v.lands.every((l) => l.landing.trick === undefined), key).toBe(true);
    }
  });
  // Regression (2026-12-23, a fresh player): a board and a grey ring hung there all fight, and she went looking for the trick.
  it("hangs up no sign and rings nothing where those who stand there say it themselves, nor rings a place that does it all by itself", () => {
    const here = (key: string): string => viewOf(spotFight(key)).spot.trick!.here;
    expect(["a1-under-robe", "a1-under-safety", "a1-under-hush"].map(here)).toEqual(["foes", "foes", "foes"]);
    expect(["a1-first-bell", "a2-gravy", "a2-road"].map(here)).toEqual(["place", "place", "place"]);
    expect(["a1-bells", "a1-hung", "a3-masks"].map(here)).toEqual(["trick", "trick", "trick"]);
  });
});
