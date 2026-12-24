// The coming cards of a fight that plays them face up (content CaseDef.faceUp: the Croupier's top card, those the Other
// Mr. Sloane will play): cards on the table between the two of you, the next one nearest you. They are looked at, never
// played from here.

import type { CardFaceView, CardUid } from "@yard/core";
import type { CaseView } from "@yard/mechanics";
import { useState } from "react";
import type { Rect } from "../shared/layout/screens.ts";
import { PHONE } from "../shared/layout/phone.ts";
import { BAR, Card, wordsRead } from "../shared/ui/card/Card.tsx";
import { Symbols } from "../shared/ui/Glyph.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { cardName, cardWords } from "../shared/ui/card/words.ts";
import { HandTagMark } from "./Holds.tsx";
import type { EncounterModel } from "./model.ts";
import { tabLines } from "./PhoneHand.tsx";
import { at } from "./place.ts";
import { TabName } from "./TabName.tsx";

/** A card's shape, and how tall one stands in the clear stage between you and them. */
const SHAPE = 0.72;
const TALL = { desk: 0.46, phone: 0.62 } as const;
const GAP = 8;
/** Where they lie too small for words to be read, they are pictures, names and symbols, and the one pointed at stands up this much larger with its words on it. */
const UP = 1.4;
/** Two or more on a phone lie as the hand's own tabs do: whole cards that small would cut their words. */
const TAB = { w: 78, h: 46 } as const;

/** Which they are: once the turn stands still, those he will play if it ends now (core plan.ts `plays`), so that what lies there is what comes; else as many as the case lays out. */
export const laidOut = (m: EncounterModel): readonly CardUid[] => m.laid ?? m.pv.window.slice(0, m.enc.faceUp ?? 0);

/** Those cards, where each lies. */
export function faceUpAt(m: EncounterModel): readonly { readonly uid: CardUid; readonly rect: Rect }[] {
  const cards = laidOut(m);
  if (cards.length === 0) return [];
  const { midStage: gap, favors, favorsHead } = m.layout;
  const phone = m.layout.phone === true;
  const lying = (room: Rect): { readonly w: number; readonly h: number } => {
    const wide = (room.w - GAP * (cards.length - 1)) / cards.length;
    if (phone && cards.length > 1) return { w: Math.min(TAB.w, wide), h: TAB.h };
    // As tall as the stage lets them stand, and never wider together than the gap they lie in.
    const h = Math.min(room.h, gap.h * (phone ? TALL.phone : TALL.desk), m.layout.card.h, wide / SHAPE);
    return { w: h * SHAPE, h };
  };
  // Between the two of you, and clear of whoever owes you one where they stand before you: over their heads or beside them, wherever the cards are larger.
  const [end, roof] = [Math.max(gap.x, ...favors.map((r) => r.x + r.w + GAP)), Math.min(gap.y + gap.h, ...(favorsHead === null || favorsHead.x > gap.x + gap.w || favorsHead.x + favorsHead.w < gap.x ? [] : [favorsHead.y - GAP]))];
  const beside = { ...gap, x: end, w: Math.max(0, gap.x + gap.w - end) }, over = { ...gap, h: Math.max(0, roof - gap.y) };
  const room = lying(over).h > lying(beside).h || (lying(over).h === lying(beside).h && lying(over).w > lying(beside).w) ? over : beside;
  const { w, h } = lying(room);
  const x = room.x + (room.w - cards.length * w - (cards.length - 1) * GAP) / 2;
  return cards.map((uid, i) => ({ uid, rect: { x: x + i * (w + GAP), y: room.y + Math.max(0, (room.h - h) * 0.5), w, h } }));
}

export function FaceUp(props: { readonly m: EncounterModel }) {
  const { m } = props;
  const [up, setUp] = useState<CardUid | null>(null);
  const cards = faceUpAt(m);
  if (cards.length === 0 || m.enc.pending?.choice === "scryPlace") return null;
  // What the fight's own rule does to the first of them as the turn ends (mechanics case/rooms, `now.fate`).
  const view = m.enc.mech?.["case"] as CaseView | undefined;
  const fate = (view?.now as { readonly fate?: string } | null | undefined)?.fate ?? null;
  if (m.layout.phone === true && cards.length > 1) {
    return (
      <div data-region="face-up" role="group" aria-label="Your next cards, face up">
        {cards.map(({ uid, rect }, i) => {
          const face = m.faceOf(uid);
          return face === null ? null : <Tab key={uid} face={face} index={i} rect={rect} />;
        })}
      </div>
    );
  }
  return (
    <div data-region="face-up" role="group" aria-label="Your next cards, face up">
      {cards.map(({ uid, rect }, i) => {
        const face = m.faceOf(uid);
        const small = !wordsRead(rect.h), stands = small && up === uid;
        const [w, h] = stands ? [rect.w * UP, rect.h * UP] : [rect.w, rect.h];
        const down = () => setUp((was) => (was === uid ? null : was));
        return face === null ? null : (
          <div key={uid} data-face-up={i} data-up={stands ? "true" : undefined} onPointerEnter={() => setUp(uid)} onPointerLeave={down} onFocus={() => setUp(uid)} onBlur={down} style={at({ x: rect.x - (w - rect.w) / 2, y: rect.y - (h - rect.h) / 2, w, h }, { zIndex: stands ? 2 : 1 })}>
            <Card face={face} act={m.act} w={w} h={h} wordless={small && !stands} tips typeWord={false} />
            {i === 0 && fate !== null && <HandTagMark looked tag={{ by: null, pic: view?.says?.sign.pic ?? null, words: { page: "t:odd-rule", title: fate, line: view?.says?.line ?? "" } }} />}
          </div>
        );
      })}
    </div>
  );
}

/** One of them as a tab: its cost, its symbols and its name. A hold reads the whole card. */
function Tab(props: { readonly face: CardFaceView; readonly index: number; readonly rect: Rect }) {
  const { face, rect } = props;
  const tip = useTip(cardWords(face));
  return (
    <div {...tip} data-face-up={props.index} aria-label={`${cardName(face)}, cost ${face.cost ?? "none"}. ${face.text}`} style={at(rect, { zIndex: 1, display: "flex", flexDirection: "column", gap: 1, padding: "2px 4px", borderRadius: 6, borderTop: `5px solid ${BAR[face.type].background}`, background: "var(--paper)", color: "var(--ink)", boxShadow: "var(--shadow-hard)", overflow: "hidden" })}>
      <span aria-hidden="true" style={{ display: "flex", alignItems: "center", gap: 4 }}>
        <span className="display" style={{ width: 15, height: 15, borderRadius: "50%", background: "var(--cost)", color: "var(--on-cost)", border: "1.5px solid var(--cost-ring)", display: "grid", placeItems: "center", fontSize: 11, lineHeight: 1 }}>
          {face.cost ?? "\u2013"}
        </span>
        <Symbols symbols={face.symbols} size={tabLines(rect.w, face.symbols.length).size} gap={1} />
      </span>
      <TabName face={face} size={PHONE.text} room={`${rect.w}|${rect.h}`} style={{ flex: 1 }} />
    </div>
  );
}
