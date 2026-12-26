// The service that takes the runs of people who play on the site (hosted.ts; docs/yard/site/DESIGN.md 4.2): a run is kept whole
// and once, and nothing else is, whoever sends it. From yard/:
//   node_modules/.bin/vitest run --config tools/play-server/vitest.config.ts

import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { join } from "node:path";
import { expect, it } from "vitest";
import { readRunLog } from "../../../packages/protocol/src/index.ts";
import { testDir } from "../../../packages/tmp/src/test.ts";
import type { Limits } from "../hosted.ts";
import { Hosted, LIMITS, buildsNoter, hostedHandler, limitsFrom, notAPerson } from "../hosted.ts";

const HOUR = 3600_000;
type Line = Readonly<Record<string, unknown>>;
const head = (runId: string, over: Line = {}, setup: Line = {}): Line => ({ t: "head", format: 1, game: "noir", build: { commit: "abc12345", contentHash: "c0ffee", schema: 12, tuning: null }, setup: { seed: 1, difficulty: "regular", coldOpen: "night_court", ...setup }, runId, playerId: "p-00000000-0000-4000-8000-000000000000", startedAt: "2026-12-08T12:00:00.000Z", who: { kind: "human" }, start: "s0", source: "live", client: { speed: "normal", input: "mouse", width: 1440, height: 900, dpr: 2 }, ...over });
const act = (n: number, over: Line = {}): Line => ({ t: "act", n, key: `endTurn:${n}`, ms: 1000, ...over }), end = (n: number, result = "abandoned", over: Line = {}): Line => ({ t: "end", n, hash: "h", endedAt: null, summary: { result }, ...over });

/** The service in a folder of its own: `send` posts lines of a run and answers its status, with how many it kept. */
async function open(limits: Partial<Limits> = {}, dir = testDir("yard-hosted-")) {
  const world = { at: Date.UTC(2026, 11, 8, 12), free: 100 * 2 ** 30, secrets: 0 };
  const h = await Hosted.open(dir, { ...LIMITS, ...limits }, { now: () => world.at, free: async () => world.free, secret: () => Buffer.from(`secret-${world.secrets++}`) });
  const send = async (runId: string, n: number, lines: readonly unknown[], from = "203.0.113.7") => ((a) => (a.status === 200 ? a.body["appended"] : a.status))((await h.take({ method: "POST", path: "/roguelike/x/runlog", forwardedFor: from, body: JSON.stringify({ runId, chunk: n, lines }) })) as { readonly status: number; readonly body: Line });
  return { h, dir, world, send, start: (runId: string, from?: string) => send(runId, 0, [head(runId), act(1)], from), kept: () => readdirSync(join(dir, "runlogs")).toSorted(), text: (runId: string) => readFileSync(join(dir, "runlogs", `${runId}.jsonl`), "utf8") };
}

// 2026-12-08: lines sent after a run's end were kept, and the run was then read as one still in play.
it("a run is kept as it was sent and once, also when its parts come twice or in another order, and nothing after its end", async () => {
  const s = await open(), whole = [head("r-run-0001"), act(1), act(2), end(2)];
  expect([await s.send("r-run-0001", 0, whole), await s.send("r-run-0001", 0, whole), await s.send("r-run-0001", 1, [act(3)])]).toEqual([4, 0, 409]);
  expect(s.text("r-run-0001").trim().split("\n").map((l) => JSON.parse(l) as Line)).toEqual(whole);
  expect([await s.start("r-run-0002"), await s.send("r-run-0002", 2, [act(3), end(3)]), await s.send("r-run-0002", 1, [act(2)]), await s.send("r-run-0002", 3, [act(4)])]).toEqual([2, 2, 1, 409]);
  expect([await s.send("r-run-0003", 1, [act(2)]), s.kept()]).toEqual([409, ["r-run-0001.jsonl", "r-run-0002.jsonl"]]);
});

