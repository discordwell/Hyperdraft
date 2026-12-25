// Changed-only strength measures (harness unit HZ-b, LN378; src/fight-standing.ts): a lab fight is kept by the cards its
// deck holds and its case, so after a fix round on the probe pack (fixtures/round.ts) only the changed cards' and cases'
// fights are played, each kept fight the very fight a fresh play makes; and the making says which cards and why.

import { rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { DiskCache, Lab, Pool, contentParts, fightKeyOf, fightMaking, fightStamps, startOf } from "../src/index.ts";
import type { Build, FightOut, Gauntlet, Pilot } from "../src/index.ts";
import { strengthSalt } from "../src/strength.ts";
import { after } from "./fixtures/round.ts";
import type { Round } from "./fixtures/round.ts";
import { testDir } from "../../tmp/src/test.ts";

const dirs: string[] = [];
const fresh = (): string => {
  const d = testDir("yard-fight-standing-");
  dirs.push(d);
  return d;
};
afterAll(() => {
  delete process.env["YARD_HZ_ROUND"];
  for (const d of dirs) rmSync(d, { recursive: true, force: true });
});

const ref = { module: fileURLToPath(new URL("./fixtures/round.ts", import.meta.url)), export: "game" };
const probe = after(null);
const start = startOf(probe, "hard");
const CARDS = ["k01", "k03", "k09", "k11", "k13", "z_dead"];
const cases = Object.keys(probe.content.cases).sort();
const gauntlet: Gauntlet = { fights: cases.map((c) => ({ case: c, difficulty: "hard" as const, hp: start.hp })), shuffles: 2, seedBase: 1, death: 24 };
const pilot: Pilot = { bot: { bot: "greedy" }, rules: [] };
const buildOf = (card: string): Build => ({ deck: [...start.build.deck, [card, false]] as Build["deck"], relics: [] });
const PER = cases.length * gauntlet.shuffles;

/** Every card's fights on the pack after `round`, over the cache in `dir`: what was played, what was read back. */
async function measure(round: Round | null, dir: string): Promise<{ readonly outs: Readonly<Record<string, FightOut[]>>; readonly played: number; readonly cached: number }> {
  if (round === null) delete process.env["YARD_HZ_ROUND"];
  else process.env["YARD_HZ_ROUND"] = round;
  // One worker thread a measure, started after the round is named, so it loads the pack as the round left it.
  const pool = new Pool(1, new DiskCache(dir), strengthSalt("by-fight", "engine"));
  pool.fightContent = fightKeyOf(contentParts(after(round)));
  const lab = new Lab(pool, ref, gauntlet, pilot);
  const outs: Record<string, FightOut[]> = {};
  for (const c of CARDS) outs[c] = await lab.outs(buildOf(c));
  await pool.close();
  return { outs, played: pool.fights, cached: pool.cached };
}

describe("changed-only strength fights", () => {
  // Promise: a kept fight is the fight a play now makes, after a change to three cards or one foe (2026-12-14).
  it("plays again only the fights of the cards a round retuned, and each kept fight is what a fresh play makes", async () => {
    const dir = fresh();
    const first = await measure(null, dir);
    expect([first.played, first.cached]).toEqual([CARDS.length * PER, 0]);
    const three = await measure("three", dir);
    expect([three.played, three.cached]).toEqual([3 * PER, (CARDS.length - 3) * PER]);
    const anew = await measure("three", fresh());
    expect(three.outs).toEqual(anew.outs);
    // A foe every run meets: only the fights of the case it stands in.
    const foe = await measure("foe", dir);
    const fielding = cases.filter((c) => JSON.stringify(probe.content.cases[c as keyof typeof probe.content.cases]).includes("m_keep"));
    expect(fielding.length).toBe(1);
    expect(foe.played).toBe(CARDS.length * gauntlet.shuffles * fielding.length);
  }, 300_000);

  it("says which cards it made again and why", () => {
    const stamps = (r: Round | null) => fightStamps(contentParts(after(r)), "engine", { pilot }, ["b_hit", "b_wall", "b_look"], CARDS, cases);
    const was = { contentHash: contentParts(probe).hash, stamps: stamps(null), at: "2026-12-14T12:00:00.000Z" };
    const three = fightMaking("strength", "changed", was, stamps("three"), 3 * PER, 3 * PER);
    expect(three.whyAll).toBeNull();
    expect(three.made).toEqual(["k03", "k09", "k11"].map((id) => ({ id, why: "its own cards changed" })));
    expect(three.stood.map((s) => s.id)).toEqual(["k01", "k13", "z_dead"]);
    expect(fightMaking("strength", "changed", was, stamps("starter"), 1, 0).made[0]!.why).toBe("the starter changed, and every deck holds it");
    expect(fightMaking("strength", "changed", was, stamps("foe"), 1, 1).made[0]!.why).toMatch(/^a fight it is read in changed \(/);
    expect(fightMaking("strength", "changed", null, stamps(null), 1, 0).whyAll).toBe("no earlier result");
    // Kept by its stamps while the cache of its fights was not here: every fight was played, and it says so.
    expect(fightMaking("strength", "changed", was, stamps("three"), 10, 0).whyAll).toBe("the cache of its fights was not here, so every fight was played again");
  });
});
