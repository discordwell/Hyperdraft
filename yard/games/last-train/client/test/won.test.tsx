// A fight is won (rail/scenery.ts, beds.ts, heard.ts): she brakes and stands beside who fell last, he comes down once and is
// heard to, and what plays and what rises while she stands says that she does.

import { describe, expect, it } from "vitest";
import type { Beat } from "../../../../packages/shell/src/game.ts";
import { bedsHere } from "../../audio/beds.ts";
import { BEAT as JOINT, ROLL } from "../../audio/roll.ts";
import { SOUNDS } from "../../audio/sounds.ts";
import { STOPS_MS } from "../../audio/voices.ts";
import { PART, bedsUnder } from "../beds.ts";
import { FOES, withSound } from "../heard.ts";
import { Lands } from "../rail/down.ts";
import { CRUISE } from "../rail/parts.ts";
import { BOOT_HEARD, HALTS_HEARD, landsHeard } from "../rail/says.ts";
import { BEAT, Flow } from "../rail/smoke.ts";
import { Travel, WINS } from "../rail/travel.ts";
import { hand } from "../touch.ts";

/** What the smoke is told of a train that goes as `t` does. */
const told = (t: Travel, dt: number) => ({ moving: true, way: t.way, dt, rolls: Math.min(1, Math.abs(t.pace)), idles: t.idles });

describe("she stands beside what a fight paid", () => {
  // Regression (a player's look, 2026-12-24): she stood, and her wheels went on clicking under the page.
  it("and is heard to stand: her steam, no wheel, and near her end the same bell over that", () => {
    for (const part of [0, PART.fire, PART.low]) expect(bedsUnder("reward", { act: 1, boss: false, part })[0]).toBe("roll.stands");
    const [near, rests] = [bedsUnder("fight", { act: 1, boss: false, part: PART.low }), bedsUnder("reward", { act: 1, boss: false, part: PART.low })].map((beds) => beds.at(-1)!);
    const all = bedsHere({});
    expect([all[near!], all[rests!]]).toMatchObject([{ layerOf: "roll.near" }, { layerOf: "roll.stands" }]);
  });

  it("with her brakes on for as long as they are heard, from her last pull on", () => {
    const t = new Travel();
    t.load(4);
    t.stand(true, false);
    t.pulls();
    let [since, stood] = [0, 0];
    for (let ms = 0; ms < 3000 && stood === 0; ms += 8) {
      const was = t.pace;
      t.step(8);
      if (since === 0 && t.pace < was) since = ms;
      if (t.stands) stood = ms;
    }
    expect(Math.abs(since - WINS)).toBeLessThanOrEqual(16);
    expect(Math.abs(stood - since - STOPS_MS)).toBeLessThanOrEqual(16);
    expect(hand(() => 0).touch("back", { kind: "control", id: HALTS_HEARD })).toMatchObject({ sound: "train.halts", after: WINS, real: true });
  });
});

// Regression (a player's look, 2026-12-24): the tune of the page before was gone half a second into a fight, and the fight's
// own came in after 915 ms: a hole under every opening.
it("a fight's tune comes in as the one before it goes: on the first joint half a second on", () => {
  const { begins = [0], seconds } = ROLL["roll.near"] as { readonly begins?: readonly number[]; readonly seconds: number };
  for (const at of begins) expect(Math.ceil((at + 0.5) / JOINT - 1e-6) * JOINT - at).toBeLessThan(0.55);
  expect(seconds / JOINT).toBeCloseTo(Math.round(seconds / JOINT), 6);
});