// 2026-12-08, twice: a header that held an email, an address and a browser's name was kept as sent; then so was one that held them
// a level deeper, or in an action.
it("nothing is kept that a browser does not send, wherever in a run it stands", async () => {
  const s = await open(), mail = { email: "a@b.invalid" };
  const refused: readonly ((id: string) => readonly Line[])[] = [
    (id) => [head(id, mail)],
    (id) => [head(id, { build: { commit: "abc12345", contentHash: "c0ffee", schema: 12, tuning: mail } })],
    (id) => [head(id, { client: { speed: "normal", input: "mouse", width: 1440, height: 900, dpr: 2, userAgent: "Mozilla" } })],
    (id) => [head(id, { startedAt: mail })],
    (id) => [head(id, { playerId: "someone@example" })],
    (id) => [head(id, { who: { kind: "human", name: "Someone" } })],
    (id) => [head(id, { who: { kind: "bot", name: "expert" } })],
    (id) => [head(id, {}, { note: "hello" })],
    (id) => [head(id, {}, { hp: 999 })],
    (id) => [head(id, {}, { profile: { runsPlayed: 0, coldOpensSeen: [mail] } })],
    (id) => [head(id), act(1, mail)],
    (id) => [head(id), act(1), end(1, "abandoned", mail)],
  ];
  for (const [i, lines] of refused.entries()) expect(await s.send(`r-bad-${1000 + i}`, 0, lines(`r-bad-${1000 + i}`)), JSON.stringify(lines("x"))).toBe(400);
  expect([await s.send("../../etc/passwd", 0, []), s.kept()]).toEqual([400, []]);
  // What browsers do send is taken: a shell game's own profile, and the headers of runs that people played.
  expect(await s.send("r-good-0001", 0, [head("r-good-0001", { game: "stub" }, { coldOpen: "", profile: { runs: 2, seen: ["a"] } })])).toBe(1);
  const yard = join(import.meta.dirname, "../../.."), real = ["harness/test/fixtures/site-runs", "playtests/runlogs"].flatMap((d) => readdirSync(join(yard, d)).filter((f) => /^r-.*\.jsonl$/.test(f)).map((f) => join(yard, d, f)));
  expect([real.length >= 5, real.filter((f) => notAPerson(JSON.parse(readFileSync(f, "utf8").split("\n")[0]!) as Parameters<typeof notAPerson>[0]) !== null)]).toEqual([true, []]);
});

// 2026-12-24: a run whose lines held a key that was new to the game was refused whole, and the player's page dropped it.
it("a run its player goes back into after its end is taken, with its second end", async () => {
  const s = await open(), id = "r-back-0001", again = [act(3, { back: 1 }), act(4), end(4, "victory")];
  expect([await s.send(id, 0, [head(id, { free: true }), act(1), act(2), end(2, "defeat")]), await s.send(id, 1, [act(3, { back: 3 })]), await s.send(id, 1, again), await s.send(id, 1, again), await s.send(id, 2, [act(5)])]).toEqual([4, 400, 3, 0, 409]);
  const { log, problems } = readRunLog(s.text(id));
  expect([problems, log.actions.map((a) => a.key), log.footer?.summary["result"], log.ends]).toEqual([[], ["endTurn:1", "endTurn:3", "endTurn:4"], "victory", 1]);
});

