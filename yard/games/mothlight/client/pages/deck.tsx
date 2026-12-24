// The deck: every card a run owns, copies in one pile with their number, fights first. And in a fight what lies in each of
// its piles, looked at the same way.

import type { ReactNode } from "react";
import { useRef } from "react";
import type { CardFaceView } from "../../../../packages/core/src/index.ts";
import type { ActionKey, CardFace } from "../../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import type { Model } from "../engine.tsx";
import type { ShoreProps } from "../shore.tsx";
import { PHONE_LEAST, plainFace } from "../phone/face.tsx";
import { ReadFirst, useReading } from "../phone/sheet.tsx";
import { faceOf, upgradesOf } from "../table.tsx";
import type { Pointed } from "./beside.tsx";
import { LIST_LEAST } from "./face.ts";
import { BesideDrawer, byPlace, usePointed } from "./beside.tsx";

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
      {Array.from({ length: Math.min(3, of - 1) }, (_, i) => Math.min(3, of - 1) - i).map((back) => (
        <span key={back} className="under" style={{ transform: `translate(${back * 4}px, ${back * -5}px)` }} />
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

type DeckProps = { readonly model: Model; readonly box: ShoreProps["box"] };

export const Deck = (props: DeckProps) => <ReadFirst box={props.box}><Piles {...props} cards={props.model.obs?.owned ?? []} /></ReadFirst>;

export type FightPile = "draw" | "discard" | "burned";
export const PILE_NAMES: Readonly<Record<FightPile, string>> = { draw: "Draw pile", discard: "Discard pile", burned: "Burned" };

/** The cards that lie in a pile of the fight now, as the deck has them. */
export function cardsIn({ obs, view }: Pick<Model, "obs" | "view">, pile: FightPile): readonly Owned[] {
  const v = view?.encounter ?? null, deck = new Map((obs?.run.deck ?? []).map((c) => [c.uid as unknown as number, c as Owned]));
  if (v === null || v.turn === 0) return [];
  const uids = pile === "draw" ? [...v.window, ...v.unseen] : pile === "discard" ? v.discard : v.exhausted;
  return uids.flatMap((uid) => deck.get(uid as unknown as number) ?? []);
}

/** What a pile says over its cards. A draw pile's lie by name, but for those put on top: their order is known. */
function saysOf({ obs, view }: Pick<Model, "obs" | "view">, pile: FightPile, n: number): string | null {
  if (n === 0) return "No cards.";
  const next = pile !== "draw" ? [] : (view?.encounter?.window ?? []).map((uid) => obs?.run.deck.find((c) => c.uid === uid)?.name ?? "?");
  return pile !== "draw" ? null : next.length === 0 ? "Not in the order you draw them." : `Next: ${next.join(", then ")}.`;
}

/** One pile of a fight on a desk, all three on a phone, where one thumb's press has them. */
export const PilesOf = (...piles: readonly FightPile[]) => (props: DeckProps) => (
  <ReadFirst box={props.box}>
    {piles.map((pile) => {
      const cards = cardsIn(props.model, pile), says = saysOf(props.model, pile, cards.length);
      return (
        <section key={pile} aria-label={PILE_NAMES[pile]} data-pile={pile}>
          {piles.length > 1 && <h3 className="display pile-name">{PILE_NAMES[pile]} <span>{cards.length}</span></h3>}
          {says !== null && <p className="pile-says">{says}</p>}
          <Piles {...props} cards={cards} />
        </section>
      );
    })}
  </ReadFirst>
);

function Piles({ cards, box }: DeckProps & { readonly cards: readonly Owned[] }) {
  const { w, h } = SIZE[box.form === "phone" ? "phone" : "desk"];
  const read = useReading(), kinds = pilesOf(cards), pointed = usePointed(null), list = useRef<HTMLDivElement>(null);
  const shown = kinds.find(({ card }) => card.uid === pointed.uid), large = shown === undefined ? null : faceOf(shown.card);
  return (
    <div ref={list} className="deck" data-zone="deck" data-kinds={kinds.length}>
      {kinds.map(({ card, uids }) => (
        <Pile key={card.uid} of={uids.length}>
          {read === null ? (
            <Read face={faceOf(card)} w={w} h={h} at={pointed} />
          ) : (
            <button type="button" className="ph-card" aria-label={card.name} style={{ width: w, height: h }} onClick={() => read({ face: faceOf(card), k: null })}>
              <Card face={plainFace(faceOf(card))} w={w} h={h} zone="deck" textLeast={PHONE_LEAST} />
            </button>
          )}
        </Pile>
      ))}
      {read === null && <BesideDrawer list={list} box={pointed.box} of={large === null ? null : { now: large, next: upgradesOf(large)?.[0] }} />}
    </div>
  );
}

/** A card of a list that is only read: pointed at, it stands large beside the drawer, with what it would be upgraded. */
function Read({ face, w, h, at }: { readonly face: CardFace; readonly w: number; readonly h: number; readonly at: Pointed }) {
  const tip = useTip({ title: face.title, line: face.text, held: "" }, { ...byPlace(at), page: `c:${face.id}` });
  return <div {...at.on(face.uid)}><div {...tip}><Card face={face} w={w} h={h} zone="deck" textLeast={LIST_LEAST} /></div></div>;
}
