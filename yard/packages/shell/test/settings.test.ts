// What a player can set, as data (ui/settings.ts `useSettings`), for a page of a game's own as for the shell's drawer
// (asked by a game's lead, 2026-12-23), and the blow a volume is tried by as it is let go.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { RecordingWorld } from "../node/audio-world.ts";
import { installAudio } from "../src/audio/install.ts";
import { triedBy } from "../src/audio/pick.ts";
import type { AudioSound, Beat, GameAudio, GameClient } from "../src/game.ts";
import { Settings } from "../src/ui/Settings.tsx";
import { useSettings } from "../src/ui/settings.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { render, tagsWith, testStore } from "./helpers.ts";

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

  it("gives a game with no sound no row of it, and a way to the title only off the title", () => {
    const p = page(null);
    expect(p.now().rows.map((r) => r.id)).toEqual(["speed", "motion", "labels", "text", "record"]);
    expect(p.now().ways.map((w) => w.id)).not.toContain("to-title");
    p.store.newRun("regular");
    const out = p.now().ways.find((w) => w.id === "to-title")!;
    out.go();
    expect(p.store.getSnapshot().shell.screen).toBe("title");
  });

  it("are the drawer's, each control by its name: a slider for a volume, a press for the rest", () => {
    const p = page(audio());
    const drawn = render(p.store, createElement(Settings));
    for (const r of p.now().rows) {
      if (r.slides !== undefined) expect(tagsWith(drawn, { "data-setting": r.id, type: "range" }), r.id).toHaveLength(1);
      else for (const o of r.options) expect(tagsWith(drawn, { "data-setting": `${r.id}-${o.v}` }), `${r.id}-${o.v}`).toHaveLength(1);
    }
    for (const w of p.now().ways) expect(tagsWith(drawn, { "data-control": w.id }), w.id).toHaveLength(1);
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

  it("try a volume by what the game's beats name for a blow, where it names none for this", () => {
    expect(triedBy(audio({ beat: (b: Beat) => (b.beat === "hit" && !b.blocked ? "knock" : null) }))).toEqual({ sound: "knock" });
    expect(triedBy(audio({ beat: () => "knock", blow: { sound: "blow", gain: -3 } }))).toEqual({ sound: "blow", gain: -3 });
    expect(triedBy(audio())).toBeNull();
  });
});
