// A place's picture behind a page (skin/stops/), alive where it has parts that move and the page moves (skin/alive.ts), and
// still with motion off or on a page that is held. What of it is a thing of its own can be taken out of it (homing.tsx).

import type { CSSProperties } from "react";
import { memo } from "react";
import { useLater } from "../../../packages/shell/src/app/later.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { DEEP } from "./later.tsx";

export const Place = memo(function Place(props: { readonly art: string; readonly w: number; readonly h: number; readonly still: boolean }) {
  const { art, w, h } = props;
  const { it } = useLater(DEEP);
  const frozen = typeof document !== "undefined" && document.documentElement.dataset["frozen"] !== undefined;
  const all = props.still || frozen || it === null ? null : it.stopAlive(art.slice(art.indexOf("/") + 1), { w, h });
  if (all === null) return <Art artKey={art} w={w} h={h} fit="cover" />;
  const k = Math.max(w / all.w, h / all.h);
  const lies: CSSProperties = { position: "absolute", left: 0, top: 0, width: all.w, height: all.h, transformOrigin: "0 0", transform: `translate(${(w - all.w * k) / 2}px, ${(h - all.h * k) / 2}px) scale(${k})` };
  return <div data-art={art} data-art-status="drawn" aria-hidden="true" style={lies} dangerouslySetInnerHTML={{ __html: all.html }} />;
});
