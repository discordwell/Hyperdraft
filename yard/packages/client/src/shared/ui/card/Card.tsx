// A card drawn in code (SPEC §5.6): two halves, one per use, the play on top
// and the spend band at the bottom. In skin A the frame says the type by its
// shape, not a colour: an Attack cuts its top-right corner, a Skill has one
// rule under its type line, a Habit two. In skin B (the skin's `cardFrame`
// "bar") the card is B3's: cream paper in a slate frame with round corners, a
// name bar coloured by type under the cost disc, a picture window that shows
// the middle of the painted strip, and the type on a tag at the window's foot.
// In both, Junk tears its bottom edge, crosses out its cost and has no spend
// band. The text is the observation's, untouched; each word the wiki defines
// prints in small caps and, pointed at, shows the rule that defines it.
//
// owner 2026-12-02, BRIEF §5: a card is played for its effect or spent for its
// symbols; a few premium cards do both.

import type { CSSProperties, ReactNode } from "react";
import { useId, useLayoutEffect, useRef, useState } from "react";
import type { CardFaceView } from "@yard/core";
import { useStore } from "../../app/context.tsx";
import { skin } from "../../theme/skin.ts";
import { Art } from "../Art.tsx";
import { useFontsIn } from "../fonts.ts";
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
  /**
   * Rule 166: the card came up Blurred this turn. Its picture smears and a BLURRED stamp says what the rules leave it
   * (rule 167 with the relics in force: "CAN'T PLAY OR SPEND THIS TURN", "PLAYS FOR +1 · CAN'T SPEND").
   */
  readonly blurred?: string | undefined;
  /** Rules 169-170: you are Reeling and this is an Attack card, so playing it now misses. */
  readonly misses?: boolean | undefined;
};

/** Skin B's name bar and type tag colours, by card type. */
export const BAR: { readonly [T in CardFaceView["type"]]: { readonly background: string; readonly color: string } } = {
  attack: { background: "var(--bar-attack)", color: "var(--on-bar-attack)" },
  skill: { background: "var(--bar-skill)", color: "var(--on-bar-skill)" },
  habit: { background: "var(--bar-habit)", color: "var(--on-bar-habit)" },
  junk: { background: "var(--bar-junk)", color: "var(--on-bar-junk)" },
};

/** Skin B's frame: a rounded box (radius r) for every type, its bottom torn for Junk. */
export function barFramePath(type: CardFaceView["type"], w: number, h: number, s: number, r: number): string {
  const i = s / 2;
  const top = `M${i + r} ${i}H${w - i - r}A${r} ${r} 0 0 1 ${w - i} ${i + r}`;
  if (type === "junk") {
    const teeth = 9;
    let d = `${top}V${h - 8}`;
    for (let k = teeth; k >= 0; k--) d += `L${(w - 2 * i) * (k / teeth) + i} ${h - (k % 2 === 0 ? 8 : 2)}`;
    return `${d}V${i + r}A${r} ${r} 0 0 1 ${i + r} ${i}Z`;
  }
  return `${top}V${h - i - r}A${r} ${r} 0 0 1 ${w - i - r} ${h - i}H${i + r}A${r} ${r} 0 0 1 ${i} ${h - i - r}V${i + r}A${r} ${r} 0 0 1 ${i + r} ${i}Z`;
}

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

