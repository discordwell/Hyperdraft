import { expect, test, vi } from "vitest";
import type { Hull } from "../client/fight/hulls-types.ts";
import { stand, Strikes } from "../client/fight/strikes.ts";
import { fitsIn, leftOf, slidOver, standing, turnedBy } from "../look/hull.ts";
import { SLAPS } from "../look/moves.ts";
import { hangsAt, kinOf, shipOf } from "../look/ships.ts";
import { createCovers } from "../ship-painted/covers.ts";
import { createHulls, inOrder } from "../ship-painted/hulls.ts";
import { offHull } from "../ship-painted/shield.ts";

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

// A canvas that grows waits for all that the graphics card has still to do. Both were made small as a fight ended, so that every fight but the first opened with the page standing still for it (found 2026-12-24).
test.each([["the ships", createHulls], ["the shields", createCovers]] as const)("%s have a canvas as large as the page before the next fight opens, and nothing of the last one on it", (_, make) => {
  let grew = 0, full = false; const of = { width: 1, height: 1 }, side = (k: "width" | "height") => ({ get: () => of[k], set: (n: number) => { grew++; of[k] = n; } });
  const does: Record<string, unknown> = { clear: () => { full = false; }, drawElements: () => { full = true; }, getParameter: () => [0, 0, 1, 1], getShaderParameter: () => true, getProgramParameter: () => true };
  const card = new Proxy({}, { get: (_t, k) => does[String(k)] ?? (/^[A-Z]/.test(String(k)) ? k : String(k).startsWith("create") ? () => ({}) : () => null) }), canvas = Object.defineProperties({ getContext: () => card }, { width: side("width"), height: side("height") }) as unknown as HTMLCanvasElement;
  const it = make(canvas); it.size(400, 300, 1); it.draw([], 1, true); expect([of.width, of.height, grew]).toEqual([400, 300, 2]);
  full = true; it.rest(); expect([full, grew]).toEqual([false, 2]);
  it.size(400, 300, 1); it.draw([], 2, true); expect(grew).toBe(2);
});

// The Peregrine turned its point a little past straight down as it dived, and was only two thirds as large from then on: its steel stopped above her back (found on 2026-12-23).
test("a ship is smaller where the next one stands close, and never for the way it points as it dives", () => {
  expect(fitsIn(200, 300, 0)).toBe(0.7);
  for (const turn of [-1.4, -Math.PI / 2, -1.65, -2.4]) expect(fitsIn(Infinity, 300, turn)).toBe(1);
  expect(fitsIn(200, 300, -1.65)).toBe(1);
});

// One movement lands in every bay it strikes, in turn, as the blood falls (asked for so, 2026-12-23).
// What was left of a Raider was a picture of a whole one with its plates burst in the middle: in her hand and in her hold it looked like a sound ship (found on 2026-12-24).
test("what she keeps of the ships she meets the most is a part torn off them, and never as long as the ship", () => {
  for (const kind of ["picket", "ram", "lighter"]) for (const n of [0, 1, 2]) { const s = shipOf(kind, n)!; expect(typeof s.left, kind).toBe("object"); expect(leftOf(s).w / s.w, kind).toBeLessThan(0.7); }
});

// The hand has one half of it and its number stands on the other: of Rank it held an upright slab, and nothing of that was seen (2026-12-24).
test("what a hand holds of a ship lies along, nowhere higher than it is long, or is wider than that hand", () => {
  const kinds = ["picket", "bitaxi1", "bosun"].flatMap((of) => kinOf(of)); expect(kinds).toContain("knowYourStation"); expect(kinds.length).toBeGreaterThan(25);
  for (const kind of new Set(kinds)) {
    const s = shipOf(kind, 0)!, both = typeof s.left === "object" && "painted" in s.left ? s.left.painted : undefined; if (typeof both !== "object") continue;
    const [, , , w, h] = both.bow, [long, high] = standing(s) ? [h, w] : [w, h], /* a block of stone stands in the hand as it stood in its ship, so wide that the hand does not hide it: in parts of its ring (asked for so, 2026-12-24) */ wide = s.level === true && typeof s.left === "object" && "kept" in s.left ? (long / s.w) * s.long.far * (s.left.kept ?? 1) : 0; if (wide < 1) expect(high / long, kind).toBeLessThan(1.1);
  }
});

