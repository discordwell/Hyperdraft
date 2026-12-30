// The wiki's pictures, dot for dot: the still files the build makes (wiki/stills.ts), which lie beside its entries. Whoever stands
// there stands on the foot of their box; a place fills it, and what is cut off is its sky and its road.

import type { CSSProperties } from "react";
import type { PicLook } from "../../../packages/shell/src/wiki/frame/draw.ts";

const FOLDER = { e: "who", r: "wear", c: "card" } as const;
/** The file of a picture, by an entry's address or by its own name; null for what the build makes none of. */
export function stillOf(pic: string): string | null {
  const [, kind, id] = /^([erc]):(.+)$/.exec(pic) ?? [];
  if (kind !== undefined) return `${FOLDER[kind as keyof typeof FOLDER]}/${id}`;
  return /^[a-z]+\/[a-z0-9]+$/.test(pic) ? pic : null;
}
/** What of a picture has to be seen where it is cut: of a street the houses and a strip of the road before them. */
const PART: Readonly<Record<string, string>> = { place: "50% 30%", opens: "50% 60%", card: "50% 55%" };

export function Still({ pic, w, h, fit, alt = "" }: PicLook) {
  const name = stillOf(pic);
  if (name === null) return null;
  const whole = pic.startsWith("e:"), style: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", imageRendering: "pixelated", objectFit: whole ? "contain" : (fit ?? "contain"), objectPosition: whole ? "50% 100%" : (PART[name.split("/")[0]!] ?? "50% 50%") };
  return <img src={`wiki/pics/${name}.png`} alt={alt} width={Math.round(w)} height={Math.round(h)} draggable={false} decoding="async" loading="lazy" style={style} data-still={name} />;
}
