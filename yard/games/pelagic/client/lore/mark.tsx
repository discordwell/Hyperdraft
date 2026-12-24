// A sign of the game as RULES shows it (signs.ts): the mark on the ink it stands on in the game, in its own colour.

import { useEffect } from "react";
import { useLater } from "../../../../packages/shell/src/app/later.ts";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { CHIP } from "../count.tsx";
import { DRAWINGS } from "../later.tsx";
import { PileMark } from "../pile-mark.tsx";
import { mark } from "../skin.tsx";
import type { Of, Sign } from "./signs.ts";

export const COLOUR: Readonly<Record<Of, string>> = { hers: "var(--game-hers)", hunt: "var(--game-hunt)", glow: "var(--game-glow)", drift: "var(--game-drift)", heat: "var(--game-heat)", plain: "var(--paper)" };

function Stop(props: { readonly kind: Extract<Sign["drawn"], { readonly stop: unknown }>["stop"]; readonly h: number }) {
  useEffect(() => void DRAWINGS.want(), []);
  const { it } = useLater(DRAWINGS);
  const layers = it?.stopPictures(props.kind, "blue", 0);
  return (
    <span style={{ position: "relative", display: "block", width: Math.round((props.h * 4) / 3), height: props.h }}>
      {[layers?.back, layers?.pupils, layers?.front].map((src, i) => src !== undefined && <img key={i} alt="" draggable={false} src={src} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />)}
    </span>
  );
}

function Drawn(props: { readonly sign: Sign; readonly size: number }) {
  const { sign: { drawn, of }, size } = props;
  if ("glyph" in drawn) return <Glyph name={drawn.glyph} size={size} style={{ color: COLOUR[of] }} />;
  if ("source" in drawn) return <span style={{ ...CHIP, width: size, height: size, boxSizing: "border-box", borderRadius: "50%", display: "grid", placeItems: "center", padding: 0 }}><Glyph name={drawn.source} size={Math.round(size * 0.7)} /></span>;
  if ("pile" in drawn) return <PileMark kind={drawn.pile} size={size} />;
  if ("stars" in drawn) return <span style={{ display: "inline-flex", gap: Math.round(size * 0.06) }}>{Array.from({ length: drawn.stars }, (_, i) => mark("rarity", Math.round(size * 0.38), i))}</span>;
  if ("stop" in drawn) return <Stop kind={drawn.stop} h={Math.round(size * 1.42)} />;
  return <span style={{ display: "inline-flex", gap: Math.round(size * 0.09) }}>{Array.from({ length: drawn.young }, (_, i) => <span key={i} style={{ width: size * 0.3, height: size * 0.3, boxSizing: "border-box", borderRadius: "50%", border: `${Math.max(1.6, size * 0.06)}px solid var(--game-glow)` }} />)}</span>;
}

/** `size`: how large a mark on it is; the plate is a little higher. */
export const Mark = (props: { readonly sign: Sign; readonly size: number }) => (
  <span aria-hidden="true" data-lore-mark={"stop" in props.sign.drawn ? "stop" : ""} style={{ height: Math.round(props.size * 1.5), minWidth: Math.round(props.size * 1.9) }}><Drawn {...props} /></span>
);
