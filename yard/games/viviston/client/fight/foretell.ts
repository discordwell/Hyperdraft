// What a card says will happen. Every sentence is read from the same end of the turn that the numbers on the board are
// read from (`Rules.ends`), so that a card and a number can never tell two stories (the lead, 2026-12-22: a wound of 5
// under a hand of 3 said "Bleeds 5" beside a drop that said 2).

import type { Act, Ev, Fight, Foe, Hand, Tried } from "./seam.ts";
import { passes } from "./drag.ts";
import { caughtIn, foeOf, goesIn, handOf, isWound, thingOf } from "./seam.ts";

const sum = (events: readonly Ev[]): number => events.reduce((n, e) => n + (e.n ?? 0), 0);
const said = (lines: readonly string[]): string => lines.filter((x) => x !== "").join(" ");
/** What her hands make ships fire at ships: all that goes from one to another is one blow, their sum, as it is on her own side. With two hands under an Override four marks lay on one ship, the last of them under the head of a phone (2026-12-24). */
export const turnedOn = (events: readonly Ev[]): readonly { readonly from: string; readonly to: string; readonly n: number }[] => {
  const all = new Map<string, { from: string; to: string; n: number }>();
  for (const e of events) if (e.t === "gun" && e.id != null && e.to != null) { const key = `${e.id} ${e.to}`, had = all.get(key); all.set(key, { from: e.id, to: e.to, n: (had?.n ?? 0) + (e.n ?? 0) }); }
  return [...all.values()];
};
/** What the rules say when a foe's act is done. An act that is not here is one of the foe's own, and says its name: a caught Cutter that still scraped seemed to cut as well (2026-12-22). */
const DONE: Readonly<Record<string, (e: Ev, f: Foe, a: Act) => boolean>> = {
  shot: (e, f) => e.by === f.id && ["wound", "batter", "block", "blank", "unknown"].includes(e.t),
  lob: (e, f) => e.by === f.id && e.t === "lob",
  blast: (e, f) => (e.id === f.id && e.t === "blast") || (e.by === f.id && e.t === "unknown"),
  call: (e, f) => e.by === f.id && e.t === "call", seize: (e, f) => e.by === f.id && e.t === "seize", lift: (e, f) => e.by === f.id && e.t === "seize",
  stick: (e, f) => e.by === f.id && e.t === "stick", cut: (e, f) => e.by === f.id && e.t === "cut", leave: (e, f) => e.id === f.id && e.t === "leave",
  mend: (e, f, a) => e.t === "mend" && e.id === (a.id ?? f.id), light: (e) => e.t === "dark",
};
/** Whether it is still kept from doing anything when this would come (2026-12-23: in the lesson a ship that never strikes said 15 for the next turn). */
export const idles = (f: Foe, a: Act): boolean => (f.still ?? 0) > (a.in ?? 1);
/**
 * Whether an act of a foe is done at this end of the turn; `caught`: who is held as it comes. A foe that is held does only what it
 * does even caught, and what hangs on another ship is done only while that one is there and free (the Boatswain's second shots).
 * An act that only gets ready is done unless the foe is broken, or held and not one that goes on even so, or kept still for longer than it takes.
 */
export function does(f: Foe, a: Act, end: Tried, caught: (id: string) => boolean): boolean {
  if (a.sign === true) return true;
  if (a.sure === true && end.state.over !== "won" && foeOf(end.state, f.id) === undefined) return true;
  if (caught(f.id) && a.always !== true) return false;
  if (a.if !== undefined && (caught(a.if) || foeOf(end.state, a.if) === undefined)) return false;
  if ((a.in ?? 0) > 0 || a.t === "load" || a.t === "none") return !idles(f, a) && (a.always === true || !caught(f.id)) && foeOf(end.state, f.id) !== undefined;
  const done = DONE[a.t] ?? ((e: Ev) => e.by === f.id && e.t === "act" && e.act === a.t);
  return end.events.some((e) => done(e, f, a));
}
/** `caught`: whether the foe is held now. `goesOn`: whether it still does something then, by its own line. `act`: one act of a foe in the words of the fight. */
/** `adds`: whose words make a ship lose more than their grip would, and by how much. */
export type Ask = { /** Who or what this is that an event is `by`. */ readonly took: (by: string) => string; /** What this turn can still take of a ship in pieces; null: it is in none. */ readonly left: (f: Foe) => number | null; readonly adds: (f: Foe) => readonly { readonly name: string; readonly n: number }[]; readonly caught: (f: Foe) => boolean; readonly goesOn: (f: Foe) => boolean; readonly act: (f: Foe, a: Act) => string; /** Whether this blow is a blunt one, and many of them in one sentence. */ readonly blunt: (f: Foe, a: Act) => boolean; readonly rain: (n: number, bays: number, blunt: boolean, /** The kind of ship whose missiles they are. */ flies?: string, /** How many blows, where some bay is struck again. */ blows?: number, /** They land though a grip catches it. */ stays?: boolean) => string; /** Whether this blow lands though a grip catches its ship: said only of one that can be caught. */ readonly stays: (f: Foe, a: Act) => boolean; /** Who a foe is. */ readonly who: (kind: string) => string; /** The grip a hand has as the next turn begins, where that is certain. */ readonly grip: (a: Hand) => number | null };

