// A several stage ends by its referee's lists (harness unit HW, gap 3). The shape (harness/shapes/several.js) has drafts,
// judges, a synthesis and a referee; before HW, when the stage's registered checks passed, the referee's findings went
// nowhere: the fourth game's story closed with a character who speaks after he is taken, its style with two
// contradictions of the story, the sixth game's story with the hero's board broken and never replaced, each carried by
// hand as a late note (last-train LN275 to LN279, only-skating LN281 to LN283).
//
// A referee's `found` item says where it goes by its fields, never its words:
//   { what, worst, of: "gate" | "tuning" | "owner", stage? }
// - `gate`: it fails the gate's own words. The shape mends it in the same round: a fixer seat in the lane, then a
//   second reader that confirms each; what is not mended is the round's `open`, the lane's own defect.
// - `tuning`: data for a later stage, `stage`. At the stage's end it is a late note placed at that stage.
// - `owner`: a reading of an owner row the referee took one way where another was open; the next stop page asks it.
// A finding with no `of` (a critic's, or a result written before the field) is read as the gate's: it is mended, never
// dropped. Nothing found is dropped without a journal row saying why.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { STAGES, type StageId } from "../graph.ts";
import { appendLateNote, readLateNotes } from "../brief/late-notes.ts";
import type { JournalRow } from "./journal.ts";
import type { RunState, Tx } from "./state.ts";

export type FindingOf = "gate" | "tuning" | "owner";

/** One referee finding as its seat returned it. */
export type RefereeFinding = { readonly what: string; readonly worst: number; readonly of: FindingOf; readonly stage: string | null; readonly seat: string };

const obj = (v: unknown): Record<string, unknown> => (typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : {});

/** The referee seats' findings of a round's results (its parts' result files), in the order they were returned. */
export function refereeOf(results: readonly unknown[]): readonly RefereeFinding[] | null {
  const seats = results.flatMap((r) => (Array.isArray(obj(r)["agents"]) ? (obj(r)["agents"] as unknown[]).map(obj) : [])).filter((a) => a["role"] === "referee");
  if (seats.length === 0) return null;
  return seats.flatMap((a) =>
    (Array.isArray(a["found"]) ? (a["found"] as unknown[]) : []).flatMap((f): RefereeFinding[] => {
      const x = obj(f);
      const what = typeof f === "string" ? f : typeof x["what"] === "string" ? x["what"] : "";
      if (what.trim() === "") return [];
      const said = x["of"] ?? x["kind"] ?? x["against"];
      const of: FindingOf = said === "tuning" || said === "owner" ? said : "gate";
      const stage = typeof x["stage"] === "string" && x["stage"].trim() !== "" ? x["stage"].trim() : null;
      return [{ what: what.replace(/\s+/g, " ").trim(), worst: typeof x["worst"] === "number" ? x["worst"] : 1, of, stage, seat: String(a["name"] ?? "referee") }];
    }),
  );
}

/** A round's part results, read from the run folder: `results/<id>/r<round>/p<n>.json`. */
export function roundResults(dir: string, id: StageId, round: number): readonly unknown[] {
  const folder = join(dir, "results", id, `r${round}`);
  if (!existsSync(folder)) return [];
  return readdirSync(folder)
    .filter((f) => /^p\d+\.json$/.test(f))
    .sort()
    .flatMap((f) => {
      try {
        return [JSON.parse(readFileSync(join(folder, f), "utf8")) as unknown];
      } catch {
        return [];
      }
    });
}

/** The last round of a stage, at or before `round`, whose results hold a referee seat; null when none does. */
export function lastRefereed(dir: string, id: StageId, round: number): { readonly round: number; readonly found: readonly RefereeFinding[] } | null {
  for (let r = round; r >= 1; r--) {
    const found = refereeOf(roundResults(dir, id, r));
    if (found !== null) return { round: r, found };
  }
  return null;
}

/** Why a tuning finding cannot be carried to the stage it names, or null when it can. */
export function uncarried(f: RefereeFinding, id: StageId, s: RunState): string | null {
  if (f.stage === null) return "the referee named no stage for it";
  if (!STAGES.some((g) => g.id === f.stage)) return `the referee named ${f.stage}, which is no stage of the graph`;
  if (f.stage === id) return `the referee named ${id} itself, which has ended`;
  if (s.stages[f.stage]?.status === "done") return `the referee named ${f.stage}, which is done and reads no late note again`;
  return null;
}

