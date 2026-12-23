// node count.ts <worktree> [seeds a act, 3000] [game, last-train]: makes charts only and counts what they hold.
import { pathToFileURL } from "node:url";
const [wt, nArg = "3000", name = "last-train"] = process.argv.slice(2);
const core = await import(pathToFileURL(`${wt}/yard/packages/core/src/index.ts`).href);
const { game } = await import(pathToFileURL(`${wt}/yard/games/${name}/content/index.ts`).href);
const { makeMap, mapFaults, initialRun, seed } = core;
const N = Number(nArg), HARD = process.env.HARD ?? "hard", WATER = process.env.WATER ?? "water";
const f = (x: number, d = 3) => x.toFixed(d);
for (const act of [1, 2, 3]) {
  let charts = 0, trappedCharts = 0, trapped = 0, hards = 0, hardOneWay = 0, afterStops = 0, afterOneWay = 0, afterHeldCharts = 0, afterHeld = 0, fallbacks = 0, triesSum = 0, triesMax = 0, first = 0, stops = 0, oneWay = 0, crowdedRoutes = 0, hardsOnRoute = 0;
  const kinds: Record<string, number> = {}, share: Record<string, number> = {}, rows: Record<number, number> = {}, waterRows: Record<number, number> = {}, hardRoutes: Record<string, number> = {}, faultsSeen: Record<string, number> = {}, tries: Record<string, number> = {}, after: Record<string, number> = {};
  for (let i = 0; i < N; i++) {
    const s0 = i * 7919 + 1;
    const run = { ...initialRun(game, { seed: seed(s0), difficulty: i % 2 ? "hard" : "regular" }), act };
    let n = 0, m: any, faults: string[] = [];
    m = makeMap(game, run, act); faults = mapFaults(game, m);
    if (faults.length) { fallbacks++; for (const x of faults) { const k = x.replace(/\d+[a-e]/g, "#"); faultsSeen[k] = (faultsSeen[k] ?? 0) + 1; } n = 121; }
    else for (n = 1; mapFaults(game, makeMap(game, run, act, n)).length; n++);
    triesSum += n; triesMax = Math.max(triesMax, n); if (n === 1) first++;
    const b = n > 60 ? ">60" : n > 30 ? "31-60" : n > 15 ? "16-30" : "<=15"; tries[b] = (tries[b] ?? 0) + 1;
    charts++;
    const by = new Map<string, any>(m.stops.map((s: any) => [s.id, s]));
    const sorted = [...m.stops].sort((a: any, b: any) => a.row - b.row);
    const last = sorted.at(-1);
    // a way on from s that meets Water, or the last fight, before a hard fight
    const memo = new Map<string, boolean>();
    const clear = (s: any): boolean => { const k = memo.get(s.id); if (k !== undefined) return k; const v = s.to.some((t: string) => { const x = by.get(t); return x.kind === WATER || x.id === last.id || (x.kind !== HARD && clear(x)); }); memo.set(s.id, v); return v; };
    let bad = 0, held = 0;
    for (const s of sorted) {
      kinds[s.kind] = (kinds[s.kind] ?? 0) + 1;
      if (s.id !== last.id) { stops++; if (s.to.length === 1) oneWay++; }
      if (s.kind === WATER) waterRows[s.row] = (waterRows[s.row] ?? 0) + 1;
      if (s.kind !== HARD) continue;
      hards++; rows[s.row] = (rows[s.row] ?? 0) + 1;
      if (!clear(s)) bad++;
      if (s.to.length === 1) hardOneWay++;
      for (const t of s.to) { const x = by.get(t); afterStops++; after[x.kind] = (after[x.kind] ?? 0) + 1; if (x.to.length === 1) afterOneWay++; if (x.kind !== WATER && x.id !== last.id && !clear(x)) held++; }
    }
    if (bad) trappedCharts++; trapped += bad; if (held) afterHeldCharts++; afterHeld += held;
    // each fork taken either way as often
    const p = new Map<string, number>(); for (const s of sorted) if (s.row === 0) p.set(s.id, 1);
    for (const s of sorted) { share[s.kind] = (share[s.kind] ?? 0) + p.get(s.id)!; for (const t of s.to) p.set(t, (p.get(t) ?? 0) + p.get(s.id)! / s.to.length); }
    const walk = (s: any, w: number, hurt: boolean, met: number, crowded: boolean): void => { const h = s.kind === HARD; const c = crowded || (h && hurt); const on = met + (h ? 1 : 0); if (s.id === last.id) { if (c) crowdedRoutes += w; hardsOnRoute += on * w; hardRoutes[on] = (hardRoutes[on] ?? 0) + w; return; } for (const t of s.to) walk(by.get(t), w / s.to.length, h || (hurt && s.kind !== WATER), on, c); };
    for (const s of sorted) if (s.row === 0) walk(s, 1, false, 0, false);
  }
  const per = (o: Record<string, number>) => Object.keys(o).sort().map((k) => `${k} ${f(o[k]! / charts)}`).join("  ");
  console.log(`== act ${act}: ${charts} charts, ${f(stops / charts, 2)} stops, ${f(100 * oneWay / stops, 1)}% with one way on`);
  console.log(`charts with a hard fight every way from which leads into another with no Water between: ${trappedCharts} (${f(100 * trappedCharts / charts, 1)}%); such hard fights ${trapped} of ${hards} (${f(100 * trapped / hards, 1)}%)`);
  console.log(`hard fights with one way on ${hardOneWay} (${f(100 * hardOneWay / hards, 1)}%); stops right after a hard fight ${afterStops}, with one way on ${afterOneWay} (${f(100 * afterOneWay / afterStops, 1)}%), from which every way leads into a hard fight before Water ${afterHeld} (${f(100 * afterHeld / afterStops, 1)}%), on ${afterHeldCharts} charts`);
  console.log(`routes, each fork either way as often: ${f(100 * crowdedRoutes / charts, 1)}% meet two hard fights with no Water between; ${f(hardsOnRoute / charts, 2)} hard fights a route; by how many: ${per(hardRoutes)}`);
  console.log(`a chart holds: ${per(kinds)}`);
  console.log(`a route meets: ${per(share)}`);
  console.log(`hard by row: ${per(rows as any)}\nwater by row: ${per(waterRows as any)}\nright after a hard fight: ${per(after)}`);
  console.log(`tries: mean ${f(triesSum / charts, 2)}, most ${triesMax}, first try ${f(100 * first / charts, 1)}%, ${JSON.stringify(tries)}; fell back ${fallbacks} ${JSON.stringify(faultsSeen)}`);
}
