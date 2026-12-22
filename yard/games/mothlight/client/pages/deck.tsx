// The deck: every card a run owns, copies in one pile with their number, fights first.

import type { CSSProperties } from "react";
import type { CardFaceView } from "../../../../packages/core/src/index.ts";
import { Card } from "../../../../packages/shell/src/ui/card/Card.tsx";
import type { Model } from "../engine.tsx";
import type { ShoreProps } from "../shore.tsx";
import { plainFace } from "../phone/face.tsx";
import { PHONE_LEAST } from "./offers.tsx";
import { ReadFirst, useReading } from "../phone/sheet.tsx";
import { faceOf } from "../table.tsx";

const SIZE = { desk: { w: 168, h: 234 }, phone: { w: 132, h: 186 } } as const;
const ORDER = ["attack", "skill", "habit", "junk"];

type Owned = CardFaceView & { readonly uid: number };
export type Pile = { readonly card: Owned; readonly uids: readonly number[] };

/** The deck as piles of the same card, as it reads now. */
export function pilesOf(deck: readonly Owned[]): readonly Pile[] {
  const piles = new Map<string, { card: Owned; uids: number[] }>();
  for (const card of deck) {
    const key = `${card.card} ${card.tier} ${card.cost} ${card.text}`;
    const pile = piles.get(key);
    if (pile === undefined) piles.set(key, { card, uids: [card.uid] });
    else pile.uids.push(card.uid);
  }
  const place = (p: Pile) => ORDER.indexOf(p.card.type);
  return [...piles.values()].sort((a, b) => place(a) - place(b) || a.card.name.localeCompare(b.card.name) || a.card.tier - b.card.tier);
}

type DeckProps = { readonly model: Model; readonly box: ShoreProps["box"] };

export const Deck = (props: DeckProps) => <ReadFirst box={props.box}><Piles {...props} /></ReadFirst>;

function Piles({ model, box }: DeckProps) {
  const { w, h } = SIZE[box.form === "phone" ? "phone" : "desk"];
  const read = useReading();
  return (
    <div className="deck" data-zone="deck">
      {pilesOf(model.obs?.run.deck ?? []).map(({ card, uids }) => (
        <div key={card.uid} className="deck-pile" data-copies={uids.length} style={{ width: w, height: h }}>
          {uids.slice(1, 4).map((uid, i) => (
            <span key={uid} className="under" style={{ transform: `translate(${(i + 1) * 4}px, ${(i + 1) * -5}px)`, zIndex: -1 - i } as CSSProperties} />
          ))}
          {read === null ? (
            <Card face={faceOf(card)} w={w} h={h} zone="deck" tips />
          ) : (
            <button type="button" className="ph-card" aria-label={card.name} onClick={() => read({ face: faceOf(card), k: null })}>
              <Card face={plainFace(faceOf(card))} w={w} h={h} zone="deck" textLeast={PHONE_LEAST} />
            </button>
          )}
          {uids.length > 1 && (
            <span className="count" aria-label={`${uids.length} of them`}>
              ×{uids.length}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
