// Prints what each frame's observation tells the stage: the open steps (name, spot, pose, facing), where Augie
// stands and why, the people, the waiting figures, the line and the enemies (name, cast). Usage, from yard/:
// node notes/screen-look-5-tools/stage.ts [frames.jsonl] <id prefix or case id>...
import { readFileSync } from "node:fs";
import { observe } from "../../packages/core/src/index.ts";
import { noir } from "../../packages/content-noir/src/index.ts";

const args = process.argv.slice(2);
const file = args[0]?.endsWith(".jsonl") ? args.shift()! : new URL("../../loops/frames.jsonl", import.meta.url).pathname;
const at = (m: unknown) => (typeof m === "number" ? m.toFixed(2) : `${(m as { x: number }).x.toFixed(2)}^${(m as { lift: number }).lift}`);
for (const l of readFileSync(file, "utf8").split("\n")) {
  if (l.trim() === "") continue;
  const f = JSON.parse(l) as { id: string; tags: string[]; save: never };
  if (args.length > 0 && !args.some((a) => f.id.startsWith(a) || f.tags.includes(`case:${a}`))) continue;
  const o = observe(noir, f.save);
  const s = o.screen;
  if (s.view !== "encounter") {
    console.log(`${f.id} [${s.view}]`);
    continue;
  }
  const st = s.stage;
  const open = s.beats.flatMap((b, i) => (b.state === "open" ? b.steps.map((x) => `b${i + 1} "${x.name}" @${at(x.at)} ${x.pose}${x.faces === "left" ? ".L" : ""}`) : []));
  console.log(`${f.id} ${f.tags.filter((t) => /^(beat|tell|wave-in|enemies)/.test(t)).join(" ")}`);
  console.log(`  plate ${st.place.plate}${st.place.mirror ? " (mirror)" : ""}; augie on ${String(st.augie.step)} @${at(st.augie.at)} ${st.augie.pose} faces ${st.augie.faces}`);
  console.log(`  open: ${open.join(" | ")}`);
  if (st.people.length > 0) console.log(`  people: ${st.people.map((p) => `${p.name} @${at(p.at)}`).join(", ")}`);
  if (st.waiting.length > 0) console.log(`  waiting: ${st.waiting.map((w) => `${w.cast ?? w.name} w${w.wave} @${at(w.at)}${w.due ? " due" : ""}`).join(", ")}`);
  console.log(`  enemies: ${s.enemies.map((e) => `${e.name}${e.cast ? ` "${e.cast}"` : ""}`).join(", ")}`);
  if (st.line) console.log(`  line: ${st.line.name}: ${st.line.says}`);
}
