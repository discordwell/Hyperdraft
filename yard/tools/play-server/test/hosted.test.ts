// The hosted run log service (hosted.ts; docs/yard/site/DESIGN.md 4.2): every guard on its own, in-process, with a
// fake clock and a stubbed free-space reading, and the whole service through node:http once.

import { readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import type { AddressInfo } from "node:net";
import { createServer } from "node:http";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { Deps, Limits, Request } from "../hosted.ts";
import { Hosted, LIMITS, buildsNoter, hostedHandler, limitsFrom, notAPerson, sourceOf } from "../hosted.ts";
import { MAX_BODY } from "../handler.ts";
import { readRunLog } from "../../../packages/protocol/src/index.ts";
import { testDir } from "../../../packages/tmp/src/test.ts";

const dirs: string[] = [];
afterEach(() => {
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});
const scratch = (): string => {
  const d = testDir("yard-hosted-");
  dirs.push(d);
  return d;
};

const NOON = Date.UTC(2026, 11, 8, 12, 0, 0);
const GB = 1 << 30;

/** A fake clock and disk: `at` moves time, `freeBytes` is what the volume reports. */
function fakes(): Deps & { at: number; freeBytes: number } {
  let n = 0;
  const d = {
    at: NOON,
    freeBytes: 100 * GB,
    now: () => d.at,
    free: async () => d.freeBytes,
    secret: () => Buffer.from(`secret-${n++}`),
  };
  return d;
}

const header = (runId: string, over: Record<string, unknown> = {}, setup: Record<string, unknown> = {}) => ({
  t: "head",
  format: 1,
  game: "noir",
  build: { commit: "abc12345", contentHash: "c0ffee", schema: 12, tuning: null },
  setup: { seed: 1, difficulty: "regular", coldOpen: "night_court", ...setup },
  runId,
  playerId: "p-00000000-0000-4000-8000-000000000000",
  startedAt: "2026-12-08T12:00:00.000Z",
  who: { kind: "human" },
  start: "s0",
  source: "live",
  client: { speed: "normal", input: "mouse", width: 1440, height: 900, dpr: 2 },
  ...over,
});
const act = (n: number) => ({ t: "act", n, key: `endTurn:${n}`, ms: 1000 });
const chunk = (runId: string, n: number, lines: unknown[]) => JSON.stringify({ runId, chunk: n, lines });
const first = (runId: string) => chunk(runId, 0, [header(runId), act(1)]);
const post = (body: string | null, xff = "203.0.113.7"): Request => ({ method: "POST", path: "/roguelike/x/runlog", forwardedFor: xff, body });

async function open(limits: Partial<Limits> = {}, deps = fakes(), dir = scratch()) {
  const h = await Hosted.open(dir, { ...LIMITS, ...limits }, deps);
  return { h, deps, dir };
}

describe("the hosted run log service", () => {
  it("stores a person's run exactly as sent, starting with its header; the same chunk again appends nothing", async () => {
    const { h, dir } = await open();
    const a = await h.take(post(first("r-run-0001")));
    expect(a).toMatchObject({ status: 200, body: { ok: true, appended: 2 } });
    expect((await h.take(post(first("r-run-0001")))).body).toEqual({ ok: true, appended: 0 });
    expect((await h.take(post(chunk("r-run-0001", 1, [act(2)])))).body).toEqual({ ok: true, appended: 1 });
    const lines = readFileSync(join(dir, "runlogs", "r-run-0001.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l) as { t: string });
    expect(lines.map((l) => l.t)).toEqual(["head", "act", "act"]);
    expect(lines[0]).toEqual(header("r-run-0001"));
  });

  it("refuses a body over 1 MiB (413) and anything that is not a chunk (400)", async () => {
    const { h } = await open();
    expect((await h.take(post(null))).status).toBe(413);
    expect((await h.take(post("{not json"))).status).toBe(400);
    expect((await h.take(post(JSON.stringify({ runId: "x", chunk: 0, lines: [] })))).status).toBe(400);
  });

  it("refuses what no browser sends: a bot's or a model's run, the sim's overrides, a player id that is not one (400)", async () => {
    const { h } = await open();
    const refused = [
      header("r-bot-0001", { who: { kind: "bot", name: "expert" } }),
      header("r-mod-0001", { who: { kind: "model", name: "m" } }),
      header("r-var-0001", { variant: { cards: {} } }),
      header("r-dek-0001", {}, { deck: [{ card: "jab", upgraded: false }] }),
      header("r-hp0-0001", {}, { hp: 999 }),
      header("r-pid-0001", { playerId: "someone@example" }),
    ];
    for (const head of refused) {
      const a = await h.take(post(chunk(head.runId, 0, [head])));
      expect(a.status, JSON.stringify(head)).toBe(400);
    }
    expect(h.held.runs).toBe(0);
  });

  // Regression (site check, 2026-12-08, "Open"): a hand-made header carrying email, ip and userAgent was stored as sent.
  it("takes a header's keys from an allowlist: a key no browser sends, at any level, refuses the chunk (400)", async () => {
    const { h, dir } = await open();
    const refused = [
      header("r-key-0001", { email: "someone@example.org" }),
      header("r-key-0002", { ip: "203.0.113.9" }),
      header("r-key-0003", { build: { commit: "abc12345", contentHash: "c0ffee", schema: 12, tuning: null, host: "x" } }),
      header("r-key-0004", {}, { note: "hello" }),
      header("r-key-0005", { who: { kind: "human", name: "Someone" } }),
      header("r-key-0006", { client: { speed: "normal", input: "mouse", width: 1440, height: 900, dpr: 2, userAgent: "Mozilla" } }),
      header("r-key-0007", { client: "Mozilla" }),
    ];
    for (const head of refused) {
      const a = await h.take(post(chunk(head.runId, 0, [head, act(1)])));
      expect(a.status, JSON.stringify(head)).toBe(400);
      expect(a.body.error).toMatch(/key no browser sends|client is not an object/);
    }
    expect(h.held.runs).toBe(0);
    expect(readdirSync(join(dir, "runlogs"))).toEqual([]);
    // What the two clients send is taken: the first game's header with its profile, a shell game's with its own.
    const firstGame = header("r-key-0101", {}, { tuning: "loose", profile: { runsPlayed: 3, coldOpensSeen: ["night_court"] } });
    const shellGame = header("r-key-0102", { game: "stub" }, { coldOpen: "", profile: { runs: 2, seen: ["a"] } });
    for (const head of [firstGame, shellGame]) expect((await h.take(post(chunk(head.runId, 0, [head, act(1)])))).status).toBe(200);
    // And the headers real browsers wrote: the site's recorded runs and the owner's.
    const yard = join(import.meta.dirname, "..", "..", "..");
    const real = ["harness/test/fixtures/site-runs", "playtests/runlogs"].flatMap((d) => readdirSync(join(yard, d)).filter((f) => f.startsWith("r-") && f.endsWith(".jsonl")).map((f) => join(yard, d, f)));
    expect(real.length).toBeGreaterThanOrEqual(5);
    for (const f of real) expect(notAPerson(JSON.parse(readFileSync(f, "utf8").split("\n")[0]!) as Parameters<typeof notAPerson>[0]), f).toBeNull();
  });

  // Regression (site2 check, 2026-12-08, CHECK2.md 3): the allowlist stopped at the header's first objects. A key in an
  // object put where the format has a plain value (build.tuning, client.speed), an object inside setup.profile, and an
  // action's or a footer's own extra key were all stored as sent.
  it("takes no object where a browser sends a plain value, and an action's and a footer's keys from an allowlist too (400)", async () => {
    const { h, dir } = await open();
    const end = (n: number, more: Record<string, unknown> = {}) => ({ t: "end", n, hash: "h", endedAt: null, summary: { result: "abandoned" }, ...more });
    const cases: [string, unknown[]][] = [
      ["r-deep-0001", [header("r-deep-0001", { build: { commit: "abc12345", contentHash: "c0ffee", schema: 12, tuning: { email: "a@b.invalid" } } }), act(1)]],
      ["r-deep-0002", [header("r-deep-0002", { client: { speed: { email: "a@b.invalid" }, input: "mouse", width: 1440, height: 900, dpr: 2 } }), act(1)]],
      ["r-deep-0003", [header("r-deep-0003", { startedAt: { email: "a@b.invalid" } }), act(1)]],
      ["r-deep-0004", [header("r-deep-0004", {}, { profile: { runsPlayed: 0, coldOpensSeen: [{ email: "a@b.invalid" }] } }), act(1)]],
      ["r-deep-0005", [header("r-deep-0005", {}, { profile: { runsPlayed: { email: "a@b.invalid" }, coldOpensSeen: [] } }), act(1)]],
      ["r-deep-0006", [header("r-deep-0006"), { ...act(1), email: "a@b.invalid" }]],
      ["r-deep-0007", [header("r-deep-0007"), act(1), end(1, { email: "a@b.invalid" })]],
    ];
    for (const [id, lines] of cases) {
      const a = await h.take(post(chunk(id, 0, lines)));
      expect(a.status, id).toBe(400);
      expect(a.body.error, id).toMatch(/no browser sends/);
    }
    // A held run's later chunk is checked as its first is.
    expect((await h.take(post(first("r-deep-0101")))).status).toBe(200);
    expect((await h.take(post(chunk("r-deep-0101", 1, [{ ...act(2), note: "x" }])))).status).toBe(400);
    expect((await h.take(post(chunk("r-deep-0101", 1, [act(2), end(2)])))).status).toBe(200);
    expect(readdirSync(join(dir, "runlogs"))).toEqual(["r-deep-0101.jsonl"]);
  });

  // Regression (site check, 2026-12-08, "Open"): lines after a run's footer were appended, and the reader then dropped
  // the footer and read the run as still in play.
  it("appends nothing past a run's footer (409); a resend of the last chunk is 0 appended, and a late action of the run still lands", async () => {
    const { h, dir } = await open();
    const end = (n: number) => ({ t: "end", n, hash: "h", endedAt: null, summary: { result: "abandoned" } });
    const file = join(dir, "runlogs", "r-end-0001.jsonl");
    expect((await h.take(post(chunk("r-end-0001", 0, [header("r-end-0001"), act(1), act(2), end(2)])))).body).toEqual({ ok: true, appended: 4 });
    const closed = readFileSync(file, "utf8");
    const past = await h.take(post(chunk("r-end-0001", 1, [act(3)])));
    expect(past.status).toBe(409);
    expect(past.body.error).toMatch(/ended at action 2/);
    expect(readFileSync(file, "utf8")).toBe(closed);
    expect((await h.take(post(chunk("r-end-0001", 0, [header("r-end-0001"), act(1), act(2), end(2)])))).body).toEqual({ ok: true, appended: 0 });
    // A footer that counts fewer actions than the chunk holds: refused whole, nothing stored.
    expect((await h.take(post(chunk("r-end-0002", 0, [header("r-end-0002"), act(1), act(2), end(1)])))).status).toBe(409);
    expect(readdirSync(join(dir, "runlogs"))).toEqual(["r-end-0001.jsonl"]);
    // Beacons that land out of order: the footer's chunk before an action of the run. The action still lands.
    expect((await h.take(post(chunk("r-end-0003", 0, [header("r-end-0003"), act(1)])))).status).toBe(200);
    expect((await h.take(post(chunk("r-end-0003", 2, [act(3), end(3)])))).status).toBe(200);
    expect((await h.take(post(chunk("r-end-0003", 1, [act(2)])))).body).toEqual({ ok: true, appended: 1 });
    expect((await h.take(post(chunk("r-end-0003", 3, [act(4)])))).status).toBe(409);
  });

  // The class (2026-12-24): the service takes a line's keys from its own list, so a run whose header or actions held a key
  // new to the protocol was refused whole (400), and the client dropped it.
  it("takes a run that could go back freely, gone back into after its end: its later actions and its second end", async () => {
    const { h, dir } = await open();
    const end = (n: number, result: string, over = {}) => ({ t: "end", n, hash: "h", endedAt: null, summary: { result }, ...over });
    const id = "r-back-0001";
    expect((await h.take(post(chunk(id, 0, [header(id, { free: true }), act(1), act(2), end(2, "defeat")])))).body).toEqual({ ok: true, appended: 4 });
    // Past the footer without a word of going back: refused, as ever; so is a step back to nowhere.
    expect((await h.take(post(chunk(id, 1, [act(3)])))).status).toBe(409);
    expect((await h.take(post(chunk(id, 1, [{ ...act(3), back: 3 }])))).status).toBe(400);
    expect((await h.take(post(chunk(id, 1, [{ ...act(3), back: 1 }, act(4), end(4, "victory")])))).body).toEqual({ ok: true, appended: 3 });
    expect((await h.take(post(chunk(id, 1, [{ ...act(3), back: 1 }, act(4), end(4, "victory")])))).body).toEqual({ ok: true, appended: 0 });
    expect((await h.take(post(chunk(id, 2, [act(5)])))).status).toBe(409);
    const { log, problems } = readRunLog(readFileSync(join(dir, "runlogs", `${id}.jsonl`), "utf8"));
    expect(problems).toEqual([]);
    expect(log.actions.map((a) => a.key)).toEqual(["endTurn:1", "endTurn:3", "endTurn:4"]);
    expect([log.footer?.summary["result"], log.ends]).toEqual(["victory", 1]);
  });

  it("refuses a new run's first chunk without its header (409), and takes the header when it comes", async () => {
    const { h } = await open();
    expect((await h.take(post(chunk("r-late-0001", 1, [act(2)])))).status).toBe(409);
    expect((await h.take(post(first("r-late-0001")))).status).toBe(200);
    expect((await h.take(post(chunk("r-late-0001", 1, [act(2)])))).status).toBe(200);
  });

  it("caps one run's file (413) and holds the rest of it", async () => {
    const { h } = await open({ maxRun: 1500 });
    expect((await h.take(post(first("r-big-0001")))).status).toBe(200);
    const big = chunk("r-big-0001", 1, Array.from({ length: 40 }, (_, i) => act(i + 2)));
    expect((await h.take(post(big))).status).toBe(413);
    expect((await h.take(post(chunk("r-big-0001", 1, [act(2)])))).status).toBe(200);
  });

  // Regression (site check, 2026-12-08): the cap added the body's length in characters to the file's size in bytes, so
  // a chunk of three-byte characters grew a run a third of a mebibyte past its cap.
  it("counts a chunk against the run's cap in bytes, not characters", async () => {
    const { h } = await open({ maxRun: 1500 });
    expect((await h.take(post(first("r-wide-0001")))).status).toBe(200);
    const wide = chunk("r-wide-0001", 1, [act(2), { t: "act", n: 3, key: "€".repeat(450), ms: 1 }]);
    // Under the cap in characters, over it in bytes.
    expect(h.held.bytes + wide.length).toBeLessThan(1500);
    expect(h.held.bytes + Buffer.byteLength(wide)).toBeGreaterThan(1500);
    expect((await h.take(post(wide))).status).toBe(413);
  });

  it("takes at most so many new runs a UTC day from everyone (429 until midnight), and more the next day", async () => {
    const { h, deps } = await open({ runsPerDay: 2 });
    expect((await h.take(post(first("r-day-0001"), "198.51.100.1"))).status).toBe(200);
    expect((await h.take(post(first("r-day-0002"), "198.51.100.2"))).status).toBe(200);
    const a = await h.take(post(first("r-day-0003"), "198.51.100.3"));
    expect(a.status).toBe(429);
    expect(a.retryAfter).toBe(12 * 3600);
    // A run already held goes on.
    expect((await h.take(post(chunk("r-day-0001", 1, [act(2)]), "198.51.100.1"))).status).toBe(200);
    deps.at += 12 * 3600_000 + 1;
    expect((await h.take(post(first("r-day-0003"), "198.51.100.3"))).status).toBe(200);
  });

  it("holds one source to 30 requests a minute with bursts of 60, and leaves another source alone", async () => {
    const { h, deps } = await open();
    const statuses: number[] = [];
    for (let i = 0; i < 61; i++) statuses.push((await h.take(post("{}", "10.0.0.1, 192.0.2.9"))).status);
    expect(statuses.slice(0, 60).every((s) => s === 400)).toBe(true);
    expect(statuses[60]).toBe(429);
    // A forged entry before the proxy's own changes nothing: the source is the rightmost.
    expect((await h.take(post("{}", "10.9.9.9, 192.0.2.9"))).status).toBe(429);
    expect((await h.take(post("{}", "192.0.2.10"))).status).toBe(400);
    deps.at += 2000;
    expect((await h.take(post("{}", "192.0.2.9"))).status).toBe(400);
    expect((await h.take(post("{}", "192.0.2.9"))).status).toBe(429);
  });

  it("takes at most so many new runs a day from one source (429), while other sources go on", async () => {
    const { h } = await open({ sourceRunsPerDay: 2 });
    expect((await h.take(post(first("r-src-0001")))).status).toBe(200);
    expect((await h.take(post(first("r-src-0002")))).status).toBe(200);
    expect((await h.take(post(first("r-src-0003")))).status).toBe(429);
    expect((await h.take(post(first("r-src-0003"), "198.51.100.200"))).status).toBe(200);
  });

  it("full, refuses new runs (507) and prunes nothing; a run it holds goes on to its own cap; a restart keeps the count", async () => {
    const dir = scratch();
    const one = await open({}, fakes(), dir);
    await one.h.take(post(first("r-full-0001")));
    const used = one.h.held.bytes;
    const { h } = await open({ maxBytes: used }, fakes(), dir);
    expect(h.held).toEqual({ runs: 1, bytes: used });
    expect((await h.take(post(first("r-full-0002")))).status).toBe(507);
    expect((await h.take(post(chunk("r-full-0001", 1, [act(2)])))).status).toBe(200);
    expect(readdirSync(join(dir, "runlogs"))).toEqual(["r-full-0001.jsonl"]);
  });

  it("refuses every write below the volume's free-space floor (507)", async () => {
    const { h, deps } = await open();
    await h.take(post(first("r-floor-001")));
    deps.freeBytes = GB;
    expect((await h.take(post(chunk("r-floor-001", 1, [act(2)])))).status).toBe(507);
    expect((await h.take(post(first("r-floor-002")))).status).toBe(507);
  });

  it("keeps the day's totals with no source in them, and replaces its secret each day", async () => {
    const { h, deps, dir } = await open({ perMinute: 0, burst: 1 });
    expect((await h.take(post(first("r-tot-0001")))).status).toBe(200);
    expect((await h.take(post(first("r-tot-0002")))).status).toBe(429);
    const today = readFileSync(join(dir, "today.json"), "utf8");
    expect(JSON.parse(today)).toMatchObject({ date: "2026-12-08", newRuns: 1 });
    expect(today).not.toContain("203.0.113.7");
    deps.at += 24 * 3600_000;
    expect((await h.take(post(first("r-tot-0002")))).status).toBe(200);
    for (const f of readdirSync(dir, { recursive: true }) as string[])
      if (f.endsWith(".json") || f.endsWith(".jsonl")) expect(readFileSync(join(dir, f), "utf8")).not.toContain("203.0.113.7");
  });

  it("adds each build the site serves to builds.jsonl once", async () => {
    const { h, dir } = await open();
    const games = [{ id: "four-dollars", game: "noir", commit: "abc12345", date: "2026-12-08", contentHash: "c0ffee" }];
    await h.noteBuilds(games);
    await h.noteBuilds(games);
    const lines = readFileSync(join(dir, "builds.jsonl"), "utf8").trim().split("\n");
    expect(lines).toHaveLength(1);
    expect(JSON.parse(lines[0]!)).toMatchObject(games[0]!);
  });

  // The reader refuses a run whose build is not in builds.jsonl (harness/cmd/runs.ts). The list was read at start alone,
  // and a game published without a restart (scripts/roguelike/publish.sh) would have had every run refused.
  it("notes a build published since it started, before it stores a run, and the builds of pages still open", async () => {
    const { h, dir } = await open();
    const list = join(scratch(), "live.json");
    const publish = (games: unknown[]) => {
      writeFileSync(`${list}.part`, JSON.stringify({ games }));
      renameSync(`${list}.part`, list);
    };
    const server = createServer(hostedHandler(h, buildsNoter(h, list)));
    await new Promise<void>((d) => server.listen(0, "127.0.0.1", d));
    const send = (runId: string) => fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}/roguelike/x/runlog`, { method: "POST", body: first(runId) });
    const noted = () => readFileSync(join(dir, "builds.jsonl"), "utf8").trim().split("\n").map((l) => (JSON.parse(l) as { commit: string }).commit);
    try {
      // No list yet: a run is stored all the same.
      expect((await send("r-pub-0001")).status).toBe(200);
      publish([{ id: "beast", commit: "aaaaaaaa", contentHash: "1", was: [] }]);
      expect((await send("r-pub-0002")).status).toBe(200);
      expect(noted()).toEqual(["aaaaaaaa"]);
      // Two publishes with no request between them.
      publish([{ id: "beast", commit: "cccccccc", contentHash: "3", was: [{ id: "beast", commit: "bbbbbbbb", contentHash: "2" }, { id: "beast", commit: "aaaaaaaa", contentHash: "1" }] }]);
      await Promise.all([send("r-pub-0003"), send("r-pub-0004")]);
      expect(noted()).toEqual(["aaaaaaaa", "cccccccc", "bbbbbbbb"]);
    } finally {
      await new Promise((d) => server.close(d));
    }
  });

  // Regression (site check, 2026-12-08): every guard's test sets its own limit, so a default changed to 5,000 new runs a
  // source a day or a 200 GiB store passed them all. The defaults are DESIGN 4.2's table; compose passes each unset
  // limit as an empty string ("${RUNLOG_MAX_RUN:-}"), which keeps the default.
  it("holds DESIGN 4.2's limits unless the environment sets them, an empty setting keeping the default", () => {
    expect(LIMITS).toEqual({ maxRun: 2 * (1 << 20), runsPerDay: 2000, perMinute: 30, burst: 60, sourceRunsPerDay: 50, maxBytes: 2 * GB, freeFloor: 2 * GB });
    const unset = { RUNLOG_MAX_RUN: "", RUNLOG_RUNS_PER_DAY: "", RUNLOG_PER_MINUTE: "", RUNLOG_BURST: "", RUNLOG_SOURCE_RUNS: "", RUNLOG_MAX_BYTES: "", RUNLOG_FREE_FLOOR: "" };
    expect(limitsFrom(unset)).toEqual(LIMITS);
  });

  it("reads the source as the rightmost forwarded entry, and its limits from the environment", () => {
    expect(sourceOf("1.1.1.1, 2.2.2.2")).toBe("2.2.2.2");
    expect(sourceOf(undefined)).toBe("-");
    expect(limitsFrom({ RUNLOG_MAX_BYTES: "1024", RUNLOG_BURST: "5" })).toMatchObject({ maxBytes: 1024, burst: 5, perMinute: 30 });
    expect(() => limitsFrom({ RUNLOG_MAX_RUN: "lots" })).toThrow("RUNLOG_MAX_RUN must be a whole number");
  });

  it("over node:http: answers 413 to a body one byte over 1 MiB after reading it, 405 to a GET, and stores a chunk", async () => {
    const { h, dir } = await open();
    const server = createServer(hostedHandler(h));
    await new Promise<void>((d) => server.listen(0, "127.0.0.1", d));
    const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/roguelike/x/runlog`;
    try {
      const big = await fetch(url, { method: "POST", body: "x".repeat(MAX_BODY + 1), headers: { "x-forwarded-for": "198.51.100.9" } });
      expect(big.status).toBe(413);
      expect((await fetch(url)).status).toBe(405);
      const ok = await fetch(url, { method: "POST", body: first("r-http-0001"), headers: { "content-type": "text/plain" } });
      expect(ok.status).toBe(200);
      expect(await ok.json()).toEqual({ ok: true, appended: 2 });
      expect(readdirSync(join(dir, "runlogs"))).toEqual(["r-http-0001.jsonl"]);
    } finally {
      await new Promise((d) => server.close(d));
    }
  });
});
