// `pnpm yard brief <stage> --game <id>`: prints a stage's briefs, as `advance` writes them at launch, without
// writing anything. The round, its part and its role are the stage's own in state.json; a stage of a game with no
// run, or a pending one, shows its first round.
//
// --seat <name>    only this seat's brief (`architect`, `looker-rules`, ...)
// --round <n>  --part <n>  --role <role>   another round than the stage's own
// --runs <dir>     the runs folder (default yard/runs)
// --harness <dir>  another harness folder (its rows, targets and checks)
// --list           the seats only, one a line

import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { type Shape, STAGES } from "../graph.ts";
import { readState } from "../run/state.ts";
import { castOf, seatsOf, workOf } from "../brief/cast.ts";
import { briefIndex, briefText, numbersIn } from "../brief/generate.ts";
import { workerFolder } from "../brief/worker.ts";

export const about = "<stage> --game <id> [--seat <name>]: print a stage's generated briefs";

const HARNESS = fileURLToPath(new URL("..", import.meta.url));
const YARD = resolve(HARNESS, "..");
const AGENT_WORK = new Set<string>(["solo", "several", "build", "author", "look-fix", "review", "tune-round", "play", "art-batch"]);

export async function main(argv: readonly string[]): Promise<number> {
  const { values, positionals } = parseArgs({
    args: [...argv],
    allowPositionals: true,
    options: {
      game: { type: "string", default: "four-dollars" },
      seat: { type: "string" },
      round: { type: "string" },
      part: { type: "string" },
      role: { type: "string" },
      runs: { type: "string" },
      harness: { type: "string" },
      list: { type: "boolean" },
    },
  });
  const id = positionals[0];
  if (id === undefined || !STAGES.some((s) => s.id === id) || !/^[a-z0-9][a-z0-9-]*$/.test(values.game)) {
    console.error(`usage: pnpm yard brief <stage> --game <id> [--seat <name>] [--round n] [--part n] [--role r]; the stages are ${STAGES.map((s) => s.id).join(", ")}`);
    return 2;
  }
  const dir = join(resolve(values.runs ?? join(YARD, "runs")), values.game);
  const st = existsSync(join(dir, "state.json")) ? readState(dir).stages[id] : undefined;
  const round = values.round ? Number(values.round) : st?.round ?? 1;
  const part = values.part ? Number(values.part) : st?.part ?? 0;
  const role = values.role ?? st?.role ?? "first";
  const work = (values.role !== undefined || st === undefined ? workOf(id, role) : st.work)[part];
  if (!Number.isInteger(round) || round < 1 || !Number.isInteger(part) || part < 0 || work === undefined) {
    console.error(`yard brief: ${id} has no part ${part}`);
    return 2;
  }
  if (!AGENT_WORK.has(work)) {
    console.log(`${id} round ${round}, part ${part + 1}, is ${work === "job" ? "a measuring job" : work === "page" ? "the stop page" : "the session's own work"}: it has no agents and no brief.`);
    return 0;
  }
  const shape = work as Shape;
  const cast = castOf(id, shape, role);
  const seats = seatsOf(shape, cast).filter((s) => values.seat === undefined || s.name === values.seat);
  if (seats.length === 0) {
    console.error(`yard brief: ${id} round ${round} has no seat '${values.seat}'; its seats are ${seatsOf(shape, cast).map((s) => s.name).join(", ")}`);
    return 2;
  }
  if (values.list) {
    for (const s of seats) console.log(`${s.name}\t${s.role}\t${s.duty}${s.fanned ? "\t(fanned out at run time)" : ""}`);
    return 0;
  }
  let worker: string;
  try {
    worker = workerFolder();
  } catch (e) {
    console.error(`yard brief: ${e instanceof Error ? e.message : String(e)}`);
    return 2;
  }
  const index = await briefIndex(resolve(values.harness ?? HARNESS));
  let restated = 0;
  for (const s of seats) {
    const text = briefText({ game: values.game, dir, id, round, part, role, shape, index, worker }, cast, s);
    const numbers = numbersIn(text);
    restated += numbers.length;
    if (seats.length > 1) console.log(`===== ${id} r${round} p${part} ${s.name} =====`);
    console.log(text);
    if (numbers.length) console.log(`(this brief restates numbers: ${numbers.join(", ")}; a number lives in targets.ts or rows.json)`);
  }
  return restated > 0 ? 1 : 0;
}
