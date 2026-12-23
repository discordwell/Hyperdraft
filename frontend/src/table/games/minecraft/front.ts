/** Who comes to the front of the land once the match is over, and where to: the last page says it (Ending.tsx), the world does it (World.tsx). */
import { useSyncExternalStore } from 'react';

export interface Front {
  id: string;
  /** Where its feet come to stand on the board, and how high a player would stand there, in pixels. */
  x: number;
  y: number;
  high: number;
  /** So far down the whole land goes, for the words to stand over its heads. */
  down: number;
  /** The page has been seen: it stands there already. */
  there: boolean;
}

let front: Front | null = null;
const heard = new Set<() => void>();
const listen = (f: () => void) => { heard.add(f); return () => { heard.delete(f); }; };

export function toFront(to: Front | null) {
  front = to;
  heard.forEach((f) => f());
}
export const useFront = () => useSyncExternalStore(listen, () => front);
