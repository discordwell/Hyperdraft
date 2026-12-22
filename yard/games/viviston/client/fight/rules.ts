// The fight itself, asked by the board through its door, on what the page was shown. What she cannot know (a card that was
// drawn, a rib nobody has seen) is taken out of what an act would come to.

import { CARDS, PARTS } from "../../content/cards.ts";
import { KINDS } from "../../content/foes.ts";
import { book, tongue } from "../../content/game.ts";
import type { Asked, Door } from "../../fight/door.ts";
import { Fight as Engine, RULES, forecast, step } from "../../fight/engine.ts";
import type { Arm, Did, State } from "../../fight/types.ts";
import { fill } from "../../rules/fill.ts";
import { foretell } from "./foretell.ts";
import type { Act, Ev, Fight, Foe, Hand, Rules, Tried } from "./seam.ts";
import { foeOf, handOf, isWound, thingOf } from "./seam.ts";

const door = book.door as Door;
const state = (f: Fight): State => f as unknown as State;
const tried = (it: { readonly state: State; readonly events: readonly unknown[] }): Tried => ({ state: it.state as unknown as Fight, events: it.events as readonly Ev[] });
const asked = new WeakMap<Fight, Asked>();
const ask = (f: Fight): Asked => { let a = asked.get(f); if (a === undefined) asked.set(f, (a = door.ask(state(f)))); return a; };

const ended = new WeakMap<Fight, Tried>(), noticed = new WeakMap<Foe, string>();
/** Acts that only say what holds this turn, or who is coming. */
const NOTICES: ReadonlySet<string> = new Set(["call", "needles", "queue", "shrug", "noThrowing", "noHolding", "noSqueezing"]);
/** One act of a foe in the words of the fight, whatever holds the foe. `arms`: her hands count: whom they break this turn is not there when somebody is called. */
const actOf = (f: Fight, x: Foe, a: Act, arms = false): string => door.ask({ ...state(f), ...(arms ? {} : { arms: [] }), foes: state(f).foes.map((q) => (q.id === x.id ? { ...q, acts: [a], still: 0, kept: 0, thin: null } : q)) } as unknown as State).tell(x.id).now ?? "";

/** The hands an act drew are not shown, and a rib nobody had seen is not seen. */
function hidden(before: State, after: State): State {
  const drawn = new Set(before.deck.map((c) => c.id)), blind = new Set(before.foes.filter((x) => x.acts.some((a) => a.rib === null)).map((x) => x.id));
  return { ...after, arms: after.arms.filter((a) => !drawn.has(a.id)), foes: after.foes.map((x) => (blind.has(x.id) ? { ...x, acts: x.acts.map((a) => (a.rib === undefined ? a : { ...a, rib: null })) } : x)) };
}
const faces = ({ card, way }: Arm): readonly string[] => {
  if (way !== "both") return [tongue.card(card, way).text];
  // Grown both ways it still says once what it said before it grew.
  const one = tongue.card(card, "own").text, said = new Set(one.split(/(?<=[.!?])\s+/));
  return [one, tongue.card(card, "metal").text.split(/(?<=[.!?])\s+/).filter((q) => !said.has(q)).join(" ")].filter((q) => q !== "");
};

