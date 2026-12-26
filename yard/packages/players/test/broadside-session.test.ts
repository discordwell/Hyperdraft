// A run of PONDEROUS as a language model plays it (bin/broadside-session.ts, src/ship). Where the game's folder is not there, there is nothing to play.

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { testDir } from "../../tmp/src/test.ts";
import { splitCommands } from "../src/hold/play.ts";
import { read } from "../src/hold/words.ts";
import { inFight, openShip } from "../src/ship/game.ts";
import type { Run } from "../src/ship/game.ts";
import { shipPage } from "../src/ship/page-of.ts";
import { play, summarize } from "../src/ship/play.ts";
import { begun } from "../src/ship/store.ts";
import type { Line } from "../src/ship/store.ts";
import { tell } from "../src/ship/tell.ts";
import { offersOn } from "../src/ship/words.ts";
import { keepApart } from "./apart.ts";

const GAME = new URL("../../../games/broadside/", import.meta.url);
const root = testDir("yard-ship-");
keepApart();
/** The command with `args`: how it ended, and what it said. */
function ship(command: string, ...args: string[]): { readonly ok: boolean; readonly said: string } {
  const r = spawnSync("node", [fileURLToPath(new URL("../bin/broadside-session.ts", import.meta.url)), command, "--dir", join(root, "a"), ...args], { encoding: "utf8" });
  return { ok: r.status === 0, said: r.stdout + r.stderr };
}

describe.skipIf(!existsSync(new URL("content/run.ts", GAME)))("a model's run of PONDEROUS", () => {
  // Promise: whatever can be done has words of its own on the screen, and a run played in nothing but them comes to its end (2026-12-25).
  it("can be played to its end in the screen's words", async () => {
    const g = await openShip(), { pilots } = (await import(new URL("players/run.ts", GAME).href)) as { pilots: { looks(seed: number): (s: Run) => string } };
    // The quick player loses this one in the first act: a run through all three takes a minute and more, most of it his thinking.
    const seed = 4, choose = pilots.looks(seed), lines: Line[] = [], lost: string[] = [];
    let kept = begun(g.run.start(seed, "hard")), fights = 0;
    while (kept.run.place !== "end") {
      const offers = offersOn(g, kept), fighting = inFight(kept.run) !== null;
      // It thinks of a whole turn at once, and what it thought of last may be gone by then: it is asked again.
      let key: string;
      do key = choose(kept.run); while (!offers.some((o) => o.key === key));
      // Two orders with the same words get "(2)" behind the second, and then nobody can tell which is which.
      lost.push(...offers.filter((o) => / \(\d+\)$/.test(o.tail)).map((o) => `${o.key}: said as another is, ${o.words}`));
      const chosen = offers.find((o) => o.key === key)!;
      for (const o of [chosen, ...offers.filter((x) => x.listed)]) { const r = read(offers, o.words, false); if (!r.ok || r.offer.key !== o.key) lost.push(`${o.key}: ${o.words}`); }
      const done = play(g, kept, splitCommands(chosen.words), lines.length + 1);
      expect(done.lines.map((l) => l.key)).toEqual([key]);
      lines.push(...done.lines);
      kept = done.kept;
      if (fighting && inFight(kept.run) === null) fights++;
      // Each screen takes a moment, and those within one turn differ little: every turn's first, and every page between fights.
      if (!fighting || key === "end") expect([...done.lines.flatMap((l) => l.happened), tell(shipPage(g, kept))].join("\n")).not.toMatch(/undefined|NaN|\bnull\b|\[object/);
    }
    expect(lost).toEqual([]);
    expect(summarize(g, { game: "broadside", seed, difficulty: "hard", knows: "all" }, kept.run, lines.length, 0)).toMatchObject({ result: kept.run.end, encounters: { length: fights } });
  }, 120_000);

  // As with the games on our core (cli.test.ts): with the seed anybody can begin the same run beside it and see what comes (2026-12-25).
  it("leaves nothing in the player's folder, and says nothing, that tells what comes", () => {
    const said = [["new", "--seed", "424242", "--hard", "--game", "broadside", "--knows", "none"], ["show", "--all"], ["act", "1; Next stop: 1a; Then: 2a; Go"], ["act", "End turn"], ["act", "no such thing"], ["summary"]].map(([verb, ...rest]) => ship(verb!, ...rest));
    expect(said.map((x) => x.ok)).toEqual(said.map(() => true));
    // It was begun without the tools.
    for (const verb of ["look", "weigh"]) expect(ship(verb)).toMatchObject({ ok: false, said: expect.stringContaining("without look and weigh") as string });
    const dir = join(root, "a"), files = readdirSync(dir);
    expect(files.sort()).toEqual(["log.jsonl", "rejects.jsonl", "session.json"]);
    for (const text of [...said.map((x) => x.said), ...files.map((f) => readFileSync(join(dir, f), "utf8"))]) expect(text).not.toMatch(/424242|"seed"/);
  }, 60_000);
});
