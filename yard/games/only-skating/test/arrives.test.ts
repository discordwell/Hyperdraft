// What whoever steps into a cleared room of Act 3 does as he comes (mechanics/line/arrives.ts): the sign of who is next in and
// the landing's words say it before, and her next turn has it, whatever Block she landed with.
import { describe, expect, it } from "vitest";
import type { GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { caseId, createLog, legalActions, startEncounter } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { FIGHTS, FIGHT_KEYS, STARTER, fight } from "../content/keys.ts";
import { edit, endTurn, fightOf, flat, inHand, lineIn, play, read } from "./helpers/fight.ts";
import { plantHand } from "./helpers/fixture.ts";
import { lineFor, spotFight, standing, tricksFor, unhurt, viewOf } from "./helpers/spots.ts";

const uids = (s: GameState): number[] => standing(s).map((e) => e.uid);
const wordsOf = (s: GameState, foe = uids(s)[0]!): string => viewOf(s).lands.find((l) => l.foe === foe)!.words;
const clear = (s: GameState): GameState => endTurn(game, s, `land:${uids(s)[0]!}`).state;
/** The sign, as the line stands. */
const does = (s: GameState): readonly unknown[] => { const d = viewOf(s).nextDoes; return d === null ? [] : [d.does, d.n, ...(d.kind === undefined ? [] : [d.kind])]; };
const piles = (s: GameState) => read(game, s).enc.piles;
const withBlock = (s: GameState, n: number): GameState => edit(game, s, (es) => void (es.enc.player.block = n));
const holding = (key: string, hand: readonly CardKey[]): GameState => plantHand(game, unhurt(fightOf(game, fight(key), [...STARTER, ...hand], { difficulty: "hard", act: 3, hp: 60 })), hand);
const canPlay = (s: GameState, key: CardKey): boolean => { const uid = inHand(game, s, key)[0]!; return legalActions(game, s).some((a) => a.action.t === "play" && (a.action.card as number) === (uid as number)); };

it("The Plaza: ropes off the kind she landed most of, for one turn, and with two level nothing", () => {
  const S = unhurt(spotFight("a3-ledges"));
  expect(does(S)).toEqual(["rope", 0]);
  expect(does(tricksFor(S, [[600, "spin"], [600, "grind"]]))).toEqual(["rope", 0]);
  const s = tricksFor(S, [[600, "spin"], [600, "spin"], [600, "grind"]]);
  expect(does(s)).toEqual(["rope", 1, "spin"]);
  expect(wordsOf(s)).toContain("Who steps in ropes you off: no spins next turn.");
  const next = clear(s);
  expect(viewOf(next).marks).toMatchObject({ roped: true, ropedOff: "spin" });
  const keys: readonly CardKey[] = ["three_sixty", "five_o"];
  const hand = edit(game, holding("a3-ledges", keys), (es) => void Object.assign(lineIn(game, es.state), { roped: true, ropedOff: "spin" }));
  expect(keys.map((k) => canPlay(hand, k))).toEqual([false, true]);
  expect(viewOf(endTurn(game, next, "ride").state).marks.roped).toBe(false);
});

// Regression (somebody's first won run, 2026-12-24): whoever stepped in roped spins off, and two of them came to her hand: "that
// came out of nowhere". Every card he will hit is told of before the landing, where it lies then, and no other.
it.each([["enough to draw", 0], ["none left to draw", 99]])("The Plaza: with %s, what the next one ropes off is marked where it lies, and that is what cannot be played then", (_, spent) => {
  const keys: readonly CardKey[] = ["three_sixty", "five_o"];
  let s = tricksFor(holding("a3-ledges", keys), [[600, "spin"], [600, "spin"], [600, "grind"]]);
  s = edit(game, s, (es) => { const p = es.enc.piles, gone = p.unseen.splice(0, spent); p.discard.push(...gone, ...(spent > 0 ? p.window.splice(0) : [])); });
  const said = viewOf(s).nextShuts!, marked = new Set([...said.hand, ...said.draw, ...said.played]);
  expect(viewOf(s).lands.map((l) => l.arrives?.does)).toEqual(viewOf(s).lands.map(() => "rope"));
  // Her hand goes as she lands: of it only what stays is his, and what goes is his again only where the pile runs out.
  expect(said.hand).toEqual([]);
  expect([said.draw.length > 0, said.played.length > 0]).toEqual([spent === 0, spent > 0]);
  const next = clear(s), hand = piles(next).hand.map((h) => h.uid as number), can = new Set(legalActions(game, next).flatMap((a) => (a.action.t === "play" ? [a.action.card as number] : [])));
  expect(hand.length).toBeGreaterThan(3);
  expect(hand.filter((u) => !can.has(u))).toEqual(hand.filter((u) => marked.has(u)));
});

it("what no landing would rope off is told of nowhere", () => {
  expect(viewOf(holding("a3-ledges", ["three_sixty"])).nextShuts).toBeNull();
  expect(viewOf(tricksFor(holding("a3-seen", ["three_sixty"]), [[600, "spin"], [600, "spin"]])).nextShuts).toBeNull();
});

it("The Forewarned: has seen her next trick, so the first of her next turn scores nothing and the second does", () => {
  const next = clear(lineFor(unhurt(spotFight("a3-masks")), 9000));
  expect(viewOf(next).management.hush?.next).toBe(true);
  const keys: readonly CardKey[] = ["three_sixty", "three_sixty"];
  const hushed = edit(game, holding("a3-masks", keys), (es) => void (lineIn(game, es.state).hushed = true));
  const one = play(game, hushed, inHand(game, hushed, "three_sixty")[0]!).state;
  const two = play(game, one, inHand(game, one, "three_sixty")[0]!).state;
  expect([viewOf(one).points.tricks, viewOf(two).points.tricks > 0]).toEqual([0, true]);
  // Once it is played nothing more of hers is hushed, this turn or any other (2026-12-25: "trick number 1 each turn scores nothing" stood by her).
  expect([viewOf(hushed).management.hush, viewOf(one).management.hush]).toEqual([{ nth: 1, next: true }, null]);
});

// Regression (2026-12-23, a test player's F12): the ring never lit there, four tricks up or not.
it("The Forewarned: a turn's second trick has bad news under it, and its fourth is good", () => {
  const trick = (n: number) => { const t = viewOf(edit(game, unhurt(spotFight("a3-masks")), (es) => void (lineIn(game, es.state).spot.trick!.n = n))).spot.trick!; return [t.good, t.noteBad]; };
  expect([1, 2, 3, 4, 5].map(trick)).toEqual([[false, false], [false, true], [false, false], [true, false], [true, false]]);
});

describe("First Night", () => {
  const S = unhurt(spotFight("a3-review"));
  it("cuts a card out of her next hand for each star of her first landing, whatever Block she has", () => {
    const three = withBlock(lineFor(S, 1000), 50);
    expect(does(three)).toEqual(["lift", 3]);
    expect(wordsOf(three)).toContain("Who steps in cuts three cards from your next hand.");
    const next = clear(three);
    expect([next.run.hp, piles(next).hand.length]).toEqual([999, piles(S).hand.length - 3]);
  });
  it("whichever landing lets him in, by the first; the Critic after him only hits", () => {
    const small = clear(lineFor(S, 600));
    const [critic] = uids(small) as [number];
    expect(standing(small)).toHaveLength(1);
    expect(viewOf(lineFor(small, 9000)).nextDoes).toBeNull();
    expect(viewOf(small).nextSwing).toBeGreaterThan(0);
    expect(piles(endTurn(game, lineFor(small, 9000), `land:${critic}`).state).hand).toHaveLength(piles(S).hand.length);
  });
});

it("One for the Wall: hangs the best trick she landed with, and she has it back when he falls", () => {
  const s = tricksFor(unhurt(spotFight("a3-hook")), [[600, "spin"], [700, "grind"], [650, "spin"]]);
  const best = lineIn(game, s).cards[1]!.uid;
  const placed = edit(game, s, (es) => { const p = es.enc.piles; for (const c of lineIn(game, es.state).cards) for (const k of ["window", "unseen", "discard"] as const) p[k] = p[k].filter((u) => (u as number) !== c.uid); p.hand = p.hand.filter((h) => !lineIn(game, es.state).cards.some((c) => c.uid === (h.uid as number))); p.discard.push(...(lineIn(game, es.state).cards.map((c) => c.uid) as never[])); });
  expect(viewOf(placed).nextDoes).toMatchObject({ does: "frame", n: 1, card: best });
  const next = clear(placed);
  const everywhere = (x: GameState): number[] => { const p = piles(x); return [...p.window, ...p.unseen, ...p.discard, ...p.hand.map((h) => h.uid)] as unknown as number[]; };
  expect(everywhere(next)).not.toContain(best);
  expect(everywhere(clear(lineFor(next, 9000)))).toContain(best);
});

it("Two Bidders: the one who steps in takes the Block she has left, and wears it", () => {
  const S = lineFor(unhurt(spotFight("a3-bids")), 9000);
  const s = withBlock(S, 60);
  // Regression (2026-12-24, played by hand): the button said "takes the 14 Block", and his own hit had used up 4 of it first.
  const left = 60 - viewOf(s).nextSwing;
  expect(does(s)).toEqual(["collect", left]);
  expect(wordsOf(s)).toContain(`takes the ${left} Block you have left`);
  const { enemies } = read(game, clear(s)).enc;
  expect(enemies.map((e) => e.block)).toEqual([left]);
  expect(does(withBlock(S, 1))).toEqual(["collect", 0]);
});

it("The Play, Again: a card for each trick of the same kind as the one before it, and none for a line that never repeats", () => {
  const S = unhurt(spotFight("a3-rewrite"));
  const two = tricksFor(S, [[600, "spin"], [600, "spin"], [600, "spin"], [600, "grind"]]);
  expect(does(two)).toEqual(["lift", 2]);
  expect(piles(clear(two)).hand).toHaveLength(piles(S).hand.length - 2);
  const none = tricksFor(S, [[600, "spin"], [600, "grind"], [600, "spin"]]);
  expect(does(none)).toEqual(["lift", 0]);
  expect(wordsOf(none)).not.toContain("cuts");
  expect(piles(clear(none)).hand).toHaveLength(piles(S).hand.length);
});

it("A Long Way for a Bag: each of the two takes 10 coin and no health", () => {
  const s = edit(game, lineFor(unhurt(spotFight("a3-lost")), 9000), (es) => void (es.run.gold = 100));
  expect(does(s)).toEqual(["fee", 10]);
  const next = clear(s);
  expect([next.run.gold, next.run.hp]).toEqual([80, 999]);
  // Whoever she can't pay has it in health, and who is next in and LAND say so before.
  for (const [purse, coin, health] of [[0, 0, 6], [9, 0, 6], [15, 10, 3]] as const) {
    const poor = edit(game, s, (es) => void (es.run.gold = purse)), then = clear(poor);
    expect([purse - then.run.gold, 999 - then.run.hp]).toEqual([coin, health]);
    expect(viewOf(poor).nextDoes!.mark).toEqual(coin > 0 ? { does: "coin", n: `${coin}` } : { does: "costs", n: `\u2212${health}` });
    expect(wordsOf(poor)).toContain(`${health} health for the ${coin > 0 ? "one" : "two"} you can't pay`);
  }
});

it("The Stairs of Old: has seen it before, so in her next turn a trick like the one before it scores nothing", () => {
  const s = lineFor(unhurt(spotFight("a3-famous")), 9000);
  expect(does(s)).toEqual(["heckle", 1]);
  expect(wordsOf(s)).toContain("Who steps in has seen it before");
  const next = clear(s);
  expect([viewOf(s).marks.heckled, viewOf(next).marks.heckled, viewOf(endTurn(game, next, "ride").state).marks.heckled]).toEqual([false, true, false]);
});

describe("More Attendants", () => {
  const S = unhurt(spotFight("a3-seen"));
  const deck = (s: GameState): Readonly<Record<string, number>> => Object.fromEntries(Object.entries(s.run.deck).filter(([, c]) => c.lifetime !== "encounter").map(([uid, c]) => [uid, c.tier]));
  const last = (s: GameState): number => lineIn(game, s).cards.at(-1)!.uid;
  const both = tricksFor(S, [[600, "spin"], [600, "flip"]]), flip = last(both);
  const fixed = edit(game, both, (es) => void (es.run.deck[flip as never] = { ...es.run.deck[flip as never]!, tier: 1 }));
  const sign = (s: GameState) => viewOf(s).spot.trick!.sign;
  it("the next one throws the last trick that let him in out of her deck, and all say so before", () => {
    expect(sign(both)).toMatchObject({ n: "2", card: flip, bad: true, marks: [{ does: "thrown" }] });
    expect(does(both)).toEqual(["throw", 1]);
    expect(wordsOf(both)).toContain("is the last trick: it goes out of your deck for good.");
    const next = clear(both), { [flip]: _, ...rest } = deck(both);
    expect([uids(next).length, sign(next).n, deck(next)]).toEqual([1, "1", rest]);
    expect(viewOf(lineFor(next, 50)).lands.map((l) => l.foe)).toEqual(uids(next));
  });
  it("a Fixed one stays, without its Fix", () => {
    expect(sign(fixed).marks).toMatchObject([{ does: "unfixed" }]);
    expect(wordsOf(fixed)).toContain("is the last trick: it loses its Fix for good.");
    expect(deck(clear(fixed))).toEqual({ ...deck(fixed), [flip]: 0 });
  });
  it("counts no plain card", () => {
    const plain = edit(game, both, (es) => { const line = lineIn(game, es.state); line.cards.push({ ...line.cards[0]!, uid: Number(Object.keys(es.run.deck)[5]), points: 5, plain: true, put: { spin: 0, grind: 0, hands: 0, flip: 0 } }); line.plainPoints += 5; });
    expect(sign(plain).card).toBe(flip);
    expect(Object.keys(deck(clear(plain)))).not.toContain(String(flip));
  });
  it("touches no card for a landing that leaves one of them up, for a ride, and for the landing that wins", () => {
    const one = lineFor(S, 211), small = edit(game, tricksFor(S, [[30, "spin"], [30, "flip"]]), () => {});
    for (const s of [one, small]) expect([sign(s).bad, deck(clear(s))]).toEqual([false, deck(s)]);
    expect(deck(endTurn(game, both, "ride").state)).toEqual(deck(both));
    let s = clear(both);
    s = clear(tricksFor(s, [[600, "spin"], [600, "flip"]]));
    const wins = tricksFor(s, [[600, "spin"], [600, "flip"]]);
    expect([sign(wins).n, sign(wins).rests]).toEqual(["0", true]);
    expect(deck(clear(wins))).toEqual(deck(wins));
  });
  it("asks no health of a hand trick", () => {
    const s = edit(game, tricksFor(S, [[600, "hands"], [600, "hands"], [600, "hands"]]), (es) => void es.enc.enemies.forEach((e) => { e.intent!.hesitate = true; }));
    expect(clear(s).run.hp).toBe(999);
  });
});

it("The Ditch: a landing goes no further than the one she lands on", () => {
  const s = lineFor(unhurt(spotFight("a3-ditch")), 400);
  const [a, b] = uids(s) as [number, number];
  expect(viewOf(s).lands.find((l) => l.foe === a)!.landing.fells).toEqual([a]);
  expect(uids(clear(s))).toEqual([b]);
});

it("nobody who steps in in Acts 2 and 3 has less health than the least of those who stand in his act's rooms from the start", () => {
  const cases = Object.entries(FIGHTS).flatMap(([key, { act }]) => { const c = game.content.cases[fight(key)]; return c === undefined ? [] : [{ key, act, c }]; });
  const health = (slot: { readonly enemy: string; readonly hp?: number }): number => slot.hp ?? Number(game.content.enemies[slot.enemy as never]!.hp);
  // Act 1's numbers are the ones a kind is written with.
  for (const { key, act, c } of cases.filter((x) => x.act > 1)) {
    const least = Math.min(...cases.filter((x) => x.act === act).flatMap((x) => x.c.enemies.map(health)));
    for (const slot of c.waves.flatMap((w) => w.enemies)) expect(health(slot), `${key}: ${slot.enemy}`).toBeGreaterThanOrEqual(least);
  }
  expect(standing(clear(lineFor(unhurt(spotFight("a3-early")), 9000))).map((e) => e.hp), "the Bailiff who comes last, as he comes").toEqual([160]);
});

it("The Bailiffs: the one who has come about spins takes 2 health for each she lands to let him in", () => {
  const S = unhurt(spotFight("a3-early"));
  const s = withBlock(tricksFor(S, [[600, "spin"], [600, "spin"], [900, "hands"]]), 50);
  expect(viewOf(s).nextSwing).toBe(4);
  expect(wordsOf(s)).toContain("you lose 4 health");
  expect(999 - clear(s).run.hp).toBe(4);
});

it("The Bailiffs: one who has had his trick lands his hook though the landing fells him, and Block meets it", () => {
  const S = lineFor(unhurt(endTurn(game, spotFight("a3-early"), "ride").state), 160);
  const [grind] = uids(S) as [number];
  const given = edit(game, S, (es) => void (lineIn(game, es.state).printed.grind = 1));
  const lost = (s: GameState): number => s.run.hp - endTurn(game, s, `land:${grind}`).state.run.hp;
  expect([lost(S), lost(given), lost(withBlock(given, 50))]).toEqual([0, 10, 0]);
  expect(wordsOf(given, grind)).toContain("the hook lands all the same, for 10.");
});

// Regression (2026-12-23, a fresh player): the spoken line said a Bailiff came with 20 health, and he had 160.
it("whoever stands in a room as its fight opens is told with the health he has", () => {
  for (const key of FIGHT_KEYS) {
    const state = structuredClone(fightOf(game, fight(key), STARTER, { difficulty: "hard", act: FIGHTS[key]!.act, hp: 60 }));
    const log = createLog(true);
    startEncounter({ game, state, log }, { caseId: caseId(fight(key)), soured: false, street: null });
    const told = flat(log.take() as unknown as LogEntry[]).flatMap((e) => (e.e === "arrived" ? [[e.enemy as number, e.hp]] : []));
    // Told as they come, which is not always how they stand: Old No is there first, and his sign comes up in front of him.
    expect(told, key).toEqual(standing(state).map((e) => [e.uid, e.hp]).sort(([a], [b]) => a! - b!));
  }
});
