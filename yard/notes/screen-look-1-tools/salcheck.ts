const C = "/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-screen/yard/packages";
const ref = await import(`${C}/client/src/shared/hooks/reference.ts`);
const core = await import(`${C}/core/src/index.ts`);
const proto = await import(`${C}/protocol/src/index.ts`);
const g = ref.referenceGame("v2-sal");
let state = ref.referenceState("v2-sal");
const keys = ["play:1:e1", "play:10:e1", "play:9"];
for (const k of keys) { const l = core.observe(g, state).legal.find((x: any) => x.key === k); state = core.step(g, state, l.action, { events: false }).state; }
const before = core.observe(g, state);
const s = before.screen as any;
console.log("before: hp", before.run.hp, "block", s.block, "incoming", JSON.stringify(s.incoming));
const land = core.spendLanding(g, state, [3, 7], false);
console.log("spendLanding:", JSON.stringify(land));
const l = before.legal.find((x: any) => x.key === "endTurn:3,7");
const r = core.step(g, state, l.action, { events: true });
const after = core.observe(g, r.state);
console.log("after: hp", after.run.hp, "lost", before.run.hp - after.run.hp);
console.log(proto.narrate(r.events, before, after).join("\n"));
