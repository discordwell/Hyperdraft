// A picture from the game's art table (SPEC §10): its own picture or the drawing that stands in for it. The stage
// draws its figures and backdrops itself; this is for a page's cards, faces and objects.

import type { CSSProperties } from "react";
import { useStore } from "../app/context.tsx";
import { resolveArt } from "../art/resolve.ts";

export function Art(props: { readonly artKey: string; readonly w: number; readonly h: number; readonly alt?: string; readonly style?: CSSProperties; readonly fit?: "cover" | "contain" | "fill" }) {
  const art = useStore().game.art;
  const r = resolveArt(art, props.artKey, { w: props.w, h: props.h });
  return (
    <img
      src={r.url}
      alt={props.alt ?? ""}
      draggable={false}
      data-art={props.artKey}
      data-art-status={r.status}
      style={{ display: "block", width: "100%", height: "100%", objectFit: props.fit ?? "cover", ...props.style }}
    />
  );
}
