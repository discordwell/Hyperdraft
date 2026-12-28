// A card as it is played: let go of over the sea, or sent from where it stands in the hand, it draws in to a light and
// goes to the pile it will lie in; a Power goes into Pip's lantern, and a card that burns goes up where it was. It went
// out between one frame and the next (filmed 2026-12-23).

import type { CSSProperties } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import type { GameEvent } from "../../../packages/core/src/index.ts";
import type { Beat, Block, Cue, Rect } from "../../../packages/shell/src/game.ts";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { designPoint, designRect } from "../../../packages/shell/src/ui/drag.ts";
import { TAKEN_MS } from "./pace.ts";
import { Rest, restFace } from "./phone/hand.tsx";
import { leavesAt } from "./rises.tsx";
import { helpsOf } from "./skin/light.ts";
import type { HandCard } from "./table.tsx";
import { beakOf } from "./outcome.tsx";
import { HAND_WORDS, enemyId, faceOf } from "./table.tsx";

export type PlayedCard = { readonly uid: number; readonly to: "discard" | "exhausted" | "habits" | "draw" | "taken"; /** The thief that takes it. */ readonly by?: string; /** How many cards of the hand it helps: a light leaves it for each (rises.tsx). */ readonly helps?: number };

const flat = (x: GameEvent | Block<GameEvent>): GameEvent[] => ("children" in x ? x.children.flatMap(flat) : [x]);
const LIES: Readonly<Record<string, PlayedCard["to"]>> = { exhausted: "exhausted", habits: "habits", unseen: "draw", window: "draw" };

/** The card a play of the step begins with, and where it will lie, or the one a thief takes, or the Sexton; `before` for any other cue. `beats`: what the stage shows for the cue. */
export function playedBy(cue: Cue<GameEvent>, before: PlayedCard | null, beats: readonly Beat[] = []): PlayedCard | null {
  if (cue.t === "event" && cue.event.e === "mech" && cue.event.by === "foes" && cue.event.about?.card !== undefined && cue.event.about.foe !== undefined) {
    if (cue.event.ev === "steals") return { uid: cue.event.about.card as number, to: "taken", by: beakOf(enemyId(cue.event.about.foe)) };
    if (cue.event.ev === "buries") return { uid: cue.event.about.card as number, to: "taken" };
  }
  if (cue.t !== "block" || cue.edge !== "start" || cue.block.block !== "play") return before;
  const moved = flat(cue.block).filter((e) => e.e === "cardMoved"), up = moved.find((e) => e.to === "resolving" && e.from === "hand");
  if (up === undefined) return before;
  const down = moved.find((e) => e.card === up.card && e.from === "resolving");
  const helps = Math.max(0, ...beats.map((b) => (b.beat === "own" ? helpsOf(b.move) : 0)));
  return { uid: up.card as number, to: LIES[down?.to ?? "discard"] ?? "discard", ...(helps > 0 ? { helps } : {}) };
}

/** How long it takes, at the plain speed: over before the next can be played. */
const GOES_MS = 460, BURNS_MS = 620;
/** How long one that helped others lies there after its last light has left it, and is then on its way. */
const LIES_MS = 90, LEAVES_MS = 300;
/** It is gone from where it was let go of before the blow it sends lands there. */
const AWAY = "cubic-bezier(0.35, 0.2, 0.3, 1)";
/** How far a press moves before it is a drag, and how long after it is let go a play is that drag's. */
const DRAGS = 12, JUST = 500;

/** Where a card was last let go of, in the page's px, or null for one that was sent by a press. */
export function useDrop(): () => { readonly x: number; readonly y: number } | null {
  const last = useRef<{ x: number; y: number; at: number; from: { x: number; y: number } | null }>({ x: 0, y: 0, at: -1e9, from: null });
  useLayoutEffect(() => {
    const down = (e: PointerEvent) => { last.current.from = e.target instanceof Element && e.target.closest('[data-zone="hand"]') !== null ? { x: e.clientX, y: e.clientY } : null; };
    const up = (e: PointerEvent) => {
      const { from } = last.current;
      if (from !== null && Math.hypot(e.clientX - from.x, e.clientY - from.y) > DRAGS) last.current = { x: e.clientX, y: e.clientY, at: performance.now(), from: null };
    };
    window.addEventListener("pointerdown", down, true);
    window.addEventListener("pointerup", up, true);
    return () => {
      window.removeEventListener("pointerdown", down, true);
      window.removeEventListener("pointerup", up, true);
    };
  }, []);
  return () => (performance.now() - last.current.at < JUST ? designPoint(last.current.x, last.current.y) : null);
}

