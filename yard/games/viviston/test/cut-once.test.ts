// What is painted for her arms in a fight (look/high-arms.ts, look/grips.ts).
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Spot } from "../client/fight/arms-types.ts";

vi.mock("../client/her-layer.tsx", () => ({ under: () => ({ hold: { append: () => undefined } }) }));
vi.mock("../look/jib.ts", async (original) => ({ ...(await original<object>()), jib: (g: unknown, _d: number, arm: { readonly line: readonly Spot[]; readonly from: number }, from = 0, to = arm.line.length - 1) => { if (to - from >= 1) laid.push({ g, from: arm.line[from]!.y, to: arm.line[to]!.y, out: arm.line.slice(Math.max(from, arm.from), to + 1) }); } }));
vi.mock("../look/art.ts", async (original) => ({ ...(await original<object>()), picture: async (name: string) => painted(name) }));
const all = new Map<string, object>(), painted = (name: string): object => { const had = all.get(name) ?? { width: 40, height: 60, naturalWidth: 40, naturalHeight: 60 }; all.set(name, had); return had; };
/** Every piece of an arm that was drawn: on which sheet, and how high it begins and ends. */
const laid: { readonly g: unknown; readonly from: number; readonly to: number; /** Every step of it, from where it is outside of her. */ readonly out: readonly Spot[] }[] = [];
/** Each tint that was asked for on any sheet. */
const tints: string[] = [];
const canvas = (): object => {
  const it = { width: 40, height: 60, cloneNode: () => canvas(), getContext: () => g };
  const g: unknown = new Proxy({}, { get: (_, k) => (k === "getImageData" ? (_x: number, _y: number, w: number, h: number) => ({ width: w, height: h, data: new Uint8ClampedArray(4 * w * h).fill(255) }) : () => ({ addColorStop: () => undefined })), set: (_, k, to) => { if (k === "filter") tints.push(String(to)); return true; } });
  return it;
};

beforeEach(() => { vi.stubGlobal("Path2D", function () { return new Proxy({}, { get: () => () => undefined }); }); });
afterEach(() => vi.unstubAllGlobals());

// Regression (2026-12-24): each hand she grew herself was cut anew for every fight, and what was made of it was kept for good: two pictures more for each of them with every fight on one page.
it("a second fight paints none of her hands again", async () => {
  let made = 0;
  vi.stubGlobal("document", { createElement: () => { made++; return canvas(); } });
  const { armsOn } = await import("../look/high-arms.ts"), { inHands } = await import("../look/parts.ts"), behind = canvas() as HTMLCanvasElement, front = canvas() as HTMLCanvasElement;
  const fight = async (): Promise<number> => { const before = made, arms = await armsOn(behind, front); for (const part of inHands()) arms.spans!(part, 30, 40, 200); await new Promise((r) => setTimeout(r, 0)); return made - before; };
  expect(await fight(), "each is painted once").toBeGreaterThan(inHands().length);
  expect(await fight()).toBe(0);
});

// Regression (2026-12-24): on the high wall of the Glasshouse only her wrist lay before the panes, and ended there in a straight cut.
it("a hand on a high wall has all of its arm before that, and on any other hull only its wrist", async () => {
  vi.stubGlobal("document", { createElement: canvas }); const { armsOn } = await import("../look/high-arms.ts"), front = canvas() as HTMLCanvasElement, arms = await armsOn(canvas() as HTMLCanvasElement, front); arms.size(1440, 800, 1);
  const before = (tall: boolean): { readonly from: number; readonly to: number } => {
    arms.draw([], 0, true); laid.length = 0; arms.draw([{ id: "a0", looks: "plain", metal: false, root: { x: 400, y: 500 }, out: { x: 0, y: -1 }, palm: { x: 420, y: 200 }, on: { x: 420, y: 180, r: 30, is: "ship", hull: "over", tall }, size: 16, shut: 0, tremble: 0, tired: 0, limp: 0, lit: 0 }], tall ? 2 : 1, true);
    const all = laid.filter((q) => q.g === front.getContext("2d")); expect(all.length).toBeGreaterThan(0); all.slice(1).forEach((q, i) => expect(q.from, "each piece begins where the one before it ends, or sooner").toBeGreaterThanOrEqual(all[i]!.to)); return { from: all[0]!.from, to: all.at(-1)!.to };
  };
  const wrist = before(false), arm = before(true); expect(arm.to).toBeCloseTo(wrist.to); expect(wrist.from - wrist.to).toBeLessThan(60); expect(arm.from, "from the line of her back").toBeGreaterThan(470);
});

