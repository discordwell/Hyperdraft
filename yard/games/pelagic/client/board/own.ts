// What a hunter's own rule comes to on the page (mechanics/fall/own.ts): the count its plate says, the number its body wears,
// and what the plan makes of both (the owner, 2026-12-21: "I want to make the mechanic something that a human will infer,
// without text, simply from how the visual elements work"). Read from the observation and the engine's own run of the turn;
// no rule is worked out here, and no word is known but by what it counts.

import type { EnemyView, IntentView } from "../../../../packages/core/src/index.ts";
import type { HunterView } from "../../mechanics/fall/observe.ts";
import { UP_NOW } from "../../mechanics/fall/own.ts";
import { FALL_EV } from "../../mechanics/types.ts";
import { figureOf } from "../../skin/roster.ts";
import type { Ahead, Outcome } from "../shape.tsx";

type Said = NonNullable<HunterView["own"]>;
export type Own = {
  readonly word: Said["word"];
  readonly says: string;
  readonly count: Said["count"];
  /** What is so at this moment, in words, where the count does not say it. */
  readonly now: string | null;
  /** The turn it does by itself what it waits to do; null once it has. */
  readonly until: number | null;
  /** The health its rule has put on it: there is so much more of it. */
  readonly grown: number;
  /** The plan wakes it: the turn it strikes from. */
  readonly wakes: number | null;
  /** Whom of hers it has swallowed, by their figures, and whom the plan adds. */
  readonly holds: readonly string[];
  readonly adds: readonly string[];
  /** How many of hers it has inside, now and by the plan. */
  readonly inside: { readonly now: number; readonly then: number };
  /** How hard each strike is that it adds, and what its next turn's come for (mechanics/fall/own.ts `OwnView`). */
  readonly owes: number | null;
  readonly ahead: readonly number[] | null;
  /** What the count comes to with the key in the hand and by the end of the plan, where that is another number. */
  readonly then: number | null;
  /** What its body shows (skin/poses.ts `Motion.n`), now and by the plan. */
  readonly wears: number;
  readonly will: number;
  /** Of one that takes only so much in a turn and then jets off, while that holds: the share of it that it has had, now and by the plan. */
  readonly jet: { readonly had: number; readonly will: number } | null;
  /** Of a boss, whose rule turns its fight once: how, and what comes then, until it has; whether it has; and whether this plan turns it. */
  readonly later: string | null;
  readonly turned: boolean;
  readonly turns: boolean;
  /** The health at which it does, where that is what turns it; null once it has. */
  readonly at: number | null;
  /** For how many rounds it does not count, for a card of hers that crossed it out, or that would from where it is held; 0 while it counts. */
  readonly hushed: number;
};
/** It sleeps, and nothing of the plan wakes it: it sleeps through this turn. */
export const sleepsOn = (own: Own): boolean => own.word === "sleeps" && own.until !== null && own.wakes === null && own.hushed === 0;

/** A boss's rule in one line: pointing at it, or a tap, says all of it. */
function shortRule(own: Own): string {
  switch (own.word) {
    case "sword": return own.turned ? "His sword is broken" : "A guard that lives gets his sword";
    case "mouth": return own.turned ? "Her light is out" : "Strikers stay in her mouth";
    case "smallest": return own.turned ? `He eats the ${own.wears} smallest each turn` : "He eats the smallest each turn";
    case "inks": return "His ink takes your next two cards. Damage to him clears it";
    case "whale": return own.turned ? "Nothing is left of the whale" : "He eats of the whale each turn, and strikes harder for good";
    case "blood": return own.turned ? "He cannot stop bleeding" : "His pack bites whoever bled";
    case "steals": return own.turned ? "He takes no more" : "He takes your most expensive card";
    case "blinds": return own.turned ? "She takes the two colours whose cards cost you most" : "The colour whose cards cost you most gives no mana next turn";
    case "splits": return own.turned ? "Both halves must fall" : "At half it breaks in two, each with all that is left";
    case "clasp": return own.turned ? "She squeezes, and no guard stops it" : "A strike that reaches you holds on";
    default: return own.says;
  }
}
/**
 * What is written of a boss's under its life: its one line (the lead's list, 2026-12-23), and how its fight will turn, as
 * the owner asked on 2026-12-21, but only the head of that: what comes of it, and what is so now, is on pointing. Every other
 * hunter's rule is a sign (signs.ts).
 */
