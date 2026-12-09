// Model readers (DESIGN 7.4; risk row 10): a reader that asks a model about one picture and returns one option for each
// field of the question, refusing an answer that is not among the options. Models are called only through the command
// line tools this machine has signed in, headless: the claude CLI (`claude -p`, the picture in the message) and, for the
// one seat of another model family, the codex CLI (`codex exec`, read only, the picture attached). Never an HTTP API.
//
// A reader is handed the picture and the question's words, nothing else. The picture lies alone in a folder of its own
// under a name that says nothing (pictures.ts), the call runs in that folder, the claude CLI has no tools and no
// settings, and a codex reply whose turn did anything but answer (ran a command, read a file) is refused.
//
// The cold read (words.ts) asks of a line, not a picture: its question brings its own standing words (`system`) and
// fields the reader fills in its own words (`free`), and a line no recorded page draws is read with no picture, the
// call run in an empty folder of its own.
//
// The pool (`poolFor`): readers of different models and prompts, in the order a stage seats them. Each one's version
// is a hash of its tool, model, prompt and the question's words, so a change to any of them asks every page again.

import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Answer, ModelReader, Picture, Spend, Words } from "./types.ts";
import { BadAnswer, ToolFault } from "./types.ts";

/** How long one call may take before it is stopped and counted as not answered, in seconds (YARD_READER_CALL_S)†. */
export const CALL_LIMIT_S = 240;
/** The longest a refusal's "retry after" is waited for, in seconds†. */
export const RETRY_CAP_S = 1800;

const callLimitMs = (): number => {
  const n = Number(process.env["YARD_READER_CALL_S"]);
  return (Number.isFinite(n) && n > 0 ? n : CALL_LIMIT_S) * 1000;
};

// ---- the words a model is given -------------------------------------------------------------------------------------

export type Style = "plain" | "newcomer";

const SYSTEM = "You look at one screenshot of a video game and answer a question about it from the picture alone.";

/** The standing words a reader of this question is given. */
export const systemOf = (q: Words): string => q.system ?? SYSTEM;

const STYLE: Readonly<Record<Style, string>> = {
  plain: "",
  newcomer: "Look at the screenshot as a player new to this game would in their first two seconds, before reading anything closely. Then answer.\n\n",
};

/** The text a model is given with the picture: the question, each field's options by key and words, and the reply's form. */
export function promptOf(q: Words, style: Style): string {
  const fields = Object.entries(q.fields).map(([f, opts]) => `- ${f}:\n${Object.entries(opts).map(([k, w]) => `  - ${k}: ${w}`).join("\n")}`);
  const free = Object.entries(q.free ?? {}).map(([f, w]) => `- ${f}: ${w}`);
  const own = free.length === 0 ? "" : `\n\nAnd in your own words, a short plain sentence each:\n${free.join("\n")}`;
  return `${STYLE[style]}${q.ask}\n\nFor each field, pick the key of one option:\n${fields.join("\n")}${own}\n\nReply with a JSON object only: each field's name, and the key you picked${free.length === 0 ? "" : ", or your words"}.`;
}

/** The reply's shape as JSON Schema: each field one of its options' keys, each free field a string. */
export function schemaOf(q: Words): object {
  const properties = Object.fromEntries([...Object.entries(q.fields).map(([f, opts]) => [f, { type: "string", enum: Object.keys(opts) }]), ...Object.keys(q.free ?? {}).map((f) => [f, { type: "string" }])]);
  return { type: "object", properties, required: [...Object.keys(q.fields), ...Object.keys(q.free ?? {})], additionalProperties: false };
}

