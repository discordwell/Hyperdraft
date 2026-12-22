// Pictures by id: `../art/<folder>/<id>.webp`, the folders `part`, `person` (what they grow on her), `arm` and `ship`, all
// made from the ship herself (`node ship/bake.mjs`), and `foe`, painted (`ship-painted/`); and `client/art/<folder>/<id>.webp`,
// painted too: `face`, `log` and `sky` (`node client/art/bring.mjs <folder of paintings>` makes the files). A foe or a face
// without one is drawn by `marks.tsx`.

import { useEffect, useState } from "react";
import type { CardOffer } from "../rules/types.ts";
import type { Part, Ship } from "./ship.ts";

const FILES = {
  ...import.meta.glob<string>(["../art/{part,person,arm,ship,foe}/*.webp", "!../art/foe/*.relief.webp", "!../art/foe/stand-*"], { eager: true, query: "?url", import: "default" }),
  ...import.meta.glob<string>("./art/*/*.webp", { eager: true, query: "?url", import: "default" }),
};
const PAINTED: Readonly<Record<string, string>> = Object.fromEntries(Object.entries(FILES).map(([file, url]) => [file.slice(file.indexOf("/art/") + "/art/".length, -".webp".length), url]));
/** The address of a picture, as `foe/picket`; null when it is not there. */
export const painted = (slot: string): string | null => PAINTED[slot] ?? null;

/**
 * Fetches the pictures no page has asked for yet, a few at a time and behind everything else: what is met first comes
 * first, so the ways a part can grow come last.
 */
export function fetchAhead(): void {
  const order = (slot: string): number => (/^(part|person|arm)\/[^-]*$/.test(slot) ? 0 : slot.startsWith("part/") ? 2 : 1);
  const left = Object.keys(PAINTED).sort((a, b) => order(a) - order(b));
  const next = (): void => {
    const slot = left.shift();
    if (slot === undefined) return;
    const img = Object.assign(new Image(), { fetchPriority: "low", src: PAINTED[slot] });
    KEPT.push(img);
    img.decode().catch(() => undefined).then(next);
  };
  for (let i = 0; i < 3; i++) next();
}
/** Held, so that the browser does not let go of them. */
const KEPT: HTMLImageElement[] = [];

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

/** Her as these parts would leave her, drawn once and kept under this key. Null until it is there. */
export function useWhole(name: string, parts: () => Part[], w: number, h: number): string | null {
  const key = `${name}:${w}`;
  const [url, setUrl] = useState<string | null>(ready.get(key) ?? null);
  useEffect(() => {
    let live = true;
    still(key, parts, { from: "side", zoom: 1.02 }, w, h).then((u) => live && setUrl(u), () => undefined);
    return () => { live = false; };
  }, [key]);
  return url;
}
/** A part's picture, grown the way the card is where it has a way. Null for what is only words. */
export const partPicture = ({ id, way }: Pick<CardOffer, "id" | "way">): string | null => (way === null ? null : painted(`part/${id}-${way}`)) ?? painted(`part/${id}`);
