// The card in the air. It comes with its middle under the pointer, small once it is away from the hand, and over a place
// that takes it it lies there already: on the man's chest, under the box that stops him, under the step it goes on, in
// the slot it would fill. So he sees where it goes before he lets go, and the numbers beside it are those it would make
// (EncounterScreen). Let go anywhere else it springs back to where it was taken from. The places themselves are marked
// by what they are (AimLayer, CaseBand, AnswerSlot, SpendClip), all from one list (places.ts).

import { useLayoutEffect, useState, useSyncExternalStore } from "react";
import type { CardFaceView, CardUid } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import type { Rect } from "../shared/layout/screens.ts";
import { Card } from "../shared/ui/card/Card.tsx";
import { aimedFace } from "../shared/ui/card/words.ts";
import { paced } from "../shared/app/pace.ts";
import type { Place } from "./carry.ts";
import { AIR, CARRIED, SETTLE_MS } from "./carry.ts";
import type { DragBack, DragState } from "./drag.ts";
import { BACK_MS, dragOf, drawnRect } from "./drag.ts";
import type { Held } from "./places.ts";
import { bribeTakes } from "./answer.ts";
import { stopsHim } from "./places.ts";
import { handPlaces } from "./hand-places.ts";
import type { EncounterModel } from "./model.ts";
import type { Belongs } from "./useCarried.ts";
import { useCarried } from "./useCarried.ts";

/** Whether a card is Paired as it lies in the hand: lifted out of it, it looks as it did there. */
const paired = (m: EncounterModel, uid: number): boolean => m.hand.some((h) => h.uid === uid && h.paired);

/** On a phone the letters of the raised card it is lifted out of (PhoneHand.tsx). */
const floor = (m: EncounterModel): number | undefined => (m.layout.phone === true ? 12 : undefined);

const middle = (r: Rect): { readonly x: number; readonly y: number } => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

/** A place on the page; null outside a page. */
function drawnAt(selector: string): Rect | null {
  const el = typeof document === "undefined" ? null : document.querySelector(selector);
  return el === null ? null : drawnRect(el);
}

/** How large it lies on a man, against his height; under a box or a step, and on a phone's low slot, against its own. */
const LIES = { onHim: 0.4, most: 0.55, least: 0.32, hangs: 0.46, slot: 0.36 } as const;

/** How far what a step does as it fills hangs under it, at u = 1. */
const TAG = 30;

/** Where the card lies in the place it is over, or null: over none, or in the room, which is all round it. */
function liesAt(m: EncounterModel, h: Held, slot: number): Place | null {
  const l = m.layout;
  const { w, h: high } = l.card;
  /** Hung under what takes it, so that this is still seen, and the tag that hangs from a step too. */
  const under = (r: Rect | null, tag = 0): Place | null => {
    if (r === null) return null;
    const half = (w * LIES.hangs) / 2;
    return { x: Math.max(half + 4, Math.min(l.backdrop.w - half - 4, r.x + r.w / 2)), y: r.y + r.h + (8 + tag) * l.u + (high * LIES.hangs) / 2, k: LIES.hangs };
  };
  if (h.zone === null) return null;
  if (h.zone === "play") {
    if (h.target === null) return null;
    const i = m.pv.enemies.findIndex((e) => e.uid === h.target);
    const lying = m.lying.find((d) => d.uid === h.target);
    if (lying !== undefined) return { ...middle(lying.slot), k: LIES.least };
    const feet = l.enemyFeet[i];
    if (feet === undefined) return null;
    const tall = l.enemyDrawn[i] ?? l.figureH;
    return { x: feet.x, y: feet.y - tall * 0.5, k: Math.max(LIES.least, Math.min(LIES.most, (tall * LIES.onHim) / high)) };
  }
  if (stopsHim(h.zone)) {
    const his = `[data-answer-of="${h.target}"]${h.zone === "ahead" ? "[data-answer-later]" : ":not([data-answer-later])"}${bribeTakes(m, h.target!, h.uid) ? "[data-answer-bribe]" : ":not([data-answer-bribe])"}`;
    // Clear of the move it stops, which is seen struck out, though the box stands over it.
    const [box, move] = [drawnAt(his), drawnAt(`[data-intent-of]:has(${his})`)];
    return under(box === null || move === null ? box : { ...box, h: Math.max(box.h, move.y + move.h - box.y) });
  }
  if (h.zone === "optional") return under(drawnAt("[data-control=optional-first]"), TAG);
  if (h.step != null) return under(drawnAt(`[data-step-key="${h.step}"]`), TAG);
  const r = l.clipSlots[slot];
  if (r === undefined) return null;
  const k = Math.max(LIES.slot, Math.min(r.w / w, r.h / high));
  const at = middle(r);
  // A phone's slots stand on the page's foot, and its symbols are at the card's.
  return { x: at.x, y: Math.min(at.y, l.backdrop.h - (high * k) / 2 - 3), k };
}

/** The word for the place it lies in, by which it is known to have changed (carry.ts). */
const placeOf = (h: Held): string => `${h.zone}:${h.target ?? ""}:${h.step ?? ""}`;

