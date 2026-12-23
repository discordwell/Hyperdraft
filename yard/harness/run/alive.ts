// A sign of life for every agent of this machine's sessions: when each last wrote a line, and what one that writes none
// waits for. A list of agents says "running" of one whose tool call was lost: in the trial of 2026-12-22 a builder stood
// still for 98 minutes behind such a call, with eleven messages queued to it that read as delivered.
//
// Read from the transcripts the sessions write (<projects>/<folder>/<session>.jsonl, the agents' under
// <session>/subagents/), and from the process table. Nothing here stops an agent.

import { spawnSync } from "node:child_process";
import { closeSync, existsSync, fstatSync, openSync, readFileSync, readSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, join } from "node:path";

/** What an agent that is not done waits for. */
export type Waits =
  | { readonly on: "model" }
  | { readonly on: "tool"; readonly tool: string; readonly said: string; readonly since: number; /** Whether its process lives; null for a tool that has none to look for. */ readonly runs: boolean | null };

export type Sign = {
  readonly session: string;
  readonly name: string;
  /** When it last wrote, in ms. */
  readonly last: number;
  readonly waits: Waits;
  /** What was sent to it that it has not read: when each was sent. */
  readonly unread: readonly number[];
};

type Block = { readonly type?: string; readonly id?: string; readonly name?: string; readonly input?: Record<string, unknown>; readonly tool_use_id?: string; readonly content?: unknown };
type Line = { readonly type?: string; readonly timestamp?: string; readonly message?: { readonly id?: string; readonly stop_reason?: string | null; readonly content?: string | readonly Block[] } };

const MB = 1 << 20;
/** The end of a transcript: an agent's state is in its last lines, and a long one has a hundred megabytes. */
function tail(file: string, most: number): readonly string[] {
  const fd = openSync(file, "r");
  try {
    const { size } = fstatSync(fd);
    const from = Math.max(0, size - most);
    const buf = Buffer.alloc(size - from);
    readSync(fd, buf, 0, buf.length, from);
    const lines = buf.toString("utf8").split("\n");
    return (from === 0 ? lines : lines.slice(1)).filter((l) => l !== "");
  } finally {
    closeSync(fd);
  }
}
const parse = (l: string): Line | null => {
  try {
    return JSON.parse(l) as Line;
  } catch {
    return null; // the line being written now
  }
};
const blocks = (l: Line): readonly Block[] => (Array.isArray(l.message?.content) ? (l.message.content as readonly Block[]) : []);
const at = (l: Line): number => (l.timestamp === undefined ? 0 : Date.parse(l.timestamp));

/** What the agent of these lines waits for; null once it has said its last word. `running`: `runningNow()`. */
export function waitsFor(lines: readonly string[], running: string): Waits | null {
  const said = lines.map(parse).filter((l): l is Line => l !== null && (l.type === "assistant" || l.type === "user"));
  const last = said.at(-1);
  if (last === undefined) return { on: "model" };
  const answered = new Set(said.flatMap((l) => blocks(l).flatMap((b) => (b.type === "tool_result" ? [b.tool_use_id] : []))));
  // One message is written a block a line. A call from an older one was given up, not waited for.
  const word = said.findLast((l) => l.type === "assistant")?.message?.id;
  for (const l of said) {
    if (l.type !== "assistant" || l.message?.id !== word) continue;
    for (const b of blocks(l)) {
      if (b.type !== "tool_use" || answered.has(b.id)) continue;
      const i = b.input ?? {};
      const words = [i["description"], i["file_path"], i["command"], i["prompt"]].find((x) => typeof x === "string") ?? "";
      return { on: "tool", tool: b.name ?? "?", said: String(words).split("\n")[0]!.slice(0, 80), since: at(l), runs: typeof i["command"] === "string" ? running.includes(markOf(i["command"])) : null };
    }
  }
  const over = last.type === "assistant" && ["end_turn", "stop_sequence", "refusal"].includes(last.message?.stop_reason ?? "");
  return over ? null : { on: "model" };
}

