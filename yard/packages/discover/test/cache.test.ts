// A kept result is the one a play now makes: it is asked for by all it rests on, and nothing written over it.

import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import type { Game } from "@yard/core";
import { PLANT_FIGHTS, plantGame } from "@yard/content-plant";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { chunkSalt } from "../bin/budgeted.ts";
import { DiskCache, Lab, Pool, add, censusCodeFiles, censusCodeStamp, mergeCache, playerHash, portable, startOf } from "../src/index.ts";
import type { Gauntlet } from "../src/index.ts";
import { strengthSalt } from "../src/strength.ts";
import { testDir } from "../../tmp/src/test.ts";

const dir = testDir("yard-cache-");
afterAll(() => rmSync(dir, { recursive: true, force: true }));
const YARD = fileURLToPath(new URL("../../..", import.meta.url)).replace(/\/$/, "");

const { game, answers } = plantGame(1);
const start = startOf(game, "regular").build;
const fights: Gauntlet = { fights: PLANT_FIGHTS.slice(0, 2).map((c) => ({ case: c, difficulty: "regular", hp: 40 })), shuffles: 2, seedBase: 1000, death: 20 };
/** The fights of `build` on a pool of its own over the one folder: how many were played, how many read back. */
async function read(salt: string, build = start, g = fights) {
  const pool = new Pool(0, new DiskCache(dir), salt);
  const outs = await new Lab(pool, { module: "@yard/content-plant", export: "plant1" }, g, { bot: { bot: "greedy" }, rules: [] }).outs(build);
  return { outs, played: pool.fights, kept: pool.cached };
}

describe("a kept fight", () => {
  // Promise: a kept result is the one a play now makes (2026-12-06). Bug 2026-12-10: an older engine's fights were read as the new one's.
  it("is read back as it was played, and played again for another deck, content or engine", async () => {
    const first = await read(strengthSalt("content", "engine"));
    expect(first).toMatchObject({ played: 4, kept: 0 });
    expect(await read(strengthSalt("content", "engine"))).toEqual({ outs: first.outs, played: 0, kept: 4 });
    const more = await read(strengthSalt("content", "engine"), start, { ...fights, shuffles: 3 });
    expect(more).toMatchObject({ played: 2, kept: 4 });
    expect([0, 1, 3, 4].map((i) => more.outs[i])).toEqual(first.outs);
    expect(await read(strengthSalt("content", "engine"), add(start, answers.spend, 1))).toMatchObject({ kept: 0 });
    expect(await read(strengthSalt("changed", "engine"))).toMatchObject({ kept: 0 });
    expect(await read(strengthSalt("content", "changed"))).toMatchObject({ kept: 0 });
  });

  // Promise: a record cut short by a stop still opens (2026-12-06).
  it("is read past a line cut short by a stop", () => {
    const file = join(dir, "cache.jsonl");
    const rows = readFileSync(file, "utf8");
    writeFileSync(file, `${rows}{"k":"half","v":{"won":tr`);
    expect(new DiskCache(dir).loaded).toBe(rows.trim().split("\n").length);
  });
});

