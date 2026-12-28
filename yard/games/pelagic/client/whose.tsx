// A ghost of the ink on a full floor needs a place like any follower, and she says whose (the lead, 2026-12-24, of a
// stranger who gave a card for a second ghost and never knew why it did not stay): the card stands in Maren's arm, her six
// places light up (board/skin-places.ts), and a press on one of hers gives its place away. Pointed at, the water shows it.
// Every ghost that has no place yet waits on the open bed, one picture each, and how many: that many of hers go. Given a
// place it stands pale in it, over the one that sinks for it, and one fewer waits; with the last the ink is made. Played,
// 2026-12-24: Vampire Squid doubled two Drift, "all six get a ring and nothing else: not that ghosts are coming, not how many of mine must sink".
// Pressed, those that wait go, and their card is back in the hand: whoever would lose nobody says so there (played, 2026-12-28:
// a circle with "1" that answered nothing, no way to say none, and one that sank where she had thought it made room).

import { useLayoutEffect, useState } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { FallView } from "../mechanics/fall/observe.ts";
import type { Board } from "./board/board.ts";
import { live } from "./board/live.ts";
import type { Measure } from "./board/measure.ts";
import { letter } from "./board/measure.ts";
import { LOSS, PLATE } from "./board/skin-paint.ts";
import { boxesAt, isOut, joined, seatOf } from "./hand.tsx";
import { Said, saidTall } from "./offered.tsx";
import { ghostCard, givePlace, inkOf, inkSoFar, placesAsked } from "./play.ts";
import { pointing } from "./pointing.ts";
import type { InkCard } from "./shape.tsx";
import { ART, CONTROL } from "./shape.tsx";
import { MARK, doneRect } from "./ways.tsx";

export function Whose(props: { readonly fall: FallView; readonly board: Board; readonly u: Measure; readonly stage: Rect; readonly arms: readonly InkCard[]; readonly pace: number; readonly onPick: (arms: readonly InkCard[]) => void; /** A card in an arm goes back to the hand. */ readonly onBack: (uid: number) => void }) {
  const { fall, board, u, stage, arms } = props;
  const { given, more } = placesAsked(fall, arms);
  const [over, setOver] = useState<{ readonly id: number; readonly i: number } | null>(null);
  const seen = over === null || given.includes(over.id) ? arms : givePlace(arms, over.id);
  const whole = more === 0 ? null : inkOf(fall, seen);
  const key = whole ?? (more === 0 ? null : inkSoFar(fall, seen));
  useLayoutEffect(() => {
    if (key === null) return;
    live.hold({ t: "key", key, ...(whole === null ? { soFar: true } : {}) });
    return () => live.hold(null);
  }, [key, whole]);
  if (more === 0) return null;
  const boxes = boxesAt(board, u, true);
  const n = more - (seen === arms ? 0 : 1);
  // The last of them may be one that the ink sets off: Shape in the Ink's copy, or the one that Squid Pen lets join.
  const who = Array.from({ length: n }, (_, i) => board.waits[i] ?? "ghost"), ghosts = who.every((k) => k === "ghost");
  // One who sinks for it as things stand (a fry of hers goes before a ghost) is asked for only where the others are too few.
  const goes = board.fish.filter((f) => f.room && f.dies === "now" && !given.includes(f.id) && over?.id !== f.id).map((f) => f.id);
  const sunk = board.fish.length - goes.length - given.length < more ? [] : goes;
  const bed = doneRect(u, stage, board.food.pays.each > 0);
  return (
    <>
      <Waiting who={who} rect={bed} onNone={() => props.onBack(ghostCard(fall, arms)!)} />
      {n > 0 && <Said x={bed.x + bed.w / 2} y={bed.y - saidTall(u.phone)} phone={u.phone} pace={props.pace}>{n === 1 ? `WHO SINKS TO LET ${ghosts ? "THE GHOST" : "IT"} IN?` : `WHICH ${n} SINK TO LET ${ghosts ? "THE GHOSTS" : "THEM"} IN?`}</Said>}
      {board.fish.filter((f) => !sunk.includes(f.id)).flatMap((f) => {
        const r = boxes.get(f.fig);
        if (r === undefined) return [];
        const taken = given.includes(f.id);
        const seat = seatOf(board, u, f.id);
        return (seat === null ? [r] : isOut(f) ? [r, seat] : [joined([r, seat])]).map((q, i) => {
          const lit = taken || over?.id === f.id && over.i === i;
          const look = (on: boolean): void => setOver((was) => (!on ? null : was?.id === f.id && was.i === i ? was : { id: f.id, i }));
          return (
            <span key={`${f.id}:${i}`} {...pointing(look, true)} style={{ position: "absolute", left: stage.x + q.x, top: stage.y + q.y, width: q.w, height: q.h, zIndex: 7 }}>
              <UiButton control={i === 0 ? CONTROL.whose(f.id) : `${CONTROL.whose(f.id)}:seat`} label={taken ? `${f.name} keeps its place.` : `The ghost takes the place of ${f.name}, who sinks.`} onClick={() => { setOver(null); props.onPick(givePlace(arms, f.id)); }} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", padding: 0, minWidth: 0, minHeight: 0, background: "none", borderRadius: "46%", boxShadow: lit ? PLATE.landing.boxShadow : "none", border: lit ? `5px solid ${PLATE.marked}` : "none" }}>{null}</UiButton>
            </span>
          );
        });
      })}
    </>
  );
}

