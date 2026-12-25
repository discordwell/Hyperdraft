// The Riverboat Queen (content/foes/act1.ts, mechanics/train/foe-words/bets.ts): she bets each turn on the damage she will
// take, and from two thirds of her health on the Block it will meet. Met, she loses as much and hits nobody; not met, she hits for
// it. Every end of a turn here is held to what the page said before it (helpers/ahead.ts), at the notch it is made at.

import { describe, expect, it } from "vitest";
import type { Difficulty, GameState } from "../../../../packages/core/src/index.ts";
import { bossCase, legalActions, newRun, NEW_PROFILE, observe, panelsOf, profileAfterRun, seed } from "../../../../packages/core/src/index.ts";
import { HARD, RATTLED } from "../../content/foes.ts";
import { game } from "../../content/index.ts";
import type { CardKey, FittingKey } from "../../content/keys.ts";
import { FOE_KEYS, card, fight, fitting } from "../../content/keys.ts";
import { givenBy } from "../../mechanics/train/forecast.ts";
import { changesAt } from "../../mechanics/train/foe-words/bets.ts";
import type { TrainView } from "../../mechanics/train/view.ts";
import { ASH, TRAIN, at } from "../../mechanics/types.ts";
import { fightStart } from "../../players/record.ts";
import { encOf, endsAsSaid, playsAsSaid } from "../helpers-old/ahead.ts";
import { edit } from "../helpers-old/train-fixture.ts";

type Set = { readonly cars?: readonly CardKey[]; readonly hand?: readonly CardKey[]; readonly hp?: number; readonly block?: number; readonly difficulty?: Difficulty; readonly fittings?: readonly FittingKey[] };
/** What she has, bets first and starts each new bet above the last by, on Hard. */
const { hp: HP, data: { bets } } = HARD.riverboat_queen;
const { first: BET, step: STEP } = bets!;
/** The health she changes the game at. */
const THERE = changesAt(HP);
const LEVERS = ["", ":hb", ":wo"] as const;

/** Her fight as it opens, with a deck of Braces: `cars` coupled, a hand, and the health she has left, the rest dealt to her this turn. */
function river({ cars = [], hand = [], hp, block = 0, difficulty = "hard", fittings = [] }: Set = {}): GameState {
  const deck = [...hand, ...cars, ...Array.from({ length: 24 }, () => "brace" as const)];
  const s = fightStart(game, { caseId: fight("a1_queen"), deck: deck.map((c) => ({ card: card(c), tier: 0 })), hp: 900, maxHp: 900, flatcars: 6, seed: 1, difficulty, relics: fittings.map(fitting) });
  return edit(s, (es, t) => {
    const all = Object.values(es.run.deck).map((c) => c.uid);
    const [held, on, rest] = [all.slice(0, hand.length), all.slice(hand.length, hand.length + cars.length), all.slice(hand.length + cars.length)];
    Object.assign(es.enc.piles, { hand: held.map((uid) => ({ ...es.enc.piles.hand[0], uid })), exhausted: [...on], discard: [], unseen: [], window: rest });
    t.cars = Object.fromEntries(on.map((uid, i) => [at(i + 1), uid]));
    t.order = [...on];
    es.enc.player.block = block;
    es.enc.player.energy = 9;
    if (hp !== undefined) es.enc.enemies[0]!.hp = hp;
  }, game);
}

/** Takes this much more health off her, as damage does. */
const deal = (s: GameState, n: number): GameState => edit(s, (es) => void (es.enc.enemies[0]!.hp -= n), game);

const her = (s: GameState) => encOf(s)!.enemies[0]!;
const screen = (s: GameState) => {
  const v = observe(game, s).screen;
  if (v.view !== "encounter") throw new Error("the fight is over");
  return v;
};
/** Her bet as the page has it, without whose it is and which of them. */
const bet = (s: GameState) => {
  const { foe, nth: _nth, ...b } = (screen(s).mech![TRAIN] as unknown as TrainView).bets[0]!;
  expect(foe).toBe(her(s).uid);
  return b;
};
const end = (s: GameState, lever: string = "") => {
  const { said, state } = endsAsSaid(game, s, lever);
  return { said, state, act: said.acts[0], hits: said.acts.flatMap((a) => a.hits.map((h) => h.amount)) };
};
const all = (n: number, c: CardKey): CardKey[] => Array.from({ length: n }, () => c);

