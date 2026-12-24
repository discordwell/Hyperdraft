// What is heard when (sound.ts, music/closing.ts), held to the picture's own times (fight/times.ts).

import { expect, test } from "vitest";
import type { Ev, Fight, Shown } from "../../fight/beam.ts";
import { HERS_LATER, setsDown } from "../../fight/times.ts";
import { FIGHT, type PageEvent, engine } from "../engine.ts";
import { lesson } from "../lesson.ts";
import { audio } from "../music.ts";
import { closes } from "../music/closing.ts";
import { SCORES } from "../music/states.ts";
import { cueOf } from "../sound.ts";

const lastOne = (): Shown => {
  const r = engine.step(lesson.run(lesson.steps()[0]!.state as Fight), `${FIGHT}lift:1=2` as never);
  if (!r.ok) throw new Error(r.reason);
  return r.log.flatMap((e): Shown[] => ((x) => (x.e === "moment" ? [x.shown] : []))(e as PageEvent)).at(-1)!;
};

test.each([["on a landing", { t: "go", uids: [], last: true } as Ev, false, SCORES.his.bpm], ["in the lift", { t: "lift", does: "goes", uids: [], last: true } as Ev, true, SCORES.hums.bpm]] as const)("what closes a won fight %s keeps the beat of what was playing and ends as each end comes to the floor", (_, ev, lift, bpm) => {
  const asks = closes(ev, lift), sets = setsDown(ev)!, at = (sound: string) => asks.find((a) => a.sound === sound)!.after!;
  expect([at("lands.his"), at("lands.hers")]).toEqual([sets.to, sets.to + HERS_LATER]);
  for (const [i, beats] of [[0, 2], [2, 1]] as const) expect(sets.to - at(`door.${i}`)).toBeCloseTo((beats * 60_000) / bpm, -1);
  expect(asks.map((a) => a.after!)).toEqual(asks.map((a) => a.after!).sort((a, b) => a - b));
  expect(asks[0]!.after).toBeGreaterThan(0);
});

test("the last one's going has it, and with no motion only the chord it comes to", () => {
  const shown = lastOne(), heard = (level: "light" | "off") => cueOf({ e: "moment", shown }, null, level).flatMap((b) => (b.beat === "sound" ? [b.sound] : []));
  expect(heard("light")).toEqual(expect.arrayContaining(["door.0", "door.1", "door.2", "door.3", "lands.his", "lands.hers"]));
  expect(heard("off").filter((s) => /^(door|lands)/.test(s))).toEqual(["lands.his", "lands.hers"]);
  for (const s of heard("light")) expect(audio.sounds, s).toHaveProperty([s]);
});
