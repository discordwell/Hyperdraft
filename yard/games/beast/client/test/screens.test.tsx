// The screen list as frames (G2, the frames unit, 2026-12-17; harness/stages/G2.md: "Every line marked `ours` or
// `changed` has its screen, and a scripted frame that opens it, in the client's `facts.tsx`. A line marked `absent` has
// none"). The marks are bible/screens.json's, read here as the parity check reads them; parity.ts `PARITY` names the
// frames of each line, and the script makes them, under every variant the page plays. delve's G2 is the worked example
// (games/delve/client/test/screens.test.tsx). From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/screens.test.tsx

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { engine } from "../engine.tsx";
import { script } from "../facts.tsx";
import { PARITY, names } from "../parity.ts";
import { FRAME } from "../shape.tsx";

type Mark = { readonly table: string; readonly screen: string; readonly mark: "ours" | "changed" | "absent"; readonly why: string };
const marks = (JSON.parse(readFileSync(new URL("../../bible/screens.json", import.meta.url), "utf8")) as { readonly marks: readonly Mark[] }).marks;

const key = (x: { readonly table: string; readonly screen: string }): string => `${x.table} | ${x.screen}`;
const variants = [null, ...engine.variants.filter((v) => !v.isDefault).map((v) => v.name)];
const made = new Map(variants.map((v) => [v, script(v).frames.map((f) => f.id)]));

describe("the screen list", () => {
  it("has one parity entry for each line of the screen list, and none of its own", () => {
    expect(PARITY.map(key).sort()).toEqual(marks.map(key).sort());
    expect(new Set(PARITY.map(key)).size).toBe(PARITY.length);
  });

  it("opens each line marked ours or changed with a frame, and gives a line marked absent none", () => {
    for (const m of marks) {
      const p = PARITY.find((x) => key(x) === key(m))!;
      if (m.mark === "absent") expect([p.frames, p.waits ?? []], m.screen).toEqual([[], []]);
      else expect(p.frames.length, m.screen).toBeGreaterThan(0);
    }
  });

  it("names each ask a line waits on by its id, with what waits on it", () => {
    for (const p of PARITY) for (const w of p.waits ?? []) expect([w.ask, w.what !== ""], p.screen).toEqual([expect.stringMatching(/^[A-Z]\d+(?:\.\d+)?-[a-z][a-z0-9-]*$/), true]);
  });

  it.each(variants.map((v) => [v ?? "the default"] as const))("has every frame it names made by the script, and every G2 frame, under %s", (name) => {
    const ids = made.get(name === "the default" ? null : name)!;
    const named = [...new Set(PARITY.flatMap((p) => p.frames))];
    expect(named.filter((n) => !ids.some((id) => names(n, id)))).toEqual([]);
    expect(Object.values(FRAME).filter((id) => !ids.includes(id))).toEqual([]);
  });
});
