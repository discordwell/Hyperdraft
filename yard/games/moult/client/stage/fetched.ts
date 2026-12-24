// Every picture the page has asked for, once. What is painted by the browser is an <img>, unpacked before it is wanted; what is
// painted on the stage is kept packed as it came, and unpacked away from the page's own thread when it goes on the canvas.

import { hasLanded } from "../../../../packages/shell/src/art/coming.ts";

const kept = new Map<string, HTMLImageElement>();
/** The picture at an address, fetched once for the page. */
export function imageOf(url: string): HTMLImageElement {
  const had = kept.get(url);
  if (had !== undefined) return had;
  const img = new Image();
  img.decoding = "async";
  img.src = url;
  img.onload = () => hasLanded(url);
  img.onerror = () => void kept.delete(url);
  kept.set(url, img);
  return img;
}

const packed = new Map<string, Promise<Blob>>();
/** A picture for the stage, fetched and kept packed. */
export function packedOf(url: string): Promise<Blob> {
  const had = packed.get(url);
  if (had !== undefined) return had;
  const got = fetch(url).then((r) => { if (!r.ok) throw new Error(`${r.status} ${url}`); return r.blob(); });
  packed.set(url, got);
  got.catch(() => packed.delete(url));
  return got;
}
/** It unpacked, its colours multiplied by how solid they are; whoever asks closes it. */
export const sheetOf = async (url: string): Promise<ImageBitmap> => createImageBitmap(await packedOf(url), { premultiplyAlpha: "premultiply" });
