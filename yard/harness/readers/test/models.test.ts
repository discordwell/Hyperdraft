// The model readers (HD, 2026-12-08), on stand-in command line tools: a script in the place of `claude` or `codex` that
// writes down what it was handed and answers as the test says. No model is called and no browser opened.

import { chmodSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { CODEX_EFFORT, CODEX_PINNED, call, claudeReader, codexReader, gate, parseAnswer, promptOf, retryAfter, schemaOf } from "../models.ts";

const CODEX_PINNED_MUTABLE = CODEX_PINNED as string[];
import { FIRST_LOOK } from "../questions.ts";
import type { Picture } from "../types.ts";
import { BadAnswer, ToolFault } from "../types.ts";
import { testDir } from "../../../packages/tmp/src/test.ts";

let dir: string;
beforeEach(() => void (dir = realpathSync(testDir("yard-readers-test-"))));
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const READS = { turn: "yours", asked: "exhaustFromHand", hand: "seen", glance: "clear" };

/** A picture as the camera leaves one: `page.png` alone in a folder of its own. */
function picture(): Picture {
  const folder = join(dir, "pic");
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, "page.png"), "a picture's bytes");
  return { file: join(folder, "page.png") };
}

/** A stand-in tool: a node script that logs its argv, folder, stdin and the folder's files, then runs `body`. */
function tool(name: string, body: string): { readonly bin: string; readonly log: () => readonly { argv: string[]; cwd: string; stdin: string; files: string[] }[] } {
  const bin = join(dir, name);
  const log = join(dir, `${name}.log`);
  const count = join(dir, `${name}.count`);
  writeFileSync(
    bin,
    `#!${process.execPath}
const fs = require("fs");
const n = fs.existsSync(${JSON.stringify(count)}) ? Number(fs.readFileSync(${JSON.stringify(count)}, "utf8")) + 1 : 1;
fs.writeFileSync(${JSON.stringify(count)}, String(n));
let stdin = "";
const go = () => {
  fs.appendFileSync(${JSON.stringify(log)}, JSON.stringify({ argv: process.argv.slice(2), cwd: process.cwd(), stdin, files: fs.readdirSync(process.cwd()) }) + "\\n");
  ${body}
};
if (process.stdin.isTTY || ${name === "codex"}) go(); else { process.stdin.on("data", (d) => (stdin += d)); process.stdin.on("end", go); }
`,
  );
  chmodSync(bin, 0o755);
  return { bin, log: () => readFileSync(log, "utf8").trim().split("\n").map((l) => JSON.parse(l)) };
}

/** What a codex turn prints: its reply written to `-o`, a notice, `extra`, the reply, the turn's tokens. */
const events = (extra: string) =>
    `const o = process.argv[process.argv.indexOf("-o") + 1];
fs.writeFileSync(o, ${JSON.stringify(JSON.stringify(READS))});
console.log(JSON.stringify({ type: "thread.started" }));
console.log(JSON.stringify({ type: "item.completed", item: { type: "error", message: "a notice from the config" } }));
${extra}
console.log(JSON.stringify({ type: "item.completed", item: { type: "agent_message", text: "{}" } }));
console.log(JSON.stringify({ type: "turn.completed", usage: { input_tokens: 16000, output_tokens: 20, reasoning_output_tokens: 5 } }));`;

const claudeSays = (out: object, code = 0) => `console.log(JSON.stringify({ type: "system", subtype: "init" })); console.log(JSON.stringify(${JSON.stringify(out)})); process.exit(${code});`;
const result = (structured: object) => ({ type: "result", subtype: "success", is_error: false, structured_output: structured, result: JSON.stringify(structured), usage: { input_tokens: 2, cache_creation_input_tokens: 2900, cache_read_input_tokens: 0, output_tokens: 40 } });

