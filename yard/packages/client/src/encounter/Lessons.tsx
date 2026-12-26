// A Hunch and the window teach themselves by showing, each once a profile, the first time the player meets it: two cards
// in the hand that would be a Hunch, or a card, Habit or relic whose words say "Hunch" or "window". Nothing is played.
// A Hunch: two pale cards go to the spend slots, their different symbols light one by one, and the wilds they make fly
// to the open step. The window: the cards on top of the draw pile rise face up, are counted, and the count goes to the
// card that reads it. The pencil note after it says it in a sentence (run/hub/Margin.tsx). Any press ends it, and one
// that comes before the thing has been named puts it off to another turn.

import type { CardSymbol, Sym as SymId } from "@yard/core";
import type { ReactNode, RefObject } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { HUNCH_SHOWN, WINDOW_SHOWN, lessonOwed, notesWanted } from "../run/hub/teaching.ts";
import { useSnap, useStore } from "../shared/app/context.tsx";
import type { Snapshot, Store } from "../shared/app/store.ts";
import { CARD_SYMBOL } from "../shared/theme/symbols.ts";
import type { SymbolName } from "../shared/theme/symbols.ts";
import { Sym } from "../shared/ui/Sym.tsx";
import { hunchPair, kindsOf } from "./hunch.ts";
import type { EncounterModel } from "./model.ts";
import { dragOf } from "./drag.ts";
import { Ghost, GLOW, boxesIn, lerpBox, playersNow, span } from "./showing.tsx";
import type { Box } from "./showing.tsx";

type Card = { readonly symbols: readonly CardSymbol[]; readonly from: Box; readonly to: Box };

/** The four symbols two sample cards show, for a card that speaks of a Hunch in a hand that cannot make one. */
const SAMPLE = [["boot", "lens"], ["key", "lips"]] as const satisfies readonly (readonly SymId[])[];

type Lesson = { readonly m: EncounterModel; readonly reduced: boolean; readonly on: RefObject<string | null> };

/** Both showings, a Hunch's first when one hand could start either. */
export function Lessons(props: { readonly m: EncounterModel; readonly reduced: boolean }) {
  const on = useRef<string | null>(null);
  return (
    <>
      <HunchLesson {...props} on={on} />
      <WindowLesson {...props} on={on} />
    </>
  );
}

type Relics = readonly { readonly relic: string; readonly text: string }[];

/** The thing in play whose words say `word`: a card in the hand, else a Habit or a relic. */
function speaker(root: HTMLElement, m: EncounterModel, relics: Relics, word: RegExp): { readonly at: Box | null } | null {
  const box = boxesIn(root);
  const card = m.hand.find((h) => word.test(m.faceOf(h.uid)?.text ?? ""));
  if (card !== undefined) return { at: box(root.querySelector(`[data-hand-uid="${card.uid}"]`)) };
  const habit = m.enc.habits.find((h) => word.test(h.text));
  if (habit !== undefined) return { at: box(root.querySelector(`[data-habit-plaque][data-card-uid="${habit.uid}"]`)) };
  const relic = relics.find((r) => word.test(r.text));
  return relic === undefined ? null : { at: box(root.querySelector(`[data-relic-id="${relic.relic}"]`)) };
}

/**
 * Whether a showing may begin: the fight waits for him, and he has begun nothing with a card. Regression (a stranger with a
 * phone, 2026-12-24): he drew a card sideways along his hand, and the window's showing came up under his finger, over his
 * health, his piles and his first cards.
 */
export const mayShow = (store: Store, snap: Snapshot, m: EncounterModel): boolean =>
  playersNow(snap, m) && m.enc.pending === null && snap.staging.spend.length === 0 && snap.selected === null && !dragOf(store).busy();

