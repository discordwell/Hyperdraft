// The records a gate's checks read, made for the tree it gates (HH-A, 2026-12-09). A screen check reads what a loop
// wrote into `loops/.cache/<game>/`: the frame facts, the resize sweep and the whole-game record, each stamped with the
// client build it read, the facts also with the walker that read them. At a gate the lane takes the trunk after the
// round's loops ran, so a merge that changed the facts module or the client left records of another tree. On the second
// game's slice every screen gate then read "examined 0" and sent the stage to a fix round with nothing to fix (T7 r1,
// once HF reached the trunk; HG's merge would do it again).
//
// So a gate (`yard check --record`, which the lane's gate runs) builds the client from the tree it gates, holds each
// record its checks name (`Check.reads`) to that build, to the tree's facts module and to the code that made it (each
// step stamps its record with a hash of its own code and what it imports: loops/made.ts; the screens with their
// tool's), and makes again each one that is not this tree's, saying so in its log. A step that fails is run once more, as a test timed out under load is. A
// record it still cannot make leaves the checks that read it with nothing examined, which is the harness's to mend and
// never the stage's defect (state.ts `afterGate`). A client that does not build is the stage's: its code, with the
// trunk merged, does not build. Its browser serves on a port of its own, free when the gate starts, unless the gate is
// given one (YARD_GFX_PORT): the loops' fixed port is often another lane's (the first try of this unit's own proof
// failed both makes on a port another worker's graphics loop held).

import { pathIn, readManifest } from "../../packages/core/node/manifest.ts";
import { type LoopPlan, type StepSaid, graphicsOf, recordPlans, runPlan } from "../../loops/client.ts";
import { clientOfGame, gameCache, openFacts, underYard } from "../checks/screen/facts.ts";
import { openWhole } from "../checks/screen/recording-replays.check.ts";
import { openSweep } from "../checks/screen/resize-sweep.check.ts";
import type { Fault, RecordKind, Verdict } from "../checks/types.ts";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { type AddressInfo, createServer } from "node:net";
import { basename, dirname, join, relative } from "node:path";
import { madeWhy } from "../../loops/made.ts";
import { withBrowser } from "../../packages/lock/src/index.ts";
import { graphHash } from "./modules.ts";

/** The records in the order a gate makes them. */
export const RECORDS: readonly RecordKind[] = ["facts", "resize", "whole", "screens"];

/** What a record is called in a gate's log. */
const NAME: Readonly<Record<RecordKind, string>> = { facts: "the frame facts", resize: "the resize sweep", whole: "the whole-game record", screens: "the composed screens" };

// ---- the composed screens -------------------------------------------------------------------------------------------
//
// `art.screens` measures the screens a game composes from its client's build into its art run. Until HI-A (2026-12-09)
// no record step made them: the check read whatever the lane last composed, of whatever build. Now a game that states
// its own screens tool in its manifest (`art.screens`) has them made again at a gate when they are not of the build it
// gates. The tool writes the screens; the gate files beside the other records which build they are of and what they
// hold (`loops/.cache/<game>/screens.json`), so a later gate of the same build reads them as they stand, and screens
// composed again by hand since are made again. A game that states no tool has its screens read as they stand.
//
// A tool that composes the screens and then fails a rule of its own made them (2026-12-21, only-skating T7 r5: its tool
// composed every screen of the build the gate gated and exited 1 on fifteen screens it found wrong). Until then the
// gate filed no stamp for a step that failed, so the screens read as another build's, `art.screens` examined nothing,
// and the stage was held as the machine's with no fix round, the tool's words left in the gate's log. A failed step
// composed them when every file the folder holds was written since it started: a tool that crashed before writing,
// wrote nothing or stopped part way leaves a file older than its run, and the screens stay not made, the machine's.
// Composed, they are stamped with what the tool found (`failed`), and each check that reads them fails with it
// (`MakerFailed`, read again at every later gate of the same build): the stage's own band round takes it.

/** The game's own screens tool and the folder it writes, as its manifest states them; null when it states no tool. */
export function screensOf(gameId: string): { readonly tool: string; readonly dir: string } | null {
  const m = readManifest(gameId);
  const art = m.art;
  if (art?.screens === undefined) return null;
  // Where the art check reads them (tools/art/check/game.ts artRuns): the art run, or the folder YARD_ART_RUNS names.
  return { tool: art.screens, dir: join(process.env["YARD_ART_RUNS"] ?? pathIn(m, art.run), "final", art.style, "screens") };
}

