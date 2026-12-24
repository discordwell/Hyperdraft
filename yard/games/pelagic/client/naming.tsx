// A follower that names one of the others as it joins (Cleaner Shrimp, Black Swallower, Sixgill Shark): let go on the open
// water it is not back in the hand, it swims from there to the place it will have and waits, pale, till she presses the one
// she means (the lead, 2026-12-23: "waits on the water till she names which other one"). Those it may name are ringed, and
// the rings come and go; the one she presses answers. The card is the hand's all that while (packages/shell/src/ui/hand):
// it lies dimmed in its place, and a press on it or on the one that waits takes it back.

import { useEffect, useLayoutEffect, useRef } from "react";
import type { Rect, Settings } from "../../../packages/shell/src/game.ts";
import { handNow } from "../../../packages/shell/src/ui/hand/now.ts";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { designRect } from "../../../packages/shell/src/ui/drag.ts";
import { plateOf } from "../mechanics/fall/observe.ts";
import type { AskOf } from "../mechanics/types.ts";
import { figureOf } from "../skin/roster.ts";
import type { Board, Ghost } from "./board/board.ts";
import { live } from "./board/live.ts";
import type { Measure, Pt } from "./board/measure.ts";
import { fishSize, ghostsAt } from "./board/stand.ts";
import type { CardHeld } from "./hand.tsx";
import { RING_COMES } from "./hand.tsx";
import { called } from "./meant.ts";
import { Said, comesMs, goesMs, landed, saidRoom } from "./offered.tsx";
import { paceOf } from "./pace.ts";
import { eitherWay, namesOf } from "./play.ts";
import type { TurnView } from "./shape.tsx";
import { DROP } from "./shape.tsx";
import { offerOf } from "./turn.tsx";

/** What it asks for, over the one that waits. */
const WHICH: Readonly<Record<AskOf, string>> = { foe: "WHICH FOE?", kin: "WHICH SMALL ONE?", mine: "WHICH FOLLOWER?", any: "WHICH ONE?", spent: "WHICH CARD?", hand: "WHICH CARD?", sources: "WHICH SOURCE?", home: "WHICH CARD?", place: "WHICH PLACE?" };

/** The card that is up is a follower that has still to be told whom it means. */
export const waits = (card: CardHeld | null): card is CardHeld => card !== null && card.now.by === "up" && card.view.kind === "follower" && card.view.body !== null && card.view.asks !== null && card.view.places.length === 0 && namesOf(card.view).length > 0 && !card.plays.at.has(DROP.stage);

const slotOf = (uid: number): Element | null => (typeof document === "undefined" ? null : document.querySelector(`[data-hand-card="${uid}"]`));

/** The one that waits, as a pale shape of the board's: from where its card was let go, or up out of the hand where it was pressed there. */
export function useWaiter(card: CardHeld | null, name: string | null, stage: Rect | null, k: number, settings: Pick<Settings, "motion" | "speed">): Ghost | null {
  const from = useRef<{ readonly uid: number; readonly at: Pt } | null>(null);
  if (!waits(card) || name === null || stage === null) {
    from.current = null;
    // Held over an empty place it would wait in, it is seen there.
    if (card === null || name === null || card.seat === null || card.view.body === null) return null;
    // Whole or young is asked once it is let go there (ways.tsx): it is seen, and no number says which.
    return card.waits.length > 0 ? paleOf(card, card.view.body, name) : eitherWay(card.plays) && card.now.marked.length === 0 ? { ...paleOf(card, card.view.body, name), bare: true } : null;
  }
  const { uid } = card.now;
  if (from.current?.uid !== uid) {
    const slot = designRect(slotOf(uid));
    from.current = { uid, at: live.scene?.enterFrom ?? { x: (slot.x + slot.w / 2 - stage.x) / k, y: stage.h / k + 60 } };
  }
  return { ...paleOf(card, card.view.body!, name), from: { ...from.current.at, ms: comesMs(paceOf(settings)) } };
}
const paleOf = (card: CardHeld, body: NonNullable<CardHeld["view"]["body"]>, name: string): Ghost => ({ id: -1, card: card.view.card, name: called(card.view), art: figureOf("follower", name), plate: plateOf(body.printed, body.now, 0), goes: false, late: false, sleeps: false });

/** The board with the one that waits on it. Over one it may name, the board has it already, with what comes of that. */
export const withWaiter = (b: Board, waiter: Ghost | null): Board => (waiter === null || b.ghosts.some((g) => !g.late && g.art === waiter.art) ? b : { ...b, ghosts: [waiter, ...b.ghosts] });

/** Of a card that trades one of hers against the hunt (Trade Teeth), held over nobody yet: each it may go to shows what it alone would have, and every strike that would come for less is lit. */
export function withOffer(b: Board, card: CardHeld | null, t: TurnView | null): Board {
  if (card === null || t === null || !card.view.trades || card.key !== null) return b;
  const offer = offerOf(t, new Map(card.view.aims.followers.flatMap((id) => { const key = card.plays.at.get(DROP.follower(id)); return key === undefined ? [] : [[id, key] as const]; })));
  if (offer === null) return b;
  return {
    ...b,
    fish: b.fish.map((f) => { const body = offer.bodies.get(f.id); return body === undefined ? f : { ...f, then: plateOf(f.view.printed, body, 0) }; }),
    lanes: b.lanes.map((l) => (offer.less.has(l.ref) ? { ...l, less: true } : l)),
  };
}

