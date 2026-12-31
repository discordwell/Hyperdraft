// A card of a hand that lies in two lines on a phone: as low as half a card, and every name whole. Thirteen lie there while he chooses who starts, and in one line each had 31 px for its name: "THO-UGHT LEADER", "INTE-RIM
// MANA-GER", and eight of them cut off (main, 2026-12-30: "a name breaks between words only, takes a smaller size before it breaks inside one, and where even that does not do, the hand of thirteen may stand in two rows").

import { useLayoutEffect, useRef } from "react";
import type { CardFace } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { framePath, useFlying } from "../../../packages/shell/src/ui/card/Card.tsx";
import { setCardFace } from "../../../packages/shell/src/ui/card/faces.ts";
import { plusesOf } from "../../../packages/shell/src/ui/card/name.ts";
import { rarityFrame } from "../../../packages/shell/src/ui/card/rarity.tsx";
import { useFontsIn } from "../../../packages/shell/src/ui/fonts.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { HandSpot } from "../../../packages/shell/src/ui/hand/lay.ts";
import type { CardState } from "../../../packages/shell/src/ui/hand/Hand.tsx";
import type { HandCard } from "../../../packages/shell/src/ui/hand/plays.ts";
import { signsIn } from "../../../packages/shell/src/ui/hand/NarrowFace.tsx";
import { whoOf } from "./joins.ts";

/** So many cards lie in one line on a phone at the most: with one more a name has too little room there at any size (yard/.count/names.mjs went through them all, 2026-12-30). */
const IN_ONE = 8;
export const inTwo = (n: number): boolean => n > IN_ONE;
/** Their places in two lines, the fuller one above. */
export function twoLines(n: number, room: { readonly w: number; readonly h: number }): readonly HandSpot[] {
  const per = Math.ceil(n / 2), gap = 3, step = (room.w + gap) / per, h = Math.floor((room.h - gap) / 2);
  return Array.from({ length: n }, (_, i) => ({ x: Math.round((i % per) * step), y: i < per ? 0 : h + gap, w: Math.floor(step - gap), h, narrow: true, inSight: Math.floor(step - gap) }));
}

const PAD = 4, FACE = 23, DISC = 19, LINE = 1.06, NEAR = 1.9;
/** The sizes and widths its name is tried at, those that read best first. */
const TRIED = [13, 12, 11, 10.5].flatMap((px) => [1, 0.92, 0.84, 0.76, 0.68, 0.6].map((by) => ({ px, by }))).sort((a, b) => b.px * b.by - a.px * a.by);
function Name({ title, plus, w, h }: { readonly title: string; readonly plus: string; readonly w: number; readonly h: number }) {
  const ref = useRef<HTMLSpanElement>(null), fonts = useFontsIn();
  useLayoutEffect(() => {
    const el = ref.current;
    if (el === null) return;
    const stands = ({ px, by }: (typeof TRIED)[number]): boolean => {
      Object.assign(el.style, { fontSize: `${px}px`, width: `${w / by}px`, transform: by === 1 ? "" : `scaleX(${by})` });
      return el.scrollWidth <= w / by + 0.5 && el.scrollHeight <= h + 0.5;
    };
    TRIED.some(stands);
  }, [title, plus, w, h, fonts]);
  return <span ref={ref} data-card-name="true" className="display" style={{ display: "block", lineHeight: LINE, letterSpacing: 0, textAlign: "center", textWrap: "balance", transformOrigin: "left center" }}>{title}{plus !== "" && <span data-plus="true">{`\u2060${plus}`}</span>}</span>;
}

