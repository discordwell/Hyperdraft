// `node harness/plants/screen/make-sweep-base.ts [--game ID] [--from FILE] [--v2]`: copies the fight screen's sweep and
// the live plants out of the record `node loops/resize.ts --game ID` wrote (`loops/.cache/<id>/resize/record.json`, or
// the file `--from` names) into sweep-base.json.gz, or with --v2 (a shell page's record) sweep-base-v2.json.gz, for the
// plants of `screen.resize-sweep`. Each live plant's sweep
// is cut to the frames that show its fault (its blank frames with their boxes dropped; its stops; the two frames of
// its first jump with the box that jumped), so the base stays small and still fails nothing but each plant's own test.
// Rerun it when the record's shape changes (SWEEP_VERSION in harness/checks/screen/sweep.ts).

import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { gzipSync } from "node:zlib";
import { DEFAULT_GAME } from "../../../packages/core/node/manifest.ts";
import type { LivePlant, SweepRecord, SweepScreen } from "../../checks/screen/sweep.ts";
import { caught, failedTests, jumps, recordSubpath } from "../../checks/screen/sweep.ts";
import { SWEEP_BASE_FILE, SWEEP_BASE_V2_FILE } from "./base.ts";

const YARD = fileURLToPath(new URL("../../../", import.meta.url));
const { values } = parseArgs({ options: { game: { type: "string", default: DEFAULT_GAME }, from: { type: "string" }, v2: { type: "boolean", default: false } } });
const record = JSON.parse(readFileSync(values.from === undefined ? join(YARD, recordSubpath(values.game)) : resolve(values.from), "utf8")) as SweepRecord;
const target = values.v2 ? SWEEP_BASE_V2_FILE : SWEEP_BASE_FILE;
const fight = record.screens.find((s) => s.name === "fight");
if (fight === undefined || fight.error !== null || failedTests(fight).length > 0) throw new Error("make-sweep-base: the record has no clean sweep of the fight screen; run `node loops/resize.ts --game <id> --screen fight`");

function cut(p: LivePlant): LivePlant {
  if (!caught(p)) throw new Error(`make-sweep-base: the live plant ${p.plant} was not caught`);
  const s = p.sweep;
  let sweep: SweepScreen;
  if (p.aims === "blank") sweep = { ...s, samples: s.samples.filter((x) => x.blank === true).slice(0, 3).map((x) => ({ ...x, boxes: {} })), stops: [] };
  else if (p.aims === "fresh") sweep = { ...s, samples: [], stops: s.stops };
  else {
    const n = s.samples.findIndex((x, i) => i > 0 && jumps({ ...s, samples: [s.samples[i - 1]!, x], stops: [] }).length > 0);
    const key = jumps({ ...s, samples: [s.samples[n - 1]!, s.samples[n]!], stops: [] })[0]!.text.match(/: (\S+) moved/)![1]!;
    const only = (x: (typeof s.samples)[number]) => ({ ...x, boxes: { [key]: x.boxes[key]! } });
    sweep = { ...s, samples: [only(s.samples[n - 1]!), only(s.samples[n]!)], stops: [] };
  }
  const out = { ...p, sweep };
  if (failedTests(out.sweep).join() !== p.aims) throw new Error(`make-sweep-base: ${p.plant} cut fails ${failedTests(out.sweep).join(", ")}, not ${p.aims} alone`);
  return out;
}

const base: SweepRecord = { ...record, screens: [fight], plants: record.plants.map(cut) };
const out = gzipSync(JSON.stringify(base), { level: 9 });
writeFileSync(target, out);
console.log(`make-sweep-base: the fight screen (${fight.samples.length} frames) and ${base.plants.length} plants from build ${record.build}, ${Math.round(out.length / 1024)} KB: ${fileURLToPath(target)}`);
