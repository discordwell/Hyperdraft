// A card is a key of the piano: ivory, its picture at the back between the black keys, its words at the front where a finger lies. The
// black keys on it are what it costs. One that can't be paid for lies pressed down; one that is up can be played.

import type { CSSProperties } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import type { CardFace } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { RulesText, useFlying } from "../../../packages/shell/src/ui/card/Card.tsx";
import { INK } from "./skin.tsx";

/** The words of a key step down through these until they stand whole. */
const WORDS = [18, 17, 16, 15, 14, 13, 12] as const;
/** The front of a key, seen while it is up. */
const LIP = 12;

export type KeyProps = {
  readonly face: CardFace; readonly w: number; readonly h: number; readonly zone: string;
  /** False: it lies pressed down. */
  readonly playable?: boolean; readonly selected?: boolean; readonly tips?: boolean;
  readonly style?: CSSProperties;
};

export function Key({ face, w, h, zone, playable = true, selected = false, tips = false, style }: KeyProps) {
  const flying = useFlying(face.uid);
  const text = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const said = `${face.text}|${face.title}|${w}|${h}`;
  const fitted = useRef("");
  useLayoutEffect(() => {
    const box = text.current;
    if (box === null) return;
    if (fitted.current !== said) {
      fitted.current = said;
      if (step !== 0) return setStep(0);
    }
    if ((box.scrollHeight > box.clientHeight + 1 || box.scrollWidth > box.clientWidth + 1) && step < WORDS.length - 1) setStep(step + 1);
  });
  const lip = playable ? LIP : 3;
  const back = Math.round(h * 0.44);
  const black = { w: Math.max(18, Math.round(w * 0.16)), h: Math.round(back * 0.62) };
  const name = Math.min(20, Math.max(14, Math.round(w / 9.5)));
  return (
    <div
      className="card" data-card={face.title} data-card-uid={face.uid} data-card-zone={zone} data-card-kind={face.kind} data-rarity={face.rarity}
      data-upgraded={face.upgraded ? "true" : undefined} data-tier={face.tier} data-selected={selected ? "true" : undefined}
      style={{ position: "relative", width: w, height: h, color: INK.lacquer, borderRadius: "3px 3px 9px 9px", overflow: "hidden", transform: playable ? undefined : `translateY(${LIP - 3}px)`, transition: "transform 90ms ease-out", boxShadow: playable ? `0 3px 0 ${INK.shade}, 0 10px 16px rgb(0 0 0 / 0.35)` : "none", filter: playable ? undefined : "brightness(0.74) saturate(0.7)", ...style, ...(flying ? { visibility: "hidden" } : {}) }}
    >
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, background: `linear-gradient(90deg, ${INK.bone} 0, ${INK.ivory} 5%, ${INK.ivory} 94%, ${INK.bone} 100%)` }} />
      <div aria-hidden="true" className="card-window" style={{ position: "absolute", left: 0, top: 0, width: w, height: back, overflow: "hidden" }}>{face.art !== null && <Art artKey={face.art} w={Math.max(w, Math.round(back * 1.5))} h={back} />}</div>
      <div aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: back, height: 3, background: RARE[face.rarity] ?? INK.bone }} />
      {face.cost !== null && (
        <span data-key-cost="" role="img" data-playable={playable ? "true" : "false"} aria-label={`costs ${face.cost}`} style={{ position: "absolute", left: 10, top: 0, display: "flex", gap: 7 }}>
          {Array.from({ length: face.cost }, (_, i) => (
            <span key={i} className="display" style={{ width: black.w, height: black.h, borderRadius: "0 0 5px 5px", background: `linear-gradient(180deg, ${INK.lacquer} 0 78%, #3b3942 82%, ${INK.lacquer} 100%)`, boxShadow: `2px 3px 5px rgb(0 0 0 / 0.5), inset 2px 0 0 #4a4852`, display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: Math.round(black.h * 0.24), color: INK.ivory, fontSize: Math.round(black.w * 0.72), lineHeight: 1 }}>{i === face.cost! - 1 ? face.cost : ""}</span>
          ))}
        </span>
      )}
      <div style={{ position: "absolute", left: 10, right: 10, top: back + 9, bottom: lip + 6, display: "flex", flexDirection: "column", gap: 4, overflow: "hidden" }}>
        <span className="display" data-card-name="true" style={{ fontSize: name, lineHeight: 1.05, flex: "none" }}>
          {face.title.replace(/\++$/, "")}
          {face.upgraded && <Fork size={name} />}
        </span>
        <div ref={text} className="card-text" data-words="rules" style={{ flex: 1, minHeight: 0, fontSize: WORDS[step], lineHeight: 1.2, overflow: "hidden" }}><RulesText text={face.text} size={WORDS[step]!} tips={tips} was={face.was?.text} /></div>
      </div>
      <div aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: lip, background: `linear-gradient(180deg, ${INK.bone}, #b9ac93)`, borderTop: `1px solid ${INK.ivory}` }} />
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