/** A showing on the store's clock, from when the fight is the player's until its last beat or a press. `on` is the showing now up: there is one at a time. */
function useShowing<P>(o: { readonly id: string; readonly on: RefObject<string | null>; readonly m: EncounterModel; readonly reduced: boolean; readonly named: number; readonly end: number; readonly plan: (root: HTMLElement, relics: Relics) => P | null }) {
  const store = useStore();
  const snap = useSnap();
  const ref = useRef<HTMLDivElement>(null);
  const [plan, setPlan] = useState<P | null>(null);
  const [t, setT] = useState(0);
  // The turn a press put it off on.
  const [off, setOff] = useState<number | null>(null);
  const owed = lessonOwed(snap, o.id) && notesWanted() && off !== o.m.enc.turn;
  useLayoutEffect(() => {
    if (!owed || !mayShow(store, snap, o.m) || plan !== null || o.on.current !== null) return;
    const root = ref.current?.closest<HTMLElement>('[data-region="encounter"]') ?? null;
    const found = root === null ? null : o.plan(root, snap.obs?.run.relics ?? []);
    if (found === null) return;
    // With motion off there is no showing: the note says it.
    if (o.reduced) store.markTaught(o.id);
    else {
      o.on.current = o.id;
      setPlan(found);
    }
  });
  useEffect(() => {
    if (plan === null) return;
    const { clock } = store;
    const t0 = clock.now();
    let live = true;
    const stop = () => {
      if (!live) return;
      live = false;
      o.on.current = null;
      if (clock.now() - t0 >= o.named) store.markTaught(o.id);
      else setOff(o.m.enc.turn);
      setPlan(null);
      setT(0);
    };
    clock.loop(() => {
      if (!live) return false;
      const now = clock.now() - t0;
      setT(now);
      if (now < o.end) return true;
      stop();
      return false;
    });
    window.addEventListener("pointerdown", stop, true);
    window.addEventListener("keydown", stop, true);
    return () => {
      live = false;
      if (o.on.current === o.id) o.on.current = null;
      window.removeEventListener("pointerdown", stop, true);
      window.removeEventListener("keydown", stop, true);
    };
  }, [plan, store]);
  return { ref, owed, plan, t };
}

/** A symbol on a lit disc. */
function Token(props: { readonly sym: SymbolName; readonly at: Box; readonly scale?: number; readonly opacity?: number }) {
  const { at } = props;
  return (
    <span style={{ position: "absolute", left: at.x, top: at.y, width: at.w, height: at.h, transform: `scale(${props.scale ?? 1})`, opacity: props.opacity ?? 1, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: "var(--spot)", color: "var(--on-spot)", boxShadow: "0 3px 10px color-mix(in srgb, var(--ink) 50%, transparent)" }}>
      <Sym name={props.sym} size={at.w * 0.66} />
    </span>
  );
}

function Lit(props: { readonly at: Box | null; readonly on: boolean }) {
  const { at } = props;
  return at === null || !props.on ? null : <div data-lesson-lit="true" style={{ position: "absolute", left: at.x - 4, top: at.y - 4, width: at.w + 8, height: at.h + 8, borderRadius: 10, boxShadow: GLOW }} />;
}

/** The thing's name in the game's own word, on paper. */
function Name(props: { readonly at: Box; readonly children: ReactNode }) {
  const { at } = props;
  return (
    <span className="display" data-lesson-name="true" style={{ position: "absolute", left: at.x + at.w / 2, top: at.y, transform: "translate(-50%, -100%)", padding: "2px 12px", borderRadius: 6, background: "var(--paper)", color: "var(--on-paper)", fontSize: Math.max(20, at.h * 0.8), lineHeight: 1.15, whiteSpace: "nowrap", boxShadow: "0 3px 10px color-mix(in srgb, var(--ink) 50%, transparent)" }}>
      {props.children}
    </span>
  );
}

const Layer = (props: { readonly name: string; readonly t: number; readonly children: ReactNode }) => (
  <div data-lesson={props.name} data-lesson-t={Math.round(props.t)} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: "var(--z-flight)" }}>
    {props.children}
  </div>
);

/** The Hunch's beats, in ms: the cards rise and slide to the slots; each kind lights; it is named, where a card of yours says the word; the wilds go to the step. */
export const HUNCH_BEATS = { rise: 400, slide: 1200, kinds: 1400, each: 280, named: 2700, wilds: 3400, land: 4300, gone: 5000 } as const;

type HunchPlan = { readonly cards: readonly Card[]; readonly kinds: readonly SymId[]; readonly wilds: number; readonly speaks: Box | null; readonly tile: Box | null; readonly row: Box };

