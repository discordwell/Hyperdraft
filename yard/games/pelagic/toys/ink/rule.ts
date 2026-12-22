// The ink (rules.md 8), with nothing drawn: once a turn she gives Maren cards from her hand, and each does what its
// colour does. The first ink of a fight takes one card, the second two, the third three. A card in an arm is in neither
// pile until the last arm is full; then all of them happen, one after another, and go to the spent pile.

import type { Colour } from "../base/cards.ts";
import { cardDef } from "../base/cards.ts";
import type { Fight, Held } from "../base/fight.ts";
import { Run, figOf } from "../base/fight.ts";

/** A card in an arm: which arm, the colours it gives there, and where in the hand it came from. */
export type InArm = { readonly card: Held; readonly as: readonly Colour[]; readonly slot: number; readonly index: number };
export type Ink = { arms: InArm[]; inks: number; inked: boolean };
export type InkFight = Fight<Ink>;
export const NO_INK: Ink = { arms: [], inks: 0, inked: false };

/** How many cards the next ink takes. */
export const need = (f: InkFight): number => f.x.inks + 1;
/** The arms with nothing in them, `but` the one that holds this card. */
export const free = (f: InkFight, but?: number): readonly number[] => Array.from({ length: need(f) }, (_, i) => i).filter((i) => !f.x.arms.some((a) => a.slot === i && a.card.uid !== but));
/** What a card gives: its colours, or, with none, the one she picks. */
export const gives = (card: Held, picked: Colour): readonly Colour[] => {
  const { colours } = cardDef(card.key);
  return colours.length > 0 ? colours : [picked];
};

/** Whether this card in an arm would be the last that is needed. */
export const fills = (f: InkFight, uid: number): boolean => free(f, uid).length === 1;

/** A card given into an arm, from the hand or from another arm; into the last one, and the ink is out. */
export function give(f: InkFight, card: Held, slot: number, as: readonly Colour[]): Run<Ink> {
  const r = new Run(f);
  const { x } = r.f;
  const was = x.arms.find((a) => a.card.uid === card.uid);
  const index = was?.index ?? r.f.hand.findIndex((c) => c.uid === card.uid);
  x.arms = x.arms.filter((a) => a !== was);
  if (was === undefined) r.f.hand.splice(index, 1);
  x.arms.push({ card, as: [...as], slot, index });
  if (x.arms.length === need(r.f)) pour(r);
  return r.done();
}

function pour(r: Run<Ink>): void {
  const { f } = r;
  for (const arm of f.x.arms.splice(0).sort((a, b) => a.slot - b.slot)) {
    f.spent.push(arm.card);
    for (const c of arm.as) does[c](r);
    r.sweep();
  }
  f.x.inks++;
  f.x.inked = true;
}
const does: Readonly<Record<Colour, (r: Run<Ink>) => void>> = {
  // It flashes: every foe is Dazzled.
  glow: ({ f }) => {
    for (const k of f.kin) k.dazzled = true;
    f.hunter.dazzled++;
  },
  // It holds a shape: a ghost joins. It guards, eats nothing and leaves nothing.
  drift: (r) => void r.join("ghost"),
  // It scalds: each kin takes 3 and the hunter 1.
  heat: (r) => {
    for (const k of r.f.kin) r.hurtKin(k, 3);
    r.hurtHunter(1);
  },
};

/** A card out of its arm and back where it was in the hand. */
export function back(f: InkFight, uid: number): InkFight {
  const arm = f.x.arms.find((a) => a.card.uid === uid);
  if (arm === undefined) return f;
  const hand = [...f.hand];
  hand.splice(Math.min(arm.index, hand.length), 0, arm.card);
  return { ...f, hand, x: { ...f.x, arms: f.x.arms.filter((a) => a !== arm) } };
}
/** The turn ends: what is still in an arm was never given. */
export const closing = (f: InkFight): InkFight => [...f.x.arms].reverse().reduce((g, a) => back(g, a.card.uid), f);
export const opening = (f: InkFight): InkFight => ({ ...f, x: { ...f.x, inked: false } });

export const isGhost = (f: InkFight, fig: string): boolean => f.fish.some((x) => x.key === "ghost" && figOf(x) === fig);