type Ring = { readonly css: string; readonly lit: boolean };
const RINGS = "[data-spot][data-control=aim-at],[data-spot][data-control=mark],[data-play-ring]";

/** What is asked over the one that waits; the rings, as they come and as they go; and its card, dimmed in the hand. */
export function Asked(props: { readonly card: CardHeld | null; readonly board: Board; readonly stage: Rect; readonly u: Measure; readonly phone: boolean; readonly settings: Pick<Settings, "motion" | "speed">; readonly onBack: () => void }) {
  const { card, board, stage, u, phone } = props;
  const pace = paceOf(props.settings);
  const waiting = waits(card) ? card : null;
  const ghost = waiting === null ? undefined : board.ghosts.find((g) => !g.late && !g.goes);
  const at = ghost === undefined ? undefined : ghostsAt(board, live.spots, u).get(ghost.id);
  const uid = waiting?.now.uid ?? null;

  // It joins from where it waits, whoever is pressed.
  useLayoutEffect(() => {
    if (uid !== null && at !== undefined && live.scene !== null) live.scene.enterFrom = { ...at, uid };
  });
  useEffect(() => {
    if (uid === null) return;
    const timer = setTimeout(() => landed("shows"), comesMs(pace));
    return () => {
      clearTimeout(timer);
      // Put back: the next that comes is not from here.
      setTimeout(() => handNow.get()?.uid !== uid && slotOf(uid) !== null && live.scene !== null && (live.scene.enterFrom = null), 0);
    };
  }, [uid]);

  useRings(card, pace);
  if (waiting === null || ghost === undefined || at === undefined) return null;
  const words = WHICH[waiting.view.asks!.of];
  const size = fishSize(ghost);
  const half = words.length * 5.4 + 16;
  return (
    <>
      <style>{`[data-where-it-goes]{visibility:hidden}[data-hand-card="${uid}"]${phone ? "" : ":not(:hover)"}{opacity:.5}`}</style>
      <UiButton control="wait-back" label={`Take ${called(waiting.view)} back`} onClick={props.onBack} style={{ position: "absolute", left: stage.x + (at.x - size.w / 2) * u.k, top: stage.y + (at.y - size.h / 2) * u.k, width: size.w * u.k, height: size.h * u.k, minWidth: 0, minHeight: 0, padding: 0, background: "transparent", border: "none", boxShadow: "none", zIndex: 1 }}>{null}</UiButton>
      {/* On a phone the card itself lies open beside it and says so, and there is no room over its head. */}
      {!phone && <Said x={Math.max(stage.x + half + 6, stage.x + at.x * u.k)} y={stage.y + (at.y - size.h / 2) * u.k - saidRoom(phone)} phone={phone} pace={pace}>{words}</Said>}
    </>
  );
}

/** The rings round what a held card may name come in from a little outside, and go as it is put down; the one pressed goes out wide. */
function useRings(card: CardHeld | null, pace: number): void {
  const kept = useRef<readonly Ring[]>([]);
  useLayoutEffect(() => {
    if (typeof document === "undefined") return;
    const had = kept.current;
    kept.current = card === null ? [] : [...document.querySelectorAll<HTMLElement>(RINGS)].map((el) => ({ css: el.style.cssText, lit: card.now.over !== null && (el.dataset["spot"] ?? el.dataset["playRing"]) === card.now.over }));
    const layer = document.querySelector("[data-region=fight]");
    if (card !== null || had.length === 0 || pace === 0 || layer === null) return;
    for (const r of had) {
      const el = document.createElement("i");
      el.style.cssText = `${r.css};animation:none;pointer-events:none;background:none;box-sizing:border-box;z-index:2`;
      el.dataset["ringGoes"] = "";
      layer.append(el);
      const go = el.animate(r.lit ? [{ scale: "1", opacity: 1 }, { scale: "1.28", opacity: 0 }] : [{ opacity: 0.9 }, { opacity: 0 }], { duration: goesMs(pace) * (r.lit ? 1.4 : 0.6), easing: "ease-out", fill: "both" });
      go.onfinish = go.oncancel = () => el.remove();
    }
  });
}

export const RingsCome = (props: { readonly settings: Pick<Settings, "motion" | "speed"> }) => {
  const pace = paceOf(props.settings);
  return pace === 0 ? null : <style>{`@keyframes ${RING_COMES}{from{opacity:.2;scale:1.16}}@keyframes pg-pale{from{opacity:0}}:root{--pg-ring:${goesMs(pace)}ms}[data-named]>button{animation:${RING_COMES} ${goesMs(pace)}ms ease-out}`}</style>;
};
