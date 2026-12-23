// faces-states.ts: a fight of each room named, Pip with much health, each foe about to strike; and Pip at several healths (hurt-N).
import { writeFileSync } from "node:fs"; import { homedir } from "node:os";
const Y = (process.env.YARD || "~/Hyperdraft/yard") + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts");
const D = homedir() + "/moth-tools/states/";
const make = (room: string, hp: number, max: number, act = Number(room[0]), lit = 2) => {
  let st: any = core.newRun(game, { seed: core.seed(5), difficulty: "hard" }); const b = core.legalAction(game, st, "leaveRelic"); if (b) st = core.step(game, st, b.action).state;
  st.run.act = act; if (act > 1) st.run.map = core.makeMap(game, st.run, act); st.run.mech = { ...st.run.mech, wick: { ...st.run.mech.wick, lit, last: "lit" } }; st.run.maxHp = max; st.run.hp = hp;
  core.startEncounter({ game, state: st, log: core.createLog(false) }, { caseId: core.caseId("moth_" + room), soured: false, street: null });
  return st;
};
const strikes = (st: any) => (core.observe(game, st).screen.enemies ?? []).filter((e: any) => /\d/.test(e.intent?.text ?? "") && (e.intent?.attacks ?? e.intent?.hits ?? e.intent?.damage ?? 1));
const rooms = process.argv.slice(2);
for (const room of rooms) {
  let st = make(room, 600, 600);
  // Go on until every foe that will strike does.
  let best = st, most = -1;
  for (let i = 0; i < 4; i++) {
    const s = core.observe(game, st); const now = (s.screen.enemies ?? []).map((e: any) => `${e.name}:${e.intent?.action}:${JSON.stringify(e.intent?.text ?? e.intent)}`).join(" | ");
    const lost = s.screen.incoming?.lost ?? 0; if (lost > most) { most = lost; best = JSON.parse(JSON.stringify(st)); }
    console.log(room, "T" + (i + 1), "lost", lost, now.slice(0, 300));
    const end = s.legal.find((l: any) => l.key.startsWith("endTurn")); if (!end) break; st = core.step(game, st, end.action).state;
  }
  writeFileSync(`${D}face-${room}.json`, JSON.stringify(best));
}
if (process.env.HURT) for (const hp of [64, 40, 15, 7]) for (const room of ["1_steps"]) { writeFileSync(`${D}hurt-${hp}.json`, JSON.stringify(make(room, hp, 64))); }
// A blow that takes Pip under a third (hurt-30: End turn), and a win that heals it over a third again (heal-win: Honey Pot, a foe with 1 health).
if (process.env.HURT) {
  writeFileSync(`${D}hurt-30.json`, JSON.stringify(make("1_steps", 30, 64)));
  const st: any = make("1_steps", 20, 64); st.run.relics.push(core.relicId("moth_honey")); console.log(JSON.stringify(st.run.relics)); for (const e of st.screen.enc.enemies) e.hp = 1;
  writeFileSync(`${D}heal-win.json`, JSON.stringify(st)); console.log(core.observe(game, st).legal.map((l: any) => l.key).join(" "));
}
// The prize page after a fight won with 15 of 64.
if (process.env.HURT) {
  let st: any = make("1_steps", 15, 64); for (const e of st.screen.enc.enemies) e.hp = 1; const hit = core.observe(game, st).legal.find((l: any) => /^play:.*e1/.test(l.key)); console.log(hit?.key); st = core.step(game, st, hit.action).state; st.run.hp = 15;
  writeFileSync(`${D}won-15.json`, JSON.stringify(st)); console.log(core.observe(game, st).screen.view, core.observe(game, st).legal.map((l: any) => l.key).join(" "));
}
