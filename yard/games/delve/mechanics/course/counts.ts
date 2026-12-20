// The counts the course keeps on a fight's screen (core mechanic.ts `CountDef`; BRIEF 5.33; LN172, LN174, LN177, LN226;
// A3 r2, the buildable critic's B4). Each reads what the screen shows: the Cairns standing and the lights lit (the course's
// blocks and what stands beside it, which the cards that count them read), and the ore dug this fight (the seam's line).
// Each `set` changes the state as a card or a rule would: a Cairn or a light taken away leaves the course and stays in
// the exhausted pile, where a thing waits while it stands, so the piles a turn draws from are as they were (the first
// reading threw it to the discard pile, and the next draw changed with it); none is built by a count; the ore dug is
// the seam's books.
//
// Not declared, with why: a wall's health is on its block (a thing's own number, as beast leaves out a card's Loud); the
// edges Temper counts are counted inside a Work and stand nowhere between Works (ask T7-temper-counts); Cracks, Undermined,
// Blinded and Rise are the chassis's statuses.
//
// Each count's core mechanic (`CountDef.mechanic`) is its road's (LN190): cairn, lamplight, lode.
//
// This file does not import index.ts: index.ts reads `courseCounts()` as it loads.

import type { CountDef, EncSim, Json } from "../../../../packages/core/src/index.ts";
import type { Built, CourseState, FeedKind } from "../types.ts";
import { dataFn } from "./data.ts";
import { fedCount, feedWeight, lightsLit, onCourse } from "./ops/counts.ts";
import { oreBeyondOf } from "./ops/dig.ts";

const stateOf = (s: Json): CourseState => s as unknown as CourseState;
const whole = (n: number): number => Math.max(0, Math.round(n));

/**
 * Takes things of `kind` away, the rightmost first, until the count of them is `n` or less; each card stays in the
 * exhausted pile, where it waited while it stood. A light beside the course counts too, so it goes before those on blocks.
 */
function throwDownTo(es: EncSim, c: CourseState, kind: FeedKind, n: number): void {
  const data = dataFn(es.game);
  // A4 r3 fixer (2026-12-19; LN444, LN468): a wall that holds a Lamp Niche's light is a light lit too; what is taken is
  // its light, which goes dark, and the wall stands (it is no light by its card, so it was never taken and the count
  // stayed above `n`).
  const lampOnly = (b: Built): boolean => kind === "light" && b.lamp === true && onCourse(b) && feedWeight(data(b.card), kind) === 0;
  const counted = c.built.filter((b) => lampOnly(b) || (feedWeight(data(b.card), kind) > 0 && (kind === "light" ? b.at < 0 || onCourse(b) : onCourse(b)))).sort((a, b) => b.at - a.at);
  for (const b of counted) {
    if (fedCount(c, data, kind) <= n) return;
    if (lampOnly(b)) delete (b as { lamp?: true }).lamp;
    else c.built.splice(c.built.indexOf(b), 1);
  }
  // A4 r2 (LN444): a lit fight's own light is one of the lights lit, and goes last.
  if (kind === "light" && fedCount(c, data, kind) > n) (c as { litAlways: boolean }).litAlways = false;
}

const standing = (kind: FeedKind) => (es: EncSim, s: Json): number => fedCount(stateOf(s), dataFn(es.game), kind);

