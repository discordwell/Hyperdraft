// Block world heard (asks G5-shell-plays, G5-shell-audio-shape; the join of block world's two lines, 2026-12-13): the
// client gives the shell its sound as a `GameAudio`, which the shell plays, where it gave the first shape of the table
// (`AudioTable`), which the shell reads as no table, so nothing played on either line. Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/audio.test.tsx

import { describe, expect, it } from "vitest";
import type { GameAudio } from "../../../../packages/shell/src/game.ts";
import { playable } from "../../../../packages/shell/src/game.ts";
import { renderPatch } from "../../../../packages/client/tools/audio/render-sfx.ts";
import { BEDS } from "../../audio/beds.ts";
import { SOUNDS, busOf } from "../../audio/cues.ts";
import { PATCHES } from "../../audio/patches.ts";
import { audioOf, bedsOf, eventSound } from "../audio.ts";
import { engine } from "../engine.tsx";
import { script } from "../facts.tsx";
import client from "../index.tsx";
import type { DelveEvent, DelveState, Shape } from "../shape.tsx";
import { KEY } from "../shape.tsx";

const table = client.audio as GameAudio<Shape>;

describe("block world's sound", () => {
  it("is a table the shell plays", () => {
    expect(playable(client.audio)).toBe(true);
  });

  it("holds every sound of the cue table, on its bus, with its patch's takes, length and level", () => {
    expect(Object.keys(table.sounds).sort()).toEqual([...SOUNDS].sort());
    for (const id of SOUNDS) expect(table.sounds[id], id).toMatchObject({ bus: busOf(id), variants: PATCHES[id].variants, ms: PATCHES[id].ms, level: PATCHES[id].level });
  });

  // The page plays what the audio report measured: a take drawn by the table is the report's take of the same sound.
  it("draws each take as the audio report renders it", async () => {
    for (const id of ["hit.foe", "row.lay", "foe.fall"] as const) {
      const s = table.sounds[id]!;
      const peak = busOf(id) === "ui" ? -6 : -3;
      for (let v = 0; v < s.variants; v++) {
        const report = await renderPatch(id, PATCHES[id], v, peak);
        const page = await renderPatch(id, { ms: s.ms, level: s.level, draw: (synth) => s.draw(synth.ctx, v) }, v, peak);
        expect(Array.from(page), `${id}.${v}`).toEqual(Array.from(report));
      }
    }
  });

  it("answers every event of a fight's Works, its own row events among them, without throwing", () => {
    const frame = script(null).frames.find((f) => f.id === "fight")!;
    let s = frame.save as DelveState;
    const seen = new Set<string>();
    const walk = (xs: readonly unknown[]): void => {
      for (const x of xs as readonly ({ readonly children: readonly unknown[] } | DelveEvent)[]) {
        if ("children" in x) walk(x.children);
        else {
          seen.add(x.e);
          expect(() => table.event!(x), x.e).not.toThrow();
        }
      }
    };
    for (let i = 0; i < 4 && s.inner.screen.screen === "encounter"; i++) {
      const hand = engine.observe(s).legal.find((l) => l.action.t === "lay");
      if (hand !== undefined) {
        const laid = engine.step(s, hand.key);
        if (laid.ok) {
          walk(laid.log);
          s = laid.state;
        }
      }
      const r = engine.step(s, KEY.work);
      if (!r.ok) break;
      walk(r.log);
      s = r.state;
    }
    expect(seen.has("row")).toBe(true);
    expect(seen.size).toBeGreaterThan(5);
  });

  // The shell plays the sound an event names, and a cue's beats only where it names none: a lay and a lift are the
  // client's own row events, and are heard by them.
  it("hears a card laid on a block and lifted back by its row event, and the row a Work empties by none", () => {
    expect(eventSound({ e: "row", row: [], card: 3, from: "hand", to: "block:1" })).toBe("row.lay");
    expect(eventSound({ e: "row", row: [], card: 3, from: "block:1", to: "hand" })).toBe("row.lift");
    expect(eventSound({ e: "row", row: [], card: null, from: null, to: null })).toBeNull();
  });

  it("names a page's bed only where it is built, by the page, the act and a boss's fight", () => {
    const beds = bedsOf({ "../audio/built/meadow.webm": "/m.webm", "../audio/built/meadow.m4a": "/m.m4a", "../audio/built/boss.m4a": "/b.m4a" });
    expect(beds).toEqual({ meadow: { files: ["/m.webm", "/m.m4a"] }, boss: { files: ["/b.m4a"] } });
    const a = audioOf(beds);
    expect(a.bed("fight", { act: 1, boss: false })).toBe("meadow");
    expect(a.bed("fight", { act: 3, boss: true })).toBe("boss");
    expect(a.bed("fight", { act: 2, boss: false })).toBeNull();
    expect(a.bed("title", { act: null, boss: false })).toBeNull();
  });
});

// Ask G5-shell-credits (harness HV-c): the shell draws a game's `words.credits` on its credits page, reached from the
// title, and the client gave none, so CREDITS was on no page of block world.
describe("block world's credits", () => {
  it("credit every bed on the shell's credits page, its title, author and licence, linked to its page", () => {
    const lines = (client.words.credits ?? []).flatMap((p) => p.lines);
    for (const b of BEDS) {
      const line = lines.find((l) => l.line.includes(`"${b.title}"`) && l.line.includes(b.author));
      expect(line, b.id).toBeDefined();
      expect(line!.page, b.id).toBe(b.evidence);
    }
  });
});
