import { noir } from "@yard/content-noir";
import { legalActions, observe, step } from "@yard/core";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
for (const id of process.argv.slice(2)) {
  let s: any = firstTurnSession(noir, id, {}).state;
  for (let i = 0; i < 2; i++) {
    const v: any = observe(noir, s).screen; const nz = (o: any) => JSON.stringify(Object.fromEntries(Object.entries(o ?? {}).filter(([, n]) => n !== 0)));
    console.log(id, "turn", v.turn, "you", nz(v.statuses ?? v.player?.statuses), v.hand?.length, v.enemies.map((e: any) => `${e.name} ${e.justIn} ${e.intent?.text} ${nz(e.statuses)}`).join(" | "), JSON.stringify(v.mech?.case?.says?.short));
    const r: any = step(noir, s, (legalActions(noir, s).find((x: any) => x.action.t === "endTurn") as any).action); s = r.state;
    if (i === 0) console.log("   ", r.events.map((e: any) => e.e + (e.status ? `:${e.status}${JSON.stringify(e.target)}` : "")).join(" ").slice(0, 900));
  }
}