// 2026-12-08: a run's size was counted in letters and not in bytes, and grew past its limit.
it("no one can fill the disk: a run, a day, a sender and the whole store each have an end, and what is held goes on", async () => {
  const run = await open({ maxRun: 1500 }), wide = [act(2), act(3, { key: "€".repeat(450) })];
  expect([await run.start("r-big-0001"), await run.send("r-big-0001", 1, wide), await run.send("r-big-0001", 1, [act(2)])]).toEqual([2, 413, 1]);

  const day = await open({ runsPerDay: 2 });
  expect([await day.start("r-day-0001", "198.51.100.1"), await day.start("r-day-0002", "198.51.100.2"), await day.start("r-day-0003", "198.51.100.3"), await day.send("r-day-0001", 1, [act(2)])]).toEqual([2, 2, 429, 1]);
  day.world.at += 12 * HOUR + 1;
  expect(await day.start("r-day-0003", "198.51.100.3")).toBe(2);

  // Who sends is the last address of the list, which the site's own server wrote: one put before it by hand changes nothing.
  const sender = await open({ perMinute: 30, burst: 3, sourceRunsPerDay: 1 });
  expect([await sender.start("r-src-0001"), await sender.start("r-src-0002", "10.9.9.9, 203.0.113.7"), await sender.start("r-src-0002", "198.51.100.200")]).toEqual([2, 429, 2]);
  expect([await sender.send("r-src-0001", 1, [act(2)]), await sender.send("r-src-0001", 2, [act(3)])]).toEqual([1, 429]);
  sender.world.at += 2000;
  expect(await sender.send("r-src-0001", 2, [act(3)])).toBe(1);

  const full = await open({ maxBytes: day.h.held.bytes }, day.dir);
  expect([await full.start("r-new-0001"), await full.send("r-day-0001", 2, [act(3)]), full.kept().length]).toEqual([507, 1, 3]);
  full.world.free = 2 ** 30;
  expect(await full.send("r-day-0001", 3, [act(4)])).toBe(507);
  // The site's settings give each limit it leaves alone as an empty word, which is not nought.
  expect(limitsFrom({ RUNLOG_MAX_RUN: "", RUNLOG_RUNS_PER_DAY: "", RUNLOG_PER_MINUTE: "", RUNLOG_BURST: "", RUNLOG_SOURCE_RUNS: "", RUNLOG_MAX_BYTES: "", RUNLOG_FREE_FLOOR: "" })).toEqual(LIMITS);
});

it("a sender's address is written nowhere", async () => {
  const s = await open();
  for (const [i, wait] of [0, 24 * HOUR].entries()) s.world.at += wait, expect(await s.start(`r-who-000${i}`)).toBe(2);
  const files = (readdirSync(s.dir, { recursive: true }) as string[]).filter((f) => /\.jsonl?$/.test(f));
  expect([files.length > 2, files.filter((f) => readFileSync(join(s.dir, f), "utf8").includes("203.0.113.7"))]).toEqual([true, []]);
});

// A game published while the service ran would have had every run refused by whoever reads them, as its build was not noted.
it("a build that is published while the service runs is noted before its first run, over the wire too", async () => {
  const s = await open(), list = join(testDir("yard-hosted-list-"), "live.json"), server = createServer(hostedHandler(s.h, buildsNoter(s.h, list)));
  const publish = (...games: readonly Line[]): void => writeFileSync(list, JSON.stringify({ games })), build = (commit: string, was: readonly Line[] = []): Line => ({ id: "beast", commit, contentHash: commit, was });
  await new Promise<void>((d) => server.listen(0, "127.0.0.1", d));
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/roguelike/x/runlog`, post = async (body: string) => (await fetch(url, { method: "POST", body })).status, start = (id: string) => post(JSON.stringify({ runId: id, chunk: 0, lines: [head(id), act(1)] }));
  try {
    expect([await start("r-pub-0001"), await post("x".repeat(2 ** 20 + 1)), (await fetch(url)).status]).toEqual([200, 413, 405]);
    publish(build("aaaaaaaa"));
    expect(await start("r-pub-0002")).toBe(200);
    // Two published with no run between them.
    publish(build("cccccccc", [build("bbbbbbbb"), build("aaaaaaaa")]));
    expect([await start("r-pub-0003"), await start("r-pub-0004")]).toEqual([200, 200]);
    expect(readFileSync(join(s.dir, "builds.jsonl"), "utf8").trim().split("\n").map((l) => (JSON.parse(l) as Line)["commit"])).toEqual(["aaaaaaaa", "cccccccc", "bbbbbbbb"]);
  } finally {
    await new Promise((d) => server.close(d));
  }
});
