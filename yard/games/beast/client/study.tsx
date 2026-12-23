// The cards on Ruth's page (views.tsx `Study`): how large they stand, each drawn as she would make it with what is new on
// it marked, and the card as it is now beside the one pointed at. A fresh player on Hard, 2026-12-22 (shots 0084, 0178):
// the page drew thirteen better faces 151 px wide, their words at 12 px, over a page two thirds empty, and said nowhere
// what a card is now, so they took Surprise! twice because they could not read the rest.

import { Card } from "./pictured.tsx";
import type { CardFaceView, Observation } from "../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { LoudOver } from "./fight.tsx";
import { RaisedFace } from "./raised.tsx";
import { TAG_ABOVE } from "./skin.tsx";
import type { BeastFace } from "./table.tsx";
import { faceOf, readAgainst } from "./table.tsx";
import { SHORT } from "./trays.tsx";
import { ASPECT, MadeMark, PAGE_WORK, evenRow, keptWhy, madeTip, small, workOf } from "./views.tsx";

/**
 * The widest a card stands on Ruth's page, and the narrowest. At 184 the words of every better card in the pack stand at
 * 13 px or more, 119 of the 121 at 14 or more (at 176 one is at 12 and nine at 13); a deck that does not fit so scrolls.
 */
export const STUDY_MOST = 240;
export const STUDY_LEAST = 184;
/** The room between two cards in a row, and between two rows: the rarity tag hangs over a card's top. */
const APART = { x: 10, y: TAG_ABOVE + 6 } as const;

export type StudyFit = { readonly w: number; readonly h: number; readonly perRow: number; readonly scrolls: boolean };

/** The largest that `n` cards stand at in `room`, whole and in even rows; at the least width where they do not fit so, scrolling. */
export function studyFit(n: number, room: { readonly w: number; readonly h: number }): StudyFit {
  for (let w = STUDY_MOST; ; w--) {
    const h = Math.round(w * ASPECT);
    const across = Math.max(1, Math.floor((room.w + APART.x) / (w + APART.x)));
    const scrolls = Math.ceil(n / across) * (h + APART.y) > room.h;
    if (!scrolls || w <= STUDY_LEAST) return { w, h, perRow: evenRow(n, across), scrolls };
  }
}

/** The row that holds the cards: as wide as `perRow` of them, a tag's room over the first. */
export const studyRows = (size: StudyFit) => ({ gap: `${APART.y}px ${APART.x}px`, width: size.perRow * (size.w + APART.x) - APART.x, paddingTop: APART.y }) as const;

/** The card as he has it now, for the page that would change it: null where the deck holds no such card. */
export function nowOf(o: Observation | null, uid: number): BeastFace | null {
  const now = o?.run.deck.find((c) => c.uid === uid);
  return now === undefined ? null : faceOf(now, uid, o);
}

/** A card on Ruth's page at its size, its Loud chip over its picture where its name leaves it no room (fight.tsx `LoudOver`). */
function Drawn(props: { readonly face: BeastFace; readonly w: number; readonly h: number; readonly zone?: string; readonly tips?: boolean }) {
  const face = small(props.face, props.w);
  return (
    <LoudOver face={face} w={props.w} h={props.h}>
      <Card face={face} w={props.w} h={props.h} zone={props.zone} tips={props.tips === true} />
    </LoudOver>
  );
}

/** What a card on Ruth's page says when it is pointed at: the card as it is now, whole, as large as the better one it stands beside (the shell's `TipWords.beside`). */
export const nowTip = (now: BeastFace, better: BeastFace, w: number, h: number): TipWords => ({
  title: `Now: ${now.title}`,
  line: `${now.text} Made better: ${better.text}`,
  beside: { key: `${now.uid}|${now.title}|${now.text}|${w}`, node: <Drawn face={now} w={w} h={h} tips /> },
});

/** A card on Ruth's page, the button that makes it so, what is new on it marked. One made better on this visit stands in its place, marked as done; one his deck keeps has lost its colours and says why. */
export function StudyCard(props: { readonly card: CardFaceView; readonly uid: number; readonly o: Observation; readonly k: ActionKey | null; readonly made: boolean; readonly w: number; readonly h: number }) {
  const { uid, o, w, h } = props;
  const work = workOf(o);
  const now = work === "upgrade" && !props.made ? nowOf(o, uid) : null;
  const plain = faceOf(props.card, uid, o);
  const face = now === null ? plain : readAgainst(plain, now);
  const why = work === "remove" && !props.made ? keptWhy(props.card, props.k, true) : null;
  const tip = useTip(props.made ? madeTip(face) : why !== null ? { title: face.title, line: `${face.text} ${why}` } : now === null ? { title: PAGE_WORK[work].says(face.title), line: face.text } : nowTip(now, face, w, h));
  if (props.made)
    return (
      <span {...tip} role="img" aria-label={madeTip(face).title} style={{ position: "relative", display: "flex", flex: "none" }}>
        <span style={{ display: "flex", opacity: 0.6 }}>
          <Drawn face={face} w={w} h={h} zone="study" />
        </span>
        <MadeMark />
      </span>
    );
  if (why !== null)
    return (
      <span {...tip} data-kept="" role="img" aria-label={`${face.title}. ${why}`} style={{ display: "flex", flex: "none", ...SHORT }}>
        <Drawn face={face} w={w} h={h} zone="study" />
      </span>
    );
  return (
    <ActionButton actionKey={props.k} tip={tip} attrs={now === null ? {} : { "data-was": now.title }} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none", display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
      <RaisedFace card={props.card} uid={uid} o={o} w={w} h={h}>
        {/* Pointed at anywhere, its Loud chip and its tag too, it is the card that is asked about. */}
        <span style={{ display: "block", ...(now === null ? {} : { pointerEvents: "none" }) }}>
          <Drawn face={face} w={w} h={h} zone="study" />
        </span>
      </RaisedFace>
    </ActionButton>
  );
}
