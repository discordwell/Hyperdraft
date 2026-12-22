// The fight itself, asked by the board through its door, on what the page was shown. What she cannot know (a card that was
// drawn, a rib nobody has seen) is taken out of what an act would come to.

import { CARDS, PARTS } from "../../content/cards.ts";
import { KINDS } from "../../content/foes.ts";
import { book, tongue } from "../../content/game.ts";
import type { Asked, Door } from "../../fight/door.ts";
import { RULES, forecast, step } from "../../fight/engine.ts";
import type { Arm, State } from "../../fight/types.ts";
import type { Ev, Fight, Rules, Tried } from "./seam.ts";

const door = book.door as Door;
const state = (f: Fight): State => f as unknown as State;
const tried = (it: { readonly state: State; readonly events: readonly unknown[] }): Tried => ({ state: it.state as unknown as Fight, events: it.events as readonly Ev[] });
const asked = new WeakMap<Fight, Asked>();
const ask = (f: Fight): Asked => { let a = asked.get(f); if (a === undefined) asked.set(f, (a = door.ask(state(f)))); return a; };

/** The hands an act drew are not shown, and a rib nobody had seen is not seen. */
function hidden(before: State, after: State): State {
  const drawn = new Set(before.deck.map((c) => c.id)), blind = new Set(before.foes.filter((x) => x.acts.some((a) => a.rib === null)).map((x) => x.id));
  return { ...after, arms: after.arms.filter((a) => !drawn.has(a.id)), foes: after.foes.map((x) => (blind.has(x.id) ? { ...x, acts: x.acts.map((a) => (a.rib === undefined ? a : { ...a, rib: null })) } : x)) };
}
const faces = ({ card, way }: Arm): readonly string[] => (way === "both" ? [tongue.card(card, "own").text, tongue.card(card, "metal").text] : [tongue.card(card, way).text]);

export const rules: Rules = {
  tries(f, key) { const it = step(door.known, state(f), key); return tried({ ...it, state: hidden(state(f), it.state) }); },
  ends: (f) => tried(forecast(door.known, state(f))),
  power: (f, a) => ask(f).power(a.id),
  gripOn: (f, id) => ask(f).gripOn(id),
  // A foe that nothing holds says so with a pull no hands can reach.
  pull: (f, x) => { const p = ask(f).pull(x.id); return p >= 90 ? null : p; },
  caught: (f, x) => ask(f).caught(x.id),
  front: (f, rib) => ask(f).front(rib),
  keeps: (f) => ask(f).keeps(),
  looks: (a) => ({ looks: CARDS[a.card]?.looks ?? "plain", metal: PARTS[a.card]?.family === "taken" || (a as unknown as Arm).way === "metal" }),
  name: (a) => tongue.name(a.card),
  words: (_f, a) => faces(a as unknown as Arm).join(" "),
  bulk: (kind) => Math.max(0.7, Math.min(1.8, 0.5 + (KINDS[kind]?.hull ?? 30) / 62)),
  tell(f, id) {
    const lie = id === "d" ? state(f).deck : id === "o" ? state(f).gone : null;
    if (lie === null) return ask(f).tell(id);
    const names = new Map<string, number>();
    for (const c of lie) names.set(tongue.name(c.card), (names.get(tongue.name(c.card)) ?? 0) + 1);
    return { title: id === "d" ? `${lie.length} still to come` : `${lie.length} spent`, words: [...names].sort(([a], [b]) => (a < b ? -1 : 1)).map(([name, n]) => (n > 1 ? `${name} ×${n}` : name)).join(", ") };
  },
  best(f, keys) {
    const worth = (s: Fight): number => door.value(state(s.over === null ? rules.ends(s).state : s));
    let top = worth(f) + 0.5, best: string | null = null;
    for (const key of keys) if (key !== "end" && !key.startsWith("drop:")) { const v = worth(rules.tries(f, key).state); if (v > top) { top = v; best = key; } }
    return best;
  },
  dark: RULES.dark,
};