/** A reply held to the options: one key for every field, or a `BadAnswer`. */
export function parseAnswer(q: Words, reply: unknown): Answer {
  let v = reply;
  if (typeof v === "string") {
    const m = /\{[\s\S]*\}/.exec(v);
    if (m === null) throw new BadAnswer(`no JSON object in the reply: ${v.slice(0, 120)}`);
    try {
      v = JSON.parse(m[0]);
    } catch {
      throw new BadAnswer(`the reply's JSON does not parse: ${m[0].slice(0, 120)}`);
    }
  }
  if (typeof v !== "object" || v === null || Array.isArray(v)) throw new BadAnswer("the reply is not a JSON object");
  const got = v as Record<string, unknown>;
  const out: Record<string, string> = {};
  for (const [f, opts] of Object.entries(q.fields)) {
    const a = got[f];
    if (typeof a !== "string" || !Object.hasOwn(opts, a)) throw new BadAnswer(`${f} is ${JSON.stringify(a) ?? "missing"}, not one of ${Object.keys(opts).join(", ")}`);
    out[f] = a;
  }
  for (const f of Object.keys(q.free ?? {})) {
    const a = got[f];
    if (typeof a !== "string") throw new BadAnswer(`${f} is ${JSON.stringify(a) ?? "missing"}, not words`);
    out[f] = a.trim();
  }
  return out;
}

/** A folder of its own with nothing in it, for a call handed no picture; removed after the call. */
function emptyFolder(): { readonly dir: string; readonly done: () => void } {
  const dir = mkdtempSync(join(tmpdir(), "yard-reader-words-"));
  return { dir, done: () => rmSync(dir, { recursive: true, force: true }) };
}

const versionOf = (...parts: readonly string[]): string => createHash("sha256").update(parts.join("\0")).digest("hex").slice(0, 10);

// ---- running a tool -------------------------------------------------------------------------------------------------

export type Ran = { readonly code: number | null; readonly out: string; readonly err: string; readonly timedOut: boolean; readonly ms: number; readonly missing: boolean };

/** Runs a command with a time limit; its whole process group is stopped at the limit. Never throws. */
export function runTool(bin: string, args: readonly string[], opts: { readonly cwd: string; readonly stdin: string | null; readonly limitMs: number }): Promise<Ran> {
  const t0 = performance.now();
  return new Promise((done) => {
    const child = spawn(bin, args, { cwd: opts.cwd, stdio: [opts.stdin === null ? "ignore" : "pipe", "pipe", "pipe"], detached: true });
    let out = "";
    let err = "";
    let timedOut = false;
    const stop = (sig: NodeJS.Signals) => {
      try {
        if (child.pid !== undefined) process.kill(-child.pid, sig);
      } catch {
        /* already gone */
      }
    };
    const timer = setTimeout(() => {
      timedOut = true;
      stop("SIGTERM");
      setTimeout(() => stop("SIGKILL"), 5000).unref();
    }, opts.limitMs);
    child.stdout?.on("data", (b: Buffer) => (out += b.toString("utf8")));
    child.stderr?.on("data", (b: Buffer) => (err += b.toString("utf8")));
    child.on("error", (e: NodeJS.ErrnoException) => {
      clearTimeout(timer);
      done({ code: null, out, err: `${err}${e.message}`, timedOut, ms: performance.now() - t0, missing: e.code === "ENOENT" });
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      done({ code, out, err, timedOut, ms: performance.now() - t0, missing: false });
    });
    if (opts.stdin !== null) child.stdin?.end(opts.stdin);
  });
}

/** The seconds a refusal says to wait ("retry after 30s", "try again in 2 minutes"), or null. */
export function retryAfter(text: string): number | null {
  const m = /(?:retry after|retry-after:?|try again in)\s*(\d+(?:\.\d+)?)\s*(ms|milliseconds?|s|sec(?:ond)?s?|m|min(?:ute)?s?)?\b/i.exec(text);
  if (m === null) return null;
  const n = Number(m[1]);
  const unit = (m[2] ?? "s").toLowerCase();
  return unit.startsWith("ms") || unit.startsWith("milli") ? n / 1000 : unit.startsWith("m") ? n * 60 : n;
}

const tail = (s: string, n = 300): string => s.trim().split("\n").slice(-4).join(" ").slice(-n);

/** A run's fault, or null when it ran to an end: the tool missing, stopped at the limit, or exited with an error. */
function faultOf(tool: string, r: Ran, what: string, limitMs: number): ToolFault | null {
  if (r.missing) return new ToolFault(tool, `${what} is not on this machine's path`);
  if (r.timedOut) return new ToolFault(tool, `no answer within ${Math.round(limitMs / 100) / 10} s`);
  if (r.code !== 0) return new ToolFault(tool, `exited ${r.code ?? "on a signal"}: ${tail(r.err || r.out)}`, retryAfter(`${r.err}\n${r.out}`));
  return null;
}

