// The second row of a desk's plate (ui/plate/under.ts): the plate is as high as what it says. Regression (the coordinator,
// 2026-12-24): under every figure a white box stood half empty from a fight's first second until something lasted on it.

import { beforeAll, describe, expect, it, vi } from "vitest";
import type { PlateModel } from "../src/game.ts";
import { BoxContext } from "../src/app/box.ts";
import { StoreContext } from "../src/app/context.tsx";
import { boxFor } from "../src/layout/screens.ts";
import { Plate } from "../src/ui/plate/Plate.tsx";
import { testStore } from "./helpers.ts";
import { mounted } from "./mounted.ts";

const DESK = boxFor({ w: 1440, h: 900 }, "desk");
if (!DESK.ok) throw new Error("no box");
const box = DESK.box;
const foe: PlateModel = { figure: "foe", hp: 20, maxHp: 30, block: 0, owner: "enemy", statuses: [], intent: null };
const POISON = [{ glyph: "guard", n: 2, tip: "Two." }];

type Moves = { readonly keys: readonly Record<string, string>[]; readonly how: KeyframeAnimationOptions; onfinish?: () => void };
const moves: Moves[] = [];
/** The size of the row, and of the plate with it and without. */
const ROW = 27, ONE = 38;

/** A plate on a page that has sizes, and what it is drawn with next. `tall`: as high as its rect. */
async function stands(speed: "normal" | "instant", tall = false) {
  const { store } = testStore({ speed });
  const of = (plate: PlateModel) => (
    <StoreContext.Provider value={store as never}>
      <BoxContext.Provider value={box}>
        <Plate plate={plate} name="The foe" rect={{ x: 0, y: 0, w: 200, h: 76 }} {...(tall ? { tall } : {})} />
      </BoxContext.Provider>
    </StoreContext.Provider>
  );
  moves.length = 0;
  const page = await mounted(of(foe));
  const row = () => page.styles("data-status-row").length;
  return { row, chips: () => page.styles("data-status").length, plate: () => page.styleOf("data-plate-of", "foe"), says: (p: Partial<PlateModel>) => page.after(() => page.draw(of({ ...foe, ...p }))), after: page.after };
}

beforeAll(async () => {
  await mounted(null);
  type Knot = { readonly attrs: Map<string, string>; readonly style: Record<string, unknown>; all(): Knot[]; parentNode: Knot | null };
  const isRow = (k: Knot) => k.attrs.has("data-status-row"), at = (Element as unknown as { readonly prototype: object }).prototype;
  Object.defineProperty(at, "offsetHeight", { get(this: Knot) { return isRow(this) ? ROW : this.style["minHeight"] !== undefined ? 76 : ONE + (this.all().some((k) => isRow(k) && k.style["display"] !== "none") ? ROW + 5 : 0); } });
  Object.assign(at, {
    closest(this: Knot, what: string) { for (let k: Knot | null = this; k !== null; k = k.parentNode) if (what === ".plate" && k.attrs.get("class") === "plate") return k; return null; },
    animate(keys: Moves["keys"], how: KeyframeAnimationOptions) { const m = { keys, how, cancel() {} }; moves.push(m); return m; },
  });
});

describe("a desk's plate", () => {
  it("is one row high while it has nothing to say under it, however high its place is", async () => {
    const p = await stands("normal");
    expect(p.row()).toBe(0);
    expect(p.plate()["minHeight"]).toBeUndefined();
  });

  it("grows round the first sign, which stands there at once, and is not drawn anew for the second", async () => {
    const p = await stands("normal");
    await p.says({ statuses: POISON });
    expect([p.row(), p.chips()]).toEqual([1, 1]);
    expect(moves.map((m) => m.keys.map((k) => k["height"]))).toEqual([["0px", `${ROW}px`]]);
    expect(moves[0]!.how.delay).toBe(0);
    await p.says({ statuses: [...POISON, { glyph: "hit", n: 1, tip: "One." }] });
    expect(moves).toHaveLength(1);
  });

  it("closes once the last sign has gone, the sign itself at once", async () => {
    const p = await stands("normal");
    await p.says({ statuses: POISON });
    await p.says({});
    expect([p.row(), p.chips()]).toEqual([1, 0]);
    expect(moves.at(-1)!.keys.map((k) => k["height"])).toEqual([`${ROW}px`, "0px"]);
    await p.after(() => moves.at(-1)!.onfinish!());
    expect(p.row()).toBe(0);
  });

  it("does not stir while a blow runs out on its bar", async () => {
    vi.useFakeTimers({ toFake: ["performance"] });
    const p = await stands("normal");
    await p.says({ hp: 14 });
    vi.advanceTimersByTime(100);
    await p.says({ hp: 14, statuses: POISON });
    expect(moves.at(-1)!.how.delay).toBe(420);
    vi.useRealTimers();
  });

  it("opens and closes at once where replays are instant, and never where it is as high as its place", async () => {
    const p = await stands("instant");
    await p.says({ statuses: POISON });
    await p.says({});
    expect([p.row(), moves.length]).toEqual([0, 0]);
    const whole = await stands("normal", true);
    expect(whole.plate()["minHeight"]).toBe("76px");
    await whole.says({ statuses: POISON });
    await whole.says({});
    expect([whole.row(), moves.length]).toEqual([0, 0]);
  });
});
