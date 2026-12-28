// ends.ts GAME OUT DIFFICULTY FROM COUNT [SKILL]: runs of a game of the shell by a player of the sim, seed by seed, until one is won and one is lost: the page's own save one move before the end of each (OUT/GAME-won.json, GAME-lost.json).
// A lost run counts from act 2 on, where one comes; one of act 1 is kept until then. BACK=2: one move earlier, where a story and a choice follow the last fight.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { gameRefOf, loadGame, makeBot, parseFlags } from "../../packages/sim/src/index.ts";
import { loadShellClient } from "../../packages/shell/node/load.ts";
import { readManifest } from "../../packages/core/node/manifest.ts";
import { saveAfter, walk } from "../../loops/one-act.ts";
import { enginePlayer } from "../../loops/player.ts";

const [game, out, difficulty, from, count, skill] = process.argv.slice(2) as string[];
mkdirSync(out!, { recursive: true });
const m = readManifest(game!), client = (await loadShellClient(m)) as any, pack = await loadGame(gameRefOf(m)), spec = parseFlags(["--skill", skill ?? "expert", "--game", m.id]).spec;
const has = (how: string): boolean => existsSync(`${out}/${game}-${how}.json`);
let early = false;
for (let seed = Number(from); seed < Number(from) + Number(count); seed++) {
  if (has("won") && has("lost") && !early) break;
  const t = Date.now(), w = walk(client.engine, enginePlayer(client.engine, pack, makeBot(pack, spec)), { seed, difficulty: difficulty as any }, 99, { cap: 4000 });
  console.log(`${game} ${difficulty} ${seed}: ${w.result} in act ${w.act}, ${w.keys.length} moves, last ${w.keys.at(-1)}, ${Math.round((Date.now() - t) / 1000)} s`);
  if (w.result === null) continue;
  if (has(w.result) && !(w.result === "lost" && early && w.act > 1)) continue;
  if (w.result === "lost") early = w.act === 1;
  const at = w.keys.length - Number(process.env["BACK"] ?? 1), save = await saveAfter(client, w, at);
  writeFileSync(`${out}/${game}-${w.result}.json`, JSON.stringify({ game, seed, difficulty, act: w.act, moves: w.keys.length, last: w.keys[at], before: w.keys.slice(Math.max(0, at - 5), at), after: w.keys.slice(at + 1), save }));
}