// ---- the claude CLI -------------------------------------------------------------------------------------------------

export type ToolOpts = { readonly bin?: string; readonly limitMs?: number };

type Reply = { readonly reply: unknown; readonly spend: Spend };

/** A reader on the claude CLI: `claude -p` with the model named, no tools, no settings, the picture in the message. */
export function claudeReader(id: string, model: string, style: Style, q: Words, opts: ToolOpts = {}): ModelReader {
  const bin = opts.bin ?? "claude";
  const image = (p: Picture) => ({ type: "image", source: { type: "base64", media_type: "image/png", data: readFileSync(p.file).toString("base64") } });
  const run = async (content: readonly object[], cwd: string, schema: string, system: string): Promise<Reply> => {
    const msg = { type: "user", message: { role: "user", content } };
    const args = ["-p", "--model", model, "--input-format", "stream-json", "--output-format", "stream-json", "--verbose", "--no-session-persistence", "--tools", "", "--system-prompt", system, "--setting-sources", "", "--strict-mcp-config", "--disable-slash-commands", "--json-schema", schema];
    const limitMs = opts.limitMs ?? callLimitMs();
    const r = await runTool(bin, args, { cwd, stdin: `${JSON.stringify(msg)}\n`, limitMs });
    const result = r.out
      .split("\n")
      .flatMap((l) => {
        try {
          const o = JSON.parse(l) as Record<string, unknown>;
          return o["type"] === "result" ? [o] : [];
        } catch {
          return [];
        }
      })
      .at(-1);
    if (result === undefined || result["is_error"] === true || result["subtype"] !== "success") {
      const said = result === undefined ? "" : `${String(result["result"] ?? "")} ${String(result["subtype"] ?? "")}`;
      const f = faultOf("the claude CLI", r, "claude", limitMs);
      if (f !== null) throw f;
      throw new ToolFault("the claude CLI", `no answer: ${tail(said || r.err || r.out)}`, retryAfter(`${said}\n${r.err}`));
    }
    const usage = (result["usage"] ?? {}) as Record<string, number>;
    return { reply: result["structured_output"] ?? result["result"], spend: { ms: r.ms, input: (usage["input_tokens"] ?? 0) + (usage["cache_creation_input_tokens"] ?? 0) + (usage["cache_read_input_tokens"] ?? 0), output: usage["output_tokens"] ?? 0 } };
  };
  return {
    kind: "model",
    id,
    tool: "the claude CLI",
    model,
    version: versionOf("claude", model, systemOf(q), promptOf(q, style), JSON.stringify(schemaOf(q))),
    // The question asked is the one handed in: the calibration asks a reference's page its own question (the HE check,
    // 2026-12-09: a reader that put the judged game's intro question to the reference's intro was replaced for answering
    // it right, and the stage seated the readers that guessed).
    async read(asked, picture) {
      const text = { type: "text", text: promptOf(asked, style) };
      if (picture !== null) {
        const r = await run([image(picture), text], dirOf(picture), JSON.stringify(schemaOf(asked)), systemOf(asked));
        return { answer: parseAnswer(asked, r.reply), spend: r.spend };
      }
      const empty = emptyFolder();
      try {
        const r = await run([text], empty.dir, JSON.stringify(schemaOf(asked)), systemOf(asked));
        return { answer: parseAnswer(asked, r.reply), spend: r.spend };
      } finally {
        empty.done();
      }
    },
  };
}

// ---- the codex CLI --------------------------------------------------------------------------------------------------

/** The kinds of item a codex turn may hold and still be an answer to the picture alone: its reply, its thinking, notices. */
const CODEX_ANSWER_ITEMS = new Set(["agent_message", "reasoning", "error"]);

/**
 * The reasoning effort a codex reader runs at, pinned for every call: the operator's own configuration said `xhigh`
 * (the HD check, 2026-12-09), which was neither in the reader's version nor the same on another machine. Measured on
 * the first game's page with a dark veil over the hand (HE, 2026-12-09): `medium` called the hand hidden 2 of 3 times,
 * `xhigh` 3 of 3, for a few hundred more tokens out a call.
 */