/** Those that have no place yet, side by side, and of several how many. Pressed, none comes: over one of hers that eats there too, who has her own place to be pressed at. */
function Waiting(props: { readonly who: readonly string[]; readonly rect: Rect; readonly onNone: () => void }) {
  const { who, rect } = props, n = who.length;
  const tip = useTip({ title: n === 1 ? "No ghost" : "No ghosts", line: "Nobody sinks, and the card goes back to your hand." });
  if (n === 0) return null;
  const one = rect.h * 0.62;
  const step = one * 0.66;
  const size = Math.max(15, Math.round(rect.w * 0.17));
  const [w, h] = [Math.max(rect.w * 0.82, step * (n - 1) + one * 1.5), rect.h * 0.82];
  return (
    <UiButton tip={tip} control="ghosts-none" label={`${n === 1 ? "One ghost wants a place." : `${n} ghosts want a place each.`} Send ${n === 1 ? "it" : "them"} away: the card goes back to the hand.`} attrs={{ "data-ghosts-wait": `${n}` }} onClick={props.onNone} style={{ position: "absolute", left: rect.x, top: rect.y + (rect.h - h) / 2, width: w, height: h, minWidth: 0, minHeight: 0, padding: 0, zIndex: 8, boxSizing: "border-box", borderRadius: h, ...PLATE.aimed, background: PLATE.bubble, transition: "width .18s ease-out" }}>
      {who.map((kind, i) => (
        <span key={i} data-waits={kind} style={{ position: "absolute", left: w / 2 + (i - (n - 1) / 2) * step - one / 2, top: (h - one) / 2 - h * 0.06, opacity: 0.8, filter: "grayscale(.75) brightness(1.7)" }}>
          <Art artKey={ART.crew(kind)} w={one} h={one} fit="contain" />
        </span>
      ))}
      {n > 1 && <span style={{ ...MARK, left: "50%", bottom: 0, transform: "translate(-50%, 22%)", fontSize: size, padding: "4px 11px" }}>{n}</span>}
      <span style={{ ...MARK, right: 0, top: 0, width: size * 1.7, height: size * 1.7, justifyContent: "center", fontSize: size }}>✕</span>
    </UiButton>
  );
}

/**
 * What it costs her that a guard gives its place away, large on Maren before she lets go: the strike it held comes through
 * (the lead, 2026-12-24, of a stranger: "one of my guarding ghosts was gone without a word, 25 health became 21").
 * `plan`: the health her orders leave her with, that guard among them.
 */
export function GuardGone(props: { readonly board: Board; readonly plan: number | null; readonly u: Measure; readonly stage: Rect; readonly still: boolean }) {
  const { board: b, plan, u, stage } = props;
  const costs = plan === null ? 0 : plan - b.maren.after;
  if (costs <= 0 || !b.fish.some((f) => f.dies === "now" && f.room && f.order.kind === "g")) return null;
  const size = letter(u, 76, 44);
  return (
    <div role="status" data-guard-gone={costs} className="display" style={{ position: "absolute", left: stage.x + (u.maren.x - 40) * u.k, top: stage.y + (u.maren.y - 26) * u.k, transform: "translate(-50%, -50%)", zIndex: 6, pointerEvents: "none", color: LOSS, fontSize: size, fontWeight: 900, lineHeight: 1, WebkitTextStroke: `${Math.round(size * 0.2)}px var(--ink)`, paintOrder: "stroke fill", fontVariantNumeric: "tabular-nums" }}>
      {!props.still && <style>{"@keyframes pg-guard-gone { from { scale: 1.7; opacity: 0; } }"}</style>}
      <span style={{ display: "inline-block", ...(props.still ? {} : { animation: "pg-guard-gone .2s cubic-bezier(.2, 0, .3, 1)" }) }}>−{costs}</span>
    </div>
  );
}
