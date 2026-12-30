// The game's sound, whole, for the client: `audio: gameAudio({ read, ... })` in client/index.tsx. The client says how
// things stand (`read`), and what an event of its fight is heard as (`event`, with the helpers of sounds.ts); which bed a
// page has, how loud all of it is, and what a hand on the page is heard as is here.

import type { BedAt, EventOf, GameAudio, GameShape, ModelOf, ObsOf, SoundAsk } from "../../../packages/shell/src/game.ts";
import { BEDS, type BedName, ahead } from "./beds.ts";
import type { NoiseName } from "./noises/index.ts";
import { Knees } from "./knees.ts";
import { type Now, given, now, say, stands, stillWon } from "./now.ts";
import { SOUNDS, type Sound } from "./sounds.ts";

/** Which picture a page shows, where its kind does not say: he wakes in a new city, the bus between two of them, the end won or lost. */
export type Scene = "wakes" | "bus" | "won" | "lost";
export type Standing = Partial<Now> & { readonly act?: number | null; readonly boss?: boolean; readonly scene?: Scene | null; /** On the map: the noises of the fights he can go to from here, drawn before he goes. */ readonly next?: readonly NoiseName[] };

/**
 * The noise stands under everything and a blow well over it, as in every game of the yard: a fight is heard at some -22 LUFS, its nights and its worst noises at
 * -16 to -19, and a first evening from the title on at -19 to -20.5 (BAR.md asks -20 to -16). Until 2026-12-30 it was 10 dB softer. The horn and the greatest
 * nights reach the shell's limiter, and nothing clips. Measured by `pnpm yard film check`, some runs of it, for each plays otherwise.
 */
export const MIX = { gain: { master: 14, music: 0, effects: 0, ui: -4 }, crossfadeMs: 900, riseMs: 350, giveWay: 4 } as const;

export function gameAudio<G extends GameShape>(o: { read(obs: ObsOf<G>, model?: ModelOf<G>): Standing; event?(e: EventOf<G>): Sound | null }): GameAudio<G> {
  const knees = new Knees(say);
  return {
    sounds: SOUNDS, beds: BEDS, mix: MIX, early: true, blow: { sound: "patience.goes" satisfies Sound },
    bedHand: (h) => given((a) => h.play(a)),
    at(obs, model): BedAt { const { act = null, boss = false, scene = null, next, ...is } = o.read(obs, model); if (next !== undefined) ahead(next); stands({ waits: [], ...is }); knees.row(now.waits); return { act, boss, ...(scene === null ? {} : { who: scene }) }; },
    event: (e) => o.event?.(e) ?? null, beat: () => null,
    bed(page, { who }): BedName | readonly BedName[] {
      // What a fight has paid is shown while its noise dies away and the first bird sings: that goes on, and is not begun anew.
      if (stillWon(page) && who === undefined) return "noise";
      if (who === "won") return ["lawn", "theme"]; if (who === "lost" || page === "ending") return "lost"; if (who === "bus") return ["bus", "theme"]; if (who === "wakes") return "wakes";
      return page === "title" ? "theme" : page === "fight" ? "noise" : "morning";
    },
    touch(what, on): SoundAsk | null {
      if (on.kind === "card") return what === "lift" ? { sound: "card.lift" } : what === "back" ? { sound: "card.back" } : what === "refused" ? { sound: "card.no" } : null;
      return what === "refused" ? { sound: "card.no" } : what === "press" ? { sound: "card.lay", gain: -6, rate: 1.3 } : null;
    },
  };
}
