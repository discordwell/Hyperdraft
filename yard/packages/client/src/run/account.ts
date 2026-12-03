// What the run screens read from the journal and the last step (SPEC §7.1,
// §7.5, §7.8): the calendar's past days, the board's day line, the run
// summary's account, and Study's word diff. Pure functions of public data, so
// tests check them without a browser.

import type { ActNo, Content, GameEvent, LeadId, LogEntry } from "@yard/core";
import { actionKey } from "@yard/core";
import type { JournalEntry } from "../shared/session/journal.ts";

export type OffDutyKind = "rest" | "study" | "fence";

const OFF_DUTY: readonly OffDutyKind[] = ["rest", "study", "fence"];

function offDutyOf(e: JournalEntry): OffDutyKind | null {
  if (e.t !== "offDuty") return null;
  return OFF_DUTY.find((w) => actionKey({ t: "offDuty", what: w }) === e.key) ?? null;
}

/** What a past day of the act went on: the case worked that day, or the off-duty action. */
export type DayDone = { readonly kind: "case"; readonly name: string } | { readonly kind: OffDutyKind };

export function daysDone(journal: readonly JournalEntry[], act: ActNo): ReadonlyMap<number, DayDone> {
  const out = new Map<number, DayDone>();
  for (const e of journal) {
    if (e.act !== act) continue;
    const prior = out.get(e.day);
    if (e.caseName !== null && (prior === undefined || prior.kind !== "case")) out.set(e.day, { kind: "case", name: e.caseName });
    const off = offDutyOf(e);
    if (off !== null && prior === undefined) out.set(e.day, { kind: off });
  }
  return out;
}

export const OFF_DUTY_LABEL: { readonly [K in OffDutyKind]: string } = { rest: "REST", study: "STUDY", fence: "THE FENCE" };

/** A step's events in log order, depth first, blocks left out. */
function* eventsOf(entries: readonly LogEntry[]): Generator<GameEvent> {
  for (const x of entries) {
    if ("block" in x) yield* eventsOf(x.children);
    else yield x;
  }
}

/** The step's lead arrivals and whether it turned the day: the board's one-shot effects (a lead pinned in, today's page turned). */
export function morning(events: readonly LogEntry[]): { readonly arrived: ReadonlySet<string>; readonly turned: boolean } {
  const arrived = new Set<string>();
  let turned = false;
  for (const e of eventsOf(events)) {
    if (e.e === "leadArrived") arrived.add(e.lead);
    if (e.e === "day") turned = true;
  }
  return { arrived, turned };
}

/** What the step healed the player: Rest's heal (SPEC §7.6). */
export function healOf(events: readonly LogEntry[]): number {
  let heal = 0;
  for (const e of eventsOf(events)) if (e.e === "hp" && e.unit.unit === "player" && e.cause === "heal") heal += e.delta;
  return heal;
}

/**
 * The board's day line (SPEC §7.1): what changed this morning, from the step's
 * leadGone events by title, in log order, then the leads that came in. A
 * followed lead is not listed.
 */
export function dayLine(events: readonly LogEntry[], content: Content): string[] {
  const out: string[] = [];
  const arrived: string[] = [];
  for (const x of eventsOf(events)) {
    if (x.e === "leadArrived") {
      const title = content.leads[x.lead as LeadId]?.title;
      if (title !== undefined) arrived.push(title);
      continue;
    }
    if (x.e !== "leadGone") continue;
    switch (x.why) {
      case "vanish":
        out.push(`${x.title} went cold.`);
        break;
      case "sour":
        out.push(`${x.title} went sour.`);
        break;
      case "consequence": {
        const cold = content.leads[x.lead as LeadId]?.cold;
        out.push(cold !== undefined && cold.cold === "consequence" ? `${x.title} went cold: ${cold.says}.` : `${x.title} went cold.`);
        break;
      }
      case "pushedOut":
        out.push(`${x.title} was taken off the board.`);
        break;
      case "closedRoute":
        out.push(`${x.title} has no case left to lead to.`);
        break;
      case "followed":
        break;
    }
  }
  if (arrived.length > 0) out.push(`New ${arrived.length === 1 ? "lead" : "leads"}: ${arrived.join(", ")}.`);
  return out;
}

