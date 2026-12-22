// The deck: every card a run owns, copies in one pile with their number, fights first.

import type { CSSProperties, ReactNode } from "react";
import type { CardFaceView } from "../../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../../packages/shell/src/ui/card/Card.tsx";
import type { Model } from "../engine.tsx";
import type { ShoreProps } from "../shore.tsx";
import { faceOf } from "../table.tsx";

const SIZE = { desk: { w: 168, h: 234 }, phone: { w: 132, h: 186 } } as const;
const ORDER = ["attack", "skill", "habit", "junk"];

type Owned = CardFaceView & { readonly uid: number };
export type Copies<C extends Owned> = { readonly card: C; readonly uids: readonly number[] };

/** The deck as piles of the same card, as it reads now. */
export function pilesOf<C extends Owned>(deck: readonly C[]): readonly Copies<C>[] {
  const piles = new Map<string, { card: C; uids: number[] }>();
  for (const card of deck) {
    const key = `${card.card} ${card.tier} ${card.cost} ${card.text}`;
    const pile = piles.get(key);
    if (pile === undefined) piles.set(key, { card, uids: [card.uid] });
    else pile.uids.push(card.uid);
  }
  const place = (p: Copies<C>) => ORDER.indexOf(p.card.type);
  return [...piles.values()].sort((a, b) => place(a) - place(b) || a.card.name.localeCompare(b.card.name) || a.card.tier - b.card.tier);
}

/**
 * A card with its copies under it, and how many there are. `keys`: what taking each of the copies does, where the page
 * offers them; the edge a copy shows is its own to press, so everything the rules allow can be done here.
 */
export function Pile({ of, keys = [], children }: { readonly of: number; readonly keys?: readonly (ActionKey | null)[]; readonly children: ReactNode }) {
  return (
    <div className="deck-pile" data-copies={of}>
      {Array.from({ length: Math.min(3, of - 1) }, (_, i) => (
        <span key={i} className="under" style={{ transform: `translate(${(i + 1) * 4}px, ${(i + 1) * -5}px)`, zIndex: -1 - i } as CSSProperties} />
      ))}
      {children}
      {keys.map((k, i) => (
        <ActionButton key={k} actionKey={k} tip={null} className="edge" style={{ left: `calc(100% + ${i * 4}px)` }} attrs={{ tabIndex: "-1", "aria-hidden": "true" }}>
          {null}
        </ActionButton>
      ))}
      {of > 1 && (
        <span className="count" aria-label={`${of} of them`}>
          ×{of}
        </span>
      )}
    </div>
  );
}

export function Deck({ model, box }: { readonly model: Model; readonly box: ShoreProps["box"] }) {
  const { w, h } = SIZE[box.form === "phone" ? "phone" : "desk"];
  return (
    <div className="deck" data-zone="deck">
      {pilesOf(model.obs?.run.deck ?? []).map(({ card, uids }) => (
        <Pile key={card.uid} of={uids.length}>
          <Card face={faceOf(card)} w={w} h={h} zone="deck" tips />
        </Pile>
      ))}
    </div>
  );
}
