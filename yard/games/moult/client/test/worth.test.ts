// The fists on the bar of her Shell are the number on the Moult button. Two strangers in a row could not work the number
// out (2026-12-23: "it said 0, 1, 3, 8 and I could not work out why"), so the bar is cut into what makes it.

import { describe, expect, it } from "vitest";
import type { CaseId, GameState } from "../../../../packages/core/src/index.ts";
import { createLog, newRun, observe, relicId, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { Fight, MoultView } from "../../mechanics/moult.ts";
import { ANY, viewOf } from "../../mechanics/moult.ts";
import { cutOf, fistsOn, spanOf, wouldWear } from "../stage/worth.ts";
import { engine } from "../engine.tsx";
import { encounterOf } from "../table.tsx";
import { fights } from "./fights.ts";

/** What the button says, as the bar has it. */
const counted = (v: MoultView): number => fistsOn(cutOf(v)) + (v.moult.cord ?? 0);

type Made = { readonly relics?: readonly string[]; readonly on: number; readonly mech?: Partial<Fight>; readonly things?: { readonly lost?: number }; readonly trophies?: number; readonly caseId?: string };
function made({ relics = [], on, mech = {}, things = {}, trophies = 0, caseId = "a1_watchman" }: Made): MoultView {
  const state: GameState = newRun(game, { seed: seed(1), difficulty: "regular" });
  state.run.relics.push(...relics.map((r) => relicId(r)));
  if (trophies > 0) state.run.mech = { ...state.run.mech, moult: { ...(state.run.mech?.["moult" as never] as object), trophies } } as never;
  startEncounter({ game, state, log: createLog(false) }, { caseId: caseId as CaseId, soured: false, street: null });
  if (state.screen.screen !== "encounter") throw new Error("no fight");
  const { enc } = state.screen, m = enc.mech!["moult"] as unknown as Fight & { things: object };
  enc.player.block = on;
  Object.assign(m, { idle: 0 }, mech);
  Object.assign(m.things, things);
  return viewOf(encounterOf(observe(game, state))!)!;
}

describe("the fists on the bar", () => {
  it("are the number on the button in every fight there is", () => {
    for (const { id, seen } of fights(1)) for (const o of seen) {
      const v = viewOf(encounterOf(o)!)!;
      expect(counted(v), id).toBe(v.moult.might);
    }
  });

  const THINGS: Readonly<Record<string, Omit<Made, "on">>> = {
    "nothing": {},
    "Thick, but It Pinches+": { mech: { tight: 1, tightPer: 4 } },
    "the Bed to Grow Strong In": { relics: ["bed"] },
    "the Bloody Apron": { relics: ["apron"], things: { lost: 8 } },
    "the Apron and the Bed": { relics: ["apron", "bed"], things: { lost: 13 } },
    "the Trophy Cord": { relics: ["cord"], trophies: 2 },
    "the Shoehorn": { relics: ["shoehorn"] },
    "a shell without end": { mech: { boundless: true } },
    "one who drinks of it": { caseId: "a3_seam" },
  };
  for (const [name, made_] of Object.entries(THINGS)) it(`are the number on the button with ${name}`, () => {
    for (const on of [0, 1, 4, 5, 7, 12, 15, 22, 30, 35, 58, 120]) for (const was of [{ old: 0 }, { old: 3 }, { old: 15 }, { old: ANY }, { old: 0, idle: 6 }, { old: 0, idle: ANY }]) {
      const v = made({ ...made_, on, mech: { ...made_.mech, holds: Math.max(30, on), ...was } });
      expect(counted(v), `${on} on, ${JSON.stringify(was)}`).toBe(v.moult.might);
    }
  });

  it("have half the length under them where the Shell is still on from last turn, and what is begun has none", () => {
    const { pieces, rest } = cutOf(made({ on: 17, mech: { old: 10 } }));
    expect(pieces.map((p) => p.to - p.from)).toEqual([2.5, 2.5, 2.5, 2.5, 5]);
    expect(rest).toEqual({ from: 15, to: 17, full: 20 });
  });
  it("are never off the bar's end", () => {
    for (const v of [made({ on: 30, relics: ["apron"], things: { lost: 40 }, mech: { old: 30 } }), made({ on: 200, mech: { boundless: true } }), made({ on: 0, relics: ["shoehorn"], mech: { holds: 5 } })]) {
      const cut = cutOf(v);
      expect(cut.pieces.at(-1)!.to).toBeLessThanOrEqual(spanOf(v, cut.end));
    }
  });
});

// No card showed what it adds, on the bar or on her body: the page asked whether a step was told in a way that was always yes (2026-12-23).
it("a card pointed at shows the Shell it leaves her in, and none while a step is told", () => {
  const state = newRun(game, { seed: seed(3), difficulty: "regular", relics: [], deck: ["plate", "cut", "plate", "cut", "plate"].map((card) => ({ card, upgraded: false })) } as never);
  startEncounter({ game, state, log: createLog(false) }, { caseId: "a1_watchman" as CaseId, soured: false, street: null });
  const obs = engine.observe(state), enc = encounterOf(obs)!, uid = (card: string): number => enc.hand.find((c) => (c.card as string) === card)!.uid as unknown as number;
  const m = { obs, shown: obs, legal: engine.legal(obs) } as never;
  expect(wouldWear(m, uid("plate"))).toBe(enc.block + 7);
  expect(wouldWear(m, uid("cut"))).toBeNull();
  expect(wouldWear(m, null)).toBeNull();
  expect(wouldWear({ ...(m as object), shown: engine.observe(state) } as never, uid("plate"))).toBeNull();
});
