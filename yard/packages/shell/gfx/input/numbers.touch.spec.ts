// The numbers of a page count (src/ui/numbers.ts): in both browsers, on a small page of its own whose numbers are written
// as React writes them, a text at a time.

import { join } from "node:path";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { build } from "vite";

const ENTRY = join(import.meta.dirname, "../../src/ui/numbers.ts");

let code = "";
test.beforeAll(async () => {
  const made = await build({ configFile: false, logLevel: "error", define: { "process.env.NODE_ENV": `"production"` }, build: { write: false, minify: false, lib: { entry: ENTRY, formats: ["iife"], name: "Numbers" } } });
  const out = (Array.isArray(made) ? made[0]! : made) as { readonly output: readonly { readonly type: string; readonly code?: string }[] };
  code = out.output.find((o) => o.type === "chunk")!.code!;
});

type Win = {
  counts: { each: number; most: number } | null;
  /** Writes each text at its time (ms), then says what was painted in every frame until nothing counts, by element. */
  run(writes: readonly (readonly [at: number, id: string, says: string, field?: string])[]): Promise<Record<string, string[]>>;
  Numbers: typeof import("../../src/ui/numbers.ts");
};

async function open(page: Page): Promise<void> {
  await page.setContent('<div id="app"><b id="hp" data-value-of="hero.hp">80</b>/<b id="max">80</b> <b id="gold" data-value-of="gold">99</b> <b id="deck" data-value-of="deck">22/25</b></div>');
  await page.addScriptTag({ content: `${code}\nwindow.Numbers = Numbers;` });
  await page.evaluate(() => {
    const w = window as unknown as Win;
    // A frame's own time falls behind the clock on a page that is slow to draw: a count that went by it stood still.
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (f) => raf((t) => f(t - 5000));
    w.counts = { each: 45, most: 300 };
    w.Numbers.watchNumbers(document.body, { counts: () => w.counts });
    const ids = ["hp", "max", "gold", "deck"];
    w.run = async (writes) => {
      const seen: Record<string, string[]> = Object.fromEntries(ids.map((id) => [id, []]));
      const left = [...writes];
      const t0 = performance.now();
      const frame = () => new Promise<void>((done) => requestAnimationFrame(() => done()));
      do {
        await frame();
        const wrote = left.length > 0 && performance.now() - t0 >= left[0]![0] ? left.shift()! : null;
        if (wrote !== null) {
          const el = document.getElementById(wrote[1])!;
          if (wrote[3] !== undefined) el.dataset["valueOf"] = wrote[3];
          (el.firstChild as Text).nodeValue = wrote[2];
        }
        // As late as a frame's own scripts end: what is painted.
        await Promise.resolve();
        for (const id of ids) {
          const says = document.getElementById(id)!.textContent!;
          if (seen[id]!.at(-1) !== says) seen[id]!.push(says);
        }
      } while (left.length > 0 || w.Numbers.numbersMoving());
      return seen;
    };
  });
}
const run = (page: Page, ...writes: Parameters<Win["run"]>[0]) => page.evaluate((w) => (window as unknown as Win).run(w), writes);

test("a number that a step changed runs through what lies between and ends on what the page wrote", async ({ page }) => {
  await open(page);
  const { hp, max } = await run(page, [0, "hp", "62"], [0, "max", "70"]);
  const shown = hp!.map(Number);
  expect(shown.at(-1)).toBe(62);
  expect(shown.length).toBeGreaterThan(4);
  // The first drawing after the blow has moved already, and none goes back.
  expect(shown.filter((n) => n === 80).length).toBeLessThanOrEqual(1);
  for (let i = 1; i < shown.length; i++) expect(shown[i]!).toBeLessThan(shown[i - 1]!);
  // A number the page does not mark is the page's.
  expect(max!.at(-1)).toBe("70");
  expect(max!.length).toBeLessThanOrEqual(2);
});

test("the next blow goes on from what is shown, and other words, another field and a step of one stand at once", async ({ page }) => {
  await open(page);
  const { hp } = await run(page, [0, "hp", "62"], [120, "hp", "40"]);
  const shown = hp!.map(Number);
  expect(shown.at(-1)).toBe(40);
  for (let i = 1; i < shown.length; i++) expect(shown[i]!).toBeLessThan(shown[i - 1]!);
  const at = await run(page, [0, "deck", "21/25"], [100, "gold", "98"], [200, "hp", "12", "e1.hp"]);
  expect(at["deck"]!.filter((s) => s !== "22/25")).toEqual(["21/25"]);
  expect(at["gold"]!.filter((s) => s !== "99")).toEqual(["98"]);
  expect(at["hp"]!.filter((s) => s !== "40")).toEqual(["12"]);
});

test("a number counts on from what the page before said, and one that is to wait starts when it may", async ({ page }) => {
  await open(page);
  const seen = await page.evaluate(async () => {
    const w = window as unknown as Win;
    const app = document.getElementById("app")!;
    const says = (id: string) => document.getElementById(id)!.textContent!;
    const after = async (ms: number) => {
      const t0 = performance.now();
      while (performance.now() - t0 < ms) await new Promise((r) => requestAnimationFrame(r));
    };
    const out: string[] = [];
    // The next page, drawn in one go in the place of this one; its health is another figure's.
    const next = document.createElement("div");
    next.innerHTML = '<i id="gold2" data-value-of="gold">124</i><i id="foe" data-value-of="e1.hp">30</i><p id="bar" data-value-waits=""><i id="hp2" data-value-of="hero.hp">70</i></p>';
    app.replaceChildren(next);
    await Promise.resolve();
    out.push(says("gold2"), says("foe"), says("hp2"));
    await after(400);
    out.push(says("gold2"), says("hp2"), String(w.Numbers.numbersMoving()));
    document.getElementById("bar")!.removeAttribute("data-value-waits");
    await Promise.resolve();
    out.push(says("hp2"));
    await after(400);
    out.push(says("hp2"), String(w.Numbers.numbersMoving()));
    return out;
  });
  expect(seen).toEqual(["100", "30", "80", "124", "80", "true", "80", "70", "false"]);
});

test("a number its page counts itself is left to it, and nothing counts where nothing moves", async ({ page }) => {
  await open(page);
  const { gold } = await run(page, [0, "gold", "80"], [16, "gold", "60"], [32, "gold", "40"], [48, "gold", "20"]);
  expect(gold!.slice(-3)).toEqual(["60", "40", "20"]);
  await page.evaluate(() => void ((window as unknown as Win).counts = null));
  const { hp } = await run(page, [0, "hp", "10"]);
  expect(hp!.filter((s) => s !== "80")).toEqual(["10"]);
});
