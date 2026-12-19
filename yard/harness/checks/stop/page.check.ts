// A stop page's own gate (DESIGN 2.2: "the page's links resolve and the play copy serves"; harness unit HU, 2026-12-11).
// The owner plays first and reads second, by eye (BRIEF 5.4: "Oh yeah there are way too many words."), so the page's
// first screen is held to a screen's budget of words (LIMITS `stop.first-screen-words`, set from WORDS.md rules 5 and
// 6), every link of the page resolves inside it, and the stop's play copy (run/play-copy.ts) is on this machine and
// serves the game: the second game's first stop named a command that failed from the trunk's checkout, and said "No
// play copy is recorded for this stop" (ask T8-play-sparse).
//
// It reads the page the stage wrote (`runs/<game>/stops/<n>/index.html`) and the copy its record names, in the shared
// git folder of the repository that holds the run folder. A game with no client yet has no copy to serve: its stop plays
// the text game, and only the page is read.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Check, Fault, Verdict } from "../types.ts";
import { STAGES, stageOf } from "../../graph.ts";
import { LIMITS } from "../../targets.ts";
import { brokenLinks, firstScreenWords } from "../../stop/page.ts";
import { copyGameOf, playGameOf, startPlayServer } from "../../../tools/play-server/serve.ts";
import { gitTry, yardDir } from "../../run/lanes.ts";
import { hasClient, readCopy } from "../../run/play-copy.ts";
import type { StopNo } from "../../run/state.ts";

const ROW = "B5.4-stop-page";

/** The stop a page stage writes, or the latest stop the run folder holds a page of. */
function stopOf(runDir: string, stage: string | null | undefined): StopNo | null {
  if (stage) return (stageOf(stage).stop ?? null) as StopNo | null;
  for (const n of [3, 2, 1] as const) if (existsSync(join(runDir, "stops", `${n}`, "index.html"))) return n;
  return null;
}

/** The stage whose end builds a stop's copy: the one its page stage needs. */
const copyStageOf = (n: StopNo): string => STAGES.find((g) => g.stop === n)!.needs.find((x) => stageOf(x).lanes.length > 0) ?? "the stage before the stop";

/** The repository whose shared git folder holds the run folder's copies: the run folder's own, else the check's. */
function repoOf(runDir: string, root: string): string {
  for (const dir of [runDir, root]) {
    const r = gitTry(dir, ["rev-parse", "--show-toplevel"]);
    if (r.code === 0) return r.out.trim();
  }
  return root;
}

/** Whether the play server serves the copy's game: its first page, following where `/` sends. */
async function serves(dir: string, gameId: string): Promise<string | null> {
  const game = copyGameOf(dir) ?? (await playGameOf(gameId));
  const s = await startPlayServer({ dir, logs: join(dir, ".logs-unused"), port: 0, host: "127.0.0.1", game });
  try {
    const r = await fetch(s.url, { redirect: "follow" });
    const body = await r.text();
    return r.status === 200 && /<html|<!doctype/i.test(body) ? null : `the play server answered ${r.status} at ${new URL(r.url).pathname}`;
  } catch (e) {
    return `the play server did not answer: ${e instanceof Error ? e.message : String(e)}`;
  } finally {
    await s.close();
  }
}

const check: Check = {
  id: "stop.page",
  rows: [ROW],
  level: "data",
  cls: "gate",
  holds: { stage: true, for: "screen-loads", why: "the stop's play copy does not serve", only: ["stop.no-copy", "stop.copy"] },
  stages: ["T8", "J2", "F8"],
  plants: ["stop.wordy-first-screen", "stop.copy-gone", "stop.link-out"],
  async run(_game, ctx): Promise<Verdict> {
    const runDir = join(ctx.runs ?? join(ctx.root, "runs"), ctx.gameId);
    const n = stopOf(runDir, ctx.stage);
    const verdict = (faults: readonly Fault[], examined: number, evidence: string): Verdict => ({ check: check.id, state: faults.length === 0 ? "pass" : "fail", examined, stamp: ctx.stamp, faults, evidence });
    const page = n === null ? null : join(runDir, "stops", `${n}`, "index.html");
    if (page === null || !existsSync(page)) return verdict([{ code: "stop.no-page", path: page ?? runDir, message: "no stop page is written", row: ROW, fix: "the page stage writes it (`pnpm yard advance`)" }], 0, "no page");
    const html = readFileSync(page, "utf8");
    const faults: Fault[] = [];
    for (const l of brokenLinks(html)) faults.push({ code: "stop.link", path: l, message: "a link that does not resolve inside the page", row: ROW, fix: "link only to the page's own parts; name an address as text" });
    const words = firstScreenWords(html);
    const budget = LIMITS["stop.first-screen-words"].value;
    if (words > budget) faults.push({ code: "stop.first-screen-words", path: page, message: `the first screen holds ${words} words, over the ${budget} its screen holds`, row: ROW, fix: "leave lines to the folds below it (harness/stop/page.ts fitFirst); never cut a sentence short" });
    let copyLine = "no client yet: the stop plays the text game";
    // A recorded copy is read whatever the trunk holds: a rework may have taken the client off it (LN386).
    const copy = readCopy(runDir, n!);
    if (copy !== null || hasClient(join(ctx.root, ".."), ctx.gameId)) {
      const remake = `\`pnpm yard stage copy ${copy?.stage ?? copyStageOf(n!)} --game ${ctx.gameId}\` builds it again in its lane`;
      if (copy === null) faults.push({ code: "stop.no-copy", path: join(runDir, "stops", `${n}`, "copy.json"), message: `no play copy is recorded for stop ${n}`, row: ROW, fix: remake });
      else {
        const dir = join(yardDir(repoOf(runDir, ctx.root)), copy.folder);
        const why = existsSync(join(dir, "index.html")) ? await serves(dir, ctx.gameId) : `stop ${n}'s play copy (built at ${copy.commit.slice(0, 12)}) is not on this machine`;
        if (why !== null) faults.push({ code: "stop.copy", path: copy.folder, message: why, row: ROW, fix: remake });
        copyLine = why ?? `the play copy built at ${copy.commit.slice(0, 12)} serves`;
      }
    }
    return verdict(faults, 1, `stop ${n}: the first screen holds ${words} words of ${budget}; ${brokenLinks(html).length} links out; ${copyLine}`);
  },
};

export default check;
