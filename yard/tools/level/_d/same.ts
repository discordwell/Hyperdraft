// same.ts GAME RUNS STEPS [TUNING] : random play with fixed seeds; one line a run with a hash of every event, state, screen and forecast on the way. Run in two trees and compare.
import { createHash } from "node:crypto";
const Y = process.cwd(); const C: any = await import(Y + "/packages/core/src/index.ts"); const S: any = await import(Y + "/packages/sim/src/cli.ts"); const T: any = await import(Y + "/packages/sim/src/task.ts");
const [id, runs = "6", steps = "1200", tuning = ""] = process.argv.slice(2) as string[];
const base = await T.loadGame(S.gameRefOf(S.manifestOf(id))); const { gameForRun }: any = await import(Y + "/packages/core/src/tunings.ts");
const strip = (k: string, v: any): any => (k === "actor" && typeof v === "number" ? undefined : k === "contentHash" ? undefined : v);
const T0 = Date.now();
for (let r = 0; r < Number(runs); r++) {
  let x = 7919 * (r + 1) + 13; const rnd = (n: number): number => { x = (Math.imul(x, 1103515245) + 12345) & 0x7fffffff; return Math.floor((x / 0x7fffffff) * n) % n; };
  const h = createHash("sha256"); let n = 0, fights = 0, plans = 0, err = "", acts = 0;
  try {
    let state = C.newRun(base, { seed: C.seed(1000 + r * 37), difficulty: r % 2 ? "hard" : "regular", ...(tuning ? { tuning } : {}) }); const game = gameForRun(base, state.run);
    for (; n < Number(steps) && Date.now() - T0 < 270000; n++) {
      if (state.screen.screen === "over") break;
      const legal = C.legalActions(game, state); if (legal.length === 0) { err = "none legal"; break; }
      const ends = legal.filter((l: any) => l.action.t === "endTurn"); const others = legal.filter((l: any) => l.action.t !== "endTurn");
      const pick = ends.length > 0 && (others.length === 0 || rnd(4) === 0) ? ends[rnd(ends.length)] : others[rnd(others.length)];
      if (pick.action.t === "endTurn") { try { h.update(JSON.stringify(C.endTurnPlan(game, state, pick.action.payload), strip) ?? ""); plans++; } catch (e: any) { h.update("x" + e.message); } }
      if (n % 7 === 0) h.update(JSON.stringify(C.observe(game, state).screen, strip) ?? "");
      const out = C.step(game, state, pick.action, { events: true }); if (!out.ok) { err = "rejected"; break; }
      const t = JSON.stringify(out.events, strip); acts += (t.match(/"enemyAct"/g) ?? []).length; h.update(t); state = out.state; h.update(JSON.stringify(state, strip));
      if (state.screen.screen === "encounter" && state.run.hp < 0.75 * state.run.maxHp) state.run.hp = state.run.maxHp; if (state.screen.screen !== "encounter") fights++;
    }
    err ||= `${state.screen.screen} day ${state.run.day} act ${state.run.act}`;
  } catch (e: any) { err = "ERR " + String(e.message).slice(0, 120); }
  console.log(`${id}${tuning ? "/" + tuning : ""} ${r} steps ${n} plans ${plans} acts ${acts} ${err} ${h.digest("hex").slice(0, 16)}`);
}
process.exit(0);
