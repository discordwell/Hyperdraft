// Runs as they stand at each kind of page, for whoever wants to look at one page or lets somebody play from there:
//   node games/make-them-work/players/states.ts OUT.json [regular|hard]
// The page takes one with ?hooks=1 in its address: `window.__yard.loadSave(states["3-chart-"])`.
// Names: `<act>-<what the page asks>-<its kind>` (1-offer-, 2-fight-boss, 4-rest-), `pick-<why>-<act>`, `map-<city>`,
// `act4-<building>`, `late-chart` and `late-offer` for the longest list, `end-won`, `end-lost`; `last-<seed>` before the last building.

import { writeFileSync } from "node:fs";
import type { RunState } from "../../../packages/run/src/index.ts";
import type { Mine } from "../content/index.ts";
import { game } from "../content/index.ts";
import { pilots } from "./run.ts";

type S = RunState<Mine>;
type Seen = { readonly at?: string; readonly ask?: string; readonly kind?: string; readonly rank?: string; readonly event?: string; readonly why?: string; readonly cards?: unknown; readonly group?: string };
const [, , out = "states.json", only] = process.argv;

const got: Record<string, S> = {};
const keep = (id: string, s: S): void => void (got[id] ??= s);
for (let seed = 1; seed <= 8; seed++)
  for (const difficulty of ["regular", "hard"] as const) {
    if (only !== undefined && only !== difficulty) continue;
    let s: S = game.rules.newRun({ seed, difficulty });
    const player = pilots.knows(seed);
    for (let i = 0; i < 5000; i++) {
      const o = game.rules.observe(s), page = o.page as Seen, kind = page.at ?? page.ask ?? "";
      keep(`${o.act}-${kind}-${page.kind ?? page.rank ?? page.event ?? ""}`, s);
      if (page.ask === "pick") keep(`pick-${page.why}-${o.act}`, s);
      if (page.ask === "offer" && page.cards) got["late-offer"] = s;
      if (kind === "chart") {
        if (s.own.crossed.length > (got["late-chart"]?.own.crossed.length ?? -1)) got["late-chart"] = s;
        if (o.act === 4 && s.chart.stops.find((x) => x.id === s.path.at(-1))?.next.includes("boss") === true) keep(`last-${seed}`, s);
      }
      const end = game.rules.ended(s);
      if (end !== null) {
        keep(`end-${end}`, s);
        break;
      }
      const step = game.rules.step(s, player(s));
      if (!step.ok) throw new Error(step.why);
      if (o.act === 4 && kind === "fight") keep(`act4-${page.group ?? ""}`, s);
      s = step.state;
    }
  }
writeFileSync(out, JSON.stringify(got));
console.log(Object.keys(got).sort().join("\n"));