export const plateOf = (own: Own): Pick<Own, "says" | "later"> => ({ says: shortRule(own), later: own.later?.split(/[,:.]/)[0]! ?? null });
/** The same on a phone, in one row: all of its line where that is short, or the first thing it says. */
export function rowOf(own: Own): string {
  // Its first half alone says nothing.
  if (own.word === "parts") return "When one falls, others strike harder";
  if (own.word === "blinds") return own.turned ? "The two your cards cost most in go dark" : "What your cards cost most in goes dark";
  // How much each half has, or she reckons with the one bar (a player, 2026-12-28: "153 health in all, not the 102 the page gave me").
  if (own.word === "splits" && !own.turned) return `At half it breaks in two: ${own.at} + ${own.at}`;
  const { says } = plateOf(own);
  return (says.length <= 36 ? says : says.split(/[.,;]/)[0]!).replace(/\.$/, "");
}
/** Whom of hers will stay tapped by the plan: each that struck, under a tail nobody can guard; or each that guards and lives, on its hooks. */
export type Tail = { readonly by: "tail" | "hooks"; readonly on: readonly number[] };

const partOf = (i: IntentView | null, ev: string): number | null => {
  const p = i?.parts.find((x) => x.part === "mech" && x.ev === ev);
  return p === undefined || p.part !== "mech" ? null : (p.n ?? 0);
};
export const rests = (e: EnemyView): boolean => partOf(e.intent, "rest") !== null;

