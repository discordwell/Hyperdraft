// The client's sound as the shell plays it (audio.ts; L47, LN202): a table the shell can play, every sound of the cue
// table drawn, and the beds chosen where the run stands on the client's own frames, the later acts among them.
// The table's own rules are audio/audio.test.ts's; the page heard is the gate's `audio.heard`. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/audio.test.tsx

import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../../../packages/core/src/index.ts";
import { playable } from "../../../../packages/shell/src/game.ts";
import { encounterTag } from "../../../../packages/shell/src/page.ts";
import { SOUNDS, bedFor } from "../../audio/cues.ts";
import { game } from "../../content/index.ts";
import { audio, bedAt } from "../audio.ts";
import { BOSSES_LATER } from "../acts.ts";
import client from "../index.tsx";
import type { BeastObs } from "../shape.tsx";

const arrived = (def: string): GameEvent => ({ e: "arrived", enemy: 7, def, hp: 30, cast: null, from: null }) as unknown as GameEvent;

/** The observation of each scripted frame tagged as the fight of `caseId`. */
const fightsOf = (caseId: string): readonly BeastObs[] =>
  client.frames
    .scripted()
    .filter((f) => f.tags.includes(encounterTag(caseId)))
    .map((f) => client.engine.observe(f.save as never))
    .filter((o) => o.screen.view === "encounter");

describe("the client's sound", () => {
  it("is a table the shell plays, drawing every sound of the cue table", () => {
    expect(playable(client.audio)).toBe(true);
    expect(client.audio).toBe(audio);
    expect(Object.keys(audio.sounds).sort()).toEqual([...SOUNDS].sort());
  });

  it("hears the later acts' bosses come in as bosses", () => {
    for (const def of [BOSSES_LATER.enemies.director, BOSSES_LATER.enemies.scp3125]) expect(audio.event!(arrived(def)), def).toBe("thing.arrive.boss");
  });

  it("lays the bosses' bed under Act 1's and Act 2's boss fights and the gate's under the last, read off the client's own frames", () => {
    const at = (caseId: string) => fightsOf(caseId).map((o) => ({ ...bedAt(o), bed: bedFor("fight", bedAt(o)) }));
    const counting = at(game.content.acts[0].boss.fallback);
    const director = at(BOSSES_LATER.cases.director);
    const gate = at(BOSSES_LATER.cases.gate);
    for (const [name, got] of [["the Counting Man", counting], ["the Director", director], ["the gate", gate]] as const) expect(got.length, name).toBeGreaterThan(0);
    expect(new Set(counting.map((x) => JSON.stringify(x)))).toEqual(new Set([JSON.stringify({ act: 1, boss: true, bed: "boss" })]));
    expect(new Set(director.map((x) => JSON.stringify(x)))).toEqual(new Set([JSON.stringify({ act: 2, boss: true, bed: "boss" })]));
    expect(new Set(gate.map((x) => JSON.stringify(x)))).toEqual(new Set([JSON.stringify({ act: 3, boss: true, bed: "gate" })]));
  });
});
