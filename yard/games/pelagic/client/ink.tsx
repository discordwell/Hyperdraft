// The ink by hand (the contract's 3.4): Maren herself takes cards. With a card held she is a place of the hand's to let it
// go (hand.tsx `placesOf`); what stands in her arms waits there until the last she needs, and comes back by a press or a
// drag. A card of no colour is let go over one of three: what each colour does. Her arms, and what an ink would do and does,
// are painted by the stage (board/ink/painter.ts); here are where she takes cards, those in her arms, and what is told of them.

import type { PointerEvent } from "react";
import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { sayTouch } from "../../../packages/shell/src/audio/touch.ts";
import type { CardFace, Point, Rect } from "../../../packages/shell/src/game.ts";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { DragLayer } from "../../../packages/shell/src/ui/DragLayer.tsx";
import { designPoint, designRect, drags, startDrag } from "../../../packages/shell/src/ui/drag.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { TERM } from "../content/term-ids.ts";
import type { FallView, HandView } from "../mechanics/fall/observe.ts";
import { InkPainter, armSlot, orbsAt } from "./board/ink/painter.ts";
import { slotsAt } from "./board/ink/skin-arms.ts";
import type { Wrung } from "./board/live.ts";
import { live } from "./board/live.ts";
import type { Measure } from "./board/measure.ts";
import { termShort } from "./foes.ts";
import { armsOut, colourAt } from "./play.ts";
import type { InkCard } from "./shape.tsx";
import { DROP, THING, ZONE } from "./shape.tsx";

export const inkPainter = new InkPainter();

const scaled = (u: Measure, stage: Rect, r: Rect): Rect => ({ x: stage.x + r.x * u.k, y: stage.y + r.y * u.k, w: r.w * u.k, h: r.h * u.k });

/** The arms she holds up, in the stage's units: above her, as wide as the cards they take. */
function armsRect(u: Measure, takes: number): Rect {
  const all = slotsAt(takes, u);
  const [a, z] = [all[0]!, all[all.length - 1]!];
  const top = Math.max(0, Math.min(...all.map((s) => s.y - s.h / 2)) - 14);
  const l = a.x - a.w * 0.62;
  return { x: l, y: top, w: z.x + z.w * 0.62 - l, h: u.maren.y - 140 - top };
}

/** Where a card is let go to be ink, in the stage's units: her body and all she holds up; for a card of no colour, the same in three, each under what it would do. */
export function inkPlaces(u: Measure, takes: number, wild: boolean, takesNone = false): readonly { readonly drop: string; readonly rect: Rect }[] {
  const body: Rect = { x: u.maren.x - 158, y: u.maren.y - 150, w: 330, h: 278 };
  // Once she takes none, only what is let go on herself is told so: the water over her is water.
  if (takesNone) return [{ drop: DROP.maren, rect: { x: body.x + 24, y: body.y + 24, w: body.w - 48, h: body.h - 48 } }];
  const arms = armsRect(u, takes);
  const [l, r, foot] = [Math.min(arms.x, body.x), Math.max(arms.x + arms.w, body.x + body.w), body.y + body.h];
  if (!wild) return [{ drop: DROP.maren, rect: { x: l, y: arms.y, w: r - l, h: foot - arms.y } }];
  const orbs = orbsAt(armSlot(takes, u, 0), u);
  const mid = (i: number): number => (orbs[i]!.x + orbs[i + 1]!.x) / 2;
  const cuts = [Math.min(l, orbs[0]!.x - orbs[0]!.r), mid(0), mid(1), Math.max(r, orbs[2]!.x + orbs[2]!.r + 6)];
  return orbs.map((o, i) => ({ drop: DROP.pearl(o.c), rect: { x: cuts[i]!, y: 0, w: cuts[i + 1]! - cuts[i]!, h: foot } }));
}

type Props = {
  readonly fall: FallView;
  readonly stage: Rect;
  readonly u: Measure;
  readonly phone: boolean;
  /** It is her turn, and nothing plays. */
  readonly planning: boolean;
  readonly arms: readonly InkCard[];
  readonly faceOf: (uid: number) => CardFace | null;
  readonly held: { readonly view: HandView; readonly over: string | null } | null;
  /** A card in an arm goes back to the hand. */
  readonly onBack: (uid: number) => void;
  /** By how much every time here is multiplied (offered.tsx `paceOf`). */
  readonly pace: number;
};