/** A card of the hand where it stands, saying what it says there. */
export type Stand = { readonly held: HandCard; readonly at: Rect; /** Played from there, it leaves 1 energy. */ readonly one: boolean };
/** Where each card of a hand stands, by its uid: the `i`th in the `i`th place, of a hand laid from `x`, `y`. */
export const standsOf = (hand: readonly HandCard[], places: readonly Rect[], { x, y }: { readonly x: number; readonly y: number }, one: (held: HandCard) => boolean = () => false): ReadonlyMap<number, Stand> =>
  new Map(hand.map((held, i) => [held.uid, { held, one: one(held), at: { x: x + places[i]!.x, y: y + places[i]!.y, w: places[i]!.w, h: places[i]!.h } }]));

type At = { readonly x: number; readonly y: number };
type Flight = { readonly n: number; readonly card: PlayedCard; readonly from: Rect; readonly held: HandCard; readonly one: boolean; /** It was let go of, not sent from the hand. */ readonly drawn: boolean };

type Stood = { readonly feet: At; readonly height: number };
/** The open sea between Pip and the first of the foes, over Pip's head. */
export const clearOf = (pip: Stood, foes: readonly Stood[]): At => ({ x: (pip.feet.x + Math.min(...foes.map((f) => f.feet.x), 3 * pip.feet.x)) / 2, y: pip.feet.y - 0.95 * pip.height });

/** Where the middle of a played card lies for a moment, of one that stood at `from` in the hand and was let go of at `drop`, if it was: past Pip's half of the sea it would lie on whom it strikes, and one sent by a press comes up out of the hand. */
export const liesAt = (from: Rect, drop: At | null, clear: At): At => (drop === null ? { x: from.x + from.w / 2, y: from.y + from.h * 0.1 } : drop.x > clear.x ? clear : drop);

/** `clear`: open sea, where a card let go of over a foe burns: what it does there is not seen through it. `stands`: where each card of the hand stands now, and its face there, which it keeps: let go of, "Deal 20 damage." read "Deal 4 damage, 3 more for each energy left." (filmed 2026-12-23). `lamp`: Pip's lantern. `pace`: 0 for no moves (pace.ts). */
export function Played(props: { readonly played: PlayedCard | null; readonly stands: ReadonlyMap<number, Stand>; readonly lamp: At; readonly clear: At; readonly pace: number; readonly small?: boolean }) {
  const { played, pace } = props;
  const stood = useRef(new Map<number, Stand>()), last = useRef<PlayedCard | null>(null), made = useRef(0);
  const [flights, set] = useState<readonly Flight[]>([]);
  const dropped = useDrop();
  useLayoutEffect(() => {
    if (played !== last.current) {
      last.current = played;
      const from = played === null ? undefined : stood.current.get(played.uid);
      if (played !== null && from !== undefined && pace > 0) {
        const drop = played.to === "taken" ? null : dropped(), { held, at, one } = from;
        set((all) => [...all, { n: ++made.current, card: played, held, one, drawn: drop !== null, from: drop === null ? at : { ...at, x: drop.x - at.w / 2, y: drop.y - at.h / 2 } }]);
      }
    }
    for (const [uid, r] of props.stands) stood.current.set(uid, r);
  });
  return flights.map((f) => <Flying key={f.n} {...f} lamp={props.lamp} clear={props.clear} pace={pace} small={props.small === true} onOver={() => set((all) => all.filter((x) => x.n !== f.n))} />);
}

