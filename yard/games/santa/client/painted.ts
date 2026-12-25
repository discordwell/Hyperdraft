// Written by yard/games/santa/art/pictures.py: every painted picture, a figure by who and in which pose, a place by its name; its size, and where a figure's feet are, as a share of its width.

export type Picture = { readonly url: string; readonly w: number; readonly h: number; readonly foot?: number };

export const PICTURES: Readonly<Record<string, Picture>> = {
  "cookie.rest": { url: new URL("./painted/cookie.rest.webp", import.meta.url).href, w: 751, h: 462, foot: 0.499 },
  "cron.rest": { url: new URL("./painted/cron.rest.webp", import.meta.url).href, w: 214, h: 753, foot: 0.567 },
  "desk.ingrid": { url: new URL("./painted/desk.ingrid.webp", import.meta.url).href, w: 1672, h: 941 },
  "flaky.rest": { url: new URL("./painted/flaky.rest.webp", import.meta.url).href, w: 375, h: 725, foot: 0.553 },
  "krampus.rest": { url: new URL("./painted/krampus.rest.webp", import.meta.url).href, w: 240, h: 746, foot: 0.377 },
  "krampus.small": { url: new URL("./painted/krampus.small.webp", import.meta.url).href, w: 148, h: 460, foot: 0.374 },
  "leak.rest": { url: new URL("./painted/leak.rest.webp", import.meta.url).href, w: 727, h: 354, foot: 0.278 },
  "legacy.rest": { url: new URL("./painted/legacy.rest.webp", import.meta.url).href, w: 501, h: 750, foot: 0.549 },
  "merge.rest": { url: new URL("./painted/merge.rest.webp", import.meta.url).href, w: 490, h: 735, foot: 0.479 },
  "ridge": { url: new URL("./painted/ridge.webp", import.meta.url).href, w: 1672, h: 941 },
  "santa.rest": { url: new URL("./painted/santa.rest.webp", import.meta.url).href, w: 469, h: 738, foot: 0.506 },
  "zombie.rest": { url: new URL("./painted/zombie.rest.webp", import.meta.url).href, w: 674, h: 432, foot: 0.468 },
};
/** A picture's address by its name; null for one not painted yet, whose page draws in ink.tsx. */
export const painted = (name: string): string | null => PICTURES[name]?.url ?? null;
