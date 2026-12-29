/** The way into the next match: when "Again" is pressed the room clears itself, as the house at the door does when a match is asked for (door/Home.tsx). The lamps go on, it is morning again,
 *  all of yours run into the basket and all of theirs behind the hedge, the heads of the houses leap back on their shelves with their plates, and the next match is dealt in the same room. */
import { useSyncExternalStore } from 'react';
import { turnsBehind } from '../../../turning';
import { still } from '../../kit/motion';
import { leaves as leavesCover, leavesFor, uncovers } from './door/cover';

/** So long the page waits for them, and so long they stay away if no match comes, ms. */
export const CLEARS_MS = 900, FORGOTTEN_MS = 3200;

let clears = false, forgotten: ReturnType<typeof setTimeout> | undefined;
const lookers = new Set<() => void>();
const set = (on: boolean) => {
  clears = on;
  for (const look of [...lookers]) look();
};
const looks = (look: () => void) => {
  lookers.add(look);
  return () => void lookers.delete(look);
};
/** Whether the room is being cleared for the next match. */
export const useClears = (): boolean => useSyncExternalStore(looks, () => clears);

export function clearsRoom(room: HTMLElement): void {
  if (clears || still() || document.hidden) return;
  set(true);
  leavesFor(room, CLEARS_MS);
  forgotten = setTimeout(() => { // no match has come: they are all there again
    turnsBehind(null);
    uncovers();
    set(false);
  }, FORGOTTEN_MS);
}

/** The room goes, for the next one or for another page. */
export function roomGone(): void {
  clearTimeout(forgotten);
  if (!clears) return;
  turnsBehind(null);
  leavesCover();
  set(false);
}
