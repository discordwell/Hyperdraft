// The record a played run leaves behind. The page sends it to the site's run store, and what was played can be played
// again from it.

import { readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { readRunLog } from "../../../packages/protocol/src/index.ts";
import { replayShellRun } from "../../../packages/shell/node/replay.ts";
import type { Difficulty } from "../../../packages/shell/src/game.ts";
import { namespaceOf, openEnvelope } from "../../../packages/shell/src/game.ts";
import { RunLogBox } from "../../../packages/shell/src/session/runlog.ts";
import { memoryStore, readSlot } from "../../../packages/shell/src/session/save.ts";
import { expectOf, Session } from "../../../packages/shell/src/session/session.ts";
import { testDir } from "../../../packages/tmp/src/test.ts";
import { Hosted, LIMITS, notABrowsersLine, notAPerson } from "../../../tools/play-server/hosted.ts";
import type { Shape } from "../client/engine.ts";
import { engine } from "../client/engine.ts";
import type { Profile } from "../client/streak.ts";
import { profiles } from "../client/streak.ts";
import { book } from "../content/game.ts";
import { pilot } from "../players/run.ts";
import type { State } from "../fight/types.ts";
import type { RunState } from "../rules/types.ts";

const game = { id: "viviston", ns: namespaceOf("viviston"), engine };
const NOW = Date.UTC(2026, 11, 22, 15, 0, 0);
const dirs: string[] = [];
afterAll(() => { for (const d of dirs) rmSync(d, { recursive: true, force: true }); });

/** A run begun with this profile, and all its page sends from now on. */
function begin(seed: number, difficulty: Difficulty, profile: Profile, variant: string | null = null) {
  const store = memoryStore(), sent: string[] = [];
  let ids = 0;
  const transport = { post: (_url: string, body: string) => { sent.push(body); return Promise.resolve(200); }, beacon: (_url: string, body: string) => { sent.push(body); return true; } };
  const box = new RunLogBox({ ns: game.ns, storage: store, url: "http://play.test/runlog", transport, commit: "abc12345", now: () => NOW, randomId: () => `0000-test-${String(++ids).padStart(4, "0")}`, enabled: true });
  const s = Session.newRun<Shape>(game, { seed, difficulty, variant }, { mode: "run", store, profile, runlog: box, client: { speed: "normal", input: "mouse", width: 1728, height: 934, dpr: 2 } });
  const slot = () => { const it = readSlot<Shape>(store, { game: game.ns, schema: engine.schema, contentHash: engine.contentHash }); if (it.kind !== "ok") throw new Error(it.kind); return it.envelope; }, state = (): RunState => slot().state;
  return { s, box, sent, state, slot };
}

describe("the record of a run", () => {
  const { fresh } = profiles;
  const wonOnce = profiles.afterRun(profiles.started(fresh, { difficulty: "hard" }), { difficulty: "hard" }, "won");
  const givenUp = profiles.started(profiles.started(wonOnce, { difficulty: "hard" }), { difficulty: "regular" });

  // Regression (the owner's local agent, 2026-12-22): the store refused every run of this game, "the header holds an
  // object no browser sends (setup.profile)", because the wins in a row were kept as an object inside the profile.
  it.each([["the first ever", fresh], ["one after a won run", wonOnce], ["one after a run given up", givenUp]] as const)("begins with a header the site's store takes: %s", (_what, profile) => {
    const [head] = begin(5, "hard", profile).s.recordLines() ?? [];
    if (head?.t !== "head") throw new Error("no header");
    expect(head.setup.profile).toEqual(profile);
    expect(notAPerson(head as Parameters<typeof notAPerson>[0])).toBeNull();
  });

  it.each([["the usual one", null, []], ["one that sets out another way", "wounds", ["nip", "takeThis", "cork"]]] as const)("is taken by the store line for line, to the end, and plays again as it was played: %s", async (_what, variant, more) => {
    const { s, box, sent, state } = begin(7, "hard", wonOnce, variant);
    expect(state().deck.map((c) => c.id)).toEqual([...book.starter, ...more]);
    const next = pilot();
    while (s.legal().length > 0) expect(s.act(next(state())).ok).toBe(true);
    await box.flush();
    for (const l of s.recordLines() ?? []) if (l.t !== "head") expect(notABrowsersLine(l as Parameters<typeof notABrowsersLine>[0])).toBeNull();

    const dir = testDir("yard-viviston-record-");
    dirs.push(dir);
    const store = await Hosted.open(dir, { ...LIMITS, burst: 1e6 }, { now: () => NOW, free: () => Promise.resolve(1e12), secret: () => Buffer.from("secret") });
    expect(sent.length).toBeGreaterThan(0);
    for (const body of sent) expect(await store.take({ method: "POST", path: "/roguelike/x/runlog", forwardedFor: "203.0.113.7", body })).toMatchObject({ status: 200 });

    const { runId } = JSON.parse(sent[0]!) as { runId: string };
    const { log } = readRunLog(readFileSync(join(dir, "runlogs", `${runId}.jsonl`), "utf8"));
    const r = replayShellRun(game, log, null);
    if (!r.ok) throw new Error(r.refusal.reason);
    expect(engine.observe(r.run.final)).toEqual(s.obs());
  });

  it("plays again with acts that were taken back by themselves or done elsewhere, and goes on from its save with UNDO", () => {
    const { s, state, slot } = begin(7, "regular", fresh), next = pilot(), turns = new Set<string>(), did = { back: 0, elsewhere: 0 };
    while (s.legal().length > 0 && (did.back < 3 || did.elsewhere < 3)) {
      expect(s.act(next(state())).ok).toBe(true);
      const { place, day } = state(), since = place.at === "fight" ? place.since : undefined, first = since?.acts.find((key) => key.startsWith("grab:")), turn = place.at === "fight" ? `${day} ${(place.fight as State).turn}` : "";
      if (place.at !== "fight" || since === undefined || since.acts.length < 2 || first === undefined || turns.has(turn)) continue;
      turns.add(turn);
      const [, hand = "", on = ""] = first.split(":"), before = s.obs(), others = did.elsewhere <= did.back ? (place.fight as State).foes.filter((f) => f.id !== on).map((f) => `f:back:${hand}:grab:${hand}:${f.id}`) : [];
      const key = [...others, `f:back:${hand}`].find((k) => s.act(k).ok);
      if (key === undefined) continue;
      did[key === `f:back:${hand}` ? "back" : "elsewhere"]++;
      // Regression (2026-12-24): opened by the next build, a turn had lost its UNDO, and nothing of it could be taken back.
      for (const contentHash of [slot().contentHash, "another build"]) {
        const it = openEnvelope<Shape>(JSON.stringify({ ...slot(), contentHash }), expectOf(game)); if (it.kind !== "ok") throw new Error(it.kind);
        const again = Session.resume<Shape>(game, it.envelope, { store: null });
        expect(again.obs()).toEqual(s.obs());
        expect(again.undoDepth()).toBe(s.undoDepth());
        if (again.undoDepth() > 0) { expect(again.undo()).toBe(true); expect(again.obs()).toEqual(before); }
      }
    }
    expect([did.back >= 3, did.elsewhere >= 3]).toEqual([true, true]);
    const r = replayShellRun(game, readRunLog((s.recordLines() ?? []).map((l) => JSON.stringify(l)).join("\n")).log, null);
    if (!r.ok) throw new Error(r.refusal.reason);
    expect(engine.observe(r.run.final)).toEqual(s.obs());
  });
});

describe("the wins in a row", () => {
  const { fresh, started, afterRun, parse, refused } = profiles;
  const play = (p: Profile, difficulty: Difficulty, how: "won" | "lost"): Profile => afterRun(started(p, { difficulty }), { difficulty }, how);

  it("grow with a won run, end with a lost one or one given up, and each difficulty has its own", () => {
    const two = play(play(fresh, "hard", "won"), "hard", "won");
    expect(two).toMatchObject({ runs: 2, won: 2, nowHard: 2, bestHard: 2, nowRegular: 0 });
    expect(play(two, "hard", "lost")).toMatchObject({ runs: 3, won: 2, nowHard: 0, bestHard: 2 });
    expect(started(started(two, { difficulty: "hard" }), { difficulty: "regular" })).toMatchObject({ nowHard: 0, bestHard: 2, on: "regular" });
    expect(started(refused(started(two, { difficulty: "hard" })), { difficulty: "hard" })).toMatchObject({ nowHard: 2 });
  });

  it("know nothing of a run that sets out another way, begun, won or lost, nor of the one it took the place of", () => {
    const two = play(play(fresh, "hard", "won"), "hard", "won"), toy = { difficulty: "hard", start: "wounds" } as const;
    const begun = started(started(two, { difficulty: "hard" }), toy);
    for (const p of [afterRun(begun, toy, "won"), afterRun(begun, toy, "lost"), begun]) expect(p).toEqual(two);
  });

  it("are read back as they were written, and as none from anything else", () => {
    const p = play(fresh, "regular", "won");
    expect(parse(JSON.parse(JSON.stringify(p)))).toEqual(p);
    for (const raw of [null, 3, "x", [], { runs: -1, on: "nightmare", rows: { hard: { now: 4, best: 4 } } }]) expect(parse(raw)).toEqual(fresh);
  });
});
