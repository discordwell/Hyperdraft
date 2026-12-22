// Who gives what: a creature looked at (a mouse held on it, a finger pressed and not moved) lays out its own card and its
// guests' beside it, each with what it adds, while they themselves come forward (riders.ts). It takes no press itself, and
// goes when the hand does.

import { useMemo } from "react";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import { Card } from "../../../../packages/shell/src/ui/card/Card.tsx";
import type { Measure, Pt } from "../../client/board/measure.ts";
import { clamp } from "../../client/board/measure.ts";
import { faceOf } from "../base/cards.ts";
import type { Fish, Held } from "../base/fight.ts";
import { CARD } from "../base/hand.tsx";
import { bodyOf } from "./cards.ts";
import type { Mark } from "./line.tsx";
import { Chips } from "./line.tsx";
import type { GuestFight } from "./rule.ts";
import { givesOf, guestsOf } from "./rule.ts";

/** One card laid out: whose it is, and its middle in the stage's units. `guest`: which of the host's guests, or null for the host itself. */
export type Laid = Pt & { readonly card: Held; readonly guest: number | null };
export type Look = { readonly id: number; readonly cards: readonly Laid[]; readonly s: number };

/** Where the cards go for a creature at `a`: beside it, whichever side has the water, and never out of it. */
export function layOut(f: GuestFight, x: Fish, a: Pt & { readonly w: number; readonly h: number }, m: Measure): Look {
  const s = m.phone ? 1.08 : 1.12;
  const [w, h] = [(CARD.w * s) / m.k, (CARD.h * s) / m.k];
  const step = w + 12 / m.k;
  const guests = guestsOf(f, x.id);
  const all: readonly { readonly card: Held; readonly guest: number | null }[] = [{ card: x.card ?? { uid: -x.id, key: x.key }, guest: null }, ...guests.map((card, guest) => ({ card, guest }))];
  const wide = step * all.length;
  const off = a.w * 0.5 + (m.phone ? 34 : 46);
  const right = a.x + off + wide < m.W - 8 || a.x < m.W * 0.45;
  const from = right ? a.x + off + w / 2 : a.x - off - wide + step - w / 2;
  const under = 26 / m.k;
  const y = clamp(a.y, h / 2 + 6 / m.k, m.H - h / 2 - under);
  return { id: x.id, s, cards: all.map((q, i) => ({ ...q, x: from + i * step, y })) };
}

function Laying(props: { readonly laid: Laid; readonly s: number; readonly k: number; readonly fight: GuestFight; readonly id: number }) {
  const { laid, s, k } = props;
  const face = useMemo(() => faceOf(laid.card), [laid.card.uid, laid.card.key]);
  const x = props.fight.fish.find((q) => q.id === props.id);
  const gives = laid.guest === null || x === undefined ? [] : givesOf(props.fight, x, laid.card);
  const [p, t] = bodyOf(laid.card.key);
  return (
    <div style={{ position: "absolute", left: laid.x * k, top: laid.y * k, width: CARD.w, height: CARD.h, marginLeft: -CARD.w / 2, marginTop: -CARD.h / 2, transform: `scale(${s})`, filter: "drop-shadow(0 8px 9px rgba(20,34,34,.42))" }}>
      <div inert style={{ width: CARD.w, height: CARD.h }}><Card face={face} w={CARD.w} h={CARD.h} zone="hand" kindWord={false} tips={false} /></div>
      {laid.guest !== null && (
        <span data-adds="" className="display" style={{ position: "absolute", left: "50%", top: "calc(100% - 7px)", transform: "translateX(-50%)", display: "inline-flex", alignItems: "center", gap: 7, height: 24, padding: "0 9px", boxSizing: "border-box", borderRadius: 14, background: "var(--ink)", border: "2px solid var(--line)", color: "var(--paper)", fontSize: 15, fontWeight: 800, lineHeight: 1, whiteSpace: "nowrap" }}>
          <span>+{p}/+{t}</span>
          <Chips given={gives as readonly { readonly what: Mark; readonly n: number }[]} size={14} />
        </span>
      )}
    </div>
  );
}

export function Panel(props: { readonly look: Look; readonly fight: GuestFight; readonly water: Rect; readonly k: number }) {
  const { look, water } = props;
  return (
    <div data-region="who-gives-what" style={{ position: "absolute", left: water.x, top: water.y, width: water.w, height: water.h, pointerEvents: "none", zIndex: 400 }}>
      {look.cards.map((c) => <Laying key={c.card.uid} laid={c} s={look.s} k={props.k} fight={props.fight} id={look.id} />)}
    </div>
  );
}