/**
 * The stamp the gate files after the tool made the screens: the build they are of, and a hash of the folder; `failed`,
 * what the tool found when it composed them and then exited failing.
 */
type ScreensStamp = { readonly build: string; readonly held: string; readonly tool: string; readonly maker?: string; readonly at: string; readonly failed?: ToolFailed };

/** What a screens tool that composed the screens and then exited failing found. */
type ToolFailed = {
  /** Each problem the tool's own record files against a picture it composed, with the pictures (`filedProblems`). */
  readonly problems: readonly { readonly what: string; readonly files: readonly string[] }[];
  /** The last lines it printed. */
  readonly last: readonly string[];
};

/** A record made for this tree by a step that then failed a rule of its own on it: a failure of each check that reads it. */
export type MakerFailed = { readonly faults: readonly Fault[]; readonly said: string };

/** The fault of a picture a game's screens tool composed and found wrong. */
export const SCREENS_TOOL = "art.screens-tool";

/** The hash of the screens tool and what it imports, as the tree under `root` holds them (modules.ts `graphHash`). */
const toolMaker = (root: string, tool: string): string => graphHash(join(root, ".."), [tool]);
const stampFile = (root: string, gameId: string): string => join(root, gameCache(gameId), "screens.json");

function filesUnder(dir: string, at = ""): string[] {
  return readdirSync(join(dir, at), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? filesUnder(dir, join(at, e.name)) : [join(at, e.name)]));
}

/** What a folder holds: each file's path and bytes, hashed. */
export function heldIn(dir: string): string {
  const h = createHash("sha256");
  if (existsSync(dir)) for (const f of filesUnder(dir).sort()) h.update(f).update("\0").update(readFileSync(join(dir, f))).update("\0");
  return h.digest("hex").slice(0, 16);
}

const readStamp = (root: string, gameId: string): ScreensStamp | null => {
  const file = stampFile(root, gameId);
  return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as ScreensStamp) : null;
};

/** Why the composed screens are not known to be of the build under `root`, or null when they are or no tool makes them. */
async function screensWhy(root: string, gameId: string, dist: string): Promise<string | null> {
  const s = screensOf(gameId);
  if (s === null) return null;
  const { buildId } = await import("../../loops/facts.ts");
  if (!existsSync(join(dist, "index.html"))) return `no client build under the root to compose them from`;
  const stamp = readStamp(root, gameId);
  if (stamp === null) return `no gate has filed which build they are of (${relative(root, stampFile(root, gameId))})`;
  const now = buildId(dist);
  if (stamp.build !== now) return `they were composed from client build ${stamp.build}, the client under the root is ${now}`;
  if (stamp.held !== heldIn(s.dir)) return `the folder changed since the gate filed them (${s.dir})`;
  if (stamp.maker !== toolMaker(root, s.tool)) return `they were composed by other code (${s.tool} and what it imports${stamp.maker === undefined ? ": no stamp" : `: ${stamp.maker}, now ${toolMaker(root, s.tool)}`})`;
  return null;
}

/** After the game's tool made them: files the build its screens are of, what the folder holds, and what it found. */
async function stampScreens(root: string, gameId: string, dist: string, failed?: ToolFailed): Promise<void> {
  const s = screensOf(gameId);
  if (s === null) return;
  const { buildId } = await import("../../loops/facts.ts");
  const file = stampFile(root, gameId);
  mkdirSync(dirname(file), { recursive: true });
  const stamp: ScreensStamp = { build: buildId(dist), held: heldIn(s.dir), tool: s.tool, maker: toolMaker(root, s.tool), at: new Date().toISOString(), ...(failed === undefined ? {} : { failed }) };
  writeFileSync(file, `${JSON.stringify(stamp, null, 1)}\n`);
}

/**
 * How far a file's time may lie behind `Date.now()` read before the file was written, in ms. Linux stamps a file from
 * the kernel's last clock tick (1 to 10 ms old, by the kernel's build), so a picture written at once after the step started read as older than it
 * and its screens as not made (2026-12-21, on the rented Linux machine: records-screens.test.ts failed on a coin toss).
 */
const FILE_CLOCK_MS = 20;

