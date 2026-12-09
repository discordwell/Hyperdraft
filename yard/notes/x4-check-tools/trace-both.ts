// X4 check: the trace gate's items played once at the head, each hashed two ways: in schema 12's shapes (`tier` read
// back as `upgraded`, the schema number 12; the builder's trace-proof.ts mapping), to compare with the recorded file,
// and exactly as packages/sim/src/trace.ts hashes, the new record. Prints "<i>\told\t<line>" and "<i>\tnow\t<line>".
//   node trace-both.ts <yard dir> <shard> <shards> [<tuning>]   (a named tuning compares with digest.<tuning>.txt)
import { createHash } from "node:crypto";
const [yard, shardArg, shardsArg, tuning] = process.argv.slice(2);
const shard = Number(shardArg), shards = Number(shardsArg);
const sim = await import(`${yard}/packages/sim/src/index.ts`);
const core = await import(`${yard}/packages/core/src/index.ts`);

/** Schema 12's shapes: `tier` back to `upgraded` in place on cards, offers and cardGained; the schema number 12. */
function old(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(old);
  if (v === null || typeof v !== "object") return v;
  const o = v as Record<string, unknown>;
  const keys = Object.keys(o);
  const isCard = keys.includes("tier") && (keys.includes("lifetime") || (keys.length === 2 && keys.includes("card")) || o["e"] === "cardGained");
  const out: Record<string, unknown> = {};
  for (const k of keys) {
    if (k === "tier" && isCard) out["upgraded"] = (o[k] as number) > 0;
    else if (k === "schema" && keys.includes("contentHash")) out[k] = 12;
    else out[k] = old(o[k]);
  }
  return out;
}
type Two = { text: (s: string) => void; value: (v: unknown) => void; done: () => [string, string] };
function two(): Two {
  const a = createHash("sha256"), b = createHash("sha256");
  return {
    text: (s) => (a.update(s), b.update(s), undefined),
    value: (v) => (a.update(JSON.stringify(old(v))), b.update(JSON.stringify(v)), undefined),
    done: () => [a.digest("hex").slice(0, 24), b.digest("hex").slice(0, 24)],
  };
}
/** A step's line: the decision, the search, the events; the events in both shapes. */
function stepLine(d: Two, key: string, s: any, events: unknown): void {
  const head = `${key}|${s === null ? "-" : `${s.plans},${s.best},${s.second},${s.greedy},${s.capHit},${s.turnStart}`}|`;
  // Each digest takes the same text but its own shape of the events.
  d.text(head);
  d.value(events);
  d.text("\n");
}
const specOf = (skill: string) => sim.parseFlags(sim.splitFlags(sim.SKILLS[skill].flags)).spec;
function statsResult(st: any) { const { cost, seconds, botSeconds, ...rest } = st; return { ...rest, cost: { decisions: cost.decisions, searches: cost.searches } }; }

function traceRun(game: any, skill: string, seed: number, difficulty: string): [string, string] {
  const d = two(); const stats = sim.newStats(); let actions = 0; const last: { state: any } = { state: null };
  const row = sim.playMeasuredRun(game, seed, sim.makeBot(game, specOf(skill)), stats, { difficulty, cap: 20_000, tier0: "off", onStep: (seen: any) => { actions++; last.state = seen.after; stepLine(d, seen.decision.key, seen.decision.search, seen.events); } });
  const { seconds, botSeconds, ...result } = row;
  d.value(last.state); d.value(result); d.value(statsResult(stats));
  const [o, n] = d.done(); const lead = `${row.result} act ${row.act} day ${row.day} actions ${actions}`;
  return [`${lead} ${o}`, `${lead} ${n}`];
}
function traceEncounter(game: any, skill: string, seed: number): [string, string] {
  const d = two(); let state = sim.encounterState(game, sim.randomEncounterSetup(game, sim.rand(seed)), seed);
  const bot = sim.makeBot(game, specOf(skill)); bot.reset(); let actions = 0;
  for (; actions < 3000 && state.screen.screen === "encounter"; actions++) {
    const decision = bot.decide(core.observe(game, state), sim.publicModel(game, state));
    const legal = core.legalAction(game, state, decision.key); const r = core.step(game, state, legal.action, { events: true });
    stepLine(d, decision.key, decision.search, r.events); state = r.state;
  }
  d.value(state);
  const result = state.screen.screen === "encounter" ? "capped" : (state.run.lastEncounter?.result ?? "none");
  const [o, n] = d.done(); return [`${result} actions ${actions} ${o}`, `${result} actions ${actions} ${n}`];
}
function traceBench(game: any, seed: number): [string, string] {
  const bot = sim.makeBot(game, specOf("expert")); const last: { state: any } = { state: null };
  sim.playMeasuredRun(game, seed, bot, sim.newStats(), { difficulty: "regular", cap: 20_000, tier0: "off", onStep: (seen: any) => void (last.state = seen.after) });
  const bench = sim.benchGame(game); const results = sim.benchBuild(bench, sim.buildOf(last.state), sim.makeBot(bench, { bot: "greedy" }), 0);
  const d = two(); d.value(results); const [o, n] = d.done();
  const lead = `fights ${results.length} lost ${results.reduce((a: number, r: any) => a + r.hpLost, 0)}`;
  return [`${lead} ${o}`, `${lead} ${n}`];
}
const ref = sim.gameRefOf(sim.manifestOf("four-dollars"));
const game = await sim.loadGame(tuning === undefined ? ref : { ...ref, tuning });
const items = sim.traceItems();
for (let i = shard; i < items.length; i += shards) {
  const it = items[i];
  const [o, n] = it.kind === "run" ? traceRun(game, it.skill, it.seed, it.difficulty) : it.kind === "encounter" ? traceEncounter(game, it.skill, it.seed) : traceBench(game, it.seed);
  console.log(`${i}\told\t${sim.traceLabel(it)}: ${o}`);
  console.log(`${i}\tnow\t${sim.traceLabel(it)}: ${n}`);
}
