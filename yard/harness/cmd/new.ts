// `pnpm yard new "<the theme in a sentence>" --game <id>`: starts a game (DESIGN 1.1, 2.1 to 2.3, 7.1, 8.1). It is
// stage T0, the session's own: what the owner said goes through intake, the game's folder is made from the scaffold,
// its run folder, its art lines, its proofs and T0's result are committed on the trunk, and the lanes' config is written
// if this machine has none (each game's lanes are made when its first stage that needs one starts). Its first line says where the player stands (4.4). Run again, it changes nothing and says so.
//
//   pnpm yard new "<sentence>" --game <id> [--stops default|none|done] [--message <file>] (--reading <file> | --judge "<command>")
//
// --title <words>      the game's name (default: from its id)
// --message <file|->   the whole message the sentence came with, for intake (default: the sentence alone)
// --reading <file>     the session's own reading of the message (JSON, as the judge's instructions say). Without a
//                      reading or a judge, nothing is written: the judge's instructions are put in the inbox, outside git
// --judge "<command>"  a model run as a command reads it instead
// --lanes <folder>     where each game's lanes are made, when this machine has no lanes yet (default: `<checkout>-lanes`
//                      beside the checkout)
// --trunk <branch>     the trunk (default: the lanes' trunk, else main). The game's start is committed on it
// --workers N          for `pnpm game` (default 4)        --skip-loop   leave `pnpm game` to the session
// --pictures N         the disk plan's picture count (default: the first game's)
// --repo <dir>  --runs <dir>  --inbox <dir>  --now <iso>
//
// Exit: 0 started, or already started; 1 refused or a proof failed (it says which; run again once fixed); 2 a usage
// error, or intake waits for a reading.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { homedir, loadavg } from "node:os";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { isGameId, parseManifest } from "../../packages/core/src/manifest.ts";
import { heldFiles, namesIn, namesOf } from "../../packages/shell/node/game-names.ts";
import { openHarness } from "../checks/registry.ts";
import { PLAYER_CHECKS } from "../graph.ts";
import { applyIntake, inboxOf, readIntakeLog, record } from "../intake/apply.ts";
import { contextFor, intake } from "../intake/intake.ts";
import { commandJudge, promptFor, readingJudge } from "../intake/judge.ts";
import type { Judge, Message } from "../intake/types.ts";
import { rowLine } from "../ledger/render.ts";
import { parseRows } from "../ledger/schema.ts";
import { type Volume, measuredInputs, planFits, planFor, planLines, volumeAt } from "../run/disk.ts";
import { appendJournal } from "../run/journal.ts";
import { git, gitTry, readConfig, sha, topOf } from "../run/lanes.ts";
import { type StopNo, Tx, initRun, parseStops, readRun, readState, runPaths, writeState } from "../run/state.ts";
import { addArtLines, provePointer } from "../scaffold/art.ts";
import { ensureLanes } from "../scaffold/lanes.ts";
import { type Proof, proveCompiles, provePlays } from "../scaffold/prove.ts";
import { gameFiles, gameFolder, titleOf, writeFiles } from "../scaffold/scaffold.ts";
import { standing } from "../scaffold/standing.ts";

export const about = '"<sentence>" --game <id> [--stops default|none|done]: start a game: intake, its folder, its run, art lines, lanes';

const HARNESS = fileURLToPath(new URL("..", import.meta.url));

export type NewOptions = {
  readonly sentence: string;
  readonly id: string;
  readonly title: string;
  /** null: keep the run's stops (a run again), or the default for a new run. */
  readonly stops: StopNo[] | null;
  /** The whole message the sentence came with. */
  readonly message: string;
  readonly judge: Judge | null;
  /** The repository's top folder: the trunk's checkout. */
  readonly repo: string;
  readonly runs: string;
  /** The harness the registry and the ledger are read from (`<repo>/yard/harness`). */
  readonly harness: string;
  readonly inbox: string;
  readonly lanes: string;
  readonly trunk: string;
  readonly now: string;
  readonly workers: number;
  readonly skipLoop: boolean;
  readonly pictures?: number;
  readonly volume?: Volume;
  /** The pack's proofs (prove.ts); a test gives its own. */
  readonly prove?: (yard: string, id: string) => Promise<readonly Proof[]>;
  readonly say: (line: string) => void;
};

