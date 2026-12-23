// rise-make.mjs: a hand whose cards grow as others are played: Afterglow (more damage) and Slipstream (cheaper), with Cocoons to play; `glow4`: three were played.
import { homedir } from "node:os"; import { writeFileSync } from "node:fs";
const t = await import(homedir() + "/w/foes/yard/games/mothlight/test/table.ts");
let s = t.withEnergy(t.fight(["fold", "wake", "stream", "fold", "fold", "fold", "fold"], { room: "1_quay", foes: [300] }), 7); Object.assign(s.run, { hp: 64, maxHp: 64 });
writeFileSync(homedir() + "/moth-tools/states/rise.json", JSON.stringify(s)); console.log(t.legal(s).join(" "));
