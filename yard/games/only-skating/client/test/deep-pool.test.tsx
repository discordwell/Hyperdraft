// The Deep Pool on the page (mechanics/line/deep-pool.ts; docs/yard/only-skating/bosses.md): what stands over Lord Alabaster,
// what LAND's price is made of, and the place's sign while a turn plays.
//
// Regressions (2026-12-24, somebody new to it, four fights): the number over him was the ride's blow on turn 1, a landing's
// once she had a line, and the ride's again with two landings a turn; two of them looked for a hole in 57 Block behind
// LAND's 4, which was the sand's; and all through a ride the sign said ×1 with the wall and the lamp at ×2.
//
// From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/deep-pool.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { DEEP, depthAt } from "../../mechanics/line/deep-pool.ts";
import { edit, endTurn, read } from "../../test/helpers/fight.ts";
import { lineFor, spotFight, unhurt } from "../../test/helpers/spots.ts";
import type { Costs } from "../costs.ts";
import { costsOf } from "../costs.ts";
import { engine } from "../engine.tsx";
import { shortOf } from "../fallen.tsx";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { mechOf } from "../shape.tsx";
import { play, rest } from "../spot-play.ts";
import { PlaceSign } from "../spot-sign.tsx";
import { encounterOf, intentOf, layoutFor } from "../table.tsx";
import { turnOf } from "../turn.tsx";

const start = (parts: readonly string[] = []): GameState => unhurt(spotFight("a3-deep", { parts }));
const walled = (s: GameState, block: number): GameState => edit(game, s, (es) => void (es.enc.player.block = block));
const ride = (s: GameState): GameState => endTurn(game, s, "ride").state;
const him = (s: GameState): number => read(game, s).enc.enemies[0]!.uid as number;
const LAND = (s: GameState): string => `endTurn:land:${him(s)}`;
const costs = (s: GameState, asked: string | null = null): Costs => costsOf(turnOf(s), null, asked, { hp: s.run.hp, block: read(game, s).enc.player.block }, null);
/** The number over him, and what it says of itself. */
const over = (s: GameState, asked: string | null = null) => {
  const enc = encounterOf(engine.observe(s))!, blow = costs(s, asked).blows.get(him(s));
  return { n: blow?.n, pale: blow?.pale, says: intentOf(enc.enemies[0]!, enc, blow)!.chips[0]!.tip };
};
/** The price on LAND and what stands beside it, a pale one in brackets. */
const onLand = (s: GameState): readonly string[] => {
  const c = costs(s, LAND(s)), comes = c.prices.get(LAND(s))!.comes;
  return [typeof comes === "object" && "n" in comes ? String(comes.n) : String(comes), ...c.strips.get(LAND(s))!.map((p) => ((x) => (p.pale ? `(${x})` : x))(`${p.part.why} ${p.n}`))];
};

describe("the number over Lord Alabaster at the Deep Pool", () => {
  it("is what he hits for if she rides, on every turn, with a line and without one", () => {
    let s = start();
    for (let step = 1; step <= 5; step++) {
      const n = DEEP.blow * (step + 1);
      for (const x of [lineFor(s, 0), lineFor(s, 100)]) {
        expect([over(x).n, over(x).pale], `step ${step}`).toEqual([n, false]);
        expect(over(x).says).toContain(`${n} damage if you ride`);
        expect(costs(x).blows.get(him(x))!.ride).toBeUndefined();
      }
      s = ride(s);
    }
  });
  it("stays that with two landings a turn, and with LAND under her finger, where it lies pale", () => {
    const two = lineFor(ride(start(["double_set"])), 100), one = lineFor(ride(start()), 100);
    expect(over(two).n).toBe(DEEP.blow * 3);
    expect(over(one, LAND(one))).toMatchObject({ n: DEEP.blow * 3, pale: true });
    expect(over(one, "endTurn:ride")).toMatchObject({ n: DEEP.blow * 3, pale: false });
  });
});

describe("LAND at the Deep Pool", () => {
  it("has beside its price the hit and the sand it is made of, and behind her Block the sand alone", () => {
    const s = lineFor(ride(start()), 100);
    expect(onLand(s)).toEqual([String(DEEP.blow + DEEP.sand), `hits ${DEEP.blow}`, `place ${DEEP.sand}`]);
    expect(onLand(walled(s, 57))).toEqual([String(DEEP.sand), `(hits ${DEEP.blow})`, `place ${DEEP.sand}`]);
    expect(costs(s).place).toBeNull();
  });
  it("has nothing beside it on turn 1, when nothing falls on her", () => {
    expect(onLand(lineFor(start(), 100))).toEqual(["0"]);
  });
});

describe("Lord Alabaster, felled at the Deep Pool", () => {
  it("has beside the words over him, as he gets back up, how deep she was of how deep it takes, and nothing from there on", () => {
    const said: (string | null)[] = [];
    for (let s = start(), step = 1; step <= DEEP.bottom + 1; step++, s = ride(s)) said.push(shortOf(mechOf(engine.observe(s))!.line.spot.trick)?.says ?? null);
    expect(said).toEqual(["1/3", "2/3", null, null]);
    expect(shortOf(mechOf(engine.observe(unhurt(spotFight("a3-boss"))))!.line.spot.trick)).toBeNull();
  });
});

describe("the sign of the Deep Pool", () => {
  const box = ((b) => (b.ok ? b.box : null))(boxFor({ w: 1728, h: 934 }, "desk"))!;
  /** What the sign says with a fight at rest in this state, or with a turn of it playing. */
  const said = (s: GameState, plays: boolean): string => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer }), o = engine.observe(s);
    const sign = createElement(PlaceSign, { line: mechOf(o)!.line, place: "The Deep Pool", owes: false, lit: false, price: null, paid: null, struck: false, box, l: layoutFor(box, encounterOf(o)!), fresh: false, plays, card: () => null });
    return /×\d+/.exec(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, sign)).replace(/<[^>]*>/g, " "))![0];
  };
  it("turns with the wall and the lamp while a turn plays, and at rest has her step", () => {
    const s = start();
    try {
      for (const down of [0, 1, 2, 5]) {
        play("deep", depthAt(down));
        expect([said(s, true), said(s, false)]).toEqual([`×${down + 1}`, "×1"]);
      }
    } finally {
      rest();
    }
    expect(said(ride(s), true)).toBe("×2");
  });
});
