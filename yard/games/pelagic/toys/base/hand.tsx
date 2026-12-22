// The cards: every card on the page is one element from the moment it is drawn until it is spent, moved by a spring to
// where it belongs (its slot in the hand, under the pointer, or where the toy has it). A press never plays one: it is
// dragged and let go, by a mouse or a thumb, and back over the hand it returns. On a phone, where the hand rests as its
// cards' heads, a tap raises a card to be read and the next puts it back.

import type { PointerEvent as ReactPointer } from "react";
import { memo, useLayoutEffect, useMemo, useRef } from "react";
import type { DesignBox } from "../../../../packages/shell/src/game.ts";
import { Card } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { swallowReleaseClick } from "../../../../packages/shell/src/ui/click.ts";
import { live } from "../../client/board/live.ts";
import type { Pt } from "../../client/board/measure.ts";
import { clamp } from "../../client/board/measure.ts";
import type { FightLayout } from "../../client/shape.tsx";
import { slotsOf } from "../../client/table.tsx";
import { faceOf } from "./cards.ts";
import type { Held } from "./fight.ts";
import { MOVED } from "./numbers.tsx";
import { frames } from "./stage.tsx";
import type { Table } from "./table.ts";

/** A card as it is drawn, in the page's pixels; every size below, and a toy's `Pose.s`, is against this. */
export const CARD = { w: 120, h: 170 } as const;
/** Its size in the hand, and held. A phone shows the top of each (client/fight.tsx), no wider than leaves the next one's name in sight. */
export const restSize = (phone: boolean, n = 1, room = Infinity): number => (phone ? clamp(room / n - 4, 78, 104) / CARD.w : 1);
export const heldSize = (phone: boolean): number => (phone ? 0.6 : 1);

type Body = { x: number; y: number; s: number; rot: number; a: number; vx: number; vy: number; gone: number | null; born: number };

const Face = memo(function Face(props: { readonly card: Held }) {
  const { w, h } = CARD;
  const face = useMemo(() => faceOf(props.card), [props.card.uid, props.card.key]);
  // Its own explanations wait on a wiki, which a toy has not: the card takes no press, the element round it does.
  return <div inert style={{ width: w, height: h }}><Card face={face} w={w} h={h} zone="hand" kindWord={false} tips={false} /></div>;
});

/** Where a phone's cards stand along the hand, by their middles: side by side, then each over the last, the end one whole. */
const row = (n: number, room: number, w: number): readonly number[] => {
  const step = Math.min(w + 4, (room - w) / Math.max(1, n - 1));
  return Array.from({ length: n }, (_, i) => w / 2 + i * step);
};

/** The cards there are to draw now: the hand, and those a toy keeps out of it. While the turn plays, those it began with. */
function cardsOf(t: Table): { readonly hand: readonly Held[]; readonly out: readonly Held[] } {
  const p = t.playing;
  const hand = p?.key === "end" ? p.from.hand : t.fight.hand;
  const out = [...(t.toy.out?.(t.fight) ?? []), ...(p === null ? [] : (t.toy.out?.(p.from) ?? []))];
  return { hand, out: out.filter((c, i) => out.findIndex((x) => x.uid === c.uid) === i && !hand.some((x) => x.uid === c.uid)) };
}

