/// <reference path="../../../../../packages/shell/node_modules/vite/client.d.ts" />
// The photographs of whoever has some (film-figure.ts): skin/figures/film/*.webp, and where he stands on each (shots.json, written
// by ../../../art/film-cut.py). Whose are not here yet stands there in what he had before.

import * as THREE from "three";
import type { Shot, Shots } from "./film-figure.ts";

const FILES = import.meta.glob<string>("../figures/film/*.webp", { query: "?url", import: "default", eager: true });
const ALL = Object.values(import.meta.glob<Readonly<Record<string, Shots>>>("../figures/film/shots.json", { eager: true, import: "default" }))[0] ?? {};

/**
 * Why somebody of the Foundation stands in a room beside one of its things is seen on him (2026-12-27, the owner: "invisible lore",
 * fights that "have a reason behind them", and nothing that says it): there he stands in a photograph of his own, by the room's name in
 * its backdrop's key, his figure's, and for one of several his number. As he strikes and as he is frightened he is as anywhere.
 */
const REASONS = Object.values(import.meta.glob<Readonly<Record<string, Readonly<Record<string, Shot>>>>>("../figures/film/reasons.json", { eager: true, import: "default" }))[0] ?? {};
let room = "";
/** The place on the stage from here on, by its backdrop's key: told before whoever stands there is built (../world.ts). */
export function filmedIn(backdrop: string): void {
  room = backdrop.replace(/^.*\//, "");
}

/** His photographs, by the kind of figure he is and which of several he is (../prisoners.ts); null for one who has none. */
export function shotsOf(kind: string, who: number): Shots | null {
  const own = ALL[`${kind}-${who + 1}`] ?? ALL[kind], here = REASONS[room]?.[`${kind}-${who + 1}`] ?? REASONS[room]?.[kind];
  return own === undefined ? null : here === undefined ? own : { ...own, stands: here };
}

type Picture = { readonly texture: THREE.Texture; readonly came: Promise<void> };
const pictures = new Map<string, Picture>();
/** A photograph, fetched once; for a page with nothing to read it with (a test) an empty one. */
function pictureOf(file: string): Picture {
  const had = pictures.get(file), url = FILES[`../figures/film/${file}.webp`];
  if (had !== undefined) return had;
  let came = (): void => {};
  const here = url === undefined || typeof document === "undefined" ? Promise.resolve() : new Promise<void>((done) => { came = done; });
  const texture = url === undefined || typeof document === "undefined" ? new THREE.Texture() : new THREE.TextureLoader().load(url, came, undefined, came);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const picture = { texture, came: here };
  pictures.set(file, picture);
  return picture;
}
export const photograph = (file: string): THREE.Texture => pictureOf(file).texture;
/** Once all of his are here. */
export const photographed = (shots: Shots): Promise<unknown> => Promise.all([shots.stands, shots.strikes, shots.frightened].map(({ file }) => pictureOf(file).came));
