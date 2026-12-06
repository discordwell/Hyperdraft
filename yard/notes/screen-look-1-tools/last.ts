const C = "/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-screen/yard/packages";
const ref = await import(`${C}/client/src/shared/hooks/reference.ts`);
const core = await import(`${C}/core/src/index.ts`);
const proto = await import(`${C}/protocol/src/index.ts`);
import { readFileSync } from "node:fs";
const [id, kf, n] = process.argv.slice(2);
const g = ref.referenceGame(id);
let state = ref.referenceState(id);
const keys: string[] = JSON.parse(readFileSync(kf, "utf8"));
const upto = keys.length - Number(n ?? 1);
for (const k of keys.slice(0, upto)) { const l = core.observe(g, state).legal.find((x: any) => x.key === k); state = core.step(g, state, l.action, { events: false }).state; }
for (const k of keys.slice(upto)) {
  const before = core.observe(g, state);
  const l = before.legal.find((x: any) => x.key === k);
  const r = core.step(g, state, l.action, { events: true });
  const after = core.observe(g, r.state);
  console.log(`== ${k}: hp ${before.run.hp} -> ${after.run.hp}`);
  console.log(proto.narrate(r.events, before, after).join("\n"));
  state = r.state;
}
