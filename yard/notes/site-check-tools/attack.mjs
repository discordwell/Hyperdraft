// Attacks the local site's run log route (through the site's Python server, as production reaches it behind its
// proxy), printing one line per case: what was sent, what came back, and what the design says.
//   node attack.mjs <phase>      phase: basic | flood
const SITE = process.env.SITE ?? "http://127.0.0.1:8130";
const ROUTE = `${SITE}/roguelike/four-dollars/runlog`;
const phase = process.argv[2] ?? "basic";

let pass = 0;
let fail = 0;
const results = [];
function expectStatus(name, got, want, extra = "") {
  const ok = Array.isArray(want) ? want.includes(got) : got === want;
  ok ? pass++ : fail++;
  const line = `${ok ? "OK  " : "FAIL"} ${name}: ${got} (want ${want})${extra ? " " + extra : ""}`;
  results.push(line);
  console.log(line);
}

async function post(body, xff, path = ROUTE, ctype = "text/plain") {
  const headers = { "content-type": ctype };
  if (xff !== undefined) headers["x-forwarded-for"] = xff;
  const r = await fetch(path, { method: "POST", body, headers });
  const text = await r.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {}
  return { status: r.status, json, text, retry: r.headers.get("retry-after") };
}

const rid = (tag) => `r-atk-${tag}-${Math.random().toString(16).slice(2, 10)}`;
const header = (runId, over = {}, setup = {}) => ({
  t: "head",
  format: 1,
  game: "noir",
  build: { commit: "deadbeef", contentHash: "ffffffffffffffff", schema: 1, tuning: null },
  setup: { seed: 1, difficulty: "regular", coldOpen: "somebodys_been_in_her_room", ...setup },
  runId,
  playerId: "p-00000000-0000-4000-8000-000000000001",
  startedAt: "2026-12-08T12:00:00.000Z",
  who: { kind: "human" },
  start: "s0",
  source: "live",
  client: { speed: "normal", input: "mouse", width: 1440, height: 900, dpr: 2 },
  ...over,
});
const act = (n, key = `endTurn:${n}`) => ({ t: "act", n, key, ms: 1000 });
const foot = (n) => ({ t: "end", n, hash: "h", summary: { result: "abandoned" } });
const chunk = (runId, n, lines) => JSON.stringify({ runId, chunk: n, lines });

