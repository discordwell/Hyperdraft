// Where the train's hits land (unit foes; synthesis 3.3), on the fake port: a played Semaphore's foe while it stands,
// then the weakest foe while a coupled Semaphore stands, then the boarder on the car nearest the locomotive, a foe
// Ahead, the first foe Alongside, any foe Aboard.

import { describe, expect, it } from "vitest";
import type { TrainCtx } from "../mechanics/types.ts";
import { aimOf } from "../mechanics/train/aim.ts";
import type { FakeFight } from "./helpers/fake-port.ts";
import { addCard, fakeCtx, fakeFight, onFlatcar } from "./helpers/fake-port.ts";

// uids 100 to 103, in board order.
const RUSTLER = 100;
const HEELER = 101;
const PUP = 102;
const BULL = 103;

function fight(): { readonly f: FakeFight; readonly ctx: TrainCtx } {
  const f = fakeFight([
    { key: "rustler", hp: 28, at: "aboard" },
    { key: "heeler", hp: 18, at: "alongside" },
    { key: "heeler", hp: 12, at: "alongside" },
    { key: "yard_bull", hp: 44, at: "ahead" },
  ]);
  const ctx = fakeCtx(f, { flatcars: 4 });
  for (const n of [1, 2, 3]) onFlatcar(ctx, f, n, addCard(f, n, "brace"));
  return { f, ctx };
}

const fell = (f: FakeFight, uid: number): void => {
  f.foes.find((x) => x.uid === uid)!.hp = 0;
};

describe("the train's aim", () => {
  it("lands on a foe Ahead, then the first foe Alongside, then a foe Aboard", () => {
    const { f, ctx } = fight();
    expect(aimOf(ctx)).toBe(BULL);
    fell(f, BULL);
    expect(aimOf(ctx)).toBe(HEELER);
    fell(f, HEELER);
    fell(f, PUP);
    expect(aimOf(ctx)).toBe(RUSTLER);
  });

  it("lands on a boarder first, the one on the carriage nearest the locomotive", () => {
    const { ctx } = fight();
    ctx.s.boarders = { "3": HEELER, "2": RUSTLER };
    expect(aimOf(ctx)).toBe(RUSTLER);
  });

  it("passes over a boarder on a free flatcar: he boards nothing", () => {
    const { ctx } = fight();
    ctx.s.boarders = { "4": RUSTLER };
    expect(aimOf(ctx)).toBe(BULL);
  });

  it("goes to a played Semaphore's foe while it stands, then back to the rule's order", () => {
    const { f, ctx } = fight();
    ctx.s.boarders = { "1": RUSTLER };
    ctx.s.aim = PUP;
    expect(aimOf(ctx)).toBe(PUP);
    fell(f, PUP);
    expect(aimOf(ctx)).toBe(RUSTLER);
  });

  it("goes to the weakest foe while a coupled Semaphore stands, the first on the board of those tied", () => {
    const { f, ctx } = fight();
    ctx.s.weakest = true;
    expect(aimOf(ctx)).toBe(PUP);
    f.foes.find((x) => x.uid === HEELER)!.hp = 12;
    expect(aimOf(ctx)).toBe(HEELER);
  });

  it("skips the foes this hit has felled, and is null with none standing", () => {
    const { f, ctx } = fight();
    expect(aimOf(ctx, [BULL])).toBe(HEELER);
    for (const uid of [RUSTLER, HEELER, PUP, BULL]) fell(f, uid);
    expect(aimOf(ctx)).toBeNull();
  });
});
