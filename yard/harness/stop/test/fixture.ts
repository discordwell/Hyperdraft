// A run folder for N5's tests, in the OS temp folder: a run at a stop, with what each part of a stop page reads. The
// rows it names are real rows of the ledger, so the page is drawn with the real harness.

import { mkdirSync, rmSync, writeFileSync, appendFileSync } from "node:fs";
import { join } from "node:path";
import { STAGES } from "../../graph.ts";
import { appendDecisions } from "../../run/decisions.ts";
import { appendJournal } from "../../run/journal.ts";
import type { SeenKind } from "../../run/seen.ts";
import { type Found, type RunState, type StopNo, initRun, readState, writeState } from "../../run/state.ts";
import { testDir } from "../../../packages/tmp/src/test.ts";

export const HARNESS = join(import.meta.dirname, "..", "..");
export const T0 = "2026-12-07T00:00:00.000Z";
export const hoursLater = (h: number): string => new Date(Date.parse(T0) + h * 3_600_000).toISOString();

/** A one-pixel PNG, and a larger one, for the look part. */
export const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");

export type FixtureRun = { readonly root: string; readonly runs: string; readonly dir: string; readonly game: string; remove(): void };

/** The stages a phase holds, by the stop that ends it. */
const phaseOf = (n: StopNo) => (n === 1 ? "theme" : n === 2 ? "act1" : "finish");

/** A run whose stop `n` has been reached (and every stop before it left). With `stops: []` it passes them. */
export function runAtStop(n: StopNo, o: { readonly stops?: (1 | 2 | 3)[]; readonly game?: string } = {}): FixtureRun {
  const root = testDir("yard-n5-");
  const runs = join(root, "runs");
  const game = o.game ?? "probe";
  const dir = join(runs, game);
  initRun(dir, { game, theme: "A night-shift ferry pilot against the river's smugglers.", stops: o.stops ?? [1, 2, 3], created: T0 });
  const s: RunState = readState(dir);
  const phases = ["theme", "act1", "finish"].slice(0, ["theme", "act1", "finish"].indexOf(phaseOf(n)) + 1);
  for (const g of STAGES) {
    if (!phases.includes(g.phase)) continue;
    const st = s.stages[g.id]!;
    st.status = "done";
    st.outcome = "passed";
    st.merged = "abc123";
    st.started = T0;
    st.firstRun = false;
  }
  for (let k = 1; k < n; k++) {
    s.stops[`${k as StopNo}`] = { reached: hoursLater(10 * k), left: hoursLater(10 * k + 1), visits: 1, page: `stops/${k}/index.html` };
    s.phases[(["act1", "finish"] as const)[k - 1]!].started = hoursLater(10 * k + 1);
  }
  // With no owner at this stop, reaching it leaves it at once (run/state.ts, reachStop).
  s.stops[`${n}`] = { reached: hoursLater(10 * n), left: (o.stops ?? [1, 2, 3]).includes(n) ? null : hoursLater(10 * n), visits: 1, page: null };
  writeState(dir, s);
  return { root, runs, dir, game, remove: () => rmSync(root, { recursive: true, force: true }) };
}

/** An open finding of the run's list (run/found.ts), filed at a stage's landing. */
export const openAt = (stage: string, kind: SeenKind, id: string, what: string, size = 1): Found => ({ id, kind, what, file: null, size, key: `${id}:${what.slice(0, 40)}`, stage, round: 1, commit: "c0ffee", to: null, note: null, at: T0, closed: null });

