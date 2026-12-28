// The piles, as they lie on the table: the block of cards with the rubber band he draws from, how many it still has on the
// slip under the band; and beside it, loose, those done with, the count on the top one, and those gone until the case ends,
// each only while there are any. What each is, and its key, is its tooltip (the owner, 2026-12-04, BRIEF 5.4: "I don't
// want to read a bunch of language if I don't have to"). Each opens its drawer; the draw pile never shows its order.
// Effects fly to and from these buttons by their data-pile, so a pile nothing lies on yet still has its place.

import type { CSSProperties } from "react";
import { useState, useSyncExternalStore } from "react";
import type { CardView, Content } from "@yard/core";
import { useStore } from "../shared/app/context.tsx";
import { PHONE_PILES } from "../shared/layout/encounter-phone.ts";
import type { SymbolName } from "../shared/theme/symbols.ts";
import { words } from "../shared/theme/symbols.ts";
import { Sym } from "../shared/ui/Sym.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import BLOCK from "../shared/ui/his/block.webp";
import { fxOf } from "./fx/fx.ts";
import type { EncounterModel } from "./model.ts";

type PileKind = "draw" | "discard" | "exhausted";

const PILE: { readonly [K in PileKind]: { readonly sym: SymbolName; readonly key: string | null } } = {
  draw: { sym: "deck", key: "D" },
  discard: { sym: "discard", key: "X" },
  exhausted: { sym: "exhaust", key: null },
};

/** Turns over each time `n` grows, so that what shows it is seen to take it (styles.ts `[data-ticks]`). */
export function useRises(n: number): "odd" | "even" | undefined {
  const [had, setHad] = useState({ n, rises: 0 });
  if (had.n !== n) setHad({ n, rises: n > had.n ? had.rises + 1 : had.rises });
  return had.rises === 0 ? undefined : had.rises % 2 === 1 ? "odd" : "even";
}

/** What pointing at the discard pile says besides, while a card played once a turn lies on it: a shuffle takes the others and leaves that one, so a card can draw fewer than it says. */
export function staysHere(content: Content, discard: readonly CardView[]): string | null {
  const stays = discard.some((c) => {
    const def = content.cards[c.card];
    return def !== undefined && def.type !== "junk" && (c.upgraded ? def.upgraded : def.base).keywords.includes("onceATurn");
  });
  return stays ? "One that says Once a turn stays here until your turn ends, even if the rest are shuffled." : null;
}

function Pile(props: { readonly kind: PileKind; readonly more: string | null; readonly n: number; readonly reduced: boolean; readonly style: CSSProperties }) {
  const store = useStore();
  const p = PILE[props.kind];
  const told = words(p.sym, { n: props.n });
  const w = props.more === null ? told : { ...told, line: `${told.line} ${props.more}` };
  const tip = useTip(w, { reduced: props.reduced });
  const block = props.kind === "draw";
  const ticks = useRises(props.n);
  return (
    <button type="button" {...tip} className={block ? "enc-block" : "enc-loose"} data-pile={props.kind} data-pile-count={props.n} data-ticks={ticks} onClick={() => store.openDrawer(props.kind)} aria-label={`${w.title}. ${w.line}`} style={{ pointerEvents: "auto", ...props.style, ...(block ? { backgroundImage: `url(${BLOCK})` } : {}) }}>
      {block ? (
        <span className="block-slip">{props.n}</span>
      ) : (
        <>
          {Array.from({ length: Math.max(1, Math.min(3, props.n)) }, (_, i) => (
            <i key={i} aria-hidden="true" />
          ))}
          <span>
            {props.n}
            <Sym name={p.sym} size={16} />
          </span>
        </>
      )}
      {p.key !== null && (
        <span className="keycap letter" aria-hidden="true" style={{ position: "absolute", right: -6, top: -8 }}>
          {p.key}
        </span>
      )}
    </button>
  );
}

/**
 * Where they lie in the left column, `w` wide, from its foot up: the block, the discard pile at its right shoulder and the
 * exhausted cards at its foot. Regression (a newcomer, 2026-12-28): they lay over the discard pile, where the window's cards are.
 */
export function pilePlaces(w: number, phone: boolean): { readonly [K in PileKind]: { readonly left: number; readonly bottom: number; readonly w: number; readonly h: number } } {
  if (phone) return PHONE_PILES;
  const block = { w: 0.84 * w, h: 0.546 * w };
  const card = { w: Math.max(36, 0.2 * w), h: Math.max(46, 0.255 * w) };
  return { draw: { left: 0, bottom: 10, ...block }, discard: { left: w - card.w, bottom: 10 + 0.64 * block.h, ...card }, exhausted: { left: w - card.w, bottom: 10, ...card } };
}

export function Piles(props: { readonly m: EncounterModel; readonly reduced: boolean }) {
  const pv = props.m.pv;
  const phone = props.m.layout.phone === true;
  // A pile counts a card as it lands on it, not as it leaves for it.
  const store = useStore();
  const fx = fxOf(store);
  const lying = (kind: "draw" | "discard", n: number) => Math.max(0, n - fx.coming(kind));
  const landed = () => `${fx.coming("draw")} ${fx.coming("discard")} ${fx.blockOf()}`;
  useSyncExternalStore(fx.subscribe, landed, landed);
  const at = pilePlaces(props.m.layout.leftColumn.w, phone);
  const pile = (kind: PileKind, n: number) => <Pile kind={kind} more={kind === "discard" ? staysHere(store.game.content, props.m.enc.discard) : null} n={n} reduced={props.reduced} style={{ left: at[kind].left, bottom: at[kind].bottom, width: at[kind].w, height: at[kind].h, fontSize: Math.max(phone ? 19 : 20, 0.5 * at[kind].w) }} />;
  return (
    <div data-region="piles" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {/* Those he has seen on top of it lie there too. */}
      {pile("draw", fx.blockOf() ?? lying("draw", pv.window.length + pv.unseen.length))}
      {pile("discard", lying("discard", pv.discard.length))}
      {pv.exhausted.length > 0 && pile("exhausted", pv.exhausted.length)}
    </div>
  );
}
