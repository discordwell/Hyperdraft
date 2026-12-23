// Pictures fetched before the stage that wants them stands, so a fight opens with everybody in it. One is asked for at a
// time, first her and the first act's beasts while the title and the map are up, and then the rest of the act she is in.

import { GROUNDS } from "../book/pictures.ts";
import { MANNER } from "../book/manner.ts";
import "./bestiary.ts";
import { PICTURES } from "./pictures.ts";
import { game } from "../../content/index.ts";

const kept = new Map<string, HTMLImageElement>();
/** The picture at an address, fetched once for the page. */
export function imageOf(url: string): HTMLImageElement {
  const had = kept.get(url);
  if (had !== undefined) return had;
  const img = new Image();
  img.decoding = "async";
  img.src = url;
  img.onerror = () => void kept.delete(url);
  kept.set(url, img);
  return img;
}

/** Every address one picture is made of. */
const urlsOf = (name: string): readonly string[] => {
  const p = PICTURES[name];
  return p === undefined ? [] : [p.url, p.order, p.pen, ...(p.arm ?? []).map((x) => x.url)].filter((x): x is string => x !== undefined);
};
const under = (dirs: readonly string[]): readonly string[] => Object.keys(PICTURES).filter((k) => dirs.some((d) => k.startsWith(d))).flatMap(urlsOf);
/** The beasts of an act's fights, as their pictures are filed. */
const beastsOf = (act: number): readonly string[] => [...new Set(Object.values(game.content.cases).filter((c) => (c.id as string).startsWith(`a${act}_`)).flatMap((c) => c.enemies.map((e) => `foe/${(e.enemy as string).replaceAll("_", "-")}/`)))];

let line: string[] = [], runs = false;
async function fetches(): Promise<void> {
  if (runs) return;
  runs = true;
  for (let url = line.shift(); url !== undefined; url = line.shift()) if (!kept.has(url)) await imageOf(url).decode().catch(() => undefined);
  runs = false;
}
/** The act's pictures are asked for, one after another, those of her and the ground before everything else. */
export function ahead(act: number): void {
  const wood = Object.values(GROUNDS);
  line = [...new Set([...(MANNER.book === null ? [] : [MANNER.book.vellum.url]), ...under(["hero/idle", "hero/soft"]), ...wood.slice(0, 1), ...under(beastsOf(act)), ...under(["cast/", "hero/"]), ...wood])].filter((u) => !kept.has(u));
  void fetches();
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  const starts = (): void => void setTimeout(() => ahead(1), 300);
  if (document.readyState === "complete") starts();
  else window.addEventListener("load", starts, { once: true });
}
