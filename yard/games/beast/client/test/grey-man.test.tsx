// What the Grey Man does in his fight that nobody else does: his field takes a card into his palm (client/palm.tsx).
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts games/beast/client/test/grey-man.test.tsx

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { Beat, MotionLevel } from "../../../../packages/shell/src/game.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { foeFight, type ThingPut } from "../../test/helpers/foe-fight.ts";
import { audioOf } from "../audio.ts";
import { cues } from "../beats.tsx";
import client from "../index.tsx";
import { takenAt } from "../palm.tsx";
import type { BeastEvent, BeastState, CageTold, Model, Shape } from "../shape.tsx";
import { ZONE, thingFigure } from "../shape.tsx";
import { PALM, ROOM_ACTS } from "../skin/room-acts.ts";
import { toldAfter } from "../slice.tsx";

const e = client.engine;
type Told = { readonly at: number; readonly told: CageTold | null; readonly beats: readonly Beat[]; readonly event: BeastEvent | null };

/** A fight with him, each step laid out as the replay lays it, with what the page has been told by each cue. */
class Fight {
  s: BeastState;
  readonly him: number;
  constructor(him: ThingPut, hand: readonly string[] = []) {
    const f = foeFight([him], hand, { hp: 200 });
    this.s = f.s as GameState as BeastState;
    this.him = f.things[0]!;
  }
  legal(starts: string): string {
    const key = e.legal(e.observe(this.s)).map((l) => l.key as string).find((k) => k.startsWith(starts));
    if (key === undefined) throw new Error(`nothing legal starts with ${starts}`);
    return key;
  }
  step(starts: string, level: MotionLevel = "lively"): readonly Told[] {
    const was = this.s, before = e.observe(was);
    const r = e.step(was, e.legal(before).find((l) => l.key === this.legal(starts))!.key);
    if (!r.ok) throw new Error(r.reason);
    this.s = r.state;
    const obs = e.observe(r.state);
    const { cues: laid } = layoutReplay<Shape>(e.present(was), { shown: e.shown(r.log, before, obs), panels: [] }, { engine: e, cues, obs, before, timing: { level, reach: () => 500 } } as unknown as Parameters<typeof layoutReplay<Shape>>[2], "normal");
    let told: CageTold | null = null;
    return laid.map((c) => {
      told = toldAfter(told, c);
      return { at: c.at, told, beats: c.beats, event: c.cue.t === "event" ? c.cue.event : null };
    });
  }
}
const isField = (x: Told) => x.event?.e === "mech" && x.event.ev === "field";
const beatsIn = <K extends Beat["beat"]>(x: Told, kind: K) => x.beats.filter((b): b is Extract<Beat, { readonly beat: K }> => b.beat === kind);
const hushed = (told: CageTold | null) => audioOf({}).hush!("fight", null, { told, obs: null, shown: null, view: null } as unknown as Model);

describe("the Grey Man's field takes a card", () => {
  const second = (level: MotionLevel) => {
    const f = new Fight("grey", ["duck", "duck", "duck"]);
    f.step("play:");
    return { f, laid: f.step("play:", level) };
  };

  it("brings it from the hand to his palm, wipes it out there in the field's own word, and holds the replay till it is gone", () => {
    const { f, laid } = second("lively");
    const i = laid.findIndex((x) => beatsIn(x, "card").some((b) => b.to === ZONE.palm)), took = laid[i]!, wipe = laid[i + 1]!;
    expect(beatsIn(took, "card").map((b) => b.from)).toEqual([ZONE.hand]);
    expect(beatsIn(took, "pose")).toMatchObject([{ who: thingFigure(f.him), pose: "palms" }]);
    expect(isField(wipe)).toBe(true);
    expect(wipe.at - took.at, "his palm has it before it is wiped").toBe(PALM.wipes);
    const next = laid.find((x) => x.at > wipe.at);
    if (next !== undefined) expect(next.at - took.at).toBeGreaterThanOrEqual(PALM.gone);
    expect(beatsIn(wipe, "hold").map((b) => b.ms)).toEqual([PALM.gone - PALM.wipes]);
    // The page knows the card from the cue it leaves the hand on until the wipe is over.
    expect([took, wipe].map((x) => x.told?.palm)).toEqual([beatsIn(took, "card")[0]!.uid, beatsIn(took, "card")[0]!.uid]);
    expect(next?.told?.palm).toBeUndefined();
  });

  it("has it grey before it leaves the hand, in his palm before it is wiped, and his hand out all that time", () => {
    expect(takenAt(PALM.grey)).toEqual({ grey: 1, goes: 0, wiped: 0 });
    expect(takenAt(PALM.there)).toEqual({ grey: 1, goes: 1, wiped: 0 });
    expect(takenAt(PALM.gone)).toEqual({ grey: 1, goes: 1, wiped: 1 });
    const hand = (t: number) => ROOM_ACTS.palms.at(t).attack!;
    for (let t = PALM.there; t < PALM.gone - 60; t += 10) expect(hand(t), `${t} ms`).toBeCloseTo(hand(PALM.there), 5);
    expect([hand(0), hand(ROOM_ACTS.palms.ms)]).toEqual([0, 0]);
  });

  it("has the hum drop out for it, and nothing heard but the hum's end and the wipe", () => {
    const { laid } = second("lively");
    const i = laid.findIndex((x) => x.told?.palm !== undefined);
    expect(beatsIn(laid[i]!, "sound")).toEqual([{ beat: "sound", sound: "lamps.out", instead: true }]);
    expect([laid[i]!, laid[i + 1]!].map((x) => hushed(x.told))).toEqual([80, 80]);
    expect(hushed(laid[i - 1]?.told ?? null)).toBe(0);
    expect(hushed(null)).toBe(0);
  });

  it("only empties his hand with motion off", () => {
    const { laid } = second("off");
    expect(laid.some(isField)).toBe(true);
    expect(laid.flatMap((x) => beatsIn(x, "card")).some((b) => b.to === ZONE.palm)).toBe(false);
    expect(laid.every((x) => x.told?.palm === undefined)).toBe(true);
  });
});
