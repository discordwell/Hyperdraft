// The small face of a card in a spend slot: its picture over the band of its symbols. The slot draws it (SpendClip.tsx),
// and so does the card as it leaves the slot, whose symbols have gone ahead of it (fx/FxLayer.tsx).

import type { CardFaceView, CardSymbol } from "@yard/core";
import { CARD_SYMBOL } from "../shared/theme/symbols.ts";
import { Art } from "../shared/ui/Art.tsx";
import { StruckSymbol } from "../shared/ui/Glyph.tsx";
import { Sym } from "../shared/ui/Sym.tsx";

export function ClipFace(props: { readonly face: CardFaceView; readonly symbols: readonly CardSymbol[]; /** Its own that count for nothing now, crossed out as they are in the hand. */ readonly struck?: readonly CardSymbol[] | undefined; readonly act: number; readonly w: number; readonly h: number }) {
  const { w, h, symbols, struck = [] } = props;
  const band = Math.round(h * 0.36);
  const size = Math.max(12, Math.min(band - 4, w / Math.max(1, symbols.length + struck.length) - 2));
  return (
    <>
      <span style={{ position: "absolute", left: 3, right: 3, top: 3, bottom: band, overflow: "hidden", borderRadius: 2 }}>
        <Art assetKey={`card/${props.face.card}`} act={props.act} within={{ w: w - 6, h: h - band }} />
      </span>
      <span style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: band, display: "flex", alignItems: "center", justifyContent: "center", gap: 1, background: "var(--band)", color: "var(--on-band)" }}>
        {symbols.map((s, k) => (
          <Sym key={k} name={CARD_SYMBOL[s]} size={size} />
        ))}
        {struck.map((s, k) => (
          <StruckSymbol key={`struck-${k}`} name={s} size={size} />
        ))}
      </span>
    </>
  );
}
