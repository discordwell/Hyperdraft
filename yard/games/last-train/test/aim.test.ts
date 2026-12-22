// The sight, on the fake port: where the train's hits land, how the player moves it, and the foes that stand in the way.

import { describe, expect, it } from "vitest";
import type { TrainCtx } from "../mechanics/types.ts";
import { playCard } from "../mechanics/train/acts.ts";
import { aimMenu, aimOf, aimPayload, aimProblem, setAim } from "../mechanics/train/aim.ts";
import { settleFoes } from "../mechanics/train/foes.ts";
import { runTrain } from "../mechanics/train/run.ts";
import type { FakeFight } from "./helpers/fake-port.ts";
import { addCard, fakeCtx, fakeFight, onFlatcar } from "./helpers/fake-port.ts";

// uids 100 to 103, in board order.
const RUSTLER = 100;
const HEELER = 101;
const PUP = 102;
const BULL = 103;

/** Four foes, those of `way` standing in the train's way, and a Headbutt on carriage 1. */
function fight(...way: readonly number[]): { readonly f: FakeFight; readonly ctx: TrainCtx } {
  const f = fakeFight([
    { key: "rustler", hp: 28, at: "aboard" },
    { key: "heeler", hp: 18, at: "alongside" },
    { key: "heeler", hp: 12, at: "alongside" },
    { key: "yard_bull", hp: 44, at: "ahead" },
  ]);
  for (const x of f.foes) x.inWay = way.includes(x.uid);
  const ctx = fakeCtx(f, { flatcars: 4 });
  onFlatcar(ctx, f, 1, addCard(f, 1, "headbutt"));
  return { f, ctx };
}

const foe = (f: FakeFight, uid: number) => f.foes.find((x) => x.uid === uid)!;
const name = (uid: number): string => ({ [RUSTLER]: "Rustler", [HEELER]: "Heeler 1", [PUP]: "Heeler 2", [BULL]: "Yard Bull" })[uid] ?? `foe ${uid}`;

describe("the sight", () => {
  it("rests on the weakest foe, the first on the board of those tied, and follows it", () => {
    const { f, ctx } = fight();
    expect(aimOf(ctx)).toBe(PUP);
    foe(f, HEELER).hp = 12;
    expect(aimOf(ctx)).toBe(HEELER);
    foe(f, BULL).hp = 3;
    expect(aimOf(ctx)).toBe(BULL);
  });

  it("stays on the foe the player set it on until that foe falls, then rests on the weakest again", () => {
    const { f, ctx } = fight();
    setAim(ctx, BULL);
    runTrain(ctx, "run");
    runTrain(ctx, "run");
    expect([foe(f, BULL).hp, foe(f, PUP).hp]).toEqual([40, 12]);
    foe(f, BULL).hp = 0;
    settleFoes(ctx);
    expect([ctx.s.aim, aimOf(ctx)]).toEqual([null, PUP]);
  });

  it("moves any number of times in a turn, and the list offers it only until it has moved", () => {
    const { ctx } = fight();
    expect(aimMenu(ctx)).toEqual([RUSTLER, HEELER, BULL].map(aimPayload));
    setAim(ctx, BULL);
    expect(aimMenu(ctx)).toEqual([]);
    expect(aimProblem(ctx, aimPayload(RUSTLER), name)).toBeNull();
    setAim(ctx, RUSTLER);
    expect(aimOf(ctx)).toBe(RUSTLER);
  });

  it("skips the foes this hit has felled, and is null with none standing", () => {
    const { f, ctx } = fight();
    expect(aimOf(ctx, [PUP])).toBe(HEELER);
    for (const x of f.foes) x.hp = 0;
    expect(aimOf(ctx)).toBeNull();
  });
});

describe("a foe in the train's way", () => {
  it("takes a carriage's single hits, the weakest of those in the way first, whatever the sight was on", () => {
    const { f, ctx } = fight(RUSTLER, BULL);
    setAim(ctx, PUP);
    expect(aimOf(ctx)).toBe(RUSTLER);
    foe(f, RUSTLER).hp = 0;
    expect(aimOf(ctx)).toBe(BULL);
    foe(f, BULL).hp = 0;
    expect(aimOf(ctx)).toBe(PUP);
  });

  it("is passed by a card from the hand and by a hit on every foe", () => {
    const { f, ctx } = fight(BULL);
    addCard(f, 2, "headbutt");
    playCard(ctx, 2, PUP);
    expect(foe(f, PUP).hp).toBe(6);
    onFlatcar(ctx, f, 1, addCard(f, 3, "scalding_jet"));
    ctx.s.heat = 2;
    runTrain(ctx, "run");
    expect(f.foes.map((x) => x.hp)).toEqual([21, 11, 0, 37]);
  });

  it("keeps the sight off a foe behind it, and says who stands in the way", () => {
    const { ctx } = fight(RUSTLER, BULL);
    expect(aimProblem(ctx, aimPayload(PUP), name)).toBe("your train can't reach Heeler 2 while Rustler and Yard Bull stand in the way");
    expect(aimProblem(ctx, aimPayload(BULL), name)).toBeNull();
    expect(aimProblem(ctx, aimPayload(999), name)).toBe("that foe is not in this fight now");
    expect(aimProblem(ctx, "aim:x", name)).toContain("sets the sight on no foe");
    expect(aimMenu(ctx)).toEqual([aimPayload(BULL)]);
  });
});
