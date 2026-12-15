// A stand-in for Claude Code's workflow runtime, for the shapes' tests. It runs a workflow script in a vm context
// with the globals a script gets (agent, parallel, pipeline, log, phase, args, budget, workflow, setTimeout), on a
// virtual clock, and writes what Claude Code writes, at the same paths under a scratch home folder:
//
//   <home>/.claude/projects/<project>/<session>/subagents/workflows/<run>/journal.jsonl     launched, started, result, failed
//   <home>/.claude/projects/<project>/<session>/subagents/workflows/<run>/agent-<id>.jsonl  each agent's transcript
//   <home>/.claude/projects/<project>/<session>/workflows/<run>.json                         the record, when the run ends
//
// Those are the files `yard advance` and the revive skill's `wf_revive.py` read. No agent and no model call runs:
// a stub answers each agent() call.

import { mkdirSync, readFileSync, writeFileSync, appendFileSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";

const MINUTE = 60_000;
const BASE = Date.parse("2026-12-07T09:00:00.000Z");

export type Call = { readonly label: string; readonly prompt: string; readonly opts: Record<string, unknown>; readonly at: number; readonly id: string };

/** What a stub agent does: return its result; return null (no result); or throw (a stall, a script error). */
export type Answer = (call: Call) => unknown;

export type Ran = {
  readonly runId: string;
  readonly result: Record<string, unknown> | undefined;
  readonly error: Error | undefined;
  readonly calls: readonly Call[];
  readonly labels: readonly string[];
  readonly logs: readonly string[];
  readonly minutes: number;
};

export class StubClaude {
  readonly home: string;
  readonly project: string;
  readonly projects: string;
  readonly session: string;
  private runs = 0;

  constructor(home: string, project = "-scratch-yard", session = "stub-session") {
    this.home = home;
    this.project = project;
    this.projects = join(home, ".claude", "projects");
    this.session = session;
    mkdirSync(this.sessionDir, { recursive: true });
  }

  get sessionDir(): string {
    return join(this.projects, this.project, this.session);
  }

  runDir(runId: string): string {
    return join(this.sessionDir, "subagents", "workflows", runId);
  }

  /** Runs a script file with these args, as the Workflow tool would, and writes the run's record when it ends. */
  /** The id the next run will take, known before it starts, as a launch's run id is. */
  nextRunId(): string {
    return `wf_stub-${String(this.runs + 1).padStart(3, "0")}`;
  }

  /** `runId`: a run launched earlier under an id of its own (a workflow held out, then let return): it takes no new id. */
  async run(scriptPath: string, args: unknown, answer: Answer, opts: { turns?: (call: Call) => number; runId?: string } = {}): Promise<Ran> {
    const runId = opts.runId ?? `wf_stub-${String(++this.runs).padStart(3, "0")}`;
    const dir = this.runDir(runId);
    mkdirSync(dir, { recursive: true });
    const journal = (row: Record<string, unknown>) => appendFileSync(join(dir, "journal.jsonl"), `${JSON.stringify(row)}\n`);
    journal({ type: "launched" });

    let now = 0;
    let seq = 0;
    let agents = 0;
    const timers: { at: number; seq: number; fn: () => void }[] = [];
    const calls: Call[] = [];
    const logs: string[] = [];
    const stamp = () => new Date(BASE + now).toISOString();
    const setTimeout = (fn: () => void, ms = 0) => {
      timers.push({ at: now + Number(ms), seq: ++seq, fn });
      return seq;
    };
    const clearTimeout = (id: number) => {
      const i = timers.findIndex((t) => t.seq === id);
      if (i >= 0) timers.splice(i, 1);
    };
    const log = (m: unknown) => void logs.push(String(m));
    const transcript = (id: string, call: Call, turns: number) => {
      const file = join(dir, `agent-${id}.jsonl`);
      const lines = [
        { type: "user", agentId: id, timestamp: stamp(), message: { role: "user", content: call.prompt } },
        ...(call.opts["schema"] ? [{ type: "api-request-shape", agentId: id, timestamp: stamp(), shape: { system: [], tools: [{ name: "StructuredOutput", input_schema: call.opts["schema"] }] } }] : []),
        ...Array.from({ length: turns }, (_, i) => ({ type: "assistant", agentId: id, timestamp: new Date(BASE + now + (i + 1) * 1000).toISOString(), message: { role: "assistant", content: [{ type: "text", text: `turn ${i + 1}` }] } })),
      ];
      writeFileSync(file, lines.map((l) => JSON.stringify(l)).join("\n") + "\n");
      writeFileSync(join(dir, `agent-${id}.meta.json`), JSON.stringify({ agentType: "workflow-subagent", description: call.label, inWorkflowRun: true }));
    };
    const agent = (prompt: string, o: Record<string, unknown> = {}) => {
      const id = `a${runId.slice(-3)}${String(++agents).padStart(13, "0")}`;
      const call: Call = { label: String(o["label"] ?? ""), prompt, opts: o, at: now / MINUTE, id };
      calls.push(call);
      journal({ type: "started", agentId: id, label: call.label, phase: o["phase"] });
      transcript(id, call, opts.turns ? opts.turns(call) : 6);
      return new Promise((resolve, reject) =>
        setTimeout(() => {
          let value: unknown;
          try {
            value = answer(call);
          } catch (e) {
            journal({ type: "failed", agentId: id });
            reject(e);
            return;
          }
          if (value === null || value === undefined) journal({ type: "failed", agentId: id });
          else journal({ type: "result", agentId: id, result: value });
          resolve(value === undefined ? null : value);
        }, MINUTE),
      );
    };
    const parallel = (thunks: (() => Promise<unknown>)[]) =>
      Promise.all(thunks.map((t, i) => Promise.resolve().then(t).catch((e: Error) => (log(`parallel[${i}] failed: ${e.message}`), null))));
    const pipeline = (items: unknown[], ...stages: ((v: unknown, item: unknown, i: number) => Promise<unknown>)[]) =>
      Promise.all(
        items.map(async (item, i) => {
          try {
            let v: unknown = item;
            for (const s of stages) {
              if (v === null) break;
              v = await s(v, item, i);
            }
            return v;
          } catch (e) {
            log(`pipeline[${i}] failed: ${(e as Error).message}`);
            return null;
          }
        }),
      );
    const phases: string[] = [];
    const context = vm.createContext({
      agent,
      parallel,
      pipeline,
      log,
      phase: (t: string) => void phases.push(t),
      setTimeout,
      clearTimeout,
      budget: { total: null, spent: () => 0, remaining: () => Infinity },
      workflow: () => {
        throw new Error("workflow() is not stubbed");
      },
      args: args === undefined ? undefined : JSON.parse(JSON.stringify(args)),
    });
    vm.runInContext(
      `Date.now = () => { throw new Error('Date.now() is not available in a workflow script') }
Math.random = () => { throw new Error('Math.random() is not available in a workflow script') }`,
      context,
    );
    const script = readFileSync(scriptPath, "utf8");
    const body = script.replace(/^export const meta = /, "const meta = ");
    const pending = vm.runInContext(`(async () => {\n${body}\n})()`, context, { filename: scriptPath }) as Promise<unknown>;

    let outcome: { result?: unknown; error?: Error } | null = null;
    pending.then(
      (r) => void (outcome = { result: JSON.parse(JSON.stringify(r ?? null)) }),
      (e: Error) => void (outcome = { error: e }),
    );
    while (outcome === null) {
      await new Promise((r) => setImmediate(r));
      if (outcome !== null) break;
      if (timers.length === 0) throw new Error(`${scriptPath}: the script waits on nothing`);
      timers.sort((a, b) => a.at - b.at || a.seq - b.seq);
      const t = timers.shift()!;
      now = t.at;
      t.fn();
    }
    const done = outcome as { result?: unknown; error?: Error };
    mkdirSync(join(this.sessionDir, "workflows"), { recursive: true });
    writeFileSync(
      join(this.sessionDir, "workflows", `${runId}.json`),
      JSON.stringify({ runId, timestamp: stamp(), scriptPath, script, args, result: done.result, status: done.error ? "failed" : "completed", durationMs: now, agentCount: agents, phases }),
    );
    return {
      runId,
      result: done.result as Record<string, unknown> | undefined,
      error: done.error,
      calls,
      labels: calls.map((c) => c.label),
      logs,
      minutes: now / MINUTE,
    };
  }
}

/** The brief path an agent's prompt names on its second line. */
export function briefOf(call: Call): string {
  const m = /^Then read and do the brief at (\S+\.md)/m.exec(call.prompt);
  if (!m) throw new Error(`no brief in the prompt: ${call.prompt}`);
  return m[1]!;
}
