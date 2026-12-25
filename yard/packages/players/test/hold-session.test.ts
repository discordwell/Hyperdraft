// A run of HOLD FAST as a language model plays it (bin/hold-session.ts, src/hold). The game's folder lies on its lead's branch: where
// it is not there, there is nothing to play.

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { testDir } from "../../tmp/src/test.ts";
import { inFight, openHold } from "../src/hold/game.ts";
import type { RunState } from "../src/hold/game.ts";
import { play, splitCommands, summarize } from "../src/hold/play.ts";
import { holdPage } from "../src/hold/page-of.ts";
import type { Line } from "../src/hold/store.ts";
import { tell } from "../src/hold/tell.ts";
import { look } from "../src/hold/tools.ts";
import { offersOn, read } from "../src/hold/words.ts";
import { keepApart } from "./apart.ts";

const GAME = new URL("../../../games/viviston/", import.meta.url);
const root = testDir("yard-hold-");
keepApart();
/** The command with `args`: how it ended, and what it said. */
function hold(command: string, run: string, ...args: string[]): { readonly ok: boolean; readonly said: string } {
  const r = spawnSync("node", [fileURLToPath(new URL("../bin/hold-session.ts", import.meta.url)), command, "--dir", join(root, run), ...args], { encoding: "utf8" });
  return { ok: r.status === 0, said: r.stdout + r.stderr };
}

describe.skipIf(!existsSync(new URL("fight/engine.ts", GAME)))("a model's run of HOLD FAST", () => {
  // Promise: whatever can be done has words of its own on the screen, and a run played in nothing but them comes to its end (2026-12-25).
  it("can be played to its end in the screen's words", async () => {
    const h = await openHold(), { pilot } = (await import(new URL("players/run.ts", GAME).href)) as { pilot(p: undefined, id: string, seed: number): (s: RunState) => string };
    const seed = 13, meta = { game: "viviston", seed, difficulty: "hard", knows: "page" } as const, choose = pilot(undefined, "QUICK", seed), lines: Line[] = [], lost: string[] = [];
    let s = h.run.newRun(meta), fights = 0;
    while (h.run.ended(s) === null) {
      const offers = offersOn(h, s), key = choose(s), words = offers.find((o) => o.key === key)!.words;
      for (const o of offers) { const r = read(offers, o.words, false); if (!r.ok || r.offer.key !== o.key) lost.push(`${o.key}: ${o.words}`); }
      // A look can be had at every step: at those of the first fight, and at each that has only the end of a won fight before it.
      const f = inFight(s);
      if (f !== null && (fights === 0 || h.book.door.won(f))) expect((await look(h, s, [words])).join("\n")).toContain(words);
      const done = play(h, { meta, lines, state: s }, splitCommands(words));
      expect(done.lines.map((l) => l.key)).toEqual([key]);
      // The last ship but one leaves its place to the last one in the same step.
      if (f !== null && (inFight(done.state) === null || done.state.place.group !== s.place.group)) fights++;
      lines.push(...done.lines);
      s = done.state;
      expect([...done.lines.flatMap((l) => l.happened), tell(holdPage(h, s, { cost: () => ({ blood: 1 }) }))].join("\n")).not.toMatch(/undefined|NaN|\[object/);
    }
    expect(lost).toEqual([]);
    expect(summarize(h, meta, lines, 0)).toMatchObject({ result: h.run.ended(s), fights: { length: fights } });
  }, 120_000);

  // Promise: whatever the page takes back, the session does, and an undone step is no part of the run (reported 2026-12-25: a wrong throw stood).
  it("takes back what was done last, as the page's Undo does, and not the end of a turn", () => {
    hold("new", "c", "--seed", "13", "--hard", "--knows", "page");
    const lines = (): Line[] => readFileSync(join(root, "c", "log.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l) as Line);
    for (let i = 0; i < 9 && !hold("show", "c").said.includes("Your hands ("); i++) hold("act", "c", "1");
    const before = hold("show", "c").said, stood = lines().length;
    const grabbed = hold("act", "c", "1").said, words = lines().at(-1)!.words;
    expect(grabbed).toContain(`"undo" takes back "${words}"`);
    hold("act", "c", "undo");
    const rest = (screen: string): string => screen.replace(/^After line \d+ of the log\./, "");
    expect(rest(hold("show", "c").said)).toBe(rest(before));
    expect(lines()).toHaveLength(stood + 2);
    hold("act", "c", "End the turn");
    expect(hold("act", "c", "undo").said).toContain("Not done");
    expect(JSON.parse(hold("summary", "c").said)).toMatchObject({ fights: [{ turns: 2, result: "in progress" }] });
  }, 60_000);

  // As with the games on our core (cli.test.ts): with the seed anybody can begin the same run beside it and see what comes (2026-12-25).
  it("leaves nothing in the player's folder, and says nothing, that tells what comes", () => {
    const said = [["new", "--seed", "424242", "--hard", "--knows", "page"], ["show", "--all"], ["act", "1; End the turn"], ["act", "no such thing"], ["look"], ["summary"]].map(([verb, ...rest]) => hold(verb!, "a", ...rest));
    expect(said.map((x) => x.ok)).toEqual(said.map(() => true));
    const dir = join(root, "a"), files = readdirSync(dir);
    expect(files.sort()).toEqual(["log.jsonl", "rejects.jsonl", "session.json"]);
    for (const text of [...said.map((x) => x.said), ...files.map((f) => readFileSync(join(dir, f), "utf8"))]) expect(text).not.toMatch(/424242|"deck"/);
  }, 60_000);

  // Promise: half of the runs are played without the two tools, and there they answer nothing (2026-12-25).
  it("refuses look and weigh to a run that is played without them", () => {
    hold("new", "b", "--seed", "5", "--hard", "--knows", "none");
    for (const verb of ["look", "weigh"]) expect(hold(verb, "b")).toMatchObject({ ok: false, said: expect.stringContaining("without look and weigh") });
  }, 60_000);
});