/** A card springing back from where it was let go to where it was taken from. */
function Back(props: { readonly m: EncounterModel; readonly back: DragBack; readonly home: Rect; readonly reduced: boolean }) {
  const { m, back, home } = props;
  const [landed, setLanded] = useState(props.reduced);
  useLayoutEffect(() => {
    const raf = requestAnimationFrame(() => setLanded(true));
    return () => cancelAnimationFrame(raf);
  }, [back.id]);
  const face = m.faceOf(back.uid);
  if (face === null) return null;
  const { w, h } = m.layout.card;
  const from = back.drawn;
  const p = landed || from === null ? { ...middle(home), rot: 0, k: Math.min(1, home.h / h) } : { ...middle(from.r), rot: from.rot, k: from.k };
  return (
    <div data-springing={back.uid} style={{ position: "absolute", left: 0, top: 0, transform: `translate(${p.x - w / 2}px, ${p.y - h / 2}px) rotate(${p.rot}deg) scale(${p.k})`, transition: props.reduced ? undefined : `transform ${paced(BACK_MS)}ms cubic-bezier(.2, 1.3, .4, 1)`, zIndex: "var(--z-flight)", pointerEvents: "none" }}>
      <Card face={face} act={m.act} w={w} h={h} trueSize typeWord={false} paired={paired(m, back.uid)} textFloor={floor(m)} />
    </div>
  );
}

/** The card in the air, or lying in the place it is over. The page is drawn again only as the place changes (useCarried.ts). */
function Carried(props: { readonly m: EncounterModel; readonly d: DragState; readonly face: CardFaceView; readonly lies: Place | null }) {
  const drag = dragOf(useStore());
  const { m, d, lies } = props;
  const { w, h } = m.layout.card;
  const belongs = (): Belongs => {
    if (lies !== null) return { to: lies, where: placeOf(d), slide: paced(SETTLE_MS) };
    const p = drag.get() ?? d;
    const { hand, u } = m.layout;
    const over = p.y > hand.y - 12 * u && p.x > hand.x - 12 * u && p.x < hand.x + hand.w + 12 * u;
    return { to: { x: p.x, y: p.y, k: over ? CARRIED.k : CARRIED.away }, where: over ? AIR.hand : AIR.away, slide: paced(CARRIED.ms) };
  };
  const box = useCarried(m.layout.card, d.took, belongs, (s) => void (drag.drawn = { r: { x: s.x - (w * s.k) / 2, y: s.y - (h * s.k) / 2, w: w * s.k, h: h * s.k }, rot: s.lean, k: s.k }));
  return (
    <div ref={box} data-dragged={d.uid} data-lies={props.lies === null ? undefined : placeOf(d)} style={{ position: "absolute", left: 0, top: 0, boxShadow: "var(--shadow-hard)", borderRadius: "var(--radius-card)" }}>
      <Card face={props.face} act={m.act} w={w} h={h} trueSize typeWord={false} paired={paired(m, d.uid)} textFloor={floor(m)} />
    </div>
  );
}

/** A raised card stays up in his hand, and lies in the place the mouse points at as one carried there does: a press puts it there. */
function Lying(props: { readonly m: EncounterModel; readonly held: Held; readonly lies: Place }) {
  const { m, held, lies } = props;
  const { w, h } = m.layout.card;
  const face = aimedFace(m.faceOf(held.uid), held.zone === "play" ? held.target : null);
  return face === null ? null : (
    <div data-lying={held.uid} data-lies={placeOf(held)} style={{ position: "absolute", left: 0, top: 0, transform: `translate(${lies.x - w / 2}px, ${lies.y - h / 2}px) scale(${lies.k})`, pointerEvents: "none", zIndex: "var(--z-flight)", boxShadow: "var(--shadow-hard)", borderRadius: "var(--radius-card)" }}>
      <Card face={face} act={m.act} w={w} h={h} trueSize typeWord={false} paired={paired(m, held.uid)} textFloor={floor(m)} />
    </div>
  );
}

export function DragLayer(props: { readonly m: EncounterModel; readonly reduced: boolean }) {
  const store = useStore();
  const snap = useSnap();
  const drag = dragOf(store);
  const d = useSyncExternalStore(drag.subscribe, drag.get, drag.get);
  const back = useSyncExternalStore(drag.subscribe, drag.getBack, drag.getBack);
  const over = useSyncExternalStore(drag.subscribe, drag.getOver, drag.getOver);
  const { m } = props;
  const slotOf = (uid: CardUid): number => ((i) => (i < 0 ? snap.staging.spend.length : i))(snap.staging.spend.indexOf(uid));
  if (d === null) {
    if (back === null) {
      const lies = over === null || over.uid !== snap.selected ? null : liesAt(m, over, slotOf(over.uid));
      return lies === null ? null : <Lying m={m} held={over!} lies={lies} />;
    }
    const home = back.from === "hand" ? handPlaces(store).of(m).get(back.uid) : m.layout.clipSlots[slotOf(back.uid)];
    return <Back key={back.id} m={m} back={back} home={home ?? back.home} reduced={props.reduced} />;
  }
  const face = aimedFace(m.faceOf(d.uid), d.zone === "play" ? d.target : null);
  return (
    <div data-region="drag" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: "var(--z-flight)" }}>
      {face !== null && <Carried key={d.uid} m={m} d={d} face={face} lies={liesAt(m, d, slotOf(d.uid))} />}
    </div>
  );
}