/** How many files `dir` holds, and those written before `since` (ms). A dotfile (a Finder's .DS_Store) is no tool's. */
function writtenSince(dir: string, since: number): { readonly files: number; readonly older: readonly string[] } {
  const files = existsSync(dir) ? filesUnder(dir).filter((f) => !basename(f).startsWith(".")) : [];
  return { files: files.length, older: files.filter((f) => statSync(join(dir, f)).mtimeMs < since).sort() };
}

/**
 * The problems a screens tool filed against the pictures it composed since `since`, in its own record beside them, by
 * problem: the games' tools (delve's, and those made from it) write `screens.json` in the screens folder and
 * `scenes.json` in the scenes beside it (tools/art/check/batch.ts SCENES_FOLDER), each picture's `file` and `problems`.
 * Empty for a tool that files none.
 */
function filedProblems(dir: string, since: number): ToolFailed["problems"] {
  const by = new Map<string, string[]>();
  for (const [folder, name] of [[dir, "screens.json"], [join(dirname(dir), "scenes"), "scenes.json"]] as const) {
    const file = join(folder, name);
    if (!existsSync(file) || statSync(file).mtimeMs < since) continue;
    let shots: unknown;
    try {
      shots = (JSON.parse(readFileSync(file, "utf8")) as { readonly screens?: unknown }).screens;
    } catch {
      continue;
    }
    for (const shot of Array.isArray(shots) ? (shots as { readonly file?: unknown; readonly problems?: unknown }[]) : [])
      for (const p of typeof shot.file === "string" && Array.isArray(shot.problems) ? shot.problems : [])
        if (typeof p === "string") by.set(p, [...(by.get(p) ?? []), `${basename(folder)}/${shot.file}`]);
  }
  return [...by].map(([what, files]) => ({ what, files }));
}

/**
 * After the game's screens tool ran at a gate that started it at `since`: files the build its screens are of when it
 * passed, or when it failed having composed them, with what it found. What to add to the gate's line: null when it
 * passed.
 */
async function screensRan(root: string, gameId: string, dist: string, ran: { readonly ok: boolean; readonly since: number; readonly out: string }): Promise<string | null> {
  const s = screensOf(gameId);
  if (s === null) return null;
  if (ran.ok) {
    await stampScreens(root, gameId, dist);
    return null;
  }
  const w = writtenSince(s.dir, ran.since);
  if (w.files === 0) return "its tool failed and composed nothing";
  if (w.older.length === w.files) return "its tool failed and wrote nothing there";
  if (w.older.length > 0) return `its tool failed, and ${w.older.length} of the folder's ${w.files} files are older than its run (${w.older.slice(0, 3).join(", ")}${w.older.length > 3 ? ", ..." : ""}), so it did not compose them whole`;
  const failed: ToolFailed = { problems: filedProblems(s.dir, ran.since), last: ran.out.split("\n").map((l) => l.trimEnd()).filter((l) => l !== "").slice(-8) };
  await stampScreens(root, gameId, dist, failed);
  const n = new Set(failed.problems.flatMap((p) => p.files)).size;
  return `its tool composed them and failed rules of its own on them${n === 0 ? "" : ` (${n} of the pictures: ${failed.problems[0]!.what}${failed.problems.length > 1 ? ", ..." : ""})`}, which fail the checks that read them`;
}

/** What a screens tool found in the screens it composed, as the faults of each check that reads them. */
function toolFaults(s: { readonly tool: string }, f: ToolFailed): MakerFailed {
  const fix = `make the game's screens tool pass on this build: from yard/, \`node ${s.tool.replace(/^yard\//, "")}\` composes the screens again and prints each problem under its picture`;
  const fault = (message: string): Fault => ({ code: SCREENS_TOOL, path: s.tool, message, row: null, fix });
  const named = (files: readonly string[]) => `${files.slice(0, 5).join(", ")}${files.length > 5 ? ` and ${files.length - 5} more` : ""}`;
  const faults = f.problems.length > 0 ? f.problems.map((p) => fault(`the screens tool on ${named(p.files)}: ${p.what}`)) : [fault(`the screens tool composed them from this build and exited failing, its record naming no problem; its last lines: ${f.last.join(" | ")}`)];
  return { faults, said: [`the screens tool (${s.tool}) composed them from this build and failed rules of its own; its last lines:`, ...f.last.map((l) => `  ${l}`)].join("\n") };
}

