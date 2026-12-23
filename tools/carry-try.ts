import { readFileSync } from "node:fs";
const Y = process.env.YARD + "/"; const { goOn } = await import(Y + "games/mothlight/client/saved.ts"); const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts");
const all = JSON.parse(readFileSync(process.argv[2]!, "utf8")); let ok = 0; const bad: Record<string, number> = {}; const same = core.contentHash(core.gameForRun(game, {}).content) === all[0].state.contentHash;
for (const o of all) { if (goOn(o.state) !== null) ok++; else { const k = `act ${o.act} ${o.s} ${o.at}`; bad[k] = (bad[k] ?? 0) + 1; } } console.log(ok, "of", all.length, "go on; same content:", same, JSON.stringify(bad).slice(0, 900));
