// A playable game stays playable (brief 5.47, LN386; harness unit IA). Before a send-back reworks the client (the owner's
// `yard back`, or a step back the runner takes), the build as it stands is kept as a play copy when the run keeps none.
// The copy is the play side's (`keepPlayable` in run/play-copy.ts); the runner only asks for it at the right moment, and
// prints what it says.

import { keepPlayable as keepCopyBefore } from "./play-copy.ts";

/** Asks the play side to keep the playable build before a send-back. Its failure is a line, never a refusal of the send-back. */
export async function keepPlayable(o: { readonly repo: string; readonly game: string; readonly now: string }, dir: string, why: string): Promise<readonly string[]> {
  try {
    return (await keepCopyBefore({ repo: o.repo, game: o.game, runDir: dir, why, now: o.now })).lines;
  } catch (e) {
    return [`no playable copy was kept before the send-back: ${e instanceof Error ? e.message : String(e)}`];
  }
}
