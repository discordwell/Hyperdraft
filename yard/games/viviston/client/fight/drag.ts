// What a drag means. For whoever plays, a hand and what it holds are one: pulling at either does whatever either can do
// where it is brought. A hand lets go only at its own place under her, or by the other button.

import type { Ev, Fight, Foe, Hand, Move, Rules, Tried } from "./seam.ts";
import { foeOf, handOf, handsOn, holds, isWound, thingOf } from "./seam.ts";

/** `id`: what moves with the pointer. `hand`: the hand that comes along, or is pulled itself. `load`: what that hand holds, if it can be moved at all. */
export type Taken = { readonly id: string; readonly hand: string | null; readonly load: string | null; readonly moves: readonly Move[] };
/** What is taken up by a press on this, and all that can be done with it. */
export function taken(f: Fight, all: readonly Move[], id: string): Taken {
  const pressed = handOf(f, id), by = pressed ?? (handsOn(f, id).length === 1 ? handsOn(f, id)[0] : undefined);
  const load = pressed === undefined ? [id] : [pressed.on, ...(pressed.also ?? [])].flatMap((x) => (x == null ? [] : [x]));
  // Of a hand that is held only itself is handed on: what it does, it does when it is pulled at itself.
  const theirs = load.flatMap((x) => all.filter((m) => m.who === x && (m.verb === "pass" ? by === undefined || m.key.endsWith(`:${by.id}`) : pressed === undefined || handOf(f, x) === undefined)));
  // What can go nowhere itself, a wound or a ship that is not caught, is pulled for the hand on it. A ship brought to a ship is meant to be thrown, and is told why not.
  const itself = pressed === undefined && theirs.some((m) => m.verb === "put" || m.verb === "throw");
  const own = by === undefined ? [] : all.filter((m) => m.who === by.id && (pressed !== undefined || m.verb === "drop" || m.verb === "use" || (m.verb === "move" && !itself && thingOf(f, id) === undefined && (isWound(id) || foeOf(f, m.to) === undefined))));
  // Taking over goes both ways: what is held is brought to the hand that takes it, or that hand to the one that holds it (asked for so by the lead, 2026-12-22).
  const takes = pressed === undefined ? [] : all.flatMap((m): Move[] => { const from = m.verb === "pass" && m.to === pressed.id ? m.key.split(":")[3] : undefined; return from === undefined ? [] : [{ key: m.key, verb: m.verb, who: pressed.id, to: from }]; });
  const moves: Move[] = [];
  for (const m of [...theirs, ...own, ...takes]) if (!moves.some((q) => q.verb === m.verb && q.to === m.to)) moves.push(m);
  // A ship that can only be handed over stays where it is while the hand on it is pulled.
  const comes = load.find((x) => thingOf(f, x) !== undefined || (foeOf(f, x) !== undefined && theirs.some((m) => m.who === x && m.verb !== "pass")));
  return { id: pressed !== undefined ? (comes ?? id) : isWound(id) ? (by?.id ?? id) : id, hand: by?.id ?? null, load: pressed === undefined ? (isWound(id) && by !== undefined ? null : id) : (load.find((x) => thingOf(f, x) !== undefined || foeOf(f, x) !== undefined) ?? null), moves };
}

/** Two things that can be done at one place, each named by what it does: "Hold", "Throw the Palm" (asked for so, 2026-12-22). */
export function called(m: Move, f: Fight, rules: Rules): string {
  const a = handOf(f, m.who);
  switch (m.verb) {
    case "throw": return a === undefined ? "Throw" : `Throw the ${rules.name(a)}`;
    case "strike": return "Hit";
    case "use": return a === undefined ? "Use" : `Use ${rules.name(a)}`;
    case "pass": return a === undefined ? "Hand it over" : "Take it over";
    case "move": return handOf(f, m.to) === undefined ? "Hold this instead" : "Hold this hand instead";
    default: return handOf(f, m.to) === undefined ? "Hold" : "Hold this hand";
  }
}

/** Whether a ship that stands before this rib hits the rib itself as the turn ends: it is no cover from its own shot. */
export const passes = (end: Tried, foe: string, rib: number): boolean => end.events.some((e) => e.t === "wound" && e.by === foe && e.rib === rib);

/** A ship whose shots grow with every hand on it: how large this hand makes them, said before it is let go of (asked for so by a tester, 2026-12-22). */
function louder(was: Foe, is: Foe, caught: boolean): string {
  const most = (f: Foe): number => Math.max(0, ...f.acts.map((a) => (a.t === "shot" && (a.in ?? 0) <= 0 && (!caught || a.always === true) ? (a.n ?? 0) : 0)));
  return most(was) > 0 && most(is) > most(was) ? `. Its shots grow to ${most(is)}.` : "";
}

const THINGS: Readonly<Record<string, string>> = { crate: "container", wreck: "wreck", shell: "shell", plate: "plate" };
/** What a hand that goes over to something else leaves behind, in a sentence of its own: whoever it had caught is free. */
function leaves(m: Move, before: Fight, it: Tried, rules: Rules): string {
  const a = handOf(before, m.who), all = a === undefined ? [] : [a.on, ...(a.also ?? [])].flatMap((x) => (x == null ? [] : [x]));
  const the = (id: string): string => { const foe = foeOf(before, id), kind = THINGS[thingOf(before, id)?.kind ?? ""]; return foe !== undefined ? rules.who(foe.kind).replace(/^(The )?/, "the ") : isWound(id) ? "the wound" : handOf(before, id) !== undefined ? "the other hand" : kind === undefined ? "what it holds" : `the ${kind}`; };
  const freed = all.find((id) => { const was = foeOf(before, id), is = foeOf(it.state, id); return was !== undefined && is !== undefined && rules.caught(before, was) && !rules.caught(it.state, is); });
  // A hand that holds this one loses it.
  const loses = before.arms.some((q) => q.id !== m.who && (q.on === m.who || q.also?.includes(m.who) === true) && handOf(it.state, q.id)?.on !== m.who);
  return (freed !== undefined ? `Frees ${the(freed)}.` : `Lets go of ${all.length === 1 ? the(all[0] as string) : "all it holds"}.`) + (loses ? " The hand on it lets go too." : "");
}

