import { writeFileSync } from "node:fs"; import { test, vi } from "vitest"; import { board, end, press } from "./board.ts"; import { browser, draw, page, goes, spot } from "./page.ts"; import { rules } from "../client/fight/rules.ts";
vi.mock("../client/art.ts", () => ({ painted: () => null }));
vi.mock("../client/her-layer.tsx", () => ({ under: () => ({ hold: { append: () => undefined } }) }));
vi.mock("../look/art.ts", async (original) => (await import("./page.ts")).pictures(await original<object>()));
browser();
test("x", async () => {
  const out: string[] = [];
  for (const held of [false, true]) for (const phone of [true, false]) for (const blow of [2]) {
    let s = board({ hand: ["palm:3", "palm:3"], deck: ["palm", "palm"], people: ["warden"], foes: [{ kind: "picket", acts: [{ t: "shot", rib: blow, n: 6 }] }], crates: 7, turn: 2 }); if (held) s = press(s, "grab:a0:c0");
    const { stage, done, written } = await page(s, { phone }) as any; draw(20); out.push(`== held ${held} phone ${phone} blow ${blow} ` + JSON.stringify(s.things.map((x) => [x.id, x.home, x.rib])));
    const tos: [string, any][] = [0, 1, 2, 3, 4].map((r) => [`bay${r}`, stage.bayAt(r)]); for (const x of s.things) tos.push([x.id, stage.p(x.id)]); tos.push(["f1", stage.p("f1")]);
    for (const id of ["a0", "a1", "c0", "c4"]) for (const [n, at] of tos) { const f = spot(stage.p(id)); goes(stage, f, { x: at.x, y: at.y }); draw(3); const o = stage.over()?.key ?? "-", no = stage.refused?.()?.text ?? null, pill = stage.pill, g = stage.grab?.id; stage.up({ x: at.x, y: at.y }); const d = done.splice(0).join(), stuck = stage.grab?.stuck ?? null; stage.cancel(); draw(2); out.push(`  ${id} to ${n} [${g}] over ${o} did ${d || "nothing"} stuck ${stuck} no=${no} pill=${pill}`); }
    stage.dispose();
  }
  writeFileSync("/Users/discordwell/.paradev/worktrees/HYPERDRAFT/hd-scratch/holdfast/first-work/out/zz.txt", out.join("\n"));
}, 100000);
