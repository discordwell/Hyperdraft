// What is painted for her arms in a fight (look/high-arms.ts, look/grips.ts).
import { afterEach, expect, it, vi } from "vitest";

vi.mock("../client/her-layer.tsx", () => ({ under: () => ({ hold: { append: () => undefined } }) }));
vi.mock("../look/jib.ts", async (original) => ({ ...(await original<object>()), jib: (g: unknown, _d: number, arm: { readonly line: readonly { readonly y: number }[] }, from: number, to: number) => { if (to - from >= 1) laid.push({ g, from: arm.line[from]!.y, to: arm.line[to]!.y }); } }));
vi.mock("../look/art.ts", async (original) => ({ ...(await original<object>()), picture: async (name: string) => painted(name) }));
const all = new Map<string, object>(), painted = (name: string): object => { const had = all.get(name) ?? { width: 40, height: 60, naturalWidth: 40, naturalHeight: 60 }; all.set(name, had); return had; };
/** Every piece of an arm that was drawn: on which sheet, and how high it begins and ends. */
const laid: { readonly g: unknown; readonly from: number; readonly to: number }[] = [];
/** Each tint that was asked for on any sheet. */
const tints: string[] = [];
const canvas = (): object => {
  const it = { width: 40, height: 60, cloneNode: () => ({ ...it }), getContext: () => g };
  const g: unknown = new Proxy({}, { get: (_, k) => (k === "getImageData" ? (_x: number, _y: number, w: number, h: number) => ({ width: w, height: h, data: new Uint8ClampedArray(4 * w * h).fill(255) }) : () => ({ addColorStop: () => undefined })), set: (_, k, to) => { if (k === "filter") tints.push(String(to)); return true; } });
  return it;
};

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

// Regression (2026-12-24): every hand that was pulled up to a ship lay on her side for a moment cut off at the wrist, and only then an arm stood on her back.
it("a hand that is led past her, up or down, fast or slowly, has all of its arm in every picture", async () => {
  vi.stubGlobal("document", { createElement: canvas }); const { armsOn } = await import("../look/high-arms.ts"), { ledPast } = await import("../look/led.ts"), { herBack } = await import("../look/art.ts"), arms = await armsOn(canvas() as HTMLCanvasElement, canvas() as HTMLCanvasElement), was = { ...herBack }, top = 440, foot = 590, x = 700; arms.size(1728, 934, 1);
  Object.assign(herBack, { at: () => top, belly: () => foot, from: () => 200, post: () => false }); let now = 1;
  for (const size of [18, 27]) for (const [from, to] of [[foot + 95, top - 220], [top - 220, foot + 95]] as const) for (const steps of [6, 30, 200]) {
    let led: ReturnType<typeof ledPast> | null = null; const sides: boolean[] = []; arms.draw([], (now += 1), false);
    for (let i = 0; i <= steps + 20; i++) {
      const y = from + (to - from) * Math.min(1, i / steps); led = ledPast(led, { y, top, foot, size, hangs: 95 }); sides.push(led.under); laid.length = 0;
      arms.draw([{ id: "a0", looks: "plain", metal: false, root: { x, y: led.under ? foot : top }, out: { x: 0, y: led.under ? 1 : -1 }, palm: { x: x + (i % 2), y }, on: null, passes: led.up, size, shut: 0, tremble: 0, tired: 0, limp: 0, lit: 1 }], (now += 0.016), false);
      const says = `${size}, ${steps} steps, at ${Math.round(y)}`, ends = laid.filter((q) => Math.abs(q.to - y) < 3 * size); expect(ends.length, `${says}: an arm goes up to it`).toBeGreaterThan(0);
      expect(laid.some((q) => Math.abs(q.from - (led!.under ? foot : top)) < 20), `${says}: from behind her`).toBe(true);
    }
    expect(sides.filter((q, i) => i > 0 && q !== sides[i - 1]).length, "it changes sides once").toBe(1); expect(led!.under).toBe(to > foot);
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
it("a hand that hangs under her and can do nothing now has less colour than one that can", async () => {
  vi.stubGlobal("document", { createElement: canvas }); const { armsOn } = await import("../look/high-arms.ts"), arms = await armsOn(canvas() as HTMLCanvasElement, canvas() as HTMLCanvasElement); arms.size(1440, 800, 1);
  const colour = (limp: number): number => { arms.draw([], 0, true); tints.length = 0; arms.draw([{ id: "a0", looks: "plain", metal: false, root: { x: 400, y: 500 }, out: { x: 0, y: 1 }, palm: { x: 400, y: 600 }, on: null, size: 16, shut: 0, tremble: 0, tired: 0, limp, lit: 0, passes: 0 }], 1 + limp, true); return Math.min(1, ...tints.map((q) => Number(/saturate\(([\d.]+)\)/.exec(q)?.[1] ?? 1))); };
  expect(colour(0)).toBe(1); expect(colour(1)).toBeLessThan(0.5);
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
