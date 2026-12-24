/** What a game's wiki knows, as the frame of every game's wiki reads it. Written by `src/wiki/entries.py`. It is small, and here before the frame itself is (`frame.ts`). */
import { readEntries as read, type Entries } from '@kit/wiki/src/entries';

export { ALL_SEEN, bare, runs, type Address, type CardEntry, type Entries } from '@kit/wiki/src/entries';

/** The file as the kit reads it, with the game's own list of other words (`same`), which the kit's reader leaves behind: without it
 * the search takes the roguelikes' words, in which a monster is a foe. */
export function readEntries(raw: unknown): Entries | null {
  const e = read(raw);
  return e && { ...e, same: (raw as Partial<Entries>).same };
}
