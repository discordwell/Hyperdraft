// Calendars of every city, each as the first page of its act, for players/look.mjs --names.
//   node games/make-them-work/players/cities.ts STATES.json OUT.json [--each 3]

import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { die } from "../../../packages/run/src/dice.ts";
import { map } from "../content/cities.ts";

const { positionals: [from, out], values } = parseArgs({ allowPositionals: true, options: { each: { type: "string", default: "3" } } });
type Chart = { readonly stops: readonly { readonly kind: string; readonly group?: string; readonly more: { readonly city: string } }[] };
const begin = JSON.parse(readFileSync(from!, "utf8"))["1-chart-"] as object, plans: Record<string, object> = {}, had: Record<string, number> = {};
const TOP = ["lunch", "retreat", "breakfast", "rooflawn"];
for (let i = 0; i < 4000; i++) {
  const act = 1 + (i % 4), chart = map.draw(die({ seed: i * 7919 + 1, rolled: {} } as never, "map" as never), act as never) as unknown as Chart, { city } = chart.stops[0]!.more;
  had[city] = (had[city] ?? 0) + 1;
  if (had[city] <= Number(values.each)) plans[`${city}-${had[city]}`] = { ...structuredClone(begin), act, chart, path: [], boss: chart.stops.find((x) => x.kind === "boss")?.group ?? TOP[act - 1] };
}
writeFileSync(out!, JSON.stringify(plans));
console.log(`${Object.keys(plans).length} plans of ${Object.keys(had).length} cities`);