describe("a bet that is met", () => {
  it("costs her as much health again, no hit lands, and the next bet is double", () => {
    const s = river({ hp: HP - BET });
    expect(bet(s)).toEqual({ on: "damage", n: BET, chips: 1, count: BET, met: { on: "damage", n: 2 * BET }, missed: BET + STEP, last: false, turns: null, waits: false });
    const { act, hits, state } = end(s);
    expect([act!.bet, hits]).toMatchObject([{ foe: act!.foe, ...bet(s) }, []]);
    expect([her(state).hp, state.run.hp]).toEqual([HP - 2 * BET, 900]);
    expect(bet(state)).toEqual({ on: "damage", n: 2 * BET, chips: 2, count: 0, met: { on: "damage", n: 4 * BET }, missed: BET + STEP, last: false, turns: null, waits: false });
  });

  it("doubles each time", () => {
    let s = river();
    for (const n of [BET, 2 * BET]) {
      expect(bet(s).n).toBe(n);
      s = end(deal(s, n)).state;
    }
    expect([bet(s).n, her(s).hp]).toEqual([4 * BET, HP - 2 * 3 * BET]);
  });

  it("can cost her the last she has: she falls in her own move, and nothing hits", () => {
    const left = (hp: number): GameState => edit(river(), (es, t) => {
      const e = es.enc.enemies[0]!;
      e.hp = hp;
      t.fight.notes[`betMark:${e.uid}`] = hp + BET;
    }, game);
    const last = end(left(BET));
    expect([last.said.won, last.hits, encOf(last.state)?.outcome ?? "victory"]).toEqual([true, [], "victory"]);
    expect(end(left(BET + 1)).said.won).toBe(false);
  });
});

describe("a bet that is not met", () => {
  it("lands once for the bet, one short of it too, and she starts again a step above her last start", () => {
    const { act, hits, state } = end(river({ hp: HP - BET + 1 }));
    expect([act!.bet, hits]).toMatchObject([{ foe: act!.foe, on: "damage", n: BET, chips: 1, count: BET - 1, met: { on: "damage", n: 2 * BET }, missed: BET + STEP, last: false, turns: null, waits: false }, [BET]]);
    expect([her(state).hp, state.run.hp]).toEqual([HP - BET + 1, 900 - BET]);
    expect(bet(state)).toEqual({ on: "damage", n: BET + STEP, chips: 1, count: 0, met: { on: "damage", n: 2 * (BET + STEP) }, missed: BET + 2 * STEP, last: false, turns: null, waits: false });
    expect(bet(end(end(state).state).state).n).toBe(BET + 3 * STEP);
  });

  it("goes back to her starts from where she had doubled", () => {
    const up = end(deal(river(), BET)).state;
    expect(bet(up)).toMatchObject({ n: 2 * BET, chips: 2, missed: BET + STEP });
    const { hits, state } = end(deal(up, 2 * BET - 1));
    expect([hits, bet(state).n]).toEqual([[2 * BET], BET + STEP]);
  });

  it("is an ordinary hit: Block takes it, and Rattled takes a quarter off it and nothing off the bet", () => {
    expect(end(river({ block: 6 })).state.run.hp).toBe(900 - (BET - 6));
    const rattled = edit(river(), (es) => void Object.assign(es.enc.enemies[0]!.statuses, { [RATTLED]: 2 }), game);
    expect([bet(rattled).n, end(rattled).hits]).toEqual([BET, [Math.floor(0.75 * BET)]]);
  });
});

