import { noir } from "@yard/content-noir";
import { opsIn } from "@yard/core";
const c = noir.content;
const rows: string[] = [];
const look = (who: string, passives: any) => {
  for (const t of passives?.triggers ?? []) {
    const ops = opsIn(t.effect).map((o: any) => o.op + (o.op === "applyStatus" ? `(${o.status}->${o.target?.sel})` : o.op === "spendLimit" ? `(${o.delta},${o.lasts})` : o.op === "heal" ? `(${JSON.stringify(o.amount)})` : ""));
    rows.push(`${who}\t${t.on}${t.when ? "?" : ""}\t${ops.join(",")}`);
  }
};
for (const r of Object.values(c.relics) as any[]) look(`relic ${r.id}`, r.passives);
for (const card of Object.values(c.cards) as any[]) {
  if (card.type === "junk") continue;
  for (const f of ["base", "upgraded"]) look(`card ${card.id}.${f}`, card[f].passives);
}
console.log(rows.filter((r) => /enemyDefeated|turnStart|turnEnd|cardSpent|cardDrawn|statusApplied|drinkPlayed|scried|hunch|floor|cardMissed|playerStepFilled/.test(r)).join("\n"));
