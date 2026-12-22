// The text a player reads (BUILD.md X3: "The first game renders byte-equal text"). X3 proved it once, over every trace
// item, with a tool kept outside the repository, and no standing check read the text: wave 4a's integrator planted a
// sentence that names a won fight in the chassis's words ("Fight won" where the first game says "Case closed") and all
// 3,516 fast tests passed.
//
// Two checks. Every text of a few runs of two small test games is held as recorded, so a sentence that changes is seen.
// Until 2026-12-22 the record was of the first game's own runs, and each new card or fight of it made the record false.
// The test games' content stands still, and a random player walks them, so no change to a game or a bot touches it. When
// the text code or the rules change on purpose, record it again:
//
//   node_modules/.bin/vitest run --project game packages/sim/test/text-digest.test.ts -u
//
// And the first game never says a phrase of the chassis's where it has its own.

import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { noir, noirWords } from "@yard/content-noir";
import type { Difficulty, Game } from "@yard/core";
import { CHASSIS_WORDS } from "@yard/core";
import { probeFive } from "../../content-probe/src/index.ts";
import { rand, randomPolicy } from "../src/index.ts";
import { readAloud } from "../src/text-digest.ts";
import { herdGame } from "./contract/herd.ts";

/** Every text a random player reads in a run, by a hero with the health to live through it. */
function walk(game: Game, runSeed: number, difficulty: Difficulty, actions: number): { readonly text: string; readonly end: string } {
  const hardy: Game = { ...game, content: { ...game.content, economy: { ...game.content.economy, maxHp: 2000 } } };
  const texts: string[] = [];
  const play = readAloud((t) => void texts.push(t));
  const r = rand(runSeed);
  let state = play.newRun(hardy, runSeed, difficulty);
  let obs = play.observe(hardy, state);
  let n = 0;
  for (; n < actions && obs.screen.view !== "over"; n++) {
    state = play.step(hardy, state, randomPolicy(r, obs.legal).action).state;
    obs = play.observe(hardy, state);
  }
  return { text: texts.join(""), end: `${obs.screen.view} act ${obs.run.act} day ${obs.run.day} actions ${n}` };
}

describe("the text a player reads", () => {
  it("is as recorded in two test games: every screen in full and in brief, every note shown, every line of narration", async () => {
    const lines = ([["probe", probeFive], ["herd", herdGame]] as const).flatMap(([name, game]) =>
      ([[1, "regular"], [2, "hard"], [3, "regular"]] as const).map(([seed, difficulty]) => {
        const { text, end } = walk(game, seed, difficulty, 600);
        return `${name} ${difficulty} ${seed}: ${end} text ${createHash("sha256").update(text).digest("hex").slice(0, 24)} chars ${text.length}`;
      }),
    );
    // Whole runs, or the record would hold only their first screens.
    for (const l of lines) expect(l).toMatch(/: over act \d+ day ([5-9]|1\d) /);
    await expect(`# Recorded by text-digest.test.ts, whose head says how to record it again.\n${lines.join("\n")}\n`).toMatchFileSnapshot("text/digest.txt");
  });
});

describe("the first game's text", () => {
  const { text } = walk(noir, 1, "regular", 400);
  /** The chassis's phrases the first game says otherwise: those of more than one word, since "fight" or "win" is anybody's. */
  const phrases = (Object.entries(CHASSIS_WORDS) as [keyof typeof noirWords, unknown][])
    .filter(([k, v]) => typeof v === "string" && v.includes(" ") && noirWords[k] !== undefined && noirWords[k] !== v)
    .map(([, v]) => v as string);

  it("says none of the chassis's phrases where it has its own", () => {
    expect(phrases).toContain(CHASSIS_WORDS.fightWon);
    expect(phrases.filter((p) => text.includes(p))).toEqual([]);
  });

  it("is read through the game's words: the same play with the chassis's phrase for a won fight says that phrase", () => {
    expect(text).toContain(noirWords.fightWon);
    const { fightWon, fightPassed } = CHASSIS_WORDS;
    const chassis = walk({ ...noir, words: { ...noirWords, fightWon, fightPassed } }, 1, "regular", 400).text;
    expect(chassis).toContain(fightWon);
    expect(chassis).not.toContain(noirWords.fightWon);
  });
});
