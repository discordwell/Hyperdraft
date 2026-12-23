// holds.ts LABEL...: over these trials' logs, of the runs that came to Act 3: won with each kind of deck, card and relic held at the end.
import { readdirSync, readFileSync, existsSync } from "node:fs";
const Y = process.env.YARD + "/"; const { game } = await import(Y + "games/mothlight/content/index.ts"); const { DECK_KINDS, ownKind } = await import(Y + "games/mothlight/content/deck-kinds.ts");
const runs: any[] = [];
for (const f of process.argv.slice(2)) for (const x of readFileSync(f, "utf8").trim().split("\n")) { try { const j = JSON.parse(x); if (j.t === "end") runs.push(j.summary); } catch {} }
const three = runs.filter((r) => r.act >= 3), won = (rs: any[]) => rs.filter((r) => r.result === "won").length;
console.log(`runs ${runs.length}, to Act 3 ${three.length}, won ${won(three)}`);
const by = new Map<string, any[]>(); const put = (k: string, r: any) => by.set(k, [...(by.get(k) ?? []), r]);
for (const r of three) {
  const ids = r.deck.map((c: string) => c.replace("+", "")); const own: Record<string, number> = {};
  for (const id of ids) { const c = (game.content.cards as any)[id]; const k = c && ownKind(c); if (k) own[k] = (own[k] ?? 0) + 1; }
  const lead = Object.entries(own).sort((a, b) => b[1] - a[1])[0]; if (lead) put("KIND " + lead[0], r);
  for (const id of new Set<string>(ids)) put("card " + id.slice(5), r); for (const id of r.relics) put("relic " + String(id).slice(5), r);
  put("SIZE " + (ids.length < 18 ? "<18" : ids.length < 24 ? "18-23" : ids.length < 30 ? "24-29" : "30+"), r);
}
const base = won(three) / three.length;
const rows = [...by].map(([k, rs]) => ({ k, n: rs.length, w: won(rs), p: won(rs) / rs.length })).filter((x) => x.n >= 6);
for (const t of ["KIND", "SIZE", "relic", "card"]) console.log(t + ": " + rows.filter((x) => x.k.startsWith(t)).sort((a, b) => (b.w + 3 * base) / (b.n + 3) - (a.w + 3 * base) / (a.n + 3)).map((x) => `${x.k.split(" ")[1]} ${x.w}/${x.n}`).join(", "));
