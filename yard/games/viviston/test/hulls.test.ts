import { expect, test, vi } from "vitest";
import type { Hull } from "../client/fight/hulls-types.ts";
import { Strikes } from "../client/fight/strikes.ts";
import { fitsIn } from "../look/hull.ts";
import { SLAPS } from "../look/moves.ts";
import { createHulls, inOrder } from "../ship-painted/hulls.ts";

test("the last ship stays behind its windows while a hand is held over it", () => {
  const hull = (id: string, kind: string): Hull => ({ id, kind, wreck: false }) as Hull, drawn = (...h: Hull[]): string => inOrder(h).map((x) => x.id).join(" ");
  expect(drawn(hull("f2", "station"), hull("f3", "station"), hull("f1", "everythingInItsPlace"))).toBe("f1 f2 f3");
  expect(drawn(hull("f1", "picket"), hull("f2", "greaser"))).toBe("f1 f2");
});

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

// The Peregrine turned its point a little past straight down as it dived, and was only two thirds as large from then on: its steel stopped above her back (found on 2026-12-23).
test("a ship is smaller where the next one stands close, and never for the way it points as it dives", () => {
  expect(fitsIn(200, 300, 0)).toBe(0.7);
  for (const turn of [-1.4, -Math.PI / 2, -1.65, -2.4]) expect(fitsIn(Infinity, 300, turn)).toBe(1);
  expect(fitsIn(200, 300, -1.65)).toBe(1);
});

// One movement lands in every bay it strikes, in turn, as the blood falls (asked for so, 2026-12-23).
test("a ship that strikes several bays is told of each of them, and that it reached them one after the other", () => {
  const strikes = new Strikes(), bays = [900, 780, 660].map((x) => ({ x, y: 400 })), LEAD = 0.75, APART = 0.105, at = (t: number) => strikes.doing("f1", t)!.rows.map((row) => row.t >= 0);
  strikes.add({ id: "f1", weapon: "ram", to: bays[0]!, bow: { x: -100, y: 0 }, size: 1, fixed: false, way: SLAPS }, 10, LEAD); bays.slice(1).forEach((to, i) => strikes.goesOn("f1", to, 10, LEAD + APART * (i + 1)));
  expect(strikes.doing("f1", 10.5)!.rows.map((row) => row.to.x)).toEqual([900, 780, 660]);
  expect([0.5, 0.8, 0.9, 1].map((t) => at(10 + t).filter(Boolean).length)).toEqual([0, 1, 2, 3]);
});
