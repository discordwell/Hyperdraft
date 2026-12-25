// What of a fight is heard (heard.ts, sounds.ts): that all it asks for is there to be played, and that how loud a sound is
// says what it means to.

import { describe, expect, it } from "vitest";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey, GameAudio } from "../../../../packages/shell/src/game.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { fight } from "../../content/keys.ts";
import { fightOf } from "../../test/helpers/fight.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";

const audio = client.audio as GameAudio<Shape>;

const DECK = ["ollie", "kickflip", "three_sixty", "fifty_fifty", "nose_grab"] as const;
type Asked = { readonly sound: string; readonly at: number; readonly rate: number };

/** Every sound a fight asks for as its turns are played, each action by the start of its key, and when. */
async function askedIn(state: ReturnType<typeof fightOf>, wants: readonly string[]): Promise<readonly Asked[]> {
  const clock = new ManualClock();
  const store = new Store<Shape>({ game: client, clock, storage: null, strict: true, randomSeed: () => 1, replayer: createReplayer });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  const asked: Asked[] = [];
  store.replayer.subscribe((d) => {
    for (const b of d.beats) if (b.beat === "sound") asked.push({ sound: b.sound, at: d.at + (b.after ?? 0), rate: b.rate ?? 1 });
  });
  for (const want of wants) {
    const key = store.getSnapshot().legal.map((l) => String(l.key)).find((k) => k.startsWith(want));
    expect(key, want).toBeDefined();
    expect(store.press(key as ActionKey)).toBeNull();
    for (let i = 0; i < 4000 && store.getSnapshot().shell.busy; i++) {
      clock.advance(16);
      if (i % 4 === 0) await Promise.resolve();
    }
    clock.advance(400);
  }
  return asked;
}

describe("the fight, heard", () => {

  it("asks for sounds there are: her tricks, the line's notes, a ride, their blows, and a landing with its way up to it", async () => {
    const asked = await askedIn(fightOf(game, fight("a1-first-boots"), DECK, { act: 1 }), ["play:", "play:", "endTurn:ride", "play:", "play:", "endTurn:land"]);
    for (const a of asked) expect(audio.sounds, a.sound).toHaveProperty([a.sound]);
    const names = new Set(asked.map((a) => a.sound));
    for (const id of ["board.pop", "board.down", "line.note", "board.push", "foes.boots", "foe.comes.2", "land.breath"]) expect(names, id).toContain(id);
    // The way up ends as the blow lands.
    const rise = asked.find((a) => a.sound.startsWith("land.rise"))!, hit = asked.find((a) => a.sound.startsWith("land.hit"))!;
    expect(Math.abs(rise.at + audio.sounds[rise.sound]!.ms / rise.rate - hit.at)).toBeLessThanOrEqual(20);
  });
});
