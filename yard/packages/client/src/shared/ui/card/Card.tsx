// A card drawn in code (SPEC §5.6): two halves, one per use, the play on top
// and the spend band at the bottom. The frame says the type by its shape, not
// a colour: an Attack cuts its top-right corner, a Skill has one rule under
// its type line, a Habit two, and Junk tears its bottom edge, crosses out its
// cost and has no spend band. The text is the observation's, untouched; each
// word the wiki defines prints in small caps and, pointed at, shows the rule
// that defines it.
//
// owner 2026-12-02, BRIEF §5: a card is played for its effect or spent for its
// symbols; a few premium cards do both.

import type { CSSProperties, ReactNode } from "react";
import { useState } from "react";
import type { CardFaceView } from "@yard/core";
import { useStore } from "../../app/context.tsx";
import { skin } from "../../theme/skin-a.ts";
import { Art } from "../Art.tsx";
import { Glyph, Symbols } from "../Glyph.tsx";
import type { Keyword } from "./keywords.ts";
import { keywordsIn } from "./keywords.ts";
import { installCardCss } from "./style.ts";

installCardCss();

export type CardProps = {
  readonly face: CardFaceView;
  readonly act: number;
  readonly w: number;
  readonly h: number;
  readonly uid?: number | undefined;
  /** False knocks the cost disc out (SPEC §4.2 `playable`); the spend band stays live. */
  readonly playable?: boolean | undefined;
  readonly paired?: boolean | undefined;
  readonly temporary?: boolean | undefined;
  /** Makes the spend band a one-press SPEND (SPEC §1 #2). */
  readonly onSpend?: (() => void) | undefined;
  /** Keyword tooltips on pointing; off where the card is too small to point at words. */
  readonly tips?: boolean | undefined;
  readonly faceDown?: boolean | undefined;
  readonly style?: CSSProperties | undefined;
};

/** The frame's outline for a type, inside a w by h box, inset by half the stroke. */
export function framePath(type: CardFaceView["type"], w: number, h: number, s: number): string {
  const i = s / 2;
  const cut = Math.round(w * 0.11);
  if (type === "attack") return `M${i} ${i}H${w - cut}L${w - i} ${cut}V${h - i}H${i}Z`;
  if (type === "junk") {
    // A torn bottom edge: a fixed zigzag, so the same card always tears the same way.
    const teeth = 9;
    let d = `M${i} ${i}H${w - i}V${h - 8}`;
    for (let k = teeth; k >= 0; k--) d += `L${(w - 2 * i) * (k / teeth) + i} ${h - (k % 2 === 0 ? 8 : 2)}`;
    return `${d}Z`;
  }
  return `M${i} ${i}H${w - i}V${h - i}H${i}Z`;
}

function KeywordTip(props: { readonly k: Keyword }) {
  return (
    <span role="tooltip" className="enc-tip paper" data-keyword-tip={props.k.name}>
      <span className="display" style={{ fontSize: "var(--fs-lg)", display: "block" }}>
        {props.k.name}
      </span>
      {props.k.rules.map((r) => (
        <span key={r.n} style={{ display: "block", fontSize: "var(--fs-sm)", lineHeight: "var(--lh-body)" }}>
          {r.text} <span className="display small">RULE {r.n}</span>
        </span>
      ))}
    </span>
  );
}

/** Card text with every defined word in small caps; pointing at one sets `tip`. */
export function RulesText(props: { readonly text: string; readonly onTip?: ((k: Keyword | null) => void) | undefined }) {
  const out: ReactNode[] = [];
  let at = 0;
  for (const h of keywordsIn(props.text)) {
    if (h.start > at) out.push(props.text.slice(at, h.start));
    out.push(
      <span
        key={h.start}
        className="kw"
        data-keyword={h.keyword.name}
        onPointerEnter={props.onTip === undefined ? undefined : () => props.onTip?.(h.keyword)}
        onPointerLeave={props.onTip === undefined ? undefined : () => props.onTip?.(null)}
      >
        {props.text.slice(h.start, h.end)}
      </span>,
    );
    at = h.end;
  }
  if (at < props.text.length) out.push(props.text.slice(at));
  return <>{out}</>;
}

export function CardBack(props: { readonly w: number; readonly h: number }) {
  return (
    <div className="ink" style={{ position: "relative", width: props.w, height: props.h, border: "var(--stroke) solid var(--paper)", display: "flex", alignItems: "center", justifyContent: "center" }} aria-hidden="true">
      <div style={{ position: "absolute", inset: 5, border: "var(--stroke-hair) solid var(--paper)" }} />
      <Glyph glyph={{ set: "ui", name: "lamp" }} size={Math.round(props.w / 3)} />
    </div>
  );
}