/** The course's counts (`Mechanic.counts`), in the order the screen draws them. */
export function courseCounts(): readonly CountDef[] {
  return [
    {
      id: "cairns",
      name: "Cairns standing",
      on: "fight",
      read: standing("cairn"),
      set: (es, s, n) => throwDownTo(es, stateOf(s), "cairn", whole(n)),
      // A4 r2 integrator (2026-12-19; LN443, the band content.counts-explained): it said every Cairn lifts the cards to
      // its right, which Waymark, Standing Stone, Guide Stone and Heaped Cairn count as and do not, and left out the Guard
      // the Cairns give, which play shows most (Standing Stone, Stand Behind the Stones, the Braces a Cairn lifts).
      says: "Every Cairn I build, and every stone that counts as one, stands for the fight, and the cards that count them do more: Drive Home hits more times and Stand Behind the Stones gives me more Guard.",
      // Built as the Work fires; thrown down by Landslide, or laid over on a full course. Taken away, the cards to their
      // right fire lower and Drive Home hits fewer times: foes keep health, and Wren has less Guard.
      claims: { raisedBy: ["turn"], loweredBy: ["turn"], does: [{ move: "guards", when: "turn-end" }, { move: "hurts", when: "turn-end" }] },
      mechanic: "cairn",
    },
    // A4 r2 (2026-12-18, LN444, the owner: "how many lights do you have going at any given turn ... show this on the
    // left"): the one count of light (ops/counts.ts `lightsLit`), by the name every card says it by; the fight page draws
    // it on Wren's side (client/table.tsx `lightsChip`).
    {
      id: "lights",
      name: "lights lit",
      on: "fight",
      read: (es, s) => lightsLit(stateOf(s), dataFn(es.game)),
      set: (es, s, n) => throwDownTo(es, stateOf(s), "light", whole(n)),
      says: "Each light I set stays lit and lights every foe, so foes in the dark cannot get past my Guard, and the lamplight cards count the lights lit.",
      // Set as the Work fires; a light on a block goes when laid over or thrown down. Taken away, foes are in the dark and
      // their hits pass Guard. The first reading (24 Hard runs, 80 fights): it showed in 72, at the turn's end, and the
      // lamplight cards that count it met no run, so their hits are not claimed.
      claims: { raisedBy: ["turn"], loweredBy: [], does: [{ move: "guards", when: "turn-end" }] },
      mechanic: "lamplight",
    },
    {
      id: "dug",
      name: "ore dug this fight",
      on: "fight",
      read: (_es, s) => {
        const c = stateOf(s);
        return c.dug + c.loose;
      },
      set: (_es, s, n) => {
        const c = stateOf(s);
        c.dug = whole(n);
        c.loose = 0;
      },
      says: "Digging the seam's face and shaking ore loose fill it; the ore dug is mine when the fight is won, for the forge.",
      // Raised by a dig on the face and loose ore, as the Work fires; never taken back (promise 7). Taken away, the
      // fight's progress falls with it.
      claims: { raisedBy: ["turn"], loweredBy: [], does: [{ move: "objective", when: "turn-end" }] },
      mechanic: "lode",
    },
    // A3 r2 fixer (the referee's F14; LN174, LN226): the ore dug beyond the seam's own, which Burst the Vein's tooltip
    // shows and its hits read (LN167 R5), declared beside the ore dug so content.count-twice reads the two apart: the ore
    // dug is the fight's pay, this is Burst the Vein's count. Raised as the Work fires (Follow the Vein, Hammer and Gad,
    // Dowsing past the seam's own, Mother Lode, loose ore); never taken back. Taken away, a Burst the Vein hits for less.
    {
      id: "beyond",
      name: "ore dug beyond the seam's own",
      on: "fight",
      read: (_es, s) => oreBeyondOf(stateOf(s)),
      set: (_es, s, n) => {
        stateOf(s).beyond = whole(n);
      },
      // A4 r2 integrator (2026-12-19; the band content.counts-explained): play shows Burst the Vein felling foes with it
      // most, and the sentence said only that it hits.
      says: "Ore I dig past what the seam held, by Follow the Vein, Hammer and Gad, Dowsing or Mother Lode, fills it; Burst the Vein hits every foe for each, and can fell them.",
      claims: { raisedBy: ["turn"], loweredBy: [], does: [{ move: "out", when: "turn-end" }, { move: "hurts", when: "turn-end" }] },
      mechanic: "lode",
    },
  ];
}
