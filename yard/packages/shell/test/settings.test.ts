// What a player can set, as data (ui/settings.ts `useSettings`), for a page of a game's own as for the shell's drawer
// (asked by a game's lead, 2026-12-23), and the blow a volume is tried by as it is let go.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { RecordingWorld } from "../node/audio-world.ts";
import { installAudio } from "../src/audio/install.ts";
import type { AudioSound, GameAudio, GameClient } from "../src/game.ts";
import { useSettings } from "../src/ui/settings.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { render, testStore } from "./helpers.ts";

const tone: AudioSound = { bus: "effects", variants: 1, ms: 120, level: -2, draw: () => undefined };
const audio = (more: Partial<GameAudio<TinyShape>> = {}): GameAudio<TinyShape> => ({ sounds: { blow: tone, knock: tone }, beds: {}, bed: () => null, ...more });

function page(table: GameAudio<TinyShape> | null) {
  const { store } = testStore({ game: { ...tiny, audio: table } as GameClient<TinyShape>, speed: "normal" });
  let got!: ReturnType<typeof useSettings>;
  const Own = () => ((got = useSettings()), null);
  const now = () => (render(store, createElement(Own)), got);
  return { store, now, row: (id: string) => now().rows.find((r) => r.id === id)! };
}

describe("the settings as data", () => {
  it("gives what there is to set and what each choice does, and sets it", () => {
    const p = page(audio());
    expect(p.now().rows.map((r) => r.id)).toEqual(["sound", "music", "effects", "speed", "motion", "labels", "text", "record"]);
    for (const r of p.now().rows) {
      expect(r.options.map((o) => o.v), r.id).toContain(r.value);
      for (const o of r.options) expect(o.line, `${r.id} ${o.v}`).toMatch(/\.$/);
    }
    p.row("speed").pick("fast");
    p.row("sound").pick("off");
    p.row("music").pick("low");
    expect(p.store.getSnapshot().shell.settings).toMatchObject({ speed: "fast", sound: false, music: 0.35 });
    expect([p.row("speed").value, p.row("sound").value, p.row("music").value]).toEqual(["fast", "off", "low"]);
  });

  // Regression (three players' looks at a phone, 2026-12-26): said on the page of a run just lost, too, and the title has no Continue for it.
  it("say that Continue comes back to a run as long as it goes on", () => {
    const { store, clock } = testStore(), note = () => {
      let ways!: ReturnType<typeof useSettings>["ways"];
      render(store, createElement(() => ((ways = useSettings().ways), null)));
      return ways.find((w) => w.id === "to-title")!.note;
    };
    store.newRun("regular", { seed: 1 });
    expect(note()).toMatch(/Continue/);
    for (let turn = 0; turn < 90 && store.ended() === null; turn++) {
      store.press("end");
      clock.advance(1_000);
    }
    expect([store.ended()?.won, note()]).toEqual([false, undefined]);
  });

  it("let a volume go with a blow of the game's own, at the volume it was let go at", async () => {
    const p = page(audio({ blow: { sound: "blow" } }));
    const world = new RecordingWorld();
    let press!: () => void;
    const player = installAudio(p.store, world, (fn) => ((press = fn), () => undefined))!;
    press();
    const heard = () => player.probe().log.map((l) => `${l.sound} ${l.outcome}`);
    p.row("effects").slides!.to(0.5);
    expect(heard()).toEqual([]);
    p.row("effects").slides!.let(0.2);
    for (let i = 0; i < 20; i++) await Promise.resolve();
    expect(p.store.getSnapshot().shell.settings.effects).toBe(0.2);
    expect(heard()).toEqual(["blow played"]);
  });
});
