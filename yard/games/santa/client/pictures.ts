// Written by yard/games/santa/art/pictures.py: every painted picture of the fight, by who and in which pose, its size, and where its feet are, as a share of its width.

export type Picture = { readonly url: string; readonly w: number; readonly h: number; readonly foot?: number };

export const PICTURES: Readonly<Record<string, Picture>> = {
  "cookie.rest": { url: new URL("./pictures/cookie.rest.webp", import.meta.url).href, w: 751, h: 462, foot: 0.499 },
  "cron.rest": { url: new URL("./pictures/cron.rest.webp", import.meta.url).href, w: 214, h: 753, foot: 0.567 },
  "flaky.rest": { url: new URL("./pictures/flaky.rest.webp", import.meta.url).href, w: 375, h: 725, foot: 0.553 },
  "krampus.rest": { url: new URL("./pictures/krampus.rest.webp", import.meta.url).href, w: 240, h: 746, foot: 0.377 },
  "leak.rest": { url: new URL("./pictures/leak.rest.webp", import.meta.url).href, w: 727, h: 354, foot: 0.278 },
  "legacy.rest": { url: new URL("./pictures/legacy.rest.webp", import.meta.url).href, w: 501, h: 750, foot: 0.549 },
  "merge.rest": { url: new URL("./pictures/merge.rest.webp", import.meta.url).href, w: 490, h: 735, foot: 0.479 },
  "santa.rest": { url: new URL("./pictures/santa.rest.webp", import.meta.url).href, w: 469, h: 738, foot: 0.506 },
  "zombie.rest": { url: new URL("./pictures/zombie.rest.webp", import.meta.url).href, w: 674, h: 432, foot: 0.468 },
};