// Regression (2026-12-24): every hand that was pulled up to a ship lay on her side for a moment cut off at the wrist, and only then an arm stood on her back. And when it had one, the arm that it left was drawn back into her by itself, a stick with a round end that no hand was at.
it("a hand that is led past her or round her, fast or slowly, has one arm in every picture, and that ends in it", async () => {
  vi.stubGlobal("document", { createElement: canvas }); const { armsOn } = await import("../look/high-arms.ts"), { ledPast } = await import("../look/led.ts"), { herBack } = await import("../look/art.ts"), front = canvas() as HTMLCanvasElement, behind = canvas() as HTMLCanvasElement, fore = front.getContext("2d"), arms = await armsOn(behind, front), was = { ...herBack }, top = 440, foot = 590, from = 300, till = 1100, low = foot + 95, high = top - 220; arms.size(1728, 934, 1);
  Object.assign(herBack, { at: (x: number) => (x < 200 || x > 1200 ? null : top), belly: (x: number) => (x < 200 || x > 1200 ? null : foot), from: () => 200, post: () => false }); let now = 1;
  const up = [[700, low], [700, high]] as const, round = [[1000, low], [1250, low], [1250, high]] as const;
  // Its way, how often its arm is another one, whether that comes from under her at the end; and whether it is let go for the last length of it.
  for (const [says, way, changes, under, alone] of [
    ["up", up, 1, false, false], ["down", up.toReversed(), 1, true, false], ["down by itself", up.toReversed(), 1, true, true], ["up and aslant", [[500, low], [900, high]], 1, false, false], ["up, and past her head down again", [...up, [1250, high], [1250, low]], 1, false, false],
    ["round her head", round, 0, true, false], ["round her head and in over her back", [...round, [700, high]], 0, true, false], ["round her head and home again", [...round, [1000, low]], 0, true, true], ["up, past her head and home", [...up, [1250, high], [1250, low], [1000, low]], 2, true, true],
  ] as const) for (const size of [18, 27]) for (const steps of [3, 6, 30, 200]) {
    let led: ReturnType<typeof ledPast> | null = null; const sides: boolean[] = []; arms.draw([], (now += 1), false);
    for (let k = 1; k < way.length; k++) for (let i = 0; i <= steps + 20; i++) {
      const [a, b] = [way[k - 1]!, way[k]!], t = Math.min(1, i / steps), x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, had = led?.under, at = { x: x + (sides.length % 2) * 0.6, y };
      led = ledPast(led, { at, her: { from, till, top: () => top, foot: () => foot }, size, hangs: 95, alone: alone && k === way.length - 1 }); sides.push(led.under); laid.length = 0;
      const line = led.under ? foot : top, root = Math.max(from, Math.min(till, x)), where = `${says}, ${size}, ${steps} steps, at ${Math.round(x)} ${Math.round(y)}`;
      arms.draw([{ id: "a0", looks: "plain", metal: false, root: { x: root, y: line }, out: { x: 0, y: led.under ? 1 : -1 }, palm: at, on: null, passes: led.up, size, shut: 0, tremble: 0, tired: 0, limp: 0, lit: alone && k === way.length - 1 ? 0 : 1 }], (now += 0.016), false);
      const arm = laid.filter((q) => q.g !== fore), ends = arm.at(-1)?.to ?? NaN; expect(Math.abs((arm[0]?.from ?? NaN) - line), `${where}: from behind her`).toBeLessThan(20); arm.slice(1).forEach((q, n) => expect(Math.abs(q.from - arm[n]!.to), `${where}: one arm, and no other`).toBeLessThan(12)); for (const q of laid) if (q.g === fore) expect(q.to, `${where}: and its wrist again before the hull`).toBeCloseTo(ends); expect(Math.abs(ends - y), `${where}: up to the hand`).toBeLessThan(3 * size);
      /* what is behind her is not seen */ for (const q of arm) if (q.g !== behind.getContext("2d")) for (const at of q.out) expect(at.x < 200 + size || at.x > 1200 - size || at.y > foot - 0.75 * size || at.y < top + 0.75 * size, `${where}: no piece of it is missing before her, at ${Math.round(at.x)} ${Math.round(at.y)}`).toBe(true);
      if (x > 200 && x < 1200 && (led.under ? y < foot + size : y > top - size)) expect(arm.flatMap((q) => q.out.slice(1).map((at, n) => Math.hypot(at.x - q.out[n]!.x, at.y - q.out[n]!.y))).reduce((a, b) => a + b, 0), `${where}: a hand that is before her has an arm that is seen`).toBeGreaterThan(1.5 * size);
      if (had !== undefined && had !== led.under && !alone && steps === 200) expect(Math.abs((led.under ? y - foot : top - y) - 2 * size), `${where}: another one as its wrist passes her edge`).toBeLessThan(0.3 * size);
    }
    expect(sides.filter((q, i) => i > 0 && q !== sides[i - 1]).length, `${says}, ${size}, ${steps} steps: how often it is another one`).toBe(changes); expect(led!.under, says).toBe(under);
  }
  Object.assign(herBack, was);
});

