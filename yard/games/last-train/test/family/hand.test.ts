// The hand and the purse (mechanics/train/family/hand.ts), and what a foe takes of them (foe-words/toll.ts). Each rule
// stands on a card of the test's own, with the sides GROW gives a card that has it, and wherever a turn ends or a card is
// played, what the page said of it is held to what it did (helpers/ahead.ts).

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../../packages/core/src/index.ts";
import { hit, move, word } from "../../content/foes/rows.ts";
import type { FoeRows, Move } from "../../content/foes/rows.ts";
import type { Act } from "../../mechanics/types.ts";
import { endsAsSaid, playsAsSaid } from "../helpers/ahead.ts";
import { fightWith, gameWith, inHand, seen } from "../helpers/own-cards.ts";
import { gameOfFoes } from "../helpers/own-foes.ts";
import { act, edit, endTurn, flat, play, read, trainIn } from "../helpers/train-fixture.ts";
import { legalAction } from "../../../../packages/core/src/index.ts";

const hits = (n: number): Act => ({ do: "hit", n });
const lay = (game: Game, s: GameState, uid: number, on: number): GameState => act(s, `mech:train:lay:${uid}@${on}`, game).state;
const enc = (game: Game, s: GameState) => read(s, game).enc;
const block = (game: Game, s: GameState): number => enc(game, s).player.block;
const energy = (game: Game, s: GameState): number => enc(game, s).player.energy;
const foeOf = (game: Game, s: GameState) => enc(game, s).enemies[0]!;
const handOf = (game: Game, s: GameState): number[] => enc(game, s).piles.hand.map((h) => h.uid as number);
const discarded = (game: Game, s: GameState): number[] => enc(game, s).piles.discard as readonly number[] as number[];
/** The cards on the train, by carriage. */
const carsOf = (game: Game, s: GameState): Record<string, number> => trainIn(s, game).cars as Record<string, number>;
/** The hand a plain turn starts with here. */
const HAND = 5;

// ---- health and money -----------------------------------------------------------------------------------------------

describe("High Steaks", () => {
  const steaks = { cost: 0, played: [{ do: "loseHealth", n: 6 }, { do: "draw", n: 3 }, { do: "energy", n: 1 }], coupled: [{ do: "loseHealth", n: 2 }, { do: "energy", n: 1 }, { do: "draw", n: 1 }] } as const;
  const game = gameWith({ salvage_crew: steaks, headbutt: { coupled: [] } });

  it("played, it costs 6 health her Block does not stop, draws 3 cards and gains 1 energy", () => {
    const { s, hand } = fightWith(game, { hand: ["salvage_crew"], energy: 1 });
    expect(inHand(game, s, hand[0]!).text).toMatch(/^Play: Lose 6 health\. Draw 3 cards and gain 1 energy\./);
    const held = edit(s, (es) => void (es.enc.player.block = 20), game);
    const after = playsAsSaid(game, held, `play:${hand[0]}`);
    expect([after.run.hp, handOf(game, after).length, energy(game, after), block(game, after)]).toEqual([s.run.hp - 6, 3, 2, 20]);
  });

  it("coupled, it takes 2 health in every pass, and the page counts that as her own cards' work", () => {
    const { s } = fightWith(game, { hand: [], cars: ["salvage_crew"] });
    const { said, state } = endsAsSaid(game, s);
    expect([said.daisy.own, said.daisy.hits, state.run.hp]).toEqual([2, 9, s.run.hp - 11]);
    expect([energy(game, state), handOf(game, state).length]).toEqual([4, HAND + 1]);
  });

  it("can fell her in the middle of its side, and the rest of the side and of the train does nothing", () => {
    const { s } = fightWith(game, { hand: [], cars: ["salvage_crew", "salvage_crew"] });
    s.run.hp = 3;
    const { said } = endsAsSaid(game, s, ":hb");
    expect([said.daisy.n, said.daisy.falls]).toEqual([0, true]);
    // The first takes 2 and pays; the second takes the last 1.
    expect(said.cars.map((c) => [c.energy, c.draws])).toEqual([[1, 1], [0, 0]]);
  });
});