describe("a claude reader", () => {
  it("is handed the picture and the question's words, and nothing else", async () => {
    const t = tool("claude", claudeSays(result(READS)));
    const pic = picture();
    const r = claudeReader("c", "claude-test", "plain", FIRST_LOOK, { bin: t.bin });
    const got = await r.read(FIRST_LOOK, pic);
    expect(got.answer).toEqual(READS);
    expect(got.spend.input).toBe(2902);
    const [seen] = t.log();
    // It runs in the picture's folder, which holds the picture alone, under a name that says nothing.
    expect(seen!.cwd).toBe(join(dir, "pic"));
    expect(seen!.files).toEqual(["page.png"]);
    // No tools, no settings, no memory: the arguments are these and no others.
    expect(seen!.argv).toEqual(["-p", "--model", "claude-test", "--input-format", "stream-json", "--output-format", "stream-json", "--verbose", "--no-session-persistence", "--tools", "", "--system-prompt", expect.any(String), "--setting-sources", "", "--strict-mcp-config", "--disable-slash-commands", "--json-schema", JSON.stringify(schemaOf(FIRST_LOOK))]);
    // The message is the picture and the question's words.
    const msg = JSON.parse(seen!.stdin) as { message: { content: { type: string; source?: { data: string }; text?: string }[] } };
    expect(msg.message.content.map((c) => c.type)).toEqual(["image", "text"]);
    expect(Buffer.from(msg.message.content[0]!.source!.data, "base64").toString()).toBe("a picture's bytes");
    expect(msg.message.content[1]!.text).toBe(promptOf(FIRST_LOOK, "plain"));
  });

  it("refuses an answer that is not among the options", async () => {
    const t = tool("claude", claudeSays(result({ ...READS, turn: "mine" })));
    const got = await call(claudeReader("c", "m", "plain", FIRST_LOOK, { bin: t.bin }), FIRST_LOOK, picture());
    expect("bad" in got && got.bad.message).toBe('turn is "mine", not one of yours, theirs, over, unclear');
  });

  it("waits as long as a refusal says to and tries once more, and no more than once", async () => {
    const refuse = { type: "result", subtype: "success", is_error: true, result: "API Error: 503 no non-exhausted claude accounts available (retry after 7s)" };
    const twice = tool("claude", `if (n === 1) { ${claudeSays(refuse, 1)} } else { ${claudeSays(result(READS))} }`);
    const waited: number[] = [];
    const ok = await call(claudeReader("c", "m", "plain", FIRST_LOOK, { bin: twice.bin }), FIRST_LOOK, picture(), async (s) => void waited.push(s));
    expect(waited).toEqual([7]);
    expect("answer" in ok && ok.answer).toEqual(READS);
    const always = tool("claude-always", claudeSays(refuse, 1));
    const no = await call(claudeReader("c", "m", "plain", FIRST_LOOK, { bin: always.bin }), FIRST_LOOK, picture(), async (s) => void waited.push(s));
    expect(waited).toEqual([7, 7]);
    expect("fault" in no && no.fault.message).toMatch(/^the claude CLI: exited 1: .*retry after 7s/);
    expect(always.log()).toHaveLength(2);
  });

  it("stops a call at its time limit and counts it as no answer", async () => {
    const t = tool("claude", "setTimeout(() => {}, 60000);");
    const got = await call(claudeReader("c", "m", "plain", FIRST_LOOK, { bin: t.bin, limitMs: 400 }), FIRST_LOOK, picture());
    expect("fault" in got && got.fault.message).toBe("the claude CLI: no answer within 0.4 s");
  });

  it("names the tool when it is not on the path", async () => {
    const got = await call(claudeReader("c", "m", "plain", FIRST_LOOK, { bin: join(dir, "no-such-claude") }), FIRST_LOOK, picture());
    expect("fault" in got && got.fault).toBeInstanceOf(ToolFault);
    expect("fault" in got && got.fault.message).toBe("the claude CLI: claude is not on this machine's path");
  });

  // The cold read (HG-C, 2026-12-09): a line is read with no picture when no recorded page draws it, and the reader
  // answers in its own words what a person would say instead.
  it("with no picture, is handed the words alone in an empty folder of its own, with the question's standing words and free fields", async () => {
    const LINE = { id: "line", system: "You read the words of a game cold.", ask: "The line: \"Read me this.\"", fields: { say: { yes: "yes", wording: "no" } }, free: { instead: "what a person would say instead" } };
    const t = tool("claude", claudeSays(result({ say: "wording", instead: "  Would you read this to me?  " })));
    const got = await claudeReader("c", "claude-test", "plain", LINE, { bin: t.bin }).read(LINE, null);
    expect(got.answer).toEqual({ say: "wording", instead: "Would you read this to me?" });
    const [seen] = t.log();
    expect(seen!.files).toEqual([]);
    expect(seen!.argv[seen!.argv.indexOf("--system-prompt") + 1]).toBe(LINE.system);
    expect(JSON.parse(seen!.argv.at(-1)!)).toEqual({ type: "object", properties: { say: { type: "string", enum: ["yes", "wording"] }, instead: { type: "string" } }, required: ["say", "instead"], additionalProperties: false });
    const msg = JSON.parse(seen!.stdin) as { message: { content: { type: string; text?: string }[] } };
    expect(msg.message.content.map((c) => c.type)).toEqual(["text"]);
    expect(msg.message.content[0]!.text).toContain("- instead: what a person would say instead");
    // The empty folder is gone after the call.
    expect(readdirSync(tmpdir()).includes(seen!.cwd.split("/").at(-1)!)).toBe(false);
    // A free field missing from the reply is no answer.
    const bare = tool("claude-bare", claudeSays(result({ say: "yes" })));
    const no = await call(claudeReader("c", "m", "plain", LINE, { bin: bare.bin }), LINE, null);
    expect("bad" in no && no.bad.message).toBe("instead is missing, not words");
  });

  it("changes its version when its model or prompt does", () => {
    const a = claudeReader("c", "m1", "plain", FIRST_LOOK);
    expect(claudeReader("c", "m1", "plain", FIRST_LOOK).version).toBe(a.version);
    expect(claudeReader("c", "m2", "plain", FIRST_LOOK).version).not.toBe(a.version);
    expect(claudeReader("c", "m1", "newcomer", FIRST_LOOK).version).not.toBe(a.version);
    expect(claudeReader("c", "m1", "plain", { ...FIRST_LOOK, ask: `${FIRST_LOOK.ask} ` }).version).not.toBe(a.version);
  });
});