// Regression (2026-12-24): what she holds out over her tail leans in over her, and as she rose and sank its arm slid off her stem: it began on her flukes, or in the black beside her.
it("an arm begins on her, however the hand at its end lies over her tail or beside it", async () => {
  vi.stubGlobal("document", { createElement: canvas }); const { armsOn } = await import("../look/high-arms.ts"), { herBack } = await import("../look/art.ts"), arms = await armsOn(canvas() as HTMLCanvasElement, canvas() as HTMLCanvasElement), was = { ...herBack }; arms.size(844, 390, 1);
  Object.assign(herBack, { at: (x: number) => (x < 180 ? null : x < 256 ? 270 : 285), from: () => 260, post: () => false });
  const foot = (x: number, y: number, leans: number): number => { const begins = { x, y }, whole = { x: x + 5 * Math.sin(leans), y: y - 5 * Math.cos(leans) }; arms.draw([{ id: "h0", looks: "plain", metal: false, root: { x: 260, y: 345 }, palm: begins, on: null, size: 10, shut: 0, tremble: 0, tired: 0, limp: 0, lit: 0, cuff: { begins, whole, half: [6, 6], elbow: begins, shade: { of: canvas() as HTMLCanvasElement, x: 0, mid: 0, half: 1 }, past: false, dim: 0 } }], y, true); return arms.ends!("h0")!.foot.x; };
  for (const sinks of [-6, -3, 0, 3, 6]) for (const [x, leans] of [[163, 0.93], [270, 0.8]] as const) expect(foot(x, 244 + sinks, leans), `at ${x}, ${sinks} lower`).toBeGreaterThan(250); Object.assign(herBack, was);
});

