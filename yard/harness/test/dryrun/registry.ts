// The scripted registry of the dry run: for every stage of graph.ts a gate, a band and a census, and the two
// player checks the runner asks for by name. Each check reads its verdict from the scenario's script, keyed by the
// round its stage is on in state.json, so a check rerun after a kill gives the verdict it would have given.
//
// The check files are plain JavaScript inside .ts files and import only node:fs, as H1's toy checks do.

import { STAGES } from "../../graph.ts";
import { holdsOf, plantSource, row, toyHarness, type Toy } from "../toy.ts";

/** The band line every scripted band reads: a check's gap is its distance from 25. */
export const LINE = 25;

const TARGETS = `
export const TARGETS = {
  "dry.line": { what: "a scripted measure", line: "${LINE} or more", value: ${LINE}, unit: "points", rows: ["D1"], cls: "band", source: "owner", quote: "a scripted quote" },
};
export const LIMITS = {};
`;

type Spec = { readonly id: string; readonly cls: "gate" | "band" | "advisory"; readonly stage: string | null; readonly stages: readonly string[]; readonly holds?: boolean };

function source(s: Spec): string {
  const fields = { id: s.id, rows: ["D1"], level: "data", cls: s.cls, holds: holdsOf({ cls: s.cls, ...(s.holds === undefined ? {} : { holds: { stage: s.holds } }) }), stages: s.stages, plants: [s.id], ...(s.cls === "band" ? { target: "dry.line" } : {}) };
  return `import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
const STAGE = ${JSON.stringify(s.stage)};
export default { ...${JSON.stringify(fields)}, async run(game, ctx) {
  const state = JSON.parse(readFileSync(process.env.YARD_DRYRUN_STATE, "utf8"));
  const round = STAGE === null ? 0 : state.stages[STAGE].round;
  const script = JSON.parse(readFileSync(process.env.YARD_DRYRUN_SCRIPT, "utf8"))[${JSON.stringify(s.id)}] || {};
  const given = script[String(round)] || script["*"] || { state: "pass" };
  const unset = Object.entries(given.env || {}).filter(([k, x]) => process.env[k] !== x).map(([k]) => k);
  const v = given.needs && !existsSync(given.needs) ? { state: "fail", evidence: "this copy of the code lacks " + given.needs } : unset.length > 0 ? { state: "fail", evidence: "run without " + unset.join(", ") + " set as the gate sets it" } : given;
  if (v.sleepMs) await new Promise((done) => setTimeout(done, v.sleepMs));
  for (const [p, text] of Object.entries(v.writes || {})) {
    if (p.includes("/")) mkdirSync(p.slice(0, p.lastIndexOf("/")), { recursive: true });
    writeFileSync(p, text + " at round " + round + "\\n");
  }
  const evidence = v.evidence || ("scripted " + v.state + " at round " + round);
  return { check: ${JSON.stringify(s.id)}, state: v.state, ...(v.value === undefined ? {} : { value: v.value }), ...(v.interval ? { interval: v.interval } : {}),
    examined: v.examined === undefined ? 3 : v.examined, stamp: ctx.stamp, evidence, faults: v.state === "pass" ? [] : [{ code: v.code || "dry.scripted", path: STAGE || "-", message: evidence, row: null, fix: null }] };
} };
`;
}

export const gateOf = (stage: string): string => `dry.${stage.toLowerCase()}`;
export const bandOf = (stage: string): string => `dry.${stage.toLowerCase()}-band`;
export const censusOf = (stage: string): string => `dry.${stage.toLowerCase()}-census`;

/**
 * A scripted check a scenario adds by a real check's id at one stage (a gate's measured check: harness/jobs/gate.ts).
 * `holds`: whether its failure holds the stage (LN385); by default a gate's does and a band's or a census's does not.
 */
export type ExtraCheck = { readonly id: string; readonly cls: "gate" | "band" | "advisory"; readonly stage: string; readonly holds?: boolean };

/**
 * The scripted harness folder; `without` leaves those stages with no check. Every scripted gate holds its stage, as a red
 * loop would, unless `o.carried` names it: its failure then gets one fix round and is carried (LN385). `remove()`
 * deletes it.
 */
export function scriptedHarness(without: readonly string[] = [], extra: readonly ExtraCheck[] = [], o: { readonly carried?: readonly string[] } = {}): Toy {
  const specs: Spec[] = [
    ...STAGES.filter((g) => !without.includes(g.id)).flatMap((g): Spec[] => [
      { id: gateOf(g.id), cls: "gate", stage: g.id, stages: [g.id] },
      { id: bandOf(g.id), cls: "band", stage: g.id, stages: [g.id] },
      { id: censusOf(g.id), cls: "advisory", stage: g.id, stages: [g.id] },
    ]),
    ...extra.map((x): Spec => ({ id: x.id, cls: x.cls, stage: x.stage, stages: [x.stage], ...(x.holds === undefined ? {} : { holds: x.holds }) })),
    { id: "players.go", cls: "gate", stage: "A5", stages: ["A5", "F2"] },
    { id: "players.flat-game", cls: "gate", stage: null, stages: [] },
  ];
  const files: Record<string, string> = { "targets.ts": TARGETS };
  for (const s of specs.map((x): Spec => (o.carried?.includes(x.id) ? { ...x, holds: false } : x))) {
    const [group, name] = s.id.split(".") as [string, string];
    files[`checks/${group}/${name}.check.ts`] = source(s);
    files[`plants/${group}/${name}.plant.ts`] = plantSource(s.id);
  }
  return toyHarness([row("D1")], files);
}