if (phase === "basic") {
  const X = "198.51.100.10"; // one test source (documentation range) for the basic cases

  // Oversize bodies.
  let r = await post("x".repeat((1 << 20) + 1), X);
  expectStatus("body 1 MiB + 1 byte", r.status, 413);
  r = await post("x".repeat(20 << 20), "198.51.100.11");
  expectStatus("body 20 MiB", r.status, 413);
  // Exactly 1 MiB of multibyte text: 1 MiB of bytes, fewer characters.
  r = await post("é".repeat((1 << 19) + 1), "198.51.100.12");
  expectStatus("body of 2-byte characters just over 1 MiB in bytes", r.status, 413);

  // Junk that almost parses.
  const junk = [
    ["not JSON", "{not a chunk"],
    ["JSON array", "[]"],
    ["BOM then a chunk", "﻿" + chunk(rid("bom"), 0, [header("r-x")])],
    ["runId too short", chunk("r-1", 0, [])],
    ["runId with a slash", chunk("r-../../../tmp/x", 0, [])],
    ["runId dot-dot only", chunk("..........", 0, [])],
    ["runId with a NUL", chunk("r-abcdefgh\u0000", 0, [])],
    ["runId 65 chars", chunk("r-" + "a".repeat(63), 0, [])],
    ["chunk -1", JSON.stringify({ runId: rid("neg"), chunk: -1, lines: [] })],
    ["chunk as a string", JSON.stringify({ runId: rid("str"), chunk: "0", lines: [] })],
    ["lines not a list", JSON.stringify({ runId: rid("lns"), chunk: 0, lines: {} })],
    ["header format 2", (() => { const id = rid("fmt"); return chunk(id, 0, [header(id, { format: 2 })]); })()],
    ["header naming another run", (() => { const id = rid("oth"); return chunk(id, 0, [header(rid("zzz"))]); })()],
    ["header difficulty 'easy'", (() => { const id = rid("dif"); return chunk(id, 0, [header(id, {}, { difficulty: "easy" })]); })()],
    ["header without who", (() => { const id = rid("who"); const h = header(id); delete h.who; return chunk(id, 0, [h]); })()],
    ["action n 0", (() => { const id = rid("n0"); return chunk(id, 0, [header(id), act(0)]); })()],
    ["action n 1.5", (() => { const id = rid("n15"); return chunk(id, 0, [header(id), act(1.5)]); })()],
    ["action key a number", (() => { const id = rid("key"); return chunk(id, 0, [header(id), { t: "act", n: 1, key: 7 }]); })()],
    ["footer without summary", (() => { const id = rid("ftr"); return chunk(id, 0, [header(id), { t: "end", n: 0, hash: "h" }]); })()],
    ["line type 'x'", (() => { const id = rid("typ"); return chunk(id, 0, [header(id), { t: "x" }]); })()],
    ["a bot's header", (() => { const id = rid("bot"); return chunk(id, 0, [header(id, { who: { kind: "bot", name: "expert" } })]); })()],
    ["a model's header", (() => { const id = rid("mdl"); return chunk(id, 0, [header(id, { who: { kind: "model", name: "m" } })]); })()],
    ["a sim variant", (() => { const id = rid("var"); return chunk(id, 0, [header(id, { variant: { cards: {} } })]); })()],
    ["setup with hp", (() => { const id = rid("hp"); return chunk(id, 0, [header(id, {}, { hp: 999 })]); })()],
    ["setup with relics", (() => { const id = rid("rel"); return chunk(id, 0, [header(id, {}, { relics: ["x"] })]); })()],
    ["playerId an email", (() => { const id = rid("pid"); return chunk(id, 0, [header(id, { playerId: "someone@example.com" })]); })()],
    ["playerId a path", (() => { const id = rid("pip"); return chunk(id, 0, [header(id, { playerId: "../../etc/passwd" })]); })()],
  ];
  for (const [name, body] of junk) {
    r = await post(body, "198.51.100.20");
    expectStatus(`junk: ${name}`, r.status, 400, r.json?.error ? `(${r.json.error})` : "");
  }

  // A route path that tries to leave: the game id part.
  for (const p of ["/roguelike/..%2f..%2f/runlog", "/roguelike/%2e%2e/runlog", "/roguelike/A/runlog", "/roguelike/_runlog/runlog"]) {
    const id = rid("pth");
    r = await post(chunk(id, 0, [header(id)]), "198.51.100.21", SITE + p);
    expectStatus(`route path ${p}`, r.status, [400, 404, 405]);
  }

  // A new run's first chunk without its header.
  const late = rid("late");
  r = await post(chunk(late, 1, [act(2)]), "198.51.100.22");
  expectStatus("a new run's first chunk without its header", r.status, 409);

  // Another build's hash: stored (the service checks shape, not builds); the reader refuses it.
  const other = rid("other");
  r = await post(chunk(other, 0, [header(other), act(1)]), "198.51.100.23");
  expectStatus("another build's commit and content hash (stored; the reader refuses it)", r.status, 200, JSON.stringify(r.json));
  console.log(`OTHER-BUILD-RUN ${other}`);

  // A replayed chunk: the same chunk again appends nothing.
  const rep = rid("rep");
  r = await post(chunk(rep, 0, [header(rep), act(1), act(2)]), "198.51.100.24");
  expectStatus("a run's first chunk", r.status, 200, JSON.stringify(r.json));
  r = await post(chunk(rep, 0, [header(rep), act(1), act(2)]), "198.51.100.24");
  expectStatus("the same chunk again (200, 0 appended)", r.status === 200 && r.json?.appended === 0 ? 200 : r.status, 200, JSON.stringify(r.json));
  // A replayed action with a different key: the first is kept.
  r = await post(chunk(rep, 1, [act(2, "endTurn:FORGED")]), "198.51.100.24");
  expectStatus("an action number already held, with another key (kept the first)", r.status === 200 && r.json?.appended === 0 ? 200 : r.status, 200, JSON.stringify(r.json));

  // A chunk for a finished run: footer, then more actions.
  const fin = rid("fin");
  r = await post(chunk(fin, 0, [header(fin), act(1), foot(1)]), "198.51.100.25");
  expectStatus("a finished run (header, action, footer)", r.status, 200, JSON.stringify(r.json));
  // Nothing past a footer is taken (site2, 2026-12-08): the chunk is refused whole; a resend of the last one appends 0.
  r = await post(chunk(fin, 1, [act(2), act(3)]), "198.51.100.25");
  expectStatus("a chunk after the run's footer (refused, nothing appended)", r.status, 409, JSON.stringify(r.json));
  r = await post(chunk(fin, 0, [header(fin), act(1), foot(1)]), "198.51.100.25");
  expectStatus("the finished run's last chunk again (200, 0 appended)", r.status === 200 && r.json?.appended === 0 ? 200 : r.status, 200, JSON.stringify(r.json));
  console.log(`FINISHED-RUN ${fin}`);

  // A header's keys are an allowlist (site2, 2026-12-08): extra fields refuse the chunk, at any level.
  for (const [name, over] of [
    ["email, ip, userAgent", { email: "visitor@example.com", ip: "203.0.113.99", userAgent: "Mozilla/5.0" }],
    ["client.userAgent", { client: { speed: "normal", input: "mouse", width: 1440, height: 900, dpr: 2, userAgent: "Mozilla/5.0" } }],
    ["who.name", { who: { kind: "human", name: "Someone" } }],
  ]) {
    const extra = rid("extra");
    r = await post(chunk(extra, 0, [header(extra, over)]), "198.51.100.26");
    expectStatus(`a header with a key no browser sends (${name})`, r.status, 400, r.json?.error ? `(${r.json.error})` : "");
  }
  // What a shell game's client sends is taken: its manifest id as the game, an empty cold open, its own profile.
  const shell = rid("shell");
  r = await post(chunk(shell, 0, [header(shell, { game: "stub" }, { coldOpen: "", profile: { runs: 1 } }), act(1)]), "198.51.100.26");
  expectStatus("a shell game's header", r.status, 200, JSON.stringify(r.json));

  // A run file's cap: one run grown past 2 MiB in sub-1 MiB chunks.
  const big = rid("big");
  r = await post(chunk(big, 0, [header(big)]), "198.51.100.27");
  let n = 1;
  let last = 0;
  for (let i = 0; i < 5; i++) {
    const lines = Array.from({ length: 9 }, () => act(n++, "k".repeat(100_000)));
    last = (await post(chunk(big, i + 1, lines), "198.51.100.27")).status;
    if (last !== 200) break;
  }
  expectStatus("one run grown past 2 MiB", last, 413);

  console.log(`\n${pass} as designed, ${fail} not`);
}

if (phase === "flood") {
  // A thousand runs in a minute from one client (one forwarded address), then a second client.
  const X = "192.0.2.77";
  const counts = {};
  const t0 = Date.now();
  for (let i = 0; i < 1000; i++) {
    const id = rid(`fl${i}`);
    const r = await post(chunk(id, 0, [header(id), act(1)]), X);
    counts[r.status] = (counts[r.status] ?? 0) + 1;
  }
  console.log(`1000 new runs from one source in ${((Date.now() - t0) / 1000).toFixed(1)} s: ${JSON.stringify(counts)}`);
  const id = rid("other-src");
  const r = await post(chunk(id, 0, [header(id), act(1)]), "192.0.2.78");
  console.log(`then another source's new run: ${r.status} ${JSON.stringify(r.json)}`);
  // A forged left entry does not escape the bucket.
  const id2 = rid("forged");
  const r2 = await post(chunk(id2, 0, [header(id2), act(1)]), `10.1.2.3, ${X}`);
  console.log(`a forged left entry before the same source: ${r2.status} ${JSON.stringify(r2.json)}`);
}
