// The judge: the model that reads an owner's message (DESIGN 1.4: "Intake is the one judgment that stays with the
// coordinating session. It runs on the strongest model."). Three ways to have one:
//
//   recordedJudge   readings recorded for known messages: the stub the tests use, and backtest's fixtures
//   readingJudge    the coordinating session read the message itself and wrote its reading to a file
//   commandJudge    a model run as a command: the prompt on stdin, the reading as JSON on stdout
//
// Whatever the judge returns is parsed here, at the boundary, before intake's code binds it.

import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { stageOf } from "../graph.ts";
import { MARKS, type Mark } from "../ledger/schema.ts";
import { TELLS, TOLD_BY } from "./rules.ts";
import { GATE_KINDS, type GateKind, type Judge, type JudgeContext, type Message, type Reading, type Remark } from "./types.ts";

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const strings = (v: unknown, at: string): string[] => {
  if (v === undefined) return [];
  if (!Array.isArray(v) || !v.every((x) => typeof x === "string")) throw new Error(`${at} is not a list of strings`);
  return v as string[];
};

/** A judge's answer, read at the boundary. Throws, naming the field, on anything that does not fit `Reading`. */
export function parseReading(raw: unknown, ctx: Pick<JudgeContext, "stages">): Reading {
  if (!isObject(raw)) throw new Error("the reading is not an object");
  const restate = strings(raw["restate"], "restate");
  if (!Array.isArray(raw["remarks"]) || raw["remarks"].length === 0) throw new Error("the reading has no remarks");
  const known = new Set(ctx.stages);
  const remarks = raw["remarks"].map((x, i): Remark => {
    const at = `remarks[${i}]`;
    if (!isObject(x)) throw new Error(`${at} is not an object`);
    const text = (k: string) => {
      const v = x[k];
      if (typeof v !== "string" || v.trim() === "") throw new Error(`${at}.${k} is missing`);
      return v.trim();
    };
    const mark = x["mark"];
    if (!(MARKS as readonly unknown[]).includes(mark)) throw new Error(`${at}.mark '${String(mark)}' is not one of ${MARKS.join(", ")}`);
    const gate = x["gate"] ?? null;
    if (gate !== null && !Object.hasOwn(GATE_KINDS, String(gate))) throw new Error(`${at}.gate is not null or one of the six kinds, 1 to 6`);
    const stages = strings(x["stages"], `${at}.stages`);
    const unknown = stages.filter((s) => !known.has(s));
    if (unknown.length) throw new Error(`${at}.stages names ${unknown.join(", ")}, which are no stages of the graph`);
    // A remark is told to the briefs of the stages it bears on, at once, while its check is not built (BRIEF 5.27): a
    // reading that names none would tell it to every stage's brief or to none. A direction and a question are held by
    // the runner and the stop page, and tell no stage.
    if (stages.length === 0 && TELLS(mark as Mark)) throw new Error(`${at}.stages is empty: name the stages whose work the remark bears on (${[...known].join(", ")}); their briefs carry it until its check is built`);
    // Asked for every remark, so a judge that leaves it out has not decided: a remark is every game's lesson unless the
    // reading says why it is this game's alone (BRIEF 5.27).
    const alone = x["alone"];
    if (!("alone" in x) || !(alone === null || (typeof alone === "string" && alone.trim() !== "")))
      throw new Error(`${at}.alone is missing: null for a lesson for every game, or why the remark is this game's alone`);
    return {
      quote: text("quote"),
      rule: text("rule"),
      mark: mark as Mark,
      why: text("why"),
      name: text("name"),
      gate: gate === null ? null : (Number(gate) as GateKind),
      alone: alone === null ? null : (alone as string).trim(),
      instances: strings(x["instances"], `${at}.instances`),
      stages,
      conflicts: strings(x["conflicts"], `${at}.conflicts`),
    };
  });
  return { restate, remarks };
}

/** Message text as a key: dictation's spacing and quote marks do not change it. */
export const textKey = (text: string): string => text.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim();

/** Readings recorded for known messages. A message with none is an error: the stub never makes one up. */
export function recordedJudge(id: string, readings: ReadonlyMap<string, Reading> | readonly (readonly [string, Reading])[]): Judge {
  const by = new Map([...(readings instanceof Map ? readings : new Map(readings as readonly (readonly [string, Reading])[]))].map(([k, v]) => [textKey(k), v]));
  return {
    id,
    async read(m: Message, ctx: JudgeContext): Promise<Reading> {
      const r = by.get(textKey(m.text));
      if (r === undefined) throw new Error(`${id}: no reading is recorded for this message`);
      return parseReading(JSON.parse(JSON.stringify(r)), ctx);
    },
  };
}

