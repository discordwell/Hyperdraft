// A playable game stays playable (brief 5.47, LN386; harness unit IA). Before a send-back reworks the client (the owner's
// `yard back`, or a step back the runner takes), the build as it stands is kept as a play copy when the run keeps none.
// The copy is the play side's (builder B's `keepPlayable` in run/play-copy.ts); the runner only asks for it at the right
// moment, and prints what it says.

/**
 * Asks the play side to keep the playable build before a send-back. Nothing when the play side does not offer it; its
 * failure is a line, never a refusal of the send-back.
 */
export async function keepPlayable(o: { readonly repo: string; readonly game: string; readonly now: string }, dir: string, why: string): Promise<readonly string[]> {
  const play = (await import("./play-copy.ts")) as Record<string, unknown>;
  const keep = play["keepPlayable"];
  if (typeof keep !== "function") return [];
  try {
    return (await (keep as (a: { repo: string; game: string; runDir: string; why: string; now: string }) => Promise<{ readonly lines: readonly string[] }>)({ repo: o.repo, game: o.game, runDir: dir, why, now: o.now })).lines;
  } catch (e) {
    return [`no playable copy was kept before the send-back: ${e instanceof Error ? e.message : String(e)}`];
  }
}