// The HE check, 2026-12-09: a reader put the question it was built on, whatever it was handed, so the intro's
// calibration asked the reference's intro the judged game's question. The careful readers answered "unclear", were
// replaced, and the stage seated the readers that guessed.
const OTHER = { id: "other", ask: "Another game's question.", fields: { who: { hero: "the hero", unclear: "the page does not say" } } };

describe("a reader handed another question than its own", () => {
  it("puts that question, and reads the answer by it (claude)", async () => {
    const t = tool("claude", claudeSays(result({ who: "hero" })));
    const r = claudeReader("c", "claude-test", "plain", FIRST_LOOK, { bin: t.bin });
    const got = await r.read(OTHER, picture());
    expect(got.answer).toEqual({ who: "hero" });
    const [seen] = t.log();
    expect(seen!.argv.at(-1)).toBe(JSON.stringify(schemaOf(OTHER)));
    expect(seen!.stdin).toContain("Another game's question.");
    expect(seen!.stdin).not.toContain(FIRST_LOOK.ask);
    // Its version is still its own question's: the answers on file stay keyed as they were.
    expect(r.version).toBe(claudeReader("c", "claude-test", "plain", FIRST_LOOK, { bin: t.bin }).version);
  });

  it("puts that question, and reads the answer by it (codex)", async () => {
    const t = tool(
      "codex",
      `const o = process.argv[process.argv.indexOf("-o") + 1];
const schema = fs.readFileSync(process.argv[process.argv.indexOf("--output-schema") + 1], "utf8");
fs.appendFileSync(${JSON.stringify(join("<dir>", "codex.schema"))}.replace("<dir>", require("path").dirname(process.argv[1])), schema);
fs.writeFileSync(o, JSON.stringify({ who: "hero" }));
console.log(JSON.stringify({ type: "item.completed", item: { type: "agent_message", text: "{}" } }));
console.log(JSON.stringify({ type: "turn.completed", usage: { input_tokens: 10, output_tokens: 2 } }));`,
    );
    const r = codexReader("x", "codex-test", "plain", FIRST_LOOK, { bin: t.bin });
    const got = await r.read(OTHER, picture());
    expect(got.answer).toEqual({ who: "hero" });
    expect(t.log()[0]!.argv.at(-1)).toContain("Another game's question.");
    expect(readFileSync(join(dir, "codex.schema"), "utf8")).toBe(JSON.stringify(schemaOf(OTHER)));
  });
});

