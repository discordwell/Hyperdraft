// The records a gate's checks read, made for the tree it gates (HH-A, 2026-12-09). A screen check reads what a loop
// wrote into `loops/.cache/<game>/`: the frame facts, the resize sweep and the whole-game record, each stamped with the
// client build it read, the facts also with the walker that read them. At a gate the lane takes the trunk after the
// round's loops ran, so a merge that changed the facts module or the client left records of another tree. On the second
// game's slice every screen gate then read "examined 0" and sent the stage to a fix round with nothing to fix (T7 r1,
// once HF reached the trunk; HG's merge would do it again).
//
// So a gate (`yard check --record`, which the lane's gate runs) builds the client from the tree it gates, holds each
// record its checks name (`Check.reads`) to that build and to the tree's facts module, and makes again each one that is
// not this tree's, saying so in its log. A step that fails is run once more, as a test timed out under load is. A
// record it still cannot make leaves the checks that read it with nothing examined, which is the harness's to mend and
// never the stage's defect (state.ts `afterGate`). A client that does not build is the stage's: its code, with the
// trunk merged, does not build. Its browser serves on a port of its own, free when the gate starts, unless the gate is
// given one (YARD_GFX_PORT): the loops' fixed port is often another lane's (the first try of this unit's own proof
// failed both makes on a port another worker's graphics loop held).

import { readManifest } from "../../packages/core/node/manifest.ts";
import { type LoopPlan, graphicsOf, recordPlans, runPlan } from "../../loops/client.ts";
import { clientOfGame, openFacts, underYard } from "../checks/screen/facts.ts";
import { openWhole } from "../checks/screen/recording-replays.check.ts";
import { openSweep } from "../checks/screen/resize-sweep.check.ts";
import type { RecordKind } from "../checks/types.ts";
import { existsSync } from "node:fs";
import { type AddressInfo, createServer } from "node:net";
import { join } from "node:path";

/** The records in the order a gate makes them. */
export const RECORDS: readonly RecordKind[] = ["facts", "resize", "whole"];

/** What a record is called in a gate's log. */
const NAME: Readonly<Record<RecordKind, string>> = { facts: "the frame facts", resize: "the resize sweep", whole: "the whole-game record" };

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
  const got = kind === "facts" ? await openFacts({ root, gameId }) : kind === "resize" ? await openSweep(root, gameId) : await openWhole(root, gameId);
  return "state" in got ? got.why : null;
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
  const kinds = RECORDS.filter((x) => o.kinds.includes(x));
  const c = clientOfGame(o.gameId);
  if (kinds.length === 0 || !("client" in c)) return { lines: [], unbuilt: null, unread: new Map() };
  const run = o.run ?? runAtGate;
  const port = process.env["YARD_GFX_PORT"] ?? String(await freePort());
  const made = recordPlans(graphicsOf(readManifest(o.gameId), c.client), existsSync, o.stage);
  const plans = { build: made.build, facts: onPort(made.facts, port), resize: onPort(made.resize, port), whole: onPort(made.whole, port) };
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
      left = await unreadWhy(k, o.root, o.gameId);
      const secs = ((performance.now() - t0) / 1000).toFixed(1);
      if (left === null) say(`${NAME[k]}: made again in ${secs} s${ok ? "" : " (its step failed; what it wrote is read, and its checks say what is missing)"}`);
      else say(`${NAME[k]}: ${tries === 1 ? "not made, run once more" : "not made again twice"} (${left})`);
    }
    if (left !== null) unread.set(k, `the gate could not make ${NAME[k]} for the tree it gates: ${left}`);
  }
  return { lines, unbuilt: null, unread };
}
