// The probe pack's statuses (T4 unit pack, round 2; synthesis 8.5, 13.1; content/keys.ts): the four the cage writes,
// each a behaviour from core's list (core statuses.ts).
//
// - Cornered: a thing that got out of the cage hits harder for each time it got out, until it is caged (2.6). Core's
//   `hitBonus`, never ticking: the cage's port sets its stacks from the thing's shown hit at `cornerBps` for each time,
//   and it goes with the thing into its cell.
// - Starstruck: its hits land softer until it is caged (Selfie, Free Samples). Core's `dealsLess` at the
//   content's `shakenBps`, never ticking and with no cap (A3 r1, B6: its stacks add, and Meet and Greet reads them). Its
//   softening is one share at any number of stacks (core's `dealsLess` is a factor, never compounded; the fixer's F1:
//   a softening per stack would fall toward a hit of nothing, the safe wait LN180 forbids).
// - The Counting Man's count: every hit after a move he makes or loses lands harder (12.4). Core's `hitBonus`, never
//   ticking, under the classic Grit key, so the turn search's leaf reads it as the hit bonus it is (sim eval.ts
//   `statusValue`).
// - The bag: what the Doorman makes of a deck past the cards he lets in free (mechanics/cage/bag.ts). Core's `hitBonus`,
//   never ticking, and no card takes it off.
//
// Jumpy, a prize, Hiding and the pool's marks (Jittery, Creeped Out, Special Guest, On Camera) are the cage's marks,
// not statuses (types.ts `CageState`): core's four behaviours hold none that only marks. Round 1's Shaken and Riled are
// the pen's, under the tag beast-v0.5, and the classic Exposed and Bleeding it kept for the leaf are gone: the leaf
// reads a missing key as none (ask T4-leaf-statuses, closed).
//
// Each note opens with its status's name, so two notes under one thing can be told apart, and says what the status does
// in the numbers the pack's tuning states. A3 r1 (the fixer's F3; TT-0.4: a list comes from the list the rule reads):
// each note ends with the pack's cards that answer it, rendered from the cards whose faces carry an answer word
// (`ANSWERS`), so a note says what the pack holds and a pack with no such card reads as before.

import type { StatusDef, StatusKey, StatusTable } from "../../../packages/core/src/index.ts";
import type { Kind } from "../mechanics/cage/cards.ts";
import { KINDS } from "../mechanics/cage/cards.ts";
import { CAGE_TUNING } from "../mechanics/cage/tuning.ts";
import { BAG, COUNTED, CORNERED, STARSTRUCK } from "./keys.ts";

/** The share a basis-point factor says, as a person says it: "half again", "a quarter". */
export function share(bps: number): string {
  const said: Readonly<Record<number, string>> = { 2500: "a quarter", 5000: "half", 7500: "three quarters" };
  return said[bps] ?? `${bps / 100}%`;
}

/** The pack's Starstruck factor (`tuning.shakenBps` in content/index.ts): what a Starstruck thing's hit keeps. */
export const STARSTRUCK_BPS = 7500;


/** The pack's own cards, and the makers each count's sentence names: the pack never changes, and every page of a fight says each (2026-12-23). */
const PACK = Object.values(KINDS) as readonly Kind[];
const packMakers = new Map<string, readonly string[]>();

function makers(words: readonly string[], kinds: readonly Kind[]): readonly string[] {
  const asked = words.join(" ");
  const known = kinds === PACK ? packMakers.get(asked) : undefined;
  if (known !== undefined) return known;
  const names = kinds.filter((k) => [...k.base.ops, ...k.upgraded.ops].some((o) => "cage" in o && words.includes(o.cage as string))).map((k) => k.name);
  if (kinds === PACK) packMakers.set(asked, names);
  return names;
}

