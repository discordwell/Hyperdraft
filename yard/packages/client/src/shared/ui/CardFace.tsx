// The compact card face (SPEC §5.6) for lists: Study's pairs, the deck
// drawers and the Fence's removal dialog. The hand's face (card/Card.tsx) at
// 0.8 of hand width, without the art, its height set by its text: the play on
// top, the spend band at the bottom inside the paper. The text is the
// observation's, untouched, with each word the wiki defines in small caps.
//
// owner 2026-12-02, BRIEF §5: a card is played or spent; a few do both.

import type { CardFaceView } from "@yard/core";
import { useStore } from "../app/context.tsx";
import { Symbols } from "./Glyph.tsx";
import { RulesText } from "./card/Card.tsx";

export function CardFace(props: { readonly face: CardFaceView; readonly act: number }) {
  const f = props.face;
  const content = useStore().game.content;
  const rarity = content.cards[f.card]?.rarity ?? "special";
  const junk = f.type === "junk";
  const cut = f.type === "attack" ? "polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%)" : undefined;
  return (
    <div
      className="face paper"
      data-card={f.card}
      data-card-type={f.type}
      style={{ position: "relative", width: "calc(var(--card-w) * 0.8)", display: "flex", flexDirection: "column", border: "var(--stroke) solid var(--ink)", clipPath: cut, overflow: "hidden" }}
    >
      <div className="play-half" style={{ flex: 1, padding: 4, display: "flex", flexDirection: "column", gap: 2, minHeight: 0 }}>
        <div className="row display" style={{ gap: 4, alignItems: "center", flexWrap: "nowrap" }}>
          {f.cost === null ? (
            <span aria-label="no cost">✕</span>
          ) : (
            <span className="cost" style={{ minWidth: 22, textAlign: "center", border: "var(--stroke-hair) solid var(--ink)", borderRadius: "50%", background: "var(--ink)", color: "var(--paper)" }}>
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
        <div className="type small display" style={{ borderBottom: f.type === "habit" ? "var(--stroke) double var(--ink)" : f.type === "skill" ? "var(--stroke-hair) solid var(--ink)" : undefined }}>
          {f.type}
        </div>
        <div className="text" style={{ fontSize: f.text.length > 90 ? "var(--fs-2xs)" : "var(--fs-sm)", lineHeight: "var(--lh-body)", overflow: "hidden" }}>
          <RulesText text={f.text} />
        </div>
      </div>
      {/* The band sits inside the paper, as on the hand's card, so on the ink table both halves read as one card. */}
      {!junk && (
        <div className="spend-band ink" style={{ display: "flex", alignItems: "center", padding: "2px 4px", height: 30, flex: "none", margin: "0 4px 4px" }}>
          <Symbols symbols={f.symbols} size={18} />
        </div>
      )}
    </div>
  );
}
