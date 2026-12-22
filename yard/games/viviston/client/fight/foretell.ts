// What a card says will happen. Every sentence is read from the same end of the turn that the numbers on the board are
// read from (`Rules.ends`), so that a card and a number can never tell two stories (the lead, 2026-12-22: a wound of 5
// under a hand of 3 said "Bleeds 5" beside a drop that said 2).

import type { Act, Ev, Fight, Foe, Hand, Tried } from "./seam.ts";
import { passes } from "./drag.ts";
import { foeOf, handOf, isWound, thingOf } from "./seam.ts";

const sum = (events: readonly Ev[]): number => events.reduce((n, e) => n + (e.n ?? 0), 0);
const said = (lines: readonly string[]): string => lines.filter((x) => x !== "").join(" ");
/** What the rules say when a foe's act is done. An act that is not here is one of the foe's own, and says its name: a caught Cutter that still scraped seemed to cut as well (player five, 2026-12-22). */
const DONE: Readonly<Record<string, (e: Ev, f: Foe, a: Act) => boolean>> = {
  shot: (e, f) => e.by === f.id && ["wound", "block", "blank", "unknown"].includes(e.t),
  lob: (e, f) => e.by === f.id && e.t === "lob",
  blast: (e, f) => (e.id === f.id && e.t === "blast") || (e.by === f.id && e.t === "unknown"),
  call: (e, f) => e.by === f.id && e.t === "call", seize: (e, f) => e.by === f.id && e.t === "seize", lift: (e, f) => e.by === f.id && e.t === "seize",
  stick: (e, f) => e.by === f.id && e.t === "stick", cut: (e, f) => e.by === f.id && e.t === "cut", leave: (e, f) => e.id === f.id && e.t === "leave",
  mend: (e, f, a) => e.t === "mend" && e.id === (a.id ?? f.id), light: (e) => e.t === "dark",
};
/** Whether an act of a foe is done at this end of the turn. One that only gets ready is, unless the foe is held or broken. */
export function does(f: Foe, a: Act, end: Tried, caught: boolean): boolean {
  if ((a.in ?? 0) > 0 || a.t === "load" || a.t === "none") return !caught && foeOf(end.state, f.id) !== undefined;
  const done = DONE[a.t] ?? ((e: Ev) => e.by === f.id && e.t === "act" && e.act === a.t);
  return end.events.some((e) => done(e, f, a));
}
/** `caught`: whether the foe is held now. `goesOn`: whether it still does something then, by its own line. `act`: one act of a foe in the words of the fight. */
/** `adds`: whose words make a ship lose more than their grip would, and by how much. */
export type Ask = { readonly adds: (f: Foe) => readonly { readonly name: string; readonly n: number }[]; readonly caught: (f: Foe) => boolean; readonly goesOn: (f: Foe) => boolean; readonly act: (f: Foe, a: Act) => string; /** The grip a hand has as the next turn begins, where that is certain. */ readonly grip: (a: Hand) => number | null };

/** What happens to this as the turn ends; "": nothing that needs saying. */
export function foretell(f: Fight, id: string, end: Tried, ask: Ask): string {
  const of = (t: string, more: (e: Ev) => boolean): readonly Ev[] => end.events.filter((e) => e.t === t && more(e));
  if (isWound(id)) {
    const rib = +id[1]!, bleeds = sum(of("bleed", (e) => e.rib === rib)), more = sum(of("wound", (e) => e.rib === rib)), shuts = of("knit", (e) => e.rib === rib).at(-1)?.left === 0;
    return said([bleeds > 0 ? `Bleeds ${bleeds} as the turn ends.` : shuts ? "It closes as the turn ends." : "It bleeds nothing this turn.", more > 0 ? `Then a hit opens it by ${more}.` : ""]);
  }
  const foe = foeOf(f, id.startsWith("x") ? id.slice(1).split(".")[0] : id);
  if (foe !== undefined) {
    const caught = ask.caught(foe), loses = sum(of("hurt", (e) => e.id === foe.id)), breaks = of("break", (e) => e.id === foe.id).length > 0, acts = foe.acts.filter((a) => does(foe, a, end, caught)).map((a) => {
      const stops = a.t === "shot" ? sum(of("block", (e) => e.by === foe.id && e.rib === a.rib)) : 0, through = a.t === "shot" ? sum(of("wound", (e) => e.by === foe.id && e.rib === a.rib)) : 0;
      return said([ask.act(foe, a), stops > 0 ? (through > 0 ? `${stops} is stopped, ${through} gets through.` : "It is stopped.") : ""]);
    });
    return said([breaks ? "Breaks this turn." : loses > 0 ? `Loses ${loses} this turn${ask.adds(foe).map(({ name, n }) => `, ${n} of it by ${name}`).join("")}.` : "", ...acts, acts.length > 0 ? "" : breaks ? "" : caught ? (ask.goesOn(foe) ? "Caught: it can't fire." : "Caught: it does nothing.") : "Does nothing this turn.", foe.rib !== null && passes(end, foe.id, foe.rib) ? "Its own shot passes it." : ""]);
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
    if (of("slip", (e) => e.arm === id).length > 0) return "Slips as the turn ends.";
    if (after === undefined || after.on === null) return "Comes free as the turn ends.";
    // What it will hold with then, and not only that it tires: two caught ships came free at once and nobody had said so (the lead, 2026-12-22).
    const grip = ask.grip(hand);
    return grip !== null ? `Grip ${grip} next turn.` : after.grip < hand.grip ? `Tires to ${after.grip} as the turn ends.` : "";
  }
  return "";
}
