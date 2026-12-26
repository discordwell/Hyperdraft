// The small face of a card in a spend slot: its picture over the band of its symbols, those that will be lost struck, those
// that earn a wild on the yellow it stands on beside the clip.
// The slot draws it (SpendClip.tsx), and so does the card as it leaves the slot, whose symbols have gone ahead of it
// (fx/FxLayer.tsx).

import type { CardFaceView, CardSymbol } from "@yard/core";
import { CARD_SYMBOL } from "../shared/theme/symbols.ts";
import { Art } from "../shared/ui/Art.tsx";
import { StruckSymbol } from "../shared/ui/Glyph.tsx";
import { Sym, chipColours } from "../shared/ui/Sym.tsx";
import { Plus } from "../shared/ui/card/Name.tsx";

const NONE: ReadonlySet<number> = new Set();

type Props = {
  readonly face: CardFaceView;
  readonly symbols: readonly CardSymbol[];
  /** The places among `symbols` of those that will be lost. */
  readonly struck?: ReadonlySet<number> | undefined;
  /** Of those no step takes, the ones that earn a wild together. */
  readonly earns?: ReadonlySet<number> | undefined;
  /** Its own that count for nothing now, crossed out as they are in the hand. */
  readonly dead?: readonly CardSymbol[] | undefined;
  readonly act: number;
  readonly w: number;
  readonly h: number;
};

/** The least a symbol is drawn at in a slot. */
const LEAST = 12;

/** A slot lower than this is a slip: no room for a picture over the symbols. */
const SLIP = 40;

/**
 * A slip of what is spent, where the clip holds many (layout/encounter.ts `slipRects`): its symbols, and its picture before
 * them where it is long enough. A card with no symbol of its own is spent as a wild, and says so.
 */
function SlipFace(props: Props) {
  const { w, h, symbols, struck = NONE, earns = NONE, dead = [] } = props;
  const picture = w >= 80 ? Math.round(w * 0.36) : 0;
  const n = Math.max(1, symbols.length + dead.length);
  const size = Math.floor(Math.min(h - 3, (w - picture - 4) / n - 1));
  return (
    <>
      {picture > 0 && (
        <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: picture, overflow: "hidden" }}>
          <Art assetKey={`card/${props.face.card}`} act={props.act} within={{ w: picture, h }} />
        </span>
      )}
      <span style={{ position: "absolute", left: picture, right: 0, top: 0, bottom: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 1, background: "var(--slip)", color: "var(--slip-ink)", ...({ "--cut": "var(--slip)", "--glyph": "var(--slip-ink)" } as object) }}>
        {symbols.map((s, k) => (struck.has(k) ? <StruckSym key={k} sym={s} size={size} color="var(--slip-ink)" /> : earns.has(k) ? <EarnsSym key={k} sym={s} size={size} /> : <Sym key={k} name={CARD_SYMBOL[s]} size={size} />))}
        {dead.map((s, k) => (
          <StruckSymbol key={`dead-${k}`} name={s} size={size} />
        ))}
        {symbols.length + dead.length === 0 && <Sym name="wild" size={size} />}
      </span>
    </>
  );
}

export function ClipFace(props: Props) {
  const { w, h, symbols, struck = NONE, earns = NONE, dead = [] } = props;
  if (h < SLIP) return <SlipFace {...props} />;
  const n = Math.max(1, symbols.length + dead.length);
  // More than lie side by side at a size that reads lie in two rows, and the picture gives them the room. Regression (a first
  // player on a phone, 2026-12-24): the first and the last of four were cut by the slot's edges.
  const rows = w / n - 2 >= LEAST ? 1 : 2;
  const size = Math.max(LEAST, Math.min(Math.round(h * 0.36) - 4, w / Math.ceil(n / rows) - 2));
  const band = rows === 1 ? Math.round(h * 0.36) : 2 * Math.ceil(size) + 3;
  return (
    <>
      <span style={{ position: "absolute", left: 3, right: 3, top: 3, bottom: band, overflow: "hidden", borderRadius: 2 }}>
        <Art assetKey={`card/${props.face.card}`} act={props.act} within={{ w: w - 6, h: h - band }} />
        <Plus face={props.face} corner />
      </span>
      <span style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: band, alignItems: "center", justifyContent: "center", alignContent: "center", gap: 1, ...(rows === 1 ? { display: "flex" } : { display: "grid", gridTemplateColumns: `repeat(${Math.ceil(n / 2)}, ${size}px)` }), background: "var(--band)", color: "var(--on-band)" }}>
        {symbols.map((s, k) => (struck.has(k) ? <StruckSym key={k} sym={s} size={size} color="var(--on-band)" /> : earns.has(k) ? <EarnsSym key={k} sym={s} size={size} /> : <Sym key={k} name={CARD_SYMBOL[s]} size={size} />))}
        {dead.map((s, k) => (
          <StruckSymbol key={`dead-${k}`} name={s} size={size} />
        ))}
      </span>
    </>
  );
}

/** A symbol no step takes that earns a wild with others: on the wild's own yellow (SpendClip.tsx). */
function EarnsSym(props: { readonly sym: CardSymbol; readonly size: number }) {
  const { sym, size } = props;
  return (
    <span data-earns-symbol={sym} style={{ ...chipColours("case"), display: "inline-flex", borderRadius: 3, outline: "1px solid var(--chip-ring)" }}>
      <Sym name={CARD_SYMBOL[sym]} size={size} style={{ color: "var(--glyph)" }} />
    </span>
  );
}

/** A symbol that will be lost: drawn as the card draws it, with a red stroke through it. */
export function StruckSym(props: { readonly sym: CardSymbol; readonly size: number; readonly color: string }) {
  const { sym, size } = props;
  return (
    <span data-struck-symbol={sym} style={{ position: "relative", display: "inline-flex" }}>
      <Sym name={CARD_SYMBOL[sym]} size={size} style={{ color: props.color }} />
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d="M3 21 21 3" style={{ stroke: "var(--cut)", strokeWidth: 5.6, strokeLinecap: "round" }} />
        <path d="M3 21 21 3" style={{ stroke: "var(--hot)", strokeWidth: 3.2, strokeLinecap: "round" }} />
      </svg>
    </span>
  );
}
