// Cards of yours that somebody holds (core engine/taken.ts), face up by his plate, and whose hand is on a card of yours
// as things stand (mechanics case/rooms/act1/light-fingers.ts): the first in his order that is not on its way to the pitch.

import type { CardFaceView, CardUid } from "@yard/core";
import { useTip } from "../shared/ui/Tip.tsx";
import { cardWords } from "../shared/ui/card/words.ts";
import { BAR } from "../shared/ui/card/Card.tsx";
import type { EncounterModel } from "./model.ts";

/** The rule's own words for it: who, and your hand in the order he would take it. */
type Wants = { readonly wants: { readonly by: number; readonly cards: readonly CardUid[] } | null };

/** The card he would take if the turn ended with this pitch, and who he is. */
export function wantedOf(m: EncounterModel): { readonly by: number; readonly card: CardUid } | null {
  const wants = m.live ? ((m.enc.mech?.["case"] as { readonly now?: Partial<Wants> } | null | undefined)?.now?.wants ?? null) : null;
  if (wants === null) return null;
  const card = wants.cards.find((uid) => m.hand.some((h) => h.uid === uid && !h.staged));
  return card === undefined ? null : { by: wants.by, card };
}

/** On the card he wants: what he is about to do. */
export function WantedTag(props: { readonly m: EncounterModel; readonly by: number; readonly small?: boolean }) {
  const { m } = props;
  return (
    <span data-wanted-by={props.by} className="enc-wanted" style={{ fontSize: props.small === true ? 11 : 18 }}>
      {props.small === true ? "He takes it" : `${m.enemyName(props.by)} takes this`}
    </span>
  );
}

/** What he holds, in a row over his plate: each card its cost and its name; pointing at one reads it whole. */
export function Holds(props: { readonly m: EncounterModel; readonly uid: number }) {
  const { m } = props;
  const cards = m.enc.enemies.find((e) => e.uid === props.uid)?.holds ?? [];
  if (cards.length === 0) return null;
  const phone = m.layout.phone === true;
  return (
    <span data-holds={cards.length} role="group" aria-label="Cards of yours he holds" className="enc-holds" style={{ gap: phone ? 2 : 4 }}>
      {cards.map((c) => (
        <Held key={c.uid} face={c} size={phone ? 12 : Math.max(13, 16 * m.layout.u)} />
      ))}
    </span>
  );
}

function Held(props: { readonly face: CardFaceView; readonly size: number }) {
  const { face, size } = props;
  const tip = useTip(cardWords(face));
  const name = `${face.name}${face.upgraded ? "+" : ""}`;
  return (
    <span {...tip} data-held={face.card} role="img" aria-label={`${name}, cost ${face.cost ?? "none"}. ${face.text}`} className="enc-held display" style={{ fontSize: size, borderTopColor: BAR[face.type].background }}>
      <span className="enc-held-cost" style={{ fontSize: size * 0.85 }}>{face.cost ?? "\u2013"}</span>
      {name}
    </span>
  );
}
