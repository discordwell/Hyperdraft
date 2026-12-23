// The ink by hand (the contract's 3.4): Maren herself takes cards. With a card held she is a place to let it go, or to
// press; what stands in her arms waits there until the last she needs, and comes back by a press or a drag. A card of no
// colour is let go over one of three: what each colour does. Her arms, and what an ink would do and does, are painted by
// the stage (board/ink/painter.ts); here are the places, the cards in her arms, and what is told of them.

import type { PointerEvent } from "react";
import { useEffect, useLayoutEffect, useRef } from "react";
import { sayTouch } from "../../../packages/shell/src/audio/touch.ts";
import type { CardFace, Rect } from "../../../packages/shell/src/game.ts";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { designPoint, designRect, drags, startDrag } from "../../../packages/shell/src/ui/drag.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { TERM } from "../content/term-ids.ts";
import type { FallView, HandView } from "../mechanics/fall/observe.ts";
import { COLOUR_WORD } from "../mechanics/types.ts";
import type { Colour } from "../mechanics/types.ts";
import { InkPainter, armSlot, orbsAt } from "./board/ink/painter.ts";
import { slotsAt } from "./board/ink/skin-arms.ts";
import { live } from "./board/live.ts";
import type { Measure } from "./board/measure.ts";
import { termShort } from "./foes.ts";
import { armsOut, colourAt } from "./play.ts";
import type { InkCard } from "./shape.tsx";
import { DROP, THING } from "./shape.tsx";

export const inkPainter = new InkPainter();

const scaled = (u: Measure, stage: Rect, r: Rect): Rect => ({ x: stage.x + r.x * u.k, y: stage.y + r.y * u.k, w: r.w * u.k, h: r.h * u.k });

/** Where a card is let go to be ink, in the stage's units: her body, and all she holds up; for a card of no colour, the same in three, each the nearest to what it would do. */
export function inkPlaces(u: Measure, takes: number, wild: boolean, takesNone = false): readonly { readonly drop: string; readonly rect: Rect }[] {
  const all = slotsAt(takes, u);
  const [a, z] = [all[0]!, all[all.length - 1]!];
  const top = Math.max(0, Math.min(...all.map((s) => s.y - s.h / 2)) - 14);
  const body: Rect = { x: u.maren.x - 158, y: u.maren.y - 150, w: 330, h: 278 };
  // Once she takes none, only what is let go on herself is told so: the water over her is water.
  if (takesNone) return [{ drop: DROP.maren, rect: { x: body.x + 24, y: body.y + 24, w: body.w - 48, h: body.h - 48 } }];
  const l = a.x - a.w * 0.62;
  const arms: Rect = { x: l, y: top, w: z.x + z.w * 0.62 - l, h: body.y + 10 - top };
  if (!wild) return [{ drop: DROP.maren, rect: arms }, { drop: DROP.maren, rect: body }];
  const orbs = orbsAt(armSlot(takes, u, 0), u);
  const mid = (i: number): number => (orbs[i]!.x + orbs[i + 1]!.x) / 2;
  const cuts = [Math.min(l, orbs[0]!.x - orbs[0]!.r), mid(0), mid(1), Math.max(l + arms.w, orbs[2]!.x + orbs[2]!.r + 6)];
  return [
    ...orbs.map((o, i) => ({ drop: DROP.pearl(o.c), rect: { x: cuts[i]!, y: 0, w: cuts[i + 1]! - cuts[i]!, h: arms.y + arms.h } })),
    ...orbs.map((o, i) => ({ drop: DROP.pearl(o.c), rect: { ...body, x: body.x + (i * body.w) / 3, w: body.w / 3 } })),
  ];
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
  /** A press on her, or on one of the three, with a card picked up by a press; null while it is dragged. */
  readonly onPress: ((drop: string) => void) | null;
  /** A card in an arm goes back to the hand. */
  readonly onBack: (uid: number) => void;
};

/** A part of her a card may be let go on; `card`: the one picked up by a press, for which it is a button. */
function InkPlace(props: { readonly drop: string; readonly control: string; readonly rect: Rect; readonly card: string | null; readonly does: string; readonly onPress: () => void }) {
  const colour = colourAt(props.drop);
  const tip = useTip({ title: colour == null ? "Ink" : COLOUR_WORD[colour], line: `Press to give ${props.card ?? "it"} to Maren. ${props.does}` }, { page: THING.term(TERM.ink) });
  return (
    <div data-drop={props.drop} style={{ ...at(props.rect), pointerEvents: props.card === null ? "none" : "auto" }}>
      {props.card !== null && <UiButton control={props.control} label={`Give ${props.card} to Maren${colour == null ? "" : `, as ${COLOUR_WORD[colour]}`}`} tip={tip} onClick={props.onPress} attrs={{ tabIndex: "-1" }} style={{ position: "absolute", inset: 0, padding: 0, minWidth: 0, minHeight: 0, background: "transparent", border: "none", outline: "none", boxShadow: "none", cursor: "pointer" }}>{null}</UiButton>}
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
  const doesOf = (cs: readonly Colour[]): string => cs.map((c) => `${COLOUR_WORD[c]}: ${fall.ink.does[c]}.`).join(" ");
  const wild = held !== null && held.view.clouds.length === 0;
  const places = inkPlaces(u, takes, wild && out > 0, out === 0);
  const name = held?.view.name ?? "";
  return (
    <>
      {props.planning && <div {...tip} data-region="ink" data-ink={done ? "done" : out === 0 && arms.length === 0 ? "few" : "open"} role="img" aria-label={done ? "Ink: she has inked this turn" : `Ink: Maren takes ${cards}`} style={{ ...at(scaled(u, stage, places[0]!.rect)), pointerEvents: held === null ? "auto" : "none" }} />}
      {props.planning && places.map((p, i) => (
        <InkPlace key={i} drop={p.drop} control={i < places.length / 2 && places.length > 1 ? `ink-up:${p.drop}` : `ink:${p.drop}`} rect={scaled(u, stage, p.rect)} card={held === null || props.onPress === null ? null : name} does={doesOf(colourAt(p.drop) == null ? (held?.view.clouds ?? []) : [colourAt(p.drop)!])} onPress={() => props.onPress?.(p.drop)} />
      ))}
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
      {arms.length > 0 && props.planning && <canvas ref={front} aria-hidden="true" style={{ ...at(stage), zIndex: 5, pointerEvents: "none", width: stage.w, height: stage.h }} />}
    </>
  );
}