function LowCard({ face: f, spot: { w, h }, state, carried = false }: { readonly face: CardFace; readonly spot: Pick<HandSpot, "w" | "h">; readonly state: CardState; readonly carried?: boolean }) {
  const el = useRef<HTMLDivElement>(null), flying = useFlying(f.uid), wide = w - 2 * PAD - FACE - 2, marks = (f.marks ?? []).flat(), given = marks.length === 0 ? null : signsIn(marks, wide, true), px = Math.min(12, given?.px ?? 0);
  useLayoutEffect(() => void (el.current !== null && !carried && setCardFace(el.current, f)));
  return (
    <div ref={el} className="card" data-card={f.title} data-card-uid={f.uid} {...(carried ? {} : { "data-card-zone": "hand" })} data-card-kind={f.kind} data-rarity={f.rarity} data-upgraded={f.upgraded ? "true" : undefined} data-selected={state.up || state.picked ? "true" : undefined} data-flying={flying ? "" : undefined} style={{ position: "relative", width: w, height: h, color: "var(--on-card)", ...(flying && !carried ? { visibility: "hidden" } : {}) }}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }} aria-hidden="true"><path d={framePath(w, h, 3, 6)} style={{ fill: "var(--card)", stroke: rarityFrame(f.rarity) ?? "var(--card-frame)", strokeWidth: 3 }} /></svg>
      <span className="card-window" style={{ position: "absolute", left: PAD, top: PAD, bottom: PAD, width: FACE, overflow: "hidden", borderRadius: 2 }}>{/* Nearer than on a whole card, or nobody is known by their face: somebody from their collar up, anything else about its middle. */ f.art !== null && <Art artKey={f.art} w={2 * h * NEAR} h={h * NEAR} style={{ position: "absolute", left: `${-50 * (NEAR - 1)}%`, width: `${100 * NEAR}%`, height: `${100 * NEAR}%`, ...(f.id !== undefined && whoOf(f.id) !== null ? { bottom: 0 } : { top: `${-50 * (NEAR - 1)}%` }) }} />}</span>
      {f.cost !== null && <span className="card-cost display" data-playable={state.playable ? "true" : "false"} aria-label={`costs ${f.cost}${state.playable ? "" : ", cannot be played now"}`} style={{ position: "absolute", left: 2, top: 2, width: DISC, height: DISC, fontSize: 14 }}>{f.cost}</span>}
      <span style={{ position: "absolute", left: PAD + FACE + 2, width: wide, top: PAD - 1, bottom: PAD - 1, display: "flex", flexDirection: "column", justifyContent: "space-evenly" }}>
        <Name title={f.title} plus={plusesOf(f)} w={wide} h={h - 2 * PAD + 2 - (given === null ? 0 : given.lines.length * (px + 1))} />
        {given !== null && <span aria-hidden="true" data-card-marks="" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1, fontSize: px, lineHeight: 1, fontWeight: 700, whiteSpace: "nowrap" }}>{given.lines.map((line, i) => <span key={i} style={{ display: "flex", alignItems: "center", gap: 3 }}>{line.map((m, k) => <span key={k} style={{ display: "inline-flex", alignItems: "center", gap: 1, ...(m.faint === true ? { opacity: 0.45 } : {}) }}>{m.glyph !== undefined && <Glyph name={m.glyph} size={px} />}{m.text !== undefined && <span className="display">{m.text}</span>}</span>)}</span>)}</span>}
      </span>
    </div>
  );
}
export const lowCard = (card: HandCard, spot: HandSpot, state: CardState) => <LowCard face={card.face} spot={spot} state={state} />;
/** The same while it is carried, as long as it is held as low as it lay; null where it is held higher than that. */
export const lowCarried = (card: HandCard, w: number, h: number) => (h > LOW ? null : <LowCard face={card.face} spot={{ w, h }} state={{ playable: true, up: false, picked: false }} carried />);
const LOW = 70;
/** Over the card of somebody who has the day off: on its foot, so that the name is still read. */
export const LowDayOff = () => (
  <span aria-hidden="true" style={{ position: "absolute", inset: 0, borderRadius: 6, background: "color-mix(in srgb, var(--ink) 55%, transparent)", pointerEvents: "none" }}>
    <b className="display" style={{ position: "absolute", left: PAD - 1, right: PAD - 1, bottom: PAD - 1, background: "var(--ink)", color: "var(--paper)", borderRadius: 2, textAlign: "center", fontSize: 11, lineHeight: 1.25, whiteSpace: "nowrap" }}>zz day off</b>
  </span>
);