describe("what counts", () => {
  it("is what the lever's pass deals, at each notch, and what a laid card and a card played deal", () => {
    const s = river({ cars: all(3, "headbutt") });
    const at3 = LEVERS.map((l) => end(s, l));
    // Three carriages of 2: a Highball's pass deals 6, and Wide open's twice that, before what burns up later.
    expect(at3.map((x) => x.act!.bet!.count)).toEqual([0, 6, 12]);
    expect(at3.map((x) => x.hits)).toEqual([[BET], [BET], []]);
    const held = river({ cars: all(3, "headbutt"), hand: ["headbutt"] });
    const played = playsAsSaid(game, held, legalActions(game, held).find((l) => l.key.startsWith("play:"))!.key);
    expect(bet(played).count).toBe(6);
    expect(LEVERS.map((l) => end(played, l).hits)).toEqual([[BET], [], []]);
  });

  it("is the opening pass of the turn too, from the first turn on", () => {
    const { state } = end(river({ cars: all(6, "headbutt") }));
    expect(bet(state)).toMatchObject({ n: BET + STEP, count: 12 });
    expect(end(state).hits).toEqual([]);
  });

  it("is not what she pays, and what answers her hit counts for the next bet", () => {
    expect(bet(end(river({ hp: HP - 2 * BET })).state)).toMatchObject({ n: 2 * BET, count: 0 });
    const s = river({ hand: ["barbed_wire"] });
    const wired = playsAsSaid(game, s, legalActions(game, s).find((l) => l.key.startsWith("play:"))!.key);
    expect(bet(end(wired).state)).toMatchObject({ n: BET + STEP, count: 4 });
  });

  it("is not a hit's own number: more damage than she has health is as much as she has", () => {
    // Nothing is left of her to bet.
    const s = river({ cars: all(3, "headbutt"), hp: 5 });
    expect([end(s, ":hb").said.won, end(s, ":hb").hits]).toEqual([true, []]);
  });
});