/** Everything a page at stop 2 reads: changes, caps, decisions, your words read, questions, pictures, spoilers, play. */
export function furnishStop2(f: FixtureRun): void {
  const { dir } = f;
  const s = readState(dir);
  s.found.push(openAt("A6", "band", "design.spike", "1.2 out", 0.4), openAt("A6", "band", "balance.hard-centre", "6.5 out", 2.1));
  s.stages["A3"]!.firstRun = true;
  writeState(dir, s);
  writeFileSync(
    join(dir, "changes.tsv"),
    [
      ["at", "stage", "path", "before", "after", "cause", "probe", "confirm", "power", "effect", "why"].join("\t"),
      [hoursLater(12), "A6", "content/enemies/boss.ts#hp", "120", "140", "causes/A6-r1.md", "+4.1 points", "held on confirm", "none", "hardens", "Enemy growth by act"].join("\t"),
      [hoursLater(13), "A6", "content/economy.ts#heal", "5", "3", "causes/A6-r2.md", "-3.0 points", "held on confirm", "down", "hardens", "Rest was the only pick"].join("\t"),
      [hoursLater(14), "A6", "content/cards/flask.ts#energy", "1", "2", "causes/A6-r3.md", "+2.2 points", "held on confirm", "up", "eases", "The flask never fired"].join("\t"),
      [hoursLater(2), "A3", "content/cards/old.ts", "1", "2", "causes/old.md", "", "", "up", "eases", "Before stop 1"].join("\t"),
    ].join("\n") + "\n",
  );
  writeFileSync(join(dir, "caps.tsv"), ["cap\tstate\twhy", "Mean Drunk: Grit at most 3\tremoved\t", "Fuse: once an encounter\tkept\ta true infinite without it (loop finder, 3 cards)"].join("\n") + "\n");
  appendDecisions(dir, [
    { at: hoursLater(3), stage: "T5", kind: "owner-seat", what: "Kept the referee's pick for the tide fork", alternative: "the other draft", evidence: "results/T5/r1/p1.json", overrule: "name the fork", key: "k-before" },
    { at: hoursLater(12), stage: "A3", kind: "design", what: "Removed the cap on the smuggler's lantern", alternative: "keep the cap", evidence: "results/A3/r1/p0.json", overrule: "say keep it", key: "k-after" },
  ]);
  appendFileSync(join(dir, "intake.jsonl"), `${JSON.stringify({ at: hoursLater(11.5), kind: "message", judge: "session", restate: ["Drinks as a table."], rows: ["L72", "L72-ten"], fixes: [] })}\n`);
  appendFileSync(join(dir, "intake.jsonl"), `${JSON.stringify({ at: hoursLater(12.5), kind: "word", rows: ["L75"], before: "example, loose, game:four-dollars", after: "instruction, kept, game:four-dollars" })}\n`);
  appendFileSync(join(dir, "intake.jsonl"), `${JSON.stringify({ at: hoursLater(1), kind: "message", rows: ["L124"] })}\n`);
  mkdirSync(join(dir, "results", "A7", "r1"), { recursive: true });
  writeFileSync(join(dir, "results", "A7", "r1", "p0.json"), JSON.stringify({ questions: [{ ask: "Should the ferry's lamp be a relic or a card?", default: "a relic", why: "Players never drew it as a card." }] }));
  appendJournal(dir, [{ at: hoursLater(13), key: "result|A7|r1|p0", event: "result", stage: "A7", round: 1, part: 0, result: "results/A7/r1/p0.json" }]);
  const stop = join(dir, "stops", "2");
  mkdirSync(join(stop, "look"), { recursive: true });
  writeFileSync(join(stop, "look", "fight-1440.png"), PNG);
  writeFileSync(join(stop, "look", "map-1024.png"), PNG);
  writeFileSync(join(stop, "look.json"), JSON.stringify([{ file: "map-1024.png", caption: "The map at 1024 by 768", measures: "words at rest 12" }]));
  mkdirSync(join(stop, "spoilers"), { recursive: true });
  writeFileSync(join(stop, "spoilers", "1-card-table.json"), JSON.stringify({ title: "The card table", columns: ["Card", "Worth"], rows: [["Lantern", "+3.1"], ["Oar", "-0.4"]] }));
  writeFileSync(join(stop, "spoilers", "2-best-builds.md"), "Lantern, two Oars, the Tide relic.\n");
  writeFileSync(join(stop, "play.json"), JSON.stringify([{ label: "base", href: "builds/abc123/?variant=base", note: "The whole run on Hard." }, { label: "bold-1", href: "javascript:alert(1)", command: "pnpm yard stage-play --game probe --variant bold-1" }]));
}