/** Letters and digits alone: the shell that runs a command shows it quoted in its own way, a line's end as \\012 or ?. */
const bare = (s: string): string => s.replace(/\\0\d\d/g, "").replace(/[^A-Za-z0-9]/g, "");
/** What a command is known by among the running ones: its longest line. */
const markOf = (command: string): string => command.split("\n").map(bare).reduce((a, b) => (b.length > a.length ? b : a), "").slice(0, 160);
/**
 * The commands that run on this machine, in one text. Claude Code hands its shell a long command in the environment, where
 * the process table does not show it, so those shells are asked for theirs.
 */
export function runningNow(): string {
  const ps = (args: readonly string[]): string => spawnSync("ps", args, { encoding: "utf8", maxBuffer: 1 << 28 }).stdout ?? "";
  const all = ps(["-axww", "-o", "pid=,command="]);
  const hidden = all.split("\n").flatMap((l) => (l.includes("__CLAUDE_CC_COMMAND_TEXT") ? (/^\s*(\d+)\s/.exec(l)?.[1] ?? []) : []));
  return bare(all + (hidden.length === 0 ? "" : ps(["eww", "-o", "command=", "-p", hidden.join(",")])));
}

/** When each message was sent that `to` names as this agent's and none of its lines holds. */
function unreadOf(sent: readonly Sent[], names: ReadonlySet<string>, file: string): readonly number[] {
  const mine = sent.filter((s) => names.has(s.to));
  if (mine.length === 0) return [];
  // From the end, in pieces that overlap: a message is mostly read near it, and a transcript can be longer than a string can be.
  const words = mine.map((s) => ({ at: s.at, bytes: Buffer.from([...JSON.stringify(s.text).slice(1, -1)].slice(0, 60).join("")) }));
  const over = Math.max(...words.map((w) => w.bytes.length));
  let open: typeof words = words;
  const fd = openSync(file, "r");
  try {
    const buf = Buffer.alloc(16 * MB + over);
    for (let from = fstatSync(fd).size; from > 0 && open.length > 0; ) {
      from = Math.max(0, from - 16 * MB);
      const piece = buf.subarray(0, readSync(fd, buf, 0, buf.length, from));
      open = open.filter((w) => !piece.includes(w.bytes));
      const first = piece.indexOf('"timestamp":"'), written = first < 0 ? Number.NaN : Date.parse(piece.toString("latin1", first + 13, first + 37));
      if (written < Math.min(...open.map((w) => w.at))) break; // what is before was written before any of them was sent
    }
  } finally {
    closeSync(fd);
  }
  return open.map((w) => w.at);
}
type Sent = { readonly to: string; readonly text: string; readonly at: number };
/** The messages a lead sent its agents, but for those that were refused. */
export function sentBy(lines: readonly string[]): readonly Sent[] {
  const out = new Map<string, Sent>();
  for (const line of lines) {
    if (!line.includes("SendMessage") && ![...out.keys()].some((id) => line.includes(id))) continue;
    const l = parse(line);
    if (l === null) continue;
    for (const b of blocks(l)) {
      if (l.type === "assistant" && b.type === "tool_use" && b.name === "SendMessage" && b.id !== undefined) out.set(b.id, { to: String(b.input?.["to"]), text: String(b.input?.["message"]), at: at(l) });
      if (l.type === "user" && b.type === "tool_result" && out.has(b.tool_use_id!) && /success\\*"\s*:\s*false/.test(JSON.stringify(b.content))) out.delete(b.tool_use_id!);
    }
  }
  return [...out.values()];
}

const under = (dir: string): readonly string[] => (existsSync(dir) ? readdirSync(dir, { recursive: true, encoding: "utf8" }).map((f) => join(dir, f)) : []);
const json = <T>(file: string): T | null => (existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as T) : null);

/** The agents a workflow's journal says are over: with an answer, or dead. */
function overIn(journal: string): ReadonlySet<string> {
  if (!existsSync(journal)) return new Set();
  const rows = readFileSync(journal, "utf8").split("\n").flatMap((l) => (l === "" ? [] : [parse(l) as { type?: string; agentId?: string } | null]));
  return new Set(rows.flatMap((r) => (r !== null && (r.type === "result" || r.type === "failed") && r.agentId !== undefined ? [r.agentId] : [])));
}

