// The first fight shows how to play before a word is said (BUILD-WORDS W7, 2026-12-09; first-run.new.md screen 11):
// once a profile, as the first hand is dealt, a pale card rises from the hand and slides under the lit step, so both
// symbols are seen at once and match, and the card is spent into it; a second pale card goes to an enemy and his number
// drops; the waiting figure's «1», the turns until he comes in, is lit last. Only then do the pencil notes show
// (Margin.tsx), and they say what the board has just shown in one sentence each. Nothing is played: the pale
// cards are pictures of real cards in the hand, the drop is the engine's own preview of that card on that enemy, and any
// press ends the showing at once. A profile that learned the fight from the notes before the words build ("step" taught) has seen enough of it.

import type { CardSymbol } from "@yard/core";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { CARD_SYMBOL } from "../shared/theme/symbols.ts";
import { Sym } from "../shared/ui/Sym.tsx";
import { DEMO, demoOwed, notesWanted } from "../run/hub/teaching.ts";
import type { EncounterModel } from "./model.ts";
import { hpCuts } from "./targeting.ts";

/** The showing's beats, in ms from its start: card A rises, slides, lights the step, is spent; card B rises, goes, drops the number; the «1» is lit. */
export const DEMO_BEATS = { aRise: 400, aSlide: 1300, aLight: 2000, aSpent: 2400, bRise: 2800, bSlide: 3700, bDrop: 4700, bGone: 5000, wait: 6200 } as const;

export type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

type Plan = {
  /** The card that fills the step, its symbols, where it sits in the hand, where it stops, and the open step's tile. */
  readonly a: { readonly symbols: readonly CardSymbol[]; readonly from: Box; readonly rest: Box; readonly tile: Box } | null;
  /** The card that hits, where it sits, the enemy's plate and its HP now and after the card. */
  readonly b: { readonly symbols: readonly CardSymbol[]; readonly from: Box; readonly to: Box; readonly hp: Box; readonly now: number; readonly after: number } | null;
  /** The waiting figure's chip, «1» on it. */
  readonly wait: Box | null;
};

/**
 * Where the pale card stops: hung from the foot of the step's tile, no wider than it, and below any other tile there. It
 * stood on the tile, so what it matched was hidden, and on a phone, where a card is a wide tab, the next tile with it.
 */