describe("what a kept run rests on of the code", () => {
  const policy = join(dir, "refitted.json");
  writeFileSync(policy, '{ "weights": { "study": 1 } }\n');
  const code = { pack: join(YARD, "harness/scaffold/content/index.ts"), specs: [{ bot: "p4", policy }] };
  const was = censusCodeStamp(YARD, code);
  /** Whether the runs of `of` are played again once `file` reads as `edit` leaves it. */
  const again = (file: string, edit: (text: string) => string, of = code): boolean => {
    const on = (p: string): string => (p.endsWith(file) ? edit(readFileSync(p, "utf8")) : readFileSync(p, "utf8"));
    return censusCodeStamp(YARD, of, on) !== (of === code ? was : censusCodeStamp(YARD, of));
  };

  // Bug 2026-12-15: a kept result stood though the table its player reads was refitted; and none stood after a comment.
  it("is the rules it plays by and the table its player reads, not a comment, a type or another game", () => {
    expect(again("packages/core/src/run/fence.ts", (t) => t.replace(/=== "attack"/, '=== "skill"'))).toBe(true);
    expect(again("refitted.json", (t) => t.replace("1", "4"))).toBe(true);
    expect(again("packages/core/src/observe.ts", (t) => `/** A note. */\n${t}\nexport type Probe = { readonly said?: string };\n`)).toBe(false);
    expect(censusCodeFiles(YARD, code).filter((f) => relative(YARD, f).startsWith("games/"))).toEqual([]);
  });

  // Bug 2026-12-15: a kept result stood though the game's own rules had changed; a card changed is asked for by the deck that holds it.
  it("and the game's own rules, not its cards", () => {
    const delve = { pack: join(YARD, "games/delve/content/index.ts"), specs: [] };
    const more = (t: string): string => `${t}\nexport const more = 1;\n`;
    expect(again("games/delve/mechanics/course/tuning.ts", more, delve)).toBe(true);
    expect(again("games/delve/content/index.ts", more, delve)).toBe(false);
  });

  // Bug 2026-12-15: a whole measure stood though a table its players read had been refitted.
  it("and for a whole measure every table a player reads", () => {
    const files = { "packages/sim/src/a.ts": "", "packages/sim/policy/prior.json": "1", "packages/discover/src/census.ts": "" };
    for (const [f, text] of Object.entries(files)) {
      mkdirSync(join(dir, "yard", f, ".."), { recursive: true });
      writeFileSync(join(dir, "yard", f), text);
    }
    const before = playerHash(join(dir, "yard"), null);
    writeFileSync(join(dir, "yard/packages/sim/policy/prior.json"), "4");
    expect(playerHash(join(dir, "yard"), null)).not.toBe(before);
  });

  // Bug 2026-12-15: a kept result stood though a status had been retuned.
  it("and the game's statuses", () => {
    const status = { id: "rise", behaviour: "hitBonus", ticks: "never", name: "Rise", note: "Rise" };
    const salt = (s: object): string => chunkSalt("growth", YARD, { module: code.pack, export: "game" }, [{ bot: "greedy" }], { ...scaffold, statuses: [s] } as unknown as Game);
    expect(salt({ ...status })).toBe(salt(status));
    expect(salt({ ...status, ticks: "turn" })).not.toBe(salt(status));
  });
});

describe("a cache from a second machine", () => {
  // Bug 2026-12-14: two checkouts of one commit kept the same result under two keys.
  it("names a game's files as this checkout does", () => {
    const there = "/opt/build/yard/";
    for (const file of ["games/stub/pack.ts", "games/stub/players/run-policy.json"]) expect(portable(`${there}${file}`, there, `file://${there}`)).toBe(portable(join(YARD, file)));
    expect(portable(`file://${there}games/stub/pack.ts`, there, `file://${there}`)).toBe(portable(`file://${YARD}/games/stub/pack.ts`));
    expect(portable("/elsewhere/pack.ts")).toBe("/elsewhere/pack.ts");
  });

  // Promise: a kept result is never overwritten by another (2026-12-14).
  it("adds what is missing, and tells a result that differs without writing it", () => {
    const here = join(dir, "here");
    new DiskCache(here).put("k1", { won: 1 }, 10);
    const row = (k: string, won: number): string => `${JSON.stringify({ k, v: { won }, ms: 5 })}\n`;
    expect(mergeCache(here, `${row("k1", 1)}${row("k2", 0)}{"k":"half","v`)).toEqual({ added: 1, same: 1, differ: [] });
    expect(mergeCache(here, row("k2", 7))).toEqual({ added: 0, same: 0, differ: ["k2"] });
    expect(new DiskCache(here).get("k2")).toEqual({ won: 0 });
  });
});