/** Rule 166's Blur over a card's picture: three dragged strokes of ink across it, roughened like a wet thumb's smear. */
function BlurSmear(props: { readonly w: number; readonly h: number }) {
  const id = `sm${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const { w, h } = props;
  return (
    <svg data-blur-smear="true" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
      <filter id={id} x="-10%" y="-20%" width="120%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency="0.02 0.25" numOctaves={2} seed={7} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={9} xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <g filter={`url(#${id})`} style={{ fill: "var(--ink)" }}>
        <path d={`M${-0.05 * w} ${0.2 * h}L${1.05 * w} ${0.02 * h}L${1.05 * w} ${0.3 * h}L${-0.05 * w} ${0.46 * h}Z`} style={{ opacity: 0.55 }} />
        <path d={`M${-0.05 * w} ${0.58 * h}L${1.05 * w} ${0.38 * h}L${1.05 * w} ${0.62 * h}L${-0.05 * w} ${0.8 * h}Z`} style={{ opacity: 0.45 }} />
        <path d={`M${0.1 * w} ${1.02 * h}L${1.05 * w} ${0.72 * h}L${1.05 * w} ${0.9 * h}L${0.3 * w} ${1.05 * h}Z`} style={{ opacity: 0.4 }} />
      </g>
    </svg>
  );
}

export function CardBack(props: { readonly w: number; readonly h: number }) {
  const bar = skin.parts.cardFrame === "bar";
  const d = Math.round(props.w / 5);
  return (
    <div style={{ position: "relative", width: props.w, height: props.h, background: "var(--back)", color: "var(--on-back)", border: "var(--stroke) solid var(--paper)", borderRadius: "var(--radius-card)", display: "flex", alignItems: "center", justifyContent: "center" }} aria-hidden="true">
      {bar ? (
        // B3's card back (compose.py card_back): a diamond on the deep red.
        <svg width={d} height={d * 1.4} viewBox="0 0 10 14">
          <path d="M5 0L10 7L5 14L0 7Z" style={{ fill: "currentColor" }} />
        </svg>
      ) : (
        <>
          <div style={{ position: "absolute", inset: 5, border: "var(--stroke-hair) solid var(--paper)" }} />
          <Glyph glyph={{ set: "ui", name: "lamp" }} size={Math.round(props.w / 3)} />
        </>
      )}
    </div>
  );
}

/** The name's sizes, largest first; past the last it wraps onto a second line, which the cost disc's height holds. */
const NAME_SIZES = { wide: [18, 16, 15, 14, 13, 12, 11], narrow: [16, 15, 14, 13, 12, 11] } as const;
/** The text's sizes: 13 or 12 px, then 11 px (SPEC §5.6). */
const TEXT_SIZES = { wide: [13, 12, 11], narrow: [12, 11] } as const;
/** The PAIRED tab (style.ts `.enc-paired`, 15 px at the text's foot, 6 px over the band) keeps this much of the text's foot. */
const PAIRED_TAB = 14;
/** Past 11 px, the art strip gives the text its height, down to this share of its own. */
const ART_STEPS = [1, 0.75, 0.5, 0.25] as const;

type Fit = { readonly name: number; readonly wrap: boolean; readonly text: number; readonly art: number };

