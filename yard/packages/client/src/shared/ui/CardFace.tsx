// The compact card face (SPEC §5.6) for lists: Study's pairs, the deck
// drawers and the Fence's removal dialog. The hand's face (card/Card.tsx) at
// 0.8 of hand width, without the art, its height set by its text: the play on
// top, the spend band at the bottom inside the paper. The text is the
// observation's, untouched, with each word the wiki defines in small caps.
//
// owner 2026-12-02, BRIEF §5: a card is played or spent; a few do both.

import type { CardFaceView } from "@yard/core";
import { useStore } from "../app/context.tsx";
import { skin } from "../theme/skin.ts";
import { Symbols } from "./Glyph.tsx";
import { BAR, RulesText } from "./card/Card.tsx";
import { usePeek } from "./Peek.tsx";

export function CardFace(props: { readonly face: CardFaceView; readonly act: number }) {
  const f = props.face;
  const content = useStore().game.content;
  // The owner, 2026-12-06: "when I right-click on a card, I should be able to see the upgraded version".
  const peek = usePeek(f);
  const rarity = content.cards[f.card]?.rarity ?? "special";
  const junk = f.type === "junk";
  // Skin B's frame (B3's card) says the type with a coloured name bar; skin A's with the outline's shape.
  const bar = skin.parts.cardFrame === "bar";
  const cut = !bar && f.type === "attack" ? "polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%)" : undefined;
  return (
    <div
      {...peek}
      className="face"
      data-card={f.card}
      data-card-type={f.type}
      style={{ position: "relative", width: "calc(var(--card-w) * 0.8)", display: "flex", flexDirection: "column", background: "var(--card)", color: "var(--on-card)", border: "var(--stroke) solid var(--card-frame)", borderRadius: "var(--radius-card)", clipPath: cut, overflow: "hidden" }}
    >
      <div className="play-half" style={{ flex: 1, padding: 4, display: "flex", flexDirection: "column", gap: 2, minHeight: 0 }}>
        <div className="row display" data-bar={bar ? f.type : undefined} style={{ gap: 4, alignItems: "center", flexWrap: "nowrap", ...(bar ? { ...BAR[f.type], borderRadius: 4, paddingRight: 4 } : {}) }}>
          {f.cost === null ? (
            <span aria-label="no cost">✕</span>
          ) : (
            <span className="cost" style={{ minWidth: 22, textAlign: "center", border: "var(--stroke-hair) solid var(--cost-ring)", borderRadius: "50%", background: "var(--cost)", color: "var(--on-cost)" }}>
              {f.cost}
            </span>
          )}
          <span className="name" style={{ fontSize: "var(--fs-lg)", lineHeight: 1, flex: 1 }}>
            {f.name}
            {f.upgraded ? "+" : ""}
          </span>
          <span className="small" data-rarity={rarity} aria-label={rarity}>
            {rarity === "rare" ? "◆" : rarity === "uncommon" ? "◇" : ""}
          </span>
        </div>
        <div className="type small display" style={{ borderBottom: bar ? undefined : f.type === "habit" ? "var(--stroke) double var(--card-frame)" : f.type === "skill" ? "var(--stroke-hair) solid var(--card-frame)" : undefined }}>
          {f.type}
        </div>
        <div className="text" style={{ fontSize: f.text.length > 90 ? "var(--fs-2xs)" : "var(--fs-sm)", lineHeight: "var(--lh-body)", overflow: "hidden" }}>
          <RulesText text={f.text} />
        </div>
      </div>
      {/* The band sits inside the paper, as on the hand's card, so on the ink table both halves read as one card. */}
      {!junk && (
        <div className="spend-band" style={{ display: "flex", alignItems: "center", padding: "2px 4px", height: 30, flex: "none", margin: "0 4px 4px", background: "var(--band)", color: "var(--on-band)", borderRadius: "0 0 4px 4px" }}>
          <Symbols symbols={f.symbols} size={18} />
        </div>
      )}
    </div>
  );
}
