// census.ts's counts on a made-up pack, and census.json's shape. Run from the repository's root:
//   node --test docs/yard/only-skating/research/engine/census.test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import type { ContentLike, GameCount } from "./census.ts";
import { GAMES, countGame } from "./census.ts";

const slot = (enemy: string) => ({ enemy });

const PACK: ContentLike = {
  name: "made-up",
  cards: {
    a: { rarity: "starter", type: "attack" },
    b: { rarity: "common", type: "skill" },
    c: { rarity: "rare", type: "attack" },
    j: { rarity: "special", type: "junk" },
  },
  relics: { r1: {}, r2: {} },
  enemies: {
    grunt: { id: "grunt", acts: [1, 2], role: "regular" },
    brute: { id: "brute", acts: [1], role: "regular" },
    chief: { id: "chief", acts: [1], role: "boss" },
  },
  cases: {
    one: { act: 1, tier: "normal", enemies: [slot("grunt"), slot("grunt"), slot("grunt")], waves: [] },
    two: { act: 1, tier: "normal", enemies: [slot("grunt")], waves: [{ enemies: [slot("brute")] }] },
    boss: { act: 1, tier: "boss", enemies: [slot("chief"), slot("grunt"), slot("brute")], waves: [] },
    quiet: { act: 2, tier: "normal", enemies: [], waves: [] },
  },
};

test("an enemy kind counts once in each of its acts, by role", () => {
  const c = countGame("g", "made-up", PACK, null);
  assert.equal(c.enemyKinds.total, 3);
  assert.deepEqual(c.enemyKinds.byAct, { "1": { regular: 2, boss: 1 }, "2": { regular: 1 } });
});

test("a fight's kinds are its slots' and its waves' distinct enemies; a fight with none is left out", () => {
  const c = countGame("g", "made-up", PACK, null);
  assert.deepEqual(c.fights.byAct, { "1": { normal: 2, boss: 1 }, "2": { normal: 1 } });
  assert.deepEqual(c.fights.kindsAFight, { median: 2, most: 3 });
});

test("the pool leaves out starter, special and junk cards", () => {
  assert.deepEqual(countGame("g", "made-up", PACK, null).pool, { cards: 2, relics: 2 });
});

test("the pose plan gives pictures a kind and a boss's extra", () => {
  const c = countGame("g", "made-up", PACK, { painted: ["idle", "attack", "hit", "defeat"], roles: { boss: ["contact"] } });
  assert.deepEqual(c.poses, { perKind: 4, bossExtra: 1 });
});

test("census.json holds a count for every game the census names, in its shape", () => {
  const here = dirname(fileURLToPath(import.meta.url));
  const out = JSON.parse(readFileSync(resolve(here, "census.json"), "utf8")) as { population: { commit: string; games: string[] }; counts: GameCount[] };
  assert.deepEqual(out.population.games, [...GAMES]);
  assert.deepEqual(out.counts.map((c) => c.game), [...GAMES]);
  for (const c of out.counts) {
    assert.ok(c.enemyKinds.total >= 1, `${c.game} has an enemy`);
    assert.ok(Object.keys(c.fights.byAct).length >= 1, `${c.game} has a fight`);
  }
});
