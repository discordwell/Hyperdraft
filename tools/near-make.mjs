// near-make.mjs STATE NAME: saves of one fight, standing in the first, the middle, a late and the last row of its chart: NAME-0..3.json.
import { readFileSync, writeFileSync } from "node:fs"; import { homedir } from "node:os";
const D = homedir() + "/moth-tools/states/", [, , from, name] = process.argv, s = JSON.parse(readFileSync(`${D}${from}.json`, "utf8")), m = s.run.map;
console.log(Object.keys(m), JSON.stringify(m).slice(0, 300)); const ids = [...new Set((JSON.stringify(m).match(/"\d+[a-z]"/g) ?? []).map((x) => x.slice(1, -1)))], rows = Math.max(...ids.map((x) => parseInt(x)));
[1, Math.ceil(rows / 3), Math.ceil((2 * rows) / 3), rows].forEach((r, i) => { const c = structuredClone(s); const id = ids.find((x) => parseInt(x) === r); c.run.map.at = id; writeFileSync(`${D}${name}-${i}.json`, JSON.stringify(c)); console.log(i, id); });
