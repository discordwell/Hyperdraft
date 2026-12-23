// What a player could see go wrong in a fight.

import { describe, expect, test } from "vitest";
import { book, fight } from "../content/index.ts";
import type { Fight } from "../fight/index.ts";
import { loose, pick } from "../../../packages/run/src/dice.ts";

const seeds = (n: number): number[] => Array.from({ length: n }, (_, i) => i + 1);
const ids = Object.keys(book.cards).filter((id) => book.cards[id]?.rarity !== "curse");
const groups = Object.keys(book.groups).filter((id) => book.groups[id]?.act === 1);

function begin(group: string, seed: number, deck: readonly string[] = book.starter, level = 0): Fight {
  const g = book.groups[group]!;
  return fight.start({ seed, act: g.act, rank: g.rank, group, foes: g.foes, deck: deck.map((id, i) => ({ uid: `c${i}`, id, level })), artifacts: [], health: 70, healthMax: 70, rules: { ...book.numbers.rules } });
}
/** Acts at random, one in four of them the end of the turn, until the fight is over or `look` has seen enough. */
function wander(s: Fight, seed: number, look: (s: Fight) => void): Fight {
  const d = loose(seed);
  let at = s;
  for (let i = 0; i < 3000 && fight.over(at) === null; i++) {
    look(at);
    const acts = fight.legal(at);
    at = fight.step(at, d() < 0.25 ? acts[0]! : pick(d, acts)).state;
  }
  return at;
}
const freeze = <T>(x: T): T => { if (typeof x === "object" && x !== null && !Object.isFrozen(x)) { Object.freeze(x); Object.values(x).forEach(freeze); } return x; };

describe("a fight", () => {
  test("ends as it was foretold, to the page as well, and never changes a state it was given", () => {
    for (const group of groups) for (const seed of seeds(4)) {
      const decks = [book.starter, ids.filter((_, i) => i % 4 === seed % 4)];
      for (const deck of decks) wander(freeze(begin(group, seed, deck)), seed, (s) => {
        freeze(s);
        const { events, health } = fight.forecast(s);
        const after = fight.step(s, fight.read(s, "end")!);
        expect(after.events).toEqual(events);
        expect(after.state.hp).toBe(health);
        // The page is handed only what a player may see, and foretells from that.
        expect(fight.forecast(fight.see(s)).events).toEqual(events);
        expect(JSON.parse(JSON.stringify(s))).toEqual(s);
      });
    }
  });

  test("ends, whatever is pressed, and every act it lists can be read back by its key", () => {
    for (const group of groups) for (const seed of seeds(3)) {
      const end = wander(begin(group, seed, ids), seed, (s) => {
        for (const a of fight.legal(s)) expect(fight.read(s, a.key), a.key).toEqual(a);
      });
      expect(fight.over(end), `${group} ${seed}`).not.toBeNull();
    }
  });

  test("never hits on the first turn harder than a fair hand can bring to nothing or close to it", () => {
    for (const group of groups) for (const seed of seeds(12)) {
      let beam = [begin(group, seed)];
      let least = 99;
      for (let depth = 0; depth < 5 && least > 0; depth++) {
        const scored = beam.flatMap((s) => fight.legal(s).filter((a) => a.kind !== "end").map((a) => fight.step(s, a).state)).map((s) => ({ s, lost: s.hp - fight.forecast(s).health }));
        least = Math.min(least, ...scored.map((x) => x.lost));
        beam = scored.sort((a, b) => a.lost - b.lost).slice(0, 12).map((x) => x.s);
      }
      expect(least, `${group} ${seed}`).toBeLessThanOrEqual(5);
    }
  });
});

/** What happens when this turn is ended and the next one too, with nothing more done. */
function ends(s: Fight): string {
  const one = fight.step(s, fight.read(s, "end")!);
  return JSON.stringify([one.events, one.state.saved, one.state.top, one.state.hand.length, fight.over(one.state) === null ? fight.forecast(one.state).events : []]);
}
/** The fight but for what any card changes that goes to the wheel. */
const rest = ({ hand: _hand, gone: _gone, out: _out, helm: { turn: _t, thrust: _g, n: _n, went: _w, ...helm }, ...s }: Fight): string => JSON.stringify({ ...s, helm });
test("every card, tuned up or not, does something in a fight that an empty place does not", () => {
  for (const id of ids) for (const level of [0, 1]) {
    let worked = false;
    // Three of it among plain honks, on turns of real fights: some place or the wheel must change how this turn or the next one ends.
    for (let seed = 1; seed <= 12 && !worked; seed++) {
      wander(begin(pick(loose(seed), groups), seed, [id, id, id, "gun", "pot", "blast", "plate"], level), seed, (s) => {
        if (worked) return;
        for (const uid of s.hand.filter((u) => s.cards[u]?.id === id)) {
          const plain = ends({ ...s, hand: s.hand.filter((u) => u !== uid), gone: [...s.gone, uid] });
          for (const a of fight.legal(s)) {
            if ((a.kind !== "card" && a.kind !== "helm") || a.card !== uid) continue;
            const next = fight.step(s, a).state;
            // A card that only steers is no card: the wheel counts when it does more than any card there.
            if (a.kind === "helm" ? next.hand.length >= s.hand.length || rest(next) !== rest(s) : ends(next) !== plain) worked = true;
          }
        }
      });
    }
    expect(worked, `${id} at ${level}`).toBe(true);
  }
});
