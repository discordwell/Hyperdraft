// What a player hears: a press once and at once, a carriage torn off as what it is, and nothing with the sound off. What
// each sounds like is heard from its file and measured by the audio report.

import { expect, it } from "vitest";
import { RecordingWorld } from "../../../../packages/shell/node/audio-world.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { installAudio } from "../../../../packages/shell/src/audio/install.ts";
import type { ActionKey, AudioSound, PageKind, Touch, Touched } from "../../../../packages/shell/src/game.ts";
import { ManualClock } from "../../../../packages/shell/src/stage/clock.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { audio } from "../audio.ts";
import { LAYS_MS } from "../blow.ts";
import { client } from "../index.tsx";
import type { LtState, Shape } from "../shape.tsx";
import { ZONE } from "../shape.tsx";
import { frameOf } from "./page-at.tsx";
import type { Stands } from "../tune.ts";
import { songsOf } from "../tune.ts";
import { begun, keysOf, press } from "./play.ts";

const nameOf = new Map<AudioSound, string>(Object.entries(audio.sounds).map(([id, s]) => [s as AudioSound, id]));

/** The page at a state, heard. */
async function heardAt(s: LtState, sound = true) {
  const world = new RecordingWorld(), clock = new ManualClock();
  const store = new Store<Shape>({ game: client, clock, storage: null, strict: false, randomSeed: () => 1, replayer: createReplayer });
  store.setSettings({ sound });
  store.loadFixture(s);
  store.settleNow();
  let [unlock, say] = [(): void => undefined, (_: Touch, _on: Touched): void => undefined];
  installAudio(store, world, (fn) => ((unlock = fn), () => undefined), undefined, (fn) => void (say = fn));
  unlock();
  const settled = async (): Promise<void> => { for (let i = 0; i < 40; i++) await Promise.resolve(); };
  await settled();
  world.now += 3;
  return {
    /** A control pressed, and what begins to sound in the `ms` after it. */
    presses: async (key: string, on: Touched | null, ms: number): Promise<readonly string[]> => {
      const [from, at] = [world.started.length, world.now];
      if (on?.kind === "control") say("down", on);
      if (on !== null) say("press", on);
      expect(store.press(key as ActionKey), key).toBeNull();
      await settled();
      for (let t = 0; t < ms; t += 20) {
        clock.advance(20);
        world.now += 0.02;
        await settled();
      }
      return world.started.slice(from).flatMap((x) => (x.heard && x.drawn !== null && "sound" in x.drawn && (x.at - at) * 1000 <= ms ? [nameOf.get(x.drawn.sound) ?? "?"] : []));
    },
  };
}

// 23 December, players: a press was heard twice, or not at all. A card of the hand is let go and not pressed; one laid is heard as it is down.
it.each([
  ["fight-2", "mech:train:aim:", null], ["fight-2", "endTurn:", null], ["fight-aim", "play:", ZONE.hand], ["fight-aim", "lay:", ZONE.hand], ["reward", "takeCard:", ZONE.reward], ["reward", "skipCard", null],
  ["run-travel", "travel:", null], ["scene-a1-points", "mech:train:road:", null], ["run-offDuty", "offDuty:", null], ["shed", "upgrade:", ZONE.shed], ["reward-relic", "takeRelic:", null], ["shop", "buyCard:", ZONE.shop], ["shop", "buyRelic:", null],
] as const)("on %s, %s is heard once, at once", async (frame, does, zone) => {
  const s = frameOf(frame).save!, key = keysOf(s).find((k) => k.startsWith(does))!;
  const page = await heardAt(s);
  const heard = await page.presses(key, zone === ZONE.hand ? null : zone === null ? { kind: "control", id: key } : { kind: "card", id: key, zone }, does === "lay:" ? 40 + LAYS_MS : 40);
  // The chart that opens after some of them is heard for itself, as it is seen.
  expect(heard.filter((x) => x !== "chart.open")).toHaveLength(1);
});

// The owner's film, 23 December: a carriage torn off, the dearest loss there is, was heard as a card put away.
it("a carriage torn off is heard going under the wheels, and as no card; and with the sound off nothing is", async () => {
  const s = press(press(begun("a1_heelers", ["brace", "headbutt", "headbutt"]), "lay:1@1"), "endTurn:");
  expect(client.engine.observe(s).fight!.end!.acts.some((a) => a.loses.length > 0)).toBe(true);
  const [on, off] = [await heardAt(s), await heardAt(s, false)];
  const heard = await on.presses("endTurn:", null, 20_000);
  expect(heard).toContain("train.torn");
  expect(await off.presses("endTurn:", null, 20_000)).toEqual([]);
});

// 2 January 2027: four songs. The two of the fights change from fight to fight and from run to run, and the Devil's belongs to him.
it("no two fights after one another have the same song, a run may begin with either, and only the Devil has his", () => {
  const plain = { fight: null, boss: null, lost: false, nears: null }, run = (chance: number) => {
    const tune = songsOf(() => chance);
    return { tune, on: (page: PageKind, more: Partial<Stands> = {}) => tune.hears({ ...plain, page, ...more }) };
  };
  const line = run(0).on("title"), firsts = new Set<string | null>(), others = new Set([line]);
  for (const chance of [0.1, 0.9]) {
    const { tune, on } = run(chance);
    let last: string | null = null;
    for (const fight of ["a", "b", "c", "d"]) {
      const soon = tune.soon(), song = on("fight", { fight });
      expect([song === last, song === soon]).toEqual([false, true]);
      if (last === null) firsts.add(song);
      // It stays hers for as long as the fight goes on, and everywhere else the line's is heard.
      expect([on("fight", { fight }), on("reward"), on("run"), on("service"), on("rest")]).toEqual([song, line, line, line, line]);
      others.add((last = song));
    }
    others.add(on("fight", { fight: "boss", boss: "other" }));
    expect(on("fight", { fight: "after" })).not.toBe(on("fight", { fight: "boss", boss: "other" }));
    expect(others).not.toContain(on("fight", { fight: "last", boss: "devil" }));
    expect([on("ending"), on("ending", { lost: true })]).toEqual([line, null]);
  }
  expect(firsts.size).toBe(2);
});
