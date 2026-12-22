// The gang (screens.json "Deck view"; the run bar's gang item opens it): the deck by card, each with how many the gang
// holds, and the plain sources it brings into a fight, which follow the deck (mechanics/fall/button.ts `sourcesLine`):
// nothing of them is set by hand. The Gang strip and the balance button went with the rules they were for.

import type { CardFaceView, CardView } from "../../../packages/core/src/index.ts";
import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { faceOf } from "./cards.tsx";
import type { Shape } from "./shape.tsx";
import { pageObs } from "./shape.tsx";

/** The drawer the gang is (the run bar's gang item opens it): `Views.drawers[GANG_DRAWER]` is `GangDrawer`. */
export const GANG_DRAWER = "gang";

/** The words the gang's page says at rest. */
export const GANG_WORDS = { cards: "cards" } as const;

/** The gang's cards, one entry a card at its tier: its face and how many the deck holds. */
export function gangCards(deck: readonly CardView[]): readonly { readonly face: CardFaceView; readonly uid: number; readonly n: number }[] {
  const byKey = new Map<string, { face: CardFaceView; uid: number; n: number }>();
  for (const c of deck) {
    const k = `${c.card}#${c.tier}`;
    const e = byKey.get(k);
    if (e === undefined) byKey.set(k, { face: c, uid: c.uid as number, n: 1 });
    else e.n++;
  }
  return [...byKey.values()];
}

/**
 * A gang card's face in the drawer: the hand's own on a desk (table.tsx `SIZES.desk.card`), two to a row in the drawer's
 * column, on either form. At 96 by 134 a source's two lines of words ran past the face at every text size (the shell's
 * fill.spec, Glow Source on fight-gang at 1024 by 768; the slice's integrator, 2026-12-20); the hand's face is the size
 * the fight's frames show those words fit.
 */
const DRAWER_CARD = { w: 120, h: 170 } as const;

/** The gang: how many cards, the sources the deck brings (between fights), and the deck by card, each with how many it holds. */
export function GangDrawer(props: ViewProps<Shape>) {
  const o = pageObs(props.model);
  if (o === null) return null;
  const cards = gangCards(o.run.deck);
  const gang = o.gang;
  return (
    <div data-region="gang-drawer" className="col" style={{ gap: 12, paddingBottom: 12 }}>
      <span style={{ fontSize: "var(--fs-md)" }}>
        <span data-value-of="deck">{o.run.deck.length}</span> {GANG_WORDS.cards}
      </span>
      {gang !== null && gang.sources !== "" && <span data-words="sources" style={{ fontSize: "var(--fs-md)" }}>{gang.sources}</span>}
      <div className="row" data-zone="deck" style={{ gap: 8, flexWrap: "wrap", justifyContent: "flex-start" }}>
        {cards.map((c) => (
          <span key={c.uid} className="col" style={{ alignItems: "center", gap: 2 }}>
            <Card face={faceOf(c.face, c.uid)} w={DRAWER_CARD.w} h={DRAWER_CARD.h} zone="deck" kindWord={false} tips />
            {c.n > 1 && <span className="display">×{c.n}</span>}
          </span>
        ))}
      </div>
    </div>
  );
}
