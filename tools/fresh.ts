// fresh.ts: brings every saved state of the films into the build in $YARD, by the game's own way for a run an earlier build saved.
import { readdirSync, readFileSync, writeFileSync } from "node:fs"; import { homedir } from "node:os";
const Y = process.env.YARD + "/"; const { goOn } = await import(Y + "games/mothlight/client/saved.ts"); const D = homedir() + "/moth-tools/states/"; let ok = 0; const bad: string[] = [];
for (const f of readdirSync(D).filter((x) => x.endsWith(".json"))) { const s = JSON.parse(readFileSync(D + f, "utf8")); const n = s.run === undefined ? null : goOn(s); if (n === null) bad.push(f); else { ok++; writeFileSync(D + f, JSON.stringify(n)); } } console.log(ok, "brought in; not:", bad.join(" ").slice(0, 600));
