// Cards asked for out of the hand ("Stuff in any cards from your hand"). A pressed card stands out of the row and stays
// there, marked; pressed again it goes back; the row does not move. One button gives all that are marked, with their
// number on it, and only that spends them (the lead, 2026-12-23). The engine takes them one by one: the page sends them
// together, and one UNDO takes them all back (engine.tsx `undoSpan`).

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import type { ActionKey, Rect } from "../../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";

/** What the engine asks: which way the cards go, how many it takes at most, and the key that ends it early, or none. */
export type Question = { readonly choice: "topdeck" | "exhaustFromHand"; readonly remaining: number; readonly done: ActionKey | null; /** They lie in the shell in front of her for the foe that breaks it (Leave the Claw In It). */ readonly loads?: boolean };

/** The button's name on the page (index.tsx `gestures`). */
export const GIVE = '[data-control="give"]';

/** The place a card dragged out of the hand is given at: anywhere on the ground. */
export const GIVEN = "given";

/** What the hand is asked, over its row. */
export function askOf(q: Question): string {
  if (q.loads === true) return q.remaining === 1 ? "Press the attack to leave in it" : "Press the attacks to leave in it";
  if (q.choice === "exhaustFromHand") return "Press the cards to stuff in";
  return q.remaining === 1 ? "Press the card that goes on top of your draw pile" : `Press ${q.remaining} cards for the top of your draw pile. The last one is drawn first`;
}

/** What a marked card says on itself. */
export const goes = (q: Question): string => (q.choice === "topdeck" ? "Goes on top" : "Goes in");

/** Two presses closer than this are one. */
const TWICE_MS = 400;
/** The cards marked now, in the order they were pressed. They are kept for the one moment of the run they were marked in. */
export function useMarked(moment: number, most: number): { readonly marked: readonly number[]; readonly press: (uid: number) => void } {
  const [kept, keep] = useState<{ readonly moment: number; readonly uids: readonly number[] }>({ moment, uids: [] });
  const marked = kept.moment === moment ? kept.uids : [], last = useRef({ uid: -1, at: 0 });
  const press = (uid: number): void => {
    const now = performance.now(), twice = last.current.uid === uid && now - last.current.at < TWICE_MS;
    last.current = { uid, at: now };
    // Two quick presses on a card mark it: the second took the mark off again (2026-12-23).
    if (marked.includes(uid)) return twice ? undefined : keep({ moment, uids: marked.filter((u) => u !== uid) });
    // With no room left the first one marked goes back.
    keep({ moment, uids: [...marked.slice(Math.max(0, marked.length + 1 - most)), uid] });
  };
  return { marked, press };
}

/** Where END TURN stands: gives the marked cards, and says how many and the Shell they come to. */
export function GiveButton(props: { readonly q: Question; readonly keys: readonly ActionKey[]; readonly inHand: number; readonly shell: readonly number[] | null; readonly send: (key: ActionKey) => void; readonly onGive: () => void }): ReactNode {
  const { q, keys } = props;
  const n = keys.length, short = q.done === null ? Math.min(q.remaining, props.inHand) - n : 0;
  // The engine asks no further once it has all it can take.
  const all = q.done === null || n >= Math.min(q.remaining, props.inHand) ? keys : [...keys, q.done];
  const gain = props.shell?.[n] ?? 0;
  const words = q.loads === true ? (n === 0 ? "Leave empty" : n === 1 ? "Leave it in" : `Leave ${n} in`) : short > 0 ? `Pick ${short}${n > 0 ? " more" : ""}` : q.choice === "topdeck" ? `Put ${n} on top` : n === 0 ? "Keep all" : `Stuff in ${n}`;
  const tip = useTip(q.loads === true ? { title: words, line: n === 0 ? "Your old shell stands there with nothing in it." : `The foe that breaks your old shell takes ${n === 1 ? "that attack" : "those attacks"}.` } : { title: q.choice === "topdeck" ? "Put them on top" : n === 0 ? "Stuff in none" : `Stuff in ${n}`, line: gain > 0 ? `${gain} more Shell. The cards are gone for this fight.` : "" });
  return (
    <ActionButton
      actionKey={short > 0 ? null : (all[all.length - 1] ?? null)}
      moveOn="done"
      control="give"
      tip={tip}
      style={{ width: 166, padding: "5px 2px 7px", minHeight: 64, fontSize: "calc(var(--fs-xl) * .94)" }}
      onPressed={() => {
        props.onGive();
        for (const k of all.slice(0, -1)) props.send(k);
      }}
    >
      <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 3, lineHeight: 1, whiteSpace: "nowrap" }}>
        <span>{words}</span>
        {gain > 0 && short <= 0 && (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
            +{gain} <Glyph name="guard" size={22} />
          </span>
        )}
      </span>
    </ActionButton>
  );
}

/** One card on its way out of the hand: how it is drawn, and where it stood. */
export type Going = { readonly uid: number; readonly rect: Rect; readonly draw: ReactNode };

const GOES_MS = 300, APART_MS = 40;
export const GIVE_CSS = "[data-region=\"fight\"]:has([data-goes]) [data-zone=\"hand\"] { z-index: calc(var(--z-live) + 1); } [data-hand-card]:has([data-goes]) { z-index: 40 !important; } [data-hand-card] button:has([data-goes]) { outline: none !important; } @keyframes card-given { 30% { opacity: 1; } 100% { transform: translate(var(--to-x), var(--to-y)) scale(.14); opacity: 0; } }";

/** The cards given, all at once, each a moment after the last, from the hand into her shell. */
export function Given(props: { readonly cards: readonly Going[]; readonly to: { readonly x: number; readonly y: number }; readonly onGone: () => void }): ReactNode {
  const { cards, to, onGone } = props;
  useEffect(() => {
    const t = setTimeout(onGone, GOES_MS + APART_MS * cards.length);
    return () => clearTimeout(t);
  }, [cards]);
  return cards.map((c, i) => (
    <span
      key={c.uid}
      aria-hidden="true"
      style={{ ...at(c.rect), pointerEvents: "none", zIndex: "calc(var(--z-live) + 3)", animation: `card-given ${GOES_MS}ms cubic-bezier(.5,0,.8,.5) ${i * APART_MS}ms both`, ["--to-x" as string]: `${to.x - c.rect.x - c.rect.w / 2}px`, ["--to-y" as string]: `${to.y - c.rect.y - c.rect.h / 2}px` }}
    >
      {c.draw}
    </span>
  ));
}
