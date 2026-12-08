// Which legal action takes frame A's state to frame B's (both in one --every 1 file). Usage, from yard/:
// node notes/screen-look-5-tools/which.ts <file> <n of A>
import { readFileSync } from "node:fs";
import { observe, step } from "../../packages/core/src/index.ts";
import { noir } from "../../packages/content-noir/src/index.ts";
const [file, n] = process.argv.slice(2) as [string, string];
const fr = readFileSync(file, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l) as { id: string; save: never });
const a = fr.find((f) => f.id.endsWith(`/${n}`))!;
const b = fr.find((f) => f.id.endsWith(`/${Number(n) + 1}`))!;
for (const l of observe(noir, a.save).legal) {
  const r = step(noir, structuredClone(a.save), l.action) as unknown as { state?: unknown };
  const s = (r as { state?: unknown }).state ?? r;
  if (JSON.stringify(s) === JSON.stringify(b.save)) console.log(l.key);
}
