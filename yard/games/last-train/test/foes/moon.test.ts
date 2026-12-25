// The Devil in the moon (content/foes/act3.ts `devil_moon`, mechanics/train/foe-words/moon.ts): dark, half, full, a turn
// each, and what hits him counts nothing, once and twice; what she does not use, energy and cards, she keeps, and he hits
// harder for each card; and at half his health he puts the light out, and his night begins again. Every end of a turn here is held to what the page said before it (helpers/ahead.ts), at the notch it
// is made at.

import { describe, expect, it } from "vitest";
import type { Difficulty, GameState } from "../../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { card, fight, fitting } from "../../content/keys.ts";
import type { CardKey, FittingKey } from "../../content/keys.ts";
import { givenBy, turnAhead } from "../../mechanics/train/forecast.ts";
import { asNow } from "../../mechanics/train/foe-words/table.ts";
import { ctxOf, trainIn as trainOf } from "../../mechanics/train/port.ts";
import type { FoeData } from "../../mechanics/types.ts";
import { at } from "../../mechanics/types.ts";
import { fightStart } from "../../players/record.ts";
import { encOf, endsAsSaid } from "../helpers/ahead.ts";
import { act, edit, trainIn } from "../helpers/train-fixture.ts";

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
const him = (s: GameState) => encOf(s)!.enemies[0]!;
const hits = (t: ReturnType<typeof end>): number[] => t.act?.hits.map((h) => h.amount) ?? [];
/** What he has of his own as the page shows it now. */
const own = (s: GameState): FoeData => {
  const es = encSim({ state: cloneState(s), log: createLog(false), game });
  return asNow(ctxOf(es, trainOf(es)!), "devil_moon", him(s).uid as number)!;
};
/** What a hit on him counts by, as his sign says it. */
const light = (s: GameState): number | undefined => own(s).moon?.now;
const energy = (s: GameState): number => encOf(s)!.player.energy;
/** The same turn with only so many of those cards in her hand. */
const holding = (s: GameState, n: number): GameState => edit(s, (es) => void es.enc.piles.hand.splice(n), game);
const held = (s: GameState): readonly number[] => encOf(s)!.piles.hand.map((h) => h.uid as number);
/** Turn 1, 2 or 3 of his: a dark one, a half and a full. */
const under = (turns: number, cars: readonly CardKey[], set: Set = {}): GameState => night(cars, { ...set, turns });

describe("what she does not use, she keeps", () => {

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
});

describe("at half his health he puts the light out", () => {
  const HALF = 800;
  /** The light and his hit of each turn that is only ended from here on, with no card kept. */
  const nights = (s: GameState, n: number): readonly (readonly [number | undefined, number])[] =>
    Array.from({ length: n }).reduce<{ s: GameState; seen: (readonly [number | undefined, number])[] }>((a) => { const t = end(holding(a.s, 0)); return { s: t.state, seen: [...a.seen, [light(a.s), hits(t)[0]!]] }; }, { s, seen: [] }).seen;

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
});
