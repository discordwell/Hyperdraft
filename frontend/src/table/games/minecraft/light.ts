/** The light on the door: a day, a dusk and a night, slowly round and round while somebody looks at it. Who wants no movement has the day. */
import { useSyncExternalStore } from 'react';
import { still } from '../../kit/motion';

export const LIGHTS = ['day', 'dusk', 'night'] as const;
export type Light = (typeof LIGHTS)[number];
/** Ms until the next one comes; its coming (`door.css`) is part of its own time. */
const LASTS: Record<Light, number> = { day: 26_000, dusk: 17_000, night: 24_000 };
/** What the later lights show is fetched when the door stands and a match could begin. */
const AFTER_MS = 6000;

let now: Light = 'day', all = false;
const lookers = new Set<() => void>();
const tell = () => { for (const look of [...lookers]) look(); };
const looks = (look: () => void) => {
  lookers.add(look);
  return () => void lookers.delete(look);
};
export const useLight = (): Light => useSyncExternalStore(looks, () => now);
/** The lights there are pictures of already: the first alone, and then all of them. */
export const useLights = (): readonly Light[] => (useSyncExternalStore(looks, () => all) ? LIGHTS : LIGHTS.slice(0, 1));

/** Begins with the day. What comes back ends it. */
export function goesRound(): () => void {
  [now, all] = ['day', false];
  tell();
  if (still()) return () => {};
  let timer: ReturnType<typeof setTimeout> | undefined;
  const wait = () => {
    clearTimeout(timer);
    if (!document.hidden) timer = setTimeout(() => {
      now = LIGHTS[(LIGHTS.indexOf(now) + 1) % LIGHTS.length];
      tell();
      wait();
    }, LASTS[now]);
  };
  const later = setTimeout(() => { all = true; tell(); }, AFTER_MS);
  wait();
  document.addEventListener('visibilitychange', wait);
  return () => {
    clearTimeout(timer);
    clearTimeout(later);
    document.removeEventListener('visibilitychange', wait);
  };
}

/** A picture of whoever leads a deck, as they stand on that side in that light. */
export const leader = (deck: string, yours: boolean, light: Light, size: '' | '-large' = '-large') => `/minecraft/door/${deck}${yours ? '' : '-foe'}-${light}${size}.webp`;