export const rules: Rules = {
  tries(f, key) { const it = step(door.known, state(f), key); return tried({ ...it, state: hidden(state(f), it.state) }); },
  ends(f) { let it = ended.get(f); if (it === undefined) ended.set(f, (it = tried(forecast(door.known, state(f))))); return it; },
  power: (f, a) => ask(f).power(a.id),
  gripOn: (f, id) => ask(f).gripOn(id),
  // A foe that nothing holds says so with a pull no hands can reach.
  pull: (f, x) => { const p = ask(f).pull(x.id); return p >= 90 ? null : p; },
  caught: (f, x) => ask(f).caught(x.id),
  goesOn: (kind) => /even caught|caught or not/i.test(KINDS[kind]?.text ?? ""),
  front: (f, rib) => ask(f).front(rib),
  keeps: (f) => ask(f).keeps(),
  // Two parts of her first body have a hand painted for themselves; the others are drawn by what they look like.
  looks: (a) => ({ looks: a.card === "seam" || a.card === "sling" ? a.card : (CARDS[a.card]?.looks ?? "plain"), metal: PARTS[a.card]?.family === "taken" || (a as unknown as Arm).way === "metal" }),
  name: (a) => tongue.name(a.card),
  grown: (a) => { const { card, way } = a as unknown as Arm; return way === null ? null : (tongue.card(card, way).called ?? null); },
  tosses: (a) => { const { card, way } = a as unknown as Arm, kit = door.known.parts.get(card); return kit !== undefined && kit[way ?? "base"].on.tosses !== undefined; },
  slot: (a) => { const { card, way } = a as unknown as Arm; return `part/${card}${way === null ? "" : way === "metal" ? "-metal" : "-own"}`; },
  who: (kind) => tongue.name(kind),
  notice(f, foe) {
    let it = noticed.get(foe);
    if (it === undefined) noticed.set(foe, (it = foe.acts.flatMap((a) => (NOTICES.has(a.t) ? (actOf(f, foe, a, a.t === "call").split(/(?<=[.!?])\s+/)[0] ?? []) : [])).join(" ")));
    return it === "" ? null : it;
  },
  words: (_f, a) => faces(a as unknown as Arm).join(" "),
  bulk: (kind) => Math.max(0.7, Math.min(1.8, 0.5 + (KINDS[kind]?.hull ?? 30) / 62)),
  tell(f, id) {
    const lie = id === "d" ? state(f).deck : id === "o" ? state(f).gone : null;
    if (lie === null) {
      const it = ask(f).tell(id), will = foretell(f, id, rules.ends(f), { caught: (x) => rules.caught(f, x), goesOn: (x) => rules.goesOn(x.kind), act: (x, a) => actOf(f, x, a) }), hand = handOf(f, id), thing = thingOf(f, id);
      const foe = foeOf(f, id.startsWith("x") ? id.slice(1).split(".")[0] : id), pull = foe === undefined ? null : rules.pull(f, foe);
      if (isWound(id)) return { title: it.title, words: "", now: will };
      if (foe !== undefined) return { title: it.title, words: [it.words, pull === null ? "" : `Grip ${pull} catches it.`].filter((q) => q !== "").join(" "), now: will, ...(it.next === undefined ? {} : { next: `Next turn: ${it.next}` }) };
      if (hand !== undefined) return { title: `${[it.title, rules.grown(hand) ?? ""].filter((q) => q !== "").join(", ")}, grip ${rules.power(f, hand)}`, words: it.words, now: [it.now ?? "", hand.stuck != null ? `${tongue.name(foeOf(f, hand.stuck)?.kind ?? "")} has it fast.` : hand.limp ? "Limp until the turn ends." : hand.acted && hand.on === null ? "It has had its act." : "", will].filter((q) => q !== "").join(" ") };
      return thing === undefined ? it : { title: it.title, words: it.words, now: [it.now ?? "", will].filter((q) => q !== "").join(" ") };
    }
    const names = new Map<string, number>();
    for (const c of lie) names.set(tongue.name(c.card), (names.get(tongue.name(c.card)) ?? 0) + 1);
    return { title: id === "d" ? `${lie.length} still to come` : `${lie.length} spent`, words: [...names].sort(([a], [b]) => (a < b ? -1 : 1)).map(([name, n]) => (n > 1 ? `${name} ×${n}` : name)).join(", ") };
  },
  refuses(f, who, to) {
    const s = state(f), e = new Engine(door.known, s), a = e.hand(who), foe = e.foe(to), said = (kind: string): string => { const k = KINDS[kind]; return k === undefined ? "" : fill(k.text, k.n as Record<string, number>); };
    if (a !== undefined) {
      if (a.waits !== null) return "It does that next turn.";
      if (a.stuck !== null) return `${tongue.name(e.foe(a.stuck)?.kind ?? "")} has it fast.`;
      if (a.limp) return "It is limp until the turn ends.";
      if (a.acted) return "It has had its act this turn.";
      if (a.on !== null) return "It holds something already.";
      if (who === to) return null;
    }
    const taker = a === undefined ? e.hand(to) : undefined;
    if (taker !== undefined) return taker.stuck !== null ? `${tongue.name(e.foe(taker.stuck)?.kind ?? "")} has that hand fast.` : taker.limp ? "That hand is limp until the turn ends." : taker.acted ? "That hand has had its act this turn." : taker.on !== null ? "That hand holds something already." : null;
    const by = a ?? s.arms.find((q) => q.on === who || q.also.includes(who));
    // A foe that will not have it, whether it speaks for itself or for another: in its own words.
    if (by !== undefined) for (const g of s.foes) {
      const k = e.kind(g), did: Did = { verb: a === undefined ? "throw" : "grab", hand: by.id, on: a === undefined ? who : to, at: a === undefined ? to : null };
      if (k.hooks.forbids?.(e, g, k.n, did) === true || (foe !== undefined && (a === undefined ? k.hooks.canHit?.(e, g, k.n, foe) : k.hooks.canGrab?.(e, g, k.n, foe, by)) === false)) return said(g.kind);
    }
    if (a !== undefined && handOf(f, to) !== undefined) return rules.tosses(a as unknown as Hand) ? "It throws another hand, if that one is empty." : "An empty hand can't be held.";
    const flies = e.foe(who), under = e.thing(to);
    if (flies !== undefined && foe !== undefined) return !e.caught(flies) ? "Only a ship that is caught can be thrown." : flies.tame ? null : "Caught this turn. It can be thrown the next.";
    if (under !== undefined && under.home !== null && a !== undefined) return "Another container lies on it.";
    return null;
  },
  best(f, keys) {
    const worth = (s: Fight): number => door.value(state(s.over === null ? rules.ends(s).state : s));
    let top = -Infinity, best: string | null = null;
    for (const key of keys) if (key !== "end" && !key.startsWith("drop:")) { const v = worth(rules.tries(f, key).state); if (v > top) { top = v; best = key; } }
    return best;
  },
  dark: RULES.dark,
};
