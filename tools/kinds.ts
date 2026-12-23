// each run: the kind most of its cards are of, won or lost, how many cards; which relics.
import { readdirSync, readFileSync } from "node:fs";
const Y = process.env.YARD + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts"); const K = await import(Y + "games/mothlight/content/deck-kinds.ts");
const dir = process.argv[2]!; const by: any = {};
for (const f of readdirSync(dir)) { const L = readFileSync(dir + "/" + f, "utf8").trim().split("\n").map((x) => JSON.parse(x)); const end = L.find((l) => l.t === "end"); if (!end) continue; const deck = end.summary.deck; const n: any = {}; for (const c of deck) { const id = (typeof c === "string" ? c : c.card ?? c[0]).replace(/\+.*$/, ""); const d = game.content.cards[id]; if (!d || d.rarity === "starter") continue; const k = K.ownKind(d); if (k) n[k] = (n[k] ?? 0) + 1; }
  const top = Object.entries(n).sort((a: any, b: any) => b[1] - a[1]); const t = (by[top[0]?.[0] ?? "none"] ??= { won: 0, n: 0 }); t.n++; if (end.summary.result === "won") t.won++; console.log(end.summary.result, end.summary.act, deck.length, top.map(([k, v]) => k + v).join(" ")); }
console.log(JSON.stringify(by));
