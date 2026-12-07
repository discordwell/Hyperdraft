// Every summon and call in a tree's noir content, by count (tune-summons, 2026-12-06; the owner, BRIEF 5.13: "one guy who
// was calling two dudes"): who or what brings whom, how many one action brings, the cap (rule 55), how often (the
// pattern: its opener, then the order it repeats), the cases the caller stands in, and the most bodies each such case's
// room holds over 8 turns killing nothing (lint 20's reading, content-noir/test/incoming.ts largestRow, the most over
// every version of the case by flags, 6 seeds). A step's or a rival's `call` brings the case's next wave.
//   node counts.ts <yard dir> [--acts 1,2,3]
const tree = process.argv[2]!;
const acts = (process.argv.includes("--acts") ? process.argv[process.argv.indexOf("--acts") + 1]! : "1,2,3").split(",").map(Number);
const { noir } = await import(`${tree}/packages/content-noir/src/index.ts`);
const core = await import(`${tree}/packages/core/src/index.ts`);
const inc = await import(`${tree}/packages/content-noir/test/incoming.ts`);
const content = noir.content;

const rows = new Map<string, number>();
const rowOf = (caseId: string): number => {
  if (!rows.has(caseId)) {
    let most = 0;
    for (const [c, flags] of inc.caseVersions(content)) if (c.id === caseId) for (let sd = 1; sd <= 6; sd++) most = Math.max(most, inc.largestRow(noir, c, sd, flags));
    rows.set(caseId, most);
  }
  return rows.get(caseId)!;
};
const patternText = (p: any): string => {
  const name = (id: string) => p.actions.find((a: any) => a.id === id)?.name ?? id;
  const opener = p.opener.map(name);
  const then = p.then.kind === "cycle" ? p.then.order.map(name).join(", ") : `pick of ${p.then.options.map((o: any) => `${name(o.action)} ${o.weight}`).join(", ")}`;
  return `${opener.length ? `opens ${opener.join(", ")}; ` : ""}then ${then}${p.swaps.length ? ` (${p.swaps.length} swaps)` : ""}`;
};
const casesWith = (enemy: string): any[] => (Object.values(content.cases) as any[]).filter((k) => core.caseSlots(k).some((s: any) => s.enemy === enemy));
const line = (id: string): string => {
  const e = content.enemies[id];
  return `${e.name} (${e.role}, ${e.hp} HP)`;
};
const out: string[] = [];
for (const e of Object.values(content.enemies) as any[]) {
  if (!e.acts.some((a: number) => acts.includes(a))) continue;
  for (const a of e.pattern.actions)
    for (const op of core.opsIn(a.effect)) {
      if (op.op !== "summon" && op.op !== "call") continue;
      const what = op.op === "summon" ? `${op.count} x ${line(op.enemy)}, up to ${op.upTo ?? "no cap"}` : "the case's next wave";
      const where = casesWith(e.id).map((k) => `${k.id} (${k.tier}, row ${rowOf(k.id)})`).join(", ");
      out.push(`A${e.acts.join("/")} ${line(e.id)}: "${a.name}" brings ${what}. Pattern: ${patternText(e.pattern)}. In: ${where}`);
    }
}
for (const k of Object.values(content.cases) as any[]) {
  if (!acts.includes(k.act)) continue;
  const scene = k.scene.pattern;
  if (scene !== null)
    for (const a of scene.actions)
      for (const op of core.opsIn(a.effect))
        if (op.op === "summon") out.push(`A${k.act} room ${k.id} (${k.tier}, row ${rowOf(k.id)}): the Scene "${k.scene.name}", "${a.name}" brings ${op.count} x ${line(op.enemy)}, up to ${op.upTo ?? "no cap"}. Pattern: ${patternText(scene)}`);
  for (const s of core.caseSteps(k))
    for (const op of core.opsIn(s.onFill ?? []))
      if (op.op === "summon" || op.op === "call") out.push(`A${k.act} room ${k.id} (${k.tier}, row ${rowOf(k.id)}): step "${s.name}" on fill ${op.op === "call" ? "calls the next wave" : `brings ${op.count} x ${line(op.enemy)}, up to ${op.upTo ?? "no cap"}`}`);
  if (k.rival !== null)
    for (const op of core.opsIn(k.rival.result))
      if (op.op === "summon" || op.op === "call") out.push(`A${k.act} room ${k.id} (${k.tier}, row ${rowOf(k.id)}): rival "${k.rival.name}" result ${op.op === "call" ? "calls the next wave" : `brings ${op.count} x ${line(op.enemy)}, up to ${op.upTo ?? "no cap"}`}`);
}
console.log(out.join("\n"));
