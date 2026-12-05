// Big Sal's office at the start of turn 6 of look 2's game, with Sal made the last one standing (the Goons and the
// Mugger removed from the state): what the aim tag promises (ifCleared) against what killing Sal does.
import { readFileSync } from "node:fs";
const C = "/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-screen/yard/packages";
const ref = await import(`${C}/client/src/shared/hooks/reference.ts`);
const core = await import(`${C}/core/src/index.ts`);
const proto = await import(`${C}/protocol/src/index.ts`);
const g = ref.referenceGame("v2-sal");
let state = ref.referenceState("v2-sal");
const keys: string[] = JSON.parse(readFileSync("keys-s.json", "utf8")).slice(0, 20);
for (const k of keys) { const l = core.observe(g, state).legal.find((x: any) => x.key === k); state = core.step(g, state, l.action, { events: false }).state; }
const st: any = structuredClone(state);
st.screen.enc.enemies = st.screen.enc.enemies.filter((e: any) => e.enemy === "big_sal");
const sal = st.screen.enc.enemies[0]; sal.hp = 5;
const before = core.observe(g, st);
console.log("steps:", (before.screen as any).beats.flatMap((b: any) => b.steps.map((x: any) => x.key + (x.filled ? " done" : ""))).join(", "));
console.log("ifCleared:", JSON.stringify((before.screen as any).ifCleared));
const l = before.legal.find((x: any) => x.key.startsWith("play:") && x.key.endsWith(`:e${sal.uid}`));
console.log("play", l.key);
const r = core.step(g, st, l.action, { events: true });
const after = core.observe(g, r.state);
console.log("after:", after.screen.view);
console.log(proto.narrate(r.events, before, after).join("\n"));
