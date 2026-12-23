// The place behind the fight, by the key the game's stage scene names, as what there is to draw of it: the canvas
// (backdrop.ts) and the page's own drawing (fallback.tsx) both read it here.

import type { ArtTable, Size, StageTable } from "../game.ts";
import { svgUrl } from "./drawing.ts";

/** What a backdrop key draws at a size: a picture's address, or a drawing's markup made for that size. */
export type BackdropSource = { readonly kind: "picture"; readonly url: string } | { readonly kind: "drawn"; readonly svg: string };

export function backdropSource(table: Pick<StageTable, "backdrop">, art: ArtTable, key: string, size: Size): BackdropSource {
  const b = table.backdrop(key);
  if ("drawn" in b) return { kind: "drawn", svg: b.drawn(size) };
  const url = art.picture(b.picture);
  return url === null ? { kind: "drawn", svg: art.standIn(b.picture)(size) } : { kind: "picture", url };
}

/** The drawing that stands in for a backdrop's picture until it is here; for a drawing, the drawing. */
export function placeStandIn(table: Pick<StageTable, "backdrop">, art: ArtTable, key: string, size: Size): Extract<BackdropSource, { kind: "drawn" }> {
  const b = table.backdrop(key);
  return { kind: "drawn", svg: "drawn" in b ? b.drawn(size) : art.standIn(b.picture)(size) };
}

/** That drawing as an address. */
export const underBackdrop = (table: Pick<StageTable, "backdrop">, art: ArtTable, key: string, size: Size): string => svgUrl(placeStandIn(table, art, key, size).svg);
