// A door to the engine until `fight/door.ts` stands; then this file goes.

import { can, type FightBook, forecast, guess, keys, know, start, step } from "../fight/engine.ts";
import type { State } from "../fight/types.ts";
import type { FightAct, FightDoor } from "../rules/fight-door.ts";

const act = (key: string): FightAct => {
  const kind = key.split(":")[0] as string;
  return { key, kind, moves: kind === "put" || kind === "sit", text: key };
};

export function bridge(book: FightBook): FightDoor<State> {
  const k = know(book);
  const hulls = (s: State): number => s.foes.reduce((n, f) => n + f.hull, 0);
  const holding = (s: State, id: string): boolean => s.arms.some((a) => a.on === id || a.also.includes(id));
  return {
    start: (o) => start(k, {
      seed: o.seed, group: o.group, act: o.act, rank: o.rank, foes: o.foes, deck: o.deck.map((c) => ({ uid: c.uid, id: c.id, way: c.both ? "both" : c.way })), people: o.people, places: o.arms, blood: o.blood, max: o.bloodMax, containers: o.containers, lights: o.lights, city: o.city, hits: o.rules.foeHits, begins: o.begins, carry: o.carry,
    }),
    legal: (s) => keys(k, s).map(act),
    read: (s, key) => (can(k, s, key) ? act(key) : null),
    step: (s, a) => ({ ...step(k, s, a.key), reveals: a.kind === "end" }),
    forecast: (s) => forecast(k, s).state,
    over: (s) => s.over,
    health: (s) => ({ you: s.blood, youMax: s.max, foes: hulls(s), foesMax: s.foes.reduce((n, f) => n + f.max, 0) }),
    value: (s) => {
      const hull = s.foes.reduce((n, f) => n + f.hull + 6, 0);
      const kept = s.things.filter((x) => x.kind === "wreck" && holding(s, x.id)).length;
      if (s.over === "won") return 1000 + s.blood * 3 + kept * 6 - s.turn;
      if (s.over === "lost") return -1000 + s.turn - hull;
      const wounds = s.wounds.reduce((n, w) => n + w.n, 0);
      const things = s.things.reduce((n, x) => n + (x.land !== null ? -x.n : x.home !== null || x.stands || holding(s, x.id) ? x.n * 0.35 : 0), 0);
      const grips = s.arms.reduce((n, a) => n + (a.on?.startsWith("f") === true ? a.grip * 0.5 : 0), 0);
      return s.blood * 1.6 - hull - 1.6 * wounds + things + grips - 2 * s.turn;
    },
    guess: (s, seed) => guess(k, s, seed),
    // What she sees can be tried like the fight itself: the order of the deck and the dice are not the true ones.
    see: (s) => ({ ...s, dice: 0, deck: [...s.deck].sort((a, b) => (a.id < b.id ? -1 : 1)) }),
    result: (s) => ({
      blood: s.blood, containers: s.things.filter((x) => x.kind === "crate").length, turns: s.turn, earned: s.earned, carry: s.carry, counts: Object.fromEntries(s.people.map((p) => [p.id, { ...p.counts }])),
      wrecks: s.things.filter((x) => x.kind === "wreck" && x.of !== null && holding(s, x.id)).map((x) => ({ foe: x.of as string, parts: book.foes[x.of as string]?.parts ?? [] })),
    }),
  };
}
