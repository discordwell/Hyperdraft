// An image from the asset catalog (SPEC §10): real art, the skin's stand-in, or
// a drawing made in code. Pixi screens use resolveAsset directly.

import type { CSSProperties } from "react";
import { resolveAsset } from "../assets/resolve.ts";

export function Art(props: { readonly assetKey: string; readonly act: number; readonly alt?: string; readonly style?: CSSProperties; readonly fit?: "cover" | "contain" }) {
  const r = resolveAsset(props.assetKey, props.act);
  if (r === null || r.url === null) return null;
  return (
    <img
      src={r.url}
      alt={props.alt ?? ""}
      draggable={false}
      data-asset={props.assetKey}
      data-asset-status={r.status}
      style={{ display: "block", width: "100%", height: "100%", objectFit: props.fit ?? "cover", transform: r.mirror ? "scaleX(-1)" : undefined, ...props.style }}
    />
  );
}
