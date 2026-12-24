// How the Devil in the moon goes, by the stage's time (lamp.ts draws it; beats.tsx says how long the page waits for it).

/** From the blow that fells him on: he tumbles, has the cord, and swings to where he hangs, before her engine. */
export const HANGS = { caught: 260, there: 720 } as const;
/**
 * From the moment the cord gives: when he is down beside the line, when the moon sets out and is down on the track ahead of
 * her, when it has rolled under all of her train, when it is up again, and until when the page stays: the second print in the
 * moon and he beside the line are seen. Regression (a player's look, 2026-12-24): the next page came 0.3 s after the caboose
 * was down. A vehicle goes up over it `rises` ms before it is there, and is down again `lands` ms after it is past.
 */
export const LEAPS = { down: 300, moon: [140, 720], under: 1560, up: 2150, seen: 3200, rises: 250, lands: 210 } as const;
/** How a vehicle of her train goes over the moon, `now` ms after the cord gives, where that is under it from `there` until `past`: 0 on the rail, 1 at the top; and which way its nose points, 1 up. */
export function leapOf(there: number, past: number, now: number): { readonly up: number; readonly nose: number } {
  const { rises, lands } = LEAPS;
  if (now <= there - rises || now >= past + lands) return { up: 0, nose: 0 };
  if (now < there) {
    const u = (now - there + rises) / rises;
    return { up: 1 - (1 - u) ** 2, nose: Math.sin(Math.PI * u) };
  }
  if (now <= past) return { up: 1, nose: 0 };
  const u = (now - past) / lands;
  return { up: 1 - u * u, nose: -Math.sin(Math.PI * u) };
}

