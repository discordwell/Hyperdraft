// Mana (T4 unit fall-play): one source a turn, its colour every turn, unspent mana gone (promise 1); a pip paid only by
// its colour, and a refusal that names the colour short (promise 2). Each promise is a function of the game it plays,
// and each break runs the same function on a planted copy of the fall, which it must fail.

import { describe, expect, it } from "vitest";
import type { CardFace, CardUid, EncSim, Game, GameState } from "../../../packages/core/src/index.ts";
import { cannotPlay } from "../../../packages/core/src/index.ts";
import { BASIC } from "../content/keys.ts";
import { fallCanPlay } from "../mechanics/fall/cardop.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { costOf, pay, payProblem } from "../mechanics/fall/mana.ts";
import { FALL_TUNING } from "../mechanics/fall/tuning.ts";
import type { FallState, ManaCost } from "../mechanics/types.ts";
import { endTurn, fallIn, inHand, play, read } from "./helpers/fight.ts";
import { HUNT, deal, failsItsCheck, game, withFall, withFallModule } from "./helpers/fixture.ts";

const why = (g: Game, s: GameState, uid: number): string | null => cannotPlay(read(g, s), uid as CardUid);
const first = (g: Game, s: GameState, key: string): number => {
  const [uid] = inHand(g, s, idOf(key));
  if (uid === undefined) throw new Error(`no ${key} in the hand`);
  return uid;
};

/** Promise 1, as `g` plays it: a source laid gives its colour this turn and every turn; a second is refused; what is not spent is gone. */
function oneSourceATurn(g: Game): void {
  let s = deal(g, HUNT.alone, [BASIC.drift, BASIC.drift, BASIC.heat, "rockfish", "rockfish", "nip", "nip"]);
  s = play(g, s, first(g, s, BASIC.drift)).state;
  expect(fallIn(g, s).mana).toMatchObject({ drift: 1, heat: 0 });
  // A second source this turn is refused, and the screen says why.
  expect(why(g, s, first(g, s, BASIC.heat))).toBe("you have laid a source this turn");
  expect(() => play(g, s, first(g, s, BASIC.heat))).toThrow();
  // Turn 2: the Drift unspent on turn 1 is gone; the source gives its one again, and one more source may be laid.
  s = endTurn(g, s).state;
  expect(fallIn(g, s).mana).toMatchObject({ drift: 1, heat: 0 });
  s = play(g, s, first(g, s, BASIC.heat)).state;
  expect(fallIn(g, s).mana).toMatchObject({ drift: 1, heat: 1 });
  // Spent on Rockfish (2), turn 3 gives both again, and no more.
  s = play(g, s, first(g, s, "rockfish")).state;
  expect(fallIn(g, s).mana).toMatchObject({ drift: 0, heat: 0 });
  s = endTurn(g, s).state;
  expect(fallIn(g, s).mana).toMatchObject({ drift: 1, heat: 1, glow: 0, any: 0 });
}

/** Promise 2, as `g` plays it: Jet's Heat is paid by Heat alone, and the refusal names Heat. */
function pipsByColour(g: Game): void {
  let s = deal(g, HUNT.alone, ["jet", "jet", "rockfish", "rockfish", "nip", "nip", BASIC.drift]);
  s = withFall(g, s, (f) => {
    f.mana = { glow: 0, drift: 3, heat: 0, any: 0 };
  });
  expect(why(g, s, first(g, s, "jet"))).toBe("1 Heat short");
  expect(() => play(g, s, first(g, s, "jet"), 1)).toThrow();
  // With the Heat, Jet plays, and the generic part takes the Drift.
  s = withFall(g, s, (f) => {
    f.mana = { glow: 0, drift: 1, heat: 1, any: 0 };
  });
  s = play(g, s, first(g, s, "jet"), 1).state;
  expect(fallIn(g, s).mana).toMatchObject({ drift: 0, heat: 0 });
}

/** The fall with its `canPlay` reading a planted state. */
const plantedCanPlay = (plant: (s: FallState) => FallState): Game =>
  withFallModule(game, { canPlay: (es: EncSim, s: FallState, card: CardUid, face: CardFace) => fallCanPlay(es, plant(s), card, face) });

describe("mana", () => {
  it("promise 1: one source a turn is laid; each gives one mana of its colour every turn; unspent mana is gone at the turn's end", () => {
    oneSourceATurn(game);
  });

  it("break: a second source laid in a turn caught by promise 1's play", () => {
    // The planted fall forgets a source was laid this turn.
    failsItsCheck(() => oneSourceATurn(plantedCanPlay((s) => ({ ...s, laid: false }))));
  });

  it("promise 2: a cost's coloured part is paid only by that colour, and the refusal says which colour is short", () => {
    pipsByColour(game);
  });

  it("break: a pip paid by another colour caught by promise 2's refusal", () => {
    // The planted fall pools every colour as mana of any colour before it asks whether the cost is paid.
    const pooled = (s: FallState): FallState => ({ ...s, mana: { glow: 0, drift: 0, heat: 0, any: s.mana.glow + s.mana.drift + s.mana.heat + s.mana.any } });
    failsItsCheck(() => pipsByColour(plantedCanPlay(pooled)));
  });

  it("promise 2: a cost two colours short names both, and a generic shortfall says mana", () => {
    const s = { mana: { glow: 0, drift: 0, heat: 0, any: 0 }, sources: [] } as unknown as FallState;
    expect(payProblem(s, { generic: 1, pips: { glow: 1, heat: 2 } })).toBe("1 Glow and 2 Heat short");
    expect(payProblem({ ...s, mana: { glow: 1, drift: 0, heat: 0, any: 0 } }, { generic: 2, pips: { glow: 1 } })).toBe("2 mana short");
  });

  it("promise 2: a seam pays either of its colours, chosen for the whole cost, and rests once spent", () => {
    // A Glow-and-Drift seam and a Drift: the cost wants one of each, so the seam must go to Glow.
    const s = { mana: { glow: 0, drift: 1, heat: 0, any: 0 }, sources: [{ card: 1, colours: ["glow", "drift"], laid: 1, rested: false }] } as unknown as FallState;
    const cost: ManaCost = { generic: 0, pips: { glow: 1, drift: 1 } };
    expect(payProblem(s, cost)).toBeNull();
    pay(s, cost);
    expect(s.mana.drift).toBe(0);
    expect(s.sources[0]!.rested).toBe(true);
    expect(payProblem(s, { generic: 1, pips: {} })).toBe("1 mana short");
  });

  it("promise 2: mana of any colour (Change Colour) pays a pip, after the colour's own", () => {
    const s = { mana: { glow: 0, drift: 1, heat: 0, any: 1 }, sources: [] } as unknown as FallState;
    pay(s, { generic: 1, pips: { heat: 1 } });
    expect(s.mana).toMatchObject({ drift: 0, any: 0 });
  });

  it("promise 2: under F8's one-pip arm a scaler's two pips are one, and its mana value stays", () => {
    const shark = { kind: "follower", faces: [{ cost: { generic: 1, pips: { glow: 2 } }, body: { power: 2, toughness: 3 } }, { cost: { generic: 1, pips: { glow: 2 } }, body: { power: 2, toughness: 3 } }] } as const;
    expect(costOf(shark, 0, FALL_TUNING)).toEqual({ generic: 1, pips: { glow: 2 } });
    expect(costOf(shark, 0, { ...FALL_TUNING, scalerPips: 1 })).toEqual({ generic: 2, pips: { glow: 1 } });
  });
});
