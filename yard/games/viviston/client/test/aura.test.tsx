import { expect, it, vi } from "vitest";
import { Aura } from "../fight/aura.ts";

// To read her outline off her canvas the page waits for the graphics card: it did so in every fight, and again after each container that left her (found 2026-12-24).
it("takes the outline of her shield once for all fights, and not before she stands there with her doors shut", () => {
  let read = 0; const on = { fillRect: () => undefined, drawImage: () => undefined, getImageData: (_x: number, _y: number, w: number, h: number) => { read++; return { data: new Uint8ClampedArray(w * h * 4).fill(255) }; } };
  const root: Record<string, string> = {}, body: Record<string, string> = { dark: "" };
  vi.stubGlobal("document", { documentElement: { dataset: root }, body: { dataset: body }, createElement: () => ({ getContext: () => on }) }); vi.stubGlobal("setTimeout", (go: () => void) => go()); vi.stubGlobal("requestAnimationFrame", (go: () => void) => go());
  try {
    const canvas = { width: 1728, height: 934, getBoundingClientRect: () => ({ left: 0, top: 0, width: 1728, height: 934 }) } as unknown as HTMLCanvasElement, bow = { x: 1300, y: 600 }, stern = { x: 400, y: 600 };
    const fight = (from: number, to: number, size = "1728 934"): Aura => { const it = new Aura(() => canvas); for (let t = from; t <= to; t += 0.25) it.look(size, bow, stern, t); return it; };
    fight(0, 5); expect(read).toBe(0);
    delete body["dark"]; fight(5, 6.5); expect(read).toBe(0);
    expect(fight(7, 12).drawn(bow, stern, 12)).not.toBeNull(); expect(read).toBe(1);
    expect(fight(20, 20).drawn(bow, stern, 20)).not.toBeNull(); expect(read).toBe(1);
    fight(30, 34, "844 390"); expect(read).toBe(2);
  } finally { vi.unstubAllGlobals(); }
});