/** What T0's gate column names (DESIGN 2.2), each with what `yard new` found. */
type GateItem = { readonly item: string; readonly ok: boolean | null; readonly evidence: string };

const T0_RESULT = (dir: string) => join(dir, "results", "T0", "r1", "p0.json");

/** The paths of the game's start that `yard new` commits, from the repository's root. */
function startPaths(repo: string, runs: string, id: string): string[] {
  const runDir = relative(repo, join(runs, id));
  return [gameFolder(id), runDir, ".gitignore", ".gitattributes", "yard/harness/ledger/rows.json", "yard/harness/intake/carry.json"].filter((p) => existsSync(join(repo, p)));
}

/** A tracked file must hold no absolute path of this machine (the repository is public). Returns each one that does. */
function absolutePaths(repo: string, paths: readonly string[], folders: readonly string[]): string[] {
  const tracked = git(repo, ["ls-files", "--others", "--cached", "--exclude-standard", "--", ...paths]).split("\n").filter(Boolean);
  return tracked.filter((p) => {
    const file = join(repo, p);
    if (!existsSync(file)) return false;
    const text = readFileSync(file, "utf8");
    return folders.some((f) => f.length > 1 && text.includes(f));
  });
}

async function defaultProofs(yard: string, id: string, workers: number, skipLoop: boolean): Promise<Proof[]> {
  const out = [proveCompiles(yard, id), await provePlays(yard, id)];
  if (out.every((p) => p.ok) && !skipLoop) out.push(proveLoopAlone(yard, id, workers));
  return out;
}

/**
 * `pnpm game --game <id>` as the proof runs it: every step that fails is run again alone before the proof fails
 * (loops/steps.ts rerunFailures), as the loop runs again a step whose failures are all timeouts. The proof ran the loop
 * once at a load of 78 on 16 cores and failed two steps whose failures were not timeouts; both passed alone, and the run
 * started only when the command was run again by hand (harness unit HW). The evidence says the load it began at and
 * each step that passed only alone.
 */
export function proveLoopAlone(yard: string, id: string, workers: number, loop: readonly string[] = ["pnpm", "game"]): Proof {
  const load = Math.round(loadavg()[0]! * 10) / 10;
  const r = spawnSync(loop[0]!, [...loop.slice(1), "--game", id, "--workers", String(workers), "--rerun-failed-alone"], { cwd: yard, encoding: "utf8", timeout: 40 * 60_000 });
  const ok = r.status === 0;
  const lines = `${r.stdout ?? ""}`.trim().split("\n");
  const last = lines.filter((l) => l.startsWith("pnpm game:")).pop() ?? `${r.stdout ?? ""}${r.stderr ?? ""}`.trim().split("\n").slice(-2).join(" ");
  const alone = lines.filter((l) => / run again alone: passed alone in /.test(l)).map((l) => l.replace(/: passed alone in .*/, "").trim());
  const failed = lines.filter((l) => l.startsWith("FAIL ")).map((l) => l.slice(5).trim());
  return {
    what: "pnpm game passes",
    ok,
    evidence: `pnpm game --game ${id} --workers ${workers}, begun at a load of ${load}: ${last}${alone.length ? `; passed only alone: ${alone.join("; ")}` : ""}${!ok && failed.length ? `; failed: ${failed.join("; ")}` : ""}`,
  };
}