/** From her ink to the spent pile, in ms at Normal. */
const SPENT_MS = 230;
/**
 * A card her ink is made of: its arm draws it in, it is wrung dark on the way, and what is left of it goes from her to the
 * spent pile. Regression (the film of 2026-12-23): it was gone as it was let go, and flew to the pile from its old place
 * in the hand a moment later.
 */
function InkCardGoes(props: { readonly it: Wrung; readonly face: CardFace; readonly stage: Rect; readonly u: Measure; readonly phone: boolean; readonly pace: number }) {
  const { it, stage, u, pace } = props;
  const el = useRef<HTMLDivElement>(null);
  const s = armSlot(it.of, u, it.i);
  const slot = scaled(u, stage, { x: s.x - s.w / 2, y: s.y - s.h / 2, w: s.w, h: s.h });
  useLayoutEffect(() => {
    if (el.current === null) return;
    const pile = designRect(document.querySelector(`[data-zone="${ZONE.discard}"]`));
    const mid = { x: slot.x + slot.w / 2, y: slot.y + slot.h / 2 };
    const by = (p: Point, turn: number, size: number): string => `translate(${p.x - mid.x}px, ${p.y - mid.y}px) rotate(${turn}rad) scale(${size})`;
    const her = { x: stage.x + u.maren.x * u.k, y: stage.y + (u.maren.y - 78) * u.k };
    // The last of them is as large as it was held.
    const last = it.from === null ? null : drags.letGo(it.card);
    const from = last === null ? it.from : { x: last.x + last.w / 2, y: last.y + last.h / 2 };
    const out = SPENT_MS * pace;
    const all = it.ms + out;
    const [held, clear, dark, grey] = [by(mid, s.rot, 1), "brightness(1)", "brightness(.28) saturate(.5)", "brightness(.8) saturate(.25)"];
    const goes = el.current.animate([
      { offset: 0, transform: from === null ? held : by(from, 0, (last?.w ?? slot.w) / slot.w), filter: clear, easing: "ease-out" },
      { offset: (0.3 * it.ms) / all, transform: held, filter: clear, easing: "cubic-bezier(.5, 0, .9, .6)" },
      { offset: it.ms / all, transform: by(her, s.rot + s.side * 0.9, 0.3), filter: dark, easing: "ease-in-out" },
      { offset: 1, transform: by(pile === null ? her : { x: pile.x + pile.w / 2, y: pile.y + pile.h / 2 }, 0, 0.2), filter: grey, opacity: pile === null ? 0 : 1 },
    ], { duration: all, fill: "both" });
    goes.onfinish = () => el.current?.style.setProperty("visibility", "hidden");
    return () => goes.cancel();
  }, []);
  return (
    <div ref={el} aria-hidden="true" data-ink-card={it.card} style={{ position: "absolute", left: slot.x, top: slot.y, width: slot.w, height: slot.h, zIndex: "var(--z-flight)", pointerEvents: "none" }}>
      <Card face={props.face} w={slot.w} h={slot.h} playable kindWord={false} brief={props.phone ? true : "cut"} />
    </div>
  );
}

