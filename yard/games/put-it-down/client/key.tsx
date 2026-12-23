// A card is a key of the piano: ivory, its picture at the back between the black keys, its words at the front where a finger lies. The
// black keys on it are what it costs, his at its left side and hers at its right, each in its own colour. One that can't be paid for lies
// pressed down; one that is up can be played. Its words are as large as they fit, and never under 16 px but in a full hand: the picture
// gives way to them first.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import type { CardFace } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { RulesText, useFlying } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { CARDS } from "../fight/cards.ts";
import { HUE, INK } from "./skin.tsx";

/** The words of a key step down through these until they stand whole: how large, and what share of the key its picture keeps. */
type Step = { readonly size: number; readonly back: number };
const PAGE: readonly Step[] = [...[24, 22, 21, 20, 19, 18, 17, 16].map((size) => ({ size, back: 0.44 })), { size: 17, back: 0.36 }, { size: 16, back: 0.36 }, { size: 16, back: 0.3 }];
const HAND: readonly Step[] = [...PAGE, ...[15, 14, 13, 12].map((size) => ({ size, back: 0.3 }))];
/** Narrower than this a key has a larger picture and marks for its numbers, and says its words where it is picked. */
const NARROW = 140;
/** The front of a key, seen while it is up. */
const LIP = 12;
/** The black keys end here, whatever the picture gives way. */
const BLACK = 0.27;

export type KeyProps = {
  readonly face: CardFace; readonly w: number; readonly h: number; readonly zone: string;
  /** False: it lies pressed down. */
  readonly playable?: boolean; readonly selected?: boolean; readonly tips?: boolean;
  /** Its front as high as this, with something on it: a key of the keyboard (front.tsx), which goes down as a whole. */
  readonly front?: { readonly h: number; readonly says?: ReactNode };
  readonly style?: CSSProperties;
};

