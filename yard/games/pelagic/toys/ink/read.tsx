// A follower read: a mouse held on it, or a tap or a long press of a finger, lays its own card beside it, so that why its
// numbers are what they are can be found out. It takes no press itself. And what a held card would add to one.

import { useMemo } from "react";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import { Card } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { live } from "../../client/board/live.ts";
import type { Measure } from "../../client/board/measure.ts";
import { clamp } from "../../client/board/measure.ts";
import type { Scene } from "../../client/board/scene.ts";
import { faceOf } from "../base/cards.ts";
import { CARD } from "../base/hand.tsx";
import { Tag } from "../base/numbers.tsx";
import type { Table } from "../base/table.ts";
import type { Ink } from "./rule.ts";

const now = {
  /** Whose card is out. */
  id: null as number | null,
  /** Tapped: it stays until the next press. */
  kept: false,
  /** Whom the pointer is on, and since when. */
  on: null as { readonly id: number; readonly at: number; readonly touch: boolean; readonly x: number; readonly y: number } | null,
  /** Just let go, under a mouse that is still there: it is not being read until the mouse comes to it again. */
  left: null as number | null,
  gone: 0,
};

/** Each frame: whose card is out now. */
export function reads(t: Table<Ink>, s: Scene, dt: number): void {
  const hand = s.hand;
  const busy = t.held !== null || t.playing !== null || t.raised !== null || t.fight.over !== null;
  if (hand !== null && !hand.touch) now.left = hand.id;
  else if (hand === null && now.left !== null && s.hover !== now.left && s.hover !== null) now.left = null;
  else if (hand === null && now.left !== null && s.hover === null && (now.gone += dt) > 0.25) now.left = null;
  if (s.hover !== null) now.gone = 0;
  const id = busy ? null : (hand?.id ?? (s.hover === now.left ? null : s.hover));
  const was = now.on;
  if (id === null) now.on = null;
  else if (was === null || was.id !== id || was.touch !== (hand?.touch === true)) now.on = { id, at: s.clock, touch: hand?.touch === true, x: hand?.x ?? 0, y: hand?.y ?? 0 };
  const still = hand === null || (now.on !== null && Math.hypot(hand.x - now.on.x, hand.y - now.on.y) < 3);
  let next = now.kept && !busy ? now.id : null;
  // A press ends what a tap left out; a tap is a short press of a finger that has not moved.
  if (hand !== null) now.kept = false;
  if (was?.touch === true && hand === null && !busy && s.clock - was.at < 0.32 && t.fight.fish.some((x) => x.id === was.id) && now.id !== was.id) Object.assign(now, { kept: true });
  if (now.kept && was?.touch === true && hand === null) next = was.id;
  const { on } = now;
  if (on !== null && still && s.clock - on.at > (on.touch ? 0.3 : 0.38) && (on.touch || hand === null)) next = on.id;
  if (hand !== null && !still) next = null;
  if (busy) now.kept = false;
  if (next === now.id) return;
  now.id = next;
  t.tell();
}

export function Read(props: { readonly table: Table<Ink>; readonly water: Rect; readonly m: Measure }) {
  const { table: t, water, m } = props;
  const x = now.id === null ? undefined : t.fight.fish.find((f) => f.id === now.id);
  const a = x === undefined ? undefined : live.scene?.actor(`f${x.id}`);
  const face = useMemo(() => (x === undefined ? null : faceOf(x.card ?? { uid: -x.id, key: x.key })), [x?.id, x?.key]);
  if (x === undefined || a === undefined || face === null) return null;
  const s = m.phone ? 1.36 : 1.16;
  const [w, h] = [CARD.w * s, CARD.h * s];
  const off = (a.w / 2) * m.k + (m.phone ? 26 : 34);
  const right = a.x * m.k + off + w < water.w - 8;
  return (
    <div data-region="read" style={{ position: "absolute", left: water.x + a.x * m.k + (right ? off : -off - w), top: water.y + clamp(a.y * m.k - h / 2, 6, water.h - h - 6), width: w, height: h, pointerEvents: "none", zIndex: 400 }}>
      <div inert style={{ width: CARD.w, height: CARD.h, transform: `scale(${s})`, transformOrigin: "0 0", filter: "drop-shadow(0 8px 9px rgba(20,34,34,.42))" }}><Card face={face} w={CARD.w} h={CARD.h} zone="hand" kindWord={false} tips={false} /></div>
    </div>
  );
}

/** What is added to a follower's power, over its plate. */
export function Gain(props: { readonly n: number; readonly m: Measure }) {
  const { m } = props;
  return (
    <span data-gain={props.n} style={{ position: "absolute", ...(m.phone ? { left: "calc(100% - 5px)", top: "50%", transform: "translateY(-50%)" } : { left: "50%", bottom: "calc(100% - 3px)", transform: "translateX(-50%)" }) }}>
      <Tag size={Math.max(19 * m.k, 12.5)} tone="plain" style={{ background: "var(--game-glow)", color: "var(--ink)", borderColor: "var(--ink)" }}>+{props.n}</Tag>
    </span>
  );
}
