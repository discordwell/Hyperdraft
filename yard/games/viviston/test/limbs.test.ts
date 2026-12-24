// Her arms on the last page of a lost run (look/limbs.ts).
import { afterEach, expect, it, vi } from "vitest";

/** Answers to every name and every call with itself. */
const nothing: unknown = new Proxy(() => undefined, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : k === "width" || k === "height" ? 10 : nothing), set: () => true, apply: () => nothing });
vi.mock("../client/her-layer.tsx", () => ({ calm: () => true, her: () => ({ place: (id: string) => ({ x: id === "rib:0" ? 900 : 400, y: 300 }), coming: () => false }), under: () => ({ hold: { append: () => {} } }) }));
vi.mock("../look/art.ts", async (original) => ({ ...(await original<object>()), clamp: (v: number) => v, layer: () => [nothing, nothing] }));
vi.mock("../look/jib.ts", async (original) => ({ ...(await original<object>()), jib: () => {}, boom: () => ({ line: [], bend: 0 }) }));
vi.mock("../look/high-arms.ts", () => ({ TONES: [], handWith: async () => ({ c: nothing, tones: [], grip: { wide: 10, palm: [5, 5], wrist: [0, 5], whole: [2, 5] } }) }));

afterEach(() => vi.unstubAllGlobals());

// Regression (2026-12-24): where the page turned before the fight had let her hands go, their names stood on it in the dark and no arm did.
it("are there though the page turned before the fight had let go of them", async () => {
  const frames: ((now: number) => void)[] = [], paints = async (): Promise<void> => { for (let i = 0; i < 4; i++) { await Promise.resolve(); for (const f of frames.splice(0)) f(1000 + i); } };
  vi.stubGlobal("document", { createElement: () => ({ dataset: {}, remove: () => {} }) }); vi.stubGlobal("innerWidth", 1728); vi.stubGlobal("innerHeight", 934); vi.stubGlobal("devicePixelRatio", 1);
  vi.stubGlobal("requestAnimationFrame", (f: (now: number) => void) => frames.push(f)); vi.stubGlobal("cancelAnimationFrame", () => {}); vi.stubGlobal("setTimeout", () => 0);
  const { leaving, limbsNow } = await import("../look/limbs.ts"), floats = [{ part: null, at: { x: 0, y: 0.2 }, way: 3, other: false, size: 1 }];
  const fight = leaving(false, () => floats); await paints(); expect(fight.stands(), "the fight draws them itself until then").toBe(false);
  const last = limbsNow(false); last.tell(floats); await paints(); expect(last.stands()).toBe(true);
});
