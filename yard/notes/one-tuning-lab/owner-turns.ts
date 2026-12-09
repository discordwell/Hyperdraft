// Lab script (one-tuning, 2026-12-08): the owner's first play of each turn against the expert's on the same state (the
// turn search with the fitted run policy, deciding on the observation he saw). sim:runlog's full compare (every one of
// his 1,092 decisions) did not finish in 80 minutes on this machine; a turn's first play is where a plan shows.
//   node notes/one-tuning-lab/owner-turns.ts RUNLOG.jsonl
import { noir } from "../../packages/content-noir/src/index.ts";
import { SKILLS, loadLogs, makeBot, parseFlags, publicModel, readRun, splitFlags } from "../../packages/sim/src/index.ts";

const { logs } = loadLogs(noir, process.argv.slice(2), { commit: null });
for (const l of logs) {
  const r = readRun(noir, l, null);
  if (!r.ok) continue;
  const run = r.run;
  const bot = makeBot(run.game, parseFlags(splitFlags(SKILLS.expert.flags)).spec);
  let n = 0;
  let same = 0;
  let sameCard = 0;
  let prevTurn = -1;
  let prevEnc = "";
  const rows: string[] = [];
  for (const st of run.steps) {
    const s = st.before.screen;
    if (s.screen !== "encounter" || s.enc.phase !== "player" || s.enc.pending !== null) continue;
    const encKey = String(s.enc.key);
    if (encKey === prevEnc && s.enc.turn === prevTurn) continue;
    prevEnc = encKey;
    prevTurn = s.enc.turn;
    bot.reset();
    const d = bot.decide(st.obs, publicModel(run.game, st.before));
    const mine = st.entry.key;
    const cardOf = (k: string): string => {
      const m = /^play:(\d+)/.exec(k);
      if (m === null) return k.split(":")[0]!;
      const c = st.before.run.deck[Number(m[1]) as keyof typeof st.before.run.deck];
      return c === undefined ? "?" : c.card;
    };
    n++;
    if (d.key === mine) same++;
    if (cardOf(d.key) === cardOf(mine)) sameCard++;
    rows.push(`${st.before.run.act}.${st.before.run.day} ${s.enc.caseId} t${s.enc.turn}: owner ${cardOf(mine)} (${mine}) | expert ${cardOf(d.key)} (${d.key})`);
  }
  console.log(rows.join("\n"));
  console.log(`turn-opening plays: ${n}; the same action ${same}; the same card ${sameCard}`);
}
