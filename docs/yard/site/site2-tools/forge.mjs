// Forgeries against the local site's run log route (through the site's Python server, as production reaches it), for
// the site2 check (docs/yard/site/CHECK2.md 3). One line per case: what was sent, what came back, what it should be.
//
//   node docs/yard/site/site2-tools/forge.mjs service              a header's extra keys at every depth; lines after a footer
//   node docs/yard/site/site2-tools/forge.mjs copy <run.jsonl> <commit>
//                                                                  a real run under new ids: (1) its header naming <commit>
//                                                                  (real, not served); (2) the run with 3 actions it never took
//
// SITE (default http://127.0.0.1:8130). Every forged run id starts with r-forge-. Exits 1 when a case answers otherwise.
import { readFileSync } from "node:fs";

const SITE = process.env.SITE ?? "http://127.0.0.1:8130";
const ROUTE = `${SITE}/roguelike/four-dollars/runlog`;
const [phase, ...rest] = process.argv.slice(2);

let fail = 0;
function expect(name, got, want, extra = "") {
  const ok = Array.isArray(want) ? want.includes(got) : got === want;
  if (!ok) fail++;
  console.log(`${ok ? "OK  " : "FAIL"} ${name}: ${got} (want ${want})${extra ? ` ${extra}` : ""}`);
}

// Each case from its own documentation-range source, so the per-source buckets never refuse a case.
let src = 0;
async function post(lines, runId) {
  src++;
  const r = await fetch(ROUTE, {
    method: "POST",
    headers: { "content-type": "text/plain", "x-forwarded-for": `198.51.100.${src % 250}` },
    body: JSON.stringify({ runId, chunk: 0, lines }),
  });
  const text = await r.text();
  return { status: r.status, text: text.slice(0, 160) };
}

const rid = (tag) => `r-forge-${tag}-${Math.random().toString(16).slice(2, 10)}`;
const header = (runId) => ({
  t: "head",
  format: 1,
  game: "noir",
  build: { commit: "deadbeef", contentHash: "ffffffffffffffff", schema: 13, tuning: null },
  setup: { seed: 1, difficulty: "regular", coldOpen: "somebodys_been_in_her_room", profile: { runsPlayed: 0, coldOpensSeen: [] } },
  runId,
  playerId: "p-00000000-0000-4000-8000-000000000001",
  startedAt: "2026-12-08T12:00:00.000Z",
  who: { kind: "human" },
  start: "s0",
  source: "live",
  client: { speed: "normal", input: "mouse", width: 1440, height: 900, dpr: 2 },
});
const act = (n, extra = {}) => ({ t: "act", n, key: `endTurn:${n}`, ms: 1000, ...extra });
const foot = (n, extra = {}) => ({ t: "end", n, hash: "h", endedAt: null, summary: { result: "abandoned" }, ...extra });

if (phase === "service") {
  // A header's extra keys, at each depth a browser's header has.
  const extra = [
    ["at the top", (h) => ({ ...h, email: "a@b.invalid" })],
    ["in build", (h) => ({ ...h, build: { ...h.build, email: "a@b.invalid" } })],
    ["in setup", (h) => ({ ...h, setup: { ...h.setup, email: "a@b.invalid" } })],
    ["in who", (h) => ({ ...h, who: { kind: "human", email: "a@b.invalid" } })],
    ["in client", (h) => ({ ...h, client: { ...h.client, userAgent: "Mozilla/5.0" } })],
    ["in setup.profile", (h) => ({ ...h, setup: { ...h.setup, profile: { ...h.setup.profile, email: "a@b.invalid" } } })],
    ["build.tuning an object", (h) => ({ ...h, build: { ...h.build, tuning: { email: "a@b.invalid" } } })],
    ["client.speed an object", (h) => ({ ...h, client: { ...h.client, speed: { email: "a@b.invalid" } } })],
    ["setup.profile.coldOpensSeen holding an object", (h) => ({ ...h, setup: { ...h.setup, profile: { runsPlayed: 0, coldOpensSeen: [{ email: "a@b.invalid" }] } } })],
  ];
  for (const [where, f] of extra) {
    const id = rid("key");
    const r = await post([f(header(id))], id);
    expect(`header with an extra key ${where}`, r.status, 400, r.text);
  }
  // An action's or a footer's extra key: no browser sends one either.
  {
    const id = rid("actkey");
    const r = await post([header(id), act(1, { email: "a@b.invalid" })], id);
    expect("an action with an extra key", r.status, 400, r.text);
    const id2 = rid("endkey");
    const r2 = await post([header(id2), act(1), foot(1, { email: "a@b.invalid" })], id2);
    expect("a footer with an extra key", r2.status, 400, r2.text);
  }

  // Lines after a footer.
  {
    const id = rid("past");
    expect("a run of 2 actions and its footer", (await post([header(id), act(1), act(2), foot(2)], id)).status, 200);
    let r = await post([act(3)], id);
    expect("then action 3, past the footer", r.status, 409, r.text);
    r = await post([act(3), foot(3)], id);
    expect("then action 3 with a footer counting 3", r.status, 409, r.text);
    r = await post([foot(5)], id);
    expect("then a second footer counting 5", r.status, [200, 409], r.text);
    r = await post([act(4), act(5)], id);
    expect("then actions 4 and 5 (under the second footer's count)", r.status, 409, r.text);
    r = await post([act(2, { key: "endTurn:other" })], id);
    expect("then action 2 again with another key", r.status, 200, r.text);
  }
  {
    // A footer first, counting far ahead, then actions up to it: each is under the footer's count.
    const id = rid("ahead");
    expect("a header and a footer counting 1000, no actions", (await post([header(id), foot(1000)], id)).status, 200);
    const r = await post([act(1), act(2), act(3)], id);
    expect("then actions 1 to 3 (under the footer's count)", r.status, [200, 409], r.text);
  }
} else if (phase === "copy") {
  const [file, commit] = rest;
  const lines = readFileSync(file, "utf8").split("\n").filter((l) => l.trim() !== "").map((l) => JSON.parse(l));
  const head = lines.find((l) => l.t === "head");
  const acts = lines.filter((l) => l.t === "act");
  const end = lines.find((l) => l.t === "end");
  // (1) The real run, its header naming a real commit the site never served.
  {
    const id = rid("commit");
    const h = { ...head, runId: id, build: { ...head.build, commit } };
    const r = await post([h, ...acts, ...(end ? [end] : [])], id);
    expect(`the run under ${id}, naming commit ${commit}`, r.status, 200, r.text);
  }
  // (2) A longer copy: the run's actions and 3 more no game offers, no footer.
  {
    const id = rid("longer");
    const h = { ...head, runId: id };
    const more = [1, 2, 3].map((i) => ({ t: "act", n: acts.length + i, key: `forged:${i}`, ms: 1000 }));
    const r = await post([h, ...acts, ...more], id);
    expect(`a longer copy under ${id} (${acts.length} + 3 actions)`, r.status, 200, r.text);
  }
} else {
  console.error("usage: node forge.mjs service | copy <run.jsonl> <commit>");
  process.exit(2);
}
process.exit(fail > 0 ? 1 : 0);
