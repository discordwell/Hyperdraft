// A card drawn large: laid out once at the size its words are fitted at, then all of it scaled, so its words grow with it.

import type { ReactNode } from "react";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import type { ActionKey, CardFace } from "../../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { upgradesOf } from "../pack.tsx";

const FACE = { w: 200, h: 280 } as const;
/** How wide a card is laid out before it is scaled to its size on the page: laid narrower, its words come out larger. */
const LAID = FACE.w;

export type Fit = { readonly scale: number; readonly cols: number; readonly gap: number };
type Room = { readonly w: number; readonly h: number };

/** The largest `n` cards stand at in a room, in as many rows as that takes; never under `least`, and then the room scrolls. */
export function fitCards(n: number, room: Room, gap: number, most: number, least: number, under = 0): Fit {
  let best = { scale: 0, cols: 1 };
  for (let cols = 1; cols <= Math.max(1, n); cols++) {
    const rows = Math.ceil(n / cols);
    const scale = Math.min((room.w - (cols - 1) * gap) / cols / FACE.w, ((room.h - (rows - 1) * gap) / rows - under) / FACE.h);
    if (scale > best.scale) best = { scale, cols };
  }
  if (best.scale >= least) return { gap, cols: best.cols, scale: Math.min(most, best.scale) };
  return { gap, scale: least, cols: Math.max(1, Math.floor((room.w - 18 + gap) / (FACE.w * least + gap))) };
}

export function Face(props: { readonly face: CardFace; readonly scale: number; readonly zone?: string | undefined; readonly playable?: boolean; readonly laid?: number | undefined }) {
  const { scale, laid: w = LAID } = props;
  const h = (w * FACE.h) / FACE.w;
  return (
    <span className="m-face" style={{ width: FACE.w * scale, height: FACE.h * scale }}>
      <span style={{ width: w, height: h, transform: `scale(${(scale * FACE.w) / w})` }}>
        <Card face={props.face} w={w} h={h} zone={props.zone} tips playable={props.playable} />
      </span>
    </span>
  );
}

export type Dealt = { readonly face: CardFace; readonly k: ActionKey | null; readonly under?: ReactNode; readonly gone?: boolean };

/** Cards laid out to take one of, each its own press. */
export function Deal(props: { readonly cards: readonly Dealt[]; readonly zone: string; readonly fit: Fit; readonly laid?: number }) {
  const { scale, gap, cols } = props.fit;
  return (
    <div className="m-deal" data-zone={props.zone} data-glide="" style={{ gap, maxWidth: cols * FACE.w * scale + (cols - 1) * gap + 24 }}>
      {props.cards.map((c) => (
        <div key={c.face.uid} data-gone={c.gone === true ? "" : undefined} className="m-dealt">
          <Pick card={c} scale={scale} zone={props.zone} laid={props.laid} />
          {c.under}
        </div>
      ))}
    </div>
  );
}

function Pick(props: { readonly card: Dealt; readonly scale: number; readonly zone: string; readonly laid: number | undefined }) {
  const { face, k } = props.card;
  const store = useStore();
  const better = (upgradesOf(face)?.length ?? 0) > 0;
  const tip = useTip({ title: (k === null ? undefined : store.nameOf(k)) ?? face.title, line: "Right-click to see it upgraded.", held: "" });
  return (
    <ActionButton actionKey={k} className="m-card" tip={better ? tip : undefined}>
      <Face face={face} scale={props.scale} zone={props.zone} laid={props.laid} />
    </ActionButton>
  );
}
