// A Quiet Job in Act 3: what it would pay with a man on the floor, and what it pays once he has got up again.
import { begin, goKey, legalActions, noir, observe } from "./lib.ts";

for (const c of ["the_paddy_wagon_act3", "two_drunks_swinging_act3", "the_last_car_up_the_hill_act3"]) {
  let s = begin(process.argv[2] ?? "strong:4", c, { hp: 80, day: 6, job: "quiet_job" });
  const pays = (): string => { const v = (observe(noir, s) as any).screen; return v.view !== "encounter" ? `ended, $${s.run.gold}` : `T${v.turn} hp ${s.run.hp}, up ${v.enemies.map((e: any) => e.name).join("+")}: pays ${v.paying?.now?.text ?? JSON.stringify(v.paying?.now)}`; };
  console.log(c, "|", pays());
  // One man at a point of health, and the first card that knocks him down.
  const enc = (s.screen as any).enc; enc.enemies[0].hp = 1; enc.enemies[0].block = 0;
  s.run.hp = s.run.maxHp;
  for (let t = 0; t < 5 && s.screen.screen === "encounter"; t++) {
    const uid = enc.enemies[0].uid;
    if (t === 0) for (const a of legalActions(noir, s)) { if (!a.key.startsWith("play:") || !a.key.endsWith(`:e${uid}`)) continue; const n = goKey(s, a.key); if ((n.screen as any).enc?.down?.length > 0) { s = n; break; } }
    console.log("  ", pays());
    s.run.hp = s.run.maxHp;
    s = goKey(s, "endTurn:");
  }
  console.log("  ", pays());
}
