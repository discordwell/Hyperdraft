// Board days on which two open leads name one case (act1-rulings item 18), and street leads offered, under a bot.
import { noir } from "@yard/content-noir";
import { leadDef } from "@yard/core";
import { makeBot, newStats, parseFlags, playMeasuredRun, seedsOf, splitFlags } from "../src/index.ts";
const [flags = "--bot greedy", nArg = "200"] = process.argv.slice(2);
const bot = makeBot(noir, parseFlags(splitFlags(flags)).spec);
let days = 0, dupDays = 0, runsWithDup = 0, streetOffered = 0, runsWithStreet = 0;
const caseOf = (id: string) => { const d = leadDef(noir.content, id as never); return d.target.kind === "case" ? [d.target.case as string] : d.target.routes.map((r) => r.case as string); };
for (const sd of seedsOf("dev", Number(nArg))) {
  let dup = false; const street = new Set<string>(); let lastDay = -1;
  playMeasuredRun(noir, sd, bot, newStats(), { difficulty: "regular", cap: 20000, tier0: "off", onStep: (s) => {
    const st = s.before;
    if (st.screen.screen === "board" && st.run.day !== lastDay) {
      lastDay = st.run.day; days++;
      const cs = st.run.leads.flatMap((l) => caseOf(l.lead));
      if (new Set(cs).size < cs.length) { dupDays++; dup = true; }
    }
    for (const l of s.after.run.leads) if (leadDef(noir.content, l.lead).kind === "street") street.add(l.lead);
  } });
  if (dup) runsWithDup++;
  if (street.size > 0) runsWithStreet++;
  streetOffered += street.size;
}
const n = Number(nArg);
console.log(`${flags}: board days ${days}, with one case twice ${dupDays} (${(100 * dupDays / days).toFixed(1)}%), runs with such a day ${runsWithDup} of ${n}; runs offered a street lead ${runsWithStreet} (${(100 * runsWithStreet / n).toFixed(1)}%), street leads offered ${streetOffered}`);
