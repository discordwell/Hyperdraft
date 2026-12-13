// The frame fixture's sound (games/stub-frame; packages/shell/src/game.ts `GameAudio`): a few sounds drawn in code and
// one drawn bed for each kind of place, enough for the heard check (harness/checks/audio/heard.check.ts) and the browser
// spec (packages/shell/gfx/input/audio.spec.ts) to hear a hit by its event, a card by its beat, and a bed under each
// page. Nothing here is a game's: a real game's audio stage writes its own sounds and beds.

import type { Game } from "../../../packages/core/src/index.ts";
import type { AudioSound, GameAudio } from "../../../packages/shell/src/game.ts";
import { bedAt } from "../../../harness/scaffold/client/audio.ts";
import type { Shape } from "../../../harness/scaffold/client/engine.tsx";

/** A tone that dies away, a little higher with each take. */
function tone(bus: AudioSound["bus"], freq: number, ms: number, level = 0): AudioSound {
  return {
    bus,
    variants: 2,
    ms,
    level,
    draw: (ctx, variant) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = freq * (1 + variant * 0.04);
      g.gain.setValueAtTime(1, 0);
      g.gain.exponentialRampToValueAtTime(0.001, ms / 1000);
      o.connect(g).connect(ctx.destination);
      o.start(0);
      o.stop(ms / 1000);
    },
  };
}

/** A soft chord held under a page, `seconds` long so it loops whole. */
function drone(freqs: readonly number[]): { readonly seconds: number; draw(ctx: BaseAudioContext): void } {
  return {
    seconds: 4,
    draw: (ctx) => {
      for (const f of freqs) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.frequency.value = f;
        g.gain.value = 0.08;
        o.connect(g).connect(ctx.destination);
        o.start(0);
      }
    },
  };
}

export const SOUNDS = {
  hit: tone("effects", 180, 160),
  guard: tone("effects", 420, 140, -3),
  card: tone("ui", 900, 60, -4),
  fall: tone("effects", 110, 320),
} as const;

export function audioOf(game: Game): GameAudio<Shape> {
  return {
    sounds: SOUNDS,
    beds: { home: drone([220, 277]), act: drone([196, 247]), boss: drone([147, 175]) },
    event: (e) => (e.e === "hit" ? "hit" : e.e === "block" && e.delta > 0 ? "guard" : null),
    beat: (b) => (b.beat === "card" ? "card" : b.beat === "defeat" ? "fall" : null),
    at: bedAt(game),
    bed: (page, at) => (page === "title" || page === "newRun" || page === "rest" ? "home" : page === "fight" && at.boss ? "boss" : "act"),
  };
}
