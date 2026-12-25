// Block world heard (asks G5-shell-plays, G5-shell-audio-shape; the join of block world's two lines, 2026-12-13): the
// client gives the shell its sound as a `GameAudio`, which the shell plays, where it gave the first shape of the table
// (`AudioTable`), which the shell reads as no table, so nothing played on either line. Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/audio.test.tsx

import { describe, expect, it } from "vitest";
import type { GameAudio } from "../../../../packages/shell/src/game.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { DelveEvent, DelveState, Shape } from "../shape.tsx";
import { KEY } from "../shape.tsx";
import { script } from "./scripted.ts";

const table = client.audio as GameAudio<Shape>;

describe("block world's sound", () => {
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
});

