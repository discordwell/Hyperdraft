// What a drag means. What is pulled is what comes: a ship, a container or a wreck pulled at itself takes the hands on it along, and a hand
// pulled at itself goes alone, to hold something else, or lets go. Only a hand that can go nowhere else and the container it holds are one:
// pulling at either does whatever either can do.

import { inTurns } from "../../fight/words.ts";
import { TAKE_BACK } from "../../rules/fight-door.ts";
import { BATTLE } from "../words.ts";
import { nextTurn } from "./laid.ts";
import type { Ev, Fight, Foe, Hand, Move, Rules, Thing, Tried } from "./seam.ts";
import { foeOf, goesIn, handOf, handsOn, holds, isWound, actIn, stowedIn, thingOf } from "./seam.ts";

/** `id`: what moves with the pointer. `hand`: the hand that comes along, or is pulled itself. `load`: what that hand holds, if it can be moved at all. */
export type Taken = { readonly id: string; readonly hand: string | null; readonly load: string | null; readonly moves: readonly Move[] };
/** What only a hand does. A ship or a thing that is pulled itself never sends the hand on it to another ship: whoever pulls at a ship means to throw it (reported 2026-12-24: caught in the same turn and brought to a ship on its tether, it sent its hand to the tether). */
const HANDS: ReadonlySet<string> = new Set(["grab", "move", "strike", "sit"]);
export function itsOwn(f: Fight, id: string, m: Move): boolean {
  if (handOf(f, id) !== undefined || isWound(id) || !(HANDS.has(m.verb) || (m.verb === "pass" && handOf(f, m.who) !== undefined))) return true;
  // Her hand still goes from a ship to what is no ship.
  return m.verb !== "strike" && thingOf(f, id) === undefined && foeOf(f, m.to) === undefined;
}
/** Whether this drifts, a container or a wreck that no hand has. */
export const loose = (f: Fight, id: string): boolean => { const q = thingOf(f, id); return q !== undefined && (q.kind === "wreck" || q.kind === "crate") && q.home === null && q.rib === null && q.land == null && q.by == null && handsOn(f, id).length === 0; };
/** What is taken up by a press on this, and all that can be done with it. `keyed`: by the key of a hand. No key takes up a ship, so there the hand can throw it, and set it before a bay, as well. */
/** `alone`: this hand could hold something else, so that pulled at itself it leaves behind what it has: a newcomer wanted the Great Arm on another ship, and five times it threw its wreck there (2026-12-26). To a bay and into a cubicle, where no hand has anything to hold, it still takes that along; so with a ship that it has. */
export function taken(f: Fight, all: readonly Move[], id: string, keyed = false, alone = false): Taken {
  const pressed = handOf(f, id), by = pressed ?? (handsOn(f, id).length === 1 ? handsOn(f, id)[0] : undefined);
  const load = pressed === undefined ? [id] : [pressed.on, ...(pressed.also ?? [])].flatMap((x) => (x == null ? [] : [x]));
  // Of a hand that is held only itself is handed on: what it does, it does when it is pulled at itself.
  // The ship it holds stays too: what is pulled is what comes, the hand alone or, pulled at itself, the ship (asked for so, 2026-12-24). So the hand takes hold of another ship, and only the ship is thrown at it (reported 2026-12-24: pulled to another ship, the hand threw).
  const theirs = load.flatMap((x) => all.filter((m) => m.who === x && (!alone || m.verb === "put" || m.verb === "stow") && (m.verb === "pass" ? by === undefined || m.key.endsWith(`:${by.id}`) : pressed === undefined || thingOf(f, x) !== undefined || (m.verb === "throw" && (keyed || foeOf(f, x) === undefined)) || ((keyed || alone) && m.verb === "put"))));
  // What can go nowhere itself, a wound or a ship that is not caught, is pulled for the hand on it. A ship brought to a ship is meant to be thrown, and is told why not.
  const itself = pressed === undefined && theirs.some((m) => m.verb === "put" || m.verb === "throw");
  const own = by === undefined ? [] : all.filter((m) => m.who === by.id && (pressed !== undefined || m.verb === "drop" || m.verb === "use" || (m.verb === "move" && !itself && thingOf(f, id) === undefined && (isWound(id) || foeOf(f, m.to) === undefined))));
  // Taking over goes both ways: what is held is brought to the hand that takes it, or that hand to the one that holds it (asked for so by the lead, 2026-12-22).
  const takes = pressed === undefined ? [] : all.flatMap((m): Move[] => { const from = m.verb === "pass" && m.to === pressed.id ? actIn(m.key).split(":")[3] : undefined; return from === undefined ? [] : [{ key: m.key, verb: m.verb, who: pressed.id, to: from }]; });
  // A container is gripped where it stands and brought out of its place: the hand it is brought to takes it (asked for so, 2026-12-23).
  // So is one that drifts, in nobody's hand: pulled on to her it is brought in by the hand that takes it (asked for so by the owner's coordinator, 2026-12-27).
  const out = !loose(f, id) && thingOf(f, id)?.home == null ? [] : all.flatMap((m): Move[] => (m.to === id && (m.verb === "grab" || m.verb === "move") ? [{ ...m, who: id, to: m.who }] : []));
  const moves: Move[] = [];
  for (const m of [...theirs, ...own, ...takes, ...out]) if (!moves.some((q) => q.verb === m.verb && q.to === m.to)) moves.push(m);
  // A ship stays where it is while a hand on it is pulled.
  const comes = load.find((x) => thingOf(f, x) !== undefined);
  return { id: pressed !== undefined ? (alone ? id : (comes ?? id)) : isWound(id) ? (by?.id ?? id) : id, hand: by?.id ?? null, load: pressed === undefined ? (isWound(id) && by !== undefined ? null : id) : (load.find((x) => thingOf(f, x) !== undefined || foeOf(f, x) !== undefined) ?? null), moves };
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
export const passes = (end: Tried, foe: string, rib: number): boolean => end.events.some((e) => goesIn(e) && e.by === foe && e.rib === rib) && /* what is left of a blow that it met itself is told as with any other */ !end.events.some((e) => e.t === "block" && e.id === foe && e.by === foe && e.rib === rib && (e.n ?? 0) !== 0);

/** A ship whose shots grow with every hand on it: how large this hand makes them, said before it is let go of (asked for so by a tester, 2026-12-22). */
function louder(was: Foe, is: Foe, caught: boolean): string {
  const most = (f: Foe): number => Math.max(0, ...f.acts.map((a) => (a.t === "shot" && (a.in ?? 0) <= 0 && (!caught || a.always === true) ? (a.n ?? 0) : 0)));
  return most(was) > 0 && most(is) > most(was) ? `Its blows grow to ${most(is)}.` : "";
}

/** What becomes of a container, a wreck or a missile that this hand lets go of, by the turn it is gone: said while the hand is still on its way (2026-12-26). Null: nothing drifts for it. */
function drifts(who: string, before: Fight, it: Tried, end: Tried | null): { readonly thing: Thing; readonly when: string } | null {
  const thing = it.state.things.find((q) => q.home === null && q.left !== null && q.land == null && handsOn(it.state, q.id).length === 0 && handsOn(before, q.id).some((a) => a.id === who)); if (thing === undefined) return null;
  return { thing, when: end?.state.over === "won" ? "is left behind" : `drifts off ${inTurns(thing.left ?? 0)}` };
}

/** What a hand that goes over to something else leaves behind, in a sentence of its own: whoever it had caught is free. */
function leaves(m: Move, before: Fight, it: Tried, end: Tried | null, rules: Rules): string {
  const a = handOf(before, m.who), all = a === undefined ? [] : [a.on, ...(a.also ?? [])].flatMap((x) => (x == null ? [] : [x]));
  const the = (id: string): string => { const foe = foeOf(before, id), thing = thingOf(before, id); return foe !== undefined ? rules.who(foe.kind).replace(/^(The )?/, "the ") : isWound(id) ? "the wound" : handOf(before, id) !== undefined ? "the other hand" : thing === undefined ? "what it holds" : `the ${rules.noun(thing)}`; };
  const freed = all.find((id) => { const was = foeOf(before, id), is = foeOf(it.state, id); return was !== undefined && is !== undefined && rules.caught(before, was) && !rules.caught(it.state, is); });
  // A hand that holds this one loses it.
  const loses = before.arms.some((q) => q.id !== m.who && (q.on === m.who || q.also?.includes(m.who) === true) && handOf(it.state, q.id)?.on !== m.who);
  const goes = freed === undefined ? drifts(m.who, before, it, end) : null;
  return (goes !== null ? `The ${rules.noun(goes.thing)} ${goes.when}.` : freed !== undefined ? `Frees ${the(freed)}.` : `Lets go of ${all.length === 1 ? the(all[0] as string) : "all it holds"}.`) + (loses ? " The hand on it lets go too." : "");
}

/** The grip a hand has once this is done, as the fight itself reckons it there: a part can be worth more where others hold with it (asked for so by the lead, 2026-12-22: one of 3 that would have 7 on the ship it was held over still said 3). A hand that holds nothing any more, or has nothing to do with it, keeps its own. */
export function gripAt(m: Move, a: Hand, before: Fight, then: Fight, rules: Rules): number {
  const b = handOf(then, a.id), gone = b === undefined || (b.on === null && (a.on !== null || a.id === m.who));
  if (m.verb === "stow" && b !== undefined && stowedIn(b) !== null && stowedIn(a) === null) return rules.power(then, b);
  // One that slips with its last grip gone says so: a hand on a ship that is dragged to the last bay (Keelhaul: asked for so, 2026-12-24).
  if (gone && b?.grip === 0) return 0;
  return gone ? rules.power(before, a) : rules.power(then, b, m.to !== null && b.id === m.who && holds(b, m.to) ? m.to : undefined);
}

/** Whether a hand on a ship, once it may act again, can do nothing more to that one: a Ram Head was given an order and was not to be had to hit the ship it holds once more (a player, 2026-12-28). */
const elsewhere = (f: Fight, hand: string, rules: Rules): boolean => { const ship = foeOf(f, handOf(f, hand)?.on ?? null); return ship !== undefined && !rules.caught(f, ship) && !["strike", "use", "throw"].some((verb) => rules.can(f, `${verb}:${hand}:${ship.id}`)); };
/** What will stand before that rib stops of all that comes there: "Stops 7 of 19". It was learnt by letting go of it, and taken back (asked for so, 2026-12-23). */
function stops(id: string, rib: number, end: Tried | null): string | null {
  const at = (end?.events ?? []).filter((e) => e.rib === rib), sum = (t: string): number => at.reduce((n, e) => n + (e.t === t && (t !== "block" || e.id === id) ? (e.n ?? 0) : 0), 0), n = sum("block"), more = sum("wound") + sum("batter") + /* what a Thin Skin takes off a blunt blow came all the same */ at.reduce((k, e) => k + (e.whole === undefined ? 0 : e.whole - (e.n ?? 0)), 0);
  return n <= 0 ? null : more > 0 ? `Stops ${n} of ${n + more}` : `Stops ${n}`;
}

/**
 * What letting go here will do, in a word or two at the pointer: "Throw: 36 to 28", "Lets go", "Holds" (asked for so, 2026-12-22).
 * `instead`: the hand holds something else until then. `brief`: what the board says of it already, at the plate, the ring, the
 * number or the rib of what it is brought to, is not said a second time over it (asked for so by the lead, 2026-12-23).
 */
export function effect(m: Move, before: Fight, it: Tried, end: Tried | null, rules: Rules, how: { readonly instead?: boolean; readonly brief?: boolean } = {}): string {
  const says = comes(m, before, it, end, rules, how), /* by this very act, and what they would have squeezed out of it as the turn ends is not taken: "33 → 15" stood at The Forty, a wreck was thrown at it, and 22 was left (2026-12-26) */ tears = m.verb !== "put" && it.events.some((e) => e.t === "letgo" && e.why === "made" && e.from !== m.who && foeOf(before, e.from ?? null) !== undefined && foeOf(it.state, e.from ?? null) !== undefined);
  return !tears ? says : `${says.replace(/[^.]$/, "$&.")} It tears loose from your hands.`.trim();
}
function comes(asked: Move, before: Fight, it: Tried, end: Tried | null, rules: Rules, { instead = false, brief = false }: { readonly instead?: boolean; readonly brief?: boolean } = {}): string {
  // A container that is brought to a hand is taken by that hand.
  const m = asked.to !== null && thingOf(before, asked.who)?.home != null && handOf(before, asked.to) !== undefined ? { ...asked, who: asked.to, to: asked.who } : asked;
  const twice = (word: string): string => (brief ? "" : word);
  /** What Talok is ready for, where this act would be lost on it (2026-12-27). */
  const his = rules.readies(before), lost = (what: "threw" | "held" | "kept", is: boolean): string => (his?.now === what && is ? BATTLE.lost[what] : ""), strikesAt = (f: Fight, rib: number): number => (his === null ? 0 : (foeOf(f, his.id)?.acts ?? []).filter((a) => a.t === "shot" && a.rib === rib).length);
  // The whole of it, and not only when: "Missing: whether it will hold" (asked for so, 2026-12-24).
  if (it.events.some((e: Ev) => e.t === "putoff")) return nextTurn(m);
  const was = m.to === null ? undefined : foeOf(before, m.to), is = m.to === null ? undefined : foeOf(it.state, m.to);
  const loses = (word: string): string => (was === undefined ? word : is?.hull === was.hull ? `${word}: stays ${is.hull}` : `${word}${twice(is === undefined ? ": breaks it" : `: ${was.hull} to ${is.hull}`)}`);
  /** A hand that could act and cannot any more. */
  const done = (id: string): boolean => { const a = handOf(before, id), b = handOf(it.state, id); return a !== undefined && a.acted !== true && (b === undefined || b.acted === true || b.limp === true); };
  const takes = (): string => {
    // Two ships of a kind, or two containers: what it takes now is this one (2026-12-22: "Lets go of the Picket. Catches it").
    const one = instead ? "this one" : "it", the = instead ? "this" : "the";
    // A rib that a hand takes hold of itself: what comes of it, a plate before it or a wound in it (2026-12-22).
    // The blows that meet there, by their numbers (False Rib: asked for so, 2026-12-24).
    const meet = m.to !== null && /^r\d$/.test(m.to) ? (end?.events ?? []).flatMap((e) => (e.t === "gun" && e.rib === Number(m.to?.[1]) ? [e.n ?? 0] : [])) : []; if (meet.length > 1) return `${meet.slice(0, -1).join(", ")} and ${meet.at(-1)} meet here`;
    if (m.to !== null && /^r\d$/.test(m.to)) { const made = it.events.find((e) => (e.t === "make" && e.kind === "plate") || goesIn(e)); return made === undefined ? "Holds the bay" : made.t === "make" ? `Grows a plate of ${made.n ?? 0} here` : `Opens a wound of ${made.n ?? 0} here`; }
    // A piece that comes off in the hand is what it holds then, and not the ship.
    const torn = it.events.some((e) => e.t === "make" && e.kind === "wreck") ? thingOf(it.state, handOf(it.state, m.who)?.on ?? "") : undefined;
    if (is !== undefined && was !== undefined && torn !== undefined) return `Tears off ${torn.n}`;
    if (is !== undefined && was !== undefined) { const pull = rules.pull(it.state, is); return [rules.caught(it.state, is) && !rules.caught(before, was) ? twice(`Catches ${one}`) : is.kind === "cable" ? "Hauls it in" : pull === null ? `Holds ${the} ship` : twice(`Holds: ${rules.gripOn(it.state, is.id)} of ${pull}`), louder(was, is, rules.caught(it.state, is)), lost("held", was.kind !== "cable")].filter((q) => q !== "").map((q, i, all) => (i < all.length - 1 ? q.replace(/\.$/, "") : q)).join(". "); }
    if (m.to !== null && isWound(m.to) && end !== null) { const n = end.events.find((e) => e.t === "bleed" && e.rib === Number(m.to?.[1]))?.n ?? 0; const closes = end.events.reduce((k, e) => k + (e.t === "knit" && e.rib === Number(m.to?.[1]) ? (e.n ?? 0) : 0), 0); return twice(n <= 0 ? `Holds ${one} shut` : closes > 0 ? `Closes ${closes} of ${before.wounds[Number(m.to[1])]?.n ?? closes}` : `Holds: bleeds ${n}`); }
    // What it takes hold of, by name: a hand and a ship can lie over each other (asked for so by the lead, 2026-12-22).
    const thing = m.to === null ? undefined : thingOf(before, m.to), kind = thing === undefined ? undefined : rules.noun(thing), rib = thing?.home != null && m.to !== null ? thingOf(it.state, m.to)?.rib : null, stands = rib != null, stopped = rib == null || m.to === null ? null : stops(m.to, rib, end);
    return m.to === null ? "Holds" : handOf(before, m.to) !== undefined ? it.events.some((e) => e.t === "again" && e.arm === m.to) ? `It can act again${elsewhere(it.state, m.to, rules) ? ", but not on this ship" : ""}` : /* the one wording for it, here and at its name (asked for so, 2026-12-23) */ "Hold this hand" : handsOn(before, m.to).length > 0 ? `Holds ${one} too` : stands ? twice(stopped ?? `Holds the ${kind ?? "container"} before this bay`) : `Holds ${kind === undefined ? one : `${the} ${kind}`}`;
  };
  switch (m.verb) {
    // A wreck that would be hers if the fight ended now, and is not any more: said while it is still in the hand (2026-12-22). Which "it" would not "come home" nobody could tell, and after the last battle nothing is taken along (a player, 2026-12-28).
    case "throw": { const kept = his === null ? "" : lost("threw", foeOf(it.state, his.id)?.has?.some((q) => q.id === m.who) === true); if (kept !== "") return kept; }
      return loses(handOf(before, m.who) === undefined ? "Throw" : "Throws the hand") + (thingOf(before, m.who)?.kind === "wreck" && rules.keeps(rules.paid(before)).includes(m.who) && !rules.keeps(rules.paid(it.state)).includes(m.who) && !before.foes.some((f) => rules.crown(f.kind)) ? ". You lose the wreck." : it.events.some((e) => e.t === "back" && e.held === true) ? ". Every hand stays on it." : /* the last ship breaks in this turn (asked for so, 2026-12-24) */ it.events.some((e) => e.t === "returns" && e.id === m.who) ? ". It comes back." : "");
    case "strike": return loses("Hit");
    case "use": return was !== undefined && is?.hull === was.hull ? "Use" : loses("Use");
    // What costs a hand its turn is said while it is still in the air (asked for so by the lead, 2026-12-22).
    case "drop": {
      const goes = drifts(m.who, before, it, end), away = goes === null ? "" : `The ${rules.noun(goes.thing)} ${goes.when}.`;
      return `${done(m.who) ? "This hand lets go, and is done for this turn" : "This hand lets go"}${away === "" ? "" : `. ${away}`}`;
    }
    // The hand and the numbers at the ships show it: no word (asked for so, 2026-12-24).
    case "back": return "";
    case "put": {
      const rib = Number(m.to?.slice(1)), loose = rules.seats?.(before, m.who).find((q) => q.rib === rib)?.loose ?? [];
      // A ship that is not caught there stops nothing and stands nowhere (asked for so, 2026-12-24).
      // One that is dragged past them says it at the bay where that happens (Keelhaul).
      if (loose.includes(m.who)) return it.events.some((e) => e.t === "haul") ? "" : "Comes loose";
      // What a hand gives there stands at the bay itself, also under a finger (asked for so, 2026-12-24).
      // What stood there goes where this one came from (2026-12-26: it did so without a word).
      const from = (thingOf(before, m.who) ?? foeOf(before, m.who))?.rib ?? null, at = [...before.things.filter((q) => q.home === null), ...before.foes].find((q) => q.id !== m.who && q.rib === rib), now = at === undefined ? undefined : (thingOf(it.state, at.id) ?? foeOf(it.state, at.id)), swaps = at === undefined || now === undefined || now.rib === rib ? [] : [now.rib === from && from !== null ? "Changes places with what stands here." : "What stood here makes room."];
      const says = end !== null && foeOf(before, m.who) !== undefined && passes(end, m.who, rib) ? `${twice("Stands here. ")}Its own blow passes it.` : twice(stops(m.who, rib, end) ?? "Stands here");
      return [...swaps, says, lost("kept", strikesAt(before, rib) > strikesAt(it.state, rib)), ...loose.flatMap((id) => { const f = foeOf(before, id); return f === undefined ? [] : [`${rules.who(f.kind).replace(/^(The )?/, "The ")} comes loose`]; })].filter((q) => q !== "").map((q, i, all) => (i < all.length - 1 ? q.replace(/[^.]$/, "$&.") : q)).join(" ");
    }
    case "stow": { const a = it.events.find((e) => e.t === "grip")?.arm, was_ = handOf(before, a ?? null), then = handOf(it.state, a ?? null); /* it stayed out, a new hand did not come for it, and that was seen a turn later (2026-12-26) */ const stays = end === null || end.state.over !== null ? "" : `. ${then === undefined ? "The hand" : rules.name(then)} stays out next turn, and no new hand comes for it`; /* with no cubicle free both are said: what goes in, and what comes out (asked for so, 2026-12-27) */ if (then !== undefined && thingOf(before, then.on)?.home != null) return `Stows it, and holds the container that stood there${brief || was_ === undefined || was_.grip === then.grip ? "" : `. Grip ${was_.grip} → ${then.grip}`}`; return `Stows it${brief || was_ === undefined || then === undefined || was_.grip === then.grip ? "" : `. Grip ${was_.grip} → ${then.grip}`}${stays}`; }
    case "sit": { const a = handOf(it.state, m.who), arm = a === undefined ? null : rules.arm(it.state, a); return arm === null ? "Sits here" : `Sits in ${arm.name}`; }
    case "pass": { const [, taker = "", , giver = ""] = actIn(m.key).split(":"); const b = handOf(before, giver), n = it.events.filter((e) => e.t === "draw").length;
      /* who gives it up, what that costs, and what comes with it (asked for so by the owner's coordinator, 2026-12-27) */
      return [b === undefined ? "Takes it over" : `Takes over from ${rules.name(b).replace(/^(The )?/, "the ")}`, done(taker) && done(giver) ? "Both are done for this turn." : done(giver) ? "It's done for this turn." : "", n === 0 ? "" : n === 1 ? "A new hand comes." : "New hands come."].filter((q) => q !== "").join(". ").replace(/\.\. /g, ". "); }
    // Both halves of it, before it is done (asked for so by the lead, 2026-12-22: "Frees the Picket. Holds: 9 of 12.").
    // With its act taken back it lets go of nothing: the ring it leaves shows that (asked for so, 2026-12-24).
    case "move": return m.key.startsWith(TAKE_BACK) ? comes({ ...m, verb: "grab" }, before, it, end, rules, { brief }) : `${leaves(m, before, it, end, rules)} ${comes({ ...m, verb: "grab" }, before, it, end, rules, { instead: true, brief })}`.trim().replace(/[^.]$/, "$&.");
    default: {
      // It was put on a ship, and its second squeeze waited for (asked for so, 2026-12-23).
      const a = handOf(before, m.who), plain = a !== undefined && m.to !== null && handOf(before, m.to) === undefined && rules.forHand(a);
      const idle = a === undefined || plain ? null : rules.idle(before, a.id, m.to), it_ = a === undefined ? "" : rules.name(a);
      return [takes(), plain ? `Only its grip counts here. ${it_} is for another hand${((why) => (why === "held" ? ". Its chain can't be thrown at the ship it holds" : why === "next" ? ". From next turn on it can throw its chain" : ""))(rules.flails(before, a.id, m.to))}` : idle === null ? "" : idle === "ships" ? `Only its grip counts here. ${it_} is for ships` : idle === "hook" ? "Nothing catches this ship, not even this hand" : idle === "choke" ? "Nothing catches this ship: this hand does nothing here" : `Only its grip counts here. Nothing catches this ship`].filter((q) => q !== "").join(". ");
    }
  }
}
