import { appendFileSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { engine } from "../engine.tsx";
it("opens the runs an earlier build saved", () => {
  const list = JSON.parse(readFileSync("/home/user/scratch/old/beast.json", "utf8")).filter((_: unknown, i: number) => i % 4 === Number(process.env["PART"])) as any[];
  const e = engine as any; const n: Record<string, number> = {};
  for (const s of list) {
    let o: any = null; let why = "";
    try { o = e.migrateSave(structuredClone(s), s.contentHash, e.contentHash(s.run.tuning ?? null)); } catch (x) { why = `threw ${(x as Error).message.slice(0, 80)}`; }
    if (o !== null && why === "") {
      why = "goes on";
      let t = o;
      for (let i = 0; i < 60; i++) {
        try {
          const l = e.legal(e.observe(t)); if (l.length === 0) break;
          const r = e.step(t, l[(i * 7) % l.length].key); if (!r.ok) { why = "goes on, then a step refused"; break; }
          t = r.state;
        } catch (x) { why = `goes on, then threw ${(x as Error).message.slice(0, 80)}`; break; }
      }
    } else if (why === "") why = "refused";
    n[why] = (n[why] ?? 0) + 1;
  }
  appendFileSync(process.env["TO"]!, `${list.length} ${JSON.stringify(n)}\n`);
  expect(list.length).toBe(36);
}, 600_000);
