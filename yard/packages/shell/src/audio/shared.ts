// The sound of a game that has made none of its own: nine sounds (patches.ts) and one track under every page. A game
// switches it on in its client, `audio: sharedAudio(<its track's built files>)`, and its sound settings appear with it
// (ui/Settings.tsx). A game that wants more writes a `GameAudio` of its own, or lays its rules over this one.
//
// A moment is heard by the beat that shows it, whatever event of the game's own made that beat, so a game's own
// mechanics are heard with nothing written for them. What no beat says is read from the engine's own events, which
// every game on it logs: a card leaving the hand to be played, and a fight or a run ending.

import type { AudioBed, AudioSound, Beat, EventOf, GameAudio, GameShape, SoundAsk, Touch, Touched } from "../game.ts";
import type { Patch, SharedSound } from "./patches.ts";
import { SHARED_PATCHES } from "./patches.ts";
import { Synth, takeSeed } from "./synth.ts";

/** Patches as sounds drawn in the page: each take seeded as the audio report's renderer seeds it, so the page plays what the report measured. */
export const soundsFrom = <K extends string>(patches: Readonly<Record<K, Patch>>): Readonly<Record<K, AudioSound>> =>
  Object.fromEntries(
    Object.entries<Patch>(patches).map(([id, p]): [string, AudioSound] => [id, { bus: "effects", variants: p.variants, ms: p.ms, level: p.level, draw: (ctx, variant) => p.draw(new Synth(ctx, takeSeed(id, variant))) }]),
  ) as Record<K, AudioSound>;

/** The nine. */
export const SHARED_SOUNDS: Readonly<Record<SharedSound, AudioSound>> = soundsFrom(SHARED_PATCHES);

/** The piles every game names alike in its card beats. Any other zone is the game's own place in play: a line, a car, a bench. */
const PILES: ReadonlySet<string> = new Set(["draw", "discard", "exhausted", "deck"]);

/** A card's flight: off a pile into the hand it is drawn, into a place in play it is played, anywhere else it is put back or away. */
function cardSound(from: string, to: string): SharedSound {
  if (to === "hand") return PILES.has(from) ? "card.draw" : "card.slide";
  return PILES.has(to) ? "card.slide" : "card.play";
}

/** The sound of a beat, or null: a wind-up is heard as its hits land, and a status that runs down makes no sound. */
export function sharedBeat(b: Beat): SharedSound | null {
  switch (b.beat) {
    case "card":
      return cardSound(b.from, b.to);
    case "hit":
      return b.blocked ? "hit.blocked" : "hit.attack";
    case "guard":
      return "block.gain";
    case "heal":
      return "status.bleed";
    case "status":
      return b.delta > 0 ? "status.bleed" : null;
    case "defeat":
      // One that goes over to lie there lands a moment after its beat: its game asks for that sound itself, at its time.
      return b.how === "down" ? null : "case.floor";
    default:
      return null;
  }
}

/**
 * The sound of an engine event no beat tells, or null. A card played leaves the hand for a zone no page draws, so its
 * beat, where it has one, tells where it ends up. A fight lost ends the run, and the run's end is heard: the player goes
 * down as a foe does.
 */
export function sharedEvent(e: { readonly e: string }): SharedSound | null {
  const { from, to, result } = e as { readonly from?: unknown; readonly to?: unknown; readonly result?: unknown };
  switch (e.e) {
    case "cardMoved":
      return from === "hand" && to === "resolving" ? "card.play" : null;
    case "encounterEnded":
      return result === "victory" ? "case.closed" : null;
    case "runEnded":
      return result === "won" ? "case.closed" : "case.floor";
    default:
      return null;
  }
}

/** The player's hand: a card slid out of the row, a little brighter than one that flies, and slid back in, a little darker. A control's press is heard by what it does. */
export function sharedTouch(what: Touch, on: Touched): SoundAsk | null {
  if (on.kind !== "card") return null;
  if (what === "lift") return { sound: "card.slide" satisfies SharedSound, rate: 1.25, gain: -8 };
  return what === "back" || what === "refused" ? { sound: "card.slide" satisfies SharedSound, rate: 0.85, gain: -10 } : null;
}

/** A built track's files by its name, the format most browsers play first: what `import.meta.glob` finds in `audio/built/`. */
export function bedsOf(built: Readonly<Record<string, string>>): Readonly<Record<string, AudioBed>> {
  const files = new Map<string, string[]>();
  for (const ext of [".webm", ".m4a"])
    for (const [path, url] of Object.entries(built)) {
      if (!path.endsWith(ext)) continue;
      const id = path.slice(path.lastIndexOf("/") + 1, -ext.length);
      files.set(id, [...(files.get(id) ?? []), url]);
    }
  return Object.fromEntries([...files].map(([id, f]) => [id, { files: f }]));
}

/**
 * The shared sound over a game's one track. `built` is the track's built files, by path; a checkout that has not built
 * them plays the sounds and no music.
 */
export function sharedAudio<G extends GameShape>(built: Readonly<Record<string, string>>): GameAudio<G> {
  const beds = bedsOf(built);
  const track = Object.keys(beds)[0] ?? null;
  return { sounds: SHARED_SOUNDS, beds, event: (e: EventOf<G>) => sharedEvent(e), beat: sharedBeat, touch: sharedTouch, bed: () => track };
}
