// The sign of life of an agent (run/alive.ts), on transcripts made here: a call that will never be answered is told from
// a slow one, by its process.

import { type ChildProcess, spawn } from "node:child_process";
import { appendFileSync, mkdirSync, truncateSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, expect, test } from "vitest";
import { removeDir, tempDir } from "../../packages/tmp/src/index.ts";
import { line, lost, runningNow, signs, stillLost } from "../run/alive.ts";

const projects = tempDir("yard-alive-");
const started: ChildProcess[] = [];
afterAll(() => {
  for (const p of started) p.kill();
  removeDir(projects);
});

const NOW = Date.now();
const ago = (min: number): string => new Date(NOW - min * 60_000).toISOString();
const calls = (id: string, name: string, input: object, min: number) => ({ type: "assistant", timestamp: ago(min), message: { id: `m-${id}`, stop_reason: "tool_use", content: [{ type: "tool_use", id, name, input }] } });
const answer = (id: string, min: number, content = "done") => ({ type: "user", timestamp: ago(min), message: { content: [{ type: "tool_result", tool_use_id: id, content }] } });
const says = (text: string, min: number) => ({ type: "assistant", timestamp: ago(min), message: { id: `s-${text}`, stop_reason: "end_turn", content: [{ type: "text", text }] } });

const dir = join(projects, "a-folder", "session-1", "subagents");
mkdirSync(join(dir, "workflows", "wf_1"), { recursive: true });
const write = (file: string, lines: readonly object[]): void => writeFileSync(file, `${lines.map((l) => JSON.stringify(l)).join("\n")}\n`);
const agent = (name: string, lines: readonly object[], at = dir): void => {
  write(join(at, `agent-${name}.jsonl`), lines);
  writeFileSync(join(at, `agent-${name}.meta.json`), JSON.stringify({ description: `build:${name}` }));
};

test("a lost call is told from a slow one, and what nobody read is said", async () => {
  // Two that live: one as the process table shows it, one whose text only its environment holds.
  const slow = "sleep 61.0417 # the slow one,\necho 'it is over'";
  const hidden = "sleep 61.0418 # known to its shell's environment alone";
  started.push(spawn("bash", ["-c", `eval '${slow.replaceAll("'", `'"'"'`)}'`]));
  started.push(spawn("bash", ["-c", 'eval "${__CLAUDE_CC_COMMAND_TEXT?}"; true'], { env: { ...process.env, __CLAUDE_CC_COMMAND_TEXT: hidden } }));
  await new Promise((r) => setTimeout(r, 200));

  agent("gone", [calls("1", "Bash", { command: "ls", description: "List" }, 100), answer("1", 99), calls("2", "Bash", { command: "node strip-of-stills.ts --all", description: "Draw the strip" }, 98)]);
  agent("slow", [calls("3", "Bash", { command: slow }, 30)]);
  agent("hidden", [calls("4", "Bash", { command: hidden }, 30)]);
  agent("thinks", [calls("5", "Read", { file_path: "/x" }, 9), answer("5", 9)]);
  agent("leads", [calls("6", "Agent", { prompt: "go" }, 50)]);
  agent("over", [says("all built", 40)]);
  agent("ended", [calls("7", "Bash", { command: "true" }, 60)], join(dir, "workflows", "wf_1"));
  write(join(dir, "workflows", "wf_1", "journal.jsonl"), [{ type: "started", agentId: "ended" }, { type: "result", agentId: "ended" }]);
  write(join(projects, "a-folder", "session-1.jsonl"), [
    calls("8", "SendMessage", { to: "gone", message: "The arm's on the wrong side" }, 90), answer("8", 90, '{"success":true}'),
    calls("9", "SendMessage", { to: "gone", message: "And this was refused" }, 80), answer("9", 80, '{"success":false}'),
    says("waiting", 79),
  ]);

  // The files were written just now; the lines in them are what is old.
  const all = signs({ projects, since: NOW - 3_600_000, running: runningNow() }).map((s) => ({ ...s, last: NOW - 20 * 60_000 }));
  expect(all.map((s) => s.name).sort()).toEqual(["build:gone", "build:hidden", "build:leads", "build:slow", "build:thinks"]);
  expect(all.filter((s) => lost(s, NOW)).map((s) => s.name)).toEqual(["build:gone"]);
  const gone = all.find((s) => s.name === "build:gone")!;
  // A command that has just ended has no process, and its answer comes a moment later.
  expect(stillLost([gone], [gone], NOW)).toEqual([gone]);
  expect(stillLost([gone], [{ ...gone, last: NOW, waits: { on: "model" } }], NOW)).toEqual([]);
  expect(stillLost([], [gone], NOW)).toEqual([]);
  expect(gone.unread).toHaveLength(1);
  expect(line(gone, NOW)).toMatch(/LOST: its Bash call .* no process \(Draw the strip\).*A message not read since/);
});

// Regression (broadside, 2026-12-23): one agent's transcript of 558 MB, longer than a string can be, ended the whole look.
test("reads what an agent with a very long transcript has read", () => {
  const at = join(projects, "b-folder", "session-2", "subagents");
  mkdirSync(at, { recursive: true });
  const long = join(at, "agent-long.jsonl");
  const read = (text: string, min: number) => ({ type: "user", timestamp: ago(min), message: { content: text } });
  agent("long", [read("Read\nlong ago", 58)], at);
  truncateSync(long, 600 << 20); // what lies between takes no room on the disk
  appendFileSync(long, `\n${JSON.stringify(read("Read just now", 55))}\n${JSON.stringify(calls("1", "Agent", { prompt: "go" }, 50))}\n`);
  write(join(projects, "b-folder", "session-2.jsonl"), ["Read\nlong ago", "Read just now", "Never read"].map((message, i) => calls(`s${i}`, "SendMessage", { to: "long", message }, 60 + i)));
  const found = signs({ projects, since: 0, running: "", session: "session-2" }).find((s) => s.name === "build:long")!;
  expect(found.unread).toEqual([Date.parse(ago(62))]);
});
