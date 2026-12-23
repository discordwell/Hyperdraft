// The keys that end a crafted fight and the run after it, for sound-run.ts --keys.
import { readFileSync } from "node:fs";
const Y = process.env.YARD + "/"; const imp = (p: string) => import(Y + p);
const { loadShellClient } = await imp("packages/shell/node/load.ts"); const { loopGame } = await imp("loops/steps.ts");
const e = ((await loadShellClient(loopGame(["--game", "mothlight"]))) as any).engine;
let s = JSON.parse(readFileSync(process.argv[2]!, "utf8")); const keys: string[] = [];
for (let i = 0; i < 40; i++) {
  const l = e.legal(e.observe(s)).map((x: any) => x.key); if (l.length === 0) break;
  const k = l.find((x: string) => /^play:.*:e\d/.test(x)) ?? l[0]!; const r = e.step(s, k); if (!r.ok) throw new Error(k);
  keys.push(k); s = r.state; const o = e.observe(s); console.error(k, o.screen.view, o.screen.enemies?.map((x: any) => x.hp), e.ended(r.log)); if (e.ended(r.log) !== null) break;
}
console.log(keys.join(" "));
