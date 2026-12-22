// Pictures by id. A painted one is used where there is one; else a part is drawn by the ship itself, alone and close.
// To put painted art in: add its file under `client/art/` and its line to `PAINTED`.

import { useEffect, useState } from "react";
import type { CardOffer } from "../rules/types.ts";
import { alone, lookOf } from "./her.ts";
import type { Part, Ship } from "./ship.ts";

/** Painted pictures: `card:<id>`, `person:<id>`, `foe:<id>`, `signal:<id>`, `sky:<act>`, `seam:<act>`, `end:won`, `end:lost`. */
const PAINTED: Readonly<Record<string, string>> = {};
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
function still(key: string, parts: () => readonly Part[], view: Parameters<Ship["still"]>[1], w: number, h: number): Promise<string> {
  const had = made.get(key);
  if (had !== undefined) return had;
  const it = line.then(async () => {
    if (maker === null) await new Promise<void>((go) => waits.push(go));
    const url = await (maker as Ship).still(parts(), view, w, h);
    ready.set(key, url);
    return url;
  });
  made.set(key, it);
  line = it.catch(() => undefined);
  return it;
}

function useStill(key: string, parts: () => readonly Part[], view: Parameters<Ship["still"]>[1], w: number, h: number): string | null {
  const [url, setUrl] = useState<string | null>(ready.get(key) ?? null);
  useEffect(() => {
    let live = true;
    const had = ready.get(key);
    if (had !== undefined) setUrl(had);
    else still(key, parts, view, w, h).then((u) => live && setUrl(u), () => undefined);
    return () => { live = false; };
  }, [key]);
  return url;
}

/** A part's picture: painted, or drawn by the ship. Null until it is there. */
export function usePartPicture(card: CardOffer): string | null {
  const paint = painted(`card:${card.id}`);
  const drawn = useStill(`part:${card.id}:${card.way ?? ""}`, () => alone(card), { from: "close", part: "one", zoom: 1 }, 360, 280);
  return paint ?? drawn;
}
export function useArmPicture(kind: string): string | null {
  const drawn = useStill(`arm:${kind}`, () => [{ ...lookOf({ id: kind, level: 0, way: null }, "one"), kind: "arm", at: 0.5, size: 1.6 }], { from: "close", part: "one" }, 360, 280);
  return painted(`arm:${kind}`) ?? drawn;
}
/** All of her, for the last page. */
export const useWhole = (key: string, parts: () => readonly Part[], w: number, h: number): string | null => useStill(`whole:${key}:${w}`, parts, { from: "side", zoom: 1.08 }, w, h);
