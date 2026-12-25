// The owner, 5.87: what the page foretells is what happens. Here for a foe's plate, in every fight on both difficulties:
// each hit lands at its number, and the carriage a foe hits, takes or climbs onto stood in brackets. (A player, December:
// two climbed on together under the brackets of one carriage, and the second took another.)

import { describe, expect, it } from "vitest";
import type { Difficulty, GameState, IntentView } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { FightKey } from "../../content/keys.ts";
import { FIGHT_KEYS, card, fight } from "../../content/keys.ts";
import type { TrainView } from "../../mechanics/train/view.ts";
import { TRAIN } from "../../mechanics/types.ts";
import { fightStart } from "../../players/record.ts";
import { encOf, endsAsSaid } from "../helpers/ahead.ts";
import { seen } from "../helpers/own-cards.ts";
import { act, edit } from "../helpers/train-fixture.ts";

/** A train that grows by a carriage a turn, one laid full with its two ends about to burn up, and none: of Braces, which hit nothing. */
const TRAINS = { growing: { flatcars: 3, lays: 1 }, burning: { flatcars: 5, lays: 5 }, none: { flatcars: 3, lays: 0 } } as const;
type Train = keyof typeof TRAINS;

const begins = (k: FightKey, difficulty: Difficulty, train: Train): GameState =>
  fightStart(game, { caseId: fight(k), deck: Array.from({ length: 12 }, () => ({ card: card("brace"), tier: 0 })), hp: 900, maxHp: 900, flatcars: TRAINS[train].flatcars, seed: 11, difficulty });
/** A Headbutt at the first foe, which leaves it `hp` health where that is given. */
const butted = (s: GameState, hp?: number): GameState => {
  const [uid, at] = [encOf(s)!.piles.hand[0]!.uid, encOf(s)!.enemies[0]!.uid];
  const armed = edit(s, (es) => { es.run.deck[uid] = { ...es.run.deck[uid]!, card: card("headbutt") }; if (hp !== undefined) es.enc.enemies[0]!.hp = hp + 6; }, game);
  return edit(act(armed, `play:${uid}:e${at}`, game).state, (es) => void (es.run.deck[uid] = { ...es.run.deck[uid]!, card: card("brace") }), game);
};

/** So many cards of the hand on the first free places. */
const coupled = (s: GameState, n: number): GameState =>
  edit(s, (es, t) => {
    const free = Array.from({ length: t.flatcars }, (_, i) => String(i + 1)).filter((f) => t.cars[f] === undefined).slice(0, n);
    for (const [i, { uid }] of es.enc.piles.hand.splice(0, free.length).entries()) {
      t.cars[free[i]!] = uid;
      t.order.push(uid);
      es.enc.piles.exhausted.push(uid);
    }
  }, game);

/** Holds five turns of a fight to its plates: the hits that landed. `but`: whose numbers are counted as they move. */
function lands(start: GameState, train: Train, but: readonly string[]): number {
  let [s, landed] = [start, 0];
  for (let turn = 1; turn <= 5 && encOf(s) !== null; turn++) {
    s = edit(coupled(s, TRAINS[train].lays), (es, t) => {
      if (train === "burning") t.alight = Object.fromEntries(["1", "5"].flatMap((f) => (t.cars[f] === undefined ? [] : [[String(t.cars[f]), 1]])));
      es.run.hp = 900;
    }, game);
    const view = seen(game, s);
    const named = (view.mech![TRAIN] as unknown as TrainView).named;
    const { said, state } = endsAsSaid(game, s);
    const numbers = (i: IntentView | null): number[] => (i?.parts ?? []).flatMap((p) => (p.part === "hit" ? Array.from({ length: p.hits }, () => p.perHit) : []));
    for (const e of view.enemies) {
      const acts = said.acts.filter((a) => a.foe === (e.uid as number));
      if (acts.length === 0 || e.intent === null || but.includes(e.enemy as string)) continue;
      // One just in moves a turn later, and one that bursts makes no move. A second move in a turn stands beside the first.
      const shows = [e.justIn || acts[0]!.bursts !== undefined ? [] : numbers(e.intent), ...acts.slice(1).map((a) => numbers(a.move))];
      expect({ turn, foe: e.name, lands: acts.map((a) => a.hits.map((h) => h.none + h.blocked + h.reached + h.cars.reduce((n, c) => n + c.n, 0))) }).toEqual({ turn, foe: e.name, lands: shows });
      landed += acts.flatMap((a) => a.hits).length;
    }
    // Once a carriage has gone, the foes after go for the next one.
    let gone = train === "burning";
    for (const a of said.acts) {
      for (const f of [a.takes ?? a.boards, ...a.hits.map((h) => h.cars[0]?.flatcar ?? null)]) if (f !== null && !gone) expect(named, `turn ${turn}, carriage ${f}`).toContain(f);
      gone ||= a.loses.length > 0 || a.takes !== null;
    }
    s = state;
  }
  return landed;
}

/** The Devil off his horse and onto the train. */
const aboard = (difficulty: Difficulty, train: Train, cars = 0): GameState => butted(coupled(begins("a3_devil", difficulty, train), cars), 0);

describe("a foe's plate", () => {
  it.each(FIGHT_KEYS)("%s: each hit lands at its number, on the carriage in brackets", (key) => {
    let landed = 0;
    for (const difficulty of ["hard", "regular"] as const)
      for (const train of Object.keys(TRAINS) as Train[]) {
        // The Town pays for its models as it moves, and a bill counts the carriages the fires have left.
        const but = ["company_town", ...(train === "burning" ? ["auditor"] : [])];
        const starts = [begins(key, difficulty, train), ...(key === "a3_devil" ? [aboard(difficulty, train)] : [])];
        // Nobody sees what they do in their smoke, until a hit clears it.
        for (const s of starts) landed += lands(key === "a3_drovers" ? butted(s) : s, train, but);
      }
    expect(landed).toBeGreaterThan(0);
  });

  // A look at him on Hard, 23 December: he pulled the brake too, and a train of one was dead the turn after his horse fell.
  it("the Devil's first move aboard is one hit", () => {
    const [first] = endsAsSaid(game, endsAsSaid(game, aboard("hard", "none", 1)).state).said.acts;
    expect([first!.hits.length, first!.takes]).toEqual([1, null]);
  });
});
