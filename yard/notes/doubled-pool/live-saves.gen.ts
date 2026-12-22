// One-off (the doubled pool's review, 2026-12-20): records saves of the build the site serves before the pool is
// merged, the trunk where the doubled pool began (content 20155c758bc85603, the same at f116bd26 and at the branch
// point), as fixtures for the save that continues on the new pool (packages/client/test/shared/old-saves/live.*.json).
// Ran from packages/client of a scratch copy of that commit, as `node gen-saves.ts <out folder> 6` (greedy, seeds 41 to
// 46, Hard on odd seeds): it writes a save at each kind of place, the first 40 of each, and an index. The fixtures are
// seed 41's first fight of each act, its first board of Act 2 and its first Fence; live.pool.json is that build's
// Object.keys of content.cards and content.relics with its content hash.
import { mkdirSync, writeFileSync } from "node:fs";
import type { GameState } from "@yard/core";
import { contentHash } from "@yard/core";
import { noir } from "@yard/content-noir";
import { SKILLS, makeBot, parseFlags, publicModel, splitFlags } from "@yard/sim";
import { Session } from "./src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "./src/shared/session/profile.ts";
import { SAVE_KEY, memoryStore } from "./src/shared/session/save.ts";

const OUT = process.argv[2]!;
mkdirSync(OUT, { recursive: true });
const hash = contentHash(noir.content);
console.log("hash", hash);
const index: { file: string; seed: number; at: number; kind: string; act: number; day: number }[] = [];
const perKind = new Map<string, number>();
for (let seedN = 41; seedN < 41 + Number(process.argv[3] ?? 6); seedN++) {
  const storage = memoryStore();
  const s = Session.newRun(noir, { seed: seedN, difficulty: seedN % 2 ? "hard" : "regular" }, { mode: "run", store: storage, profile: NEW_CLIENT_PROFILE });
  const bot = makeBot(s.game, parseFlags(splitFlags(SKILLS.greedy.flags)).spec);
  bot.reset();
  let last = "";
  let sinceEnc = 0;
  for (let at = 0; at < 40_000; at++) {
    const state = (s as unknown as { state: GameState }).state;
    const sc = state.screen as { screen: string; queue?: { choice?: string }[]; enc?: { caseId?: string; pending?: unknown } };
    let kind = sc.screen;
    if (sc.screen === "reward") kind += ":" + (sc.queue?.[0]?.choice ?? "none");
    if (sc.screen === "encounter") { sinceEnc++; kind += ":a" + state.run.act + (sinceEnc % 9 === 4 ? ":mid" : ""); } else sinceEnc = 0;
    const raw = storage.getItem(SAVE_KEY);
    const n = perKind.get(kind) ?? 0;
    const want = raw !== null && (kind !== last || kind.endsWith(":mid")) && n < 40 && (sc.screen !== "encounter" || kind.endsWith(":mid"));
    if (want) {
      perKind.set(kind, n + 1);
      const file = `s${seedN}-${at}.json`;
      writeFileSync(`${OUT}/${file}`, raw!);
      index.push({ file, seed: seedN, at, kind, act: state.run.act, day: state.run.day });
    }
    last = kind;
    if (sc.screen === "over") break;
    const r = s.act(bot.decide(s.obs(), publicModel(s.game, state)).key);
    if (!r.ok) throw new Error(r.reason);
  }
  console.log(`seed ${seedN}: ${index.length} saves`);
}
writeFileSync(`${OUT}/index.json`, JSON.stringify({ hash, index }, null, 1));
console.log(Object.fromEntries(perKind));
