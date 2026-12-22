// An image from the asset catalog (SPEC §10): real art, the skin's stand-in, or
// a drawing made in code. Pixi screens use resolveAsset directly.

import type { CSSProperties } from "react";
import { useLater } from "../app/later.tsx";
import { DRAWINGS } from "../app/parts.ts";
import { resolveAsset } from "../assets/resolve.ts";
import { tinyAt } from "../assets/tiny.ts";

export function Art(props: { readonly assetKey: string; readonly act: number; readonly alt?: string; readonly style?: CSSProperties; readonly fit?: "cover" | "contain" | "fill" }) {
  const r = resolveAsset(props.assetKey, props.act);
  // A picture drawn in code comes with the drawings, asked for by the first that wants one.
  useLater(DRAWINGS, r !== null && r.url === null && r.row.kind !== "scene");
  if (r === null || r.url === null) return null;
  // A place shows its small copy, blurred, until its painting has come (tiny.ts): never an empty frame. The copy goes then,
  // so none of it shows through a painting with a hole in it (the office's window).
  const tiny = r.status === "real" ? tinyAt(r.url) : null;
  const fit = props.fit ?? "cover";
  const under: CSSProperties = tiny === null ? {} : { backgroundImage: `url(${tiny})`, backgroundRepeat: "no-repeat", backgroundSize: fit === "fill" ? "100% 100%" : fit, backgroundPosition: props.style?.objectPosition ?? "50% 50%" };
  return (
    <img
      src={r.url}
      alt={props.alt ?? ""}
      draggable={false}
      onLoad={tiny === null ? undefined : (e) => { e.currentTarget.style.backgroundImage = "none"; }}
      data-asset={props.assetKey}
      data-asset-status={r.status}
      style={{ display: "block", width: "100%", height: "100%", objectFit: fit, ...under, ...props.style }}
    />
  );
}