describe("her second game, at two thirds of her health", () => {
  const BUTT = 6;
  /** Her fight with this much health left her and so much of it dealt to her this turn. */
  const down = (hp: number, dealt: number, more: Set = {}): GameState => edit(river({ hp, ...more }), (es, t) => void (t.fight.notes[`betMark:${es.enc.enemies[0]!.uid}`] = hp + dealt), game);
  const play = (s: GameState): GameState => playsAsSaid(game, s, legalActions(game, s).find((l) => l.key.startsWith("play:"))!.key);
  /** On Block, from her first start there. */
  const second = (more: Set = {}): GameState => end(down(THERE - 1, BET, more)).state;
  const SECOND = BET + STEP;

  it("starts the moment damage has taken her there with the bet not met: that is off, and she bets on Block, a step above her last start", () => {
    const before = down(THERE + BUTT, 1, { hand: ["headbutt"], block: 7 });
    expect(bet(before)).toEqual({ on: "damage", n: BET, chips: 1, count: 1, met: { on: "block", n: SECOND }, missed: SECOND, last: false, turns: BUTT, waits: false });
    const s = play(before);
    expect([her(s).hp, bet(s)]).toEqual([THERE, { on: "block", n: SECOND, chips: 1, count: 7, met: { on: "block", n: 2 * SECOND }, missed: SECOND + STEP, last: false, turns: null, waits: false }]);
    // One more than that, and nothing has changed.
    expect(bet(play(down(THERE + BUTT + 1, 1, { hand: ["headbutt"] })))).toMatchObject({ on: "damage", n: BET, count: 1 + BUTT, turns: 1 });
  });

  it("does not take a bet off that is met: she pays that as she moves, and then starts it", () => {
    const s = play(down(THERE + BUTT, BET - BUTT, { hand: ["headbutt"] }));
    expect([her(s).hp, bet(s)]).toMatchObject([THERE, { on: "damage", n: BET, count: BET, met: { on: "block", n: SECOND }, turns: 0 }]);
    const { hits, state } = end(s);
    expect([hits, her(state).hp, bet(state)]).toMatchObject([[], THERE - BET, { on: "block", n: SECOND, chips: 1 }]);
  });

  // Regression (a reader who knew nothing of her, 2026-12-24): "bets 40 next", and then a bet of 12 on Block lay there.
  it("starts as what she pays takes her there, and no sooner, and what she bets next is told before it", () => {
    for (const [hp, next] of [[THERE + BET, { on: "block", n: SECOND }], [THERE + BET + 1, { on: "damage", n: 2 * BET }]] as const) {
      const s = down(hp, BET);
      expect([bet(s).met, bet(end(s).state)]).toMatchObject([next, next]);
      // The same with the bet still to be met, from as much more health.
      expect(bet(down(hp + BET, 0)).met).toEqual(next);
    }
  });

  // Regression (a reader who knew nothing of her, 2026-12-24): a Highball brought her to it, the Block that stood met the bet
  // she had made in that same pass, and the next turn opened on 24 where the page had said 12.
  it("starts in the lever's pass too: she does nothing that turn, whatever Block there is, and the same bet is counted as the next turn ends", () => {
    for (const block of [0, SECOND]) {
      const s = down(THERE + 1, 0, { cars: ["headbutt"], block });
      const [plain, ...pulled] = LEVERS.map((l) => end(s, l));
      expect([plain!.act!.bet, plain!.hits]).toMatchObject([{ on: "damage", n: BET, waits: false }, [BET]]);
      for (const { act, hits, said, state } of pulled) {
        expect([act!.bet, hits, state.run.hp]).toMatchObject([{ on: "block", n: SECOND, waits: true }, [], s.run.hp]);
        // Nothing but the train has taken health off her: the pass, and the one that opens the next turn.
        expect(her(state).hp).toBe(said.foes[String(her(s).uid)]!.n);
        expect(bet(state)).toMatchObject({ on: "block", n: SECOND, chips: 1, waits: false });
        const met = edit(state, (es) => void (es.enc.player.block = SECOND), game);
        expect([bet(end(met).state).n, bet(end(state).state).n]).toEqual([2 * SECOND, SECOND + STEP]);
      }
    }
  });

  it("costs her as much health where that much Block stands as she moves, no hit lands, and she doubles", () => {
    const s = edit(second(), (es) => void (es.enc.player.block = SECOND), game);
    const was = her(s).hp;
    const { hits, state } = end(s);
    expect([hits, her(state).hp, state.run.hp]).toEqual([[], was - SECOND, s.run.hp]);
    expect(bet(state)).toMatchObject({ on: "block", n: 2 * SECOND, chips: 2, missed: SECOND + STEP });
  });

  it("lands for the bet where 1 Block is lacking, which that Block takes its part of, and starts again a step up", () => {
    const s = edit(second(), (es) => void (es.enc.player.block = SECOND - 1), game);
    const was = her(s).hp;
    const { hits, state } = end(s);
    expect([hits, her(state).hp, s.run.hp - state.run.hp]).toEqual([[SECOND], was, 1]);
    expect(bet(state)).toMatchObject({ on: "block", n: SECOND + STEP, chips: 1 });
  });

  it("counts the Block the lever's pass gives, at each notch", () => {
    const s = second({ cars: all(2, "brace") });
    const at3 = LEVERS.map((l) => end(edit(s, (es) => void (es.enc.player.block = 0), game), l));
    const [plain, highball, wide] = at3.map((x) => x.act!.bet!.count) as [number, number, number];
    expect([plain, highball > 0, wide]).toEqual([0, true, 2 * highball]);
  });

  it("can cost her the last she has", () => {
    const last = (hp: number) => end(edit(second(), (es) => { es.enc.enemies[0]!.hp = hp; es.enc.player.block = SECOND; }, game)).said.won;
    expect([last(SECOND), last(SECOND + 1)]).toEqual([true, false]);
  });
});

