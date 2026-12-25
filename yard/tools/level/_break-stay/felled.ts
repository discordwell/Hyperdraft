// The Funhouse: what becomes of the change of places if he is on the floor, or nearly dead, as the first turn ends.
import { begin, goKey, legalActions, noir, observe } from "./lib.ts";

for (const [hp, his] of [[20, 1], [20, 10], [70, 10]] as const) {
  let s = begin("strong:4", "the_funhouse", { hp, day: 6 });
  const enc = (s.screen as any).enc; enc.enemies[0].hp = his;
  const say = (w: string): void => { const v = (observe(noir, s) as any).screen; console.log(w, v.view === "encounter" ? `T${v.turn} you ${s.run.hp}, he ${v.enemies.map((e: any) => `${e.name} ${e.hp}`).join("+") || "on the floor"}, sign ${JSON.stringify(v.mech.case.now)}` : `ended hp ${s.run.hp}`); };
  say(`come with ${hp}, he has ${his}:`);
  if (his === 1) for (const a of legalActions(noir, s)) { if (!a.key.endsWith(":e1") || !a.key.startsWith("play:")) continue; const n = goKey(s, a.key); if ((n.screen as any).enc?.down?.length > 0) { s = n; break; } }
  say("  before the turn ends:");
  s = goKey(s, "endTurn:");
  say("  after:");
}