/** The records read for this tree whose maker failed rules of its own on them: the composed screens their tool found wrong. */
function makersFailed(root: string, gameId: string, kinds: readonly RecordKind[], unread: ReadonlyMap<RecordKind, string>): ReadonlyMap<RecordKind, MakerFailed> {
  const s = screensOf(gameId);
  const failed = s !== null && kinds.includes("screens") && !unread.has("screens") ? readStamp(root, gameId)?.failed : undefined;
  return new Map(failed === undefined ? [] : [["screens", toolFaults(s!, failed)]]);
}

/** A check's verdict on a record whose maker then failed rules of its own on it: failed, the maker's faults after its own. */
export const failedByMaker = (v: Verdict, f: MakerFailed): Verdict => ({ ...v, state: "fail", faults: [...(v.faults ?? []), ...f.faults], evidence: `${v.evidence}\n${f.said}` });

/** The game's screens tool as a gate's plan: `node <tool>` from yard/, serving its own build. */
function screensPlan(gameId: string): LoopPlan {
  const s = screensOf(gameId);
  if (s === null) return { first: [], lanes: [] };
  return { first: [{ label: `${gameId}'s screens`, cmd: "node", args: [s.tool.replace(/^yard\//, "")], quiet: true, gate: true }], lanes: [] };
}

export type GateRecords = {
  /** What was found and done, for the gate's log. */
  readonly lines: readonly string[];
  /** Why the client did not build at the gate, or null. */
  readonly unbuilt: string | null;
  /** Why a record the checks name still cannot be read for this tree. A record that can is absent. */
  readonly unread: ReadonlyMap<RecordKind, string>;
  /** A record read for this tree whose maker failed rules of its own on it, and what it found. */
  readonly failed: ReadonlyMap<RecordKind, MakerFailed>;
};

/**
 * Why `kind` cannot be read for the tree under `root`, or null when it can. Null too where the record does not apply:
 * a game with no client (its checks say so themselves), and the whole-game record of a client with a build of its own,
 * which writes none.
 */
export async function unreadWhy(kind: RecordKind, root: string, gameId: string): Promise<string | null> {
  const c = clientOfGame(gameId);
  if (!("client" in c) || (kind === "whole" && c.client.kind !== "shell")) return null;
  const dist = join(underYard(root, c.client.dist), "/");
  if (kind === "screens") return screensWhy(root, gameId, dist);
  const got = kind === "facts" ? await openFacts({ root, gameId }) : kind === "resize" ? await openSweep(root, gameId) : await openWhole(root, gameId);
  if ("state" in got) return got.why;
  // Of this tree's build, and made by the code this tree holds (loops/made.ts): a record other code made is not this
  // tree's, whatever build it read (gap 6 of harness unit HU: a regate read a record as new that older code made).
  const { buildId } = await import("../../loops/facts.ts");
  return madeWhy(root, gameId, kind, buildId(dist));
}

/** The records' state as they stand, with nothing built or made: what `yard check` reads without `--record`. */
export async function readRecords(root: string, gameId: string, kinds: readonly RecordKind[]): Promise<GateRecords> {
  const unread = new Map<RecordKind, string>();
  for (const k of RECORDS.filter((x) => kinds.includes(x))) {
    const why = await unreadWhy(k, root, gameId);
    if (why !== null) unread.set(k, why);
  }
  return { lines: [], unbuilt: null, unread, failed: makersFailed(root, gameId, kinds, unread) };
}

/** Runs one of a gate's plans: whether every step passed. `said` is given each quiet step's output. */
export type PlanRunner = (what: string, plan: LoopPlan, said?: StepSaid) => Promise<boolean>;

const runAtGate: PlanRunner = (what, plan, said) => runPlan(`the gate's ${what}`, plan, said);

/** A port no process listens on now. */
async function freePort(): Promise<number> {
  const srv = createServer();
  await new Promise<void>((done) => srv.listen(0, "127.0.0.1", done));
  const port = (srv.address() as AddressInfo).port;
  await new Promise<void>((done) => srv.close(() => done()));
  return port;
}

/** A plan whose steps serve on `port`. */
const onPort = (p: LoopPlan, port: string): LoopPlan => ({ ...p, first: p.first.map((s) => ({ ...s, env: { ...s.env, YARD_GFX_PORT: port } })), lanes: p.lanes.map((l) => l.map((s) => ({ ...s, env: { ...s.env, YARD_GFX_PORT: port } }))) });

/**
 * At a gate, before its checks read them: builds the client, and makes again each record in `kinds` that is not this
 * tree's. `root` is the yard/ folder the checks read; `stage` holds the whole-game record to the stage's acts.
 */
export async function recordAtGate(o: { readonly root: string; readonly gameId: string; readonly kinds: readonly RecordKind[]; readonly stage: string | null; readonly run?: PlanRunner }): Promise<GateRecords> {
  // The steps that make the records each start a browser: one browser job at a time on the machine (slots.browsers;
  // ask delve T7-browser-slot). A test's runner starts none, and takes no slot.
  if (o.run !== undefined) return recordsMade(o);
  return withBrowser(`the gate's records of ${o.gameId}`, async (env) => {
    // The steps it starts are covered while it holds the slot, and no longer: the gate's checks start browsers too.
    const was = Object.fromEntries(Object.keys(env).map((k) => [k, process.env[k]]));
    Object.assign(process.env, env);
    try {
      return await recordsMade(o);
    } finally {
      for (const [k, v] of Object.entries(was)) if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  });
}

async function recordsMade(o: { readonly root: string; readonly gameId: string; readonly kinds: readonly RecordKind[]; readonly stage: string | null; readonly run?: PlanRunner }): Promise<GateRecords> {
  const c = clientOfGame(o.gameId);
  // The composed screens are a record a gate makes only for a game that states its screens tool; else read as they stand.
  const kinds = RECORDS.filter((x) => o.kinds.includes(x) && (x !== "screens" || ("client" in c && screensOf(o.gameId) !== null)));
  if (kinds.length === 0 || !("client" in c)) return { lines: [], unbuilt: null, unread: new Map(), failed: new Map() };
  const run = o.run ?? runAtGate;
  const port = process.env["YARD_GFX_PORT"] ?? String(await freePort());
  const made = recordPlans(graphicsOf(readManifest(o.gameId), c.client), existsSync, o.stage);
  const plans = { build: made.build, facts: onPort(made.facts, port), resize: onPort(made.resize, port), whole: onPort(made.whole, port), screens: screensPlan(o.gameId) };
  const lines: string[] = [];
  const say = (l: string): void => {
    lines.push(`records: ${l}`);
    console.log(`  records: ${l}`);
  };

  const dist = join(underYard(o.root, c.client.dist), "/");
  if (!(await run("build", plans.build)) || !existsSync(join(dist, "index.html"))) {
    const unbuilt = `${o.gameId}'s client did not build at the gate, the trunk merged (its build's output is in the gate's log); no record was read`;
    say(unbuilt);
    return { lines, unbuilt, unread: new Map(kinds.map((k) => [k, unbuilt])), failed: new Map() };
  }
  const { buildId } = await import("../../loops/facts.ts");
  say(`built ${o.gameId}'s client from the tree it gates: build ${buildId(dist)}`);

  const unread = new Map<RecordKind, string>();
  for (const k of kinds) {
    const why = await unreadWhy(k, o.root, o.gameId);
    if (why === null) {
      say(`${NAME[k]}: this tree's, read as they stand`);
      continue;
    }
    say(`${NAME[k]}: not this tree's (${why}); the gate makes them again`);
    let left: string | null = why;
    for (let tries = 1; tries <= 2 && left !== null; tries++) {
      const t0 = performance.now();
      const since = Date.now() - FILE_CLOCK_MS;
      let out = "";
      const ok = await run(k, plans[k], (said) => void (out += said));
      // The screens are stamped when their tool passed, or failed having composed them (above).
      const ran = k === "screens" ? await screensRan(o.root, o.gameId, dist, { ok, since, out }) : null;
      left = await unreadWhy(k, o.root, o.gameId);
      if (left !== null && ran !== null) left = `${left}; ${ran}`;
      const secs = ((performance.now() - t0) / 1000).toFixed(1);
      if (left === null) say(`${NAME[k]}: made again in ${secs} s${ok ? "" : ran !== null ? `; ${ran}` : " (its step failed; what it wrote is read, and its checks say what is missing)"}`);
      else say(`${NAME[k]}: ${tries === 1 ? "not made, run once more" : "not made again twice"} (${left})`);
    }
    if (left !== null) unread.set(k, `the gate could not make ${NAME[k]} for the tree it gates: ${left}`);
  }
  return { lines, unbuilt: null, unread, failed: makersFailed(o.root, o.gameId, kinds, unread) };
}