function HunchLesson(props: Lesson) {
  const store = useStore();
  const { m } = props;
  const B = HUNCH_BEATS;
  const { ref, owed, plan: p, t } = useShowing<HunchPlan>({
    id: HUNCH_SHOWN, on: props.on, m, reduced: props.reduced, named: B.named, end: B.gone,
    plan: (root, relics) => {
      // Two of the bosses' relics end the Hunch for the run: nothing to show then.
      if (relics.some((r) => /\bHunch never\b/.test(r.text))) return null;
      const box = boxesIn(root);
      const slots = [0, 1].map((i) => box(root.querySelector(`[data-slot="${i}"]`)));
      if (slots[0] == null) return null;
      const second = slots[1] ?? { ...slots[0], x: slots[0].x + slots[0].w + 8 };
      const to = [slots[0], second];
      const pair = hunchPair(m, store.currentSession(), store.spendable());
      const says = speaker(root, m, relics, /\bHunch/);
      const hand = pair === null ? null : pair.cards.map((uid) => ({ symbols: m.faceOf(uid)!.symbols, from: box(root.querySelector(`[data-hand-uid="${uid}"]`)) }));
      const from = says?.at ?? null;
      const cards = (hand ?? SAMPLE.map((symbols) => ({ symbols, from }))).flatMap((c, i) => (c.from === null ? [] : { symbols: c.symbols, from: c.from, to: to[i]! }));
      if (cards.length < 2) return null;
      const kinds = [...(pair === null ? new Set<SymId>(SAMPLE.flat()) : kindsOf(m, pair.cards))];
      const size = Math.max(30, 40 * m.layout.u);
      const w = kinds.length * (size + 8) - 8;
      const x = Math.min(to[0]!.x + (to[1]!.x + to[1]!.w - to[0]!.x - w) / 2, m.layout.backdrop.x + m.layout.backdrop.w - w - 12);
      return { cards, kinds, wilds: pair?.wilds ?? store.game.content.tuning.hunch.wilds, speaks: from, tile: box(root.querySelector('[data-beat-state="open"] [data-step-key]:not([data-filled])')), row: { x, y: to[0]!.y - size - 14, w, h: size } };
    },
  });
  if (!owed && p === null) return null;
  if (p === null) return <span ref={ref} hidden />;
  const lift = 46 * span(t, 0, B.rise) * (1 - span(t, B.rise, B.slide));
  const fade = 1 - span(t, B.land, B.gone);
  const kindAt = (i: number): Box => ({ x: p.row.x + i * (p.row.h + 8), y: p.row.y, w: p.row.h, h: p.row.h });
  const go = span(t, B.wilds, B.land);
  const wildAt = (i: number): Box => {
    const s = p.row.h * 1.15;
    const from = { x: p.row.x + p.row.w / 2 + (i - (p.wilds - 1) / 2) * (s + 6) - s / 2, y: p.row.y, w: s, h: s };
    const to = p.tile === null ? from : { x: p.tile.x + p.tile.w / 2 + (i - (p.wilds - 1) / 2) * (s * 0.8) - s / 2, y: p.tile.y + p.tile.h / 2 - s / 2, w: s, h: s };
    return lerpBox(from, to, go);
  };
  const named = t >= B.named;
  return (
    <Layer name="hunch" t={t}>
      <Lit at={p.speaks} on={named} />
      <Lit at={p.tile} on={t >= B.land - 250} />
      {p.cards.map((c, i) => {
        const at = lerpBox(c.from, c.to, span(t, B.rise, B.slide));
        return <Ghost key={i} symbols={c.symbols} at={{ ...at, y: at.y - lift }} scale={1} opacity={fade} />;
      })}
      {p.kinds.map((k, i) => {
        const pop = span(t, B.kinds + i * B.each, B.kinds + i * B.each + 200);
        return pop === 0 ? null : <Token key={k} sym={CARD_SYMBOL[k]} at={kindAt(i)} scale={pop} opacity={1 - span(t, B.named + 200, B.wilds)} />;
      })}
      {named && p.speaks !== null && <Name at={{ ...p.row, y: p.row.y - 8 }}>HUNCH</Name>}
      {t >= B.named + 200 && Array.from({ length: p.wilds }, (_, i) => <Token key={i} sym="wild" at={wildAt(i)} scale={span(t, B.named + 200, B.wilds)} opacity={fade} />)}
    </Layer>
  );
}