export function underTile(card: Box, tile: Box, tiles: readonly Box[]): Box {
  const h = tile.h * 1.1;
  const w = Math.min((card.w / card.h) * h, tile.w);
  const x = tile.x + (tile.w - w) / 2;
  const foot = Math.max(tile.y + tile.h, ...tiles.filter((t) => t.x < x + w && t.x + t.w > x).map((t) => t.y + t.h));
  return { x, y: foot + 10, w, h };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const span = (t: number, from: number, to: number) => ease((t - from) / (to - from));

/** Reads the page for the showing's places, in the encounter's own pixels. */
function planOf(root: HTMLElement, m: EncounterModel, session: ReturnType<ReturnType<typeof useStore>["currentSession"]>): Plan {
  const base = root.getBoundingClientRect();
  const k = root.offsetWidth === 0 ? 1 : base.width / root.offsetWidth;
  const box = (el: Element | null): Box | null => {
    if (el === null) return null;
    const r = el.getBoundingClientRect();
    return r.width === 0 ? null : { x: (r.left - base.left) / k, y: (r.top - base.top) / k, w: r.width / k, h: r.height / k };
  };
  const tile = root.querySelector('[data-beat-state="open"] [data-step-key]:not([data-filled])');
  const accepts = new Set((tile?.querySelector("[data-accepts]")?.getAttribute("data-accepts") ?? "").split(" ").filter((x) => x !== ""));
  const faces = m.hand.map((h) => ({ uid: h.uid, face: m.faceOf(h.uid) }));
  const fits = faces.find((f) => f.face !== null && f.face.symbols.some((s) => accepts.has(s)));
  const aFrom = fits === undefined ? null : box(root.querySelector(`[data-hand-uid="${fits.uid}"]`));
  const aTile = box(tile);
  const tiles = [...root.querySelectorAll("[data-step-key]")].flatMap((e) => box(e) ?? []);
  const a = fits !== undefined && aFrom !== null && aTile !== null ? { symbols: fits.face!.symbols, from: aFrom, rest: underTile(aFrom, aTile, tiles), tile: aTile } : null;
  // The other card: the first in the hand that plays on an enemy, and what the engine says it leaves him.
  let b: Plan["b"] = null;
  for (const f of faces) {
    if (f.uid === fits?.uid || f.face === null) continue;
    const opt = m.playsOf(f.uid).find((o) => o.target !== null);
    if (opt === undefined || opt.target === null) continue;
    const after = hpCuts(session ?? null, [opt]).get(opt.target);
    const now = m.pv.enemies.find((e) => e.uid === opt.target)?.hp;
    const plate = box(root.querySelector(`[data-enemy-uid="${opt.target}"]`));
    const hp = box(root.querySelector(`[data-enemy-uid="${opt.target}"] [data-enemy-hp]`));
    const from = box(root.querySelector(`[data-hand-uid="${f.uid}"]`));
    if (after === undefined || now === undefined || after >= now || plate === null || hp === null || from === null) continue;
    b = { symbols: f.face.symbols, from, to: plate, hp, now, after };
    break;
  }
  return { a, b, wait: box(root.querySelector("[data-tell]")) };
}

/** A pale card: the card's shape in paper, its symbols on it. */
function Ghost(props: { readonly symbols: readonly CardSymbol[]; readonly at: Box; readonly scale: number; readonly opacity: number }) {
  const { at } = props;
  return (
    <div
      data-demo-card="true"
      aria-hidden="true"
      style={{
        position: "absolute",
        left: at.x,
        top: at.y,
        width: at.w,
        height: at.h,
        transform: `scale(${props.scale})`,
        transformOrigin: "50% 0",
        opacity: props.opacity,
        borderRadius: "var(--radius)",
        background: "var(--paper)",
        border: "3px dashed var(--on-paper)",
        boxShadow: "0 8px 24px color-mix(in srgb, var(--ink) 45%, transparent)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        color: "var(--on-paper)",
        pointerEvents: "none",
      }}
    >
      {props.symbols.map((s, i) => (
        <Sym key={i} name={CARD_SYMBOL[s]} size={Math.min(at.w * 0.38, (at.w * 0.8) / props.symbols.length, 48)} />
      ))}
    </div>
  );
}

export function FirstFightDemo(props: { readonly m: EncounterModel; readonly reduced: boolean }) {
  const store = useStore();
  const snap = useSnap();
  const ref = useRef<HTMLDivElement>(null);
  // Read once as the fight opens: marking it seen must not take it away halfway.
  const [owed] = useState(() => demoOwed(snap) && notesWanted() && !props.reduced);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [t, setT] = useState(0);
  const [done, setDone] = useState(false);
  // Only once the fight is the player's: not under the opening's freeze and panels, the act card or a case's name,
  // whose presses would end it before it was seen.
  const ready = owed && !done && !snap.busy && !snap.inert && snap.screen === "encounter" && props.m.live && snap.prologue === null && snap.caseName === null && snap.actCard === null && snap.beatPanel === null && snap.seam === null;
  // With motion off the showing is not drawn: it counts as seen, so the notes come at once.
  useEffect(() => {
    if (!owed && props.reduced && demoOwed(snap) && notesWanted()) store.markTaught(DEMO);
  }, []);
  // Where everything is, once the hand is dealt and the screen settled.
  useLayoutEffect(() => {
    if (!ready || plan !== null) return;
    const root = ref.current?.closest<HTMLElement>('[data-region="encounter"]') ?? null;
    if (root === null) return;
    const found = planOf(root, props.m, store.currentSession());
    setPlan(found);
    // Nothing to show (no card fits the step and none hits): seen, and the notes say it.
    if (found.a === null && found.b === null) {
      setDone(true);
      store.markTaught(DEMO);
    }
  });
  // The showing runs on the store's clock, so a frozen page holds it at a known moment and a test can step it.
  useEffect(() => {
    if (!ready || plan === null) return;
    const clock = store.clock;
    const t0 = clock.now();
    let live = true;
    const end = () => {
      if (!live) return;
      live = false;
      setDone(true);
      store.markTaught(DEMO);
    };
    clock.loop(() => {
      if (!live) return false;
      const now = clock.now() - t0;
      setT(now);
      if (now >= DEMO_BEATS.wait) {
        end();
        return false;
      }
      return true;
    });
    // Any press ends it: the player has started to play.
    const stop = () => end();
    window.addEventListener("pointerdown", stop, true);
    window.addEventListener("keydown", stop, true);
    return () => {
      live = false;
      window.removeEventListener("pointerdown", stop, true);
      window.removeEventListener("keydown", stop, true);
    };
  }, [ready, plan, store]);
  if (!owed || done) return null;
  const p = plan;
  const lift = 46;
  const aBox = (): Box | null => {
    if (p?.a == null) return null;
    const { from, rest } = p.a;
    const rise = span(t, 0, DEMO_BEATS.aRise);
    const slide = span(t, DEMO_BEATS.aRise, DEMO_BEATS.aSlide);
    return { x: lerp(from.x, rest.x, slide), y: lerp(from.y - lift * rise, rest.y, slide), w: lerp(from.w, rest.w, slide), h: lerp(from.h, rest.h, slide) };
  };
  const bBox = (): Box | null => {
    if (p?.b == null) return null;
    const { from, to } = p.b;
    const rise = span(t, DEMO_BEATS.aSpent, DEMO_BEATS.bRise);
    const slide = span(t, DEMO_BEATS.bRise, DEMO_BEATS.bSlide);
    const h = lerp(from.h, from.h * 0.6, slide);
    const w = (from.w / from.h) * h;
    const cx = lerp(from.x + from.w / 2, to.x + to.w / 2, slide);
    const cy = lerp(from.y + from.h / 2 - lift * rise, to.y - h / 2 - 8, slide);
    return { x: cx - w / 2, y: cy - h / 2, w, h };
  };
  const a = t < DEMO_BEATS.aSpent ? aBox() : null;
  const aSpent = span(t, DEMO_BEATS.aLight, DEMO_BEATS.aSpent);
  const lit = t >= DEMO_BEATS.aSlide && t < DEMO_BEATS.aSpent;
  const b = t >= DEMO_BEATS.aSpent && t < DEMO_BEATS.bGone ? bBox() : null;
  const drop = span(t, DEMO_BEATS.bSlide, DEMO_BEATS.bDrop);
  const hpShown = p?.b == null ? null : Math.round(lerp(p.b.now, p.b.after, drop));
  const waitLit = t >= DEMO_BEATS.bGone;
  return (
    <div ref={ref} data-region="demo" data-demo-t={Math.round(t)} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: "var(--z-flight)" }}>
      {p?.a != null && lit && (
        <div data-demo-lit="true" style={{ position: "absolute", left: p.a.tile.x - 4, top: p.a.tile.y - 4, width: p.a.tile.w + 8, height: p.a.tile.h + 8, borderRadius: 10, boxShadow: "0 0 0 3px var(--spot), 0 0 18px 6px color-mix(in srgb, var(--spot) 70%, transparent)" }} />
      )}
      {a !== null && p?.a != null && <Ghost symbols={p.a.symbols} at={a} scale={1 - 0.6 * aSpent} opacity={1 - aSpent} />}
      {b !== null && p?.b != null && <Ghost symbols={p.b.symbols} at={b} scale={1} opacity={1 - span(t, DEMO_BEATS.bDrop, DEMO_BEATS.bGone)} />}
      {p?.b != null && t >= DEMO_BEATS.bSlide && t < DEMO_BEATS.wait && hpShown !== null && (
        <span data-demo-hp={hpShown} className="display" style={{ position: "absolute", left: p.b.hp.x - 6, top: p.b.hp.y - 4, minWidth: p.b.hp.w + 12, height: p.b.hp.h + 8, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--paper)", color: "var(--hot)", borderRadius: 6, fontSize: p.b.hp.h * 1.05, boxShadow: "0 0 0 2px var(--hot)" }}>
          {hpShown}
        </span>
      )}
      {p?.wait != null && waitLit && (
        <div data-demo-wait="true" style={{ position: "absolute", left: p.wait.x - 6, top: p.wait.y - 6, width: p.wait.w + 12, height: p.wait.h + 12, borderRadius: 10, boxShadow: "0 0 0 3px var(--spot), 0 0 18px 6px color-mix(in srgb, var(--spot) 70%, transparent)" }} />
      )}
    </div>
  );
}
