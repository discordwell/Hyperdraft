// Where a list of cards is read: every card whole, its words at a size that reads, equal ones once with their count, the
// list scrolled where it is long and never shrunk; and beside it, in a place of its own and over none of the others, the
// card the pointer is on, large: for an upgrade the card as it is and as it becomes, side by side.
//
// The owner, 2026-12-23: "there are a few games where seeing the list of cards (e.g. when to upgrade) just doesn't work very
// well."

import type { CSSProperties, FocusEvent, PointerEvent, ReactNode } from "react";
import { useState } from "react";
import type { CardFaceView } from "@yard/core";
import { useFrameNow } from "../shared/layout/phone.ts";
import { PHONE_LIST } from "../shared/layout/run-phone.ts";
import { skin } from "../shared/theme/skin.ts";
import { ScaledCard } from "../shared/ui/card/Card.tsx";
import { Sym } from "../shared/ui/Sym.tsx";

/** A card of a list, once for `n` equal ones; `up`, what it becomes where the list is of upgrades; `more`, what is said of it after its own words. */
export type Listed<F extends CardFaceView = CardFaceView> = { readonly id: string; readonly now: F; readonly up?: F | undefined; readonly n: number; readonly more?: string | undefined };

/** How large a face of a list is drawn on the desk, against the hand's: the smallest words of any card are then read at 15 px and more. */
const LIST_K = 1.28;
/** A list's faces: how large they are drawn, and the least their words are set at where the face does not see to it. */
export const listFace = (phone: boolean): { readonly k: number; readonly floor: number | undefined } => (phone ? PHONE_LIST : { k: LIST_K, floor: undefined });

/**
 * Equal cards once, in the list's order, each with all that it stands for. Two are equal where the game tells nothing
 * different of them, whatever it is, and `apart`, what the list itself knows of a card, says the same of both.
 */
export function once<T>(cards: readonly T[], face: (t: T) => CardFaceView, apart: (t: T) => unknown = () => null): readonly (readonly [T, ...T[]])[] {
  const same = new Map<string, [T, ...T[]]>();
  for (const c of cards) {
    const key = JSON.stringify([{ ...face(c), uid: null }, apart(c)]);
    const all = same.get(key);
    if (all === undefined) same.set(key, [c]);
    else all.push(c);
  }
  return [...same.values()];
}

/** How many equal cards a face of a list stands for, on its corner. */
export function Many(props: { readonly n: number }) {
  return props.n < 2 ? null : (
    <span className="many" data-many={props.n} aria-label={`${props.n} of them`}>
      ×{props.n}
    </span>
  );
}

/** The page's size where a list is rendered outside an app (a test): the parts then draw as on the desk. */
const DESK = { w: 1440, h: 900 } as const;

/** The large card's room: its share of the page's width, and the most of its height. */
const BESIDE = { one: 0.19, two: 0.32, high: 0.62 } as const;

/**
 * The list (`children`, whose cards carry `data-listed`) and the large card beside it. `held`, the card a press picked
 * up, stands there whatever the pointer is on, with its presses (`foot`) under it. A phone has no room beside a list.
 */
export function CardRoom(props: { readonly cards: readonly Listed[]; readonly act: number; readonly held?: string | null | undefined; readonly label?: string | undefined; readonly foot?: ReactNode; readonly children: ReactNode }) {
  const frame = useFrameNow();
  const [on, setOn] = useState<string | null>(null);
  if (frame?.form === "phone") return <div className="card-room-list">{props.children}</div>;
  const at = (e: PointerEvent | FocusEvent) => {
    const id = (e.target as Element).closest<HTMLElement>("[data-listed]")?.dataset["listed"];
    if (id !== undefined) setOn(id);
  };
  const held = props.held ?? null;
  const shown = props.cards.find((c) => c.id === (held ?? on)) ?? props.cards[0];
  const two = props.cards.some((c) => c.up !== undefined);
  const size = frame?.size ?? DESK;
  const w = size.w * (two ? BESIDE.two : BESIDE.one);
  const face = skin.card.wide;
  const k = Math.min((w - (two ? 32 + 40 : 32)) / ((two ? 2 : 1) * face.w), (size.h * BESIDE.high) / face.h);
  return (
    <div className="card-room" style={{ ["--list-k" as string]: LIST_K } as CSSProperties}>
      <div className="card-room-list" data-card-list="" onPointerOver={at} onFocus={at}>
        {props.children}
      </div>
      <aside className="beside" data-region="beside" style={{ width: w }}>
        {shown !== undefined && (
          <div role="group" aria-label={props.label} data-region={held === null ? undefined : "picked-up"} data-shows={shown.id} className="beside-in">
            <div className="row" style={{ ["--face-k" as string]: k, justifyContent: "center", alignItems: "center", flexWrap: "nowrap", gap: 0 }}>
              <div data-in-hand={held === null ? undefined : ""} data-flies={held === null ? undefined : `card:${shown.now.card}`}>
                <ScaledCard face={shown.now} act={props.act} more={shown.more} />
              </div>
              {shown.up !== undefined && (
                <>
                  <Sym name="chevron" size={40} />
                  <ScaledCard face={shown.up} was={shown.now} act={props.act} />
                </>
              )}
            </div>
            {props.foot}
          </div>
        )}
      </aside>
    </div>
  );
}
