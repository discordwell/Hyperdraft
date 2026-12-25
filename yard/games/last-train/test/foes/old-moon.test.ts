// The Devil in the moon (content/foes/act3.ts `devil_moon`, mechanics/train/foe-words/moon.ts): dark, half, full, a turn
// each, and what hits him counts nothing, once and twice; what she does not use, energy and cards, she keeps, and he hits
// harder for each card; and at half his health he puts the light out, and his night begins again. Every end of a turn here is held to what the page said before it (helpers/ahead.ts), at the notch it
// is made at.

import { describe, expect, it } from "vitest";
import type { CardUid, Difficulty, GameState } from "../../../../packages/core/src/index.ts";
import { cloneState, createCard, createLog, encSim, gainPlace, legalAction, legalActions, observe, step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { CINDER, card, fight, fitting } from "../../content/keys.ts";
import type { CardKey, FittingKey } from "../../content/keys.ts";
import type { TurnAhead } from "../../mechanics/train/forecast.ts";
import { givenBy, playAhead, turnAhead } from "../../mechanics/train/forecast.ts";
import { playsNow } from "../../mechanics/train/plays-now.ts";
import { asNow, foeTraitsSay } from "../../mechanics/train/foe-words/table.ts";
import { ctxOf, trainIn as trainOf } from "../../mechanics/train/port.ts";
import { leafOf, trainValue } from "../../mechanics/train/value.ts";
import type { FoeData } from "../../mechanics/types.ts";
import { at } from "../../mechanics/types.ts";
import { fightStart } from "../../players/record.ts";
import { encOf, endsAsSaid, playsAsSaid } from "../helpers-old/ahead.ts";
import { act, edit, trainIn } from "../helpers-old/train-fixture.ts";

const HIGHBALL = ":hb";
const WIDE = ":wo";
/** His three hits on Hard, the Strength each move brings him, and what each card she keeps adds. */
const [BITE, SHADOW, HIGH, GROWS, KEPT] = [14, 24, 36, 3, 4];
/** What a Headbutt deals played and coupled, and a carriage as it burns up. */
const [BUTT, CAR] = [6, 2];

type Set = { readonly hand?: readonly CardKey[]; readonly difficulty?: Difficulty; readonly foeHp?: number; readonly fittings?: readonly FittingKey[]; readonly energy?: number; readonly turns?: number };

/**
 * His fight as turn 1 opens, or that many turns ended with nothing done in them later: those carriages coupled from the
 * front, that hand and that energy, and Braces to draw.
 */
function night(cars: readonly CardKey[], { hand = [], difficulty = "hard", foeHp, fittings = [], energy = 3, turns = 0 }: Set = {}): GameState {
  const deck = [...hand, ...cars, ...Array.from({ length: 40 }, () => "brace" as const)];
  let s = fightStart(game, { caseId: fight("a3_devil_moon"), deck: deck.map((c) => ({ card: card(c), tier: 0 })), relics: fittings.map((f) => fitting(f)), hp: 900, maxHp: 900, flatcars: 6, seed: 1, difficulty });
  for (let t = 0; t < turns; t++) s = act(edit(s, (es) => void (es.enc.piles.hand = []), game), "endTurn:", game).state;
  return edit(s, (es, t) => {
    const all = Object.values(es.run.deck).map((c) => c.uid);
    const [held, on, rest] = [all.slice(0, hand.length), all.slice(hand.length, hand.length + cars.length), all.slice(hand.length + cars.length)];
    Object.assign(es.enc.piles, { hand: held.map((uid) => ({ uid, paired: false })), exhausted: [...on], discard: [], unseen: [], window: rest });
    t.cars = Object.fromEntries(on.map((uid, i) => [at(i + 1), uid]));
    t.order = [...on];
    if (foeHp !== undefined) es.enc.enemies[0]!.hp = foeHp;
    es.enc.player.energy = energy;
  }, game);
}

const end = (s: GameState, payload = "") => {
  const { said, state } = endsAsSaid(game, s, payload);
  // The light she next acts under too, whatever puts it out on the way there.
  expect(said.light, `the light after endTurn:${payload}`).toBe(encOf(state) === null ? null : light(state));
  return { act: said.acts[0], said, state };
};
/** The fight after so many turns only ended. */
const later = (s: GameState, turns: number): GameState => (turns === 0 ? s : later(end(s).state, turns - 1));
const him = (s: GameState) => encOf(s)!.enemies[0]!;
const hits = (t: ReturnType<typeof end>): number[] => t.act?.hits.map((h) => h.amount) ?? [];
/** What he has of his own as the page shows it now. */
const own = (s: GameState): FoeData => {
  const es = encSim({ state: cloneState(s), log: createLog(false), game });
  return asNow(ctxOf(es, trainOf(es)!), "devil_moon", him(s).uid as number)!;
};
/** What a hit on him counts by, as his sign says it. */
const light = (s: GameState): number | undefined => own(s).moon?.now;
const signSays = (s: GameState): readonly string[] => foeTraitsSay(own(s), String);
const energy = (s: GameState): number => encOf(s)!.player.energy;
/** The same turn with only so many of those cards in her hand. */
const holding = (s: GameState, n: number): GameState => edit(s, (es) => void es.enc.piles.hand.splice(n), game);
const held = (s: GameState): readonly number[] => encOf(s)!.piles.hand.map((h) => h.uid as number);
const plays = (s: GameState, k: string): string => legalActions(game, s).find((l) => l.key.startsWith("play:") && s.run.deck[Number(l.key.split(":")[1]) as never]?.card === k)!.key;
/** What playing the first such card in her hand deals him. */
const deals = (s: GameState, k: CardKey): number => him(s).hp - him(playsAsSaid(game, s, plays(s, k))).hp;
/** Turn 1, 2 or 3 of his: a dark one, a half and a full. */
const under = (turns: number, cars: readonly CardKey[], set: Set = {}): GameState => night(cars, { ...set, turns });

describe("the moon's light", () => {
  it("is dark, half and full, a turn each, and round again, and his plate says which", () => {
    let s = night([]);
    const all: (number | undefined)[] = [];
    for (let i = 0; i < 7; i++) {
      all.push(light(s));
      s = end(s).state;
    }
    expect(all).toEqual([0, 1, 2, 0, 1, 2, 0]);
  });

  it("counts a played card nothing, once and twice, and says so before it is played", () => {
    expect([0, 1, 2].map((t) => deals(under(t, [], { hand: ["headbutt"] }), "headbutt"))).toEqual([0, BUTT, 2 * BUTT]);
  });

  // Regression (a player's look, 2026-12-24): held over him in the dark a card had the frame and the arrow of any turn, and no number.
  it("says 0 of a card held over him in the dark, and what it deals him in the light", () => {
    const held = (t: number): unknown => {
      const s = under(t, [], { hand: ["headbutt"] });
      return playAhead(game, s, plays(s, "headbutt"), "")!.now.foes[String(him(s).uid)];
    };
    expect([0, 1, 2].map(held)).toEqual([0, BUTT, 2 * BUTT].map((took) => ({ took, n: him(under(0, [])).hp - took, sure: true })));
  });

  // Regression (the same look): beside a dark moon the Highball said 48, which End turn dealt too, for it came with the next turn's pass.
  it("what a Highball deals him by his move is nothing in the dark, and all of it comes with the pass after", () => {
    const deals = (t: number): readonly number[] => {
      const [ends, pull] = ["", HIGHBALL].map((lever) => turnAhead(game, under(t, ["headbutt", "headbutt", "brace"]), lever)!) as [TurnAhead, TurnAhead];
      return [givenBy(pull, "foes").damage.n, givenBy(pull).damage.n, givenBy(ends).damage.n];
    };
    expect([0, 1].map(deals)).toEqual([[0, 2 * CAR, 2 * CAR], [2 * CAR, 2 * CAR + 2 * 2 * CAR, 2 * 2 * CAR]]);
  });

  it("counts the train's Highball by the light of its turn, and its opening pass by the next one, at every notch of the lever", () => {
    // Turn by turn: what the lever's pass deals under this light, and what the pass that opens the next turn deals under that.
    const rows = [0, 1, 2].map((t) => ["", HIGHBALL].map((lever) => {
      // The last is for his bite.
      const s = under(t, ["headbutt", "headbutt", "headbutt", "brace"]);
      const x = end(s, lever);
      return him(s).hp - him(x.state).hp;
    }));
    const pass = 3 * CAR;
    expect(rows).toEqual([[pass, pass], [2 * pass, pass + 2 * pass], [0, 2 * pass]]);
  });

  it("Wide open under the half moon hits once now and double as the next turn opens, and is gone after it", () => {
    const s = under(1, ["headbutt", "headbutt"]);
    const wide = end(s, WIDE);
    // One alight activates twice in a pass.
    expect(him(s).hp - him(wide.state).hp).toBe(2 * 2 * CAR + 2 * 2 * 2 * CAR);
    const before = him(wide.state).hp;
    const up = end(wide.state);
    const burnUps = up.said.fire?.gone.length ?? 0;
    expect(trainIn(up.state, game).order).toEqual([]);
    expect(before - him(up.state).hp).toBeGreaterThan(0);
    expect(burnUps).toBe(2);
  });

  it("counts what is not a card or a carriage too: a fitting's hit", () => {
    const scuttle = (t: number): number => {
      const s = under(t, [], { fittings: ["coal_scuttle"], energy: 3 });
      return him(s).hp - him(end(s).state).hp;
    };
    const one = scuttle(1);
    expect(one).toBeGreaterThan(0);
    expect([scuttle(0), scuttle(2)]).toEqual([0, 2 * one]);
  });

  it("comes before Flagged, which sticks in the dark, and so does Rattled", () => {
    const open = night([], { hand: ["semaphore", "rattle_the_rails", "headbutt"] });
    const s = playsAsSaid(game, open, plays(open, "semaphore"));
    expect(him(s).statuses.exposed).toBe(2);
    const shook = playsAsSaid(game, s, plays(s, "rattle_the_rails"));
    expect([him(shook).statuses.shaken, him(shook).hp, deals(shook, "headbutt")]).toEqual([1, 1600, 0]);
    // Rattled, his bite is a quarter lower, what the card she keeps adds to it too.
    expect(hits(end(shook))).toEqual([Math.floor((BITE + KEPT) * 0.75)]);
    const full = edit(under(2, [], { hand: ["headbutt"] }), (es) => void (es.enc.enemies[0]!.statuses["exposed" as never] = 1 as never), game);
    expect(deals(full, "headbutt")).toBe(Math.floor(2 * BUTT * 1.5));
  });

  it("in the dark nothing has dealt damage: he can't be felled, however little he has left", () => {
    const s = night(["headbutt", "brace"], { hand: ["headbutt"], foeHp: 1 });
    const t = playsAsSaid(game, s, plays(s, "headbutt"));
    expect([him(t).hp, end(t, HIGHBALL).said.cars.filter((c) => c.when === "highball").flatMap((c) => c.deals.map((d) => d.n))]).toEqual([1, []]);
    // The turn after it opens at half moon, and there he falls before his second move.
    expect(encOf(end(t).state)).toBeNull();
  });
});

describe("a carriage moved, destroyed, or doing its card's Play line is under the same light", () => {
  /** An act of hers in the turn. */
  const does = (s: GameState, payload: string): GameState => {
    const r = step(game, s, legalAction(game, s, `mech:train:${payload}`)!.action);
    if (!r.ok) throw new Error(`the train refuses ${payload}`);
    return r.state;
  };
  const uidOn = (s: GameState, place: number): number => trainIn(s, game).cars[at(place)]!;
  /** What the Play lines of an end came to. */
  const lines = (t: ReturnType<typeof end>): number[] => t.said.cars.flatMap((c) => (c.line === true ? [c.deals.reduce((n, d) => n + d.n, 0)] : []));

  it("a card laid that does its Play line too deals by the light of the turn she lays it in", () => {
    const laid = (turns: number): readonly number[] => {
      const s = under(turns, [], { hand: ["milk_it", "headbutt"] });
      const milk = playsAsSaid(game, s, plays(s, "milk_it"));
      return lines(end(does(milk, `lay:${held(milk).find((uid) => milk.run.deck[uid as never]!.card === card("headbutt"))}@1`)));
    };
    expect([0, 1, 2].map(laid)).toEqual([[0], [BUTT], [2 * BUTT]]);
  });

  it("the back carriage he bites off in the dark does its Play line for nothing against him, and its Block counts", () => {
    const s = night(["go_down_swinging", "headbutt"]);
    expect(lines(end(s))).toEqual([0]);
    const swings = (turns: number): number => deals(under(turns, ["headbutt"], { hand: ["go_down_swinging"] }), "go_down_swinging");
    expect([0, 1, 2].map(swings)).toEqual([0, 2 * BUTT, 4 * BUTT]);
  });

  it("moved off the back of the train, another is the one he bites", () => {
    const s = night(["moove_over", "headbutt", "brace"]);
    const bitten = (x: GameState): readonly number[] => end(x).act!.hits.flatMap((h) => h.cars.map((c) => c.card));
    const [second, third] = [uidOn(s, 2), uidOn(s, 3)];
    expect([bitten(s), bitten(does(s, `move:${third}@1`)), bitten(does(s, `move:${second}@4`))]).toEqual([[third], [uidOn(s, 1)], [second]]);
  });
});

describe("what she does not use, she keeps", () => {
  it("adds the energy left after the lever to the next turn's, with no cap", () => {
    const s = night(["headbutt"]);
    expect(energy(s)).toBe(3);
    expect([energy(end(s).state), energy(end(s, HIGHBALL).state)]).toEqual([6, 5]);
    expect([1, 2, 3, 4].map((n) => energy(later(night([]), n)))).toEqual([6, 9, 12, 15]);
  });

  it("keeps the hand, and draws on top of it up to ten", () => {
    const s = night([], { hand: ["headbutt", "headbutt"] });
    const two = end(s).state;
    expect([held(two).length, held(two).slice(0, 2)]).toEqual([7, held(s)]);
    const three = end(two).state;
    expect([held(three).length, encOf(three)!.piles.discard.length]).toEqual([10, 0]);
    expect(held(end(three).state)).toEqual(held(three));
  });

  // Regression (a player's look, 2026-12-24): she kept nine cards, drew one, and nothing had said so before; and a card that
  // said 2 cards brought none.
  it("says how many cards come up to the hand she keeps, and that it is full", () => {
    const drawn = (n: number) => turnAhead(game, night([], { hand: Array.from({ length: n }, () => "headbutt" as const) }), "")!.next.drawn;
    expect([0, 3, 5, 6, 9, 10].map(drawn)).toEqual([null, { n: 5, sure: true, full: false }, { n: 5, sure: true, full: false }, { n: 4, sure: true, full: true }, { n: 1, sure: true, full: true }, { n: 0, sure: true, full: true }]);
    for (const n of [3, 6, 9, 10]) end(night([], { hand: Array.from({ length: n }, () => "headbutt" as const) }));
    // One laid leaves its room to another.
    const nine = night([], { hand: Array.from({ length: 9 }, () => "headbutt" as const) });
    expect(end(nine, `${held(nine)[0]}@1`).said.next.drawn).toEqual({ n: 2, sure: true, full: true });
  });

  it("a card that draws says how many her hand has room for", () => {
    const says = (more: number): unknown => {
      const s = night([], { hand: ["mail_car", ...Array.from({ length: more }, () => "headbutt" as const)] });
      const n = playsNow(game, s, held(s)[0]! as CardUid)!.find((x) => x.do === "draw")!.ns[0]!;
      expect(held(playsAsSaid(game, s, plays(s, "mail_car"))).length - more).toBe(n);
      return n;
    };
    expect([0, 7, 8, 9].map(says)).toEqual([3, 3, 2, 1]);
  });

  // Regression (a look, 2026-12-24): with ten cards kept a Highball said 3 cards, and none came.
  it("a pull gives the cards her hand has room for, past those the turn draws", () => {
    const gives = (n: number): unknown => {
      // The last is for his bite: two draw in the pull, and one as the next turn opens.
      const s = night(["mail_car", "mail_car"], { hand: Array.from({ length: n }, () => "headbutt" as const) });
      end(s, HIGHBALL);
      return givenBy(turnAhead(game, s, HIGHBALL)!).draw;
    };
    expect([0, 3, 4, 5, 10].map(gives)).toEqual([3, 2, 1, 0, 0].map((n) => ({ n, sure: true })));
  });

  it("the energy she keeps is not what a pull gives her", () => {
    const s = night(["headbutt"]);
    const pull = turnAhead(game, s, HIGHBALL)!;
    expect([pull.next.energy, givenBy(pull).energy]).toEqual([2, { n: 0, sure: true }]);
  });

  it("burns her with the Cinders in her hand as every fight does", () => {
    const s = edit(night([]), (es) => void es.enc.piles.hand.push({ uid: createCard(es.run, CINDER, 0, "encounter", gainPlace(es.state)), paired: false }), game);
    expect(s.run.hp - end(s).state.run.hp).toBeGreaterThan(night([]).run.hp - end(night([])).state.run.hp);
  });

  it("leaves Coal Scuttle what it counts: the energy hits, and is kept all the same", () => {
    const s = under(1, [], { fittings: ["coal_scuttle"], energy: 2 });
    expect(energy(end(s).state)).toBe(5);
  });

  it("ends with him: the next fight keeps nothing", () => {
    const s = under(1, ["headbutt"], { foeHp: 1 });
    expect(end(s, HIGHBALL).said.won).toBe(true);
  });
});

describe("each card she keeps is more on his hit", () => {
  /** The number over his head as the turn stands. */
  const sign = (s: GameState): number => {
    const { screen } = observe(game, s);
    return screen.view === "encounter" ? screen.enemies[0]!.intent!.parts.flatMap((p) => (p.part === "hit" ? [p.perHit] : []))[0]! : 0;
  };
  /** Her hand with that many Headbutts in it, under one of his moons. */
  const hand = (turns: number, n: number): GameState => under(turns, ["brace"], { hand: Array.from({ length: n }, () => "headbutt" as const), energy: 6 });

  it("4 for each, under every moon, and the number over his head has them in it before the turn ends", () => {
    // His Strength by then.
    const plain = [BITE, SHADOW + GROWS, HIGH + 2 * GROWS];
    for (const [turns, base] of plain.entries())
      for (const n of [0, 1, 4, 10]) {
        const s = hand(turns, n);
        expect([sign(s), hits(end(s))], `moon ${turns}, ${n} kept`).toEqual([base + n * KEPT, [base + n * KEPT]]);
      }
  });

  it("one played is 4 less at once, and so is one coupled as the turn ends, whatever the lever does", () => {
    const s = hand(1, 4);
    const played = playsAsSaid(game, s, plays(s, "headbutt"));
    expect(sign(s) - sign(played)).toBe(KEPT);
    const [a, b] = held(played);
    for (const lever of ["", HIGHBALL, WIDE]) {
      const all = [played, played, played].map((x, i) => hits(end(x, `${[`${a}@2`, `${b}@3`].slice(0, i).join(",")}${lever}`))[0]!);
      expect(all, `the lever at "${lever}"`).toEqual([3, 2, 1].map((n) => SHADOW + GROWS + n * KEPT));
    }
  });

  it("a card a Highball draws comes with the next turn, after his hit, and is none of them", () => {
    // The last is for his bite.
    const s = night(["mail_car", "brace"]);
    const drawn = held(end(s, HIGHBALL).state).length - held(end(s).state).length;
    expect([drawn, hits(end(s)), hits(end(s, HIGHBALL))]).toEqual([1, [BITE], [BITE]]);
  });

  it("a Cinder is none: it burns as her turn ends", () => {
    const s = edit(hand(0, 2), (es) => void es.enc.piles.hand.push({ uid: createCard(es.run, CINDER, 0, "encounter", gainPlace(es.state)), paired: false }), game);
    expect([sign(s), hits(end(s))]).toEqual([BITE + 2 * KEPT, [BITE + 2 * KEPT]]);
  });

  it("the energy she keeps adds nothing", () => {
    expect([0, 9].map((n) => hits(end(night([], { energy: n }))))).toEqual([[BITE], [BITE]]);
  });

  it("the players of our counts read it in the hit that comes", () => {
    const read = (n: number): number => {
      const es = encSim({ state: cloneState(hand(1, n)), log: createLog(false), game });
      return leafOf(es, ctxOf(es, trainOf(es)!)).hits;
    };
    expect([0, 1, 4].map(read)).toEqual([0, 1, 4].map((n) => SHADOW + GROWS + n * KEPT));
  });
});

describe("his three moves", () => {
  it("with no card kept each hits harder than the last, and he grows by 3 Strength and 1 more for each 6 he has", () => {
    let s = night([]);
    const all: number[] = [];
    for (let i = 0; i < 6; i++) {
      const t = end(holding(s, 0));
      all.push(hits(t)[0]!);
      s = t.state;
    }
    expect(all).toEqual([BITE, SHADOW + GROWS, HIGH + 2 * GROWS, BITE + 10, SHADOW + 14, HIGH + 19]);
  });

  it("the bite in the dark is the back carriage's, one coupled this turn too, and Daisy's where there is none", () => {
    const struck = (t: ReturnType<typeof end>): readonly (number | undefined)[] => t.act!.hits.map((h) => h.cars[0]?.flatcar);
    const s = night(["brace", "brace"], { hand: ["brace"] });
    expect([struck(end(s)), struck(end(s, `${held(s)[0]}@3`)), struck(end(night(["brace"]))), struck(end(night([])))]).toEqual([[2], [3], [1], [undefined]]);
    expect(end(night([])).act!.hits[0]!.reached).toBe(BITE);
  });

  it("begins lower on Regular, and a card she keeps adds less", () => {
    const s = night([], { difficulty: "regular" });
    const two = end(s).state;
    expect([him(s).hp, hits(end(s)), hits(end(holding(two, 0))), hits(end(two))]).toEqual([1200, [10], [17 + GROWS], [17 + GROWS + 5 * 3]]);
    expect(signSays(s).join("\n")).toContain("He hits 3 harder for each card you keep.");
  });

  it("ends with the blow that fells him: he does not move after it, and nothing of him comes back", () => {
    const t = end(under(2, ["headbutt"], { foeHp: 2 * CAR }), HIGHBALL);
    expect([t.said.won, t.act, encOf(t.state)]).toEqual([true, undefined, null]);
  });
});

describe("at half his health he puts the light out", () => {
  const HALF = 800;
  /** Her cards in hand, one after the other, on him: his health and what his sign says a hit counts by after each. */
  const playAll = (s: GameState, k: CardKey, n: number) =>
    Array.from({ length: n }).reduce<{ s: GameState; seen: (readonly [number, number | undefined])[] }>((a) => ((x) => ({ s: x, seen: [...a.seen, [him(x).hp, light(x)] as const] }))(playsAsSaid(game, a.s, plays(a.s, k))), { s, seen: [] });
  /** The light and his hit of each turn that is only ended from here on, with no card kept. */
  const nights = (s: GameState, n: number): readonly (readonly [number | undefined, number])[] =>
    Array.from({ length: n }).reduce<{ s: GameState; seen: (readonly [number | undefined, number])[] }>((a) => { const t = end(holding(a.s, 0)); return { s: t.state, seen: [...a.seen, [light(a.s), hits(t)[0]!]] }; }, { s, seen: [] }).seen;
  const three = { hand: ["headbutt", "headbutt", "headbutt"] as const };

  it("a hit that would take him past it leaves him at it, whatever it counts, and nothing more hurts him that turn", () => {
    // Half moon and full, his health so much over half: the hit that comes to it and the one that goes past it.
    for (const [turns, over, seen] of [
      [1, BUTT, [[HALF, 0], [HALF, 0], [HALF, 0]]],
      [1, BUTT + 1, [[HALF + 1, 1], [HALF, 0], [HALF, 0]]],
      [2, 1, [[HALF, 0], [HALF, 0], [HALF, 0]]],
      [2, 2 * BUTT + 5, [[HALF + 5, 2], [HALF, 0], [HALF, 0]]],
      [0, 1, [[HALF + 1, 0], [HALF + 1, 0], [HALF + 1, 0]]],
    ] as const)
      expect(playAll(under(turns, [], { ...three, foeHp: HALF + over }), "headbutt", 3).seen, `moon ${turns}, ${over} over half`).toEqual(seen);
    // Flagged makes more of a hit, and no more of this one.
    const flagged = edit(under(2, [], { ...three, foeHp: HALF + 14 }), (es) => void (es.enc.enemies[0]!.statuses["exposed" as never] = 2 as never), game);
    expect(playAll(flagged, "headbutt", 2).seen).toEqual([[HALF, 0], [HALF, 0]]);
  });

  it("makes the move he showed, and then begins his night again: dark, half and full", () => {
    // His Strength by turn 2 and 3, and what each move brings him after that.
    for (const [turns, shown] of [[1, SHADOW + GROWS], [2, HIGH + 2 * GROWS]] as const) {
      const s = playAll(under(turns, [], { ...three, foeHp: HALF + 1 }), "headbutt", 1).s;
      const seen = nights(s, 5);
      expect([seen.map(([l]) => l), seen[0]![1]], `moon ${turns}`).toEqual([[0, 0, 1, 2, 0], shown]);
      const [, bite, shadow, high] = seen.map(([, n]) => n);
      expect([bite! < shown, shadow! > bite!, high! > shadow!]).toEqual([true, true, true]);
    }
  });

  // Regression (a stranger's look, 2026-12-24): END TURN and the Highball both promised half his health, and the pass after
  // END TURN bought two dark turns, the second with a full hand and nothing to do, where the Highball bought one.
  it("does it in whatever part of a turn's end takes him there, for one dark turn, and the page says so at each notch before it is pulled", () => {
    const cars = ["headbutt", "headbutt", "headbutt", "brace"] as const;
    // Under the half moon the lever's pass deals him 2 a carriage; under the full one, which the next turn opens with, 4.
    for (const [lever, over] of [["", 5], [HIGHBALL, 3], [HIGHBALL, 3 * CAR + 5], [WIDE, 7], [WIDE, 2 * 3 * CAR + 5]] as const) {
      const s = under(1, cars, { foeHp: HALF + over });
      const t = end(s, lever);
      expect([t.said.foes[String(him(s).uid)]!.n, him(t.state).hp], `the lever at "${lever}", ${over} over half`).toEqual([HALF, HALF]);
      // Put out before his move, the next turn has his first. Put out by the pass that opens it, it has his great blow all the same. It is the dark one either way, and half moon and full come after it.
      const byPull = over <= 7 && lever !== "";
      const seen = nights(t.state, 4);
      expect([seen.map(([l]) => l), seen[0]![1] > HIGH], `the lever at "${lever}", ${over} over half`).toEqual([[0, 1, 2, 0], !byPull]);
      expect(seen[1]![1], `the half moon's move at "${lever}", ${over} over half`).toBeLessThan(seen[2]![1]);
    }
  });

  it("a burn-up and a Cinder that come after find him in the dark", () => {
    // Lit a turn ago, they burn up as this one ends: the first of them takes him to half.
    const wide = end(under(1, ["headbutt", "headbutt"]), WIDE).state;
    const s = edit(holding(wide, 0), (es) => void (es.enc.enemies[0]!.hp = HALF + 1), game);
    const t = end(s);
    expect([t.said.fire?.gone.length, him(t.state).hp, light(t.state)]).toEqual([2, HALF, 0]);
  });

  it("does it once: under his second night a hit counts as the light says, and he falls", () => {
    const dark = end(holding(playAll(under(2, [], { ...three, foeHp: HALF + 1 }), "headbutt", 1).s, 0)).state;
    const half = edit(end(dark).state, (es) => void Object.assign(es.enc.piles, { hand: encOf(under(1, [], three))!.piles.hand, window: [] }), game);
    expect([light(half), playAll(half, "headbutt", 2).seen]).toEqual([1, [[HALF - BUTT, 1], [HALF - 2 * BUTT, 1]]]);
    expect(end(under(1, ["headbutt"], { foeHp: 1 }), HIGHBALL).said.won).toBe(true);
  });

  it("is at half of what he starts with on Regular too", () => {
    const s = under(1, [], { ...three, difficulty: "regular", foeHp: 601 });
    expect(playAll(s, "headbutt", 2).seen).toEqual([[600, 0], [600, 0]]);
  });

  it("is said on his sign until he has done it, as he does it, and no more", () => {
    const s = under(2, [], { ...three, foeHp: HALF + 1 });
    const said = (x: GameState): string => signSays(x).join("\n");
    expect(said(s)).toContain("At half his health he puts the moon out.");
    const out = playAll(s, "headbutt", 1).s;
    expect(said(out)).toMatch(/^He put the moon out: nothing more can hurt him this turn\./);
    expect([said(out), said(end(out).state)].filter((x) => x.includes("At half his health"))).toEqual([]);
  });

  it("the players of our counts know that a full moon takes no more of him than to half", () => {
    const worth = (foeHp: number): number => {
      const es = encSim({ state: cloneState(under(0, ["headbutt", "headbutt", "headbutt"], { foeHp })), log: createLog(false), game });
      return trainValue(es, trainOf(es)!, 1);
    };
    // One point over half, the half moon to come takes that and no more, and half moon it is again where the full one would be.
    expect(worth(HALF + 1)).toBeLessThan(worth(HALF));
  });
});

describe("a fight of any length has to do with it", () => {
  // 2026-12-24: what is a boss's own is seen by turn 2, and a train that ends him in three turns has had to do with it once.
  it("a train that could fell him on turn 1 can't, and one that fells him by turn 3 has kept its energy over the dark", () => {
    const s = night(["headbutt", "headbutt", "brace"], { hand: ["headbutt"], foeHp: 14 });
    const first = end(playsAsSaid(game, s, plays(s, "headbutt")), HIGHBALL);
    // What the next turn opens with counts once, under the half moon.
    expect([him(first.state).hp, hits(first)]).toEqual([14 - 2 * CAR, [BITE]]);
    const slow = end(night([])).state;
    expect([light(slow), energy(slow)]).toEqual([1, 6]);
  });
});

describe("what his sign says", () => {
  it("is the moon as it stands and the one that comes, and what she keeps", () => {
    const s = night([]);
    expect([0, 1, 2].map((n) => signSays(later(s, n)).join("\n").split("\n")[0])).toEqual([
      "The moon is dark: nothing can hurt him this turn. Next turn it is half full.",
      "Half moon: he takes your damage as it is. Next turn it is full, and he takes double.",
      "Full moon: he takes double damage. Next turn it is dark, and nothing can hurt him.",
    ]);
    expect(signSays(s).join("\n")).toContain("You keep the energy and the cards you don't use for your next turn. He hits 4 harder for each card you keep.");
  });

  // Regression (found beside the cord, 2026-12-24): made to do his move again, he keeps its moon, and his sign said the next one.
  it("is the same moon again where a Déjà Moo has him do his move again, his cord pulled or not", () => {
    for (const [turns, foeHp, comes, next] of [[0, 1600, 0, "dark, and nothing can hurt him"], [2, 1600, 2, "full, and he takes double"], [2, 801, 2, "full, and he takes double"]] as const) {
      const s = under(turns, [], { hand: ["deja_moo", "headbutt"], foeHp });
      const twice = playsAsSaid(game, s, plays(s, "deja_moo"));
      const out = playsAsSaid(game, twice, plays(twice, "headbutt"));
      expect([signSays(out).join("\n"), light(end(out).state)], `moon ${turns}, ${foeHp} health`).toEqual([expect.stringContaining(`Next turn it is ${next}.`), comes]);
    }
  });
});
