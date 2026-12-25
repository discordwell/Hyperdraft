// The button that ends the turn in a room one hand long says what the turn's end is there: WALK ON while nobody is awake and
// nothing is in the cage, and that it costs nothing; SHUT THE DOOR as soon as somebody is awake or in there, and what he
// takes home and who still hits (cage.tsx `endWords`; as asked, 2026-12-24). A stranger asked whether such a room has to be
// done in one turn, and whether one just walks by if one wakes nobody: both, and the page said neither.

import { describe, expect, it } from "vitest";
import type { CaseId, GameState } from "../../../../packages/core/src/index.ts";
import { observe, step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { ONE_HAND, pieceCaseId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { SHUT_DOOR_WORDS, WALK_ON_WORDS, endWords, hitOnly, walksFree } from "../cage.tsx";
import type { EndOffer } from "../shape.tsx";
import { turnOf } from "../turn.tsx";

const DECK = ["surprise", "surprise", "put_up_bars", "hello", "duck", "surprise", "put_up_bars", "surprise"] as const;
/** A room as he walks in, not the run's first fight, which opens the lockers after it. */
const dealt = (id: CaseId, n: number): GameState => {
  const s = encounterState(game, { caseId: id, difficulty: "regular", soured: false, deck: DECK.map((k) => ({ card: kindId(k), upgraded: false })), relics: [], flags: [], hp: 70 }, n);
  s.run.closed.push(pieceCaseId({ key: "lockers" }));
  return s;
};
const after = (s: GameState, action: Parameters<typeof step>[2]): GameState => {
  const r = step(game, s, action);
  if (!r.ok) throw new Error(r.rejected.reason);
  return r.state;
};
const pressOf = (ends: readonly EndOffer[] | undefined): EndOffer => ends!.find((o) => o.payload === "press")!;

/** Every room, as dealt and after each card of a few hands played through, a different play first in each. */
const STATES: readonly (readonly [string, GameState])[] = ONE_HAND.flat().flatMap((id) =>
  [1, 2, 3].flatMap((n) => {
    const out: (readonly [string, GameState])[] = [];
    let s = dealt(id, n);
    for (let i = 0; s.screen.screen === "encounter"; i++) {
      out.push([`${id} ${n}.${i}`, s]);
      const plays = observe(game, s).legal.filter((l) => l.action.t === "play");
      if (plays.length === 0) break;
      s = after(s, plays[(i * 5 + n) % plays.length]!.action);
    }
    return out;
  }),
);

/** What a won room gave: its prize money, and how many choices it opened. */
function given(before: GameState, s: GameState): { readonly money: number; readonly choices: number } {
  const { screen } = s;
  const rewards = screen.screen === "reward" ? screen : screen.screen === "study" ? screen.then : undefined;
  return { money: s.run.gold - before.run.gold, choices: (screen.screen === "study" ? 1 : 0) + (rewards?.queue ?? []).length + (rewards?.later ?? []).length };
}

describe("the end of the turn in a room one hand long", () => {
  it("walks on only while nobody is awake and nothing is in the cage, and says so in its name", () => {
    const seen = new Set<string>();
    for (const [at, s] of STATES) {
      const turn = turnOf(game, s)!, o = pressOf(turn.ends);
      // In the cage as the door will judge it: one may walk in by itself as the turn ends.
      const inside = turn.cage.door.then?.inside ?? turn.cage.things.filter((x) => x.inCage).map((x) => x.uid);
      const still = inside.length === 0 && turn.cage.things.every((x) => turn.cage.oneHand!.asleep.includes(x.uid));
      expect([at, endWords(o)]).toEqual([at, still ? WALK_ON_WORDS : SHUT_DOOR_WORDS]);
      expect([at, o.name === "Walk on", o.name.startsWith("Shut the door")]).toEqual([at, still, !still]);
      seen.add(`${endWords(o)} ${o.does}`);
    }
    expect([...seen].sort()).toEqual([`${SHUT_DOOR_WORDS} burst`, `${SHUT_DOOR_WORDS} none`, `${SHUT_DOOR_WORDS} shut`, `${WALK_ON_WORDS} none`]);
  });

  it("takes home what stands under it, and costs him what stands there, as the press then does", () => {
    let paid = 0, hit = 0;
    for (const [at, s] of STATES)
      for (const o of turnOf(game, s)!.ends) {
        const then = after(s, { t: "endTurn", payload: o.payload }), pays = o.oneHand!.pays;
        const { money, choices } = given(s, then);
        expect([at, o.payload, money, choices]).toEqual([at, o.payload, pays.reduce((n, r) => n + (r.pays === "money" ? r.n! : 0), 0), pays.filter((r) => r.pays !== "money").length]);
        expect([at, o.payload, o.costs]).toEqual([at, o.payload, s.run.hp - then.run.hp]);
        if (walksFree(o)) expect([at, s.run.hp - then.run.hp]).toEqual([at, 0]);
        paid += pays.length;
        if (hitOnly(o)) hit++;
      }
    expect([paid > 20, hit > 20]).toEqual([true, true]);
  });

  it("says of a card in the air what it says once the card lies there", () => {
    let turned = 0;
    for (const [at, s] of STATES) {
      const turn = turnOf(game, s)!, now = endWords(pressOf(turn.ends));
      for (const l of observe(game, s).legal.filter((x) => x.action.t === "play")) {
        const then = after(s, l.action), air = turn.previews[l.key as string]?.ends;
        if (then.screen.screen !== "encounter" || then.screen.enc.pending !== null) continue;
        const says = (o: EndOffer) => [endWords(o), o.does, o.costs, o.oneHand!.pays.map((r) => r.pays)];
        expect([at, l.key, air?.map(says)]).toEqual([at, l.key, turnOf(game, then)!.ends.map(says)]);
        if (endWords(pressOf(air)) !== now) turned++;
      }
    }
    expect(turned).toBeGreaterThan(10);
  });
});