function Flying({ card, from, held, one, drawn, lamp, clear, pace, small, onOver }: Flight & { readonly lamp: At; readonly clear: At; readonly pace: number; readonly small: boolean; readonly onOver: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (el === null || typeof el.animate !== "function") return onOver();
    const zone = (name: string) => designRect(document.querySelector(`[data-region="fight"] [data-zone="${name}"]`));
    const burns = card.to === "exhausted", stolen = card.to === "taken", pile = card.to === "habits" ? null : zone(card.by ?? card.to), lay = stolen ? zone("discard") : null;
    if (stolen && (pile === null || lay === null)) return onOver();
    const to = pile === null || pile.w === 0 ? lamp : { x: pile.x + pile.w / 2, y: pile.y + pile.h / 2 };
    const x = to.x - from.x - from.w / 2, y = to.y - from.y - from.h / 2, k = Math.min(1, 26 / from.w);
    const out = lay === null ? { x: 0, y: 0 } : { x: lay.x + lay.w / 2 - from.x - from.w / 2, y: lay.y + lay.h / 2 - from.y - from.h / 2 };
    const mid = { x: from.x + from.w / 2, y: from.y + from.h / 2 }, lies = liesAt(from, drawn ? mid : null, clear), onThem = lies === clear, there = `${lies.x - mid.x}px ${lies.y - mid.y}px`, aside = onThem ? there : "0 0";
    const helps = stolen ? 0 : card.helps ?? 0, last = helps === 0 ? 0 : leavesAt(helps - 1, helps) + LIES_MS, all = stolen ? TAKEN_MS : helps > 0 ? Math.max(burns ? BURNS_MS : 0, last + LEAVES_MS) : burns ? BURNS_MS : GOES_MS;
    const moves: Keyframe[] = stolen
      ? [
          { translate: `${out.x}px ${out.y}px`, scale: k, opacity: 0.4, easing: "cubic-bezier(0.3, 0.7, 0.5, 1)" },
          { translate: `${out.x + (x - out.x) * 0.42}px ${out.y + (y - out.y) * 0.8}px`, scale: 0.62, opacity: 1, offset: 0.5, easing: "cubic-bezier(0.5, 0, 0.7, 0.8)" },
          { translate: `${x}px ${y}px`, scale: pile!.w / from.w, opacity: 1 },
        ]
      : helps > 0
      ? [
          { translate: "0 0", scale: 1, opacity: 1, filter: "brightness(1)", easing: AWAY },
          { translate: there, scale: 0.56, opacity: 1, filter: "brightness(1.05)", offset: 100 / all },
          { translate: there, scale: 0.56, opacity: 1, filter: "brightness(1.05)", offset: last / all, easing: "cubic-bezier(0.5, 0, 0.7, 0.8)" },
          burns ? { translate: there, scale: 0.5, opacity: 1, filter: "brightness(1.1)" } : { translate: `${x}px ${y}px`, scale: k, opacity: 0.9, filter: "brightness(1.2) saturate(1.3)" },
        ]
      : burns
      ? [{ translate: "0 0", scale: 1, filter: "brightness(1)", easing: AWAY }, { translate: aside, scale: onThem ? 0.6 : 1.04, filter: "brightness(1.5) saturate(1.3)", offset: 0.2 }, { translate: aside, scale: onThem ? 0.56 : 0.98, filter: "brightness(1.1)", offset: 1 }]
      : [
          { translate: "0 0", scale: 1, opacity: 1, filter: "brightness(1)", easing: AWAY },
          { translate: `${x * 0.6}px ${y * 0.5 - 30}px`, scale: 0.26, opacity: 1, filter: "brightness(1.25) saturate(1.2)", offset: 0.32, easing: "cubic-bezier(0.3, 0.4, 0.5, 1)" },
          { translate: `${x}px ${y}px`, scale: k, opacity: 0.9, filter: "brightness(1.2) saturate(1.3)" },
        ];
    const run = el.animate(moves, { duration: all * pace, fill: "both" });
    // It jumps as each light leaves it, the last time the highest.
    for (let i = 0; i < helps; i++) el.firstElementChild?.animate([{ scale: 1 }, { scale: i === helps - 1 ? 1.45 : 1.28, filter: "brightness(1.12)", offset: 0.35 }, { scale: 1 }], { duration: 170 * pace, delay: Math.max(0, leavesAt(i, helps) - 30) * pace, easing: "ease-out" });
    let over = false;
    void run.finished.then(() => { if (!over) onOver(); }, () => {});
    return () => { over = true; };
  }, []);
  const { w, h } = from;
  // Only its flight shows it: a frame drawn without the flight had the whole card over the foe again (from film, 2026-12-24).
  return (
    <div ref={box} aria-hidden="true" className="played" data-burns={card.to === "exhausted" ? "" : undefined} style={{ position: "absolute", left: from.x, top: from.y, width: w, height: h, zIndex: "var(--z-flight)", pointerEvents: "none", scale: 0, "--burns": `${BURNS_MS * pace}ms` } as CSSProperties}>
      {small ? <div className="ph-slot" style={{ inset: 0 }}><Card face={restFace(held)} w={w} h={h} zone="played" kindWord={false} spine /><Rest card={held} width={w} live one={one} /></div> : <Card face={faceOf(held)} w={w} h={h} zone="played" kindWord={false} textLeast={HAND_WORDS.least} nameLeast={HAND_WORDS.least} wordsFirst />}
    </div>
  );
}