describe("her plate", () => {
  /** The hit her intent shows now, or null. */
  const shows = (s: GameState): number | null => {
    const parts = screen(s).enemies[0]!.intent!.parts;
    expect(parts).toHaveLength(1);
    return parts[0]!.part === "hit" ? parts[0]!.perHit : null;
  };
  it("shows the hit while the bet is short, none once it is met, and says both ways in words", () => {
    expect([shows(river()), shows(river({ hp: HP - BET + 1 })), shows(river({ hp: HP - BET }))]).toEqual([BET, BET, null]);
    const text = (s: GameState): string => screen(s).enemies[0]!.intent!.text;
    expect(text(river())).toContain(`bets ${BET}. Deal her ${BET} damage this turn, and she loses ${BET} more and doesn't hit you; deal less, and she hits you for ${BET}`);
    expect(text(end(river()).state)).toContain(`bets ${BET + STEP}.`);
    const n = BET + STEP;
    expect(text(end(river({ hp: THERE - 1 })).state)).toContain(`bets ${n}. Have ${n} Block as your turn ends, and she loses ${n} health and doesn't hit you; have less, and she hits you for ${n}`);
  });

  // Regression (a player's look, 2026-12-24): with Clinker's Cap, which asks whether a Cinder is drawn, and the ash pan going
  // into the draw pile with the next hand, Daisy's health was "?" on the turn a bet of 40 stood, though nothing on the train
  // could heal her or cost her any.
  it("leaves no doubt of what she leaves Daisy, whatever is drawn after her move", () => {
    const s = edit(river({ cars: all(3, "headbutt"), fittings: ["clinkers_cap"] }), ({ enc: { piles, mech } }) => {
      piles.discard = piles.window.splice(2);
      mech![ASH] = { pan: 3, thrown: 3 } as never;
    }, game);
    const ends = LEVERS.map((l) => end(s, l));
    expect(ends.map(({ said }) => said.daisy)).toEqual(ends.map(({ state }) => expect.objectContaining({ n: state.run.hp, sure: true })));
  });

  it("is told on a notch by the damage she counts, and not by what comes after her move", () => {
    // Regression (a player's look, 2026-12-24): 10 of 40 dealt and Wide open at 30, a third of which came with the next turn's pass.
    const s = river({ cars: all(3, "headbutt"), hp: HP - 1 });
    for (const l of [":hb", ":wo"]) {
      const { said, act } = end(s, l);
      expect([l, givenBy(said, "foes").damage]).toEqual([l, { n: act!.bet!.count - 1, sure: true }]);
      expect(givenBy(said).damage.n).toBeGreaterThan(act!.bet!.count - 1);
    }
  });

  it("bets less at first on Regular than on Hard, where it is what her move is written with", () => {
    expect([bet(river({ difficulty: "regular" })).n, bet(river()).n]).toEqual([9, 10]);
    for (const k of FOE_KEYS) {
      const { data, cycle } = HARD[k];
      const said = cycle.flatMap((m) => m.does).flatMap((d) => ("train" in d && d.train === "bet" ? [d.n] : []));
      expect([k, said]).toEqual([k, data.bets === undefined ? [] : [data.bets.first]]);
    }
  });
});

describe("a fight that is over soon, and one sat out", () => {
  // 2026-12-24: a train that ends the fight in three turns has had to do with what is the boss's own.
  it("has settled both her games by the time a train that deals 50 a turn has won, the first before its second turn", () => {
    let s = river();
    const settled: unknown[] = [];
    while (her(s).hp > 50) {
      const { state, act } = end(deal(s, 50));
      settled.push([act?.bet?.on, act?.bet?.n]);
      s = state;
    }
    expect(settled).toEqual([["damage", BET], ["damage", 2 * BET], ["block", BET + STEP]]);
  });

  it("hits harder every turn a train that deals her nothing sits behind its Block", () => {
    let s = river();
    const hits: number[] = [];
    for (let i = 0; i < 6; i++) {
      const t = end(s);
      hits.push(...t.hits);
      s = t.state;
    }
    expect(hits).toEqual([10, 12, 14, 16, 19, 22]);
  });
});

describe("her place in the deal", () => {
  it("waits at the end of Act 1 for some and another for the rest, never the same twice running, and the Devil names whichever it is", () => {
    const told = new Map<string, string>();
    const waited: string[] = [];
    let profile = NEW_PROFILE;
    for (let i = 0; i < 24; i++) {
      const s = newRun(game, { seed: seed(i), difficulty: "regular", profile });
      const lines = panelsOf(game, s.run, game.content.map!.scenes!.find((x) => x.id === "a1-mid")!.panels).flatMap((p) => p.lines.map((l) => l.says));
      told.set(bossCase(game, s.run), lines.at(-1)!);
      waited.push(bossCase(game, s.run));
      profile = profileAfterRun(profile, s);
    }
    expect(waited.filter((k, i) => k === waited[i - 1])).toEqual([]);
    // 2026-12-24: the Devil's one plain line for her, as given.
    expect(Object.fromEntries(told)).toEqual({ a1_hangman: "Then I'll send my Hangman Express.", a1_queen: "Then I'll send the Riverboat Queen.", a1_show: "Then I'll send Doctor Sulfur." });
  });
});