/** The line a carried finding is filed under: its words, with where it came from. */
export const carriedRule = (id: StageId, round: number, f: RefereeFinding): string => `${id}'s referee (round ${round}) found, for this stage: ${f.what}`;

/**
 * At a several stage's end: its last refereed round's findings of tuning carried as late notes placed at the stage each
 * names, once; each one that cannot be carried, and the earlier rounds' lists the last referee superseded, journaled
 * with why. Readings for the owner are not filed here: the next stop page reads them from the result (`ownerReadings`).
 * Returns the notes filed.
 */
export function carryReferee(dir: string, game: string, s: RunState, tx: Tx, id: StageId, round: number): readonly { readonly note: string; readonly stage: string }[] {
  const last = lastRefereed(dir, id, round);
  if (last === null) return [];
  const flat = (x: string) => x.replace(/\s+/g, " ").trim();
  const filed: { note: string; stage: string }[] = [];
  last.found.forEach((f, i) => {
    if (f.of !== "tuning") return;
    const why = uncarried(f, id, s);
    if (why !== null) {
      tx.log("referee", `referee-dropped|${id}|r${last.round}|${i}`, { stage: id, round: last.round, what: f.what, why, then: "listed on the next stop page" });
      return;
    }
    const rule = carriedRule(id, last.round, f);
    const again = readLateNotes(dir).find((n) => n.by === "maintainer" && n.placed === f.stage && flat(n.rule) === flat(rule));
    const row = again ?? appendLateNote(dir, game, { at: tx.at, by: "maintainer", rule, quote: null, mark: null, binding: null, placed: f.stage! });
    filed.push({ note: row.id, stage: f.stage! });
    tx.log("referee", `referee-carried|${id}|r${last.round}|${i}`, { stage: id, round: last.round, note: row.id, placed: f.stage, what: f.what });
  });
  if (last.round > 1)
    tx.log("referee", `referee-superseded|${id}|r${last.round}`, { stage: id, round: last.round, what: `the referee lists of rounds before ${last.round} are not carried: round ${last.round}'s referee read the whole result again` });
  return filed;
}

/** A referee's reading for the owner, as the next stop page asks it. */
export type OwnerReading = { readonly stage: string; readonly round: number; readonly what: string };

/**
 * The readings referees listed for the owner since `since`: each stage's last refereed round among the results
 * journaled since then. A tuning finding that could not be carried is listed with them, so nothing a referee found is
 * lost between the stage and the owner.
 */
export function ownerReadings(dir: string, journal: readonly JournalRow[], since: string): { readonly readings: readonly OwnerReading[]; readonly dropped: readonly OwnerReading[] } {
  const first = new Map<string, number>();
  const last = new Map<string, number>();
  for (const r of journal)
    if (r.event === "result" && r.at >= since && typeof r.stage === "string" && typeof r.round === "number") {
      first.set(r.stage, Math.min(first.get(r.stage) ?? r.round, r.round));
      last.set(r.stage, Math.max(last.get(r.stage) ?? 0, r.round));
    }
  const readings: OwnerReading[] = [];
  for (const [stage, round] of last) {
    const refereed = lastRefereed(dir, stage as StageId, round);
    if (refereed === null || refereed.round < first.get(stage)!) continue;
    for (const f of refereed.found) if (f.of === "owner") readings.push({ stage, round: refereed.round, what: f.what });
  }
  const dropped = journal.filter((r) => r.event === "referee" && r.at >= since && r.key.startsWith("referee-dropped|")).map((r) => ({ stage: String(r.stage), round: Number(r.round), what: `${String(r["what"])} (not carried: ${String(r["why"])})` }));
  return { readings, dropped };
}

/**
 * A part's result whose referee found faults of the gate's words that no fixer of the round took: the result of a several
 * round launched before the shape mended them (it says `gateTaken` once it has). Its findings of the gate are the round's
 * open items, the lane's own, so the runner opens a look round for them rather than dropping them at a passing gate.
 */
export function unmendedGate(raw: unknown): readonly { readonly what: string; readonly worst: number; readonly asks: readonly string[]; readonly band: null }[] {
  if (obj(raw)["gateTaken"] === true) return [];
  return (refereeOf([raw]) ?? []).filter((f) => f.of === "gate").map((f) => ({ what: f.what, worst: Math.min(3, f.worst), asks: [], band: null }));
}
