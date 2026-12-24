// Cards of yours that somebody holds (core engine/taken.ts), face up by his plate, and the words a room's rule hangs on
// the cards in your hand: whose hand is on one as things stand (mechanics case/rooms/act1/light-fingers.ts: the first in
// his order that is not on its way to the pitch), and which it has marked (act3/on-the-air.ts).

import type { CardFaceView, CardUid } from "@yard/core";
import { useTip } from "../shared/ui/Tip.tsx";
import { cardWords } from "../shared/ui/card/words.ts";
import { BAR } from "../shared/ui/card/Card.tsx";
import type { EncounterModel } from "./model.ts";

/** The rule's own words for it: who, your hand in the order he would take it, and what is said on the card where he does something else than take it. */
type Wants = { readonly by: number; readonly cards: readonly CardUid[]; readonly says?: string; readonly small?: string };
/** Cards of your hand the rule has marked, and the word it hangs on them. */
type Marked = { readonly cards: readonly CardUid[]; readonly says: string };

/** A word hung on a card of your hand: whose doing it is, where it is somebody's, and the word on a desk and on a phone. */
export type HandTag = { readonly by: number | null; readonly words: string; readonly small: string };

/** What the room's rule hangs on the cards of your hand as things stand: on the one somebody takes if the turn ends with this pitch, and on those it has marked. */
export function handTags(m: EncounterModel): ReadonlyMap<CardUid, HandTag> {
  const out = new Map<CardUid, HandTag>();
  const now = m.live ? (m.enc.mech?.["case"] as { readonly now?: { readonly wants?: Wants | null; readonly marked?: Marked | null } } | null | undefined)?.now : undefined;
  const wanted = now?.wants?.cards.find((uid) => m.hand.some((h) => h.uid === uid && !h.staged));
  if (now?.wants != null && wanted !== undefined) out.set(wanted, { by: now.wants.by, words: now.wants.says ?? `${m.enemyName(now.wants.by)} takes this`, small: now.wants.small ?? "He takes it" });
  // An attack a deal has land twice says so on its face, so what a miss beside it costs is seen before either is played.
  if (m.live) for (const c of m.enc.hand) if (c.twice === true) out.set(c.uid, { by: null, words: "Twice", small: "Twice" });
  for (const uid of now?.marked?.cards ?? []) out.set(uid, { by: null, words: now!.marked!.says, small: now!.marked!.says });
  return out;
}

export function HandTagWords(props: { readonly tag: HandTag; readonly small?: boolean }) {
  const { tag, small } = props;
  return (
    <span data-hand-tag={tag.by ?? "room"} className="enc-wanted" style={{ fontSize: small === true ? 11 : 18 }}>
      {small === true ? tag.small : tag.words}
    </span>
  );
}

/** What he holds, in a row over his plate: each card its cost and its name; pointing at one reads it whole. On a phone one stands over another, no wider than his plate, for the next man's are beside them. */
export function Holds(props: { readonly m: EncounterModel; readonly uid: number }) {
  const { m } = props;
  const cards = m.enc.enemies.find((e) => e.uid === props.uid)?.holds ?? [];
  if (cards.length === 0) return null;
  const phone = m.layout.phone === true;
  return (
    <span data-holds={cards.length} role="group" aria-label="Cards of yours he holds" className="enc-holds" style={phone ? { gap: 2, flexDirection: "column-reverse", flexWrap: "nowrap", alignItems: "flex-start", maxWidth: "100%" } : { gap: 4 }}>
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
      <span className="enc-held-name">{name}</span>
    </span>
  );
}
