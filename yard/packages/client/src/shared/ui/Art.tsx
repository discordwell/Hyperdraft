// An image from the asset catalog (SPEC §10): real art, the skin's stand-in, or
// a drawing made in code. `within`: the window a card's picture fills and never outgrows, in CSS pixels (small-copy.ts). Pixi screens use resolveAsset directly.

import type { CSSProperties } from "react";
import { useRef } from "react";
import { useLater } from "../app/later.tsx";
import { DRAWINGS } from "../app/parts.ts";
import { usePicturesWait } from "../app/people-first.ts";
import { middleOf } from "../assets/middles.ts";
import { pictureIn, smallCopyOf } from "../assets/small-copy.ts";
import { resolveAsset, undrawn } from "../assets/resolve.ts";
import { tinyAt } from "../assets/tiny.ts";
import { useWhole } from "../assets/whole.ts";

export function Art(props: { readonly assetKey: string; readonly act: number; readonly alt?: string; readonly style?: CSSProperties; readonly fit?: "cover" | "contain" | "fill"; readonly within?: { readonly w: number; readonly h: number } | undefined }) {
  const r = resolveAsset(props.assetKey, props.act);
  // A picture drawn in code comes with the drawings, asked for by the first that wants one.
  useLater(DRAWINGS, undrawn(r));
  const at = useRef<HTMLImageElement>(null);
  // A card's large picture lets the people behind it come first (app/people-first.ts); its small copy, 8 KB, stands there until then.
  const small = r?.status === "real" && r.url !== null && props.within !== undefined ? smallCopyOf(r.url) : null;
  const hurry = usePicturesWait() && small !== null;
  const stood = useRef(false);
  stood.current ||= hurry;
  const full = r === null || r.url === null ? null : r.status === "real" ? pictureIn(r.url, props.within) : { url: r.url, under: null };
  const shown = full === null || full.url === small || !stood.current ? full : hurry ? { url: small!, under: null } : { url: full.url, under: small };
  useWhole(at, shown?.url ?? null);
  if (r === null || r.url === null || shown === null) return null;
  // A place shows its small copy until its painting has come, and a blur (tiny.ts) until the copy has: never an empty frame.
  // Both go then, so nothing shows through a painting with a hole in it (the office's window).
  const { url, under: copy } = shown;
  const behind = r.status === "real" ? [copy, tinyAt(r.url)].filter((p) => p !== null) : [];
  const fit = props.fit ?? "cover";
  const middle = props.style?.objectPosition ?? middleOf(props.assetKey) ?? undefined;
  const under: CSSProperties = behind.length === 0 ? {} : { backgroundImage: behind.map((p) => `url(${p})`).join(", "), backgroundRepeat: "no-repeat", backgroundSize: fit === "fill" ? "100% 100%" : fit, backgroundPosition: middle ?? "50% 50%" };
  return (
    <img
      ref={at}
      // With its small copy there it can wait: the next page's first pictures go before it (app/hold.ts).
      fetchPriority={copy === null ? "auto" : "low"}
      src={url}
      alt={props.alt ?? ""}
      draggable={false}
      data-asset={props.assetKey}
      data-asset-status={r.status}
      style={{ display: "block", width: "100%", height: "100%", objectFit: fit, objectPosition: middle, ...under, ...props.style }}
    />
  );
}
