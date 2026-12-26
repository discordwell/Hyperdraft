// The cards that stay in play (core's `habit` cards), as a row of plaques on the fight's page: a card's glyph and its
// name. Four cards of one kind have one glyph, so a phone shows names too: smaller, in one row, and cut short where the
// row is full. Hover says what the card does, a right click holds it, a
// click opens its page, as for any thing on the page (ui/Tip.tsx). A plaque lights as its card does something, so a player
// sees which card paid. Two copies of a card are one plaque with a count: they do the same thing twice.

import type { CSSProperties, ReactNode } from "react";
import type { CardFace } from "../game.ts";
import { PHONE, pressRoom } from "../theme/css.ts";
import { cardPage } from "../wiki/pages.ts";
import { titleOf } from "./card/name.ts";
import { Glyph } from "./Glyph.tsx";
import { useTip } from "./Tip.tsx";

/** The card that did something last, and how many times cards have in this replay, so the same card twice lights twice. */
export type Fired = { readonly uid: number; readonly n: number };

const LIT_MS = 700;
const LIT = "@keyframes yard-in-play { from { opacity: 1; transform: scale(1.18); } 40% { opacity: 1; } to { opacity: 0; transform: scale(1); } }";
const PLAQUE_H = 30;

/** What it says comes to nothing any more (`CardFace.idle`): its plaque is faint. */
const doneFor = (f: CardFace): boolean => (f.idle ?? []).length > 0;

/** The faces as plaques: one a card and tier, in the order first played. */
export function plaquesOf(faces: readonly CardFace[]): readonly { readonly face: CardFace; readonly uids: readonly number[] }[] {
  const out: { face: CardFace; uids: number[] }[] = [];
  for (const f of faces) {
    const same = out.find((p) => p.face.id === f.id && titleOf(p.face) === titleOf(f) && doneFor(p.face) === doneFor(f));
    if (same === undefined) out.push({ face: f, uids: [f.uid] });
    else same.uids.push(f.uid);
  }
  return out;
}

function Plaque(props: { readonly face: CardFace; readonly uids: readonly number[]; readonly fired: Fired | null; readonly phone: boolean; readonly zone: string }) {
  const { face, uids, fired, phone } = props;
  const name = titleOf(face);
  const tip = useTip({ title: uids.length > 1 ? `${name}, ${uids.length} in play` : name, line: face.text }, { page: cardPage(face), acts: false });
  const lit = fired !== null && uids.includes(fired.uid);
  const w = 34;
  // Its press room is inside its width: with less than a tap the next plaque would lie on it.
  const room: CSSProperties = phone ? { ...pressRoom({ w, h: PLAQUE_H }), flex: "0 1 auto", minWidth: Math.max(w, PHONE.tap) } : {};
  return (
    <span {...tip} data-in-play={face.id} data-done={doneFor(face) ? "" : undefined} data-card-uid={uids[0]} data-card-zone={props.zone} role="img" aria-label={`${name}, in play: ${face.text}`} style={{ display: "inline-flex", pointerEvents: "auto", ...room }}>
      <span className="display" style={{ position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: phone ? 4 : 6, height: PLAQUE_H, minWidth: phone ? w : 0, padding: phone ? "0 6px 0 4px" : "0 10px 0 6px", boxSizing: "border-box", background: "var(--chip)", color: doneFor(face) ? "color-mix(in srgb, var(--on-chip) 42%, var(--chip))" : "var(--on-chip)", border: "var(--stroke) solid var(--chip-frame)", borderRadius: 4, fontSize: phone ? PHONE.text : "var(--fs-md)", ...(phone ? { letterSpacing: 0 } : {}), lineHeight: 1, whiteSpace: "nowrap" }}>
        {face.glyph !== null && <Glyph name={face.glyph} size={phone ? 16 : 20} />}
        <span style={{ minWidth: 0, overflow: "hidden", textOverflow: "clip" }}>{name}</span>
        {uids.length > 1 && <span>×{uids.length}</span>}
        {lit && <span key={fired.n} data-lit="" aria-hidden="true" style={{ position: "absolute", inset: -4, borderRadius: 7, border: "3px solid var(--hot)", boxShadow: "0 0 12px 2px var(--hot)", opacity: 0, animation: `yard-in-play ${LIT_MS}ms ease-out`, pointerEvents: "none" }} />}
      </span>
    </span>
  );
}

/** A card held that would come into play: where it would lie it lies already, in this look, with the page's mark of a place that takes it round it. It is not in play yet. */
export type LaidInPlay = { readonly face: CardFace; readonly look: CSSProperties; readonly mark: ReactNode };

/** The row, or nothing with no card in play. `zone`: the game's name for where these cards are, so a play flies here. */
export function InPlay(props: { readonly faces: readonly CardFace[]; readonly fired: Fired | null; readonly phone: boolean; readonly zone: string; readonly style: CSSProperties; readonly laid?: LaidInPlay }) {
  const { laid } = props, comes = laid === undefined || props.faces.some((f) => f.uid === laid.face.uid) ? undefined : laid;
  return (
    <div data-region="in-play" data-zone={props.zone} role="group" aria-label="In play" style={{ display: "flex", flexWrap: props.phone ? "nowrap" : "wrap", gap: 6, pointerEvents: "none", zIndex: "var(--z-live)", ...props.style }}>
      <style>{LIT}</style>
      {plaquesOf(props.faces).map((p) => (
        <Plaque key={p.uids[0]} {...p} fired={props.fired} phone={props.phone} zone={props.zone} />
      ))}
      {comes !== undefined && (
        <span key={comes.face.uid} data-comes-in-play={comes.face.id} style={{ position: "relative", display: "inline-flex" }}>
          <span style={{ display: "inline-flex", ...comes.look }}><Plaque face={comes.face} uids={[comes.face.uid]} fired={null} phone={props.phone} zone={props.zone} /></span>
          {comes.mark}
        </span>
      )}
    </div>
  );
}
