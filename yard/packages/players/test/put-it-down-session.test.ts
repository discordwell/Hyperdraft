// A run of PUT IT DOWN as a language model plays it (bin/put-it-down-session.ts, src/pid). The game's folder lies on its lead's branch: where
// it is not there, there is nothing to play.

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { testDir } from "../../tmp/src/test.ts";
import { splitCommands } from "../src/hold/play.ts";
import { read } from "../src/hold/words.ts";
import { inFight, newRun, openPid } from "../src/pid/game.ts";
import type { RunState } from "../src/pid/game.ts";
import { play, summarize } from "../src/pid/play.ts";
import { screenOf } from "../src/pid/screen.ts";
import { stateOf } from "../src/pid/store.ts";
import type { Way } from "../src/pid/store.ts";
import { offersOn } from "../src/pid/words.ts";
import { keepApart } from "./apart.ts";

const GAME = new URL("../../../games/put-it-down/", import.meta.url);
const root = testDir("yard-pid-");
keepApart();
/** The command with `args`: how it ended, and what it said. */
function pid(command: string, run: string, ...args: string[]): { readonly ok: boolean; readonly said: string } {
  const r = spawnSync("node", [fileURLToPath(new URL("../bin/put-it-down-session.ts", import.meta.url)), command, "--dir", join(root, run), ...args], { encoding: "utf8" });
  return { ok: r.status === 0, said: r.stdout + r.stderr };
}

describe.skipIf(!existsSync(new URL("fight/door.ts", GAME)))("a model's run of PUT IT DOWN", () => {
  // Promise: whatever can be done has words of its own on the screen, and a run played in nothing but them comes to its end (2026-12-25).
  // The quick player seldom comes as far as the lift, so he plays from its door too, once for each of its two ways.
  it.each(["the street", "lift", "step"])("can be played to its end in the screen's words, from %s", async (from) => {
    const p = await openPid(), seed = 8, { crew } = (await import(new URL("players/run.ts", GAME).href)) as { crew: { looks(seed: number): (s: RunState) => string } };
    const { engine } = (await import(new URL("client/engine.ts", GAME).href)) as { engine: { starts: Readonly<Record<string, (seed: number) => RunState>> } };
    const choose = crew.looks(seed), lost: string[] = [];
    let way: Way = { difficulty: "hard", start: engine.starts[from]?.(seed) ?? newRun(p, { seed, difficulty: "hard" }), steps: [] }, line = 0, fights = 0;
    while (p.run.ended(stateOf(way)) === null) {
      const s = stateOf(way), offers = offersOn(p, way), key = choose(s), words = offers.find((o) => o.key === key)!.words;
      for (const o of offers) { const r = read(offers, o.words, false); if (!r.ok || r.offer.key !== o.key) lost.push(`${o.key}: ${o.words}`); }
      const done = play(p, way, splitCommands(words), line + 1);
      expect(done.lines.map((l) => l.key)).toEqual([key]);
      if (inFight(p, s) !== null && inFight(p, stateOf(done.way)) === null) fights++;
      line += done.lines.length;
      way = done.way;
      expect([...done.lines.flatMap((l) => l.happened), screenOf(p, way, line % 20 === 0)].join("\n")).not.toMatch(/undefined|NaN|\[object/);
    }
    expect(lost).toEqual([]);
    expect(summarize(p, way, line, 0)).toMatchObject({ result: p.run.ended(stateOf(way)), encounters: { length: fights } });
  }, 120_000);

  // Promise: UNDO is the page's: on Hard it takes back whatever showed nothing hidden, and the run goes on from its log as if it had not been (2026-12-25).
  it("takes back a pull and no turn's end", () => {
    pid("new", "back", "--seed", "9", "--hard");
    pid("act", "back", "1");
    const screen = (said: string): string => said.slice(said.indexOf("A fight:")), before = screen(pid("show", "back").said);
    expect(screen(pid("act", "back", "her end to 3; undo").said)).toBe(before);
    expect(pid("act", "back", "end the turn; undo").said).toContain('Stopped after "end the turn"');
    expect(pid("act", "back", "undo").said).toContain('Not done, "undo"');
  }, 60_000);

  // As with the games on our core (cli.test.ts): with the seed anybody can begin the same run beside it and see what comes (2026-12-25).
  it("leaves nothing in the player's folder, and says nothing, that tells what comes", () => {
    const said = [["new", "--seed", "424242", "--hard", "--knows", "none"], ["show", "--all"], ["act", "1; End the turn"], ["act", "no such thing"], ["summary"]].map(([verb, ...rest]) => pid(verb!, "a", ...rest));
    expect(said.map((x) => x.ok)).toEqual(said.map(() => true));
    const dir = join(root, "a"), files = readdirSync(dir);
    expect(files.sort()).toEqual(["log.jsonl", "rejects.jsonl", "session.json"]);
    for (const text of [...said.map((x) => x.said), ...files.map((f) => readFileSync(join(dir, f), "utf8"))]) expect(text).not.toMatch(/424242|"dice"/);
  }, 60_000);
});