describe("a codex reader", () => {


  it("runs read only in the picture's folder with the picture attached", async () => {
    const t = tool("codex", events(""));
    const pic = picture();
    const got = await codexReader("x", "gpt-test", "plain", FIRST_LOOK, { bin: t.bin }).read(FIRST_LOOK, pic);
    expect(got.answer).toEqual(READS);
    expect([got.spend.input, got.spend.output]).toEqual([16000, 25]);
    const [seen] = t.log();
    expect(seen!.cwd).toBe(join(dir, "pic"));
    expect(seen!.files).toEqual(["page.png"]);
    const a = seen!.argv;
    expect(a.slice(0, 7)).toEqual(["exec", "-m", "gpt-test", "--sandbox", "read-only", "--skip-git-repo-check", "--ephemeral"]);
    expect(a[a.indexOf("-C") + 1]).toBe(join(dir, "pic"));
    expect(a).toContain(`--image=${pic.file}`);
    expect(a.at(-1)).toContain(promptOf(FIRST_LOOK, "plain"));
  });

  // The HD check (2026-12-09): with its image viewer on, codex opened a second picture beside page.png and named its
  // colour, and the turn's items held only its messages, so the guard below passed the answer.
  it("runs with codex's image viewer off: it opens a file and leaves no item in the turn", async () => {
    const t = tool("codex", events(""));
    await codexReader("x", "m", "plain", FIRST_LOOK, { bin: t.bin }).read(FIRST_LOOK, picture());
    const a = t.log()[0]!.argv;
    expect(a[a.indexOf("view_image") - 1]).toBe("--disable");
  });

  // The HD check (2026-12-09): the codex reader took the operator's own configuration (its MCP servers, plugins, hooks
  // and reasoning effort), and the effort was not in the reader's version.
  it("pins by flags what the operator's configuration would set, and its version changes with them", async () => {
    const t = tool("codex", events(""));
    await codexReader("x", "m", "plain", FIRST_LOOK, { bin: t.bin }).read(FIRST_LOOK, picture());
    const a = t.log()[0]!.argv;
    expect(a).toContain("--ignore-user-config");
    expect(a).toContain("--ignore-rules");
    expect(a[a.indexOf(`model_reasoning_effort="${CODEX_EFFORT}"`) - 1]).toBe("-c");
    for (const f of ["shell_tool", "plugins", "apps", "hooks", "multi_agent"]) expect(a[a.indexOf(f) - 1], f).toBe("--disable");
    expect(a.filter((x) => x.startsWith("-c") || x === "--config").length).toBe(1);
    const v = codexReader("x", "m", "plain", FIRST_LOOK).version;
    CODEX_PINNED_MUTABLE.push("--disable", "web_search");
    try {
      expect(codexReader("x", "m", "plain", FIRST_LOOK).version).not.toBe(v);
    } finally {
      CODEX_PINNED_MUTABLE.splice(-2);
    }
  });

  it("refuses an answer from a turn that did more than look at the picture", async () => {
    const t = tool("codex", events(`console.log(JSON.stringify({ type: "item.completed", item: { type: "command_execution", command: "cat facts.json" } }));`));
    const got = await call(codexReader("x", "m", "plain", FIRST_LOOK, { bin: t.bin }), FIRST_LOOK, picture());
    expect("bad" in got && got.bad).toBeInstanceOf(BadAnswer);
    expect("bad" in got && got.bad.message).toMatch(/did more than look at the picture \(command_execution\)/);
  });
});

describe("the reply's form and the stage's limits", () => {
  it("reads a JSON object out of a reply's words, and holds every field to its options", () => {
    expect(parseAnswer(FIRST_LOOK, `Here: ${JSON.stringify(READS)}`)).toEqual(READS);
    expect(() => parseAnswer(FIRST_LOOK, { turn: "yours" })).toThrow(/asked is missing/);
    expect(() => parseAnswer(FIRST_LOOK, "no object")).toThrow(BadAnswer);
  });

  it("reads how long a refusal says to wait", () => {
    expect(retryAfter("503 no non-exhausted claude accounts available ... (retry after 41s)")).toBe(41);
    expect(retryAfter("rate limited, try again in 2 minutes")).toBe(120);
    expect(retryAfter("an error")).toBeNull();
  });

  it("runs at most n calls at once", async () => {
    const at = gate(4);
    let now = 0;
    let most = 0;
    await Promise.all(
      Array.from({ length: 12 }, () =>
        at(async () => {
          most = Math.max(most, ++now);
          await new Promise((r) => setTimeout(r, 5));
          now--;
        }),
      ),
    );
    expect(most).toBe(4);
  });

  it("leaves no file of a codex call behind but the picture", async () => {
    const t = tool("codex", events(""));
    await codexReader("x", "m", "plain", FIRST_LOOK, { bin: t.bin }).read(FIRST_LOOK, picture());
    expect(readdirSync(join(dir, "pic"))).toEqual(["page.png"]);
  });
});
