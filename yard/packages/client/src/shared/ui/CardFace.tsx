// The card face (SPEC §5.6): two halves, one per use, the play on top and the
// spend band at the bottom. The text is the observation's, untouched.
//
// owner 2026-12-02, BRIEF §5: a card is played or spent; a few do both.

import type { CSSProperties } from "react";
import type { CardFaceView } from "@yard/core";
import { useStore } from "../app/context.tsx";
import { Art } from "./Art.tsx";
import { Symbols } from "./Glyph.tsx";

/** "fill" takes its box from the layout (the hand); the others size themselves from the card tokens. */
export type FaceSize = "fill" | "hand" | "reading" | "compact";

const SIZE: { readonly [S in FaceSize]: { readonly w: string; readonly h: string } } = {
  fill: { w: "100%", h: "100%" },
  hand: { w: "var(--card-w)", h: "var(--card-h)" },
  reading: { w: "calc(var(--card-w) * 1.4)", h: "calc(var(--card-h) * 1.4)" },
  compact: { w: "calc(var(--card-w) * 0.8)", h: "auto" },
};

export function CardFace(props: {
  readonly face: CardFaceView;
  readonly act: number;
  readonly size?: FaceSize;
  readonly uid?: number;
  readonly paired?: boolean;
  /** False knocks the cost disc out; the spend band stays live (SPEC §4.2 `playable`). */
  readonly playable?: boolean;
  readonly temporary?: boolean;
  /** Makes the spend band a one-press SPEND (SPEC §1 #2): it stages the card. */
  readonly onSpend?: (() => void) | undefined;
  readonly style?: CSSProperties;
}) {
  const f = props.face;
  const content = useStore().game.content;
  const rarity = content.cards[f.card]?.rarity ?? "special";
  const size = SIZE[props.size ?? "hand"];
  const junk = f.type === "junk";
  const cut = f.type === "attack" ? "polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%)" : undefined;
  return (
    <div
      className="face paper"
      data-card={f.card}
      data-card-type={f.type}
      style={{ position: "relative", width: size.w, height: size.h, display: "flex", flexDirection: "column", border: "var(--stroke) solid var(--ink)", clipPath: cut, overflow: "hidden", ...props.style }}
    >
      <div className="play-half" style={{ flex: 1, padding: 4, display: "flex", flexDirection: "column", gap: 2, minHeight: 0 }}>
        <div className="row display" style={{ gap: 4, alignItems: "center", flexWrap: "nowrap" }}>
          {f.cost === null ? (
            <span aria-label="no cost">✕</span>
          ) : (
            <span className="cost" data-playable={props.playable === false ? "false" : "true"} style={{ minWidth: 22, textAlign: "center", border: "var(--stroke-hair) solid var(--ink)", borderRadius: "50%", background: props.playable === false ? "var(--paper)" : "var(--ink)", color: props.playable === false ? "var(--ink)" : "var(--paper)" }}>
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
          {props.temporary === true ? " · TEMPORARY" : ""}
        </div>
        {props.size !== "compact" && (
          <div className="art" style={{ aspectRatio: "3 / 1", width: "100%", flex: "none" }}>
            <Art assetKey={`card/${f.card}`} act={props.act} />
          </div>
        )}
        <div className="text" style={{ fontSize: f.text.length > 90 ? "var(--fs-2xs)" : "var(--fs-sm)", lineHeight: "var(--lh-body)", overflow: "hidden" }}>
          {f.text}
        </div>
        {props.paired === true && (
          <span className="small display" data-paired="true" style={{ alignSelf: "flex-end" }}>
            PAIRED
          </span>
        )}
      </div>
      {!junk &&
        (props.onSpend === undefined ? (
          <div className="spend-band ink" style={{ display: "flex", alignItems: "center", padding: "2px 4px", height: 30, flex: "none" }}>
            <Symbols symbols={f.symbols} size={18} />
          </div>
        ) : (
          <button
            type="button"
            className="spend-band"
            data-spend={props.uid}
            aria-label={`Spend ${f.name}`}
            onClick={(e) => {
              e.stopPropagation();
              props.onSpend?.();
            }}
            style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 4px", height: 30, minHeight: 0, flex: "none", border: "none", fontSize: "var(--fs-xs)" }}
          >
            <Symbols symbols={f.symbols} size={18} />
            SPEND
          </button>
        ))}
    </div>
  );
}
