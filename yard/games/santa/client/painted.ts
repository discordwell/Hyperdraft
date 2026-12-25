// Written by yard/games/santa/art/pictures.py: every painted picture, a figure by who and in which pose, a place by its name; its size, and where a figure's feet are, as a share of its width.

export type Picture = { readonly url: string; readonly w: number; readonly h: number; readonly foot?: number; /** Where his lamp burns in it, as shares of its width and height. */ readonly lamp?: readonly [number, number] };

export const PICTURES: Readonly<Record<string, Picture>> = {
  "cookie.rest": { url: new URL("./painted/cookie.rest.webp", import.meta.url).href, w: 751, h: 462, foot: 0.499 },
  "cron.rest": { url: new URL("./painted/cron.rest.webp", import.meta.url).href, w: 218, h: 756, foot: 0.566 },
  "daemon.rest": { url: new URL("./painted/daemon.rest.webp", import.meta.url).href, w: 576, h: 549, foot: 0.55 },
  "desk.ingrid": { url: new URL("./painted/desk.ingrid.webp", import.meta.url).href, w: 1672, h: 941 },
  "flaky.rest": { url: new URL("./painted/flaky.rest.webp", import.meta.url).href, w: 375, h: 725, foot: 0.553 },
  "heisenbug.rest": { url: new URL("./painted/heisenbug.rest.webp", import.meta.url).href, w: 663, h: 474, foot: 0.62 },
  "krampus.rest": { url: new URL("./painted/krampus.rest.webp", import.meta.url).href, w: 240, h: 746, foot: 0.377 },
  "krampus.small": { url: new URL("./painted/krampus.small.webp", import.meta.url).href, w: 148, h: 460, foot: 0.374 },
  "leak.rest": { url: new URL("./painted/leak.rest.webp", import.meta.url).href, w: 727, h: 354, foot: 0.5 },
  "legacy.rest": { url: new URL("./painted/legacy.rest.webp", import.meta.url).href, w: 501, h: 750, foot: 0.549 },
  "merge.rest": { url: new URL("./painted/merge.rest.webp", import.meta.url).href, w: 490, h: 735, foot: 0.479 },
  "ridge": { url: new URL("./painted/ridge.webp", import.meta.url).href, w: 1672, h: 941 },
  "room.desk": { url: new URL("./painted/room.desk.webp", import.meta.url).href, w: 1672, h: 941 },
  "room.kitchen": { url: new URL("./painted/room.kitchen.webp", import.meta.url).href, w: 1672, h: 941 },
  "room.living": { url: new URL("./painted/room.living.webp", import.meta.url).href, w: 1672, h: 941 },
  "room.loft": { url: new URL("./painted/room.loft.webp", import.meta.url).href, w: 1672, h: 941 },
  "santa.act": { url: new URL("./painted/santa.act.webp", import.meta.url).href, w: 599, h: 569, foot: 0.405, lamp: [0.594, 0.047] },
  "santa.dry": { url: new URL("./painted/santa.dry.webp", import.meta.url).href, w: 381, h: 694, foot: 0.558 },
  "santa.guard": { url: new URL("./painted/santa.guard.webp", import.meta.url).href, w: 417, h: 647, foot: 0.436, lamp: [0.38, 0.075] },
  "santa.hit": { url: new URL("./painted/santa.hit.webp", import.meta.url).href, w: 457, h: 719, foot: 0.305, lamp: [0.415, 0.04] },
  "santa.open": { url: new URL("./painted/santa.open.webp", import.meta.url).href, w: 381, h: 542, foot: 0.601, lamp: [0.658, 0.054] },
  "santa.rest": { url: new URL("./painted/santa.rest.webp", import.meta.url).href, w: 439, h: 690, foot: 0.503, lamp: [0.595, 0.047] },
  "santa.swing": { url: new URL("./painted/santa.swing.webp", import.meta.url).href, w: 729, h: 557, foot: 0.276, lamp: [0.165, 0.037] },
  "spam.rest": { url: new URL("./painted/spam.rest.webp", import.meta.url).href, w: 468, h: 738, foot: 0.419 },
  "timeout.rest": { url: new URL("./painted/timeout.rest.webp", import.meta.url).href, w: 226, h: 726, foot: 0.472 },
  "watchdog.rest": { url: new URL("./painted/watchdog.rest.webp", import.meta.url).href, w: 752, h: 323, foot: 0.33 },
  "zombie.rest": { url: new URL("./painted/zombie.rest.webp", import.meta.url).href, w: 674, h: 432, foot: 0.468 },
};
/** A picture's address by its name; null for one not painted yet, whose page draws in ink.tsx. */
export const painted = (name: string): string | null => PICTURES[name]?.url ?? null;
