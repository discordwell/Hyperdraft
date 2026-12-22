// `pnpm yard ask --game <id> ...`: the asks across lanes (harness/run/asks.ts). An ask was closed only by editing
// asks.jsonl by hand; this is the one way to answer it, decline it, or name the stage that must close it. Each act is
// a journal row, and each is safe to run twice.
//
//   pnpm yard ask --game <id> [--list]                              every ask: its id, lane, stage and status
//   pnpm yard ask --game <id> --assign <ask id> --stage <stage>     the stage that must close it: from now on the ask
//                                                                   blocks that stage's end, and its briefs list it
//   pnpm yard ask --game <id> --answer <ask id> --by <who> --how "<what was done, and where>"
//   pnpm yard ask --game <id> --decline <ask id> --by <who> --how "<why, and who takes it instead>"
//   pnpm yard ask --game <id> --owner <ask id> [--default "<what the run does if the owner says nothing>"]
//                 [--plain "<the question as said to him>"]
//                                                                   the choice is the owner's: the ask is readdressed to
//                                                                   the owner, blocks no stage, and the next stop page
//                                                                   asks it among its questions (T1-notice, 2026-12-10);
//                                                                   its first screen says --plain, which names no id
//
// --runs <dir>  the runs folder (default yard/runs)    --now <iso>  the clock

import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { STAGES } from "../graph.ts";
import { appendJournal } from "../run/journal.ts";
import { lanesOf } from "../run/lanes.ts";
import { type Ask, AskError, OWNER, readAsks, updateAsk } from "../run/asks.ts";
import { readState } from "../run/state.ts";
import { idsIn } from "../stop/first.ts";

export const about = "--game <id> [--list] | --assign <ask> --stage <s> | --answer <ask> --by <who> --how <what> | --decline ...: asks across lanes";

const YARD = resolve(fileURLToPath(new URL("..", import.meta.url)), "..");

const USAGE = 'usage: pnpm yard ask --game <id> [--list] | --assign <ask id> --stage <stage> | --answer <ask id> --by <who> --how "<what was done>" | --decline <ask id> --by <who> --how "<why>" | --owner <ask id> [--default "<what the run does if the owner says nothing>"] [--plain "<the question as said to him>"] [--runs <dir>] [--now <iso>]';

/**
 * Readdresses an open ask to the owner, with what the run does if the owner says nothing and the question as said to
 * him (`plain`, refused while it names an id: stop/first.ts `idsIn`). Run twice, it changes nothing.
 */
export function toOwner(dir: string, id: string, at: string, def?: string, plain?: string): Ask {
  const ask = readAsks(dir).find((a) => a.id === id);
  if (ask === undefined) throw new AskError(`no ask '${id}'`);
  if (ask.status !== "open") throw new AskError(`${id} is ${ask.status} already`);
  const ids = plain === undefined ? [] : idsIn(plain);
  if (ids.length > 0) throw new AskError(`--plain names ${ids.join(" and ")}: say the question as you would to the owner, with no id or path`);
  const want = def?.trim() || ask.default;
  const words = plain?.replace(/\s+/g, " ").trim() || ask.plain;
  if (ask.to === OWNER && ask.default === want && ask.plain === words) return ask;
  const out = updateAsk(dir, id, (a) => {
    const { stage: _stage, ...rest } = a;
    return { ...rest, to: OWNER, ...(want ? { default: want } : {}), ...(words ? { plain: words } : {}) };
  });
  appendJournal(dir, [{ at, key: `ask|${id}|owner`, event: "ask", ask: id, to: OWNER, was: ask.to, what: `${id} is the owner's choice: the next stop page asks it${want ? `, with the default "${want}"` : ""}` }]);
  return out;
}

/** Names the stage that must close an ask. Refused for an ask to the harness, a stage that does not hold the ask's lane, or a stage already done. */
export function assignAsk(dir: string, id: string, stage: string, at: string): Ask {
  if (!STAGES.some((s) => s.id === stage)) throw new AskError(`no stage '${stage}' in harness/graph.ts`);
  const ask = readAsks(dir).find((a) => a.id === id);
  if (ask === undefined) throw new AskError(`no ask '${id}'`);
  if (ask.to === "harness") throw new AskError(`${id} is addressed to the harness, which no stage of a game closes: a harness unit answers it (--answer)`);
  if (!(lanesOf(stage) as readonly string[]).includes(ask.to)) throw new AskError(`${stage} holds ${lanesOf(stage).join(" and ") || "no lane"}, not ${ask.to}, the lane ${id} is addressed to`);
  if (ask.status !== "open") throw new AskError(`${id} is ${ask.status} already`);
  let st: { readonly status: string } | undefined;
  try {
    st = readState(dir).stages[stage];
  } catch {
    st = undefined; // no state yet: no stage has run
  }
  if (st?.status === "done") throw new AskError(`${stage} is done: name a stage of the ${ask.to} lane still to end`);
  const out = ask.stage === stage ? ask : updateAsk(dir, id, (a) => ({ ...a, stage }));
  appendJournal(dir, [{ at, key: `ask|${id}|stage|${stage}`, event: "ask", ask: id, to: ask.to, stage, what: `${stage} must close ${id}: it blocks ${stage}'s end until answered or declined` }]);
  return out;
}