const listed = (names: readonly string[]): string => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]!}`);

/**
 * The pack's cards whose faces carry any of `words`, by name in the pack's order, as a person says a list ("Peekaboo
 * and Nowhere to Hide"): what a count's sentence names as its makers (A3 r2, judge-true-text TT-7: each sentence named one
 * maker where the pool has two or three), from the cards themselves, as `answersTo` names the answers.
 */
export function makersOf(words: readonly string[], verb: { readonly one: string; readonly many: string }, kinds: readonly Kind[] = PACK): string {
  const names = makers(words, kinds);
  return names.length === 0 ? `No card ${verb.one}` : `${listed(names)} ${names.length === 1 ? verb.one : verb.many}`;
}

/** The same cards by name alone, for a sentence that has its verb already: "It comes from Peekaboo and Nowhere to Hide." */
export const makersNamed = (words: readonly string[]): string => listed(makers(words, PACK));

/**
 * The card words that answer a status (A3 r1, the fixer's F3), each with the statuses it acts on and the verb its note
 * says it by: `unstar` spends Starstruck (Meet and Greet), `uncount` takes Cornered and the count off (Lose Count). The words' rules
 * are mechanics/cage/ops/marks.ts's.
 */
export const ANSWERS: Readonly<Record<string, { readonly on: readonly StatusKey[]; readonly verb: string }>> = {
  unstar: { on: [STARSTRUCK], verb: "cashes it in" },
  uncount: { on: [CORNERED, COUNTED], verb: "takes it off" },
};

/**
 * The sentences naming the cards of `kinds` that answer `status`, in the pack's order: "The card Lose Count takes it off."
 * That it is a card is said, since the run may never have shown it (a first player, 2026-12-22).
 */
export function answersTo(status: StatusKey, kinds: readonly Kind[]): string[] {
  return kinds.flatMap((k) => {
    const words = new Set([...k.base.ops, ...k.upgraded.ops].flatMap((o) => ("cage" in o ? [o.cage as string] : [])));
    const verbs = Object.entries(ANSWERS).filter(([w, a]) => words.has(w) && a.on.includes(status)).map(([, a]) => a.verb);
    return verbs.length === 0 ? [] : [`The card ${k.name} ${verbs.join(" and ")}.`];
  });
}

/** The game's status table, each note ending with the answers `kinds` holds (the pack's, by default). */
export function statusTable(kinds: readonly Kind[] = Object.values(KINDS) as Kind[]): StatusTable {
  const note = (id: StatusKey, says: string): string => [says, ...answersTo(id, kinds)].join(" ");
  const own: readonly StatusDef[] = [
    {
      id: CORNERED,
      behaviour: "hitBonus",
      ticks: "never",
      name: "harder hits",
      note: note(CORNERED, `harder hits: it got out of your cage, and each of its hits lands ${share(CAGE_TUNING.cornerBps)} again as hard for each time, until a door shuts on it.`),
    },
    {
      id: STARSTRUCK,
      behaviour: "dealsLess",
      ticks: "never",
      name: "Starstruck",
      // A3 r1 (B6; synthesis 7, 9.4): it never ticks and has no cap, so it lasts until the thing is caged and its stacks
      // add. T5 r7's note said its next turn, when it lasted one move.
      note: note(STARSTRUCK, `Starstruck: its hits are ${share(10000 - STARSTRUCK_BPS)} softer until a door shuts on it.`),
    },
    // The Counting Man's count (12.4; LN74: the last boss threatens on his own turns and ramps, never idles). A3 r1: Lose
    // Count takes it off, so its note no longer says it never comes down.
    { id: COUNTED, behaviour: "hitBonus", ticks: "never", name: "growing hits", note: note(COUNTED, "growing hits: each of its moves makes its hits harder, until a door shuts on it.") },
    { id: BAG, behaviour: "hitBonus", ticks: "never", name: "Your bag", note: note(BAG, "Your bag: he looked in it, and every hit lands 1 harder for each card past the ones he lets in free.") },
  ];
  return own;
}

/** The game's status table: the cage's four. */
export const STATUSES: StatusTable = statusTable();