describe("her smoke", () => {
  /** She runs, stands for `stands` ms, and runs again: what `see` has of each frame. */
  function run(see: (t: Travel, flow: Flow) => void, stands: number): void {
    const [t, flow] = [new Travel(), new Flow()];
    const step = (ms: number): void => {
      for (let i = 0; i < ms; i += 16) t.step(16), flow.step(told(t, 16)), see(t, flow);
    };
    step(4000);
    if (stands > 0) t.stand(true, false), step(stands), t.stand(false, false), step(5000);
  }

  it("streams back with the land as she rolls, each puff as far as it is old", () => {
    run((t, flow) => {
      expect(flow.at).toBe(t.way);
      for (const n of [0, 3, 9]) expect(flow.drawn(Math.floor(flow.at / BEAT) - n)).toBeGreaterThanOrEqual(0);
    }, 0);
  });

  // Regression (a player's look, 2026-12-24): all of it went by the land, and hung in the air as she stood.
  it("goes on rising while she stands, and is drawn back no farther; and none of it jumps as she goes on", () => {
    let was = { at: 0, way: 0 };
    let stood = 0;
    run((t, flow) => {
      expect(flow.at - was.at, "never slower than she smokes at a stand").toBeGreaterThan(1);
      if (t.stands) {
        stood++;
        // One that has left since she stood is over the stack.
        if (stood > 200) expect(flow.drawn(Math.floor(flow.at / BEAT))).toBe(0);
      }
      expect(flow.at - was.at).toBeGreaterThanOrEqual(t.way - was.way - 1e-6);
      was = { at: flow.at, way: t.way };
    }, 6000);
    expect(stood).toBeGreaterThan(200);
    // It has gone on for as long as she stood.
    expect(was.at - was.way).toBeGreaterThan(0.1 * 5000);
  });

  it("stands straight over her on a page that opens on her standing, and on one that never moves", () => {
    for (const moving of [true, false]) {
      const flow = new Flow();
      flow.step({ moving, way: moving ? 900 : 0, dt: 0, rolls: 0, idles: moving });
      for (let n = 0; n < 8; n++) expect(flow.drawn(Math.floor(flow.at / BEAT) - n)).toBe(0);
    }
  });

  it("stops where it is with her fire out, and lies still under a picture of her", () => {
    const flow = new Flow();
    flow.step({ moving: true, way: 500, dt: 16, rolls: 1, idles: true });
    flow.step({ moving: true, way: 500, dt: 16, rolls: 0, idles: false });
    expect(flow.at).toBe(500);
    flow.step({ moving: true, way: 500, dt: 16, rolls: 0, idles: true });
    expect(flow.at).toBeGreaterThan(500);
    expect(CRUISE).toBeGreaterThan((flow.at - 500) / 16);
  });
});

describe("who falls last", () => {
  const cue = { t: "event", event: { e: "defeated", enemy: 1 }, within: [] } as never;
  const says = (enemy: string, won: boolean, level = "full"): readonly string[] => {
    const e = { uid: 1, enemy, hp: 0, maxHp: 10 };
    const before = { inner: { run: { hp: 50, maxHp: 80 }, screen: { view: "encounter", case: { id: "" }, enemies: [e] } } };
    const at = { level, view: { inner: { encounter: { enemies: [e] } } }, before, obs: null } as never;
    const beats: readonly Beat[] = [...(won ? [{ beat: "sound", sound: "case.closed" } as const] : []), { beat: "defeat", who: "e1", how: "fall", weight: "medium" }];
    return withSound(cue, at, beats).flatMap((b) => (b.beat === "sound" && b.sound !== "case.closed" ? [b.sound] : []));
  };

  // Regression (a player's look, 2026-12-24): his body was heard to roll off behind the train while he was in the air beside her.
  it("cries as he is thrown, and is heard to land as he lands, by what he is made of", () => {
    expect([says("heeler", false), says("heeler", true), says("heeler", true, "off")]).toEqual([["falls.dog"], ["thrown.dog"], ["falls.dog"]]);
    for (const [foe, { on }] of Object.entries(FOES)) {
      expect(SOUNDS, foe).toHaveProperty([says(foe, true)[0]!]);
      expect(hand(() => 0).touch("back", { kind: "control", id: landsHeard(foe) })?.sound, foe).toBe(on === "iron" ? "lands.iron" : "lands.body");
    }
    expect(hand(() => 0).touch("back", { kind: "control", id: BOOT_HEARD })?.sound).toBe("lands.boot");
  });

  it("lands once, where he comes no lower: not at the top of his flight, nor as he gives", () => {
    const lands = new Lands();
    const heights = [100, 80, 66, 60, 60, 68, 88, 120, 160, 160, 152, 150, 154, 160, 160, 160];
    expect(heights.flatMap((y, i) => (lands.at(y) ? [i] : []))[0]).toBe(9);
  });
});
