// What is said while an act of the fight plays: at most one line, hers or a foe's, and mostly none. The words are the
// story's (story/said.ts). Nothing is remembered here: what was said before is handed in, so an act taken back and done
// again says the same.

import type { State } from "../../fight/types.ts";
import { SHE_SAYS, SHE_SAYS_IN, THEY_SAY } from "../../story/said.ts";
import { rules } from "./rules.ts";
import type { Ev, Fight, Foe } from "./seam.ts";
import { foeOf, handOf, isWound } from "./seam.ts";

export type Moment = {
  /** The act that plays: "grab:a3:f1", "end". */
  readonly key: string;
  readonly events: readonly Ev[];
  readonly before: Fight;
  readonly after: Fight;
  /** Every line said in this run, hers and theirs. */
  readonly said: ReadonlySet<string>;
  /** The turn in which she, and in which any foe, last said something in this fight. */
  readonly spoke: { readonly her: number | null; readonly them: number | null };
};
/** `who`: "her", or a foe that is there before the act or after it. `at`: the index of the event it is said at; the number of events: after all of them. */
export type Line = { readonly who: string; readonly says: string; readonly at: number };

type Hers = keyof typeof SHE_SAYS;
type Theirs = keyof typeof THEY_SAY;
/** Something that could be said. `odds`: how often such a moment is not let pass. */
type May = { readonly who: string; readonly at: number; readonly odds: number; readonly lines: readonly string[] };

const LAST = "everythingInItsPlace";
/** Nobody is aboard, or they have been told not to be heard. */
const MUTE: ReadonlySet<string> = new Set(["blockship", "cable", "fireship", "pigeon", "seenAndNotHeard"]);
const PRIVATE: ReadonlySet<string> = new Set(["greaser", "tagalong", "tick", "wrecker"]);
/** Foes that have no gun to mind. */
const UNARMED: ReadonlySet<string> = new Set(["bumboat", "bosun", "cutter", "hospital", "limpet", "loft"]);
/** What is the first of its kind in a run: how she meets them, and how they begin. */
const OPENS: ReadonlySet<string> = new Set([SHE_SAYS.foeCaught[0], THEY_SAY.aboutToFire[0], THEY_SAY.shortHanded[0]]);
/** A shot no foe fires in passing, a throw she is pleased with, and the share of her blood under which she is not well. */
const BIG_SHOT = 15, BIG_THROW = 14, LOW = 0.3;

/** A number from 0 to 1 that is the same for the same board and the same word. */
function chance(m: Moment, word: string): number {
  const b = m.before;
  let h = 0x811c9dc5;
  for (const c of `${word}|${m.key}|${b.turn}|${b.blood}|${m.said.size}|${b.arms.map((a) => a.id + a.card).join()}|${b.foes.map((f) => f.kind + f.hull).join()}`) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0;
  // The last letters would hardly move the high bits.
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
  return ((h ^ (h >>> 13)) >>> 0) / 2 ** 32;
}

export function speak(m: Moment): Line | null {
  const act = (m.before as unknown as Partial<State>).act ?? 1, { turn } = m.before;
  const last = m.before.foes.find((f) => f.kind === LAST);
  const may = {
    her: m.spoke.her !== turn,
    // Every other turn; the last ship has nine lines to get through, and all of them matter.
    them: m.spoke.them === null || turn - m.spoke.them >= (last === undefined ? 2 : 1),
  };
  for (const it of last === undefined ? heard(m, act) : inTheLast(m, act, last)) {
    // That the last ship comes open is said whatever she has said this turn: it happens once, and he speaks after it.
    if (!(it.who === "her" ? may.her || it.lines === SHE_SAYS.brokenOpen : may.them)) continue;
    const left = it.lines.filter((x) => !m.said.has(x));
    if (left.length === 0 || chance(m, `${it.who}${it.at}`) >= it.odds) continue;
    // The last ship's lines have an order; every other is as good as the next.
    const says = left.find((x) => OPENS.has(x)) ?? left[it.lines === THEY_SAY.departments || it.lines === THEY_SAY.provost ? 0 : Math.floor(chance(m, "line") * left.length)];
    if (says !== undefined) return { who: it.who, says, at: it.at };
  }
  return null;
}