describe("money and health", () => {
  it("Train Robbery pays for the foe it fells, and coupled for every foe that falls, the last one of a fight too", () => {
    const game = gameWith({ headbutt: { cost: 0, played: [{ do: "hit", n: 99, fells: [{ do: "scrip", n: 12 }] }], coupled: [{ do: "on", hears: "felled", then: [{ do: "scrip", n: 5 }] }] } });
    const { s, hand } = fightWith(game, { foes: "pair", hand: ["headbutt", "headbutt"], cars: ["headbutt"] });
    const [first, second] = enc(game, s).enemies;
    const one = playsAsSaid(game, s, `play:${hand[0]}:e${first!.uid}`);
    expect(one.run.gold - s.run.gold).toBe(17);
    // The fight's own pay comes after.
    const paid = flat(play(one, hand[1]!, second!.uid, game).events).flatMap((e) => (e.e === "gold" ? [e.delta] : []));
    expect(paid.slice(0, 2)).toEqual([5, 12]);
  });

  it("Golden Calf hits for 1 for every 25 money you have, and Cowlossus for 1 for every 2 health", () => {
    const game = gameWith({ headbutt: { cost: 0, played: [{ do: "hit", n: 1, per: "scrip", every: 25 }] }, steam_hammer: { cost: 0, played: [{ do: "hit", n: 1, per: "health", every: 2 }] } });
    const { s, hand } = fightWith(game, { hand: ["headbutt", "steam_hammer"] });
    s.run.gold = 99;
    s.run.hp = 41;
    const foe = foeOf(game, s);
    expect(inHand(game, s, hand[0]!).text).toMatch(/Deal 1 damage for every 25 money you have/);
    expect(inHand(game, s, hand[1]!).text).toMatch(/Deal 1 damage for every 2 health you have/);
    expect(foe.hp - foeOf(game, playsAsSaid(game, s, `play:${hand[0]}:e${foe.uid}`)).hp).toBe(3);
    expect(foe.hp - foeOf(game, playsAsSaid(game, s, `play:${hand[1]}:e${foe.uid}`)).hp).toBe(20);
  });
});

// ---- the hand ---------------------------------------------------------------------------------------------------------

describe("Greener Grass", () => {
  const game = gameWith({ salvage_crew: { cost: 0, played: [{ do: "discard", what: "hand" }, { do: "draw", n: 1, per: "took", plus: 2 }], coupled: [{ do: "discard", what: "cinder", then: [{ do: "draw", n: 1 }] }] }, brace: { coupled: [] } });

  it("played, it discards the hand and draws that many cards and 2 more; a card laid is no longer in the hand, and stays laid", () => {
    const { s, hand } = fightWith(game, { hand: ["salvage_crew", "brace", "brace", "cinder"], energy: 3 });
    expect(inHand(game, s, hand[0]!).text).toMatch(/^Play: Discard your hand\. Draw that many cards and 2 more\./);
    const laid = lay(game, s, hand[1]!, 1);
    expect(legalAction(game, laid, `mech:train:lift:${hand[1]}`)).not.toBeNull();
    const after = playsAsSaid(game, laid, `play:${hand[0]}`);
    expect(handOf(game, after)).toHaveLength(4);
    expect(discarded(game, after)).toEqual(expect.arrayContaining([hand[2], hand[3], hand[0]]));
    expect(legalAction(game, after, `mech:train:lift:${hand[1]}`)).toBeNull();
    // With nothing to discard it still draws the 2.
    const alone = fightWith(game, { hand: ["salvage_crew"] });
    expect(handOf(game, playsAsSaid(game, alone.s, `play:${alone.hand[0]}`))).toHaveLength(2);
  });

  it("coupled, it discards one Cinder of the hand for a card, so that one does not burn; with none it draws nothing", () => {
    const { s, hand } = fightWith(game, { hand: ["cinder", "cinder"], cars: ["salvage_crew"] });
    // On its highball it takes one, and draws for the next turn; the other burns, and is gone.
    const { said, state } = endsAsSaid(game, s, ":hb");
    expect([said.burned, said.daisy.cinders, said.next.draw]).toEqual([1, 2, 1]);
    expect(discarded(game, state).filter((uid) => hand.includes(uid as never))).toHaveLength(1);
    const none = fightWith(game, { hand: ["brace"], cars: ["salvage_crew"] });
    expect(endsAsSaid(game, none.s, ":hb").said.next.draw).toBe(0);
  });
});

