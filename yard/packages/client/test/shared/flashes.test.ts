// What a keepsake or a Habit does is one moment: its light and its effect start together, in a row that closes up, and
// what has to be read keeps its time under it (shared/timeline/durations.ts `FLASH`, `BEATS`). One light is heard once.
//
// Regression (three Hard runs on film, 2026-12-24): each flash held the whole game for 250 ms and then came what it did,
// one keepsake after another, 40 to 70 seconds of a run in which nobody acted; and a turn's start with seven Habits on
// the pair he drew was pressed into its 0.8 seconds with every blow in it, one each 50 ms.

import { describe, expect, it } from "vitest";
import type { EventBlock, GameEvent, LogEntry } from "@yard/core";
import { playerView } from "@yard/core";
import { noir } from "@yard/content-noir";
import { firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import type { TimedCue } from "../../src/shared/timeline/cue.ts";
import { CLOSED_AT, CLOSED_HOLD } from "../../src/shared/timeline/durations.ts";
import { layoutReplay } from "../../src/shared/timeline/timeline.ts";

const view = playerView(firstTurnState(noir, "the_powder_shed"));
const [one] = view.encounter!.enemies.map((e) => ({ unit: "enemy", uid: e.uid }) as const);
const HIM = { unit: "player" } as const;
const ev = (e: object) => e as unknown as GameEvent;
const relic = (id: string) => ev({ e: "triggered", by: { src: "relic", relic: id }, on: "turnEnd" });
const gains = (delta: number) => ev({ e: "block", unit: HIM, delta, after: delta });
const struck = (unit: object, amount = 3): GameEvent[] => [ev({ e: "hit", target: unit, amount, attack: false, absorbed: 0 }), ev({ e: "hp", unit, delta: -amount, after: 20, cause: "damage" })];
const deed = (block: string, ...children: readonly LogEntry[]) => ({ block, label: "", children }) as unknown as EventBlock;
const laid = (events: readonly EventBlock[], dash = 0) => layoutReplay(view, events, [], "normal", [], undefined, undefined, () => dash);
const of = (cues: readonly TimedCue[], kind: GameEvent["e"]) => cues.filter((c) => c.cue.t === "event" && c.cue.event.e === kind);

describe("a turn's end and a turn's start", () => {
  it("hold what the keepsakes give to half a second, however many there are", () => {
    const twenty = Array.from({ length: 20 }, (_, i) => [relic(`relic_${i}`), gains(1)]).flat();
    expect(laid([deed("endTurn", ...twenty)]).total).toBeLessThanOrEqual(500);
  });
});

describe("the last press of a run", () => {
  // Regression (2026-12-25): two men came down the stairs after the last boss had fallen, only to have their lamps put out, and
  // the paper with the ending lay over CASE CLOSED as soon as that had come down.
  it("brings nobody in any more after its last blow, and lets the stamp stand before the ending is told", () => {
    const won = ev({ e: "encounterEnded", result: "victory", way: "cracked", turn: 6 });
    const comes = [ev({ e: "waveIn", wave: 0, why: "again", from: null }), ev({ e: "arrived", enemy: 77, def: "goon", name: "Goon", hp: 9, cast: null, from: null })];
    const { cues } = laid([deed("play", ...struck(one!), ...comes), deed("encounterEnd", won, deed("reward"), ev({ e: "ending", panels: [] }))]);
    expect([...of(cues, "waveIn"), ...of(cues, "arrived")]).toEqual([]);
    expect(of(cues, "ending")[0]!.at - of(cues, "encounterEnded")[0]!.at).toBeGreaterThanOrEqual(CLOSED_AT + CLOSED_HOLD);
  });
});