export function Card(props: CardProps) {
  const f = props.face;
  const store = useStore();
  const [tip, setTip] = useState<Keyword | null>(null);
  if (props.faceDown === true) return <CardBack w={props.w} h={props.h} />;
  const { w, h } = props;
  const narrow = w < 136;
  const rarity = store.game.content.cards[f.card]?.rarity ?? "special";
  const junk = f.type === "junk";
  const stroke = 3;
  const pad = narrow ? 5 : 7;
  // The spend band sits inside the paper card, 5 px in, so on the ink table both halves read as one card.
  const band = junk ? 0 : narrow ? 26 : 30;
  const disc = narrow ? 22 : 26;
  // A name past 19 letters ("Process of Elimination") was cut mid-glyph at 13 px: it takes the least size and may
  // break onto a second line, which the cost disc's height holds.
  const long = f.name.length > 19;
  const nameSize = long ? 11 : f.name.length > 15 ? (narrow ? 13 : 15) : narrow ? 16 : 18;
  const textSize = f.text.length > 90 ? "var(--fs-2xs)" : narrow ? "var(--fs-xs)" : "var(--fs-sm)";
  const artH = Math.round((w - 2 * pad) / 3);
  const knocked = props.playable === false;
  return (
    <div
      className="enc-card"
      data-card={f.card}
      data-card-type={f.type}
      data-upgraded={f.upgraded ? "true" : undefined}
      data-paired={props.paired === true ? "true" : undefined}
      style={{ position: "relative", width: w, height: h, color: "var(--ink)", ...props.style }}
    >
      <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }} aria-hidden="true">
        <path d={framePath(f.type, w, h, stroke)} style={{ fill: "var(--paper)", stroke: "var(--ink)", strokeWidth: stroke }} />
        {f.upgraded && <path d={framePath(f.type, w - 10, h - 10, 1.5)} transform="translate(5 5)" style={{ fill: "none", stroke: "var(--ink)", strokeWidth: 1.5 }} />}
      </svg>
      <div style={{ position: "absolute", left: pad, right: pad, top: pad, bottom: band + (junk ? pad : 8), display: "flex", flexDirection: "column", gap: narrow ? 2 : 3, overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 5, minHeight: disc, flex: "none" }}>
          {f.cost === null ? (
            <svg width={disc} height={disc} viewBox="0 0 24 24" aria-label="no cost" style={{ flex: "none" }}>
              <path d="M5 5L19 19M19 5L5 19" style={{ stroke: "var(--ink)", strokeWidth: 3, strokeLinecap: "square" }} />
            </svg>
          ) : (
            <span
              className="enc-cost display"
              data-playable={knocked ? "false" : "true"}
              aria-label={`costs ${f.cost}${knocked ? ", cannot be played now" : ""}`}
              style={{ width: disc, height: disc, fontSize: narrow ? 17 : 20 }}
            >
              {f.cost}
            </span>
          )}
          <span className="display" data-card-name="true" style={{ flex: 1, minWidth: 0, fontSize: nameSize, lineHeight: 1, whiteSpace: long ? "normal" : "nowrap", overflow: "hidden", textOverflow: "clip", maxHeight: 2 * nameSize }}>
            {f.name}
            {f.upgraded && <span data-plus="true">+</span>}
          </span>
          {rarity === "rare" || rarity === "uncommon" ? (
            <svg width={10} height={10} viewBox="0 0 10 10" aria-label={rarity} style={{ flex: "none" }}>
              <path d="M5 0.8L9.2 5L5 9.2L0.8 5Z" style={{ fill: rarity === "rare" ? "var(--ink)" : "none", stroke: "var(--ink)", strokeWidth: 1.5 }} />
            </svg>
          ) : null}
        </div>
        <div
          className="display"
          style={{
            flex: "none",
            fontSize: "var(--fs-2xs)",
            lineHeight: 1.1,
            paddingBottom: 2,
            borderBottom: f.type === "habit" ? "var(--stroke) double var(--ink)" : f.type === "skill" ? "var(--stroke-hair) solid var(--ink)" : "none",
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <span>{f.type}</span>
          {props.temporary === true && <span data-temporary="true">TEMPORARY</span>}
        </div>
        <div style={{ height: artH, flex: "none", overflow: "hidden", border: "var(--stroke-hair) solid var(--ink)" }}>
          <Art assetKey={`card/${f.card}`} act={props.act} />
        </div>
        <div className="enc-text" style={{ fontSize: textSize, lineHeight: 1.22, overflow: "hidden", flex: 1, minHeight: 0 }}>
          <RulesText text={f.text} onTip={props.tips === true ? setTip : undefined} />
        </div>
      </div>
      {props.paired === true && (
        <span className="enc-paired display" data-paired-tab="true" style={{ bottom: band + 6 }}>
          PAIRED
        </span>
      )}
      {!junk &&
        (props.onSpend === undefined ? (
          <div className="enc-band" style={{ height: band }}>
            <Symbols symbols={f.symbols} size={narrow ? 18 : 20} />
          </div>
        ) : (
          <button
            type="button"
            className="enc-band"
            data-spend={props.uid}
            aria-label={`Spend ${f.name}: ${f.symbols.join(" ")}`}
            onClick={(e) => {
              e.stopPropagation();
              props.onSpend?.();
            }}
            style={{ height: band }}
          >
            <Symbols symbols={f.symbols} size={narrow ? 18 : 20} />
            <span className="enc-band-say">SPEND ▸</span>
          </button>
        ))}
      {tip !== null && <KeywordTip k={tip} />}
    </div>
  );
}

/**
 * A card on a run screen (a reward, the Fence): the face the hand draws, at the
 * hand's size scaled by the container's `--face-k`, so the card offered is the
 * card the player will hold, keyword tips included.
 */
export function ScaledCard(props: { readonly face: CardFaceView; readonly act: number }) {
  const { w, h } = skin.card.wide;
  return (
    <div style={{ position: "relative", width: `calc(${w}px * var(--face-k, 1))`, height: `calc(${h}px * var(--face-k, 1))` }}>
      <div style={{ position: "absolute", left: 0, top: 0, transform: "scale(var(--face-k, 1))", transformOrigin: "0 0" }}>
        <Card face={props.face} act={props.act} w={w} h={h} tips />
      </div>
    </div>
  );
}
