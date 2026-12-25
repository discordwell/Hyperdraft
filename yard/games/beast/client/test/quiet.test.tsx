// The quiet before a boss, and the Beast's No (client/quiet.ts, client/skin/no.ts; asked for so, 2026-12-23: "Find your own
// length and your own refusal"). From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts games/beast/client/test/quiet.test.tsx

import { describe, expect, it } from "vitest";
import type { Beat, CueTable, Delivered } from "../../../../packages/shell/src/game.ts";
import { PATCHES } from "../../audio/patches.ts";
import { touchSound } from "../../audio/cues.ts";
import { bossesOf, caseSlots } from "../../../../packages/core/src/index.ts";
import { O5 } from "../../content/her-name.ts";
import { game } from "../../content/index.ts";
import { BOSSES_LATER } from "../acts.ts";
import { bossOf } from "../boss-says.ts";
import { audio } from "../audio.ts";
import { cues } from "../beats.tsx";
import { QUIETS, awaited, byTheDoor, inQuiet, nameOver } from "../quiet.ts";
import { thingFigure } from "../shape.tsx";
import type { BeastEvent, CageTold, Model, Shape } from "../shape.tsx";
import { NO_MS, onRefused, refuse, refusedBy, saysNo } from "../skin/no.ts";
import { toldAfter } from "../slice.tsx";

const starts = (kase: string) => ({ t: "event", event: { e: "encounterStarted", case: kase, beats: [], meter: null, augie: null }, within: [] }) as unknown as Delivered<BeastEvent>["cue"];
const beatsAt = (kase: string, level: "light" | "off" = "light"): readonly Beat[] => cues.beats(starts(kase), { obs: null, before: null, level } as unknown as Parameters<CueTable<Shape>["beats"]>[1]);
const { director, gate } = BOSSES_LATER.cases;

describe("the quiet before a boss", () => {
  it("leaves the tape alone to be heard, stops it, and waits, for each of them another while", () => {
    for (const kase of Object.keys(QUIETS)) {
      const q = QUIETS[kase]!, beats = beatsAt(kase);
      // The great door is heard as it stirs under the tape (as asked, 2026-12-25).
      expect(beats.filter((b) => b.beat === "sound").map((b) => b.sound)).toEqual([q.sound, ...(byTheDoor(kase) ? ["door.opens"] : [])]);
      // A press is over it at once; and the tape is laid from its end, so a faster replay plays none of it over his name.
      expect(beats.filter((b) => b.beat === "hold").map((b) => [b.ms, b.press])).toEqual([[q.tape + q.still, "over"]]);
      expect(beats.flatMap((b) => (b.beat === "sound" && b.sound === q.sound ? [b.lands] : []))).toEqual([q.tape + q.still]);
      expect(Math.abs(PATCHES[q.sound].ms - q.tape), "it stops as the name comes").toBeLessThan(60);
    }
    const stills = [...new Map(Object.values(QUIETS).map((q) => [q.name, q.still])).values()];
    expect(new Set(stills).size).toBe(stills.length);
    expect(stills).not.toContain(600);
  });

  // Regression (seen on film, 2026-12-24): four bosses that came later stood in their rooms at once, under the block's own sign.
  it("is before every boss but the Grey Man, who has the dark, and his name is over the door while he is in the room", () => {
    const m = { told: null } as Pick<Model, "told">;
    const names = game.content.acts.flatMap((a) => bossesOf(a).map((b) => {
      const kase = game.content.cases[b.fallback]!;
      return [bossOf(game, kase)!.name.toUpperCase(), nameOver(m, kase.id, caseSlots(kase).map((x) => x.enemy as string)), nameOver(m, kase.id, [])];
    }));
    expect(names.filter((x) => x[0] !== x[1])).toEqual([["THE GREY MAN", null, null]]);
    expect(names.map((x) => x[2])).toEqual(names.map(() => null));
  });

  it("is of a boss's fight alone, and is not where nothing moves", () => {
    expect(beatsAt("beast_moths")).toEqual([{ beat: "cut" }]);
    expect(beatsAt(director as string, "off").map((b) => b.beat)).toEqual(["cut"]);
  });

  it("has the beds out and no name over the door till the tape stops, and both from the next cue on", () => {
    const kase = director as string, m = (told: CageTold | null) => ({ told }) as Pick<Model, "told">;
    const runs = toldAfter(null, { cue: starts(kase), beats: beatsAt(kase), at: 0 });
    expect([inQuiet(m(runs)), nameOver(m(runs), kase, [])]).toEqual([true, null]);
    const named = { ...runs!, quiet: "named" as const };
    expect([inQuiet(m(named)), nameOver(m(named), kase, [])]).toEqual([true, O5]);
    const comes = { t: "event", event: { e: "arrived", enemy: 1, def: BOSSES_LATER.enemies.director }, within: [] } as unknown as Delivered<BeastEvent>["cue"];
    const over = toldAfter(named, { cue: comes, beats: [], at: 1820 });
    expect([inQuiet(m(over)), nameOver(m(over), kase, [BOSSES_LATER.enemies.director as string])]).toEqual([false, O5]);
    expect(nameOver(m(null), "beast_moths", ["beast_moth"])).toBeNull();
  });
});

describe("what END TURN costs", () => {
  // Regression (seen on film, 2026-12-23): "-5" stood under END TURN in the Doorman's quiet, before he was in the room.
  it("waits for the boss: for nobody yet in the quiet, then for him, and for no one in any other fight", () => {
    const m = (quiet?: "tape" | "named") => ({ told: quiet === undefined ? null : { quiet } }) as unknown as Pick<Model, "told">;
    const him = [{ enemy: BOSSES_LATER.enemies.doorman, uid: 4 }];
    expect([awaited(m("tape"), gate as string, []), awaited(m("named"), gate as string, [])]).toEqual(["nobody", "nobody"]);
    expect(awaited(m(), gate as string, him)).toBe(thingFigure(4));
    expect([awaited(m(), gate as string, []), awaited(m(), "beast_moths", [{ enemy: "beast_moth", uid: 4 }])]).toEqual([null, null]);
  });
});

describe("the No", () => {
  it("is the machine's for what it sells and takes, and his for everything else, each under 350 ms", () => {
    for (const id of ["tray-beast_x", "buy-beast_x", "take-out-open"]) expect(touchSound("refused", "control", id), id).toBe("vend.back");
    for (const id of ["endTurn:press", "travel:3", ""]) expect(touchSound("refused", "control", id), id).toBe("him.no");
    expect(touchSound("refused", "card", "12")).toBe("him.no");
    for (const s of ["vend.back", "him.no"] as const) expect(PATCHES[s].ms).toBeLessThan(350);
    expect(NO_MS).toBeLessThan(350);
  });

  it("is told once, never one on top of another, and he is as he was after it", () => {
    const told: string[] = [];
    const ends = onRefused((by) => told.push(by));
    expect([refuse("him", 1000), refuse("machine", 1100), refuse("him", 1000 + NO_MS - 1), refuse("machine", 1000 + NO_MS)]).toEqual([true, false, false, true]);
    ends();
    expect(told).toEqual(["him", "machine"]);
    refuse("him", 5000);
    expect([saysNo(4999), saysNo(5100), saysNo(5000 + NO_MS)]).toEqual([0, 1, 0]);
    expect(refusedBy("control", "tray-x")).toBe("machine");
    const first = audio.touch!("refused", { kind: "control", id: "tray-x" }), second = audio.touch!("refused", { kind: "card", id: "3" });
    expect([first?.sound, second]).toEqual(["vend.back", null]);
  });
});
