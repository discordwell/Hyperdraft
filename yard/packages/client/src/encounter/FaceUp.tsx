// The coming cards of a fight that plays them face up (content CaseDef.faceUp: the Croupier's top card, those the Other
// Mr. Sloane will play): cards on the table between the two of you, the next one nearest you. They are looked at, never
// played from here.

import type { CardFaceView, CardUid, EndTurnPlan } from "@yard/core";
import type { CaseView } from "@yard/mechanics";
import { useState } from "react";
import type { Rect } from "../shared/layout/screens.ts";
import { PHONE } from "../shared/layout/phone.ts";
import { BAR, Card, wordsRead } from "../shared/ui/card/Card.tsx";
import { Symbols } from "../shared/ui/Glyph.tsx";
import { Sym, chipColours } from "../shared/ui/Sym.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { cardName, costOn, pictureWords } from "../shared/ui/card/words.ts";
import { pageOfCase } from "../shared/wiki/pages.ts";
import { HandTagMark } from "./Holds.tsx";
import type { EncounterModel, LaidCard } from "./model.ts";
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
export const laidOut = (m: EncounterModel): readonly CardUid[] => m.laid?.map((c) => c.uid) ?? m.pv.window.slice(0, m.enc.faceUp ?? 0);

/** What each of the cards he will play does in his hands, of the plan of ending the turn now. */
export const laidBy = (plan: EndTurnPlan): readonly LaidCard[] =>
  plan.actors.flatMap((a) =>
    (a.plays ?? []).map((uid) => {
      const does = (a.intent?.parts ?? []).filter((p) => (p.part === "hit" || p.part === "block") && "uid" in p && p.uid === uid);
      return { uid, hits: does.reduce((n, p) => n + (p.part === "hit" ? p.perHit * p.hits : 0), 0), covers: does.reduce((n, p) => n + (p.part === "block" ? p.amount : 0), 0) };
    }),
  );

/**
 * While something plays, what lay there before it, as it was, less what has left the top of the pile.
 * Regression (a film of the turn's end, 2026-12-24): as the turn began to end the numbers on his cards went, and the words
 * on them took your Grit.
 */
export const stillLaid = (was: EncounterModel | null, m: EncounterModel): readonly LaidCard[] =>
  (was?.enc.case.id === m.enc.case.id ? (was.laid ?? []) : []).filter((c) => m.pv.window.includes(c.uid));

/** Those cards, where each lies. */
export function faceUpAt(m: EncounterModel): readonly { readonly uid: CardUid; readonly rect: Rect }[] {
  const cards = laidOut(m);
  if (cards.length === 0) return [];
  const { midStage: gap, favors, favorsHead } = m.layout;
  const phone = m.layout.phone === true;
  const lying = (room: Rect): { readonly w: number; readonly h: number } => {
    const wide = (room.w - GAP * (cards.length - 1)) / cards.length;
    if (phone && cards.length > 1) return { w: Math.min(TAB.w, wide), h: Math.min(TAB.h, room.h) };
    // As tall as the stage lets them stand, and never wider together than the gap they lie in.
    const h = Math.min(room.h, gap.h * (phone ? TALL.phone : TALL.desk), m.layout.card.h, wide / SHAPE);
    return { w: h * SHAPE, h };
  };
  // Between the two of you, and clear of whoever owes you one where they stand before you: over their heads or beside them, wherever the cards are larger.
  // On a phone they have no heading. Regression (a stranger on a phone, 2026-12-28): his two cards lay on two who owe you one.
  const owe = (favorsHead === null ? favors : [favorsHead]).filter((r) => r.x <= gap.x + gap.w && r.x + r.w >= gap.x);
  const [end, roof] = [Math.max(gap.x, ...favors.map((r) => r.x + r.w + GAP)), Math.min(gap.y + gap.h, ...owe.map((r) => r.y - (phone ? 2 : 1) * GAP))];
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
          const face = faceHere(m, uid);
          return face === null ? null : <Tab key={uid} face={face} index={i} rect={rect} does={doesHere(m, uid)} />;
        })}
      </div>
    );
  }
  return (
    <div data-region="face-up" role="group" aria-label="Your next cards, face up">
      {cards.map(({ uid, rect }, i) => {
        const face = faceHere(m, uid), does = doesHere(m, uid);
        const small = !wordsRead(rect.h), stands = small && up === uid;
        const [w, h] = stands ? [rect.w * UP, rect.h * UP] : [rect.w, rect.h];
        const down = () => setUp((was) => (was === uid ? null : was));
        return face === null ? null : (
          <div key={uid} data-face-up={i} data-up={stands ? "true" : undefined} onPointerEnter={() => setUp(uid)} onPointerLeave={down} onFocus={() => setUp(uid)} onBlur={down} style={at({ x: rect.x - (w - rect.w) / 2, y: rect.y - (h - rect.h) / 2, w, h }, { zIndex: stands ? 2 : 1 })}>
            <Card face={face} act={m.act} w={w} h={h} wordless={small && !stands} tips typeWord={false} />
            {does !== null && <Does does={does} size={Math.max(PHONE.text, Math.round(h * 0.1))} hangs={0.5} />}
            {i === 0 && fate !== null && <HandTagMark looked tag={{ by: null, pic: view?.says?.sign.pic ?? null, words: { page: pageOfCase(m.enc.case.id), title: fate, line: view?.says?.line ?? "" } }} />}
          </div>
        );
      })}
    </div>
  );
}

