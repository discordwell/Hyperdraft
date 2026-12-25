// The compact card face (SPEC §5.6) for lists: Study's pairs, the deck
// drawers and the Fence's removal dialog. The hand's face (card/Card.tsx) at
// 0.8 of hand width, without the art, its height set by its text: the play on
// top, the spend band at the bottom inside the paper. The text is the
// observation's, untouched, with each word the wiki defines in small caps.
//
// owner 2026-12-02, BRIEF §5: a card is played or spent; a few do both.

import { useLayoutEffect, useRef, useState } from "react";
import type { CardFaceView } from "@yard/core";
import { useFontsIn } from "./fonts.ts";
import { skin } from "../theme/skin.ts";
import { Symbols } from "./Glyph.tsx";
import { BAR } from "./card/Card.tsx";
import { Plus, bareName } from "./card/Name.tsx";
import { cardName, cardWords, costOn } from "./card/words.ts";
import { useTip } from "./Tip.tsx";
import { Words } from "./Words.tsx";
import { RarityCorner, rarityCornerRoom, rarityFrame } from "./card/rarity.tsx";

/** The compact face's width: 0.8 of the hand's wide card (`--card-w`). */
const FACE_W = skin.card.wide.w * 0.8;
/**
 * The name's sizes, largest first: a name wraps between words, and a long one word steps down until it fits beside the
 * cost and the rarity's corner. Regression (tidy, 2026-12-06): "COMBINATION+" ran out of its bar under an uncommon's
 * corner in the deck drawer.
 */
const NAME_PX = [18, 16, 14, 13, 12] as const;

export function CardFace(props: { readonly face: CardFaceView; readonly act: number }) {
  const f = props.face;
  // The owner, 2026-12-06: "when I right-click on a card, I should be able to see the upgraded version".
  const { tabIndex: _, ...tip } = useTip(cardWords(f));
  // The face says its rarity (CardFaceView.rarity, gameplay-client-asks.md): a variant may move it (extra loose: Bad Temper).
  const rarity = f.rarity;
  const junk = f.type === "junk";
  // Skin B's frame (B3's card) says the type with a coloured name bar; skin A's with the outline's shape.
  const bar = skin.parts.cardFrame === "bar";
  const cut = !bar && f.type === "attack" ? "polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%)" : undefined;
  const fonts = useFontsIn();
  const key = `${cardName(f)}|${rarity}|${fonts}`;
  const [fit, setFit] = useState({ key: "", step: 0 });
  const step = fit.key === key ? fit.step : 0;
  const nameRef = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = nameRef.current;
    if (el === null) return;
    const over = el.scrollWidth > el.clientWidth + 1;
    if (over && step < NAME_PX.length - 1) setFit({ key, step: step + 1 });
    else if (fit.key !== key) setFit({ key, step });
  }, [key, step]);
  return (
    <div
      {...tip}
      className="face"
      data-card={f.card}
      data-card-type={f.type}
      data-rarity={rarity}
      data-upgraded={f.upgraded ? "true" : undefined}
      style={{ position: "relative", width: "calc(var(--card-w) * 0.8)", display: "flex", flexDirection: "column", background: "var(--card)", color: "var(--on-card)", border: `var(--stroke) solid ${rarityFrame(rarity) ?? "var(--card-frame)"}`, borderRadius: "var(--radius-card)", clipPath: cut, overflow: "hidden" }}
    >
      {/* The owner, 2026-12-06 (BRIEF 5.14): "Also card rarity should have a visual indication." */}
      <RarityCorner rarity={rarity} w={FACE_W} radius={0} cut={cut === undefined ? undefined : 11} />
      <div className="play-half" style={{ flex: 1, padding: 4, display: "flex", flexDirection: "column", gap: 2, minHeight: 0 }}>
        <div className="row display" data-bar={bar ? f.type : undefined} style={{ gap: 4, alignItems: "center", flexWrap: "nowrap", paddingRight: 4 + rarityCornerRoom(rarity, FACE_W), ...(bar ? { ...BAR[f.type], borderRadius: 4 } : {}) }}>
          {f.cost === null ? (
            <span aria-label="no cost">✕</span>
          ) : (
            <span className="cost" style={{ minWidth: 22, textAlign: "center", border: "var(--stroke-hair) solid var(--cost-ring)", borderRadius: "50%", background: "var(--cost)", color: "var(--on-cost)" }}>
              {costOn(f, 1)!.text}
            </span>
          )}
          <span style={{ display: "flex", alignItems: "center", flex: 1, minWidth: 0, fontSize: NAME_PX[step], lineHeight: 1 }}>
            <span ref={nameRef} className="name" data-card-name="true" style={{ minWidth: 0, overflow: "hidden" }}>
              {bareName(f)}
            </span>
            <Plus face={f} />
          </span>
        </div>
        <div className="type small display" style={{ borderBottom: bar ? undefined : f.type === "habit" ? "var(--stroke) double var(--card-frame)" : f.type === "skill" ? "var(--stroke-hair) solid var(--card-frame)" : undefined }}>
          {f.type}
        </div>
        <div className="text" style={{ fontSize: f.text.length > 90 ? "var(--fs-2xs)" : "var(--fs-sm)", lineHeight: "var(--lh-body)", overflow: "hidden" }}>
          <Words text={f.text} />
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
