// What of a fight is heard (heard.ts, sounds.ts): that all it asks for is there to be played.

import { expect, it } from "vitest";
import type { GameAudio } from "../../../../packages/shell/src/game.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { fight } from "../../content/keys.ts";
import { fightOf } from "../../test/helpers/fight.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { storeAt } from "./page.tsx";

const { sounds } = client.audio as GameAudio<Shape>;

it("a fight asks for sounds there are: her tricks, the line's notes, a ride, their blows, and a landing with its way up to it", async () => {
  const clock = new ManualClock(), store = storeAt(fightOf(game, fight("a1-first-boots"), ["ollie", "kickflip", "three_sixty", "fifty_fifty", "nose_grab"], { act: 1 }), { clock, replayer: createReplayer }), asked: { sound: string; at: number; rate: number }[] = [];
  store.setSettings({ speed: "normal" });
  store.replayer.subscribe((d) => { for (const b of d.beats) if (b.beat === "sound") asked.push({ sound: b.sound, at: d.at + (b.after ?? 0), rate: b.rate ?? 1 }); });
  for (const want of ["play:", "play:", "endTurn:ride", "play:", "play:", "endTurn:land"]) {
    expect(store.press(store.getSnapshot().legal.find((l) => l.key.startsWith(want))!.key)).toBeNull();
    for (let i = 0; i < 4000 && store.getSnapshot().shell.busy; i++) {
      clock.advance(16);
      if (i % 4 === 0) await Promise.resolve();
    }
    clock.advance(400);
  }
  expect(asked.filter((a) => sounds[a.sound] === undefined)).toEqual([]);
  expect(asked.map((a) => a.sound)).toEqual(expect.arrayContaining(["board.pop", "board.down", "line.note", "board.push", "foes.boots", "foe.comes.2", "land.breath"]));
  // The way up ends as the blow lands.
  const rise = asked.find((a) => a.sound.startsWith("land.rise"))!, hit = asked.find((a) => a.sound.startsWith("land.hit"))!;
  expect(Math.abs(rise.at + sounds[rise.sound]!.ms / rise.rate - hit.at)).toBeLessThanOrEqual(20);
});
