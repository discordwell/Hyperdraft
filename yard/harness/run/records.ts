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
import { type LoopPlan, graphicsOf, recordPlans, runPlan } from "../../loops/client.ts";
import { clientOfGame, gameCache, openFacts, underYard } from "../checks/screen/facts.ts";
import { openWhole } from "../checks/screen/recording-replays.check.ts";
import { openSweep } from "../checks/screen/resize-sweep.check.ts";
import type { RecordKind } from "../checks/types.ts";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { type AddressInfo, createServer } from "node:net";
import { dirname, join, relative } from "node:path";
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

/** The game's own screens tool and the folder it writes, as its manifest states them; null when it states no tool. */
export function screensOf(gameId: string): { readonly tool: string; readonly dir: string } | null {
  const m = readManifest(gameId);
  const art = m.art;
  if (art?.screens === undefined) return null;
  // Where the art check reads them (tools/art/check/game.ts artRuns): the art run, or the folder YARD_ART_RUNS names.
  return { tool: art.screens, dir: join(process.env["YARD_ART_RUNS"] ?? pathIn(m, art.run), "final", art.style, "screens") };
}

/** The stamp the gate files after the tool made the screens: the build they are of, and a hash of the folder. */
type ScreensStamp = { readonly build: string; readonly held: string; readonly tool: string; readonly maker?: string; readonly at: string };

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

/** Why the composed screens are not known to be of the build under `root`, or null when they are or no tool makes them. */
async function screensWhy(root: string, gameId: string, dist: string): Promise<string | null> {
  const s = screensOf(gameId);
  if (s === null) return null;
  const { buildId } = await import("../../loops/facts.ts");
  if (!existsSync(join(dist, "index.html"))) return `no client build under the root to compose them from`;
  const file = stampFile(root, gameId);
  if (!existsSync(file)) return `no gate has filed which build they are of (${relative(root, file)})`;
  const stamp = JSON.parse(readFileSync(file, "utf8")) as ScreensStamp;
  const now = buildId(dist);
  if (stamp.build !== now) return `they were composed from client build ${stamp.build}, the client under the root is ${now}`;
  if (stamp.held !== heldIn(s.dir)) return `the folder changed since the gate filed them (${s.dir})`;
  if (stamp.maker !== toolMaker(root, s.tool)) return `they were composed by other code (${s.tool} and what it imports${stamp.maker === undefined ? ": no stamp" : `: ${stamp.maker}, now ${toolMaker(root, s.tool)}`})`;
  return null;
}

/** After the game's tool ran: files the build its screens are of, and what the folder holds. */
async function stampScreens(root: string, gameId: string, dist: string): Promise<void> {
  const s = screensOf(gameId);
  if (s === null) return;
  const { buildId } = await import("../../loops/facts.ts");
  const file = stampFile(root, gameId);
  mkdirSync(dirname(file), { recursive: true });
  const stamp: ScreensStamp = { build: buildId(dist), held: heldIn(s.dir), tool: s.tool, maker: toolMaker(root, s.tool), at: new Date().toISOString() };
  writeFileSync(file, `${JSON.stringify(stamp, null, 1)}\n`);
}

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
  return { lines: [], unbuilt: null, unread };
}

/** Runs one of a gate's plans: whether every step passed. */
export type PlanRunner = (what: string, plan: LoopPlan) => Promise<boolean>;

const runAtGate: PlanRunner = (what, plan) => runPlan(`the gate's ${what}`, plan);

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
  if (kinds.length === 0 || !("client" in c)) return { lines: [], unbuilt: null, unread: new Map() };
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
    return { lines, unbuilt, unread: new Map(kinds.map((k) => [k, unbuilt])) };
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
      const ok = await run(k, plans[k]);
      if (k === "screens" && ok) await stampScreens(o.root, o.gameId, dist);
      left = await unreadWhy(k, o.root, o.gameId);
      const secs = ((performance.now() - t0) / 1000).toFixed(1);
      if (left === null) say(`${NAME[k]}: made again in ${secs} s${ok ? "" : " (its step failed; what it wrote is read, and its checks say what is missing)"}`);
      else say(`${NAME[k]}: ${tries === 1 ? "not made, run once more" : "not made again twice"} (${left})`);
    }
    if (left !== null) unread.set(k, `the gate could not make ${NAME[k]} for the tree it gates: ${left}`);
  }
  return { lines, unbuilt: null, unread };
}
