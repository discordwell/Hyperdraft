// An image from the asset catalog (SPEC §10): real art, the skin's stand-in, or
// a drawing made in code. `within`: the window a card's picture fills and never outgrows, in CSS pixels (small-copy.ts). Pixi screens use resolveAsset directly.

import type { CSSProperties } from "react";
import { useRef } from "react";
import { useLater } from "../app/later.tsx";
import { DRAWINGS } from "../app/parts.ts";
import { usePicturesWait } from "../app/people-first.ts";
import { middleOf } from "../assets/middles.ts";
import { pictureIn } from "../assets/small-copy.ts";
import { resolveAsset, undrawn } from "../assets/resolve.ts";
import { tinyAt } from "../assets/tiny.ts";
import { useWhole } from "../assets/whole.ts";

export function Art(props: { readonly assetKey: string; readonly act: number; readonly alt?: string; readonly style?: CSSProperties; readonly fit?: "cover" | "contain" | "fill"; readonly within?: { readonly w: number; readonly h: number } | undefined }) {
  const r = resolveAsset(props.assetKey, props.act);
  // A picture drawn in code comes with the drawings, asked for by the first that wants one.
  useLater(DRAWINGS, undrawn(r));
  // A card's picture lets the people behind it come first (app/people-first.ts).
  const waits = usePicturesWait() && props.within !== undefined;
  const at = useRef<HTMLImageElement>(null);
  const shown = r === null || r.url === null ? null : r.status === "real" ? pictureIn(r.url, props.within) : { url: r.url, under: null };
  useWhole(at, waits ? null : (shown?.url ?? null));
  if (r === null || r.url === null || shown === null) return null;
  // A place shows its small copy, blurred, until its painting has come (tiny.ts): never an empty frame. The copy goes then,
  // so none of it shows through a painting with a hole in it (the office's window).
  const { url, under: copy } = shown;
  const tiny = r.status === "real" ? (copy ?? tinyAt(r.url)) : null;
  const fit = props.fit ?? "cover";
  const middle = props.style?.objectPosition ?? middleOf(props.assetKey) ?? undefined;
  const under: CSSProperties = tiny === null ? {} : { backgroundImage: `url(${tiny})`, backgroundRepeat: "no-repeat", backgroundSize: fit === "fill" ? "100% 100%" : fit, backgroundPosition: middle ?? "50% 50%" };
  return (
    <img
      ref={at}
      src={waits ? undefined : url}
      data-waits={waits || undefined}
      alt={props.alt ?? ""}
      draggable={false}
      data-asset={props.assetKey}
      data-asset-status={r.status}
      style={{ display: "block", width: "100%", height: "100%", objectFit: fit, objectPosition: middle, ...under, ...props.style }}
    />
  );
}