export function Card(props: CardProps) {
  const f = props.face;
  const store = useStore();
  const [tip, setTip] = useState<Keyword | null>(null);
  const { w, h } = props;
  const narrow = w < 136;
  // SPEC §5.6: text never clipped. Each face starts at the spec's sizes and steps down until it fits: the name to
  // 11 px and then two lines, the text to 11 px and then into the art strip's height. The "+" of an upgraded
  // name stands outside the part that can shrink, so an upgraded card never reads as plain.
  // Regression (2026-12-03, VERIFY-client defect 3): at 120 by 180 nine texts were cut mid-sentence and about 70
  // names were cut with no ellipsis; at 152 by 212 seventeen upgraded names lost their "+".
  const start: Fit = { name: 0, wrap: false, text: f.text.length > 90 ? (narrow ? 1 : 2) : 0, art: 0 };
  const [fit, setFit] = useState<{ readonly key: string; readonly fit: Fit }>({ key: "", fit: start });
  const fonts = useFontsIn();
  const paired = props.paired === true;
  const fitKey = `${f.name}|${f.upgraded}|${f.text}|${w}|${h}|${paired}|${fonts}`;
  const now = fit.key === fitKey ? fit.fit : start;
  const nameRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const name = nameRef.current;
    const text = textRef.current;
    if (name === null || text === null) return;
    const names = narrow ? NAME_SIZES.narrow : NAME_SIZES.wide;
    const texts = narrow ? TEXT_SIZES.narrow : TEXT_SIZES.wide;
    let next: Fit = now;
    const nameCut = name.scrollWidth > name.clientWidth + 1 || name.scrollHeight > name.clientHeight + 1;
    if (nameCut) {
      if (now.name < names.length - 1) next = { ...next, name: now.name + 1 };
      else if (!now.wrap) next = { ...next, wrap: true };
    }
    if (text.scrollHeight > text.clientHeight + 1) {
      if (now.text < texts.length - 1) next = { ...next, text: now.text + 1 };
      else if (now.art < ART_STEPS.length - 1) next = { ...next, art: now.art + 1 };
    }
    if (next !== now || fit.key !== fitKey) setFit({ key: fitKey, fit: next });
  }, [fitKey, now]);
  if (props.faceDown === true) return <CardBack w={props.w} h={props.h} />;
  const rarity = store.game.content.cards[f.card]?.rarity ?? "special";
  const junk = f.type === "junk";
  // Skin B's frame (B3's card): the type is a coloured name bar, not a shape.
  const bar = skin.parts.cardFrame === "bar";
  const stroke = 3;
  const pad = narrow ? 5 : 7;
  // The spend band sits inside the paper card, 5 px in, so on the ink table both halves read as one card.
  const band = junk ? 0 : narrow ? 26 : 30;
  const disc = narrow ? 22 : 26;
  const nameSize = (narrow ? NAME_SIZES.narrow : NAME_SIZES.wide)[now.name]!;
  const textSize = (narrow ? TEXT_SIZES.narrow : TEXT_SIZES.wide)[now.text]!;
  // A's window holds the whole 3:1 strip; B's is 2:1 and shows the strip's middle, as B3's cards crop the painting.
  const artH = Math.round(((w - 2 * pad) / (bar ? 2 : 3)) * ART_STEPS[now.art]!);
  const knocked = props.playable === false;
  const radius = Math.min(skin.cardRadius, w / 12);
  const typeTag = (
    <>
      <span>{f.type}</span>
      {props.temporary === true && <span data-temporary="true">{bar ? " · TEMPORARY" : "TEMPORARY"}</span>}
    </>
  );
  return (
    <div
      className="enc-card"
      data-card={f.card}
      data-card-type={f.type}
      data-upgraded={f.upgraded ? "true" : undefined}
      data-paired={props.paired === true ? "true" : undefined}
      style={{ position: "relative", width: w, height: h, color: "var(--on-card)", ...props.style }}
    >
      <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }} aria-hidden="true">
        <path d={bar ? barFramePath(f.type, w, h, stroke, radius) : framePath(f.type, w, h, stroke)} style={{ fill: "var(--card)", stroke: "var(--card-frame)", strokeWidth: stroke }} />
        {f.upgraded && <path d={bar ? barFramePath(f.type, w - 10, h - 10, 1.5, Math.max(1, radius - 4)) : framePath(f.type, w - 10, h - 10, 1.5)} transform="translate(5 5)" style={{ fill: "none", stroke: "var(--card-frame)", strokeWidth: 1.5 }} />}
      </svg>
      <div style={{ position: "absolute", left: pad, right: pad, top: pad, bottom: band + (junk ? pad : 8), display: "flex", flexDirection: "column", gap: narrow ? 2 : 3, overflow: "hidden" }}>
        <div
          className={bar ? "enc-bar" : undefined}
          data-bar={bar ? f.type : undefined}
          style={{ display: "flex", alignItems: "center", gap: 5, minHeight: disc, flex: "none", ...(bar ? { ...BAR[f.type], paddingRight: 4, borderRadius: Math.max(2, radius - 4) } : {}) }}
        >
          {f.cost === null ? (
            <svg width={disc} height={disc} viewBox="0 0 24 24" aria-label="no cost" style={{ flex: "none" }}>
              <path d="M5 5L19 19M19 5L5 19" style={{ stroke: "currentColor", strokeWidth: 3, strokeLinecap: "square" }} />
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
          <span className="display" style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", fontSize: nameSize, lineHeight: 1 }}>
            <span ref={nameRef} data-card-name="true" data-fit-name={now.name} style={{ minWidth: 0, whiteSpace: now.wrap ? "normal" : "nowrap", overflow: "hidden", maxHeight: 2 * nameSize, overflowWrap: "anywhere" }}>
              {f.name}
            </span>
            {f.upgraded && (
              <span data-plus="true" style={{ flex: "none" }}>
                +
              </span>
            )}
          </span>
          {rarity === "rare" || rarity === "uncommon" ? (
            <svg width={10} height={10} viewBox="0 0 10 10" aria-label={rarity} style={{ flex: "none" }}>
              <path d="M5 0.8L9.2 5L5 9.2L0.8 5Z" style={{ fill: rarity === "rare" ? "currentColor" : "none", stroke: "currentColor", strokeWidth: 1.5 }} />
            </svg>
          ) : null}
        </div>
        {!bar && (
          <div
            className="display"
            style={{
              flex: "none",
              fontSize: "var(--fs-2xs)",
              lineHeight: 1.1,
              paddingBottom: 2,
              borderBottom: f.type === "habit" ? "var(--stroke) double var(--card-frame)" : f.type === "skill" ? "var(--stroke-hair) solid var(--card-frame)" : "none",
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            {typeTag}
          </div>
        )}
        <div style={{ position: "relative", height: artH, flex: "none", marginBottom: bar ? 6 : 0 }}>
          <div style={{ position: "absolute", inset: 0, overflow: "hidden", border: "var(--stroke-hair) solid var(--card-frame)", borderRadius: bar ? 2 : 0 }}>
            <div style={{ position: "absolute", inset: 0, filter: props.blurred === undefined ? undefined : "blur(2.5px) grayscale(0.7)" }}>
              <Art assetKey={`card/${f.card}`} act={props.act} />
            </div>
            {props.blurred !== undefined && <BlurSmear w={w - 2 * pad} h={artH} />}
          </div>
          {props.blurred !== undefined ? (
            <span className="display enc-card-stamp" data-blurred-stamp="true" style={{ fontSize: narrow ? 10 : 11 }}>
              <span style={{ fontSize: narrow ? 15 : 18 }}>BLURRED</span>
              {props.blurred}
            </span>
          ) : props.misses === true ? (
            <span className="display enc-card-stamp" data-misses-stamp="true" style={{ fontSize: narrow ? 10 : 11 }}>
              <span style={{ fontSize: narrow ? 15 : 18 }}>REELING</span>
              THIS MISSES
            </span>
          ) : null}
          {bar && (
            // B3's type tag (compose.py card): level, centred on the window's foot, in the type's colour.
            <span className="display enc-type-tag" style={BAR[f.type]}>
              {typeTag}
            </span>
          )}
        </div>
        {/* A Paired card keeps the PAIRED tab's strip at the text's foot, so the fit steps the text down rather than
            run it under the tab. Regression (2026-12-03, VERIFY-client-b defect 4): at 1280 Rough Up read "Apply 1
            EXPOS" with the tab over the rest. */}
        <div ref={textRef} className="enc-text" data-words="rules" data-fit-text={now.text} data-fit-art={now.art} style={{ fontSize: textSize, lineHeight: now.art > 0 ? 1.15 : 1.22, overflow: "hidden", flex: 1, minHeight: 0, textAlign: bar ? "center" : undefined, paddingBottom: paired ? PAIRED_TAB : 0 }}>
          <RulesText text={f.text} onTip={props.tips === true ? setTip : undefined} />
        </div>
      </div>
      {paired && (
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
