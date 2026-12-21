// The local play server (BRIEF 5.13): it serves the built client and appends what POST /runlog sends, once per line,
// so a resent chunk changes nothing and the file reads back as the run.

import { appendFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Game, NamedTuning } from "../../../packages/core/src/index.ts";
import { legalActions, newRun, seed, step, variantsOf, withNamedTuning } from "../../../packages/core/src/index.ts";
import { noir } from "../../../packages/content-noir/src/index.ts";
import type { RunLogChunk } from "../../../packages/protocol/src/index.ts";
import { RunRecorder, parseRunLog, readRunLog, replayRunLog } from "../../../packages/protocol/src/index.ts";
import { MAX_BODY } from "../handler.ts";
import { banner, copyGameOf, gameOfDir, playGameOf, playPage, startPlayServer, straightIn } from "../serve.ts";
import { moduleGraph } from "../../../harness/run/modules.ts";

const site = mkdtempSync(join(tmpdir(), "yard-play-site-"));
const logs = mkdtempSync(join(tmpdir(), "yard-play-logs-"));
writeFileSync(join(site, "index.html"), "<!doctype html><title>Her Mark</title>");
let server: Awaited<ReturnType<typeof startPlayServer>>;

beforeAll(async () => {
  server = await startPlayServer({ dir: site, logs, port: 0, host: "127.0.0.1" });
});
afterAll(async () => {
  await server.close();
});

/** A run's chunks: a few actions of the first legal choice, then its end. */
function chunks(runId = "r-server-test-0001"): { runId: string; chunks: RunLogChunk[] } {
  let state = newRun(noir, { seed: seed(9), difficulty: "regular" });
  const rec = RunRecorder.start(noir, { runId, playerId: "p-test-0001", who: { kind: "human" }, commit: null, startedAt: null, setup: { seed: 9, difficulty: "regular", coldOpen: state.run.coldOpen } }, state);
  const out: RunLogChunk[] = [];
  for (let i = 0; i < 12 && state.screen.screen !== "over"; i++) {
    const l = legalActions(noir, state).at(-1)!;
    const r = step(noir, state, l.action);
    if (!r.ok) throw new Error("rejected");
    rec.commit(l.key, l.action, r.events, r.state, false);
    state = r.state;
    if (i % 4 === 3) out.push(rec.takeChunk()!);
  }
  rec.finish(state, null);
  out.push(rec.takeChunk()!);
  return { runId, chunks: out };
}

const post = (path: string, body: string) => fetch(new URL(path, server.url), { method: "POST", body, headers: { "content-type": "text/plain" } });

