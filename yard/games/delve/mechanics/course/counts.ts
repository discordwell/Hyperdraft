// The counts the course keeps on a fight's screen (core mechanic.ts `CountDef`; BRIEF 5.33; LN172, LN174, LN177, LN226;
// A3 r2, the buildable critic's B4). Each reads what the screen shows: the Cairns standing and the lights lit (the course's
// blocks and what stands beside it, which the cards that count them read), and the ore dug this fight (the seam's line).
// Each `set` changes the state as a card or a rule would: a Cairn or a light taken away leaves the course and stays in
// the exhausted pile, where a thing waits while it stands, so the piles a turn draws from are as they were (the first
// reading threw it to the discard pile, and the next draw changed with it); the ore dug is the seam's books. Cairns set
// higher than stand are built, as Mason's Mallet builds one (A6 r1 builder, 2026-12-21; LN421, LN679): a Cairn made for
// the fight on the first free block, waiting in the exhausted pile while it stands. Before, the set only threw Cairns down,
// so no probe of content.core-share ever held one and every card that pays Cairns read unread. Lights are not built.
//
// Not declared, with why: a wall's health is on its block (a thing's own number, as beast leaves out a card's Loud); the
// edges Temper counts are counted inside a Work and stand nowhere between Works (ask T7-temper-counts); Cracks, Undermined,
// Blinded and Rise are the chassis's statuses.
//
// Each count's core mechanic (`CountDef.mechanic`) is its road's (LN190): cairn, lamplight, lode.
//
// This file does not import index.ts: index.ts reads `courseCounts()` as it loads.

import type { CardId, CountDef, EncSim, Json } from "../../../../packages/core/src/index.ts";
import { createCard, gainPlace, starterTier, toExhausted } from "../../../../packages/core/src/index.ts";
import type { Built, CourseState, FeedKind, Tier } from "../types.ts";
import { setOn } from "./age.ts";
import { heldData } from "./data.ts";
import { countsAs, fedCount, feedWeight, lightsLit, onCourse } from "./ops/counts.ts";
import { oreBeyondOf } from "./ops/dig.ts";

const stateOf = (s: Json): CourseState => s as unknown as CourseState;
const whole = (n: number): number => Math.max(0, Math.round(n));

/**
 * Takes things of `kind` away, the rightmost first, until the count of them is `n` or less; each card stays in the
 * exhausted pile, where it waited while it stood. A light beside the course counts too, so it goes before those on blocks.
 */
function throwDownTo(es: EncSim, c: CourseState, kind: FeedKind, n: number): void {
  const data = heldData(es);
  const weight = (b: Built): number => (kind === "light" ? feedWeight(c, data(b.card), kind, b.tier) : countsAs(c, data, kind, b));
  // A4 r3 fixer (2026-12-19; LN444, LN468): a wall that holds a Lamp Niche's light is a light lit too; what is taken is
  // its light, which goes dark, and the wall stands (it is no light by its card, so it was never taken and the count
  // stayed above `n`).
  const lampOnly = (b: Built): boolean => kind === "light" && b.lamp === true && onCourse(b) && weight(b) === 0;
  const counted = c.built.filter((b) => lampOnly(b) || (weight(b) > 0 && (kind !== "light" || b.at < 0 || onCourse(b)))).sort((a, b) => b.at - a.at);
  for (const b of counted) {
    if (fedCount(c, data, kind) <= n) return;
    if (lampOnly(b)) delete (b as { lamp?: true }).lamp;
    else c.built.splice(c.built.indexOf(b), 1);
  }
  // A4 r2 (LN444): a lit fight's own light is one of the lights lit, and goes last.
  if (kind === "light" && fedCount(c, data, kind) > n) (c as { litAlways: boolean }).litAlways = false;
}

/** The card a Cairn built by the count is: the pool's plain Cairn, the one Mason's Mallet stands (keepsakes.ts `MADE`). */
const BUILT_CAIRN = "delve_cairn";

/** The first block of the course nothing stands on, or null. */
function firstFree(c: CourseState): number | null {
  for (let x = 0; x < c.len; x++) if (!c.built.some((b) => b.at >= 0 && b.at <= x && x < b.at + b.width)) return x;
  return null;
}

/**
 * Builds Cairns on the first free blocks until `n` stand or no block is free: each a card made for the fight (lifetime
 * "encounter"), waiting in the exhausted pile while it stands, as a keepsake's Cairn does at a fight's start.
 */
