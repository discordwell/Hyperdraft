// acts.ts GAME OUT DIFFICULTY SEED [ROWS]: one run of a game of the shell, played to its end by a player of the sim, SKILL=expert or greedy (HOLD FAST, PONDEROUS and Put It Down by their own player), or off the row of play-build with that seed in ROWS.
// Of each act the page's own save one move before the act's last fight ends, with the moves from there to the first two of the next act (OUT/GAME-actN.json); the same for the end of the run (GAME-end.json); all its moves in GAME-keys.json.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { gameRefOf, loadGame, makeBot, parseFlags } from "../../packages/sim/src/index.ts";
import { loadShellClient } from "../../packages/shell/node/load.ts";
import { standsAt } from "../../packages/shell/src/app/stands.ts";
import { onCore, packUrl, readManifest } from "../../packages/core/node/manifest.ts";
import * as core from "../../packages/core/src/index.ts";
import { saveAfter, walk } from "../../loops/one-act.ts";
import { enginePlayer } from "../../loops/player.ts";

const [game, out, difficulty, seed, rows] = process.argv.slice(2) as string[];
mkdirSync(out!, { recursive: true });
const m = readManifest(game!), client = (await loadShellClient(m)) as any, e = client.engine, viv = game === "viviston", own = game === "broadside" || game === "put-it-down" || viv, o = { seed: Number(seed), difficulty: difficulty as any };
let keys: string[] = [], start: any = undefined, packState: ((s: any) => any) | null = null;
const t = Date.now();
if (own) {
  const players = (await import(`../../games/${game}/players/run.ts`)) as any, next = viv ? players.pilot({ ...((await import(`../../games/viviston/players/captain.ts`)) as any).HABITS, taste: "known" }, process.env["WHO"] ?? "QUICK", o.seed) : players.pilots.knows(o.seed);
  if (viv) packState = (s) => ({ run: { act: s.act }, screen: { screen: s.place.at === "fight" ? "encounter" : "else" } });
  let s = e.newRun({ ...o, variant: null }, e.profiles.fresh), ended: string | null = null;
  while (ended === null && keys.length < 4000) { const key = next(s) as string, r = e.step(s, key); if (!r.ok) throw new Error(`refused ${key}`); s = r.state; keys.push(key); ended = e.ended(r.log); }
} else if (rows !== undefined) {
  const pack = ((await import(packUrl(onCore(m)))) as any)[onCore(m).pack.export], r = readFileSync(rows, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)).find((r) => r.seed === o.seed && Array.isArray(r.acts?.keys));
  let s = e.newRun({ ...o, variant: null }, undefined), ended: string | null = null; start = s; packState = (s) => (e.pack === undefined ? s : e.pack.state(s));
  const take = (key: string): boolean => { const q = e.step(s, key); if (!q.ok) return false; s = q.state; keys.push(key); ended = e.ended(q.log); return ended === null; }, all = r.acts.keys as string[];
  if (e.pack === undefined) { for (const key of all) if (!take(key)) break; }
  else for (let i = 0; i < all.length && ended === null; ) {
    const turn: string[] = []; let q = e.pack.state(s) as any; const fights = (x: any): boolean => x.screen.screen === "encounter" && x.screen.enc.pending === null, began = fights(q);
    do { const key = all[i]!, g = core.gameForRun(pack, q.run), l = core.legalAction(g, q, key as any); if (l === null) { i = all.length; break; } turn.push(key); i++; const r = core.step(g, q, l.action); if (!r.ok) { i = all.length; break; } q = r.state; if (l.action.t === "endTurn") break; } while (began && fights(q) && i < all.length);
    if (turn.length === 0 || (!(e.pack.route(s, turn) as string[]).every((key) => take(key)) && ended === null)) break;
  }
} else {
  const pack = await loadGame(gameRefOf(m)), player = enginePlayer(e, pack, makeBot(pack, parseFlags(["--skill", process.env["SKILL"] ?? "expert", "--game", m.id]).spec));
  keys = [...walk(e, player, o, 99, { cap: 4000 }).keys]; packState = (s) => player.packState(s);
}
// Where each act began and where its last fight ended, by the run's own states.
let s = start ?? e.newRun({ ...o, variant: null }, e.profiles.fresh), fought = -1; const act = (s: any): string => (packState !== null ? String(packState(s).run.act) : (/act (\d+|\w+)/i.exec(standsAt(client, e.observe(s)) ?? "")?.[1] ?? "1")), inFight = (s: any): boolean => packState !== null && packState(s).screen.screen === "encounter";
const marks: { name: string; from: number; to: number }[] = []; let was = act(s), ended: string | null = null; const said: string[] = [`act ${was}`];
for (const [i, key] of keys.entries()) {
  const before = inFight(s), r = e.step(s, key); if (!r.ok) throw new Error(`refused ${key} at ${i}: ${r.reason}`); s = r.state; ended = e.ended(r.log);
  const now = act(s); if (before && !inFight(s)) fought = i;
  if (now !== was) { marks.push({ name: `act${was}`, from: fought >= 0 ? fought : Math.max(0, i - 8), to: Math.min(keys.length, i + 3) }); said.push(`act ${now} after ${i + 1} (last fight over at ${fought + 1}: ${keys.slice(Math.max(0, fought), i + 1).join(" ")})`); was = now; }
}
// The run's end: the move that ends its last fight, and what follows it (a story, a last choice).
marks.push({ name: "end", from: ended === "won" && fought >= 0 ? Math.min(fought, keys.length - 1) : keys.length - 1, to: keys.length });
for (const k of marks) writeFileSync(`${out}/${game}-${k.name}.json`, JSON.stringify({ game, ...o, result: ended, keys: keys.slice(k.from, k.to), save: await saveAfter(client, { ...o, keys, acts: {}, act: 0, result: ended, ...(start === undefined ? {} : { start }) } as any, k.from) }));
writeFileSync(`${out}/${game}-keys.json`, JSON.stringify({ game, ...o, result: ended, keys }));
console.log(`${game} ${difficulty} ${seed}: ${ended}, ${keys.length} moves, ${Math.round((Date.now() - t) / 1000)} s; ${said.join("; ")}; end from ${marks.at(-1)!.from + 1}: ${keys.slice(marks.at(-1)!.from).join(" ")}`);
if (!existsSync(`${out}/${game}-end.json`)) process.exit(1);