/** One line of the run's account (SPEC §7.8): a case worked, or an off-duty day. HP is null in saves from before it was journalled. */
export type CaseLine = {
  readonly kind: "case";
  readonly act: ActNo;
  readonly day: number;
  readonly name: string;
  readonly result: "closed" | "lost";
  readonly turn: number | null;
  /** HP entering the case, HP when it closed (or ended the run), and HP after its rewards healed `healed`. */
  readonly hpIn: number | null;
  readonly hpClose: number | null;
  readonly healed: number;
  readonly hpOut: number | null;
  /** Walked the beat to it (rule 111). */
  readonly beat: boolean;
};

export type OffLine = {
  readonly kind: OffDutyKind;
  readonly act: ActNo;
  readonly day: number;
  readonly hpIn: number | null;
  readonly hpOut: number | null;
  readonly upgraded: number;
  readonly bought: number;
  readonly removed: number;
};

export type AccountLine = CaseLine | OffLine;

type MutCase = { -readonly [K in keyof CaseLine]: CaseLine[K] };
type MutOff = { -readonly [K in keyof OffLine]: OffLine[K] };

/**
 * The run as days: each case worked, in order, with the turn it ended on, the
 * HP it was entered and closed with, and what its rewards healed; and each
 * off-duty day with what it bought. The last case of a lost run is
 * the one that ended it.
 */
export function runAccount(journal: readonly JournalEntry[], opts: { readonly startHp: number; readonly lost: boolean }): AccountLine[] {
  const out: (MutCase | MutOff)[] = [];
  let hp: number | null = opts.startHp;
  let open: MutCase | null = null;
  let off: MutOff | null = null;
  let beat = false;
  for (const e of journal) {
    if (e.caseName !== null) {
      if (open === null || open.name !== e.caseName) {
        open = { kind: "case", act: e.act, day: e.day, name: e.caseName, result: "closed", turn: null, hpIn: hp, hpClose: null, healed: 0, hpOut: null, beat };
        out.push(open);
        off = null;
        beat = false;
      }
      open.turn = e.turn ?? open.turn;
      open.hpOut = e.hp ?? null;
      open.healed = e.closeHeal ?? 0;
      open.hpClose = e.hp === undefined ? null : e.hp - open.healed;
    } else {
      open = null;
      const kind = offDutyOf(e);
      if (kind !== null) {
        off = { kind, act: e.act, day: e.day, hpIn: hp, hpOut: e.hp ?? null, upgraded: 0, bought: 0, removed: 0 };
        out.push(off);
      } else if (off !== null && e.t === "upgrade") off.upgraded++;
      else if (off !== null && (e.t === "buyCard" || e.t === "buyRelic")) off.bought++;
      else if (off !== null && e.t === "removeCard") off.removed++;
      else if (e.t === "walkBeat") beat = true;
      else if (e.t === "follow") off = null;
    }
    hp = e.hp ?? null;
  }
  const last = [...out].reverse().find((l): l is MutCase => l.kind === "case");
  if (opts.lost && last !== undefined) last.result = "lost";
  return out;
}

/** Study's diff (SPEC §7.5): the upgraded text's words, each marked when the old text lacks it there. A longest-common-subsequence word diff. */
export function changedWords(before: string, after: string): readonly { readonly word: string; readonly changed: boolean }[] {
  const a = before.split(/\s+/).filter((w) => w !== "");
  const b = after.split(/\s+/).filter((w) => w !== "");
  // lcs[i][j]: the common subsequence length of a[i..] and b[j..].
  const lcs = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) lcs[i]![j] = a[i] === b[j] ? lcs[i + 1]![j + 1]! + 1 : Math.max(lcs[i + 1]![j]!, lcs[i]![j + 1]!);
  const out: { word: string; changed: boolean }[] = [];
  let i = 0;
  let j = 0;
  while (j < b.length) {
    if (i < a.length && a[i] === b[j]) {
      out.push({ word: b[j]!, changed: false });
      i++;
      j++;
    } else if (i < a.length && lcs[i + 1]![j]! >= lcs[i]![j + 1]!) i++;
    else {
      out.push({ word: b[j]!, changed: true });
      j++;
    }
  }
  return out;
}