export const CODEX_EFFORT = "xhigh";

/**
 * What a codex call is pinned to by its flags, beside the model, for one call and without writing any configuration
 * file (the HD check: the reader inherited the operator's `~/.codex/config.toml`: an MCP REPL, Figma, a dozen plugins,
 * hooks and `xhigh`). `--ignore-user-config` leaves out that file whole (its servers, plugins, features, effort,
 * personality, notify and project trust); `--ignore-rules` the execpolicy rules; the reasoning effort is set; and every
 * feature that hands the turn a tool is switched off, so the turn has no shell, no image viewer, no plugin, app, goal,
 * agent or image maker, and no hook (a wrapper on the path may switch hooks on: a later `--disable` wins). Each of these
 * is part of the reader's version. Not pinned, because no flag reaches it: the CLI's own version with its system prompt
 * and built-in tools, the model behind the name on the provider's side, and the account the CLI is signed in to.
 */
export const CODEX_PINNED: readonly string[] = [
  "--ignore-user-config",
  "--ignore-rules",
  "-c",
  `model_reasoning_effort="${CODEX_EFFORT}"`,
  ...["view_image", "shell_tool", "plugins", "apps", "hooks", "goals", "multi_agent", "image_generation", "shell_snapshot"].flatMap((f) => ["--disable", f]),
];

/** A reader on the codex CLI: `codex exec`, read only, ephemeral, in the picture's folder, the picture attached. */
export function codexReader(id: string, model: string, style: Style, q: Words, opts: ToolOpts = {}): ModelReader {
  const bin = opts.bin ?? "codex";
  const textOf = (asked: Words): string => `${systemOf(asked)} Do not run any command or open any file.\n\n${promptOf(asked, style)}`;
  const run = async (picture: Picture | null, dir: string, schema: string, text: string): Promise<Reply> => {
    const side = mkdtempSync(join(tmpdir(), "yard-reader-codex-"));
    try {
      writeFileSync(join(side, "schema.json"), schema);
      const last = join(side, "last.txt");
      // No image viewer among the tools switched off (CODEX_PINNED): codex's `view_image` opens any picture on the disk
      // and leaves no item in the turn, so the check below cannot see it (the HD check, 2026-12-09: it named the colour
      // of a second picture beside page.png).
      const args = ["exec", "-m", model, "--sandbox", "read-only", "--skip-git-repo-check", "--ephemeral", ...CODEX_PINNED, "--json", "--output-schema", join(side, "schema.json"), "-o", last, "-C", dir, ...(picture === null ? [] : [`--image=${picture.file}`]), text];
      const limitMs = opts.limitMs ?? callLimitMs();
      const r = await runTool(bin, args, { cwd: dir, stdin: null, limitMs });
      const events = r.out.split("\n").flatMap((l) => {
        try {
          return [JSON.parse(l) as Record<string, unknown>];
        } catch {
          return [];
        }
      });
      const f = faultOf("the codex CLI", r, "codex", limitMs);
      if (f !== null) throw f;
      const failed = events.find((e) => e["type"] === "turn.failed");
      if (failed !== undefined || !existsSync(last)) {
        const said = JSON.stringify(failed ?? events.filter((e) => e["type"] === "error").at(-1) ?? tail(r.err || r.out)).slice(0, 300);
        throw new ToolFault("the codex CLI", failed !== undefined ? `the turn failed: ${said}` : `no reply written: ${said}`, retryAfter(said));
      }
      const did = events.flatMap((e) => (e["type"] === "item.completed" || e["type"] === "item.started" ? [String((e["item"] as Record<string, unknown> | undefined)?.["type"] ?? "")] : [])).filter((t) => !CODEX_ANSWER_ITEMS.has(t));
      if (did.length > 0) throw new BadAnswer(`its turn did more than look at the picture (${[...new Set(did)].join(", ")}), so its answer may rest on more`);
      const usage = (events.find((e) => e["type"] === "turn.completed")?.["usage"] ?? {}) as Record<string, number>;
      return { reply: readFileSync(last, "utf8"), spend: { ms: r.ms, input: usage["input_tokens"] ?? 0, output: (usage["output_tokens"] ?? 0) + (usage["reasoning_output_tokens"] ?? 0) } };
    } finally {
      rmSync(side, { recursive: true, force: true });
    }
  };
  return {
    kind: "model",
    id,
    tool: "the codex CLI",
    model,
    version: versionOf("codex", model, ...CODEX_PINNED, textOf(q), JSON.stringify(schemaOf(q))),
    // The question handed in, as for the claude reader.
    async read(asked, picture) {
      if (picture !== null) {
        const r = await run(picture, dirOf(picture), JSON.stringify(schemaOf(asked)), textOf(asked));
        return { answer: parseAnswer(asked, r.reply), spend: r.spend };
      }
      const empty = emptyFolder();
      try {
        const r = await run(null, empty.dir, JSON.stringify(schemaOf(asked)), textOf(asked));
        return { answer: parseAnswer(asked, r.reply), spend: r.spend };
      } finally {
        empty.done();
      }
    },
  };
}