/** The session's own reading of the message, from a file it wrote (JSON of `Reading`). */
export function readingJudge(file: string): Judge {
  return { id: "session", read: async (_m, ctx) => parseReading(JSON.parse(readFileSync(file, "utf8")), ctx) };
}

/** A model run as a command: the prompt goes to its stdin and the reading comes back as JSON on its stdout. */
export function commandJudge(argv: readonly string[], timeoutMs = 10 * 60_000): Judge {
  if (argv.length === 0) throw new Error("commandJudge: no command");
  return {
    id: `command:${argv[0]}`,
    async read(m: Message, ctx: JudgeContext): Promise<Reading> {
      const out = spawnSync(argv[0]!, argv.slice(1), { input: promptFor(m, ctx), encoding: "utf8", timeout: timeoutMs, maxBuffer: 16 * 1024 * 1024 });
      if (out.error) throw new Error(`${argv[0]}: ${out.error.message}`);
      if (out.status !== 0) throw new Error(`${argv[0]} exited ${out.status}: ${out.stderr.slice(0, 400)}`);
      return parseReading(jsonIn(out.stdout), ctx);
    },
  };
}

/** The JSON object in a model's output: the whole of it, or the first `{` to the last `}`. A wrapper whose `result` is
 * the model's text (`claude -p --output-format json`) is opened. */
export function jsonIn(text: string): unknown {
  let out: unknown;
  try {
    out = JSON.parse(text);
  } catch {
    const a = text.indexOf("{");
    const b = text.lastIndexOf("}");
    if (a < 0 || b <= a) throw new Error("the judge's output holds no JSON object");
    out = JSON.parse(text.slice(a, b + 1));
  }
  return isObject(out) && typeof out["result"] === "string" && !("remarks" in out) ? jsonIn(out["result"]) : out;
}

/** The judge's instructions: DESIGN 1.5's table and the rules around it, the every-game rows, and the message. */
export function promptFor(m: Message, ctx: JudgeContext): string {
  return [
    `You read one message from the owner of the game \`${ctx.game}\` and say what each remark in it is. Answer with one JSON object and nothing else.`,
    "",
    "Split the message into remarks, one a thing the owner asks, judges or tells. Judge each mark from the whole message, not from one phrase.",
    "The marks, with the words that often tell them (a hint, never the rule):",
    ...MARKS.map((k) => `- ${k}: ${TOLD_BY[k]}`),
    "",
    "Hold to these:",
    "- An example (a hedged table, a number inside an illustration, a story beat) is never a rule. One flat sentence inside it can be: mark that sentence alone.",
    "- A complaint is about an instance the owner saw. Name each instance in `instances`. It is not a rule about the class.",
    "- Design philosophy only when the owner says it is one, or plainly speaks past this game. \"Feels like\" alone does not make a complaint.",
    "- A loosening is local: \"the rules are guidelines\", said of one thing, loosens that thing only.",
    "- `gate`: for an instruction, a complaint or an owner number, which of these the property is, when it can be decided yes or no with no fair exception; else null.",
    ...Object.entries(GATE_KINDS).map(([k, v]) => `  ${k}. ${v}`),
    "- `alone`: null when the remark is a lesson for every game, which is the default: what the owner says while one game is built is carried to every later game. Give a reason in a line only when the remark is this game's alone: its theme, its world, its own content or numbers, a verdict on its build. An example is usually this game's own illustration.",
    "- A remark that holds a lesson beside this game's fact is two remarks: the fact, with its reason in `alone`, and the lesson in words that fit any game, with `alone` null. \"The end-turn button as a play button\" is this game's; \"the controls touched most are drawn in the game's own character\" is every game's.",
    // With each stage's title: a judge given bare ids guessed the art stages were A1 to A7 (the yard skill's fresh session).
    "- `stages`: the stages whose work the remark bears on, by id, from this list: " + ctx.stages.map((s) => `${s} ${stageOf(s).title}`).join(", ") + ". Never empty but for a direction or a question: the briefs of these stages carry the remark, in its `rule`'s words with the owner's, from the next stage launched, in this game and every later one.",
    "- `conflicts`: ids of the every-game rows below the remark contradicts. A conflict is kept as two variants, never settled silently.",
    "- When a mark is unclear, decide, say which in `why`, and carry on.",
    "",
    "The every-game rows:",
    ...ctx.everyGame.map((r) => `- ${r.id} (${r.mark}, ${r.binding}): ${r.rule}`),
    "",
    'The object: {"restate": ["two or three lines of what you understood; dictation garbles names"], "remarks": [{"quote": "the owner\'s words, copied", "rule": "one sentence", "mark": "...", "why": "...", "name": "short-hyphenated-name", "gate": null, "alone": null, "instances": [], "stages": [], "conflicts": []}]}',
    "",
    "The message:",
    "<<<",
    m.text,
    ">>>",
  ].join("\n");
}
