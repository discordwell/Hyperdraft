// pnpm discover:render DIR: writes DIR/report.md again from DIR/report.json.

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { renderReport } from "../src/index.ts";
import type { Report } from "../src/index.ts";

const dir = process.argv[2];
if (dir === undefined) throw new Error("a report folder is needed");
writeFileSync(join(dir, "report.md"), renderReport(JSON.parse(readFileSync(join(dir, "report.json"), "utf8")) as Report));
console.log(`wrote ${join(dir, "report.md")}`);
