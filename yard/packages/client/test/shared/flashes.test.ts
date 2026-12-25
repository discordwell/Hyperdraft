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
import { plainCtx, soundsFor } from "../../src/audio/cues.ts";
import { firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import type { TimedCue } from "../../src/shared/timeline/cue.ts";
import { CLOSED_AT, CLOSED_HOLD, FLASH } from "../../src/shared/timeline/durations.ts";
import { layoutReplay } from "../../src/shared/timeline/timeline.ts";

const view = playerView(firstTurnState(noir, "the_powder_shed"));
const [one, two] = view.encounter!.enemies.map((e) => ({ unit: "enemy", uid: e.uid }) as const);
const HIM = { unit: "player" } as const;
const ev = (e: object) => e as unknown as GameEvent;
const relic = (id: string) => ev({ e: "triggered", by: { src: "relic", relic: id }, on: "turnEnd" });
const habit = (card: number) => ev({ e: "triggered", by: { src: "habit", card }, on: "cardDrawnPaired" });
const gains = (delta: number) => ev({ e: "block", unit: HIM, delta, after: delta });
const struck = (unit: object, amount = 3): GameEvent[] => [ev({ e: "hit", target: unit, amount, attack: false, absorbed: 0 }), ev({ e: "hp", unit, delta: -amount, after: 20, cause: "damage" })];
const drawn = () => ev({ e: "energy", delta: 1, after: 3 });
const deed = (block: string, ...children: readonly LogEntry[]) => ({ block, label: "", children }) as unknown as EventBlock;
const laid = (events: readonly EventBlock[], dash = 0) => layoutReplay(view, events, [], "normal", [], undefined, undefined, () => dash);
const of = (cues: readonly TimedCue[], kind: GameEvent["e"]) => cues.filter((c) => c.cue.t === "event" && c.cue.event.e === kind);
const heard = (cues: readonly TimedCue[]) => of(cues, "triggered").flatMap((c) => (c.cue.t === "event" ? soundsFor(c.cue.event, { ...plainCtx(noir.content), flash: c.flash! }) : []));

describe("a keepsake that does its thing", () => {
  it("lights with what it does, and the next one follows on its heels", () => {
    const { cues, total } = laid([deed("play", relic("breath_mints"), gains(3), relic("reading_glasses"), gains(8))]);
    const lights = of(cues, "triggered"), blocks = of(cues, "block");
    expect(blocks.map((c) => c.at)).toEqual(lights.map((c) => c.at));
    expect(lights[1]!.at - lights[0]!.at).toBeLessThan(100);
    expect(lights.every((c) => c.dur === FLASH)).toBe(true);
    expect(total).toBeLessThanOrEqual(500);
  });

  it("is one light with its number when it does so again while it is lit, and a new one after", () => {
    const row = [0, 1, 2].flatMap(() => [habit(4), gains(2)]);
    const again = of(laid([deed("play", ...row)]).cues, "triggered");
    expect(again.map((c) => c.flash!.times)).toEqual([1, 2, 3]);
    const apart = of(laid([deed("play", habit(4), ...struck(one!), ...struck(one!), ...struck(one!), habit(4))]).cues, "triggered");
    expect(apart.map((c) => c.flash!.times)).toEqual([1, 1]);
  });

  it("twelve in one moment are heard as three, and the same one again not at all", () => {
    expect(heard(laid([deed("play", ...Array.from({ length: 12 }, (_, i) => relic(`relic_${i}`)))]).cues)).toHaveLength(3);
    expect(heard(laid([deed("play", ...Array.from({ length: 12 }, () => habit(4)))]).cues)).toHaveLength(1);
  });
});

describe("a turn's end and a turn's start", () => {
  it("hold what the keepsakes give to half a second, however many there are", () => {
    const twenty = Array.from({ length: 20 }, (_, i) => [relic(`relic_${i}`), gains(1)]).flat();
    expect(laid([deed("endTurn", ...twenty)]).total).toBeLessThanOrEqual(500);
  });

  it("leave a blow its time: as long at a turn's end as in a play, and never two on one man in the same tenth", () => {
    const seven = Array.from({ length: 7 }, (_, i) => [habit(4 + i), ...struck(one!), ...struck(two!)]).flat();
    const alone = of(laid([deed("play", ...struck(one!), ...struck(one!))]).cues, "hit");
    const ends = of(laid([deed("endTurn", ...Array.from({ length: 12 }, () => gains(1)), ...struck(one!), ...struck(one!))]).cues, "hit");
    expect(ends[1]!.at - ends[0]!.at).toBeCloseTo(alone[1]!.at - alone[0]!.at);
    const starts = of(laid([deed("turnStart", ...Array.from({ length: 9 }, drawn), ...seven)]).cues, "hit");
    const on = (uid: number) => starts.filter((c) => c.cue.t === "event" && c.cue.event.e === "hit" && c.cue.event.target.unit === "enemy" && c.cue.event.target.uid === uid).map((c) => c.at);
    expect(on(one!.uid)).toEqual(on(two!.uid));
    on(one!.uid).forEach((at, i, all) => i > 0 && expect(at - all[i - 1]!).toBeGreaterThan(100));
  });

  it("wait with the first blow of his until he is there", () => {
    for (const block of ["endTurn", "turnStart", "play"]) expect(of(laid([deed(block, habit(4), ...struck(one!))], 400).cues, "hit")[0]!.at, block).toBeGreaterThanOrEqual(400);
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