function buildUpTo(es: EncSim, c: CourseState, n: number): void {
  const data = heldData(es);
  const tier = starterTier(es.game) as Tier;
  for (let at = firstFree(c); at !== null && fedCount(c, data, "cairn") < n; at = firstFree(c)) {
    const uid = createCard(es.run, BUILT_CAIRN as CardId, tier, "encounter", gainPlace(es.state));
    toExhausted(es, uid);
    const thing: Built = { uid, card: BUILT_CAIRN, tier, at, width: 1, health: 0, flat: false, n: 0 };
    const i = c.built.findIndex((b) => b.at > at);
    c.built.splice(i === -1 ? c.built.length : i, 0, thing);
    setOn(c, uid);
  }
}

/** Sets the Cairns standing to `n`: thrown down to it, or built up to it. */
function setCairns(es: EncSim, c: CourseState, n: number): void {
  if (fedCount(c, heldData(es), "cairn") > n) throwDownTo(es, c, "cairn", n);
  else buildUpTo(es, c, n);
}

const standing = (kind: FeedKind) => (es: EncSim, s: Json): number => fedCount(stateOf(s), heldData(es), kind);

/** The course's counts (`Mechanic.counts`), in the order the screen draws them. */
export function courseCounts(): readonly CountDef[] {
  return [
    {
      id: "cairns",
      name: "Cairns standing",
      on: "fight",
      read: standing("cairn"),
      set: (es, s, n) => setCairns(es, stateOf(s), whole(n)),
      // A4 r2 integrator (2026-12-19; LN443, the band content.counts-explained): it said every Cairn lifts the cards to
      // its right, which Lamp Cairn, Standing Stone, Twin Cairn and Heaped Cairn count as and do not, and left out the Guard
      // the Cairns give, which play shows most (Standing Stone, Behind the Cairns, the Braces a Cairn lifts).
      says: "Every Cairn I build, and every stone that counts as one, stands for the fight, and the cards that count them do more: Drive Home hits more times and Behind the Cairns gives me more Guard.",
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
      read: (es, s) => lightsLit(stateOf(s), heldData(es)),
      set: (es, s, n) => throwDownTo(es, stateOf(s), "light", whole(n)),
      says: "Each light I set stays lit and lights every foe, so I see each one's next move and the caves' night things hit no harder for the dark, and the lamplight cards count the lights lit.",
      // Set as the Work fires; a light on a block goes when laid over or thrown down. Taken away, foes are in the dark,
      // where the caves' night things hit harder. The first reading (24 Hard runs, 80 fights): it showed in 72, at the turn's end, and the
      // lamplight cards that count it met no run, so their hits are not claimed.
      claims: { raisedBy: ["turn"], loweredBy: [], does: [{ move: "guards", when: "turn-end" }] },
      mechanic: "lamplight",
    },
    {
      id: "dug",
      name: "ore dug or shaken loose this fight",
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
      says: "Digging the seam and shaking ore loose fill it; the ore dug is mine when the fight is won, for the forge, all but half of what is dug in a Work with Burst the Vein, which goes up in its blast.",
      // Raised by a dig on the face and loose ore, as the Work fires; never taken back (promise 7). Taken away, the
      // fight's progress falls with it.
      claims: { raisedBy: ["turn"], loweredBy: [], does: [{ move: "objective", when: "turn-end" }] },
      mechanic: "lode",
    },
    // A3 r2 fixer (the referee's F14; LN174, LN226): the ore dug beyond the seam's own, which Burst the Vein's tooltip
    // shows and its hits read (LN167 R5), declared beside the ore dug so content.count-twice reads the two apart: the ore
    // dug is the fight's pay, this is Burst the Vein's count. Raised as the Work fires (Follow the Vein, Strip the Seam,
    // Mother Lode, loose ore); never taken back. Taken away, a Burst the Vein hits for less.
    {
      id: "beyond",
      name: "ore beyond the seam's own",
      on: "fight",
      read: (_es, s) => oreBeyondOf(stateOf(s)),
      set: (_es, s, n) => {
        stateOf(s).beyond = whole(n);
      },
      // A4 r2 integrator (2026-12-19; the band content.counts-explained): play shows Burst the Vein felling foes with it
      // most, and the sentence said only that it hits.
      says: "Ore I dig past what the seam held, by Follow the Vein, Strip the Seam or Mother Lode, or shake loose, fills it; Burst the Vein hits every foe for each, and for each ore I dig in its own Work, and can fell them.",
      claims: { raisedBy: ["turn"], loweredBy: [], does: [{ move: "out", when: "turn-end" }, { move: "hurts", when: "turn-end" }] },
      mechanic: "lode",
    },
  ];
}
