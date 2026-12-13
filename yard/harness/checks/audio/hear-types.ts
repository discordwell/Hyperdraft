// The types of a game's page heard (hear.tsx; the heard check, heard.check.ts): apart from the driver, which draws the
// shell's page and so is read only through vite's module runner, never by the harness's own typecheck.

import type { Store } from "../../../packages/shell/src/app/store.ts";
import type { GameClient, GameShape, PageKind } from "../../../packages/shell/src/game.ts";
import type { AudioWorld } from "../../../packages/shell/src/audio/player.ts";

/** The shell's part under test: what installs a page's sound (src/audio/install.ts `installAudio`). */
export type Install = (store: Store<GameShape>, world: AudioWorld, presses: (fn: () => void) => () => void) => unknown;

/** A step taken on a frame: the sounds the table names for its cues, those the page started and heard, those it did not. */
export type StepHeard = { readonly frame: string; readonly key: string; readonly asked: readonly string[]; readonly unheard: readonly string[]; readonly fromBeat: number };

/** A page opened from a frame: the bed the table names for it, and whether the page laid it. */
export type PageHeard = { readonly frame: string; readonly page: PageKind; readonly act: number | null; readonly boss: boolean; readonly wants: string | null; readonly heard: boolean; readonly stray: readonly string[] };

/** The bed the table names for a kind of page in an act, in a boss's fight or out of one, and whether it holds that bed. */
export type BedNamed = { readonly page: PageKind; readonly act: number; readonly boss: boolean; readonly wants: string | null; readonly held: boolean };

export type Heard =
  | { readonly kind: "none" }
  | { readonly kind: "first-shape" }
  | { readonly kind: "read"; readonly early: readonly string[]; readonly steps: readonly StepHeard[]; readonly pages: readonly PageHeard[]; readonly census: readonly BedNamed[]; readonly threw: readonly string[] };

/** The driver's one export (hear.tsx `hear`). */
export type Hear = (client: GameClient<GameShape>, install: Install, acts: number, frames?: number) => Promise<Heard>;
