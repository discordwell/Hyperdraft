// What a fight wants of its pictures, had before it begins, so that it begins at once. While the title and the map are up,
// one after another: she as she stands and with nothing on, the ground and the leaf, her first cards; then the beasts of
// the act, those that are met most first; then the rest of her and of her shells. Hers go on the canvas itself (warm.ts).
// What the pages of the road ask for goes before that rest (pages/coming.ts). Nothing of it is fetched while the page waits
// for a picture itself: ten at once had held the story's first back for thirteen seconds on a slow line (2026-12-23).

import { GROUNDS } from "../book/pictures.ts";
import { placesIn } from "./places.ts";
import { MANNER } from "../book/manner.ts";
import { PLATES } from "../pages/pictures.ts";
import { awaited, quiet } from "../../../../packages/shell/src/art/coming.ts";
import { unavailable } from "../../../../packages/shell/src/cinema/available.ts";
import { LOOK } from "../look.ts";
import "./bestiary.ts";
import { imageOf, packedOf } from "./fetched.ts";
import { PICTURES } from "./pictures.ts";
import { warm } from "./warm.ts";
import { game } from "../../content/index.ts";

/** Every address one picture is made of. */
export const urlsOf = (name: string): readonly string[] => {
  const p = PICTURES[name];
  return p === undefined ? [] : [p.url, p.order, p.pen, ...(p.arm ?? []).map((x) => x.url)].filter((x): x is string => x !== undefined);
};
const under = (dir: string): readonly string[] => Object.keys(PICTURES).filter((k) => k.startsWith(dir));
/** The beasts of an act's fights as their pictures are filed: those of its first stops, then those of more fights than others. */
function beastsOf(act: number): readonly string[] {
  const met = new Map<string, number>(), rows: Readonly<Record<string, number>> = game.content.map?.caseRows ?? {};
  for (const c of Object.values(game.content.cases)) {
    if (c.act !== act) continue;
    const often = c.tier !== "normal" ? 0.5 : (rows[c.id] ?? 0) === 0 ? 4 : 1;
    for (const e of new Set(c.enemies.map((x) => x.enemy as string))) met.set(e, (met.get(e) ?? 0) + often);
  }
  return [...met].sort((a, b) => b[1] - a[1]).map(([e]) => `foe/${e.replaceAll("_", "-")}/`);
}

type Wanted = { readonly url: string } | { readonly plate: string } | { readonly drawn: string };
/** The story's first picture and who stands in the first fight; what a page has asked for; and the rest. */
let first: Wanted[] = [], soonest: Wanted[] = [], line: Wanted[] = [], runs = false;
const next = (): Wanted | undefined => first.shift() ?? soonest.shift() ?? line.shift();
const had = new Set<string>();
const nameOf = (w: Wanted): string => Object.values(w)[0]!;
/** The page's own work goes first. */
const idle = (): Promise<void> => new Promise((done) => (typeof requestIdleCallback === "function" ? requestIdleCallback(() => done(), { timeout: 400 }) : setTimeout(done, 30)));
async function fetches(): Promise<void> {
  if (runs) return;
  runs = true;
  for (let w = next(); w !== undefined; w = next()) {
    if (had.has(nameOf(w))) continue;
    had.add(nameOf(w));
    try {
      await idle();
      if (awaited().length > 0) await quiet();
      if ("url" in w) await packedOf(w.url);
      else if ("plate" in w) await imageOf(w.plate).decode();
      else if (unavailable()) for (const url of urlsOf(w.drawn)) await imageOf(url).decode();
      else {
        const { paint } = warm();
        await Promise.all(urlsOf(w.drawn).map(packedOf));
        paint.want(w.drawn);
        await paint.ready();
      }
    } catch { had.delete(nameOf(w)); }
  }
  runs = false;
}
const plates = (urls: readonly (string | undefined)[]): Wanted[] => urls.filter((u) => u !== undefined).map((u) => ({ plate: u }));
/**
 * The drawings the book's sheet has in it, but for the settings'. The browser makes a small page of each the first time
 * something wears it: the tabs and the frames of the first fight, eleven at once, held it for 70 ms as it opened (2026-12-23).
 */
const drawings = (): readonly string[] => LOOK.split("\n").filter((rule) => !rule.includes("drawer-settings")).flatMap((rule) => [...rule.matchAll(/url\("(data:image\/svg\+xml[^"]*)"\)/g)].map((x) => x[1]!));
/** Pictures of pages that come soon, before what else is in the line. */
export function soon(urls: readonly (string | undefined)[]): void {
  soonest.push(...plates(urls));
  void fetches();
}
/** Who stands in the first fight there is: the tutorial's (lesson/steps.ts) and a run on Regular opens on the Watchman or the Trap-jaw (content/index.ts `OPENERS`). */
export const OPENS = ["hero/idle", "foe/watchman/rest", "foe/trapjaw/rest"] as const;
/** What a first run opens with, page after page: read in a few seconds each, and each was asked for only as its page turned (2026-12-24). */
const TELLS = ["scene/open-1", "scene/open-2", "scene/open-3", "scene/open-4"] as const;
/** What she does in the first turn there is, and what is done to her: before how she lies, crawls or stands bare. */
export const MOVES = ["hero/jab", "hero/crush", "hero/guard", "hero/hurt"] as const;
/** The beasts the act has most of, as they stand: on the canvas before they are met, and left on it after. */
let near: readonly string[] = [];
export const stays = (pic: string): boolean => !pic.startsWith("foe/") || near.includes(pic);
/** The act's pictures are asked for, before what was still in the line. */
export function ahead(act: number): void {
  near = beastsOf(act).map((dir) => `${dir}rest`).filter((pic) => PICTURES[pic] !== undefined).slice(0, 6);
  for (const pic of near) had.delete(pic);
  const drawn = (names: readonly string[]): Wanted[] => names.map((n) => ({ drawn: n }));
  const grounds = placesIn(act).map((g) => GROUNDS[g]);
  first = [...plates(drawings()), ...plates([MANNER.book?.vellum.url, ...TELLS.map((name) => PLATES[name])]), ...drawn(OPENS), ...plates([...grounds.slice(0, 1), ...["cut", "crusher", "plate", "eyes"].map((c) => PLATES[`card/${c}`])]), ...drawn(["hero/soft", ...near.slice(0, 2)])];
  line = [
    ...drawn(MOVES), ...drawn(near), ...beastsOf(act).flatMap(under).flatMap(urlsOf).map((url) => ({ url })),
    ...drawn([...under("hero/"), "cast/stand", "cast/front", "cast/fallen"]), ...plates(grounds),
  ];
  void fetches();
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  const starts = (): void => void setTimeout(() => ahead(1), 300);
  if (document.readyState === "complete") starts();
  else window.addEventListener("load", starts, { once: true });
}