/** Hers for a moment: the act's own while there are any, then those for every act. */
function hers(m: Moment, act: number, of: Hers): readonly string[] {
  const own = act === 2 || act === 3 ? (SHE_SAYS_IN[act][of] ?? []) : [];
  return own.some((x) => !m.said.has(x)) ? own : SHE_SAYS[of];
}
/** Theirs, as far as this one would say them. */
function theirs(f: Foe, ...of: readonly Theirs[]): readonly string[] {
  if (MUTE.has(f.kind)) return [];
  if (f.kind === "bumboat") return THEY_SAY.bumboat;
  const all = of.flatMap((x): readonly string[] => THEY_SAY[x]);
  return f.kind === "leastSaid" ? all.filter((x) => x.split(" ").length <= 4) : all;
}

const isShot = (e: Ev): boolean => e.t === "wound" || e.t === "block" || e.t === "blank" || e.t === "lob";
/** What she is shown of a foe's next shots. */
const shots = (f: Foe | undefined): readonly number[] => (f?.acts ?? []).flatMap((a) => ((a.t === "shot" || a.t === "lob") && (a.in ?? 0) === 0 ? [a.n ?? 0] : []));

/** What this act gives anybody to say, the weightiest first. */
function heard(m: Moment, act: number): readonly May[] {
  const { before, after, events } = m, [verb, what = "", on = ""] = m.key.split(":"), end = verb === "end", all = events.length, out: May[] = [];
  const add = (who: string, at: number, odds: number, lines: readonly string[]): void => { if (lines.length > 0) out.push({ who, at, odds, lines }); };
  const her = (of: Hers, at: number, odds: number): void => add("her", at, odds, hers(m, act, of));
  const them = (f: Foe | undefined, at: number, odds: number, ...of: readonly Theirs[]): void => { if (f !== undefined) add(f.id, at, odds, theirs(f, ...of)); };
  const first = chance(m, "first") < 0.5;
  /** Both have something to say to it, and only one of them can. */
  const either = (hers: () => void, others: () => void): void => { if (first) { hers(); others(); } else { others(); hers(); } };

  // Weighty.
  const caught = end ? undefined : after.foes.find((f) => { const was = foeOf(before, f.id); return was !== undefined && rules.caught(after, f) && !rules.caught(before, was); });
  if (caught !== undefined) either(
    () => add("her", all, 0.55, hers(m, act, "foeCaught").filter((x) => !(UNARMED.has(caught.kind) && x.includes("Put that down")))),
    () => them(caught, all, 0.4, "caught"),
  );
  const broke = events.findIndex((e) => e.t === "break"), gone = foeOf(before, events[broke]?.id);
  if (broke >= 0) either(() => her("foeBroken", broke, 0.3), () => them(gone, broke, 0.45, "breaking"));
  const flown = verb === "throw" ? events.findIndex((e) => e.t === "hurt" && e.id === on && (e.n ?? 0) >= (what[0] === "c" ? BIG_THROW / 2 : BIG_THROW)) : -1;
  if (flown >= 0) {
    if (what[0] === "c") her("boxThrown", flown, 0.3);
    her("bigThrow", flown, 0.35);
  }
  const wound = events.findIndex((e) => e.t === "wound" && (e.n ?? 0) > 0);
  if (wound >= 0 && before.wounds.every((w) => w.n === 0 && w.was === 0)) her("firstWound", wound, 1);
  if (after.over === null && after.blood < after.max * LOW && before.blood >= before.max * LOW) her("bloodLow", all, 1);

  // Small.
  if (end) {
    const taken = events.findIndex((e) => e.t === "seize" || e.t === "stick");
    if (taken >= 0) them(foeOf(before, events[taken]?.by), taken, 0.8, "takesSomething");
    const wide = events.findIndex((e) => e.t === "blank" || (e.t === "block" && e.id?.[0] === "f"));
    if (wide >= 0) them(foeOf(before, events[wide]?.by), wide, 0.8, "missed");
    // It speaks while there is still a hand to put something there.
    const big = after.over !== null ? undefined : after.foes.find((f) => shots(f).some((n) => n >= BIG_SHOT) && !rules.caught(after, f));
    them(big, all, 0.35, "aboutToFireBig");
    const fires = events.findIndex((e) => isShot(e) && foeOf(before, e.by) !== undefined), gun = foeOf(before, events[fires]?.by);
    if (before.foes.reduce((n, f) => n + (MUTE.has(f.kind) || rules.caught(before, f) ? 0 : shots(f).length), 0) >= 3) them(gun, fires, 0.6, "aboutToFireOften");
    if (gun !== undefined && PRIVATE.has(gun.kind)) them(gun, fires, 0.3, "privateer");
    // From the Ring on it is mostly somebody who has never done this.
    if (gun !== undefined && act > 1 && !PRIVATE.has(gun.kind)) them(gun, fires, 0.6, "shortHanded");
    them(gun, fires, 0.75, "aboutToFire", ...(before.turn > 1 ? (["aboutToFireAgain"] as const) : []));
    them(before.foes.find((f) => f.kind === "bumboat"), 0, 0.35, "bumboat");
    if (wound >= 0) her("wound", wound, 0.25);
    const lost = events.findIndex((e) => e.t === "gone" && e.id?.[0] === "c");
    if (lost >= 0) her("containerDropped", lost, 0.3);
  } else {
    const hand = handOf(before, what), held = foeOf(before, hand?.on);
    if ((verb === "drop" || verb === "move") && held !== undefined && foeOf(after, held.id) !== undefined) her("foeLetGo", all, 0.6);
    if ((verb === "drop" || verb === "move") && hand?.on?.[0] === "c") her("containerDropped", all, 0.4);
    if ((verb === "grab" || verb === "move") && isWound(on) && handOf(after, what)?.on === on) {
      // "It's shut." only of one that is (player seven, 2026-12-22).
      const open = rules.ends(after).events.some((e) => e.t === "bleed" && e.rib === Number(on[1]) && (e.n ?? 0) > 0);
      add("her", all, 0.25, hers(m, act, "woundHeld").filter((x) => !open || !/shut|stopped/.test(x)));
    }
    const busy = (f: Fight): boolean => f.arms.length > 0 && f.arms.every((a) => a.on !== null);
    if (busy(after) && !busy(before)) her("noHandFree", all, 0.2);
  }
  return out;
}

/** The last ship: every department is one man, and nobody says so. It comes open once, and then he speaks for himself. */
function inTheLast(m: Moment, act: number, last: Foe): readonly May[] {
  const left = foeOf(m.after, last.id)?.hull ?? 0, half = last.max / 2, open = last.hull <= half, opens = !open && left > 0 && left <= half;
  if (opens) return [{ who: "her", at: m.events.findIndex((e) => e.t === "hurt" && e.id === last.id && (e.left ?? Infinity) <= half), odds: 1, lines: SHE_SAYS.brokenOpen }];
  const fires = m.key === "end" ? m.events.findIndex((e) => isShot(e) && foeOf(m.before, e.by)?.kind === "station") : -1;
  const his: May[] = fires < 0 ? [] : [open ? { who: last.id, at: fires, odds: 1, lines: THEY_SAY.provost } : { who: m.events[fires]?.by ?? last.id, at: fires, odds: 1, lines: THEY_SAY.departments }];
  // Hers go on as in any other fight.
  return [...his, ...heard(m, act).filter((x) => x.who === "her")];
}
