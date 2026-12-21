// One-off (the doubled pool, 2026-12-20): records saves of the build the site hosted before the pool was doubled, as
// fixtures for the save that continues on the new pool (packages/client/test/shared/old-saves/hosted.*.json). Ran as
// packages/client/test/shared/hosted-saves.gen.test.ts in a scratch checkout of the release pin 6add46fc (greedy, Hard,
// seeds from 41; HOSTED_OUT names the folder written); its imports are relative to that place. The run reached no
// elite's reward with its take still queued by seed 400, so the four other places are the fixtures. hosted.pool.json is
// that build's Object.keys of content.cards and content.relics with its content hash.

import { mkdirSync, writeFileSync } from "node:fs";
import { it } from "vitest";
import type { GameState } from "@yard/core";
import { contentHash } from "@yard/core";
import { noir } from "@yard/content-noir";
import { SKILLS, makeBot, parseFlags, publicModel, splitFlags } from "@yard/sim";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { SAVE_KEY, memoryStore } from "../../src/shared/session/save.ts";

const OUT = process.env["HOSTED_OUT"]!;
const SKILL = (process.env["HOSTED_SKILL"] ?? "greedy") as keyof typeof SKILLS;
const WANT = ["fight", "board", "elite-reward", "act2-board", "act2-fight"];

it("records the hosted build's saves", { timeout: 3_000_000 }, () => {
  mkdirSync(OUT, { recursive: true });
  const hash = contentHash(noir.content);
  const got = new Map<string, string>();
  const from = new Map<string, number>();
  for (let seedN = Number(process.env["HOSTED_SEED"] ?? 41); seedN < 400 && got.size < WANT.length; seedN++) {
    const storage = memoryStore();
    const s = Session.newRun(noir, { seed: seedN, difficulty: "hard" }, { mode: "run", store: storage, profile: NEW_CLIENT_PROFILE });
    const bot = makeBot(s.game, parseFlags(splitFlags(SKILLS[SKILL].flags)).spec);
    bot.reset();
    let fightAt = -1;
    const take = (k: string): void => { if (!got.has(k)) { got.set(k, storage.getItem(SAVE_KEY)!); from.set(k, seedN); } };
    for (let at = 0; at < 40_000; at++) {
      const state = (s as unknown as { state: GameState }).state;
      const sc = state.screen;
      const act2 = (state.run.act as number) >= 2;
      if (at === 4 && sc.screen === "encounter") take("fight");
      if (sc.screen === "board" && state.run.day >= 3 && !act2) take("board");
      if (sc.screen === "reward" && sc.queue[0]?.choice === "card" && sc.queue[0].take === undefined && sc.later.some((r) => r.choice === "card" && r.take === true)) take("elite-reward");
      if (act2 && sc.screen === "board") take("act2-board");
      if (act2 && sc.screen === "encounter") { if (fightAt < 0) fightAt = at; if (at === fightAt + 6) take("act2-fight"); }
      if (sc.screen === "over" || got.size === WANT.length) break;
      const key = bot.decide(s.obs(), publicModel(s.game, state)).key;
      const r = s.act(key);
      if (!r.ok) throw new Error(r.reason);
    }
    console.log(`seed ${seedN}: have ${[...got.keys()].join(", ")}`);
  }
  for (const [where, raw] of got) writeFileSync(`${OUT}/hosted.${where}.json`, `${raw}\n`);
  writeFileSync(`${OUT}/hosted.json`, `${JSON.stringify({ hash, from: Object.fromEntries(from) }, null, 2)}\n`);
  if (got.size < WANT.length) throw new Error(`only ${[...got.keys()].join(", ")}`);
});