export function Key({ face, w, h, zone, playable = true, selected = false, tips = false, front, style }: KeyProps) {
  const flying = useFlying(face.uid);
  const text = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const steps = zone === "hand" ? HAND : PAGE;
  const said = `${face.text}|${face.title}|${w}|${h}`;
  const fitted = useRef("");
  useLayoutEffect(() => {
    const box = text.current;
    if (box === null) return;
    if (fitted.current !== said) {
      fitted.current = said;
      if (step !== 0) return setStep(0);
    }
    if ((box.scrollHeight > box.clientHeight + 1 || box.scrollWidth > box.clientWidth + 1) && step < steps.length - 1) setStep(step + 1);
  });
  const title = face.title.replace(/\++$/, ""), last = title.lastIndexOf(" ") + 1;
  const narrow = w < NARROW;
  const { size, back: share } = narrow ? { size: 16, back: 0.58 } : steps[step]!;
  const lip = front?.h ?? (playable ? LIP : 3);
  const sunk = front === undefined && !playable;
  const back = Math.round((h - (front?.h ?? 0)) * share);
  const black = { w: Math.max(18, Math.round(w * 0.16)), h: Math.round((h - (front?.h ?? 0)) * BLACK) };
  const name = Math.min(28, Math.max(16, Math.round(w / 9.5)));
  return (
    <div
      className="card" data-card={face.title} data-card-uid={face.uid} data-card-zone={zone} data-card-kind={face.kind} data-rarity={face.rarity}
      data-upgraded={face.upgraded ? "true" : undefined} data-tier={face.tier} data-selected={selected ? "true" : undefined}
      style={{ position: "relative", width: w, height: h, textAlign: "center", color: INK.lacquer, borderRadius: "3px 3px 9px 9px", overflow: "hidden", transform: sunk ? `translateY(${LIP - 3}px)` : undefined, transition: "transform 90ms ease-out", boxShadow: playable ? `0 3px 0 ${INK.shade}, 0 10px 16px rgb(0 0 0 / 0.35)` : "none", filter: playable ? undefined : "brightness(0.74) saturate(0.7)", ...style, ...(flying ? { visibility: "hidden" } : {}) }}
    >
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, background: `linear-gradient(90deg, ${INK.bone} 0, ${INK.ivory} 5%, ${INK.ivory} 94%, ${INK.bone} 100%)` }} />
      <div aria-hidden="true" className="card-window" style={{ position: "absolute", left: 0, top: 0, width: w, height: back, overflow: "hidden" }}>{face.art !== null && <Art artKey={face.art} w={Math.max(w, Math.round(back * 1.5))} h={back} />}</div>
      <div aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: back, height: 3, background: RARE[face.rarity] ?? INK.bone }} />
      {face.cost !== null && ([0, 1] as const).map((e) => {
        const by = CARDS[face.id ?? ""]?.by ?? "his";
        const n = by === "both" ? face.cost! / 2 : (by === "his") === (e === 0) ? face.cost! : 0;
        // Free: one flat key without a number says whose it is.
        const flat = face.cost === 0 && (by === "both" || (by === "his") === (e === 0));
        return n === 0 && !flat ? null : (
          <span key={e} data-key-cost="" role="img" data-playable={playable ? "true" : "false"} aria-label={`costs ${e === 0 ? "him" : "her"} ${n}`} style={{ position: "absolute", [e === 0 ? "left" : "right"]: 9, top: 0, display: "flex", gap: 6 }}>
            {Array.from({ length: Math.max(1, n) }, (_, i) => (
              <span key={i} className="display" style={{ width: black.w, height: flat ? Math.round(black.h * 0.74) : black.h, boxSizing: "border-box", borderRadius: "0 0 5px 5px", background: INK.lacquer, borderBottom: `${Math.round(black.h * (flat ? 0.2 : 0.3))}px solid ${HUE[e]}`, boxShadow: "2px 3px 5px rgb(0 0 0 / 0.5), inset 2px 0 0 #4a4852", display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 3, color: INK.ivory, fontSize: Math.round(black.w * 0.8), lineHeight: 1 }}>{flat ? 0 : i === n - 1 ? n : ""}</span>
            ))}
          </span>
        );
      })}
      <div style={{ position: "absolute", left: 10, right: 10, top: back + 9, bottom: lip + 6, display: "flex", flexDirection: "column", gap: 4, overflow: "hidden" }}>
        <span className="display" data-card-name="true" style={{ fontSize: name, lineHeight: 1.05, flex: "none" }}>
          {/* The fork stays by the last word. */}
          {face.upgraded ? <>{title.slice(0, last)}<span style={{ whiteSpace: "nowrap" }}>{title.slice(last)}<Fork size={name} /></span></> : title}
        </span>
        {narrow ? (
          <span aria-label={face.text} style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "2px 10px" }}>{(face.marks ?? []).flat().map((m, i) => <span key={i} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: 19, lineHeight: 1 }}>{m.glyph !== undefined && <Glyph name={m.glyph} size={20} />}{m.text}</span>)}</span>
        ) : (
          <div ref={text} className="card-text" data-words="rules" style={{ flex: 1, minHeight: 0, fontSize: size, lineHeight: 1.2, overflow: "hidden" }}><RulesText text={face.text} size={size} tips={tips} was={face.was?.text} /></div>
        )}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: lip, background: `linear-gradient(180deg, ${INK.bone}, #b9ac93)`, borderTop: `1px solid ${INK.ivory}`, display: "flex", alignItems: "center", justifyContent: "center" }}>{front?.says}</div>
      {selected && <div aria-hidden="true" style={{ position: "absolute", inset: 0, borderRadius: "inherit", boxShadow: `inset 0 0 0 4px ${INK.ochre}` }} />}
    </div>
  );
}

/** What says how rare a key is: the felt behind it. */
const RARE: Readonly<Record<string, string>> = { common: INK.bone, starter: INK.bone, uncommon: INK.tile, rare: INK.rust, special: INK.plum };

/** A key that has been tuned: the tuner's fork beside its name. */
const Fork = ({ size }: { readonly size: number }) => (
  <svg role="img" aria-label="tuned" data-plus="true" width={size * 0.6} height={size} viewBox="0 0 12 20" style={{ marginLeft: 6, verticalAlign: "-2px" }}><path d="M2 1v8q0 3 4 3t4-3V1M6 12v7" fill="none" stroke={INK.rust} strokeWidth="2.4" strokeLinecap="round" /></svg>
);
