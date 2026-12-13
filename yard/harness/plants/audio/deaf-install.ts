// A shell that ignores the game's sound table (the plant audio.shell-deaf): it makes its audio context on the player's
// first press, as the shell does, and plays nothing the table names, no sound for a cue and no bed for a page, as the
// shell did until the second game's audio stage built a table it never read.

import type { AudioWorld } from "../../../packages/shell/src/audio/player.ts";

export function installAudio(_store: unknown, world: AudioWorld, presses: (fn: () => void) => () => void): null {
  presses(() => void world.context());
  return null;
}