describe("Porter: draw until you hold 6 cards", () => {
  const game = gameWith({ salvage_crew: { cost: 0, played: [{ do: "drawTo", n: 6 }] }, brace: { coupled: [] } });

  it("counts the cards still in the hand, a laid one not, and draws none past 6", () => {
    const { s, hand } = fightWith(game, { hand: ["salvage_crew", "brace", "brace", "brace"], energy: 3 });
    expect(handOf(game, playsAsSaid(game, s, `play:${hand[0]}`))).toHaveLength(6);
    const laid = lay(game, s, hand[1]!, 1);
    const after = playsAsSaid(game, laid, `play:${hand[0]}`);
    expect(handOf(game, after)).toHaveLength(6);
    // Taken back it would be a seventh.
    expect(legalAction(game, after, `mech:train:lift:${hand[1]}`)).toBeNull();
    const full = fightWith(game, { hand: ["salvage_crew", "brace", "brace", "brace", "brace", "brace", "brace", "brace"] });
    expect(handOf(game, playsAsSaid(game, full.s, `play:${full.hand[0]}`))).toHaveLength(7);
  });
});

describe("Ticket Punch", () => {
  const game = gameWith({ headbutt: { cost: 0, played: [{ do: "hit", n: 3, per: "hand" }], coupled: [{ do: "hit", n: 1, per: "hand" }] }, brace: { coupled: [] } });

  it("played, it hits for 3 for each other card in the hand, Cinders among them; coupled, for 1 for each card in it", () => {
    const { s, hand } = fightWith(game, { hand: ["headbutt", "brace", "cinder"], cars: ["headbutt"] });
    const foe = foeOf(game, s);
    expect(inHand(game, s, hand[0]!).text).toMatch(/Deal 3 damage for each other card in your hand/);
    expect(foe.hp - foeOf(game, playsAsSaid(game, s, `play:${hand[0]}:e${foe.uid}`)).hp).toBe(6);
    // The pass finds the next turn's whole hand: five drawn, and the Cinder thrown by nothing.
    const { state } = endsAsSaid(game, s);
    expect(foe.hp - foeOf(game, state).hp).toBe(handOf(game, state).length);
  });
});

describe("the hand kept, and cards handed back", () => {
  it("Baggage Car: the hand stays at the turn's end, and the next one is drawn on top of it, up to ten", () => {
    const game = gameWith({ salvage_crew: { cost: 0, played: [{ do: "while", what: "keepHand", till: "turnEnd" }], coupled: [{ do: "while", what: "keepHand" }] } });
    const { s, hand } = fightWith(game, { hand: ["salvage_crew", "brace", "brace", "cinder"] });
    const kept = playsAsSaid(game, s, `play:${hand[0]}`);
    const next = endTurn(kept, "", game).state;
    expect(handOf(game, next)).toEqual(expect.arrayContaining([hand[1], hand[2]]));
    // The Cinder she kept burned.
    expect(handOf(game, next)).toHaveLength(2 + HAND);
    // Played, it holds for the one turn; coupled, for as long as it rides.
    expect(handOf(game, endTurn(next, "", game).state)).toHaveLength(HAND);
    const riding = fightWith(game, { hand: ["brace", "brace", "brace", "brace", "brace", "brace", "brace"], cars: ["salvage_crew"] });
    const full = endsAsSaid(game, riding.s).state;
    expect([handOf(game, full).length, riding.hand.every((uid) => handOf(game, full).includes(uid))]).toEqual([10, true]);
  });

  it("Return Ticket coupled: the next turn starts with the last card you played, past the hand it draws", () => {
    const game = gameWith({ salvage_crew: { coupled: [{ do: "while", what: "handBack", n: 1 }] }, mail_car: { cost: 0, played: [{ do: "block", n: 1 }] } });
    const { s, hand } = fightWith(game, { hand: ["mail_car", "mail_car"], cars: ["salvage_crew"] });
    const both = play(play(s, hand[0]!, null, game).state, hand[1]!, null, game).state;
    const { state } = endsAsSaid(game, both);
    expect([handOf(game, state).includes(hand[1]!), handOf(game, state).includes(hand[0]!), handOf(game, state).length]).toEqual([true, false, HAND + 1]);
    expect(handOf(game, endsAsSaid(game, s).state)).toHaveLength(HAND);
  });
});

// ---- what a foe takes -----------------------------------------------------------------------------------------------

