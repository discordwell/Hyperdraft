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
const LEVERS = ["", ":hb", ":wo"] as const;

/** Her fight as it opens, with a deck of Braces: `cars` coupled, a hand, and the health she has left of her 150, the rest dealt to her this turn. */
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
    const s = river({ hp: 142 });
    expect(bet(s)).toEqual({ n: 8, chips: 1, dealt: 8, met: 16, missed: 10, last: false });
    const { act, hits, state } = end(s);
    expect([act!.bet, hits]).toEqual([{ foe: act!.foe, ...bet(s) }, []]);
    expect([her(state).hp, state.run.hp]).toEqual([142 - 8, 900]);
    expect(bet(state)).toEqual({ n: 16, chips: 2, dealt: 0, met: 32, missed: 10, last: false });
  });

  it("doubles each time: 8, 16, 32, 64", () => {
    let s = river();
    for (const n of [8, 16, 32]) {
      expect(bet(s).n).toBe(n);
      s = end(deal(s, n)).state;
    }
    expect([bet(s).n, her(s).hp]).toEqual([64, 150 - 2 * (8 + 16 + 32)]);
  });

  it("can cost her the last she has: she falls in her own move, and nothing hits", () => {
    const left = (hp: number): GameState => edit(river(), (es, t) => {
      const e = es.enc.enemies[0]!;
      e.hp = hp;
      t.fight.notes[`betMark:${e.uid}`] = hp + 8;
    }, game);
    const last = end(left(8));
    expect([last.said.won, last.hits, encOf(last.state)?.outcome ?? "victory"]).toEqual([true, [], "victory"]);
    expect(end(left(9)).said.won).toBe(false);
  });
});

describe("a bet that is not met", () => {
  it("lands once for the bet, one short of it too, and she starts again 2 above her last start", () => {
    const { act, hits, state } = end(river({ hp: 143 }));
    expect([act!.bet, hits]).toEqual([{ foe: act!.foe, n: 8, chips: 1, dealt: 7, met: 16, missed: 10, last: false }, [8]]);
    expect([her(state).hp, state.run.hp]).toEqual([143, 892]);
    expect(bet(state)).toEqual({ n: 10, chips: 1, dealt: 0, met: 20, missed: 12, last: false });
    expect(bet(end(end(state).state).state).n).toBe(14);
  });

  it("goes back to her starts from however high she had doubled", () => {
    const up = end(deal(end(deal(river(), 8)).state, 16)).state;
    expect(bet(up)).toEqual({ n: 32, chips: 4, dealt: 0, met: 64, missed: 10, last: false });
    const { hits, state } = end(deal(up, 31));
    expect([hits, bet(state).n]).toEqual([[32], 10]);
  });

  it("is an ordinary hit: Block takes it, and Rattled takes a quarter off it and nothing off the bet", () => {
    expect(end(river({ block: 6 })).state.run.hp).toBe(900 - 2);
    const rattled = edit(river(), (es) => void Object.assign(es.enc.enemies[0]!.statuses, { [RATTLED]: 2 }), game);
    expect([bet(rattled).n, end(rattled).hits]).toEqual([8, [6]]);
  });
});

describe("what counts", () => {
  it("is what the lever's pass deals, at each notch, and what a laid card and a card played deal", () => {
    const s = river({ cars: all(3, "headbutt") });
    const at3 = LEVERS.map((l) => end(s, l));
    // Three carriages of 2: a Highball's pass deals 6, and Wide open's twice that, before what burns up later.
    expect(at3.map((x) => x.act!.bet!.dealt)).toEqual([0, 6, 12]);
    expect(at3.map((x) => x.hits)).toEqual([[8], [8], []]);
    const held = river({ cars: all(3, "headbutt"), hand: ["headbutt"] });
    const played = playsAsSaid(game, held, legalActions(game, held).find((l) => l.key.startsWith("play:"))!.key);
    expect(bet(played).dealt).toBe(6);
    expect(LEVERS.map((l) => end(played, l).hits)).toEqual([[8], [], []]);
  });

  it("is the opening pass of the turn too, from the first turn on", () => {
    const { state } = end(river({ cars: all(5, "headbutt") }));
    expect(bet(state)).toMatchObject({ n: 10, dealt: 10 });
    expect(end(state).hits).toEqual([]);
  });

  it("is not what she pays, and what answers her hit counts for the next bet", () => {
    expect(bet(end(river({ hp: 100 })).state).dealt).toBe(0);
    const s = river({ hand: ["barbed_wire"] });
    const wired = playsAsSaid(game, s, legalActions(game, s).find((l) => l.key.startsWith("play:"))!.key);
    expect(bet(end(wired).state)).toMatchObject({ n: 10, dealt: 4 });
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
    expect([shows(river()), shows(river({ hp: 143 })), shows(river({ hp: 142 }))]).toEqual([8, 8, null]);
    const text = (s: GameState): string => screen(s).enemies[0]!.intent!.text;
    expect(text(river())).toContain("bets 8. Deal her 8 damage this turn, and she loses 8 more and doesn't hit you; deal less, and she hits you for 8");
    expect(text(end(river()).state)).toContain("bets 10.");
  });

  it("bets 7 first on Regular, 8 on Hard, as her move is written", () => {
    expect([bet(river({ difficulty: "regular" })).n, bet(river()).n]).toEqual([7, 8]);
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
    expect(settled).toEqual([8, 16]);
  });

  it("hits harder every turn a train that deals her nothing sits behind its Block", () => {
    let s = river();
    const hits: number[] = [];
    for (let i = 0; i < 6; i++) {
      const t = end(s);
      hits.push(...t.hits);
      s = t.state;
    }
    expect(hits).toEqual([8, 10, 12, 14, 17, 20]);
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