/** What lies there is read as it is printed where somebody plays it at you, for he has your cards and nothing else of yours. */
const faceHere = (m: EncounterModel, uid: CardUid): CardFaceView | null => (m.laid === undefined ? null : m.printedOf(uid)) ?? m.faceOf(uid);
const doesHere = (m: EncounterModel, uid: CardUid): LaidCard | null => m.laid?.find((c) => c.uid === uid) ?? null;

/** What a card does in his hands: the number he hits you for, and the Block he has of it. It hangs from the card's foot, so much of its height below it. */
function Does(props: { readonly does: LaidCard; readonly size: number; readonly hangs: number }) {
  const { does, size, hangs } = props;
  const one = (kind: "harm" | "self", sym: "fist" | "shield", n: number) => (
    <span style={{ ...chipColours(kind), display: "inline-flex", alignItems: "center", gap: 0.15 * size, padding: `0 ${0.3 * size}px`, borderRadius: 0.25 * size, fontSize: size, lineHeight: 1.3 }}>
      <Sym name={sym} size={size} />
      {n}
    </span>
  );
  return (
    <span className="display" data-does={does.uid} aria-hidden="true" style={{ position: "absolute", left: "50%", bottom: 0, transform: `translate(-50%, ${100 * hangs}%)`, display: "inline-flex", gap: 2, zIndex: 3 }}>
      {does.hits > 0 && one("harm", "fist", does.hits)}
      {does.covers > 0 && one("self", "shield", does.covers)}
    </span>
  );
}

/** One of them as a tab: its cost, its symbols and its name, and what it does in his hands. A hold reads the whole card. */
function Tab(props: { readonly face: CardFaceView; readonly index: number; readonly rect: Rect; readonly does: LaidCard | null }) {
  const { face, rect } = props, cost = costOn(face, 11);
  const tip = useTip(pictureWords(face));
  return (
    <div style={at(rect, { zIndex: 1 })}>
      <div {...tip} data-face-up={props.index} aria-label={`${cardName(face)}, cost ${face.cost ?? "none"}. ${face.text}`} style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", gap: 1, padding: "2px 4px", borderRadius: 6, borderTop: `5px solid ${BAR[face.type].background}`, background: "var(--paper)", color: "var(--ink)", boxShadow: "var(--shadow-hard)", overflow: "hidden" }}>
        <span aria-hidden="true" style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <span className="display" style={{ width: 15, height: 15, borderRadius: "50%", background: "var(--cost)", color: "var(--on-cost)", border: "1.5px solid var(--cost-ring)", display: "grid", placeItems: "center", fontSize: cost?.px ?? 11, lineHeight: 1 }}>
            {cost?.text ?? "\u2013"}
          </span>
          <Symbols symbols={face.symbols} size={tabLines(rect.w, face.symbols.length).size} gap={1} />
        </span>
        <TabName face={face} size={PHONE.text} room={`${rect.w}|${rect.h}`} style={{ flex: 1 }} />
      </div>
      {props.does !== null && <Does does={props.does} size={PHONE.text + 1} hangs={0.85} />}
    </div>
  );
}