describe("the foes that take something", () => {
  const quiet = gameWith({ brace: { played: [{ do: "block", n: 10 }] }, headbutt: { coupled: [] } });
  const taker = (does: Move, hp = 40): FoeRows => ({ taker: { name: "Taker", role: "regular", hp, data: { at: "ahead" }, cycle: [does] } });
  const intent = (game: Game, s: GameState, i = 0) => seen(game, s).enemies[i]!.intent!;

  it("the Auditor deals 2 damage for each carriage loaded, in one hit, and his intent says what that comes to as you lay", () => {
    const game = gameOfFoes(taker(move("Audit", "fist", [word("bill", 2)], 1)), ["taker"], quiet);
    const { s, hand } = fightWith(game, { foes: "second", hand: ["headbutt"], cars: ["headbutt", "headbutt"] });
    expect(intent(game, s).text).toMatch(/^Audit: deals 2 damage for each carriage you have loaded \(4 now\)/);
    const laid = lay(game, s, hand[0]!, 3);
    expect(intent(game, laid).parts[0]).toMatchObject({ part: "hit", hits: 1, perHit: 6 });
    const { said, state } = endsAsSaid(game, laid);
    expect(said.acts[0]!.hits).toEqual([{ amount: 6, blocked: 0, car: null, reached: 6 }]);
    // His Strength counts once.
    expect(intent(game, state).parts[0]).toMatchObject({ hits: 1, perHit: 7 });
  });

  it("the Auditor has nothing to bill on an empty train", () => {
    const game = gameOfFoes(taker(move("Audit", "fist", [word("bill", 2)], 1)), ["taker"], quiet);
    const { s } = fightWith(game, { foes: "second", hand: [] });
    const again = endsAsSaid(game, s).state;
    expect(intent(game, again).parts[0]).toMatchObject({ hits: 0, perHit: 0 });
    expect(endsAsSaid(game, again).state.run.hp).toBe(s.run.hp);
  });

  it("each Hound hits for 3 for each Hound still standing, so one felled makes the rest weaker, before they act or between them", () => {
    const pack: FoeRows = { ...taker(move("Worry", "bite", [word("pack", 3)]), 12), other: { name: "Other", role: "regular", hp: 60, data: { at: "ahead" }, cycle: [move("Hit", "fist", [hit(1)])] } };
    const game = gameOfFoes(pack, ["taker", "taker", "taker", "other"], gameWith({ headbutt: { played: [{ do: "hit", n: 12 }] } }));
    const { s, hand } = fightWith(game, { foes: "second", hand: ["headbutt"] });
    expect(intent(game, s).parts[0]).toMatchObject({ hits: 1, perHit: 9 });
    expect(endsAsSaid(game, s).state.run.hp).toBe(s.run.hp - 28);
    const fewer = playsAsSaid(game, s, `play:${hand[0]}:e${seen(game, s).enemies[1]!.uid}`);
    expect(intent(game, fewer).parts[0]).toMatchObject({ perHit: 6 });
    expect(endTurn(fewer, "", game).state.run.hp).toBe(s.run.hp - 13);
  });

  it("the Bailiff takes 8 money only if his hit gets past your Block, and never more than you have", () => {
    const game = gameOfFoes(taker(move("Serve", "fist", [hit(10), word("rob", 8)])), ["taker"], quiet);
    const { s, hand } = fightWith(game, { foes: "second", hand: ["brace"] });
    s.run.gold = 50;
    const { said, state } = endsAsSaid(game, s);
    expect([said.acts[0]!.robs, state.run.gold]).toEqual([8, 42]);
    const held = playsAsSaid(game, s, `play:${hand[0]}`);
    expect(block(game, held)).toBe(10);
    expect([endsAsSaid(game, held).said.acts[0]!.robs, endTurn(held, "", game).state.run.gold]).toEqual([0, 50]);
    s.run.gold = 3;
    expect([endsAsSaid(game, s).said.acts[0]!.robs, endTurn(s, "", game).state.run.gold]).toEqual([3, 0]);
  });

  it("the Cold Front halves the Heat the turn's end leaves, rounded down, and nothing hears it spent", () => {
    const game = gameOfFoes(taker(move("Blow Cold", null, [word("halve")])), ["taker"], gameWith({ headbutt: { coupled: [{ do: "heat", n: 2 }, { do: "on", hears: "spent", then: [{ do: "block", n: 5 }] }] } }));
    const { s, hand } = fightWith(game, { foes: "second", hand: ["headbutt"] });
    const hot = lay(game, edit(s, (_es, t) => void (t.heat = 7), game), hand[0]!, 1);
    const { said, state } = endsAsSaid(game, hot);
    // 9 as he acts: 4 go, 5 stay, and the next pass makes 2 more.
    expect([said.acts[0]!.lets, said.heat, trainIn(state, game).heat, block(game, state)]).toEqual([4, { n: 7, sure: true }, 7, 0]);
  });
});
