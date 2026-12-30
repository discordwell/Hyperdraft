// A run of MAKE THEM WORK! as a language model plays it (bin/make-them-work-session.ts, src/mtw). Where the game's folder is not there, there is nothing to play.

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { testDir } from "../../tmp/src/test.ts";
import { fightOf, openGame } from "../src/mtw/game.ts";
import type { Mtw, RunState } from "../src/mtw/game.ts";
import { mtwPage, triedPage } from "../src/mtw/page-of.ts";
import type { FightPage } from "../src/mtw/page.ts";
import { play, summarize } from "../src/mtw/play.ts";
import { startOf, stateOf } from "../src/mtw/store.ts";
import type { Way } from "../src/mtw/store.ts";
import { tell } from "../src/mtw/tell.ts";
import { offersOn, readOf } from "../src/mtw/words.ts";
import { keepApart } from "./apart.ts";

const GAME = new URL("../../../games/make-them-work/", import.meta.url);
const root = testDir("yard-mtw-");
keepApart();
type Player = (s: RunState) => string;
const ended = (g: Mtw, way: Way): unknown => g.content.game.rules.ended(stateOf(way));
const from = (g: Mtw, seed: number): Way => startOf(g, { game: "make-them-work", seed, difficulty: "hard" });
const player = async (seed: number): Promise<Player> => ((await import(new URL("players/run.ts", GAME).href)) as { pilots: { looks(seed: number): Player } }).pilots.looks(seed);
/** The same page over another truth: other luck, and in a fight another order of the pile. */
function twin(s: RunState): RunState {
  const t = structuredClone(s) as any, { fight } = t.place;
  t.dice.seed += 99;
  if (fight != null) { fight.rng ^= 0x5a5a5a; fight.draw.reverse(); }
  return t;
}
/** The command with `args`: how it ended, and what it said. */
function mtw(command: string, run: string, ...args: string[]): { readonly ok: boolean; readonly said: string; readonly out: string } {
  const r = spawnSync("node", [fileURLToPath(new URL("../bin/make-them-work-session.ts", import.meta.url)), command, "--dir", join(root, run), ...args], { encoding: "utf8" });
  return { ok: r.status === 0, said: r.stdout + r.stderr, out: r.stdout };
}

describe.skipIf(!existsSync(new URL("fight/door.ts", GAME)))("a model's run of MAKE THEM WORK!", () => {
  // Promises (2026-12-30): all that can be done is understood by its words, by its id and, where the screen has a number for it, by that; what an act and a turn's end are said to come to is what comes;
  // and the screen gives away nothing that the page hides. The program that plays has two acts' rooms behind it by then.
  it("is played to its end in the screen's words, and what was foretold comes", async () => {
    const g = await openGame(), choose = await player(12), lost: string[] = [], other: string[] = [];
    let way = from(g, 12), line = 0;
    while (ended(g, way) === null) {
      const s = stateOf(way), offers = offersOn(g, way), key = choose(s), mine = offers.find((o) => o.key === key)!, listed = offers.filter((o) => o.listed), f = fightOf(g, s);
      for (const o of offers) for (const [typed, first] of [[o.words, false], [o.id, false], ...(o.listed ? [[String(listed.indexOf(o) + 1), true] as const] : [])] as const) { const r = readOf(offers, typed, first); if (!r.ok || r.offer.key !== o.key) lost.push(`${o.key}: ${typed}`); }
      const text = tell(mtwPage(g, way));
      // With the way there left out of it, for the twin has none: UNDO is the last of the list.
      if (line % 5 === 0) { const its = text.split("\n").filter((x) => !/ Undo \(/.test(x)); expect(tell(mtwPage(g, { difficulty: "hard", start: twin(s), steps: [] })).split("\n")).toEqual(its); }
      const ends = mine.kind === "end" || mine.kind === "overtime", tried = f === null ? null : triedPage(g, f, mine).tried, said = mine.kind === "overtime" ? tried?.night : tried?.end;
      const done = play(g, way, [mine.words], ++line);
      expect(done.lines.map((l) => l.key)).toEqual([key]);
      way = done.way;
      const at = mtwPage(g, way).at as FightPage, is = fightOf(g, stateOf(way));
      if (said !== undefined && is !== null && is.over === null && tried!.draws === undefined) {
        if (ends) { if (Number((said.costs ?? "0").replace(/[^\d]/g, "")) !== f!.patience - is.patience) other.push(`${mine.words}: ${said.costs}, and it was ${f!.patience} to ${is.patience}`); }
        else if (JSON.stringify(at.end) !== JSON.stringify(said)) other.push(`${mine.words}: ${JSON.stringify(said)}`);
      }
      const happened = done.lines.flatMap((l) => l.happened).join("\n");
      expect(`${happened}\n${text}`).not.toMatch(/undefined|NaN|\[object/);
      // Whoever is in what is told has a name.
      expect(happened).not.toContain("somebody");
    }
    expect(lost).toEqual([]);
    expect(other).toEqual([]);
    expect(summarize(g, way, line, 0).result).toBe(ended(g, way));
  }, 180_000);

  // Promises: a saved run opens, a refusal does nothing and says why, UNDO takes one thing back, and the folder of whoever plays holds nothing that tells what comes.
  it("goes on from a saved run through the command line", async () => {
    const g = await openGame(), choose = await player(7);
    let way = from(g, 7);
    while (fightOf(g, stateOf(way)) === null) way = play(g, way, [offersOn(g, way).find((o) => o.key === choose(stateOf(way)))!.id], 1).way;
    const file = join(root, "saved.json");
    writeFileSync(file, JSON.stringify({ "a fight": stateOf(way), "the first page": stateOf(from(g, 7)) }));
    expect(mtw("open", "none", file)).toMatchObject({ ok: false, said: expect.stringContaining("a fight, the first page") });
    expect(mtw("open", "run", file, "a fight").ok).toBe(true);
    const page = JSON.parse(mtw("show", "run", "--json").out) as { acts: { id: string; says: string; kind: string; card?: string; tried?: object }[] }, card = page.acts.find((a) => a.kind === "card" && a.tried !== undefined && !("draws" in a.tried))!;
    expect(mtw("try", "run", card.says)).toMatchObject({ ok: true, said: expect.stringContaining("Nothing is done yet") });
    const did = mtw("act", "run", `${card.says}; dance; end turn`);
    expect(did.said).toMatch(/Not done, "dance": .*"end turn"/);
    // Two things are done, and one of them is taken back.
    const day = (): unknown => JSON.parse(mtw("show", "run", "--json").out).at, before = day();
    expect(before).not.toEqual(JSON.parse(JSON.stringify(mtwPage(g, way).at)));
    expect(mtw("act", "run", page.acts.find((a) => a.kind === "sit")!.says).ok).toBe(true);
    expect(day()).not.toEqual(before);
    expect(mtw("act", "run", "undo").ok).toBe(true);
    expect(day()).toEqual(before);
    const ends = mtw("act", "run", "end turn").out;
    for (const part of ["Your row", "Theirs", "Day 2", "In all"]) expect(ends).toContain(`> ${part}`);
    expect(mtw("act", "run", "undo").said).toMatch(/^Not done, "undo"/m);
    expect(JSON.parse(mtw("summary", "run").out)).toMatchObject({ result: "in progress", lines: 4, rejected: 2, fights: [{ days: 2 }] });
    for (const name of readdirSync(join(root, "run"))) expect(readFileSync(join(root, "run", name), "utf8")).not.toMatch(/"seed"|"dice"|"rng"/);
  }, 60_000);
});
