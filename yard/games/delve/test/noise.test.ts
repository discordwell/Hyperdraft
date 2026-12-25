// `noise`, delve's risk module (mechanics/noise/index.ts), on its fixture (helpers/noise-fixture.ts): the scaffold's
// pack under a stand-in course whose payload names the events it emits. Each promise of the plan the noise keeps
// (synthesis 16.2: 8, 9, 10, 11 at the module's level, 15) is an example written as a function of the risk module, so
// each deliberate break of 16.3 runs the same example on a planted copy and is caught.

import { describe, expect, it } from "vitest";
import type { Game } from "../../../packages/core/src/index.ts";
import type { NoiseFight } from "../mechanics/noise/index.ts";
import { STIRRER, edit, fight, fixture, flat, noiseOf, read, work } from "./helpers/noise-fixture.ts";

// ---------------------------------------------------------------------------------------------------------------------
// The examples, each a function of the risk module it holds.

// ---------------------------------------------------------------------------------------------------------------------
// Planted copies of the noise, one a deliberate break (16.3).

// ---------------------------------------------------------------------------------------------------------------------

// Regression (the A3 r1 fixer, 2026-12-12; fights.every-fight-ends, LN30): every mark woke an arrival while any foe
// stood, so a deck whose spikes rang at every Work and whose Cracks felled each arrival a Work or two after it came never
// emptied the room. The King fell and his folk came on for ever (the measuring player's dev seed 1000045 on Hard).
describe("noise.one-a-work: while only the foes the noise woke stand, a mark wakes nothing", () => {
  it("with only one who waited here standing, a dig of three marks and wakes nothing, and the fight ends when he falls", () => {
    // The fight's own foes fall, as a hit on each would take them off, and one the noise woke before is left standing.
    let s = work(fight("first"), "dug:3").state;
    const came = new Set((noiseOf(s) as NoiseFight).came!.map((c) => c.uid));
    s = edit(s, (es) => void (es.enc.enemies = es.enc.enemies.filter((e) => came.has(e.uid))));
    const quiet = work(s, "dug:3");
    expect(noiseOf(quiet.state)).toMatchObject({ marks: 2, owed: null, told: [], arrived: 1 });
    expect(flat(quiet.events).flatMap((e) => (e.e === "mech" && e.ev === "marked" && "told" in e ? [e.told] : []))).toEqual(["The dark heard you, but nothing more comes to this fight."]);
    expect(work(quiet.state, "hit:99").state.run.lastEncounter?.result).toBe("victory");
  });

  // Regression (the A3 r1 fixer, 2026-12-12): a wave still to come counted as the fight's own, but a wave holds back
  // while its kind stands up to its number (core rule 55) and the noise sends that kind, so Out of the Lake's eel wave
  // waited on the eels the noise woke while they kept coming (100 turns, Regular dev seed 1003356).
  it("a wave of the fight's own still to come does not keep the dark waking", () => {
    const first = Object.values(fixture.content.cases).find((c) => c.id.endsWith("first"))!;
    const wave = { enemies: [{ enemy: STIRRER, cast: null, ownStep: null }], turn: null, upTo: 1 } as unknown as (typeof first.waves)[number];
    const game: Game = { ...fixture, content: { ...fixture.content, cases: { ...fixture.content.cases, [first.id]: { ...first, waves: [wave] } } } };
    let s = work(fight("first", 7, game), "dug:3", game).state;
    expect([noiseOf(s, game).arrived, read(s, game).enc.waves.map((w) => w.came)]).toEqual([1, [0]]);
    const came = new Set(((noiseOf(s, game) as NoiseFight).came ?? []).map((c) => c.uid));
    s = edit(s, (es) => void (es.enc.enemies = es.enc.enemies.filter((e) => came.has(e.uid))), game);
    expect(noiseOf(work(s, "dug:3", game).state, game)).toMatchObject({ owed: null, told: [] });
  });

});

// ---------------------------------------------------------------------------------------------------------------------
// A3 r1 (part P-noise): the pool's side of the noise. Hush heard as the course's `hushed`, each arrival recorded by its
// uid, and the noise keepsakes read by id at their points (content/pool/skeleton.ts `KEEPSAKE_POOL`, `noise@<point>`),
// on the fixture with the keepsakes in its content and Cracks in its statuses.