test("a place far from a ship is far from it, however small that is seen", () => {
  // Without a pointer on the page the Champion was pointed at while it came on from far, and its words stood there (found 2026-12-24).
  const field = { deep: new Float32Array(112 * 112).fill(-0.4), unit: 1, box: [-1, -1, 1, 1] as const, toJSON: () => "field" };
  expect(offHull({ at: { x: 1400, y: 190 }, turn: 0.5, R: 15, field }, { x: -999, y: -999 })).toBeGreaterThan(2600);
});

test("a ship that strikes several bays is told of each of them, and that it reached them one after the other", () => {
  const strikes = new Strikes(), bays = [900, 780, 660].map((x) => ({ x, y: 400 })), LEAD = 0.75, APART = 0.105, at = (t: number) => strikes.doing("f1", t)!.rows.map((row) => row.t >= 0);
  strikes.add({ id: "f1", weapon: "ram", to: bays[0]!, bow: { x: -100, y: 0 }, size: 1, fixed: false, way: SLAPS }, 10, LEAD); bays.slice(1).forEach((to, i) => strikes.goesOn("f1", to, 10, LEAD + APART * (i + 1)));
  expect(strikes.doing("f1", 10.5)!.rows.map((row) => row.to.x)).toEqual([900, 780, 660]);
  expect([0.5, 0.8, 0.9, 1].map((t) => at(10 + t).filter(Boolean).length)).toEqual([0, 1, 2, 3]);
});

// On a phone, and beside other ships, the comb of the Lyrebird lay over the first of three bays and over two it did not strike (found on 2026-12-24).
test("the comb of the Lyrebird lies over the bays it slaps, whatever its size, and hardly beyond the first of them", () => {
  const s = shipOf("bouncer", 0)!, { made } = s; if (made.t !== "fan") throw new Error("it has a comb");
  for (const [z, r] of [[1, 92], [1, 80], [0.55, 44]] as const) {
    const APART = 122 * z, k = (r * s.long.far) / s.w, [x, y] = turnedBy([(s.bow[0] - s.mid[0]) * k, (s.bow[1] - s.mid[1]) * k], s.turn ?? 0), first = { x: 900, y: 400 }, home = { x: 760, y: 150 }, d = stand({ weapon: "ram", to: first, bow: { x, y }, size: r / (92 * z), fixed: false, way: SLAPS }, home, z);
    const [tip] = turnedBy([x, y], d.lean), root = home.x + d.x + tip + (made.neck - made.tip) * k, end = root - (made.neck - made.tip) * k * slidOver(made, (2 * APART) / k);
    expect([root > first.x, root < first.x + 0.7 * APART, end < first.x - 2 * APART, end > first.x - 2.7 * APART]).toEqual([true, true, true, true]);
  }
});

test("the twelve of The Muster hang on one another three long and four high, each sort in one column, and none lies on another", () => {
  const all = Array.from({ length: 12 }, (_, n) => ({ long: shipOf("muster", n)!.long.far, at: hangsAt("muster", n), sort: shipOf("muster", n)!.made }));
  expect(new Set(all.map((q) => `${q.at}`)).size).toBe(12);
  for (const q of all) expect(new Set(all.filter((o) => o.sort === q.sort).map((o) => o.at[0])).size).toBe(1);
  for (const [i, a] of all.entries()) for (const b of all.slice(i + 1)) expect(Math.abs(a.at[0] - b.at[0]) > 0.9 * Math.max(a.long, b.long) || Math.abs(a.at[1] - b.at[1]) > 0.7).toBe(true);
});