export function Ink(props: Props) {
  const { fall, stage, u, phone, arms, held } = props;
  const out = armsOut(fall, arms.length);
  const { takes, done } = fall.ink;
  const cards = `${takes} ${takes === 1 ? "card" : "cards"}`;
  const tip = useTip({ title: "Ink", line: done ? "She has inked this turn. Her arms are up again on your next." : out === 0 && arms.length === 0 ? `This ink takes ${cards}, more than you hold.` : `${termShort(TERM.ink)} This one takes ${cards}.` }, { page: THING.term(TERM.ink) });
  const cloudsOf = (c: InkCard) => (c.colour !== undefined ? [c.colour] : (fall.hand.find((h) => h.card === c.card)?.clouds ?? []));
  const front = useRef<HTMLCanvasElement>(null);
  const wrung = useSyncExternalStore(live.subscribe, live.wrung, live.wrung);
  /** What each card looked like while it was in her arms or held over her: it has left the hand by the time it goes into the ink. */
  const faces = useRef(new Map<number, CardFace>());
  for (const uid of [...arms.map((c) => c.card), ...(held === null ? [] : [held.view.card])]) {
    const face = props.faceOf(uid);
    if (face !== null) faces.current.set(uid, face);
  }

  useLayoutEffect(() => {
    live.painter = inkPainter;
    return () => {
      if (live.painter === inkPainter) live.painter = null;
    };
  }, []);
  useLayoutEffect(() => {
    const over = held === null ? undefined : colourAt(held.over);
    const as = held === null ? [] : held.view.clouds.length > 0 ? held.view.clouds : over == null ? [] : [over];
    inkPainter.told = {
      takes,
      asleep: done || (out === 0 && arms.length === 0) || !props.planning,
      arms: arms.map((c) => ({ card: c.card, as: cloudsOf(c) })),
      held: held === null ? null : { card: held.view.card, clouds: held.view.clouds, over: over !== undefined, as },
    };
  });
  // Where the held card is: the arms lean to it.
  useEffect(() => {
    if (held === null) {
      inkPainter.at = null;
      return;
    }
    const put = (p: { readonly x: number; readonly y: number }): void => void (inkPainter.at = { x: (p.x - stage.x) / u.k, y: (p.y - stage.y) / u.k });
    const move = (e: globalThis.PointerEvent): void => put(designPoint(e.clientX, e.clientY));
    window.addEventListener("pointermove", move, true);
    const d = drags.get();
    if (d !== null) put(d);
    return () => window.removeEventListener("pointermove", move, true);
  }, [held === null, stage.x, stage.y, u.k]);
  // The ends of the arms go round their cards, so they are drawn over them.
  useEffect(() => {
    const c = front.current;
    const g = c?.getContext("2d") ?? null;
    if (c === null || g === null) return;
    let on = 0;
    const ratio = Math.min(2, devicePixelRatio || 1);
    c.width = Math.round(stage.w * ratio);
    c.height = Math.round(stage.h * ratio);
    const draw = (): void => {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, c.width, c.height);
      g.setTransform(u.k * ratio, 0, 0, u.k * ratio, 0, 0);
      inkPainter.front(g, u);
      on = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(on);
  }, [arms.length > 0, stage.w, stage.h, u.k]);

  /** A card comes out of an arm and back to the hand. */
  const takeBack = (uid: number): void => {
    sayTouch("back", { kind: "card", id: `${uid}`, zone: "arms" });
    props.onBack(uid);
  };
  const drag = (uid: number) => (e: PointerEvent<HTMLDivElement>): void => {
    startDrag({
      uid,
      from: "arms",
      event: e.nativeEvent,
      card: designRect(e.currentTarget),
      blocked: () => false,
      away: true,
      onDrop: (card, over) => {
        if (over !== null && colourAt(over) !== undefined) return "none";
        takeBack(card);
        return "taken";
      },
    });
  };
  return (
    <>
      {props.planning && <div {...tip} data-region="ink" data-ink={done ? "done" : out === 0 && arms.length === 0 ? "few" : "open"} role="img" aria-label={done ? "Ink: she has inked this turn" : `Ink: Maren takes ${cards}`} style={{ ...at(scaled(u, stage, armsRect(u, takes))), pointerEvents: held === null ? "auto" : "none" }} />}
      {props.planning && arms.map((c, i) => {
        const s = armSlot(takes, u, i);
        const face = props.faceOf(c.card);
        const [w, h] = [s.w * u.k, s.h * u.k];
        return face === null ? null : (
          <div key={c.card} data-in-arm={c.card} style={{ position: "absolute", left: stage.x + s.x * u.k - w / 2, top: stage.y + s.y * u.k - h / 2, width: w, height: h, transform: `rotate(${s.rot}rad)`, zIndex: 4 }}>
            <UiButton control={`arm:${c.card}`} label={`${face.title}, in her arm. Press to take it back.`} onClick={() => takeBack(c.card)} style={{ position: "absolute", inset: 0, padding: 0, border: "none", background: "transparent", minWidth: 0, minHeight: 0, textTransform: "none" }}>
              <Card face={face} w={w} h={h} zone="arms" playable kindWord={false} brief={phone ? true : "cut"} onPointerDown={drag(c.card)} />
            </UiButton>
          </div>
        );
      })}
      {wrung.map((it) => {
        const face = faces.current.get(it.card);
        return face === undefined ? null : <InkCardGoes key={it.id} it={it} face={face} stage={stage} u={u} phone={phone} pace={props.pace} />;
      })}
      {arms.length > 0 && props.planning && <canvas ref={front} aria-hidden="true" style={{ ...at(stage), zIndex: 5, pointerEvents: "none", width: stage.w, height: stage.h }} />}
      <DragLayer faceOf={(uid) => (arms.some((c) => c.card === uid) ? props.faceOf(uid) : null)} brief={phone} />
    </>
  );
}