// "I thought it was done", said of a hand that could act (a stranger, 2026-12-24); and one that a ship had cut and that could do nothing hung there as pink as the others.
it("a hand that can do nothing now has less colour than one that can: under her, on her back, and led where it would be let go of", async () => {
  vi.stubGlobal("document", { createElement: canvas }); const { armsOn } = await import("../look/high-arms.ts"), arms = await armsOn(canvas() as HTMLCanvasElement, canvas() as HTMLCanvasElement); arms.size(1440, 800, 1); let n = 0;
  const colour = (limp: number, as: { readonly out: { readonly x: number; readonly y: number }; readonly palm: { readonly x: number; readonly y: number }; readonly lit: number; readonly passes?: number }): number => { arms.draw([], 0, true); tints.length = 0; arms.draw([{ id: "a0", looks: "plain", metal: false, root: { x: 400, y: 500 }, on: null, size: 16, shut: 0, tremble: 0, tired: 0, limp, ...as }], ++n, true); return Math.min(1, ...tints.map((q) => Number(/saturate\(([\d.]+)\)/.exec(q)?.[1] ?? 1))); };
  for (const as of [{ out: { x: 0, y: 1 }, palm: { x: 400, y: 600 }, lit: 0, passes: 0 }, { out: { x: 0, y: -1 }, palm: { x: 380, y: 490 }, lit: 0 }, { out: { x: 0, y: -1 }, palm: { x: 300, y: 300 }, lit: 1, passes: 1 }, { out: { x: 0, y: -1 }, palm: { x: 300, y: 300 }, lit: 1 }]) { expect(colour(0, as)).toBe(1); expect(colour(1, as)).toBeLessThan(0.65); }
});

// Regression (2026-12-24): what of the window is not her was laid anew for each arm that goes behind her, and that was the most a phone had to work out in a picture of a fight.
it("many arms behind her ask for her outline as one does: once a picture", async () => {
  vi.stubGlobal("document", { createElement: canvas }); const { armsOn } = await import("../look/high-arms.ts"), { herBack } = await import("../look/art.ts"), arms = await armsOn(canvas() as HTMLCanvasElement, canvas() as HTMLCanvasElement), was = { ...herBack }; arms.size(1440, 800, 1);
  let asked = 0; Object.assign(herBack, { at: () => { asked++; return 440; }, belly: () => { asked++; return 590; } });
  const asks = (many: number): number => { arms.draw([], 0, true); asked = 0; arms.draw(Array.from({ length: many }, (_, i) => ({ id: `a${i}`, looks: "plain", metal: false, root: { x: 300 + 90 * i, y: 440 }, out: { x: 0, y: -1 }, palm: { x: 320 + 90 * i, y: 200 }, on: null, passes: 0, size: 16, shut: 0, tremble: 0, tired: 0, limp: 0, lit: 0 })), many, true); return asked; };
  const [none, one, eight] = [asks(0), asks(1), asks(8)]; expect(none).toBe(0); expect(one).toBeGreaterThan(300); expect(eight - one, "seven arms more").toBeLessThan(one); Object.assign(herBack, was);
});

/** The plain hand. */
const PLAIN = ["palm"];
// Two hands that looked the same were taken for each other in two fights (2026-12-24): each has a picture of its own, and it is there.
it("no two hands have one picture in a fight, but for those that wait for their own there", async () => {
  const { gripOf, ownOf } = await import("../look/grips.ts"), { inFight, partOf, standsIn } = await import("../look/parts.ts"), { CARDS } = await import("../content/cards.ts"), { existsSync } = await import("node:fs"), { join } = await import("node:path");
  const all = Object.keys(CARDS).filter((id) => !standsIn(id) && inFight(id) === partOf(id)).map((id) => { const tool = gripOf(id), name = tool === null ? ownOf(id) : ["grip", "part"].map((of) => `${of}-${tool}`).find((q) => existsSync(join(import.meta.dirname, `../look/art/${q}.webp`))) ?? null; return { id, name }; });
  expect(all.flatMap(({ id, name }) => (name === null ? [id] : [])).sort()).toEqual([...PLAIN].sort());
  const named = all.flatMap(({ name }) => (name === null ? [] : [name])); expect(named.filter((q, i) => named.indexOf(q) !== i)).toEqual([]);
});
