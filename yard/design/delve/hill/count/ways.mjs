// node count/ways.mjs <out of the wide search> ...: for each kind how often each way is open, how often it leaves most, and how much it leaves; a lost way counts 0.
import { readFileSync } from "node:fs";
for (const file of process.argv.slice(2)) {
  const by = {};
  for (const line of readFileSync(file, "utf8").split("\n").filter(Boolean)) {
    const [head, ...ways] = line.split("|"), seed = Number(head.match(/\d+/)[0]);
    (by[["powder", "wet", "deep"][seed % 3]] ??= []).push(ways.map((w) => (w.includes("lost") ? 0 : Number(w.match(/(\d+) left/)[1]))));
  }
  for (const [kind, all] of Object.entries(by)) {
    const each = (f) => [0, 1, 2].map(f).join("/"), top = all.map((v) => (Math.max(...v) === 0 ? -1 : v.indexOf(Math.max(...v))));
    console.log(`${file.split("/").at(-1)} ${kind.padEnd(6)} ${all.length} hills; past/away/with open ${each((i) => all.filter((v) => v[i] > 0).length)}, best ${each((i) => top.filter((t) => t === i).length)}, health ${each((i) => (all.reduce((n, v) => n + v[i], 0) / all.length).toFixed(1))}; past at least as good as away in ${all.filter((v) => v[0] > 0 && v[0] >= v[1]).length}; won by nobody ${top.filter((t) => t < 0).length}`);
  }
}