/** Where all that comes from which a ship loses, the most of it first, if it is more than one thing. One hand of 5 broke a ship of 270, and only a cross stood there: ten empty hands had hit as well, and the ship had struck itself (a player, 2026-12-28). */
function whence(f: Fight, foe: Foe, hurts: readonly Ev[], took: Ask["took"]): string {
  const by = new Map<string, number>(), free = f.arms.filter((a) => a.on === null).length; for (const e of hurts) { const who = e.by ?? "", a = handOf(f, who), name = who === "hands" ? "the squeeze" : who === foe.id ? "its own blow" : a !== undefined && a.on === null ? (free === 1 ? "your empty hand" : `your ${free} empty hands`) : (NAMED[who] ?? (took(who) || "others")); by.set(name, (by.get(name) ?? 0) + (e.n ?? 0)); }
  const all = [...by].filter(([, n]) => n > 0).toSorted((a, b) => b[1] - a[1]); if (all.length < 2) return ""; const rest = all.slice(MANY).reduce((sum, [, n]) => sum + n, 0);
  return `: ${[...all.slice(0, MANY).map(([name, n]) => `${n} by ${name}`), ...(rest > 0 ? [`${rest} by others`] : [])].join(", ")}`;
}
/** Who is no ship, no hand and nobody aboard. */
const NAMED: Readonly<Record<string, string>> = { city: "the city", storm: "the city", ram: "your own ship", shutter: "its shutters" };
/** So many of them are named. */
const MANY = 4;