describe("the play server", () => {
  it("serves the built client", async () => {
    const r = await fetch(new URL("index.html", server.url));
    expect(r.status).toBe(200);
    expect(await r.text()).toContain("Her Mark");
    expect((await fetch(new URL("missing.js", server.url))).status).toBe(404);
  });

  // BUILD.md V1 (the owner, 2026-12-06, BRIEF 5.11: "let me play both the loose and the extra loose ones"): the play
  // page lists every variant of the game, the default first, each a link to the game under it. The first game has one
  // tuning since 2026-12-08 (BRIEF 5.19), and the variants are held on a test game: noir's content with a test tuning
  // beside it.
  const STEP: NamedTuning = { name: "step", title: "Step", about: "A test tuning.", sets: { "cards.jab.base.effect.0.amount": 7 } };
  const tuned: Game = { ...noir, tunings: { base: noir.content, list: [{ name: "base", title: "Base", about: "As written.", sets: {} }, STEP] } };
  const links = (page: string) => [...page.matchAll(/<a class="v" href="([^"]+)"(?: data-variant="([^"]*)")?>/g)].map((m) => [m[1], m[2] === undefined || m[2] === "" ? null : m[2]]);

  // The owner, 2026-12-09 (BRIEF 5.21), on a first page that held one link marked "draft, not measured": "Excess
  // \"unmeasured\" a whole selection screen at the beginning (fine with multiple games ...)". A game with one way to
  // play opens straight into itself, and no page says "measured".
  it("opens a game with nothing to choose straight into the game: no page of one link before it", async () => {
    const r = await fetch(server.url);
    expect(r.status).toBe(200);
    const page = await r.text();
    expect(page).toBe(readFileSync(join(site, "index.html"), "utf8"));
    expect(page).not.toContain('class="v"');
    expect(page).not.toMatch(/measured/i);
    expect(straightIn({ name: "One", variants: [] })).toBe("index.html");
    expect(straightIn({ name: "One", variants: [{ name: "only one", title: "Only", about: null }] })).toBe("index.html?variant=only%20one");
    expect(straightIn({ name: "Two", inTuning: true, variants: [{ name: "a", title: "A", about: null }, { name: "b", title: "B", about: null }] })).toBeNull();
  });

  // Regression (the second game's slice, 2026-12-09): a game not in tuning, with two variants, stood a page of two
  // workshop names before the game. It opens its default variant; the others stay reachable by address.
  it("opens a game not in tuning straight into its default variant, whatever variants it holds", () => {
    const two = [{ name: "as-decided", title: "As decided", about: null, isDefault: true }, { name: "ring-and-a-half", title: "Ring and a half", about: null, isDefault: false }];
    expect(straightIn({ name: "Two", variants: two })).toBe("index.html?variant=as-decided");
    expect(straightIn({ name: "Two", variants: [...two].reverse() })).toBe("index.html?variant=as-decided");
    expect(straightIn({ name: "Two", inTuning: true, variants: two })).toBeNull();
  });

  it("lists every variant of a game that has two or more, the default first, and marks none", () => {
    const page = playPage({ name: "Four Dollars", variants: variantsOf(tuned).map((v) => ({ name: v.name, title: v.title, about: v.about })) });
    expect(links(page)).toEqual(variantsOf(tuned).map((v) => [`index.html?variant=${v.name}`, v.name]));
    expect(links(page).map((l) => l[1])).toEqual(["base", "step"]);
    expect(page).not.toMatch(/measured|draft/i);
    for (const v of variantsOf(tuned)) expect(page).toContain(v.title);
  });

  // Regression (the X5 check, 2026-12-08): the page listed the first game's variants for any build it served.
  it("lists the variants of the game it serves: a shell game's by its pack, one with none as itself", async () => {
    const stubDir = join(mkdtempSync(join(tmpdir(), "yard-play-stub-")), "shell", "dist", "stub");
    mkdirSync(stubDir, { recursive: true });
    writeFileSync(join(stubDir, "index.html"), "<!doctype html><title>Stub</title>");
    expect(gameOfDir(stubDir)).toBe("stub");
    expect(gameOfDir(site)).toBe("four-dollars");
    const stub = await playGameOf(gameOfDir(stubDir));
    expect(stub.name).toBe("Stub");
    const s = await startPlayServer({ dir: stubDir, logs, port: 0, host: "127.0.0.1", game: stub });
    try {
      const r = await fetch(s.url);
      const page = await r.text();
      expect(page).not.toContain("Four Dollars");
      if (stub.variants.length < 2) {
        // Nothing to choose: the game's own page, at `/` or at its one variant's address.
        expect(page).toContain("<title>Stub</title>");
        expect(new URL(r.url).search).toBe(stub.variants.length === 1 ? `?variant=${stub.variants[0]!.name}` : "");
      } else {
        expect(page).toContain("<title>Stub: play</title>");
        const links = [...page.matchAll(/<a class="v" href="([^"]+)"/g)].map((m) => m[1]);
        expect(links).toEqual(stub.variants.map((v) => `index.html?variant=${v.name}`));
      }
    } finally {
      await s.close();
    }
    const two = playPage({ name: "Bench", variants: [{ name: "a", title: "A", about: null }, { name: "b", title: "B", about: null }] });
    expect([...two.matchAll(/data-variant="([^"]+)"/g)].map((m) => m[1])).toEqual(["a", "b"]);
  }, 60_000);

  // Regression (the second game's first stop, 2026-12-11, ask T8-play-sparse): the server loaded a shell game's client to
  // list its variants, and the client imports its art, which the trunk's checkout did not hold; it failed to start. It
  // learns a game's name from its manifest and its variants from its pack, or from a play copy's own play.json.
  it("imports no client code, and serves a play copy by what its folder says", async () => {
    const root = join(import.meta.dirname, "..", "..", "..", "..");
    const g = moduleGraph(root, ["yard/tools/play-server/serve.ts"]);
    expect([...g.files].filter((f) => /packages\/shell\/(node|src)\/|games\/[^/]+\/client\/|packages\/client\//.test(f))).toEqual([]);
    expect(g.outside).toEqual([]);
    const copy = mkdtempSync(join(tmpdir(), "yard-play-stop-copy-"));
    // What a copy's folder says is read before anything of the game it is: its client is never loaded to learn it.
    writeFileSync(join(copy, "index.html"), "<!doctype html><title>Stub, played</title>");
    writeFileSync(join(copy, "save-format.json"), `${JSON.stringify({ game: "stub" })}\n`);
    writeFileSync(join(copy, "play.json"), `${JSON.stringify({ name: "Stub, played", variants: [{ name: "base", title: "As made", about: null, isDefault: true }] })}\n`);
    expect(copyGameOf(copy)?.variants.map((v) => v.name)).toEqual(["base"]);
    const s = await startPlayServer({ dir: copy, logs, port: 0, host: "127.0.0.1" });
    try {
      const r = await fetch(s.url);
      expect(new URL(r.url).search).toBe("?variant=base");
      expect(await r.text()).toContain("Stub, played");
    } finally {
      await s.close();
    }
  });

  // Regression (HL, 2026-12-10): a shell build copied to a folder of any other name was served as the first game, and
  // the banner said "opens Her Mark". The game is the one the build names beside its page (save-format.json).
  it("serves a copied shell build as the game its build names, and its banner says so", async () => {
    const copy = mkdtempSync(join(tmpdir(), "yard-play-copy-"));
    writeFileSync(join(copy, "index.html"), "<!doctype html><title></title>");
    writeFileSync(join(copy, "save-format.json"), `${JSON.stringify({ key: "yard.stub.save", storage: "yard.stub.", v: 2, game: "stub", schema: 1, contentHash: "", variants: {} })}\n`);
    expect(gameOfDir(copy)).toBe("stub");
    const stub = await playGameOf(gameOfDir(copy));
    expect(banner(stub, "http://127.0.0.1:1/", copy, logs)).toMatch(/^play server: http:\/\/127\.0\.0\.1:1\/ (opens Stub|lists Stub: )/);
    // The first game's title is its game.json's: "Harrow, 1931" since 2026-12-20 (it was "Her Mark").
    expect(banner(await playGameOf(gameOfDir(site)), "http://127.0.0.1:1/", site, logs)).toMatch(/ opens Harrow, 1931, /);
    const elsewhere = mkdtempSync(join(tmpdir(), "yard-play-other-"));
    writeFileSync(join(elsewhere, "save-format.json"), `${JSON.stringify({ game: "no-such-game" })}\n`);
    expect(() => gameOfDir(elsewhere)).toThrow(/names game 'no-such-game', which is not in this checkout/);
  }, 60_000);

  it("records a run with its variant, and the log replays under it", async () => {
    const xl = withNamedTuning(tuned, "step");
    let state = newRun(tuned, { seed: seed(4), difficulty: "hard", tuning: "step" });
    const runId = "r-server-variant-0001";
    const rec = RunRecorder.start(xl, { runId, playerId: "p-test-0001", who: { kind: "human" }, commit: null, startedAt: null, setup: { seed: 4, difficulty: "hard", coldOpen: state.run.coldOpen, tuning: "step" } }, state);
    for (let i = 0; i < 6; i++) {
      const l = legalActions(xl, state)[0]!;
      const s = step(xl, state, l.action);
      if (!s.ok) throw new Error("rejected");
      rec.commit(l.key, l.action, s.events, s.state, false);
      state = s.state;
    }
    rec.finish(state, null);
    expect((await post("runlog", JSON.stringify(rec.takeChunk()))).status).toBe(200);
    const log = parseRunLog(readFileSync(join(logs, `${runId}.jsonl`), "utf8"));
    expect(log.header.setup.tuning).toBe("step");
    const r = replayRunLog(tuned, log);
    expect(r.ok).toBe(true);
  });

  it("appends a run's chunks once each, under any subpath, sent twice and out of order", async () => {
    const { runId, chunks: cs } = chunks();
    for (const c of cs) expect((await post("runlog", JSON.stringify(c))).status).toBe(200);
    for (const c of [...cs].reverse()) {
      const r = await post("play/yard-noir/runlog", JSON.stringify(c));
      expect(await r.json()).toEqual({ ok: true, appended: 0 });
    }
    const log = parseRunLog(readFileSync(join(logs, `${runId}.jsonl`), "utf8"));
    expect(log.footer).not.toBeNull();
    expect(replayRunLog(noir, log).ok).toBe(true);
  });

  // Regression (ux look, 2026-12-06, defect 4): after a write cut short, the next append was glued to the torn line
  // and lost with it.
  it("after a torn line, the next lines start on their own, and the torn action sent again is appended whole", async () => {
    const { runId, chunks: cs } = chunks("r-server-torn-0001");
    expect((await post("runlog", JSON.stringify(cs[0]))).status).toBe(200);
    const file = join(logs, `${runId}.jsonl`);
    const second = JSON.stringify(cs[1]!.lines[0]);
    // A crash mid-write: half of the second chunk's first line, never answered.
    appendFileSync(file, second.slice(0, 30));
    for (const c of cs.slice(1)) expect((await post("runlog", JSON.stringify(c))).status).toBe(200);
    const r = readRunLog(readFileSync(file, "utf8"));
    expect(r.problems).toEqual([expect.stringMatching(/is not JSON/)]);
    expect(r.log.footer).not.toBeNull();
    expect(replayRunLog(noir, r.log).ok).toBe(true);
  });

  // Regression (ux look, 2026-12-06, defect 9): a body over the limit got a reset connection, which the client reads
  // as offline and sends again for ever, instead of the 413 it drops.
  it("answers a body over the limit with 413", async () => {
    const big = JSON.stringify({ runId: "r-server-big-0001", chunk: 0, lines: [], pad: "x".repeat(MAX_BODY + 10) });
    const r = await post("runlog", big);
    expect(r.status).toBe(413);
  });

  it("refuses what is not a chunk, a run id that is not a file name, and a GET", async () => {
    expect((await post("runlog", "{")).status).toBe(400);
    const bad = await post("runlog", JSON.stringify({ runId: "../../etc/passwd", chunk: 0, lines: [] }));
    expect(bad.status).toBe(400);
    expect((await fetch(new URL("runlog", server.url))).status).toBe(405);
  });
});
