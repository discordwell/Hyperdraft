// Lists every summon in a tree's noir content with the stat lines of summoned and summoner (tune-summons' rule):
// HP, largest hit in one action, most stacks on you in one action. node inventory.ts <yard dir>
const tree = process.argv[2]!;
const { content } = await import(`${tree}/packages/content-noir/src/index.ts`);
const core = await import(`${tree}/packages/core/src/index.ts`);
const num = (a: any): number => (typeof a === "number" ? a : a && typeof a === "object" && "base" in a ? Number(a.base) : 0);
const line = (e: any) => {
  const effects = [...e.pattern.actions.map((a: any) => a.effect), ...e.triggers.map((t: any) => t.effect)];
  const hit = (op: any) => (op.op === "attack" || (op.op === "damage" && op.target.sel === "player") ? Math.max(num(op.amount), 1) * (typeof op.times === "number" ? op.times : 1) : 0);
  const on = (op: any) => (op.op === "applyStatus" && op.target.sel === "player" ? num(op.stacks) : 0);
  const per = (f: any) => Math.max(0, ...effects.map((x: any) => core.opsIn(x).reduce((n: number, op: any) => n + f(op), 0)));
  return { hp: e.hp, peak: per(hit), on: per(on), role: e.role, name: e.name };
};
const fmt = (l: any) => `${l.name} (${l.role}) ${l.hp} HP, hits ${l.peak}, ${l.on} on you`;
const out: string[] = [];
const summoned = new Set<string>();
const scan = (effects: any[], by: string, acts: number[], where: string) => {
  for (const e of effects) for (const op of core.opsIn(e)) if (op.op === "summon") { summoned.add(op.enemy); out.push(`A${acts.join("/")} ${where}: ${by} -> ${op.count}x ${fmt(line(content.enemies[op.enemy]))}, up to ${op.upTo ?? "-"}`); }
};
for (const e of Object.values(content.enemies) as any[]) scan([...e.pattern.actions.map((a: any) => a.effect), ...e.triggers.map((t: any) => t.effect)], fmt(line(e)), e.acts, e.id);
for (const k of Object.values(content.cases) as any[]) scan([...core.caseEffects(k), ...k.waves.flatMap((w: any) => (w.onIn ? [w.onIn] : []))], "the room", [k.act], k.id);
console.log([...new Set(out)].sort().join("\n"));
for (const act of [1, 2, 3]) {
  const ids = new Set((Object.values(content.cases) as any[]).filter((k) => k.act === act && k.tier === "normal").flatMap((k) => core.caseSlots(k).map((s: any) => s.enemy)));
  const f = [...ids].filter((id) => !summoned.has(id as string)).map((id) => line(content.enemies[id as string])).filter((l) => l.peak > 0);
  if (f.length) console.log(`act ${act} ordinary fighters: least HP ${Math.min(...f.map((l) => l.hp))}, median HP ${f.map((l) => l.hp).sort((a, b) => a - b)[Math.floor(f.length / 2)]}, lightest hit ${Math.min(...f.map((l) => l.peak))}; ${f.map((l) => `${l.name} ${l.hp}/${l.peak}`).join(", ")}`);
}
