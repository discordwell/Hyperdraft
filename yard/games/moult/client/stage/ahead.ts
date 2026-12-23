// What a fight wants of its pictures, had before it begins, so that it begins at once. While the title and the map are up,
// one after another: she as she stands and with nothing on, the ground and the leaf, her first cards; then the beasts of
// the act, those that are met most first; then the rest of her and of her shells. Hers go on the canvas itself (warm.ts).

import { GROUNDS } from "../book/pictures.ts";
import { MANNER } from "../book/manner.ts";
import { PLATES } from "../pages/pictures.ts";
import { unavailable } from "../../../../packages/shell/src/cinema/available.ts";
import "./bestiary.ts";
import { imageOf, packedOf } from "./fetched.ts";
import { PICTURES } from "./pictures.ts";
import { warm } from "./warm.ts";
import { game } from "../../content/index.ts";

/** Every address one picture is made of. */
const urlsOf = (name: string): readonly string[] => {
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
let line: Wanted[] = [], runs = false;
const had = new Set<string>();
const nameOf = (w: Wanted): string => Object.values(w)[0]!;
/** The page's own work goes first. */
const idle = (): Promise<void> => new Promise((done) => (typeof requestIdleCallback === "function" ? requestIdleCallback(() => done(), { timeout: 400 }) : setTimeout(done, 30)));
async function fetches(): Promise<void> {
  if (runs) return;
  runs = true;
  for (let w = line.shift(); w !== undefined; w = line.shift()) {
    if (had.has(nameOf(w))) continue;
    had.add(nameOf(w));
    try {
      await idle();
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
/** The beasts the act has most of, as they stand: on the canvas before they are met, and left on it after. */
let near: readonly string[] = [];
export const stays = (pic: string): boolean => !pic.startsWith("foe/") || near.includes(pic);
/** The act's pictures are asked for, before what was still in the line. */
export function ahead(act: number): void {
  near = beastsOf(act).map((dir) => `${dir}rest`).filter((pic) => PICTURES[pic] !== undefined).slice(0, 6);
  for (const pic of near) had.delete(pic);
  const drawn = (names: readonly string[]): Wanted[] => names.map((n) => ({ drawn: n })), plates = (urls: readonly (string | undefined)[]): Wanted[] => urls.filter((u) => u !== undefined).map((u) => ({ plate: u }));
  const grounds = Object.values(GROUNDS);
  line = [
    ...plates([MANNER.book?.vellum.url]), ...drawn(["hero/idle", "hero/soft"]), ...plates([...grounds.slice(0, 1), ...["cut", "crusher", "plate", "eyes"].map((c) => PLATES[`card/${c}`])]),
    ...drawn(near.slice(0, 2)), ...drawn(["hero/jab", "hero/crush", "hero/guard", "hero/hurt"]), ...drawn(near), ...beastsOf(act).flatMap(under).flatMap(urlsOf).map((url) => ({ url })),
    ...drawn([...under("hero/"), "cast/stand", "cast/front", "cast/fallen"]), ...plates(grounds),
  ];
  void fetches();
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  const starts = (): void => void setTimeout(() => ahead(1), 300);
  if (document.readyState === "complete") starts();
  else window.addEventListener("load", starts, { once: true });
}
