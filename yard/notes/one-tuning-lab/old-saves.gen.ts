// One-off (one tuning, 2026-12-08): records saves of the two old tunings, loose and extra loose, before they leave
// the content, as fixtures for the save that continues on the one tuning. Ran as packages/client/test/shared/
// old-saves.gen.test.ts on fde1d0b5 (seeds 41 and 43, greedy, Hard); its imports are relative to that place.

import { mkdirSync, writeFileSync } from "node:fs";
import { it } from "vitest";
import type { GameState } from "@yard/core";
import { contentHash, withNamedTuning } from "@yard/core";
import { noir } from "@yard/content-noir";
import { SKILLS, makeBot, parseFlags, publicModel, splitFlags } from "@yard/sim";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { SAVE_KEY, memoryStore } from "../../src/shared/session/save.ts";

const OUT = new URL("./old-saves/", import.meta.url);

it("records the old tunings' saves", { timeout: 600_000 }, () => {
  mkdirSync(OUT, { recursive: true });
  const hashes: Record<string, string> = {};
  for (const tuning of ["loose", "extra-loose"] as const) {
    const game = tuning === "loose" ? noir : withNamedTuning(noir, tuning);
    hashes[tuning] = contentHash(game.content);
    const got = new Map<string, string>();
    for (let seedN = 41; seedN < 90 && !got.has("elite-reward"); seedN++) {
    got.clear();
    const storage = memoryStore();
    const s = Session.newRun(noir, { seed: seedN, difficulty: "hard", ...(tuning === "loose" ? {} : { tuning }) }, { mode: "run", store: storage, profile: NEW_CLIENT_PROFILE });
    const bot = makeBot(s.game, parseFlags(splitFlags(SKILLS.greedy.flags)).spec);
    bot.reset();
    for (let at = 0; at < 20_000 && got.size < 3; at++) {
      const state = (s as unknown as { state: GameState }).state;
      const sc = state.screen;
      if (at === 4 && sc.screen === "encounter") got.set("fight", storage.getItem(SAVE_KEY)!);
      if (sc.screen === "board" && !got.has("board")) got.set("board", storage.getItem(SAVE_KEY)!);
      if (sc.screen === "reward" && sc.queue[0]?.choice === "card" && sc.queue[0].take === undefined && sc.later.some((r) => r.choice === "card" && r.take === true) && !got.has("elite-reward"))
        got.set("elite-reward", storage.getItem(SAVE_KEY)!);
      if (sc.screen === "over") break;
      const key = bot.decide(s.obs(), publicModel(s.game, state)).key;
      const r = s.act(key);
      if (!r.ok) throw new Error(r.reason);
    }
    }
    for (const [where, raw] of got) writeFileSync(new URL(`${tuning}.${where}.json`, OUT), `${raw}\n`);
    if (got.size < 3) throw new Error(`${tuning}: only ${[...got.keys()].join(", ")}`);
  }
  writeFileSync(new URL("hashes.json", OUT), `${JSON.stringify(hashes, null, 2)}\n`);
});
