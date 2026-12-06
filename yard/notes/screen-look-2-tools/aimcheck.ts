// The aim tag's promise (observation.ifCleared) against what the killing blow does, from a reference start and keys.
import { readFileSync } from "node:fs";
const C = "/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-screen/yard/packages";
const ref = await import(`${C}/client/src/shared/hooks/reference.ts`);
const core = await import(`${C}/core/src/index.ts`);
const proto = await import(`${C}/protocol/src/index.ts`);
const [id, kf, upto, key] = process.argv.slice(2);
const g = ref.referenceGame(id);
let state = ref.referenceState(id);
const keys: string[] = JSON.parse(readFileSync(kf, "utf8")).slice(0, Number(upto));
for (const k of keys) { const l = core.observe(g, state).legal.find((x: any) => x.key === k); state = core.step(g, state, l.action, { events: false }).state; }
const before = core.observe(g, state);
console.log("ifCleared:", JSON.stringify((before.screen as any).ifCleared));
const l = before.legal.find((x: any) => x.key === key);
const r = core.step(g, state, l.action, { events: true });
const after = core.observe(g, r.state);
console.log("after view:", after.screen.view);
console.log(proto.narrate(r.events, before, after).join("\n"));
