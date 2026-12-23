// close-make.mjs: three foes, the first of whom one First Light fells, so the others close up.
import { homedir } from "node:os"; import { writeFileSync } from "node:fs";
const t = await import(homedir() + "/w/foes/yard/games/mothlight/test/table.ts");
let s = t.withEnergy(t.fight(["beam", "wake", "stream", "fold", "fold", "fold", "fold"], { room: process.argv[2] ?? "1_steps", foes: [5, 90, 90] }), 4); Object.assign(s.run, { hp: 64, maxHp: 64 });
writeFileSync(homedir() + "/moth-tools/states/close.json", JSON.stringify(s)); console.log(t.legal(s).join(" "), t.page(s).enemies.map((e) => e.name).join());