export function ownOf(view: HunterView | null, foe: EnemyView, key: Ahead["now"], out: Outcome | null): Own | null {
  const own = view?.own ?? null;
  if (own === null) return null;
  // One that counts nothing shows whether it does this turn what it says it will: it is under, its tail is up.
  const wears = own.figure ?? (rests(foe) || partOf(foe.intent, "tail") !== null ? 1 : 0);
  // By the end of the plan; with a key in the hand and no plan, as that is let go. A ring closes on one place more after it.
  const end = out?.own ?? key?.fall.hunter?.own ?? null;
  const ring = out?.ring ?? null;
  // Full by the plan: it leaves on that; or it lets one go, and counts again from what is left over.
  const most = own.count?.of ?? null;
  const full = most !== null && leavesBy(out);
  const frees = most !== null && (out?.told ?? []).some((t) => t.ev === FALL_EV.frees);
  const { n } = own.count ?? { n: 0 };
  const wakes = out?.told.find((t) => t.ev === FALL_EV.wakes)?.n ?? null;
  const holds = own.inside.map((key) => figureOf("follower", key));
  const adds = (out?.told ?? []).flatMap((t) => (t.ev === FALL_EV.swallowed && t.was !== undefined ? [figureOf("follower", t.was.key)] : []));
  const turned = own.turned !== null;
  const says = { word: own.word, says: own.says, count: own.count, now: own.now, until: own.until, grown: own.grown, wakes, holds, adds, later: own.later, turned, turns: !turned && end !== null && end.turned !== null, at: own.at, hushed: (key?.fall.hunter?.own ?? own).hushed, jet: null, inside: { now: own.inside.length, then: end?.inside.length ?? own.inside.length }, owes: own.owes, ahead: own.ahead };
  // What hangs on her orders as she gives them is worn at once, as the strikes it shows are told at once: the food left for
  // it to smell when it strikes, the arms that come down on whoever she sends, the teeth that stand for them (the owner, 2026-12-21: "I want to make the
  // mechanic something that a human will infer, without text, simply from how the visual elements work").
  // It comes apart a little where the plan breaks it.
  const heeds = own.word === "blinds" ? (end?.figure ?? wears) : own.word === "splits" ? (turned ? 1 : says.turns ? 0.3 : 0) : own.word === "arms" || own.word === "cuts" ? (end?.figure ?? 0) : own.word === "smells" || own.word === "crowds" ? (toldAs(own.word, foe, out) ?? end?.figure ?? wears) : null;
  // What the turn costs it by the plan: the count itself begins again before the plan's end. Its body wears that as a share of all it takes; his wears his meals.
  if ((own.word === "jets" || own.word === "smallest") && most !== null) {
    const hp = out?.after.foes[foe.uid as number]?.hp ?? key?.foes[foe.uid as number]?.hp ?? foe.hp;
    const cost = Math.min(most, n + Math.max(0, foe.hp - hp));
    const jet = { had: n / most, will: cost / most };
    return { ...says, then: cost === n ? null : cost, ...(own.word === "jets" ? { wears: jet.had, will: jet.will } : { wears, will: end?.figure ?? wears }), jet };
  }
  // What her ink lights is lit as she inks and burns in its next turn: by the plan's end that count has begun again.
  if (own.word === "lamps") {
    const lit = key?.fall.hunter?.own?.count?.n ?? n;
    return { ...says, then: lit === n ? null : lit, wears: n, will: lit };
  }
  if (own.word === "curls" && wears === 0 && (out?.told ?? []).some((t) => t.ev === FALL_EV.curls)) return { ...says, now: "This curls it up: nothing hurts it in your next turn.", then: null, wears, will: 1 };
  if (heeds !== null) return { ...says, then: own.count === null || heeds === n ? null : heeds, wears: heeds, will: heeds };
  // Gone, it has all it counted up to, and none of what it counted down.
  // Where the end of the turn alone changes it, that is known with no plan too; one that is beaten by then counts no more.
  const by = out !== null && out.own === null ? n : ((end ?? own).next ?? end?.count?.n ?? n);
  // More arms than turn her come round Maren in one turn: the five are full, and how many of the eight there are is said after it.
  const then = ring?.places ?? (full && own.count!.what === "breaths" ? 0 : full || frees ? most : own.word === "clasp" ? Math.min(by, most!) : by);
  // It says the turn it goes up on, and the plan may bring that nearer.
  const now = own.word !== "breath" ? own.now : full ? UP_NOW : (end ?? own).now;
  return { ...says, now, then: own.count === null || then === n ? null : then, wears, will: ring !== null ? most! - ring.places : full || own.next !== null ? wears + then - n : wakes !== null ? 1 : (end?.figure ?? wears) };
}

/** The food it will smell as the hunt's turn begins, or how many of hers it will see, told by the run of the plan; null on a turn it does not strike. */
function toldAs(ev: "smells" | "crowds", foe: EnemyView, out: Outcome | null): number | null {
  if (out === null || foe.intent?.parts.some((p) => p.part === "hit") !== true) return null;
  return out.told.find((t) => t.ev === FALL_EV[ev])?.n ?? 0;
}

/** The tail of a hunter that shows it, or its hooks, and whom they will hold. */
export function tailOf(view: HunterView | null, foe: EnemyView, out: Outcome | null): Tail | null {
  const by = view?.own?.word === "hooks" ? "hooks" : partOf(foe.intent, "tail") !== null ? "tail" : null;
  if (by === null) return null;
  const on = (out?.told ?? []).flatMap((t) => (t.ev === FALL_EV.stuns && t.who !== undefined && "f" in t.who ? [t.who.f] : []));
  return { by, on: [...new Set(on)] };
}

/** Whether the plan ends with it gone alive, and the hunt won. */
export const leavesBy = (out: Outcome | null): boolean => out?.told.some((t) => t.ev === FALL_EV.away || t.ev === FALL_EV.air) === true;
