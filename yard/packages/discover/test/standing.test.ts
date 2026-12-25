// After a change to a few cards or a foe only what it touches is played again, and all that is kept is what a play now
// makes. On the scaffold, changed as a round of tuning changes a game (fixtures/round.ts).

import { rmSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ArmStander, DiskCache, Lab, Pool, contentParts, fightKeyOf, growthAgainst, measureGrowth, startOf } from "../src/index.ts";
import type { ArmStanding, Build, FightOut, Gauntlet, Sampled } from "../src/index.ts";
import { strengthSalt } from "../src/strength.ts";
import { after } from "./fixtures/round.ts";
import type { Round } from "./fixtures/round.ts";
import { testDir } from "../../tmp/src/test.ts";

const dir = testDir("yard-standing-");
// Slots of this file's own: it plays the same however many others wait for the machine's.
const lock = process.env["YARD_LOCK_DIR"];
beforeAll(() => void (process.env["YARD_LOCK_DIR"] = join(dir, "lock")));
afterAll(() => {
  delete process.env["YARD_HZ_ROUND"];
  if (lock === undefined) delete process.env["YARD_LOCK_DIR"];
  else process.env["YARD_LOCK_DIR"] = lock;
  rmSync(dir, { recursive: true, force: true });
});

const ref = { module: fileURLToPath(new URL("./fixtures/round.ts", import.meta.url)), export: "game" };
const greedy = { bot: "greedy" as const };

/** A pool that plays the game after `round`: on a thread of its own once it is changed, since a thread keeps the first game it loads. */
function poolAfter(round: Round | null, cache: DiskCache | null = null): Pool {
  if (round === null) delete process.env["YARD_HZ_ROUND"];
  else process.env["YARD_HZ_ROUND"] = round;
  return new Pool(round === null ? 0 : 1, cache, strengthSalt("by fight", "engine"));
}

type Was = NonNullable<ArmStanding["was"]>;
/** Cards a deck is given: the round changes the second and the fourth. */
const LIVE = ["look", "heavy", "look", "brace", "look"].map((c) => `scaffold_${c}`);

/** Whether taking cards pays, read on the game after `round`, over what `was` holds. */
async function growth(round: Round | null, was: Was | null, runs: number) {
  const parts = contentParts(after(round));
  const player = { name: "p", what: "the greedy player", spec: greedy };
  const stand = new ArmStander({ tool: "growth", mode: "changed", parts, engine: "e", players: "p", was, against: growthAgainst, now: "" });
  const pool = poolAfter(round);
  const arms = await measureGrowth({ pool, ref, difficulty: "hard", runs, seedPool: "dev", from: 0, per: runs / 3, engine: [], stand, player, live: LIVE, act: 1, log: () => {} });
  await pool.close();
  const kept: Was = { engineHash: "e", playerHash: "p", contentHash: parts.hash, seeds: { pool: "dev", from: 0, runs }, players: [player], arms };
  return { kept, making: stand.making("arm") };
}
const runsOf = (arms: readonly Pick<Sampled, "arm" | "runs">[]) => Object.fromEntries(arms.map((a) => [a.arm.id, a.runs]));

describe("whole runs after a round of tuning", () => {
  // Promise: a kept arm is the runs a play now makes (2026-12-14).
  it("are played again only for the decks that can hold a changed card", async () => {
    const first = await growth(null, null, 3);
    const again = await growth("cards", first.kept, 3);
    expect(again.making.stood.map((s) => s.id).sort()).toEqual(["p:dead:1", "p:dead:2", "p:dead:5", "p:draft:none", "p:live:1"]);
    expect(runsOf(again.kept.arms)).toEqual(runsOf((await growth("cards", null, 3)).kept.arms));
    // And all of them where the engine they were played on is another.
    expect((await growth(null, { ...first.kept, engineHash: "older" }, 3)).making.stood).toEqual([]);
  }, 120_000);

  // Bug 2026-12-14: a reading was kept though its runs won had moved (+50 told, +5 true), because its pay had not.
  it("are all played again where runs won moved and pay did not", async () => {
    const first = await growth(null, null, 9);
    // The same runs, told as read on other content; those of every deck but the starter's with the result they had least.
    const least = (a: Was["arms"][number]) => (a.runs.filter((r) => r.result === "won").length * 2 >= a.runs.length ? ("lost" as const) : ("won" as const));
    const arms = first.kept.arms.map((a) => ({ ...a, rests: { ...a.rests!, base: "other" }, ...(a.arm.id === "p:draft:none" ? {} : { runs: a.runs.map((r) => ({ ...r, result: least(a) })) }) }));
    const again = await growth(null, { ...first.kept, contentHash: "other", arms }, 9);
    expect(again.making.stood).toEqual([]);
    expect(runsOf(again.kept.arms)).toEqual(runsOf(first.kept.arms));
  }, 120_000);
});

describe("fights after a round of tuning", () => {
  const start = startOf(after(null), "hard");
  const cases = Object.keys(after(null).content.cases).sort();
  const fights: Gauntlet = { fights: cases.map((c) => ({ case: c, difficulty: "hard", hp: start.hp })), shuffles: 1, seedBase: 1, death: 24 };
  /** A deck's fights with each card on the game after `round`, over what the folder `kept` holds. */
  async function play(round: Round | null, kept: string) {
    const pool = poolAfter(round, new DiskCache(join(dir, kept)));
    pool.fightContent = fightKeyOf(contentParts(after(round)));
    const lab = new Lab(pool, ref, fights, { bot: greedy, rules: [] });
    const outs: FightOut[][] = [];
    for (const c of LIVE.slice(1, 4)) outs.push(await lab.outs({ deck: [...start.build.deck, [c, false]], relics: [] } as Build));
    await pool.close();
    return { outs, played: pool.fights };
  }

  // Promise: a kept fight is the fight a play now makes, after a change to two cards or to one foe (2026-12-14).
  it("are played again only for a changed card, or in the room of a changed foe", async () => {
    await play(null, "a");
    const again = await play("cards", "a");
    expect(again.played).toBe(2 * cases.length);
    expect(again.outs).toEqual((await play("cards", "b")).outs);
    expect((await play("foe", "a")).played).toBe(3);
  }, 120_000);
});
