// Every card and relic with its words, one line each: node pool.ts [--up]
const Y = (process.env.YARD ?? "~/w/cards/yard") + "/"; const { game } = await import(Y + "games/mothlight/content/index.ts"); const { cardTextAt } = await import(Y + "packages/core/src/index.ts");
for (const f of ["kit", "first", "glow", "guard", "ash", "brine", "tide", "wing"]) { console.log("== " + f); const m = await import(Y + `games/mothlight/content/cards/${f}.ts`); const seen = new Set();
  for (const v of Object.values(m)) for (const c of (Array.isArray(v) ? v : typeof v === "object" ? Object.values(v as any) : []) as any[]) { if (!c?.id || !c.base || seen.has(c.id)) continue; seen.add(c.id); const t = (n: number) => cardTextAt({ game, combat: null }, c, n);
    console.log(`${c.id.slice(5)} [${c.rarity[0]}${c.type === "habit" ? "P" : ""} ${c.base.cost}${c.upgraded.cost !== c.base.cost ? ">" + c.upgraded.cost : ""}] ${t(0)}  >>  ${t(1)}`); } }
if (process.argv.includes("--relics")) for (const r of Object.values(game.content.relics) as any[]) console.log(`${r.id.slice(5)} [${r.rarity}] ${r.name}: ${r.says}`);