export function Cards(props: { readonly table: Table; readonly box: DesignBox; readonly layout: FightLayout; readonly deck: Pt }) {
  const { table: t, box, layout: l } = props;
  const phone = box.form === "phone";
  const { hand, out } = cardsOf(t);
  const bodies = useRef(new Map<number, Body>());
  const els = useRef(new Map<number, HTMLDivElement>());
  const last = useRef(new Map<number, Held>());
  const hover = useRef<number | null>(null);
  const latest = useRef({ ...props, hand });
  latest.current = { ...props, hand };
  const clock = useRef(0);

  // One that is spent stays a moment, to be seen going.
  const here = [...hand, ...out];
  for (const c of here) {
    last.current.set(c.uid, c);
    const b = bodies.current.get(c.uid);
    if (b === undefined || b.gone === null) continue;
    // Taken back, it comes from where it went; drawn again, from the deck.
    if (t.did?.key === "undo") b.gone = null;
    else bodies.current.delete(c.uid);
  }
  for (const [uid, b] of bodies.current)
    if (b.gone === null && !here.some((c) => c.uid === uid)) {
      b.gone = clock.current;
      if (hover.current === uid) hover.current = null;
    }
  const leaving = [...bodies.current].filter(([uid, b]) => b.gone !== null && !here.some((c) => c.uid === uid) && clock.current - b.gone < 0.5).map(([uid]) => last.current.get(uid)!);

  useLayoutEffect(() => {
    const move = (dt: number): void => {
      clock.current += dt;
      const { table: q, layout, hand: cards, box: bx, deck } = latest.current;
      const small = bx.form === "phone";
      const open = q.toy.room?.(q) ?? 0;
      const n = cards.length + open;
      const rest = restSize(small, n, layout.hand.w);
      const z = { w: CARD.w * rest, h: CARD.h * rest };
      const slots = small ? row(n, layout.hand.w, z.w) : slotsOf(bx, layout, n).map((r) => r.x + r.w / 2);
      const k = q.measure?.k ?? 1;
      if (open > 0 || q.room.length > 0) q.room = slots.slice(cards.length).map((x) => ({ x: (layout.hand.x + x - layout.stage.x) / k, y: (layout.hand.y + z.h / 2 - layout.stage.y) / k, s: rest }));
      for (const [uid, el] of els.current) {
        let b = bodies.current.get(uid);
        const i = cards.findIndex((c) => c.uid === uid);
        const held = q.held?.card.uid === uid;
        const from = b === undefined ? (q.toy.bornAt?.(q, uid) ?? null) : null;
        if (b === undefined) bodies.current.set(uid, (b = { ...(from === null ? { x: deck.x, y: deck.y, s: 0.35, rot: -0.3 } : { x: layout.stage.x + from.x * k, y: layout.stage.y + from.y * k, s: from.s, rot: from.rot }), a: 0, vx: 0, vy: 0, gone: null, born: clock.current + 0.07 * Math.max(0, i % 6) }));
        if (clock.current < b.born) {
          el.style.opacity = "0";
          continue;
        }
        const pose = q.toy.poseOf?.(q, uid) ?? null;
        let to = { x: b.x, y: b.y, s: b.s * 0.92, rot: b.rot, a: 0 };
        let w = 17;
        let front = i + 1;
        if (held && pose === null) {
          const { at, touch } = q.held!;
          // Over a finger it never leaves the page by its top, however high the finger is.
          to = { x: layout.stage.x + at.x * k, y: Math.max(touch ? layout.stage.y + (CARD.h * heldSize(small)) / 2 + 4 : -Infinity, layout.stage.y + at.y * k), s: heldSize(small), rot: clamp(b.vx / 5200, -0.16, 0.16), a: 1 };
          w = 46;
          front = 300;
        } else if (b.gone !== null && pose === null) {
          front = 250;
          to.s = b.s * 0.86;
        } else if (pose !== null) {
          to = { x: layout.stage.x + pose.x * k, y: layout.stage.y + pose.y * k, s: pose.s, rot: pose.rot, a: pose.alpha ?? 1 };
          w = pose.close === true ? 46 : 24;
          front = held ? 300 : 200 + Math.max(0, i);
        } else if (i >= 0) {
          const up = small ? q.raised === uid : hover.current === uid && q.held === null;
          const goes = !up && q.toy.leaves?.(q, uid) === true;
          to = { x: layout.hand.x + slots[i]!, y: layout.hand.y + z.h / 2 - (up && !small ? 14 : 0) + (goes ? z.h * 0.12 : 0), s: up && !small ? 1.05 : rest, rot: goes ? 0.05 : 0, a: goes ? 0.55 : 1 };
          if (up) front = 120;
          if (up && small) {
            const s = Math.min(1.5, (layout.stage.h - 14) / CARD.h);
            to = { x: clamp(to.x, (CARD.w * s) / 2 + 8, bx.size.w - (CARD.w * s) / 2 - 8), y: layout.bandTop - 7 - (CARD.h * s) / 2, s, rot: 0, a: 1 };
          }
        }
        const e = 1 - Math.exp(-w * dt);
        const ox = b.x;
        const oy = b.y;
        b.x += (to.x - b.x) * e;
        b.y += (to.y - b.y) * e;
        b.s += (to.s - b.s) * (1 - Math.exp(-15 * dt));
        b.rot += (to.rot - b.rot) * (1 - Math.exp(-13 * dt));
        b.a += (to.a - b.a) * (1 - Math.exp(-(b.gone === null ? 16 : 14) * dt));
        if (dt > 0) {
          b.vx += ((b.x - ox) / dt - b.vx) * 0.3;
          b.vy += ((b.y - oy) / dt - b.vy) * 0.3;
        }
        el.style.transform = `translate(${(b.x - CARD.w / 2).toFixed(2)}px, ${(b.y - CARD.h / 2).toFixed(2)}px) rotate(${b.rot.toFixed(4)}rad) scale(${b.s.toFixed(4)})`;
        el.style.opacity = b.a > 0.985 ? "1" : b.a.toFixed(3);
        el.style.zIndex = String(front);
        el.style.pointerEvents = b.gone === null && b.a > 0.5 ? "auto" : "none";
        el.style.visibility = b.gone !== null && clock.current - b.gone > 0.45 ? "hidden" : "visible";
        // What it casts: the higher it is held, the further.
        el.style.filter = held && (pose === null || pose.close === true) ? "drop-shadow(0 12px 12px rgba(20,34,34,.42))" : "none";
      }
    };
    const step = (dt: number): void => {
      move(dt);
      const { table: q, layout, hand: cards, box: bx } = latest.current;
      const uid = q.held !== null ? null : bx.form === "phone" ? q.raised : hover.current;
      const card = cards.find((c) => c.uid === uid);
      const b = card === undefined ? undefined : bodies.current.get(card.uid);
      const k = q.measure?.k ?? 1;
      q.looked = card === undefined || b === undefined ? null : { card, at: { x: (b.x - layout.stage.x) / k, y: (b.y - layout.stage.y) / k } };
    };
    frames.add(step);
    step(0);
    return () => void frames.delete(step);
  }, []);

  const down = (card: Held) => (e: ReactPointer<HTMLDivElement>): void => {
    if (e.button !== 0 || !e.isPrimary || t.held !== null || live.scene?.hand != null) return;
    t.finish();
    if (!t.resting) return;
    const touch = e.pointerType !== "mouse";
    const app = e.currentTarget.closest<HTMLElement>("[data-region=app]")!;
    const toPage = (p: { readonly clientX: number; readonly clientY: number }): Pt => {
      const r = app.getBoundingClientRect();
      const scale = r.width / app.offsetWidth;
      return { x: (p.clientX - r.left) / scale, y: (p.clientY - r.top) / scale };
    };
    const toWater = (p: Pt): Pt => {
      const { layout } = latest.current;
      const k = t.measure?.k ?? 1;
      return { x: (p.x - layout.stage.x) / k, y: (p.y - layout.stage.y) / k };
    };
    const body = bodies.current.get(card.uid)!;
    const p0 = toPage(e);
    const off = { x: body.x - p0.x, y: body.y - p0.y };
    const start = { x: e.clientX, y: e.clientY };
    const from = t.fight.hand.some((c) => c.uid === card.uid) ? ("hand" as const) : ("out" as const);
    let lifted: number | null = null;
    /** The card's middle: it comes to the pointer; over a finger it rides above it, whole. */
    const middle = (p: Pt): Pt => {
      const u = lifted === null ? 0 : Math.min(1, (performance.now() - lifted) / 160);
      const rest = touch ? { x: 0, y: -(CARD.h * heldSize(phone)) / 2 - 16 } : { x: off.x * 0.35, y: off.y * 0.35 };
      return { x: p.x + off.x * (1 - u) + rest.x * u, y: p.y + off.y * (1 - u) + rest.y * u };
    };
    const carry = (ev: PointerEvent): void => {
      const p = toPage(ev);
      const { layout } = latest.current;
      t.carry(toWater(middle(p)), p.y > layout.bandTop + 6);
    };
    const move = (ev: PointerEvent): void => {
      if (ev.pointerId !== e.pointerId) return;
      if (lifted === null) {
        if (Math.hypot(ev.clientX - start.x, ev.clientY - start.y) < MOVED) return;
        lifted = performance.now();
        t.raised = null;
        t.take(card, from, toWater({ x: body.x, y: body.y }), touch);
      }
      carry(ev);
    };
    const stop = (): void => {
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("pointerup", up, true);
      window.removeEventListener("pointercancel", lost, true);
      window.removeEventListener("blur", lost);
    };
    const up = (ev: PointerEvent): void => {
      if (ev.pointerId !== e.pointerId) return;
      stop();
      swallowReleaseClick();
      if (lifted === null) {
        if (phone && from === "hand") {
          t.raised = t.raised === card.uid ? null : card.uid;
          t.tell();
        }
        return;
      }
      carry(ev);
      t.drop();
    };
    const lost = (): void => {
      stop();
      t.cancel();
    };
    window.addEventListener("pointermove", move, true);
    window.addEventListener("pointerup", up, true);
    window.addEventListener("pointercancel", lost, true);
    window.addEventListener("blur", lost);
  };

  return (
    <div data-region="cards" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {[...here, ...leaving].map((c) => (
        <div
          key={c.uid}
          data-hand={c.key}
          data-uid={c.uid}
          ref={(el) => {
            if (el === null) els.current.delete(c.uid);
            else els.current.set(c.uid, el);
          }}
          onPointerDown={down(c)}
          onPointerEnter={(e) => e.pointerType === "mouse" && (hover.current = c.uid)}
          onPointerLeave={() => hover.current === c.uid && (hover.current = null)}
          style={{ position: "absolute", left: 0, top: 0, width: CARD.w, height: CARD.h, touchAction: "none", cursor: "grab", opacity: 0, willChange: "transform" }}
        >
          <Face card={c} />
        </div>
      ))}
    </div>
  );
}
