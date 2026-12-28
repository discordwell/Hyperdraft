// Pictures by id: `../art/<folder>/<id>.webp`, the folders `part`, `arm` and `ship`, all
// made from the ship herself (`node ship/bake.mjs`), and `foe`, painted (`ship-painted/`); and `client/art/<folder>/<id>.webp`,
// painted too: `face`, `whole` (somebody from head to foot), `organ` (a part), `log` and `sky` (`node client/art/bring.mjs
// <folder of paintings>` makes the files). A painted part stands for all of `part/<id>`, both its ways too.

import type { CardOffer } from "../rules/types.ts";
import { inked, styleA } from "../look/dress.ts";
import { NEW_LOOK } from "./weapons.ts";

const FILES = {
  ...import.meta.glob<string>(["../art/{part,arm,ship,foe}/*.webp", "!../art/foe/*.relief.webp", "!../art/foe/stand-*"], { eager: true, query: "?url", import: "default" }),
  ...import.meta.glob<string>("./art/*/*.webp", { eager: true, query: "?url", import: "default" }),
};
const PAINTED: Readonly<Record<string, string>> = Object.fromEntries(Object.entries(FILES).map(([file, url]) => [file.slice(file.indexOf("/art/") + "/art/".length, -".webp".length), url]));
const organ = (slot: string): string | undefined => (slot.startsWith("part/") ? PAINTED[`organ/${slot.slice(5).split("-")[0]}`] : undefined);
/** Each look has its own six containers. */
const ofLook = (slot: string): string => (NEW_LOOK && /^box\/\d$/.test(slot) ? slot.replace("/", "/look-") : slot);
/** The address of a picture, as `foe/picket`; null when it is not there. */
export const painted = (slot: string): string | null => organ(slot) ?? /* the hand that is on trial */ (styleA ? PAINTED[`${ofLook(slot)}.a`] : undefined) ?? /* in the ink dress NAME.ink.webp stands for NAME.webp, as in look/art.ts */ (inked ? PAINTED[`${ofLook(slot)}.ink`] : undefined) ?? PAINTED[ofLook(slot)] ?? null;

/**
 * Fetches the pictures no page has asked for yet, a few at a time and behind everything else: what is met first comes
 * first, so the ways a part can grow come last.
 */
export function fetchAhead(): void {
  const order = (slot: string): number => (/^(part|organ|whole|arm)\/[^-]*$/.test(slot) ? 0 : slot.startsWith("part/") ? 2 : /^(dock|deed|hulk)/.test(slot) ? 0.5 : 1);
  // Of a picture in more than one hand only the one that is shown.
  const left = Object.keys(PAINTED).filter((slot) => painted(slot.replace(/\.(?:a|ink)$/, "")) === PAINTED[slot]).sort((a, b) => order(a) - order(b));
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

/** A part's picture, on nothing. `shows`: the way it has grown further can be seen in it. Null for what is only words. */
export function partPicture({ id, way }: Pick<CardOffer, "id" | "way">): { readonly url: string; readonly shows: boolean } | null {
  const url = (way === null ? null : painted(`part/${id}-${way}`)) ?? painted(`part/${id}`);
  return url === null ? null : { url, shows: organ(`part/${id}`) === undefined };
}