/** The window's beats, in ms: the cards rise from the pile one after another; it is named; they are counted; the count goes to the card that reads it. */
export const WINDOW_BEATS = { each: 260, rise: 420, named: 1500, count: 1900, go: 2900, land: 3700, gone: 4600 } as const;

type WindowPlan = { readonly pile: Box; readonly cards: readonly { readonly symbols: readonly CardSymbol[]; readonly at: Box }[]; readonly speaks: Box | null };

function WindowLesson(props: Lesson) {
  const store = useStore();
  const { m } = props;
  const B = WINDOW_BEATS;
  const { ref, owed, plan: p, t } = useShowing<WindowPlan>({
    id: WINDOW_SHOWN, on: props.on, m, reduced: props.reduced, named: B.named, end: B.gone,
    plan: (root, relics) => {
      const box = boxesIn(root);
      const pile = box(root.querySelector('[data-pile="draw"]'));
      const says = speaker(root, m, relics, /\bwindow\b/);
      if (pile === null || says === null) return null;
      // The cards seen there now, else three a look would turn up.
      const seen = m.pv.window.slice(0, 4).map((uid) => m.faceOf(uid)?.symbols ?? []);
      const faces: readonly (readonly CardSymbol[])[] = seen.length > 0 ? seen : [["boot"], ["lens"], ["key"]];
      const w = Math.max(54, 74 * m.layout.u);
      const h = w * 1.4;
      const x = Math.max(12, pile.x);
      return { pile, speaks: says.at, cards: faces.map((symbols, i) => ({ symbols, at: { x: x + i * (w + 8), y: Math.max(12, pile.y - h - 24), w, h } })) };
    },
  });
  if (!owed && p === null) return null;
  if (p === null) return <span ref={ref} hidden />;
  const first = p.cards[0]!.at;
  const last = p.cards.at(-1)!.at;
  const row: Box = { x: first.x, y: first.y, w: last.x + last.w - first.x, h: first.h };
  const fade = 1 - span(t, B.land, B.gone);
  const counted = Math.min(p.cards.length, Math.floor((t - B.count) / B.each) + 1);
  const s = first.w * 0.6;
  const tally = (i: number): Box => ({ x: p.cards[i]!.at.x + (first.w - s) / 2, y: first.y + first.h - s / 2, w: s, h: s });
  const total = p.speaks === null ? tally(p.cards.length - 1) : lerpBox(tally(p.cards.length - 1), { x: p.speaks.x + p.speaks.w / 2 - s / 2, y: p.speaks.y + p.speaks.h * 0.35, w: s, h: s }, span(t, B.go, B.land));
  const disc = (at: Box, n: number, key: string) => (
    <span key={key} className="display" data-lesson-count={n} style={{ position: "absolute", left: at.x, top: at.y, width: at.w, height: at.h, borderRadius: "50%", background: "var(--spot)", color: "var(--on-spot)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: at.h * 0.7, opacity: fade }}>
      {n}
    </span>
  );
  return (
    <Layer name="window" t={t}>
      <Lit at={p.pile} on={t < B.go} />
      <Lit at={p.speaks} on={t >= B.go} />
      <div style={{ opacity: fade }}>
        <Lit at={row} on={t >= B.named} />
      </div>
      {p.cards.map((c, i) => {
        const up = span(t, i * B.each, i * B.each + B.rise);
        return up === 0 ? null : <Ghost key={i} symbols={c.symbols} at={lerpBox({ ...p.pile, w: c.at.w, h: c.at.h }, c.at, up)} scale={1} opacity={fade * up} />;
      })}
      {t >= B.named && (
        <Name at={{ x: row.x, y: row.y - 10, w: row.w, h: 24 }}>YOUR WINDOW</Name>
      )}
      {t >= B.count && t < B.go && Array.from({ length: Math.max(0, counted) }, (_, i) => disc(tally(i), i + 1, `n${i}`))}
      {t >= B.go && disc(total, p.cards.length, "total")}
    </Layer>
  );
}
