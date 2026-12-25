import { expect, test, vi } from "vitest";
import type { Hull } from "../client/fight/hulls-types.ts";
import { createCovers } from "../ship-painted/covers.ts";
import { withCorvettes } from "../look/index.ts";
import { createHulls } from "../ship-painted/hulls.ts";

// A graphics card makes a program ready when it is drawn for the first time: the first "End the turn" of a fight stood still for three quarters of a second when the first gun fired (found on the owner's kind of machine, 2026-12-22).
test("draws nothing for the first time when a ship strikes, a line parts or a ship breaks", async () => {
  const met = new Set<unknown>(); let using: unknown = null;
  const does: Record<string, unknown> = { useProgram: (p: unknown) => { using = p; }, drawElements: () => void met.add(using), getParameter: () => [0, 0, 1, 1], getShaderParameter: () => true, getProgramParameter: () => true };
  const card = new Proxy({}, { get: (_, k) => does[String(k)] ?? (/^[A-Z]/.test(String(k)) ? k : String(k).startsWith("create") ? () => ({}) : () => null) });
  vi.stubGlobal("fetch", async () => ({ ok: true, blob: async () => ({}) }));
  // The outline of a ship, for its shield: all of a small picture is there.
  vi.stubGlobal("document", { createElement: () => ({ getContext: () => ({ drawImage: () => undefined, getImageData: (_x: number, _y: number, w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4).fill(255) }) }) }) });
  vi.stubGlobal("createImageBitmap", async () => ({ width: 8, height: 8, close: () => undefined }));
  try {
    const hulls = createHulls({ width: 1, height: 1, getContext: () => card } as unknown as HTMLCanvasElement), at = { x: 200, y: 100 };
    const ship: Hull = { id: "f1", kind: "picket", wreck: false, at, r: 60, lean: 0, number: at, hurt: 0, gripped: 0, hands: [], aims: null, shake: 0, lit: 0, alpha: 1 };
    hulls.size(400, 300, 1); await hulls.ready(["picket"]);
    hulls.draw([ship], 1, true); const opened = met.size;
    hulls.draw([ship, { ...ship, id: "f1~", ghost: true }], 1.1, true); expect(hulls.shields?.()).toHaveLength(1); hulls.breaks("f1", null); hulls.draw([], 1.2, true);
    expect([opened > 1, met.size]).toEqual([true, opened]);
  } finally { vi.unstubAllGlobals(); }
});

// A canvas that grows waits for all that the graphics card has still to do. Both were made small as a fight ended, so that every fight but the first opened with the page standing still for it (found 2026-12-24).
test.each([["the ships", createHulls], ["the shields", createCovers]] as const)("%s have a canvas as large as the page before the next fight opens, and nothing of the last one on it", (_, make) => {
  let grew = 0, full = false; const of = { width: 1, height: 1 }, side = (k: "width" | "height") => ({ get: () => of[k], set: (n: number) => { grew++; of[k] = n; } });
  const does: Record<string, unknown> = { clear: () => { full = false; }, drawElements: () => { full = true; }, getParameter: () => [0, 0, 1, 1], getShaderParameter: () => true, getProgramParameter: () => true };
  const card = new Proxy({}, { get: (_t, k) => does[String(k)] ?? (/^[A-Z]/.test(String(k)) ? k : String(k).startsWith("create") ? () => ({}) : () => null) }), canvas = Object.defineProperties({ getContext: () => card }, { width: side("width"), height: side("height") }) as unknown as HTMLCanvasElement;
  const it = make(canvas); it.size(400, 300, 1); it.draw([], 1, true); expect([of.width, of.height, grew]).toEqual([400, 300, 2]);
  full = true; it.rest(); expect([full, grew]).toEqual([false, 2]);
  it.size(400, 300, 1); it.draw([], 2, true); expect(grew).toBe(2);
});

// A mark for something else had the same name as this one, and the fight came out of the dark without its ships (found 2026-12-24).
test("the sheet of the ships says that they are there when they are, or when they will not come, and not before", async () => {
  const sheet = { dataset: {} as Record<string, string>, style: {}, getContext: () => null }; vi.stubGlobal("document", { createElement: () => sheet }); const warns = vi.spyOn(console, "warn").mockImplementation(() => undefined);
  try {
    const ships = withCorvettes({ append: () => undefined } as unknown as HTMLElement, { draw: () => undefined } as unknown as Parameters<typeof withCorvettes>[1]);
    await new Promise((r) => setTimeout(r, 0)); expect(sheet.dataset["ships"]).toBeUndefined();
    ships.draw([], 1, true); await vi.waitFor(() => expect(sheet.dataset["ships"]).toBe("there"), { timeout: 120_000 });
  } finally { warns.mockRestore(); vi.unstubAllGlobals(); }
});
