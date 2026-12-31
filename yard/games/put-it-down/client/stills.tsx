// The wiki's pictures on its page of its own: the small copies its build makes of the game's paintings (../wiki/stills.ts), which lie beside
// its entries. In the game it draws with the paintings that are there already.

import type { CSSProperties } from "react";
import type { PicLook } from "../../../packages/shell/src/wiki/frame/draw.ts";
import { paintingOf } from "../wiki/paintings.ts";

/** What of a painting has to be seen where it is cut: of a landing its floor and the wall over it. */
const PART: Readonly<Record<string, string>> = { bg: "50% 72%", card: "50% 40%" };

export function Still({ pic, w, h, fit, alt = "" }: PicLook) {
  const name = paintingOf(pic);
  if (name === null) return null;
  const stands = pic.startsWith("e:"), style: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: stands ? "contain" : (fit ?? "contain"), objectPosition: stands ? "50% 100%" : (PART[name.split(".")[0]!] ?? "50% 50%") };
  return <img src={`wiki/pics/${name}.webp`} alt={alt} width={Math.round(w)} height={Math.round(h)} draggable={false} decoding="async" loading="lazy" style={style} data-still={name} />;
}
