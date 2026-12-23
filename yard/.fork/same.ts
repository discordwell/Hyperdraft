// every game's maps from the map.ts of HEAD~ (written beside it as map-before.ts for this run only) and from this one
import { readdirSync, existsSync } from "node:fs";
import { makeMap as now, mapFaults } from "../packages/core/src/run/map.ts";
import { makeMap as was, mapFaults as faultsWas } from "../packages/core/src/run/map-before.ts";
import { initialRun, seed } from "../packages/core/src/index.ts";
for (const g of readdirSync("games")) {
  const p = `games/${g}/content/index.ts`;
  if (!existsSync(p)) continue;
  let game: any; try { ({ game } = await import(`../${p}`)); } catch (e) { console.log(g, "not read:", String(e).slice(0, 80)); continue; }
  if (game?.content?.map?.rows === undefined || !Array.isArray(game.content.acts)) { console.log(g, "no map"); continue; }
  let n = 0, other = 0, f = 0, F = 0;
  for (const a of game.content.acts) for (let i = 0; i < 300; i++) {
    const run = { ...initialRun(game, { seed: seed(i * 7919 + 1), difficulty: "regular" }), act: a.act };
    const x = now(game, run, a.act), y = was(game, run, a.act); n++;
    if (JSON.stringify(x) !== JSON.stringify(y)) other++;
    if (mapFaults(game, x).length) f++; if (faultsWas(game, y).length) F++;
  }
  console.log(g, `${n} maps, ${other} not the same; faulty ${F} before, ${f} now`);
}
