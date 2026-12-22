// The text a player reads (BUILD.md X3: "The first game renders byte-equal text"). X3 proved it once, over every trace
// item, with a tool kept outside the repository, and no standing check read the text: wave 4a's integrator planted a
// sentence that names a won fight in the chassis's words ("Fight won" where the first game says "Case closed") and all
// 3,516 fast tests passed.
//
// Two checks. Every text of nine whole runs is held as recorded, so a sentence that changes is seen: three runs each of
// two small test games, and three of the first game as frozen in fixtures/, each into its third act. Until 2026-12-22
// the record was of the live first game, and each new card or fight of it made the record false. These contents stand
// still, and the players here read nothing but the actions offered, so no change to a game or a bot touches it. When the
// text code or the rules change on purpose, record it again:
//
//   node_modules/.bin/vitest run --project game packages/sim/test/text-digest.test.ts -u
//
// Not held, since no run here comes to it: a map, a hub's places, settings, a scene, people who owe you a favor, a card
// pair, a relic a fight gives at random. Such a sentence is its own game's tests' to hold.
//
// And the first game never says a phrase of the chassis's where it has its own.

import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { noir, noirWords } from "@yard/content-noir";
import type { Difficulty, Game, LegalAction, Observation } from "@yard/core";
import { CHASSIS_WORDS } from "@yard/core";
import { probeFive } from "../../content-probe/src/index.ts";
import type { Rand } from "../src/index.ts";
import { rand, randomPolicy } from "../src/index.ts";
import { readAloud } from "../src/text-digest.ts";
import { herdGame } from "./contract/herd.ts";
import { noir as frozen } from "./fixtures/first-game.ts";

type Player = (r: Rand, obs: Observation) => LegalAction;

const random: Player = (r, obs) => randomPolicy(r, obs.legal);

/** At random, but three times in four a fight goes on: a card while more than two are in hand, then the longest spend. */
const fighter: Player = (r, obs) => {
  if (obs.screen.view !== "encounter" || r.below(4) === 0) return random(r, obs);
  const plays = obs.screen.hand.length > 2 ? obs.legal.filter((l) => l.action.t === "play") : [];
  const ends = obs.legal.filter((l) => l.action.t === "endTurn");
  const longest = Math.max(...ends.map((l) => l.key.length));
  const wants = plays.length > 0 ? plays : ends.filter((l) => l.key.length === longest);
  return randomPolicy(r, wants.length > 0 ? wants : obs.legal);
};

/** Every text a player reads in a run, by a hero with the health to live through it. */
function walk(game: Game, runSeed: number, difficulty: Difficulty, actions: number, maxHp = 2000, player = random): { readonly text: string; readonly end: string } {
  const hardy: Game = { ...game, content: { ...game.content, economy: { ...game.content.economy, maxHp } } };
  const texts: string[] = [];
  const play = readAloud((t) => void texts.push(t));
  const r = rand(runSeed);
  let state = play.newRun(hardy, runSeed, difficulty);
  let obs = play.observe(hardy, state);
  let n = 0;
  for (; n < actions && obs.screen.view !== "over"; n++) {
    state = play.step(hardy, state, player(r, obs).action).state;
    obs = play.observe(hardy, state);
  }
  return { text: texts.join(""), end: `${obs.screen.view} act ${obs.run.act} day ${obs.run.day} actions ${n}` };
}

const recordLine = (name: string, seed: number, difficulty: Difficulty, { text, end }: { readonly text: string; readonly end: string }): string =>
  `${name} ${difficulty} ${seed}: ${end} text ${createHash("sha256").update(text).digest("hex").slice(0, 24)} chars ${text.length}`;

describe("the text a player reads", () => {
  it("is as recorded in two test games and the frozen first game: every screen in full and in brief, every note shown, every line of narration", async () => {
    const small = ([["probe", probeFive], ["herd", herdGame]] as const).flatMap(([name, game]) =>
      ([[1, "regular"], [2, "hard"], [3, "regular"]] as const).map(([seed, difficulty]) => recordLine(name, seed, difficulty, walk(game, seed, difficulty, 600))),
    );
    // Whole runs, or the record would hold only their first screens.
    for (const l of small) expect(l).toMatch(/: over act \d+ day ([5-9]|1\d) /);
    // The three seeds of the first 24 that together reach the most of the text code.
    const first = ([[13, "regular"], [14, "hard"], [20, "hard"]] as const).map(([seed, difficulty]) => ({ seed, difficulty, ...walk(frozen, seed, difficulty, 3000, 20_000, fighter) }));
    for (const { end } of first) expect(end).toMatch(/^over act 3 /);
    // What only a whole game shows: Drunk, a relic to choose, and the act's last fight told ahead.
    for (const said of ["Drunk 1", "Choose a relic:", "The act ends with"]) expect(first.map((w) => w.text.includes(said)), said).toEqual([true, true, true]);
    const lines = [...small, ...first.map((w) => recordLine("first", w.seed, w.difficulty, w))];
    await expect(`# Recorded by text-digest.test.ts, whose head says how to record it again.\n${lines.join("\n")}\n`).toMatchFileSnapshot("text/digest.txt");
  }, 120_000);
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
