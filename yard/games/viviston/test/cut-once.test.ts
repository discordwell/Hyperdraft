// What is painted for her arms in a fight (look/high-arms.ts, look/grips.ts).
import { afterEach, expect, it, vi } from "vitest";

vi.mock("../client/her-layer.tsx", () => ({ under: () => ({ hold: { append: () => undefined } }) }));
vi.mock("../look/art.ts", async (original) => ({ ...(await original<object>()), picture: async (name: string) => painted(name) }));
const all = new Map<string, object>(), painted = (name: string): object => { const had = all.get(name) ?? { width: 40, height: 60, naturalWidth: 40, naturalHeight: 60 }; all.set(name, had); return had; };

afterEach(() => vi.unstubAllGlobals());

// Regression (2026-12-24): each hand she grew herself was cut anew for every fight, and what was made of it was kept for good: two pictures more for each of them with every fight on one page.
it("a second fight paints none of her hands again", async () => {
  let made = 0;
  const canvas = (): object => {
    const it = { width: 40, height: 60, cloneNode: () => ({ ...it }), getContext: () => g };
    const g: unknown = new Proxy({}, { get: (_, k) => (k === "getImageData" ? (_x: number, _y: number, w: number, h: number) => ({ width: w, height: h, data: new Uint8ClampedArray(4 * w * h).fill(255) }) : () => ({ addColorStop: () => undefined })), set: () => true });
    return it;
  };
  vi.stubGlobal("document", { createElement: () => { made++; return canvas(); } });
  const { armsOn } = await import("../look/high-arms.ts"), { inHands } = await import("../look/parts.ts"), behind = canvas() as HTMLCanvasElement, front = canvas() as HTMLCanvasElement;
  const fight = async (): Promise<number> => { const before = made, arms = await armsOn(behind, front); for (const part of inHands()) arms.spans!(part, 30, 40, 200); await new Promise((r) => setTimeout(r, 0)); return made - before; };
  expect(await fight(), "each is painted once").toBeGreaterThan(inHands().length);
  expect(await fight()).toBe(0);
});

/** Without a picture of their own in a fight still: they look like a Palm there. */
const PLAIN = ["palm", "churchOrgan", "dinnerGong", "halfABridge", "somebodysAnchor"];
// Two hands that looked the same were taken for each other in two fights (2026-12-24): each has a picture of its own, and it is there.
it("no two hands have one picture in a fight", async () => {
  const { gripOf, ownOf } = await import("../look/grips.ts"), { CARDS } = await import("../content/cards.ts"), { existsSync } = await import("node:fs"), { join } = await import("node:path");
  const all = Object.keys(CARDS).map((id) => { const tool = gripOf(id), name = tool === null ? ownOf(id) : ["grip", "part"].map((of) => `${of}-${tool}`).find((q) => existsSync(join(import.meta.dirname, `../look/art/${q}.webp`))) ?? null; return { id, name }; });
  expect(all.flatMap(({ id, name }) => (name === null ? [id] : [])).sort()).toEqual([...PLAIN].sort());
  const named = all.flatMap(({ name }) => (name === null ? [] : [name])); expect(named.filter((q, i) => named.indexOf(q) !== i)).toEqual([]);
});