const dirOf = (p: Picture): string => p.file.slice(0, p.file.lastIndexOf("/"));

// ---- the pool -------------------------------------------------------------------------------------------------------

/**
 * The codex model of the other family's seat: pstack's `models.json` `codex.default` on 2026-12-08 (gpt-6.2-sol).
 * YARD_READER_CODEX_MODEL names another.
 */
export const CODEX_MODEL = "gpt-6.2-sol";

/**
 * The model readers a stage seats, in order: the first three it can trust make the panel, and one that fails
 * calibration or does not answer is replaced by the next. The second seat is of another model family; when codex
 * does not answer, a third Claude model takes its place.
 */
export function poolFor(q: Words, opts: { readonly claude?: ToolOpts; readonly codex?: ToolOpts } = {}): readonly ModelReader[] {
  const codex = process.env["YARD_READER_CODEX_MODEL"] || CODEX_MODEL;
  return [
    claudeReader("claude-opus", "claude-opus-5-5", "plain", q, opts.claude),
    codexReader("codex", codex, "plain", q, opts.codex),
    claudeReader("claude-sonnet", "claude-sonnet-5-5", "plain", q, opts.claude),
    claudeReader("claude-haiku", "claude-haiku-5-5", "plain", q, opts.claude),
    claudeReader("claude-opus-newcomer", "claude-opus-5-5", "newcomer", q, opts.claude),
    claudeReader("claude-sonnet-newcomer", "claude-sonnet-5-5", "newcomer", q, opts.claude),
  ];
}

// ---- calling, with the stage's limits -------------------------------------------------------------------------------

/** At most this many calls at once†. */
export const AT_ONCE = 4;

/** A gate of `n` places: `run` waits for a place, runs, and gives it back. */
export function gate(n: number): <T>(run: () => Promise<T>) => Promise<T> {
  let free = n;
  const waiting: (() => void)[] = [];
  return async (run) => {
    if (free === 0) await new Promise<void>((r) => waiting.push(r));
    else free--;
    try {
      return await run();
    } finally {
      const next = waiting.shift();
      if (next !== undefined) next();
      else free++;
    }
  };
}

type Failed = { readonly fault: ToolFault } | { readonly bad: BadAnswer };
export type Called = { readonly answer: Answer; readonly spend: Spend } | Failed;

/**
 * Runs one call: a refusal that says to retry later is waited for, as long as it says, and tried once more. Never
 * throws: the result is the reply, the tool's fault, or a reply refused as no answer.
 */
async function retried<T>(reader: ModelReader, run: () => Promise<T>, wait: (s: number) => Promise<void>): Promise<T | Failed> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await run();
    } catch (e) {
      if (e instanceof BadAnswer) return { bad: e };
      const f = e instanceof ToolFault ? e : new ToolFault(reader.tool, e instanceof Error ? e.message : String(e));
      if (attempt === 0 && f.retryAfter !== null && f.retryAfter <= RETRY_CAP_S) {
        await wait(f.retryAfter);
        continue;
      }
      return { fault: f };
    }
  }
}

const sleep = (s: number): Promise<void> => new Promise((r) => setTimeout(r, s * 1000));

/** One call of a reader on a picture. */
export const call = (reader: ModelReader, q: Words, picture: Picture | null, wait = sleep): Promise<Called> => retried(reader, () => reader.read(q, picture), wait);