export async function newGame(o: NewOptions): Promise<number> {
  const { id, repo, say } = o;
  const yard = join(repo, "yard");
  const dir = join(o.runs, id);
  const h = await openHarness(o.harness);
  say(standing(o.runs, h.registry.checks.has(PLAYER_CHECKS.goLine)).line);

  // ---- what is there already --------------------------------------------------------------------------------------
  const started = existsSync(runPaths(dir).run);
  if (started) {
    const run = readRun(dir);
    if (run.theme !== o.sentence) {
      say(`yard new: ${id}'s run was started from another sentence ("${run.theme}"); a game is started once. Choose another id.`);
      return 2;
    }
    if (o.stops !== null && o.stops.join() !== run.stops.join()) say(`stops: the run's are kept (${run.stops.join(", ") || "none"}); a run's stops are set when it starts`);
  } else if (existsSync(join(repo, gameFolder(id), "game.json"))) {
    say(`yard new: a game '${id}' exists (${gameFolder(id)}/game.json) and has no run; choose another id`);
    return 2;
  } else {
    // The shell's lint names no game: a name the shell or the client template already says would fail every game's
    // graphics loop, and no game's lane can mend the shell (packages/shell/node/game-names.ts).
    const said = heldFiles(yard).flatMap((f) => namesIn(relative(yard, f), readFileSync(f, "utf8"), namesOf({ id, title: o.title })));
    if (said.length > 0) {
      say(`yard new: the shell already says ${[...new Set(said.map((x) => x.split(": ").slice(1).join(": ")))].join(" and ")} (${said.slice(0, 3).join("; ")}${said.length > 3 ? `; ${said.length - 3} more` : ""}). The shell's lint (packages/shell/test/no-game.test.ts) names no game, so this would fail every game's graphics loop. Choose another id or --title.`);
      return 2;
    }
  }
  const head = gitTry(repo, ["symbolic-ref", "--quiet", "--short", "HEAD"]).out.trim();
  if (head !== o.trunk) {
    say(`yard new: the game's start is committed on the trunk (${o.trunk}), and this checkout is on ${head || "a detached head"}. Run it in the trunk's checkout, or name the trunk's branch with --trunk.`);
    return 2;
  }

  // ---- the disk plan (2.5): the run does not start under it plus the floor ---------------------------------------
  const plan = planFor(id, measuredInputs(repo, id, { ...(o.pictures === undefined ? {} : { pictures: o.pictures }), runs: o.runs }));
  for (const l of planLines(plan)) say(l);
  const fit = planFits(plan, o.volume ?? volumeAt(repo));
  for (const l of fit.lines) say(l);
  if (!fit.ok && !started) {
    say("yard new: refused; nothing was written. Free the space the plan names, then run it again.");
    return 1;
  }

  // ---- intake needs a reading -------------------------------------------------------------------------------------
  const intakeDone = readIntakeLog(dir).find((e) => e.kind === "message") ?? null;
  const message: Message = { game: id, at: o.now, text: o.message };
  if (intakeDone === null && o.judge === null) {
    mkdirSync(o.inbox, { recursive: true });
    const prompt = join(o.inbox, "intake-prompt.md");
    writeFileSync(prompt, promptFor(message, contextFor(id, h.rows)));
    say(`intake: waits for a reading of the owner's message. The judge's instructions are in ${prompt.replace(homedir(), "~")} (outside the repository).`);
    say("Write the JSON object they ask for to a file outside the repository, then run this command again with --reading <that file>. Nothing else was written.");
    return 2;
  }
  // The judge reads the message before anything is written, so a reading that does not parse writes nothing.
  const result = intakeDone === null ? await intake(message, o.judge!, h.rows) : null;

  // ---- the run folder ---------------------------------------------------------------------------------------------
  let changed = false;
  if (!started) {
    const harness = sha(repo, "HEAD")?.slice(0, 12) ?? "unknown";
    initRun(dir, { game: id, theme: o.sentence, stops: o.stops ?? [1, 2, 3], created: o.now, harness, disk: { total: plan.total, floor: plan.floor, items: plan.items } });
    // T0 is the session's own work, and this command is it: recorded as `advance --launched T0=session` records it.
    const s = readState(dir);
    const t = new Tx(o.now);
    const st = s.stages["T0"]!;
    Object.assign(st, { status: "running", run: "session", started: o.now, progress: o.now });
    t.log("started", "started|T0|r1|p0|session", { stage: "T0", round: 1, part: 0, work: "session", run: "session", by: "yard new" });
    appendJournal(dir, t.rows);
    writeState(dir, s);
    changed = true;
  }
  const run = readRun(dir);
  say(`run: ${relative(repo, dir)}/ (stops: ${run.stops.join(", ") || "none"}; started ${run.created})${started ? ", kept" : ""}`);

  // ---- the game's folder ------------------------------------------------------------------------------------------
  const files = gameFiles({ id, title: o.title, theme: run.theme, stops: run.stops, date: run.created.slice(0, 10) });
  for (const w of writeFiles(repo, files)) {
    if (w.state === "written") changed = true;
    say(`${w.state.padEnd(7)} ${w.path}`);
  }
  const manifestFile = join(repo, gameFolder(id), "game.json");
  parseManifest(JSON.parse(readFileSync(manifestFile, "utf8")), id, `${gameFolder(id)}/game.json`, repo, (p) => existsSync(join(repo, p)));

  // ---- intake: the sentence and what was said with it (1.4, 1.5) -----------------------------------------------
  if (result === null) say(`intake: done at ${intakeDone!.at}, rows ${intakeDone!.rows.join(", ")}`);
  else {
    record(message, o.inbox);
    const applied = applyIntake(result, message, { dir, ledger: join(o.harness, "ledger", "rows.json"), carry: join(o.harness, "intake", "carry.json") });
    say("intake: read as");
    for (const l of result.restate) say(`  ${l}`);
    for (const r of applied.rows) say(`  ${rowLine(r, h.registry)}`);
    for (const c of result.conflicts) say(`  against the every-game row ${c.row}: "${c.remark}"; both variants are kept (decisions.tsv)`);
    say(`intake: ${applied.rows.length} rows in the ledger and late-notes.md; the message is in the inbox, outside git`);
    changed = true;
  }

  // ---- the art folder in git (7.1) --------------------------------------------------------------------------------
  const art = addArtLines(repo, id);
  for (const l of art.lines) say(l);
  if (art.added.length > 0) changed = true;
  const pointer = provePointer(repo, id);
  for (const l of pointer.lines) say(l);
  if (!pointer.ok) return 1;

  // ---- the pack's proofs, and T0's result -------------------------------------------------------------------------
  const resultFile = T0_RESULT(dir);
  if (existsSync(resultFile)) say(`proofs: recorded in ${relative(repo, resultFile)}; not run again`);
  else {
    const proofs = await (o.prove ? o.prove(yard, id) : defaultProofs(yard, id, o.workers, o.skipLoop));
    for (const p of proofs) say(`${p.ok ? "ok  " : "FAIL"} ${p.what}: ${p.evidence}`);
    if (proofs.some((p) => !p.ok)) {
      say("yard new: a proof failed; T0 has no result. Fix it and run this command again.");
      return 1;
    }
    const loop = proofs.find((p) => p.what === "pnpm game passes");
    const intakeEntry = readIntakeLog(dir).find((e) => e.kind === "message")!;
    const gate: GateItem[] = [
      { item: "selftest at data level", ok: null, evidence: "not built (BUILD.md K1); the session judges T0 without it" },
      ...proofs.map((p) => ({ item: p.what, ok: p.ok, evidence: p.evidence })),
      ...(loop ? [] : [{ item: "pnpm game passes", ok: null, evidence: `not run (--skip-loop): run \`pnpm game --game ${id}\` before judging T0` }]),
      { item: "the disk plan fits", ok: fit.ok, evidence: fit.lines.join("; ") },
      { item: "a test picture is an LFS pointer", ok: pointer.ok, evidence: pointer.lines.join("; ") },
      { item: "the theme read against every-game rows", ok: true, evidence: `intake read the message against the ledger's every-game rows: rows ${intakeEntry.rows.join(", ")}; ${(intakeEntry.conflicts ?? []).length === 0 ? "no conflict" : `${(intakeEntry.conflicts ?? []).length} conflicts, each in decisions.tsv`}` },
    ];
    mkdirSync(dirname(resultFile), { recursive: true });
    const result = { by: "yard new", agentHours: 0, modelRuns: 0, stopped: [], open: [], decisions: [], gate };
    writeFileSync(resultFile, `${JSON.stringify(result, null, 2)}\n`);
    say(`T0's result: ${relative(repo, resultFile)}`);
    changed = true;
  }

  // ---- commit the start on the trunk ------------------------------------------------------------------------------
  const paths = startPaths(repo, o.runs, id);
  const leaks = absolutePaths(repo, paths, [repo, homedir(), resolve(o.lanes)]);
  if (leaks.length > 0) {
    say(`yard new: refused to commit; these files hold an absolute path of this machine: ${leaks.join(", ")}`);
    return 1;
  }
  git(repo, ["add", "--", ...paths]);
  const staged = gitTry(repo, ["diff", "--cached", "--quiet", "--", ...paths]).code !== 0;
  if (staged) {
    git(repo, ["commit", "--quiet", "-m", `yard(${id}): start the game (T0, yard new)`, "-m", `The game's folder from the scaffold, its run, intake's rows and its art lines. Theme: ${run.theme.split("\n")[0]}`, "--", ...paths]);
    say(`committed: ${sha(repo, "HEAD")!.slice(0, 12)} on ${o.trunk} (${paths.join(", ")})`);
    changed = true;
  } else say(`committed: already, at or before ${sha(repo, "HEAD")!.slice(0, 12)}`);

  // ---- the lanes --------------------------------------------------------------------------------------------------
  const lanes = ensureLanes(repo, { folder: o.lanes, trunk: o.trunk, id });
  for (const l of lanes.lines) say(l);
  if (!lanes.ok) return 1;
  if (lanes.made) changed = true;

  say(changed ? `yard new: ${id} started. Next: pnpm yard advance --game ${id}` : `yard new: nothing changed; ${id} was started already. Next: pnpm yard advance --game ${id}`);
  return 0;
}