/** Every agent that is not done, of each session that wrote anything since `since`, the longest silent first. */
export function signs(o: { readonly projects: string; readonly since: number; readonly running: string; readonly session?: string }): readonly Sign[] {
  const out: Sign[] = [];
  for (const folder of existsSync(o.projects) ? readdirSync(o.projects) : [])
    for (const f of readdirSync(join(o.projects, folder))) {
      if (!f.endsWith(".jsonl")) continue;
      const session = basename(f, ".jsonl");
      if (o.session !== undefined && !session.startsWith(o.session)) continue;
      const lead = join(o.projects, folder, f);
      const agents = under(join(o.projects, folder, session, "subagents")).filter((a) => /^agent-.*\.jsonl$/.test(basename(a)));
      const wrote = new Map([lead, ...agents].map((a) => [a, statSync(a).mtimeMs]));
      if (Math.max(...wrote.values()) < o.since) continue;
      const own = waitsFor(tail(lead, 4 * MB), o.running);
      if (own !== null) out.push({ session, name: "the lead", last: wrote.get(lead)!, waits: own, unread: [] });
      let sent: readonly Sent[] | null = null;
      for (const a of agents) {
        const id = basename(a, ".jsonl").replace(/^agent-/, "");
        if (overIn(join(dirname(a), "journal.jsonl")).has(id)) continue;
        const waits = waitsFor(tail(a, 4 * MB), o.running);
        if (waits === null) continue;
        const meta = json<{ name?: string; description?: string }>(a.replace(/\.jsonl$/, ".meta.json"));
        sent ??= sentBy(tail(lead, 64 * MB));
        out.push({ session, name: meta?.name ?? meta?.description ?? id, last: wrote.get(a)!, waits, unread: unreadOf(sent, new Set([id, meta?.name, meta?.description].filter((x) => x !== undefined)), a) });
      }
    }
  return out.sort((a, b) => a.last - b.last);
}

/** Tools that wait as long as another agent or a person needs. */
const PATIENT = /^(?:Agent|Task|TaskOutput|Workflow|Monitor|AskUserQuestion|ExitPlanMode)$/;
/** Tools that ask another machine, which may keep them waiting. */
const FAR = /^(?:mcp__|WebFetch|WebSearch)/;
const MIN = 60_000;
/** Whether the call an agent waits for will never be answered: its process is gone, or it is one that takes no time. */
export function lost(s: Sign, now: number): boolean {
  if (s.waits.on !== "tool" || PATIENT.test(s.waits.tool)) return false;
  const waited = now - Math.max(s.waits.since, s.last);
  return s.waits.runs === true ? false : waited > (FAR.test(s.waits.tool) ? 15 : 2) * MIN;
}

/**
 * Those lost at one look and still at the next. A command that has just ended has no process and no answer yet: its
 * answer is written a moment later. Regression (2026-12-22): a call of five minutes was told lost two seconds after its end.
 */
export const stillLost = (before: readonly Sign[], again: readonly Sign[], now: number): readonly Sign[] =>
  again.filter((s) => lost(s, now) && before.some((b) => b.session === s.session && b.name === s.name && b.last === s.last && lost(b, now)));

const clock = (ms: number): string => new Date(ms).toISOString().slice(11, 16);
export function line(s: Sign, now: number, gone: boolean = lost(s, now)): string {
  const quiet = Math.floor((now - s.last) / MIN);
  const w = s.waits;
  const what =
    w.on === "model"
      ? quiet < 2 ? "at work" : "waits for the model's next word"
      : gone
        ? `LOST: its ${w.tool} call of ${clock(w.since)} has no answer${w.runs === false ? " and no process" : ""} (${w.said}). Or it waits for a person's yes`
        : `${w.tool}${w.runs === true ? " runs" : ""} since ${clock(w.since)} (${w.said})`;
  const mail = s.unread.length === 0 ? "" : `. ${s.unread.length === 1 ? "A message" : `${s.unread.length} messages`} not read since ${clock(Math.min(...s.unread))}`;
  return `${String(quiet).padStart(4)} min  ${s.name.padEnd(28)} ${what}${mail}`;
}
