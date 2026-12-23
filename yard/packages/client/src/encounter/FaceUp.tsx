// The coming cards of a fight that plays them face up (content CaseDef.faceUp: the Croupier's top card, the two the Other
// Mr. Sloane will play): cards on the table between the two of you, the next one nearest you. They are looked at, never
// played from here.

import type { CardFaceView } from "@yard/core";
import type { CaseView } from "@yard/mechanics";
import type { Rect } from "../shared/layout/screens.ts";
import { PHONE } from "../shared/layout/phone.ts";
import { BAR, Card } from "../shared/ui/card/Card.tsx";
import { Symbols } from "../shared/ui/Glyph.tsx";
import { NameLabel } from "../shared/ui/NameUnder.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { cardWords } from "../shared/ui/card/words.ts";
import type { EncounterModel } from "./model.ts";
import { tabLines } from "./PhoneHand.tsx";
import { at } from "./place.ts";
import { lineOver } from "./Says.tsx";

/** A card's shape, and how tall one stands in the clear stage between you and them. */
const SHAPE = 0.72;
const TALL = { desk: 0.46, phone: 0.62 } as const;
const GAP = 8;
/** Two or more on a phone lie as the hand's own tabs do: whole cards that small would cut their words. */
const TAB = { w: 78, h: 46 } as const;

export function FaceUp(props: { readonly m: EncounterModel }) {
  const { m } = props;
  const cards = m.pv.window.slice(0, m.enc.faceUp ?? 0);
  if (cards.length === 0 || m.enc.pending?.choice === "scryPlace") return null;
  // What the fight's own rule does to the first of them as the turn ends (mechanics case/rooms, `now.fate`).
  const fate = ((m.enc.mech?.["case"] as CaseView | undefined)?.now as { readonly fate?: string } | null | undefined)?.fate ?? null;
  // Between the two of you, and clear of whoever owes you one where they stand before you.
  const gap = m.layout.midStage;
  const from = Math.max(gap.x, ...m.layout.favors.map((r) => r.x + r.w + GAP));
  const mid = { ...gap, x: from, w: Math.max(0, gap.x + gap.w - from) };
  const phone = m.layout.phone === true;
  // Through its first turn the rule's line lies across the picture's foot, and they stand clear of it: it is about them.
  const line = lineOver(m, mid.x + mid.w / 2, mid.w / 2);
  const foot = Math.min(mid.y + mid.h, line === null ? Infinity : line - 6);
  const topOf = (tall: number): number => Math.max(mid.y, Math.min(mid.y + (mid.h - tall) * 0.5, foot - tall));
  if (phone && cards.length > 1) {
    const w = Math.min(TAB.w, (mid.w - GAP * (cards.length - 1)) / cards.length);
    const left = mid.x + (mid.w - cards.length * w - (cards.length - 1) * GAP) / 2;
    return (
      <div data-region="face-up" role="group" aria-label="Your next cards, face up">
        {cards.map((uid, i) => {
          const face = m.faceOf(uid);
          return face === null ? null : <Tab key={uid} face={face} index={i} rect={{ x: left + i * (w + GAP), y: topOf(TAB.h), w, h: TAB.h }} />;
        })}
      </div>
    );
  }
  // As tall as the stage lets them stand, and never wider together than the gap they lie in.
  const h = Math.min(mid.h * (phone ? TALL.phone : TALL.desk), foot - mid.y, m.layout.card.h, (mid.w - GAP * (cards.length - 1)) / cards.length / SHAPE);
  const w = h * SHAPE;
  const all = cards.length * w + (cards.length - 1) * GAP;
  const [x, y] = [mid.x + (mid.w - all) / 2, topOf(h)];
  return (
    <div data-region="face-up" role="group" aria-label="Your next cards, face up">
      {cards.map((uid, i) => {
        const face = m.faceOf(uid);
        return face === null ? null : (
          <div key={uid} data-face-up={i} style={at({ x: x + i * (w + GAP), y, w, h }, { zIndex: 1 })}>
            <Card face={face} act={m.act} w={w} h={h} tips typeWord={false} />
            {i === 0 && fate !== null && <NameLabel who="face-up" name={fate} size={Math.max(13, 15 * m.layout.u)} style={{ position: "absolute", left: "50%", bottom: "100%", transform: "translate(-50%, -6px)" }} />}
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
  const name = `${face.name}${face.upgraded ? "+" : ""}`;
  return (
    <div {...tip} data-face-up={props.index} aria-label={`${name}, cost ${face.cost ?? "none"}. ${face.text}`} style={at(rect, { zIndex: 1, display: "flex", flexDirection: "column", gap: 1, padding: "2px 4px", borderRadius: 6, borderTop: `5px solid ${BAR[face.type].background}`, background: "var(--paper)", color: "var(--ink)", boxShadow: "var(--shadow-hard)", overflow: "hidden" })}>
      <span aria-hidden="true" style={{ display: "flex", alignItems: "center", gap: 4 }}>
        <span className="display" style={{ width: 15, height: 15, borderRadius: "50%", background: "var(--cost)", color: "var(--on-cost)", border: "1.5px solid var(--cost-ring)", display: "grid", placeItems: "center", fontSize: 11, lineHeight: 1 }}>
          {face.cost ?? "\u2013"}
        </span>
        <Symbols symbols={face.symbols} size={tabLines(rect.w, face.symbols.length).size} gap={1} />
      </span>
      <span className="display" aria-hidden="true" style={{ fontSize: PHONE.text, lineHeight: 1, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
        {name}
      </span>
    </div>
  );
}