/** What happens to this as the turn ends; "": nothing that needs saying. */
export function foretell(f: Fight, id: string, end: Tried, ask: Ask): string {
  const of = (t: string, more: (e: Ev) => boolean): readonly Ev[] => end.events.filter((e) => e.t === t && more(e));
  if (isWound(id)) {
    // The board says what it comes to; how it comes to that is said here: what a hand closes, what goes, what a blow adds (asked for so, 2026-12-23).
    const rib = +id[1]!, bleeds = sum(of("bleed", (e) => e.rib === rib)), blows = of("wound", (e) => e.rib === rib), more = sum(blows), knits = of("knit", (e) => e.rib === rib), closes = sum(knits), hands = f.arms.filter((a) => a.on === id).length;
    return said([knits.at(-1)?.left === 0 ? "It closes as the turn ends." : `${closes > 0 && hands > 0 ? `The hand${hands > 1 ? "s close" : " closes"} ${closes} of it. ` : ""}${bleeds > 0 ? `Bleeds ${bleeds} as the turn ends.` : "It bleeds nothing this turn."}`, more > 0 ? `Then ${blows.length > 1 ? "blows open" : "a blow opens"} it by ${more}, to ${end.state.wounds[rib]?.n ?? more}.` : ""]);
  }
  const foe = foeOf(f, id.startsWith("x") ? id.slice(1).split(".")[0] : id);
  if (foe !== undefined) {
    const caught = ask.caught(foe), loses = sum(of("hurt", (e) => e.id === foe.id)), breaks = of("break", (e) => e.id === foe.id).length > 0, done = foe.acts.filter((a) => /* what it is, and no doing: its line has said so */ a.t !== "thick" && does(foe, a, end, caughtIn({ caught: (_, x) => ask.caught(x) }, f)));
    // A lamp turns every shot to one rib: there they are told, and what is stopped of them is said once, for all of them ("Shoots 10. 8 is stopped, 12 gets through", a player, 2026-12-22).
    const goes = (a: Act): Act => { const at = a.t === "shot" ? of("aim", (e) => e.by === foe.id && e.at === foe.acts.indexOf(a))[0] : undefined; return at === undefined ? a : { ...a, rib: at.rib ?? null }; };
    const shown = done.map(goes), alike = (a: Act): readonly Act[] => shown.filter((b) => b.t === "shot" && b.rib === a.rib);
    const acts = shown.flatMap((a, i) => {
      // Absolute shuts in several hands, each an act of its own: said once for all of them (found 2026-12-25).
      if (a.t === "shutsIn" && shown.findIndex((b) => b.t === a.t) !== i) return [];
      // Many small blows are told once (asked for so, 2026-12-23).
      const many = (a.t === "shot" || a.t === "lob") && a.rib != null ? shown.filter((b) => b.t === a.t && b.n === a.n && b.rib != null && ask.blunt(foe, b) === ask.blunt(foe, a)) : [], bays = new Set(many.map((b) => b.rib)).size;
      if (bays > 1) { if (many[0] !== a) return []; if (a.t === "lob") return [ask.rain(a.n ?? 0, many.length, ask.blunt(foe, a), foe.kind)]; const at = (t: string): number => sum(of(t, (e) => e.by === foe.id && many.some((b) => b.rib === e.rib))), stops = at("block"), through = at("batter") + at("wound"); return [said([ask.rain(a.n ?? 0, bays, ask.blunt(foe, a), undefined, many.length, many.every((b) => ask.stays(foe, b))), stops > 0 ? (through > 0 ? `Of all that ${stops} is stopped, ${through} gets through.` : "Of all that nothing gets through.") : ""])]; }
      if (a.t === "none" && foe.acts.some((q) => q.t !== "none")) /* "Strikes for 32" and under it "Does nothing" (2026-12-26) */ return [];
      const all = a.t === "shot" ? alike(a) : [], told = all.at(-1) === a;
      const stops = told ? sum(of("block", (e) => e.by === foe.id && e.rib === a.rib)) : 0, through = told ? sum(end.events.filter((e) => goesIn(e) && e.by === foe.id && e.rib === a.rib)) : 0;
      return [said([ask.act(foe, a), stops > 0 ? `${all.length > 1 ? "Of all that " : ""}${through > 0 ? `${stops} is stopped, ${through} gets through.` : all.length > 1 ? "nothing gets through." : "It is stopped."}` : ""])];
    });
    // Her wounds bleed before the ships act, and what they would do is told all the same (2026-12-22, 2026-12-27).
    const bled = end.events.some((e) => e.t === "lost" && e.why === "bled");
    // Whoever holds it can make it fire at its own: that is said instead of what it can't do.
    for (const { to, n } of turnedOn(of("gun", (q) => q.id === foe.id))) { const at = foeOf(f, to); acts.push(`Strikes ${at === undefined || at.id === foe.id ? "itself" : ask.who(at.kind)} for ${n}.`); }
    // What a ship takes when another breaks is no act of its own: a wreck that is not there yet.
    if (of("seize", (e) => e.by === foe.id && thingOf(f, e.id) === undefined).length > 0) acts.push("Takes the wreck.");
    // The Cable is hauled in and does nothing to anybody: "Does nothing." under "Each hand hauls in 1" was read as the hauling that does nothing (2026-12-22).
    if (foe.kind === "cable") return breaks ? "All of it is in as the turn ends." : loses > 0 ? `${loses} comes in this turn.` : "";
    // The turn's damage ends where the piece does: one stopped a point short of that and lost a whole turn (found 2026-12-25).
    const left = ask.left(foe);
    const by = whence(f, foe, of("hurt", (e) => e.id === foe.id), ask.took), adds = by !== "" ? "" : ask.adds(foe).map(({ name, n }) => (n === loses ? `, by ${name}` : `, ${n} of it by ${name}`)).join("");
    return said([breaks ? `Breaks this turn${by !== "" ? by : adds === "" ? "" : `: loses ${loses}${adds}`}.` : loses > 0 ? `Loses ${loses} this turn${by}${adds}.` : "", breaks || left === null || loses < left ? "" : left === 0 ? "No more of it breaks this turn." : "That is all it can lose this turn.", ...acts, acts.length > 0 ? "" : breaks ? "" : caught ? (ask.goesOn(foe) ? "Caught: it can't strike." : "Caught: it does nothing.") : "Does nothing this turn.", bled && acts.length > 0 ? "But you bleed to death before that." : "", foe.rib !== null && passes(end, foe.id, foe.rib) ? "Its own blow passes it." : ""]);
  }
  const thing = thingOf(f, id);
  if (thing !== undefined) {
    const stops = sum(of("block", (e) => e.id === id)), used = -sum(of("grow", (e) => e.id === id && (e.n ?? 0) < 0)), after = thingOf(end.state, id);
    if (stops <= 0 && used <= 0) return "";
    return said([stops > 0 ? `Stops ${stops} this turn.` : "", used > 0 ? `The hand uses up ${used} of it.` : "", after === undefined ? "Then it is gone." : `${after.n} is left of it.`]);
  }
  const hand = handOf(f, id);
  if (hand !== undefined && hand.on !== null) {
    const after = handOf(end.state, id);
    if (of("slip", (e) => e.arm === id).length > 0) return "Lets go as the turn ends: its grip runs out.";
    if (after === undefined || after.on === null) return "Comes free as the turn ends.";
    // What it will hold with then, and not only that it tires: two caught ships came free at once and nobody had said so (the lead, 2026-12-22).
    const grip = ask.grip(hand);
    return grip !== null ? `Grip ${grip} next turn.` : after.grip < hand.grip ? `Grip ${after.grip} next turn.` : "";
  }
  return "";
}