/** The grip a hand has once this is done, as the fight itself reckons it there: a part can be worth more where others hold with it (asked for so by the lead, 2026-12-22: one of 3 that would have 7 on the ship it was held over still said 3). A hand that holds nothing any more, or has nothing to do with it, keeps its own. */
export function gripAt(m: Move, a: Hand, before: Fight, then: Fight, rules: Rules): number {
  const b = handOf(then, a.id), gone = b === undefined || (b.on === null && (a.on !== null || a.id === m.who));
  return gone ? rules.power(before, a) : rules.power(then, b, m.to !== null && b.id === m.who && holds(b, m.to) ? m.to : undefined);
}

/** `instead`: the hand holds something else until then. */
/** What letting go here will do, in a word or two at the pointer: "Throw: 36 to 28", "Lets go", "Holds" (asked for so, 2026-12-22). */
export function effect(m: Move, before: Fight, it: Tried, end: Tried | null, rules: Rules, instead = false): string {
  if (it.events.some((e: Ev) => e.t === "putoff")) return "Next turn";
  const was = m.to === null ? undefined : foeOf(before, m.to), is = m.to === null ? undefined : foeOf(it.state, m.to);
  const loses = (word: string): string => (was === undefined ? word : is === undefined ? `${word}: breaks it` : is.hull === was.hull ? word : `${word}: ${was.hull} to ${is.hull}`);
  /** A hand that could act and cannot any more. */
  const done = (id: string): boolean => { const a = handOf(before, id), b = handOf(it.state, id); return a !== undefined && a.acted !== true && (b === undefined || b.acted === true || b.limp === true); };
  switch (m.verb) {
    // A wreck that would be hers if the fight ended now, and is not any more: said while it is still in the hand (player five, 2026-12-22).
    case "throw": return loses(handOf(before, m.who) === undefined ? "Throw" : "Throws the hand") + (thingOf(before, m.who)?.kind === "wreck" && rules.keeps(rules.paid(before)).includes(m.who) && !rules.keeps(rules.paid(it.state)).includes(m.who) ? ". It won't come home." : "");
    case "strike": return loses("Hit");
    case "use": return loses("Use");
    // What costs a hand its turn is said while it is still in the air (asked for so by the lead, 2026-12-22).
    case "drop": return done(m.who) ? "This hand lets go, and is done for this turn" : "This hand lets go";
    case "put": return end !== null && foeOf(before, m.who) !== undefined && passes(end, m.who, Number(m.to?.slice(1))) ? "Stands here. Its own shot passes it." : "Stands here";
    case "sit": { const a = handOf(it.state, m.who), arm = a === undefined ? null : rules.arm(it.state, a); return arm === null ? "Sits here" : `Sits in ${arm.name}`; }
    case "pass": { const [, taker = "", , giver = ""] = m.key.split(":"); return done(taker) && done(giver) ? "Takes it over. Both are done for this turn." : "Takes it over"; }
    // Both halves of it, before it is done (asked for so by the lead, 2026-12-22: "Frees the Picket. Holds: 9 of 12.").
    case "move": return `${leaves(m, before, it, rules)} ${effect({ ...m, verb: "grab" }, before, it, end, rules, true)}`.replace(/[^.]$/, "$&.");
    default: {
      // Two ships of a kind, or two containers: what it takes now is this one (2026-12-22: "Lets go of the Picket. Catches it").
      const one = instead ? "this one" : "it", the = instead ? "this" : "the";
      // A rib that a hand takes hold of itself: what comes of it, a plate before it or a wound in it (player five, 2026-12-22).
      if (m.to !== null && /^r\d$/.test(m.to)) { const made = it.events.find((e) => (e.t === "make" && e.kind === "plate") || e.t === "wound"); return made === undefined ? "Holds the rib" : made.t === "make" ? `Grows a plate of ${made.n ?? 0} here` : `Opens a wound of ${made.n ?? 0} here`; }
      if (is !== undefined && was !== undefined) { const pull = rules.pull(it.state, is); return (rules.caught(it.state, is) && !rules.caught(before, was) ? `Catches ${one}` : pull === null ? `Holds ${the} ship` : `Holds: ${rules.gripOn(it.state, is.id)} of ${pull}`) + louder(was, is, rules.caught(it.state, is)); }
      if (m.to !== null && isWound(m.to) && end !== null) { const n = end.events.find((e) => e.t === "bleed" && e.rib === Number(m.to?.[1]))?.n ?? 0; return n > 0 ? `Holds: bleeds ${n}` : `Holds ${one} shut`; }
      // What it takes hold of, by name: a hand and a ship can lie over each other (asked for so by the lead, 2026-12-22).
      const thing = m.to === null ? undefined : thingOf(before, m.to), kind = THINGS[thing?.kind ?? ""], stands = thing?.home != null && m.to !== null && thingOf(it.state, m.to)?.rib != null;
      return m.to === null ? "Holds" : handOf(before, m.to) !== undefined ? "Holds this hand" : handsOn(before, m.to).length > 0 ? `Holds ${one} too` : stands ? `Holds the ${kind ?? "container"} before this rib` : `Holds ${kind === undefined ? one : `${the} ${kind}`}`;
    }
  }
}
