// The case a run ended on, read from the run's account (account.ts), for the page it ends on (run/end/).

import type { CaseId, Content } from "@yard/core";
import type { JournalEntry } from "../shared/session/journal.ts";
import type { CaseLine } from "./account.ts";
import { runAccount } from "./account.ts";

/** The last case of the run, or null for one that never came to any. */
export function lastCase(journal: readonly JournalEntry[], maxHp: number, lost: boolean): CaseLine | null {
  return [...runAccount(journal, { startHp: maxHp, lost })].reverse().find((l) => l.kind === "case") ?? null;
}

/** The day a run was lost on in words, for its tooltip: never on which turn (the owner: "I don't want a timer"). */
export function fatalDay(l: CaseLine): { readonly title: string; readonly line: string; readonly page: string } {
  return { page: "t:case", title: `Day ${l.day}: ${l.name}`, line: `You died here.${l.hpIn === null ? "" : ` You came in with HP ${l.hpIn}.`}` };
}

/**
 * The case a day's line names: the journal names a case by the title of the lead followed to it (session caseTitle),
 * which is the case's own name only for some leads. The look (2026-12-12) found four black tiles in a lost run's
 * account (A Wedding Band, The Cook Won't Go Down, Mr. Ashworth's Letter, The Brakeman's Tab): their leads' titles are
 * not their cases' names, and the tile looked up only the case's name.
 */
export function caseOfDay(content: Content, name: string): CaseId | null {
  const byName = Object.values(content.cases).find((c) => c.name === name);
  if (byName !== undefined) return byName.id;
  const lead = Object.values(content.leads).find((d) => d.title === name);
  if (lead === undefined) return null;
  return lead.target.kind === "case" ? lead.target.case : (lead.target.routes[0]?.case ?? null);
}
