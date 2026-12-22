// Pictures by id. A painted one is used where its file is: `client/art/<folder>/<id>.webp`, the folders `foe`, `face`,
// `log`, `part`, `person` (what they grow on her), `arm`, `hand`, `ship` and
// `sky` (`node client/art/bring.mjs <folder of paintings>` makes the files). Without one, a part
// is drawn by the ship itself, alone and close, and everything else by `marks.tsx`.

import { useEffect, useState } from "react";
import type { CardOffer } from "../rules/types.ts";
import { alone, lookOf } from "./her.ts";
import type { Part, Ship } from "./ship.ts";

const FILES = {
  ...import.meta.glob<string>("../art/{part,person,arm,ship}/*.webp", { eager: true, query: "?url", import: "default" }),
  ...import.meta.glob<string>("./art/*/*.webp", { eager: true, query: "?url", import: "default" }),
};
const PAINTED: Readonly<Record<string, string>> = Object.fromEntries(Object.entries(FILES).map(([file, url]) => [file.slice(file.indexOf("/art/") + "/art/".length, -".webp".length), url]));
/** The address of a picture, as `foe/picket`; null when it is not there. */
export const painted = (slot: string): string | null => PAINTED[slot] ?? null;

let maker: Ship | null = null;
/** The ship that draws the pictures. */
export const drawnBy = (ship: Ship): void => { maker = ship; wake(); };
const waits: (() => void)[] = [];
const wake = (): void => { for (const w of waits.splice(0)) w(); };

const made = new Map<string, Promise<string>>();
const ready = new Map<string, string>();
/** One picture at a time, so that the page goes on moving while they are made. */
let line: Promise<unknown> = Promise.resolve();
function still(key: string, parts: () => Part[], view: Parameters<Ship["still"]>[1], w: number, h: number): Promise<string> {
  const had = made.get(key);
  if (had !== undefined) return had;
  const it = line.then(async () => {
    if (maker === null) await new Promise<void>((go) => waits.push(go));
    const url = await (maker as Ship).still(parts(), { ...view, bare: true }, w, h);
    ready.set(key, url);
    return url;
  });
  made.set(key, it);
  line = it.catch(() => undefined);
  return it;
}

function useStill(key: string | null, parts: () => Part[], view: Parameters<Ship["still"]>[1], w: number, h: number): string | null {
  const [url, setUrl] = useState<string | null>(key === null ? null : (ready.get(key) ?? null));
  useEffect(() => {
    if (key === null) return;
    let live = true;
    const had = ready.get(key);
    if (had !== undefined) setUrl(had);
    else still(key, parts, view, w, h).then((u) => live && setUrl(u), () => undefined);
    return () => { live = false; };
  }, [key]);
  return url;
}

/** A part's picture: baked from the ship, or until it is, drawn by her now. Null until it is there. */
export function usePartPicture(card: CardOffer): string | null {
  const file = (card.way === null ? null : painted(`part/${card.id}-${card.way}`)) ?? painted(`part/${card.id}`);
  const drawn = useStill(file === null ? `part:${card.id}:${card.way ?? ""}` : null, () => alone(card), { from: "close", part: "one", zoom: 1 }, 360, 280);
  return file ?? drawn;
}
export function useArmPicture(kind: string): string | null {
  const file = painted(`arm/${kind}`);
  const drawn = useStill(file === null ? `arm:${kind}` : null, () => [{ ...lookOf({ id: kind, level: 0, way: null }, "one"), kind: "arm", at: 0.5, size: 1.6 }], { from: "close", part: "one" }, 360, 280);
  return file ?? drawn;
}
/** All of her, drawn once; none for a null key. */
export const useWhole = (key: string | null, parts: () => Part[], w: number, h: number): string | null => useStill(key === null ? null : `whole:${key}:${w}`, parts, { from: "side", zoom: 1.02 }, w, h);