/** Answers or declines an ask. A second run with the same status changes nothing. */
export function closeAsk(dir: string, id: string, status: "closed" | "declined", by: string, how: string, at: string): Ask {
  const ask = readAsks(dir).find((a) => a.id === id);
  if (ask === undefined) throw new AskError(`no ask '${id}'`);
  if (ask.status === status) return ask;
  if (ask.status !== "open") throw new AskError(`${id} is ${ask.status} already`);
  const out = updateAsk(dir, id, (a) => ({ ...a, status, by, how, at }));
  appendJournal(dir, [{ at, key: `ask|${id}|${status}`, event: "ask", ask: id, to: ask.to, status, by, how, ...(ask.stage ? { stage: ask.stage } : {}) }]);
  return out;
}

export async function main(argv: readonly string[]): Promise<number> {
  let values: { game?: string; list?: boolean; assign?: string; stage?: string; answer?: string; decline?: string; owner?: string; default?: string; plain?: string; by?: string; how?: string; runs?: string; now?: string };
  try {
    ({ values } = parseArgs({
      args: [...argv],
      options: { game: { type: "string" }, list: { type: "boolean" }, assign: { type: "string" }, stage: { type: "string" }, answer: { type: "string" }, decline: { type: "string" }, owner: { type: "string" }, default: { type: "string" }, plain: { type: "string" }, by: { type: "string" }, how: { type: "string" }, runs: { type: "string" }, now: { type: "string" } },
    }));
  } catch (e) {
    console.error(`yard ask: ${e instanceof Error ? e.message : String(e)}\n${USAGE}`);
    return 2;
  }
  const game = values.game;
  const acts = [values.assign, values.answer, values.decline, values.owner].filter((x) => x !== undefined).length;
  const closing = values.answer ?? values.decline;
  const bad =
    game === undefined ||
    !/^[a-z0-9][a-z0-9-]*$/.test(game) ||
    acts > 1 ||
    (values.assign !== undefined && values.stage === undefined) ||
    (values.assign === undefined && values.stage !== undefined) ||
    (closing !== undefined && ((values.by ?? "").trim() === "" || (values.how ?? "").trim() === "")) ||
    ((values.default !== undefined || values.plain !== undefined) && values.owner === undefined);
  if (bad) {
    console.error(USAGE);
    return 2;
  }
  const dir = join(resolve(values.runs ?? join(YARD, "runs")), game!);
  if (!existsSync(join(dir, "run.json"))) {
    console.error(`yard ask: no run at ${dir}; \`pnpm yard stage-new\` starts one`);
    return 2;
  }
  const at = new Date(values.now ?? new Date().toISOString()).toISOString();
  try {
    if (values.assign !== undefined) {
      const a = assignAsk(dir, values.assign, values.stage!, at);
      console.log(`${a.id}: ${a.stage} must close it; it blocks ${a.stage}'s end until it is answered or declined, and ${a.stage}'s briefs list it`);
      return 0;
    }
    if (values.owner !== undefined) {
      const a = toOwner(dir, values.owner, at, values.default, values.plain);
      console.log(`${a.id}: the owner's choice; it blocks no stage, and the next stop page asks it${a.default ? `, its default "${a.default}"` : ", with no default: nothing is taken until the owner answers"}`);
      return 0;
    }
    if (closing !== undefined) {
      const a = closeAsk(dir, closing, values.answer !== undefined ? "closed" : "declined", values.by!.trim(), values.how!.trim(), at);
      console.log(`${a.id}: ${a.status} by ${a.by}: ${a.how}`);
      return 0;
    }
    const asks = readAsks(dir);
    if (asks.length === 0) console.log("no asks");
    for (const a of asks) console.log(`${a.id}\t${a.status}\tto ${a.to}\t${a.stage ? `for ${a.stage}` : a.to === "harness" ? "the harness's" : a.to === OWNER ? "the next stop page asks it" : "no stage named"}${a.status === "open" ? "" : `\t${a.by ?? "?"}: ${a.how ?? ""}`}`);
    return 0;
  } catch (e) {
    if (!(e instanceof AskError)) throw e;
    console.error(`yard ask: ${e.message}`);
    return 2;
  }
}