// ---- the command ------------------------------------------------------------------------------------------------------

export async function main(argv: readonly string[]): Promise<number> {
  const usage = (why: string): number => {
    console.error(`yard new: ${why}\nusage: pnpm yard new "<sentence>" --game <id> [--stops default|none|done] [--title <words>] [--message <file|->] (--reading <file> | --judge "<command>") [--lanes <folder>] [--trunk <branch>] [--workers N] [--skip-loop] [--pictures N]`);
    return 2;
  };
  let parsed;
  try {
    parsed = parseArgs({
      args: [...argv],
      allowPositionals: true,
      options: {
        game: { type: "string" },
        title: { type: "string" },
        stops: { type: "string" },
        message: { type: "string" },
        reading: { type: "string" },
        judge: { type: "string" },
        lanes: { type: "string" },
        trunk: { type: "string" },
        workers: { type: "string", default: "4" },
        "skip-loop": { type: "boolean" },
        pictures: { type: "string" },
        repo: { type: "string" },
        runs: { type: "string" },
        inbox: { type: "string" },
        now: { type: "string" },
      },
    });
  } catch (e) {
    return usage(e instanceof Error ? e.message : String(e));
  }
  const { values: v, positionals } = parsed;
  const sentence = positionals.join(" ").trim();
  if (sentence === "") return usage("the theme sentence is needed");
  if (v.game === undefined || !isGameId(v.game)) return usage("--game <id> is needed: lower-case letters, digits and dashes");
  const stops = v.stops === undefined ? null : parseStops(v.stops);
  if (v.stops !== undefined && stops === null) return usage("--stops takes default, none or done");
  if (v.reading !== undefined && v.judge !== undefined) return usage("give one judge: --reading <file> or --judge \"<command>\"");
  const workers = Number(v.workers);
  const pictures = v.pictures === undefined ? undefined : Number(v.pictures);
  if (!Number.isInteger(workers) || workers < 1 || (pictures !== undefined && (!Number.isInteger(pictures) || pictures < 0))) return usage("--workers and --pictures take whole numbers");
  const now = new Date(v.now ?? new Date().toISOString());
  if (Number.isNaN(now.getTime())) return usage("--now takes an ISO time");
  try {
    const repo = topOf(resolve(v.repo ?? join(HARNESS, "..")));
    const harness = join(repo, "yard", "harness");
    let trunk = v.trunk;
    if (trunk === undefined) {
      try {
        trunk = readConfig(repo).trunk;
      } catch {
        trunk = "main";
      }
    }
    const message = v.message === undefined ? sentence : readFileSync(v.message === "-" ? 0 : resolve(v.message), "utf8");
    const judge: Judge | null = v.reading !== undefined ? readingJudge(resolve(v.reading)) : v.judge !== undefined ? commandJudge(v.judge.trim().startsWith("[") ? (JSON.parse(v.judge) as string[]) : v.judge.split(/\s+/).filter(Boolean)) : null;
    return await newGame({
      sentence,
      id: v.game,
      title: v.title ?? titleOf(v.game),
      stops,
      message,
      judge,
      repo,
      runs: resolve(v.runs ?? join(repo, "yard", "runs")),
      harness,
      inbox: v.inbox !== undefined ? join(resolve(v.inbox), v.game) : inboxOf(v.game),
      lanes: resolve(v.lanes ?? join(dirname(repo), `${basename(repo)}-lanes`)),
      trunk,
      now: now.toISOString(),
      workers,
      skipLoop: v["skip-loop"] === true,
      ...(pictures === undefined ? {} : { pictures }),
      say: (l) => console.log(l),
    });
  } catch (e) {
    console.error(`yard new: ${e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
}
