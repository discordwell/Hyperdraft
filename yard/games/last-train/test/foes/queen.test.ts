// The Riverboat Queen (content/foes/act1.ts, mechanics/train/foe-words/bets.ts): she bets each turn on the damage she will
// take. Dealt it, she loses as much again and hits nobody; dealt less, she hits for it. Every end of a turn here is held to
// what the page said before it (helpers/ahead.ts), at the notch it is made at.

import { describe, expect, it } from "vitest";
import type { Difficulty, GameState } from "../../../../packages/core/src/index.ts";
import { bossCase, legalActions, newRun, NEW_PROFILE, observe, panelsOf, profileAfterRun, seed } from "../../../../packages/core/src/index.ts";
import { HARD, RATTLED } from "../../content/foes.ts";
import { game } from "../../content/index.ts";
import type { CardKey } from "../../content/keys.ts";
import { FOE_KEYS, card, fight } from "../../content/keys.ts";
import type { TrainView } from "../../mechanics/train/view.ts";
import { TRAIN, at } from "../../mechanics/types.ts";
import { fightStart } from "../../players/record.ts";
import { encOf, endsAsSaid, playsAsSaid } from "../helpers/ahead.ts";
import { edit } from "../helpers/train-fixture.ts";

type Set = { readonly cars?: readonly CardKey[]; readonly hand?: readonly CardKey[]; readonly hp?: number; readonly block?: number; readonly difficulty?: Difficulty };
/** What she has, bets first and starts each new bet above the last by, on Hard. */
const { hp: HP, data: { bets } } = HARD.riverboat_queen;
const { first: BET, step: STEP } = bets!;
const LEVERS = ["", ":hb", ":wo"] as const;

/** Her fight as it opens, with a deck of Braces: `cars` coupled, a hand, and the health she has left, the rest dealt to her this turn. */
function river({ cars = [], hand = [], hp, block = 0, difficulty = "hard" }: Set = {}): GameState {
  const deck = [...hand, ...cars, ...Array.from({ length: 24 }, () => "brace" as const)];
  const s = fightStart(game, { caseId: fight("a1_queen"), deck: deck.map((c) => ({ card: card(c), tier: 0 })), hp: 900, maxHp: 900, flatcars: 6, seed: 1, difficulty });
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
/** Her bet as the page has it, without whose it is. */
const bet = (s: GameState) => {
  const { foe, ...b } = (screen(s).mech![TRAIN] as unknown as TrainView).bets[0]!;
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
    expect(bet(s)).toEqual({ n: BET, chips: 1, dealt: BET, met: 2 * BET, missed: BET + STEP, last: false });
    const { act, hits, state } = end(s);
    expect([act!.bet, hits]).toEqual([{ foe: act!.foe, ...bet(s) }, []]);
    expect([her(state).hp, state.run.hp]).toEqual([HP - 2 * BET, 900]);
    expect(bet(state)).toEqual({ n: 2 * BET, chips: 2, dealt: 0, met: 4 * BET, missed: BET + STEP, last: false });
  });

  it("doubles each time", () => {
    let s = river();
    for (const n of [BET, 2 * BET, 4 * BET]) {
      expect(bet(s).n).toBe(n);
      s = end(deal(s, n)).state;
    }
    expect([bet(s).n, her(s).hp]).toEqual([8 * BET, HP - 2 * 7 * BET]);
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
    expect([act!.bet, hits]).toEqual([{ foe: act!.foe, n: BET, chips: 1, dealt: BET - 1, met: 2 * BET, missed: BET + STEP, last: false }, [BET]]);
    expect([her(state).hp, state.run.hp]).toEqual([HP - BET + 1, 900 - BET]);
    expect(bet(state)).toEqual({ n: BET + STEP, chips: 1, dealt: 0, met: 2 * (BET + STEP), missed: BET + 2 * STEP, last: false });
    expect(bet(end(end(state).state).state).n).toBe(BET + 3 * STEP);
  });

  it("goes back to her starts from however high she had doubled", () => {
    const up = end(deal(end(deal(river(), BET)).state, 2 * BET)).state;
    expect(bet(up)).toEqual({ n: 4 * BET, chips: 4, dealt: 0, met: 8 * BET, missed: BET + STEP, last: false });
    const { hits, state } = end(deal(up, 4 * BET - 1));
    expect([hits, bet(state).n]).toEqual([[4 * BET], BET + STEP]);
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
    expect(at3.map((x) => x.act!.bet!.dealt)).toEqual([0, 6, 12]);
    expect(at3.map((x) => x.hits)).toEqual([[BET], [BET], []]);
    const held = river({ cars: all(3, "headbutt"), hand: ["headbutt"] });
    const played = playsAsSaid(game, held, legalActions(game, held).find((l) => l.key.startsWith("play:"))!.key);
    expect(bet(played).dealt).toBe(6);
    expect(LEVERS.map((l) => end(played, l).hits)).toEqual([[BET], [], []]);
  });

  it("is the opening pass of the turn too, from the first turn on", () => {
    const { state } = end(river({ cars: all(6, "headbutt") }));
    expect(bet(state)).toMatchObject({ n: BET + STEP, dealt: 12 });
    expect(end(state).hits).toEqual([]);
  });

  it("is not what she pays, and what answers her hit counts for the next bet", () => {
    expect(bet(end(river({ hp: 100 })).state).dealt).toBe(0);
    const s = river({ hand: ["barbed_wire"] });
    const wired = playsAsSaid(game, s, legalActions(game, s).find((l) => l.key.startsWith("play:"))!.key);
    expect(bet(end(wired).state)).toMatchObject({ n: BET + STEP, dealt: 4 });
  });

  it("is not a hit's own number: more damage than she has health is as much as she has", () => {
    // Nothing is left of her to bet.
    const s = river({ cars: all(3, "headbutt"), hp: 5 });
    expect([end(s, ":hb").said.won, end(s, ":hb").hits]).toEqual([true, []]);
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
  it("has settled two bets by the time a train that deals 50 a turn has won, the first before its second turn", () => {
    let s = river();
    const settled: (number | undefined)[] = [];
    while (her(s).hp > 50) {
      const { state, act } = end(deal(s, 50));
      settled.push(act?.bet?.n);
      s = state;
    }
    expect(settled).toEqual([BET, 2 * BET]);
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
  it("waits at the end of Act 1 for some and the Hangman Express for the rest, never the same twice running, and the Devil names whichever it is", () => {
    const told = new Map<string, string>();
    const waited: string[] = [];
    let profile = NEW_PROFILE;
    for (let i = 0; i < 16; i++) {
      const s = newRun(game, { seed: seed(i), difficulty: "regular", profile });
      const lines = panelsOf(game, s.run, game.content.map!.scenes!.find((x) => x.id === "a1-mid")!.panels).flatMap((p) => p.lines.map((l) => l.says));
      told.set(bossCase(game, s.run), lines.at(-1)!);
      waited.push(bossCase(game, s.run));
      profile = profileAfterRun(profile, s);
    }
    expect(waited.filter((k, i) => k === waited[i - 1])).toEqual([]);
    // 2026-12-24: the Devil's one plain line for her, as given.
    expect(Object.fromEntries(told)).toEqual({ a1_hangman: "Then I'll send my Hangman Express.", a1_queen: "Then I'll send the Riverboat Queen." });
  });
});
