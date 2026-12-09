// Lab script (one-tuning, 2026-12-08): the owner's choices between fights against the expert's on the same states:
// each card reward, relic, Study upgrade and day off, the expert's (the shipped run policy's) top choice beside his.
//   node notes/one-tuning-lab/owner-picks.ts RUNLOG.jsonl
import { noir } from "../../packages/content-noir/src/index.ts";
import { loadLogs, readRun, runChoice } from "../../packages/sim/src/index.ts";

const { logs } = loadLogs(noir, process.argv.slice(2), { commit: null });
for (const l of logs) {
  const r = readRun(noir, l, null);
  if (!r.ok) continue;
  const run = r.run;
  let agree = 0;
  let n = 0;
  for (const st of run.steps) {
    const v = st.obs.screen.view;
    if (v === "encounter") continue;
    const ranked = runChoice(run.game, st.obs);
    const best = ranked[0]?.legal.key ?? "?";
    const mine = st.entry.key;
    n++;
    if (best === mine) agree++;
    const where = `${st.before.run.act}.${st.before.run.day}`;
    if (v === "reward" || v === "study" || v === "board" || v === "fence") {
      const opts = ranked.slice(0, 4).map((s) => `${s.legal.key}(${s.score.toFixed(1)})`).join(" ");
      console.log(`${where} ${v.padEnd(6)} ${best === mine ? "same" : "DIFF"} owner ${mine} | expert ${opts}`);
    }
  }
  console.log(`agreement between fights: ${agree}/${n}`);
}
