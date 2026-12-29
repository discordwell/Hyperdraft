// The fight's page: the landing (../fight/board.tsx), the hand under it, and END TURN, which says what your health will be
// before it is pressed. While a card is held or a rung pointed at, both show the turn with it done.

import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { MouseEvent, PointerEvent, ReactNode } from "react";
import type { Rect, Size } from "../../../packages/shell/src/game.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { Hand, placeLook } from "../../../packages/shell/src/ui/hand/Hand.tsx";
import { layHand } from "../../../packages/shell/src/ui/hand/lay.ts";
import { type HandNow, useHandNow } from "../../../packages/shell/src/ui/hand/now.ts";
import { type HandCard, TABLE } from "../../../packages/shell/src/ui/hand/plays.ts";
import { tips, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { termPage } from "../../../packages/shell/src/wiki/terms.ts";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { Board, type Gold, HELD, endsOf, goldAt, placesOf, playOf, sendsHome, tried } from "../fight/board.tsx";
import type { Observation } from "../../../packages/run/src/index.ts";
import type { Mine } from "../content/index.ts";
import { ENDS, helpers, lit, over, people, signOf, slope } from "../fight/beam.ts";
import type { Body, End, Shown } from "../fight/beam.ts";
import type { Fight } from "../fight/door.ts";
import { CAGE } from "../fight/foes.ts";
import { type Means, meansOf } from "../fight/means.ts";
import { BREATH, cardOf, costNow, door, nowOf, faceDoes, seatsOf, whyNot } from "../fight/door.ts";
import { setsDown } from "../fight/times.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { pageTakenBy } from "../../../packages/shell/src/app/keys.ts";
import { drags } from "../../../packages/shell/src/ui/drag.ts";
import { wiki } from "../../../packages/shell/src/wiki/store.ts";
import { Stairs } from "../fight/lift.tsx";
import { FIGHT, endsAt, pitched, placed } from "./engine.ts";
import { Key } from "./key.tsx";
import { BAR_READS, PHONE_BAR, freeOfBar, onPage, phoneFight } from "./phone.ts";
import { Rungs } from "./rungs.tsx";
import { HUE, INK } from "./skin.tsx";
import { pointsAt } from "./lesson.ts";
import { leavesOff } from "./music.ts";
import type { Props } from "./parts.tsx";
import { BAR_H, Bar, Behind, faceOf, key, landingNow, uidOf, useWhole } from "./parts.tsx";

/**
 * What takes the key in the hand: a gold board under it and light rising from it, more of it while the key is there, and a house on the board where somebody goes home by it.
 * The shell's dashed frame round a whole person went through the number beside him.
 */
const Lit = ({ gold, k, on, wide, home }: { readonly gold: Gold; readonly k: number; readonly on: boolean; readonly wide: boolean; readonly home: boolean }) => {
  const w = gold.w * k, up = wide ? 34 * k : 96 * k;
  return (
    <span data-gold="" style={{ position: "absolute", left: gold.x * k - w / 2, top: gold.y * k - 2, width: w, height: 6, borderRadius: 3, background: "var(--focus)", transform: `rotate(${gold.turn}deg)` }}>
      <span style={{ position: "absolute", left: 0, right: 0, bottom: 6, height: up, opacity: on ? 1 : 0.5, background: wide ? "linear-gradient(0deg, var(--focus), transparent)" : `radial-gradient(ellipse ${on ? "48% 90%" : "46% 60%"} at 50% 100%, var(--focus), transparent)` }} />
      {home && <span data-sends="" style={{ position: "absolute", left: "50%", top: 8, transform: "translateX(-50%)", display: "grid", placeItems: "center", width: 28, height: 28, borderRadius: 14, background: "var(--focus)", color: INK.lacquer, border: `2px solid ${INK.lacquer}` }}><Glyph name="home" size={18} /></span>}
    </span>
  );
};

const HAND = { h: 250, w: 186, whole: 140, gap: 3 } as const;
/** A key pointed at, whole and larger: its words are read there. */
const RAISED = { w: 226, h: 304 } as const;
/** The room at the ends of the hand's row: the piles at its left, UNDO with END TURN at its right. A full hand comes out of the middle and up to the piles. */
const PILES = 120, SIDE = 284;
/** With what fills the lift or the cage on it END TURN is wider, and UNDO beside it lay under the seventh key (a stranger, 12-24). */
const LIFT = { piles: 100, side: 304 } as const;
const rowAt = (n: number, w: number, { piles, side }: { readonly piles: number; readonly side: number }): { readonly x: number; readonly w: number } => {
  const x = Math.max(piles, Math.min(side, w - side - n * (HAND.w + HAND.gap)));
  return { x, w: w - side - x };
};
/** The widest a covered key is in a phone's hand. */
const LOW_W = 88;
/** How far along a key it was taken, 0 to 1. */
const share = (at: number, of: number): number => (of === 0 ? 0.5 : Math.min(1, Math.max(0, at / of)));
/**
 * END TURN is as wide as the longest it says, so that it and UNDO beside it stand still under the hand: at the lift it grew with each count, lay where UNDO had
 * been, and a press meant to take a throw back ended the turn for five rungs (a stranger, 12-24).
 */
const END_W = 176, END_H = { plain: 72, lift: 100 } as const;

/** In the lift's fight END TURN says how full it is, before what the turn costs: that is what wins there. */
const Fills = ({ f, goes, size }: { readonly f: Fight; /** It goes down as the turn ends, or has gone already. */ readonly goes: boolean; readonly size: number }) => <span data-fills={`${lit(f)}/${signOf(f)}`} style={{ display: "inline-flex", alignItems: "center", gap: 3, padding: "0 5px", borderRadius: 5, background: goes ? INK.lamp : undefined, color: !goes && lit(f) > signOf(f) ? "var(--hot)" : undefined }}><svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true"><path d="M2 2h16v16H2zM10 2v16" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinejoin="round" /></svg>{goes ? <Glyph name="down" size={size - 3} /> : `${lit(f)}/${signOf(f)}`}</span>;

/** And by the cage how many squares will be lit when the turn has ended. */
const Steps = ({ f, end, size }: { readonly f: Fight; readonly end: Fight; readonly size: number }) => <span data-fills={`${end.cage!.lit}/${CAGE.squares}`} style={{ display: "inline-flex", alignItems: "center", gap: 3, padding: "0 5px", borderRadius: 5, color: INK.lacquer, background: end.cage!.lit > f.cage!.lit ? INK.lamp : undefined }}><Stairs size={size} />{`${end.cage!.lit}/${CAGE.squares}`}</span>;

function Counter(props: { readonly glyph: string; readonly n: string; readonly title: string; readonly line: string; readonly open?: () => void; readonly control?: string; readonly zone?: string; readonly at?: Rect | undefined }) {
  const tip = useTip({ title: props.title, line: props.line });
  const { at } = props;
  const look = { display: "inline-flex", alignItems: "center", gap: at === undefined ? 8 : 4, fontSize: at === undefined ? "var(--fs-xl)" : 16 } as const;
  const says = <><Glyph name={props.glyph} size={at === undefined ? 26 : 19} />{props.n}</>;
  return props.open === undefined ? <span {...tip} role="img" aria-label={`${props.title} ${props.n}`} className="display" style={look}>{says}</span> : <button type="button" {...tip} data-control={props.control} data-zone={props.zone} aria-label={`${props.title} ${props.n}`} className="display" onClick={props.open} style={{ ...look, padding: "0 10px", minHeight: 40, ...(at === undefined ? {} : { position: "absolute", left: at.x, top: at.y, width: at.w, height: at.h, minWidth: 0, padding: 0, justifyContent: "center" }) }}>{says}</button>;
}

/** What the keys of the hand lie in: the piano's own front, as on every other page (front.tsx), its board, the red felt under it, and the bed. */
const Bed = ({ top, phone }: { readonly top: number; readonly phone: boolean }) => (
  <div aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top, bottom: 0, pointerEvents: "none", background: `linear-gradient(180deg, #34323c 0, ${INK.lacquer} 22px, #221f29 60%, ${INK.lacquer} 100%)`, borderTop: "3px solid #4a4852", boxShadow: "0 -10px 24px -8px rgba(23,22,27,.55)" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: phone ? 2 : 34, height: phone ? 3 : 5, background: INK.rust }} />
  </div>
);

/**
 * A key raised to be read on a phone: over the row, whole and large, and beside what it can go to. While a finger slides along the hand it
 * lets everything through; once it is up a press on it puts it back, and a drag takes it along as the key in the row itself would be.
 */
function Raised(props: { readonly uid: number; readonly up: boolean; readonly at: Rect; readonly close: () => void; readonly children: ReactNode }) {
  const { at, up } = props;
  const hands = (e: PointerEvent): void => {
    const { pointerId, pointerType, isPrimary, clientX, clientY, button, buttons } = e.nativeEvent;
    document.querySelector(`[data-hand-card="${props.uid}"]`)?.dispatchEvent(new window.PointerEvent("pointerdown", { bubbles: true, pointerId, pointerType, isPrimary, clientX, clientY, button, buttons }));
  };
  // A word that explains itself does so, and the key stays up (a new player tapped "crate" and it went back, 12-28): there the row has the finger only once it goes somewhere.
  const word = (e: MouseEvent | PointerEvent): boolean => (e.target as Element).closest("[data-term]") !== null;
  const explains = (e: MouseEvent): void => {
    const from = (e.target as Element).closest<HTMLElement>("[data-term]")!, { tip: title, tipLine: line, term } = from.dataset;
    if (title !== undefined && line !== undefined) tips.hold({ id: tips.id(), words: { title, line }, el: e.currentTarget as HTMLElement, from, page: termPage(term ?? "") }, "touch");
  };
  const pressed = (e: PointerEvent): void => {
    if (!word(e)) return hands(e);
    const { clientX: x, clientY: y } = e, over = (): void => { window.removeEventListener("pointermove", goes); window.removeEventListener("pointerup", over); window.removeEventListener("pointercancel", over); };
    const goes = (to: globalThis.PointerEvent): void => { if (Math.hypot(to.clientX - x, to.clientY - y) > 8) { over(); hands(e); } };
    window.addEventListener("pointermove", goes); window.addEventListener("pointerup", over); window.addEventListener("pointercancel", over);
  };
  return <div data-raised-key={props.uid} style={{ position: "absolute", left: at.x, top: at.y, width: at.w, height: at.h, zIndex: "calc(var(--z-live) + 2)", filter: "drop-shadow(0 6px 10px var(--ink))", touchAction: "none", pointerEvents: up ? "auto" : "none" }} {...(up ? { onPointerDown: pressed, onClick: (e) => (word(e) ? explains(e) : props.close()) } : {})}>{props.children}</div>;
}

/** In the lesson: what the step speaks of is ringed, and an end that is to be dragged shows which way. */
function Points({ phone }: { readonly phone: boolean }) {
  const said = useStore().lesson();
  const it = said === null ? undefined : pointsAt(said.at);
  if (it === undefined) return null;
  // On a phone the words lie on the piano's front, and go aside for the black keys once a step speaks of them.
  const pays = phone && it.hides?.includes("[data-breath]") !== true;
  const hides = `${it.hides === undefined ? "" : `:is(${it.hides}) { visibility: hidden; } [data-control="end-turn"] :is(${it.hides}) { display: none !important; }`}${pays ? `[data-region="lesson"][data-form="phone"] { left: 56px !important; }` : ""}`;
  if (said!.waits === null) return <style>{hides}</style>;
  const s = said!.waits === "end" ? '[data-control="end-turn"]' : it.points;
  const go = it.pull === "down" ? 1 : -1;
  return (
    <style>{`${hides}
@keyframes pid-point { from { outline-color: var(--focus); outline-offset: 4px; } to { outline-color: transparent; outline-offset: 16px; } }
:is(${s}) { outline: 4px solid var(--focus); animation: pid-point 1.1s ease-out infinite; border-radius: 12px; }
[data-end]:is(${s}) { border-radius: 50% !important; }
${it.pull === undefined ? "" : `@keyframes pid-pull { from { transform: translateY(0); opacity: 0.95; } 70% { opacity: 0.8; } to { transform: translateY(${go * 120}px); opacity: 0; } }
:is(${s})::after { content: ""; position: absolute; inset: -4px; border-radius: 50%; border: 4px solid var(--focus); animation: pid-pull 1.5s ease-in-out infinite; pointer-events: none; }`}
`}</style>
  );
}

/**
 * What stands on the page. When the last of them has gone home the piano lies on the floor and the two sit against it, until another page comes:
 * the lesson has none and goes on with an empty landing, so there the moment in which they put it down stays (it was in their hands again, and
 * aslant, while the answer was read). With no motion nothing brings it down, and it is drawn there.
 */
export function standsOn(now: Shown | null, last: Shown | null, glides: boolean): Shown | null {
  const at = now !== null && now.ev === null && people(now.fight).length === 0 && setsDown(last?.ev ?? null) !== null ? last : (now ?? last);
  if (glides || at === null || at === last || setsDown(at.ev) === null) return at;
  return { ...at, fight: { ...at.fight, h: [0, 0] } };
}

/** What his keys, or hers, are paid with this turn: black keys, lit as long as they are left. */
function Breath({ e, left, at }: { readonly e: End; readonly left: number; readonly at: Rect | undefined }) {
  const tip = useTip({ title: e === 0 ? "His keys" : "Her keys", line: `The black keys on a key are what it costs. ${e === 0 ? "He" : "She"} can spend ${BREATH[e]} each turn. What is not spent is gone.` });
  return (
    <div {...tip} data-table="" data-breath={e} role="img" aria-label={`${left} of ${BREATH[e]} left for ${e === 0 ? "his" : "her"} keys`} style={{ position: "absolute", ...(at === undefined ? { bottom: 136, [e === 0 ? "left" : "right"]: 24, gap: left > 2 ? 4 : 7, padding: 8 } : { left: at.x, top: at.y, width: at.w, height: at.h, gap: 4, padding: 4, boxSizing: "border-box", justifyContent: "center" }), display: "flex", background: INK.ivory, borderRadius: at === undefined ? 10 : 6 }}>
      {Array.from({ length: Math.max(left, BREATH[e]) }, (_, i) => <span key={i} style={{ ...(at === undefined ? { width: left > 2 ? Math.floor((72 - 4 * (left - 1)) / left) : 24, height: 58 } : { flex: "0 1 13px" }), borderRadius: "0 0 5px 5px", boxSizing: "border-box", background: i < left ? `linear-gradient(${INK.lacquer} 62%, ${HUE[e]} 62%)` : "transparent", border: i < left ? "none" : `2px solid ${INK.dust}` }} />)}
    </div>
  );
}

/**
 * The one press that loses the run is asked once more, on END TURN itself (engine.ts `endsAt`). `asks` is whether the question stands; `first`
 * takes a press and says whether it was the asking one, which ends nothing. `other`: the player is about something else, a key of his hand or an end.
 */
function useLastPress(...other: readonly (string | number | null)[]): { readonly asks: boolean; readonly first: () => boolean } {
  const store = useStore();
  const [asked, setAsked] = useState<number | null>(null);
  const first = (): boolean => {
    // Read from the run itself: a press may come while the page still plays the act before it. One that only skips what others do is no answer.
    const run = store.currentSession();
    const page = (run?.obs() as Observation<Mine> | undefined)?.page;
    if (run === null || page === undefined || !("at" in page) || page.at !== "fight" || store.interceptsInput() || store.isInert()) return false;
    if (endsAt(asked, run.revision, page.fight as Fight)) return false;
    setAsked(run.revision);
    return true;
  };
  useEffect(() => setAsked(null), other);
  // The key that ends a turn is index.tsx's and sends it at once: the press that only asks is taken here, before the page's own keys hear it.
  useEffect(() => {
    const press = (e: KeyboardEvent): void => {
      if (e.key.toLowerCase() !== "e" || e.repeat || e.metaKey || e.altKey || e.ctrlKey || wiki.isOpen() || pageTakenBy(store) !== null || drags.get() !== null) return;
      if (first()) e.stopPropagation(), e.preventDefault();
    };
    window.addEventListener("keydown", press, { capture: true });
    return () => window.removeEventListener("keydown", press, { capture: true });
  });
  return { asks: asked !== null && asked === store.currentSession()?.revision, first };
}

/**
 * Whoever takes a key while his own throw still plays has seen enough of it: it is over at once, and the key can go where he takes it. It could be lifted and let
 * go then, and nothing came of it and nothing said why (a stranger, twice, 12-24). The hand draws a key that can be played as another thing than one that cannot
 * yet, so the press is made again on the key that stands there now. What the others do as a turn ends the shell hurries itself.
 */
function useSeenEnough(/** The last of them goes home now. */ won: { readonly current: boolean }): void {
  const store = useStore();
  useEffect(() => {
    const press = (e: globalThis.PointerEvent): void => {
      const on = e.target, uid = on instanceof Element ? on.closest("[data-hand-card]")?.getAttribute("data-hand-card") ?? null : null;
      // Won, and seen before: a press on the landing goes on to what comes next.
      if (won.current && on instanceof Element && on.closest("button, [data-control], [data-tip-open]") === null && uid === null && e.button === 0 && store.getSnapshot().shell.busy && !store.interceptsInput()) return void flushSync(() => (store.skipToEnd(), store.goOn()));
      if (!(on instanceof Element) || uid === null || e.button !== 0 || !store.getSnapshot().shell.busy || store.interceptsInput()) return;
      flushSync(() => (store.skipToEnd(), store.goOn()));
      if (on.isConnected) return;
      e.stopImmediatePropagation();
      const { pointerId, pointerType, isPrimary, clientX, clientY, button, buttons } = e;
      const key = document.querySelector(`[data-hand-card="${uid}"]`), at = document.elementFromPoint(clientX, clientY);
      (key?.contains(at) === true ? at : key?.querySelector("[data-card-uid]") ?? key)?.dispatchEvent(new window.PointerEvent("pointerdown", { bubbles: true, cancelable: true, pointerId, pointerType, isPrimary, clientX, clientY, button, buttons }));
    };
    addEventListener("pointerdown", press, true);
    return () => removeEventListener("pointerdown", press, true);
  }, [store]);
}

/** What several of them are called as one place, in the order they stand in: `who-w1+w3`. */
const together = (f: Fight, names: readonly string[]): string => `who-${f.who.map((w) => w.uid).filter((uid) => names.includes(`who-${uid}`)).join("+")}`;
/** Said by the hand of a key that goes to nobody yet: which one it is, and whom it is over or has marked: over one who was marked just now all of them are still seen. */
const MARKS = "marks:";
const marksOf = (n: HandNow): string | null => ((names) => (names.length === 0 ? null : `${MARKS}${n.uid}:${names.join(" ")}`))([...new Set([...n.marked, ...(n.over !== null && n.over.startsWith("who-") ? [n.over] : [])])]);

export function FightPage(props: Props) {
  const won = useRef(false);
  useSeenEnough(won);
  const { model: m, send, box: { size: { w, h } } } = props;
  const said = useHandNow((n) => (n === null || n.by === "read" ? null : ((n.key as string | null) ?? marksOf(n))));
  /** How many the key in the hand has marked. */
  const marked = useHandNow((n) => (n === null || n.by === "read" ? 0 : n.marked.length));
  /** The card in the hand of the player that has nowhere to go yet. */
  const asking = useHandNow((n) => (n === null || n.by === "read" || n.key !== null ? null : n.uid));
  const inHand = useHandNow((n) => (n === null || n.by === "read" ? null : n.uid));
  const isUp = useHandNow((n) => n?.by === "up");
  // The act that ends a fight leaves no moment behind it: the last one stands until the next page comes.
  const last = useRef<Shown | null>(null), laidAt = useRef<{ readonly turn: number; readonly at: ReadonlyMap<string, number> } | null>(null);
  const glides = levelOf(m.shell.settings.motion) !== "off";
  const [look, setLook] = useState<string | null>(null);
  /** Where the line of an arrow is drawn (../fight/board.tsx `line`). */
  const [line, setLine] = useState<HTMLElement | null>(null);
  const shown = useMemo(() => standsOn(m.view?.moment ?? null, last.current, glides), [m.view?.moment, glides]);
  last.current = shown;
  won.current = setsDown(shown?.ev ?? null) !== null;
  /** What is tried: the act the key in the hand would send there, or, of one that goes to several, with those it has marked and the one it is over. */
  const held = ((key) => (key !== null && m.legal.has(key as never) ? key : null))(said === null || !said.startsWith(MARKS) || shown === null ? said : ((uid, names) => `${FIGHT}play:${uid}@${together(shown.fight, names.split(" ")).slice(4)}`)(...((at) => [shown.fight.hand.find((c) => uidOf(c) === Number(at[0])) ?? "", at[1] ?? ""] as const)(said.slice(MARKS.length).split(":"))));
  useEffect(() => leavesOff(setsDown(shown?.ev ?? null) !== null), [shown]);
  // While a step plays, the floor shows its moments; once the player can act, the turn as it would end now.
  const now = !m.shell.busy && m.legal.size > 0;
  const { asks, first } = useLastPress(held, look, m.local.up);
  const on = useForm() === "phone" ? phoneFight({ w, h }) : null;
  /** The rungs of both ends: one health, for what one of them has no rung left for the other pays. */
  const has = [useWhole(shown?.fight.reach[0] ?? 0, shown?.ev ?? null), useWhole(shown?.fight.reach[1] ?? 0, shown?.ev ?? null)] as const;
  /** The end whose rungs are laid out for a thumb. */
  const [laid, setLaid] = useState<End | null>(null);
  useEffect(() => setLaid(null), [m.shell.busy, held]);
  if (shown === null) return null;
  const f = shown.fight;
  const then = now && over(f) === null ? tried(f, (held ?? look)?.slice(FIGHT.length) ?? null) : null;
  /** While a throw or a key still plays, END TURN says already what it will say once it has: for so long it said that nothing is lost (12-24). */
  const comesTo = ((at) => (now || at?.at !== "fight" || (at.fight as Fight).turn !== f.turn || over(at.fight as Fight) !== null ? undefined : door.forecast(at.fight as Fight)))(m.newest != null && "at" in m.newest.page ? m.newest.page : undefined);
  const top = on === null ? h - HAND.h - 36 : on.bed;
  const picture = m.obs === null ? "bg/fight" : landingNow(m.obs);
  // In the lesson its words stand at the top of the page, where somebody's head and number are: all of it stands lower, and the hand is nearly empty.
  const board: Rect = on !== null ? on.rect : { x: 16, y: BAR_H + 12 + (f.lesson ? 96 : 0), w: w - 32, h: top - BAR_H - 24 };
  const plays = now ? [...m.legal].flatMap((k) => ((play) => (play === null ? [] : [{ ...play, key: key(k) }]))(playOf(k.slice(FIGHT.length)))) : [];
  /** Whose place is whose in the hand, from the turn's first act to its end: a key that goes leaves its place empty, or the next one lay under the mouse where it had been (12-24). */
  if (laidAt.current?.turn !== f.turn) laidAt.current = now ? { turn: f.turn, at: placed(new Map(), pitched(f, f.hand)) } : null;
  else laidAt.current = { turn: f.turn, at: placed(laidAt.current.at, pitched(f, f.hand)) };
  const lies = laidAt.current?.at ?? placed(new Map(), pitched(f, f.hand));
  const row0 = [...f.hand].sort((a, b) => lies.get(a)! - lies.get(b)!);
  const cards = row0.map((uid): HandCard => {
    const { id, level } = cardOf(f, uid);
    // A key that came back in this turn costs more, and shows it.
    const cost = costNow(f, uid);
    const face = { ...faceOf(id, level, uidOf(uid)), cost: cost === null ? null : cost[0] + cost[1] };
    const all = plays.filter((x) => x.uid === uid), several = all.some((x) => x.at.includes("+")), ways = several ? [] : all;
    // A key for one of them is aimed: it lies where it is and an arrow goes from it, so that it covers nobody, and let go beside him it lies as before (two strangers, 12-24).
    // One for as many as one likes goes to each it is let go on, and is played on the piano.
    return { uid: face.uid, face, ways, ...(several ? { any: { of: all.filter((x) => !x.at.includes("+")).map((x) => x.at), go: (names) => all.find((x) => x.at === together(f, names))?.key ?? null } } : {}), aims: all.some((x) => x.at.startsWith("who-")), waits: !now, why: all.length > 0 || !now ? undefined : (whyNot(f, uid) ?? "It can't be played.") };
  });
  /** What each comes to as the fight stands: held over somebody it says that of him, and before one takes it, on the key itself. */
  const comes = new Map(f.lesson ? [] : f.hand.map((uid) => [uidOf(uid), nowOf(f, uid) ?? undefined]));
  /** While a step plays none can be pressed, and those that can't be paid for go on lying low. */
  const dear = new Set(now ? [] : f.hand.filter((uid) => whyNot(f, uid) !== null).map(uidOf));
  // The lesson's words lie on the piano's front (skin.tsx), and its one key beside them.
  // While they are dealt they lie as all of them will.
  const many = Math.max(...[...lies.values()].map((at) => at + 1), m.view?.deals ?? 0);
  const row = on === null ? rowAt(many, w, f.lift === null && f.cage === undefined ? { piles: PILES, side: SIDE } : LIFT) : f.lesson ? { x: on.end.x - 100, w: 92 } : { x: on.row.x, w: on.row.w };
  const k = on === null ? 1 : on.fit.k;
  const table: Rect = on === null ? board : { x: 0, y: PHONE_BAR, w, h: on.bed - PHONE_BAR };
  /** A push held over somebody who can't be pushed says why he can't. */
  const pushes = cards.find((c) => c.uid === asking && c.aims === true), blocked = (name: string): boolean => pushes !== undefined && !pushes.ways.some((x) => x.at === name) && pushes.any?.of.includes(name) !== true;
  /** And one that has them do what they mean to, why one of them would do nothing. */
  const lets = (uid: string | undefined): boolean => uid !== undefined && faceDoes(f, uid, "now"), whyShut = (name: string): string => ((w) => (w?.inside !== undefined ? "In the piano" : lets(f.hand.find((uid) => uidOf(uid) === asking)) ? (w !== undefined && w.place < 0 && w.hung !== true && slope(f) !== 0 ? "Too steep to get on" : "Does nothing now") : w !== undefined && w.place < 0 ? "Not on the piano" : "A crate is in the way"))(f.who.find((x) => name === `who-${x.uid}`));
  const places = [...placesOf(f, board).map((p) => (blocked(p.name) ? { ...p, shut: whyShut(p.name) } : p))].map((p) => (on === null ? p : { ...p, rect: onPage(p.rect, on.fit.k) }));
  if (plays.some((x) => x.at.startsWith("end-"))) places.push(...endsOf(board, k, table, isUp ? f.h : undefined));
  const spots = on === null ? layHand(many, row.w, { ...HAND, raised: RAISED.w }).map((spot) => ({ ...spot, lifted: RAISED })) : layHand(many, row.w, { h: on.row.h, w: LOW_W, whole: Infinity, raised: 0 });
  /** Where a raised key stands on a phone: near where it `lies` in the row, and clear of all it can go to; of the piano, where it can go anywhere. */
  const raisedAt = (card: HandCard, size: Size, lies: Rect): Rect => {
    const to = new Set([...card.ways.map((x) => x.at), ...(card.any?.of ?? [])]);
    const lid = onPage({ x: board.x + board.w / 4, y: 0, w: board.w / 2, h: 10 }, on!.fit.k), aims = places.filter((p) => to.has(p.name)).flatMap((p) => (p.name.startsWith("end-") ? goldAt(f, board, p.name, []).map((g) => onPage({ x: g.x - 80, y: g.y - 50, w: 160, h: 170 }, on!.fit.k)) : [p.rect]));
    return placeLook({ ...lies, y: on!.row.y, h: on!.row.h }, size, { x: 0, y: 0, w, h }, on!.foot, aims.length > 0 ? aims : [{ ...lid, h: on!.bed }]);
  };
  /** What a key that asks which end would put at either, while none is chosen: where a crate will stand is seen before it is let go (a stranger, 12-24). */
  const putsAt = (key: string): readonly Body[] => tried(f, key).fight.who.filter((w) => f.who.every((o) => o.uid !== w.uid));
  const either = asking === null ? [] : plays.filter((x) => uidOf(x.uid) === asking && x.at.startsWith("end-")).map((x) => tried(f, x.key.slice(FIGHT.length)));
  const maybe: Body[] = either.flatMap((x) => x.fight.who.filter((w) => f.who.every((o) => o.uid !== w.uid)));
  /** The key in the hand, as it is taken up, and every way it can go. */
  const holds = inHand === null ? undefined : f.hand.find((uid) => uidOf(uid) === inHand), ways = plays.filter((x) => x.uid === holds);
  /** Of a key that can go only one way, what it would leave, as it is taken up: the floor an end could be put down on, whose hits count more, who would be halved at which rung (../fight/marks.tsx). */
  const taken = holds !== undefined && now && ways.length === 1 ? tried(f, ways[0]!.key.slice(FIGHT.length)).fight : null;
  /** What the key in the hand does where it is held, or, of one that can go only one way, already as it is taken up. */
  const would = held !== null && holds !== undefined && now ? (then?.fight ?? null) : taken;
  /** The seats of the lid the key in the hand speaks of: where whom it moves will sit as it is held, or, of one that can go only one way, as it is taken up. */
  const seats = holds === undefined || !now ? null : seatsOf(f, holds, would);
  /** Whose signs the key in the hand goes by: whoever would do now what his says, or stay and carry. They stand larger, on gold. */
  const bids: ReadonlyMap<string, Means> | null = holds === undefined || !now ? null : new Map(faceDoes(f, holds, "now") ? ways.filter((x) => !x.at.includes("+")).flatMap((x) => ((uid) => ((it) => (it === null ? [] : [[uid, it] as const]))(meansOf(f, uid)))(x.at.slice(4))) : faceDoes(f, holds, "useful") && would !== null ? helpers(would).flatMap((w) => ((it) => (it === null ? [] : [[w.uid, it] as const]))(meansOf(would, w.uid))) : []);
  /**
   * The mark of a place while the key in the hand can go there, `is` its act. Where the seats are marked and he is over one of the people (`over`), the others lose theirs:
   * gold on the lid is then the one held at and the seat where he will stop.
   */
  const markOf = (place: string, on: boolean, over: boolean): ReactNode => {
    if (seats !== null && over && !on) return null;
    const asks = place === TABLE && seats !== null && seats.length > 0;
    const is = plays.find((x) => uidOf(x.uid) === inHand && x.at === place)?.key.slice(FIGHT.length);
    // With somebody marked the whole lid takes it.
    if (place === TABLE && is === undefined && marked > 0) return goldAt({ who: f.who, lift: f.lift, h: f.h }, board, TABLE, []).map((gold, i) => <Lit key={i} gold={gold} k={k} on={on} wide home={false} />);
    return is === undefined ? null : goldAt({ who: f.who, lift: f.lift, h: then?.fight.h ?? f.h }, board, place, place.startsWith("end-") ? putsAt(is) : [], seats).map((gold, i) => <Lit key={i} gold={gold} k={k} on={on} wide={place === TABLE && !asks} home={place !== TABLE && !on && sendsHome(f, is)} />);
  };
  /** And what it would take off whoever stands beside it there. */
  const hits = either.flatMap((x) => Object.keys(x.how).filter((uid) => x.how[uid]!.hit > 0).map((uid) => ({ left: { [uid]: x.left[uid]! }, how: { [uid]: x.how[uid]! } })));
  const seen = then === null || hits.length === 0 ? then : { ...then, left: Object.assign({}, then.left, ...hits.map((x) => x.left)), how: Object.assign({}, then.how, ...hits.map((x) => x.how)) };
  const lost = f.down !== null || ((then?.end ?? comesTo)?.down ?? null) !== null;
  const pile = (glyph: string, n: number, title: string, line: string, drawer: string, at?: Rect) => <Counter at={at} zone={drawer === "gone" ? "discard" : drawer} glyph={glyph} n={String(n)} title={title} line={line} control={drawer} open={() => send({ kind: "drawer", open: drawer })} />;
  return (
    <div data-region="fight" style={{ position: "absolute", inset: 0 }}>
      <Points phone={on !== null} />
      <Behind picture={picture} w={w} h={h} />
      <Bar {...props} clear={on !== null} />
      <Board line={setLine} shown={shown} ends={m.newest != null && "won" in m.newest.page} then={seen} taken={taken} seats={seats} bids={bids} maybe={maybe} rect={board} picture={picture} glides={glides} prefix={FIGHT} look={setLook} press={(k) => send({ kind: "act", key: key(k) })} {...(on === null ? {} : { phone: { fit: on.fit, page: on.page, bar: BAR_READS / on.fit.k, free: freeOfBar(w, m.obs?.artifacts.length ?? 0).map((x) => x / on.fit.k) as unknown as readonly [number, number], opens: setLaid } })} />
      <Bed top={top - 2 + (f.lesson && on === null ? 100 : 0)} phone={on !== null} />
      {ENDS.map((e) => <Breath key={e} e={e} left={(then?.fight ?? f).breath[e]} at={on?.breath[e]} />)}
      {on !== null && laid !== null && now && <Rungs f={f} e={laid} size={{ w, h }} legal={m.legal} close={() => setLaid(null)} />}
      <div className="col" style={on !== null ? { position: "absolute", left: 0, top: 0, visibility: f.lesson ? "hidden" : undefined } : { position: "absolute", left: 24, bottom: 24, gap: 10, alignItems: "flex-start" }}>
        {pile("draw", f.draw.length, "Draw pile", "Keys still to draw.", "draw", on?.piles[0])}
        {pile("discard", f.gone.length, "Discard pile", "Keys that were played, or left over at the end of a turn.", "gone", on?.piles[1])}
      </div>
      <div className="row" style={on !== null ? { position: "absolute", left: on.end.x, top: on.end.y } : { position: "absolute", right: 20, bottom: 24, alignItems: "center", gap: 10, flexWrap: "nowrap" }}>
        {/* On a desk as high as END TURN is, so that the small arrow in its corner stands clear of its word: together they read UNDQ (a marker, 12-24). */}
        <UndoButton {...(on === null ? { style: { width: 58, height: 62, padding: "0 4px 6px" } } : { style: { position: "absolute", left: on.undo.x - on.end.x, top: on.undo.y - on.end.y, width: on.undo.w, height: on.undo.h, minWidth: 0, padding: 0, fontSize: 11 } })} />
        {/* The second click of a double click is the same press, and answers nothing. */}
        <span style={{ display: "flex" }} onClickCapture={(e) => { if (first() || (asks && e.detail > 1)) e.stopPropagation(); }}>
          <ActionButton actionKey={`${FIGHT}end`} moveOn="end-turn" control="end-turn" label={asks ? "Press again: it stays here" : undefined} style={{ ...(asks ? { background: "var(--paper)", color: "var(--hot)", borderColor: "var(--hot)" } : lost ? { background: "var(--hot)", color: "var(--paper)" } : now ? { background: INK.ivory, color: INK.lacquer, borderColor: INK.bone } : {}), width: END_W, height: f.lift === null && f.cage === undefined ? END_H.plain : END_H.lift, padding: "4px 6px", boxSizing: "border-box", minHeight: 72, justifyContent: "center", fontSize: asks ? "var(--fs-lg)" : "var(--fs-xl)", whiteSpace: "nowrap", display: "flex", flexDirection: "column", alignItems: "center", gap: 2, ...(on === null ? {} : { minWidth: 0, minHeight: 0, width: on.end.w, height: on.end.h, padding: 0, justifyContent: "center", fontSize: asks ? 15 : 18 }) }}>
            <span>{asks ? "PRESS AGAIN:" : "END TURN"}</span>
            {asks ? <span style={{ fontSize: on === null ? "var(--fs-lg)" : 14 }}>IT STAYS HERE</span> : <span style={{ display: "inline-flex", alignItems: "center", gap: on === null && f.lift === null && f.cage === undefined ? 14 : 7, fontSize: on === null ? "var(--fs-lg)" : 15, whiteSpace: "nowrap", ...(f.cage !== undefined || f.lift !== null ? { flexDirection: "column", gap: on === null ? 3 : 1 } : {}) }}>{/* The sign alone on a red key was no answer to "what does it cost" (a new player, 12-28). */}{lost ? <><Glyph name="putdown" size={on === null ? 26 : 19} />RUN LOST</> : <>{/* Won, and for how much: the house alone hid a loss of 6 (a stranger, 12-24). */}{then !== null && over(then.end) === "won" && <Glyph name="home" size={on === null ? 28 : 20} />}{f.lift !== null && !(then !== null && over(then.end) === "won") && <Fills f={then?.fight ?? f} goes={(then?.end.lift?.gone ?? 0) > f.lift.gone} size={on === null ? 24 : 17} />}{f.cage !== undefined && !(then !== null && over(then.end) === "won") && <Steps f={f} end={then?.end ?? f} size={on === null ? 24 : 17} />}<span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>{((had, will) => will === had && then !== null && over(then.end) === "won" ? null : <span data-rungs-of="both" style={{ display: "inline-flex", alignItems: "center", gap: 6, color: will < had ? "var(--hot)" : undefined }}><Glyph name="health" size={on === null ? 22 : 17} />{will < had ? `${had} \u2192 ${will}` : had}</span>)(has[0] + has[1], ((g) => (g === undefined ? has[0] + has[1] : g.reach[0] + g.reach[1]))(then?.end ?? comesTo))}{then !== null && f.lift === null && f.lid.includes("cake") && !then.end.lid.includes("cake") && <Glyph name="cakegoes" size={on === null ? 24 : 18} />}</span></>}</span>}
          </ActionButton>
        </span>
      </div>
      <Hand
        cards={cards}
        up={m.local.up}
        onUp={(up) => send({ kind: "local", msg: { up } })}
        row={on === null ? { ...row, y: top + 18, h: HAND.h } : { ...row, y: on.row.y, h: on.row.h }}
        spots={spots}
        // Where a key was played its place stays empty until the turn is over, and nothing answers there.
        keeps={{ nth: f.turn, order: [...spots.keys()], at: row0.map((uid) => lies.get(uid)!) }}
        table={{ rect: table, says: "the piano" }}
        arrow={{ in: line }}
        places={places}
        mark={markOf}
        draw={({ face }, at, how) => <Key face={face} now={comes.get(face.uid)} w={at.w} h={at.h} zone="hand" playable={how.playable && !dear.has(face.uid)} selected={how.up || how.picked} tips sight={at.narrow ? at.inSight : undefined} />}
        look={(card, how, close, place, lies) => {
          // With somebody marked its words are read, and it lay over those who may be marked too.
          if (on !== null && how.up && marked > 0) return null;
          if (on !== null) return <Raised uid={card.uid} up={how.up} at={raisedAt(card, on.raised, lies)} close={close}><Key face={{ ...card.face, uid: -1 }} now={comes.get(card.uid)} w={on.raised.w} h={on.raised.h} zone="peek" playable={how.playable} selected={how.up || how.picked} tips /></Raised>;
          const it = <Key face={{ ...card.face, uid: -1 }} now={comes.get(card.uid)} w={RAISED.w} h={RAISED.h} zone="peek" playable={how.playable} selected={how.up || how.picked} tips />;
          return place !== null ? it : <div style={{ position: "absolute", left: (w - RAISED.w) / 2, top: Math.max(BAR_H, top - RAISED.h - 8), zIndex: "var(--z-live)" }}>{it}</div>;
        }}
        // Held over the piano it is small, on a phone smaller still, and what comes of it is seen beside it.
        // With a mouse it hangs under the pointer: over an end of the piano it lay on the number of whoever sits there, which is what one looks at (a new player, 12-28).
        heldOver={() => (on === null ? { w: 96, h: 128, above: -128 - 20 } : { w: 46, h: 62 })}
        // In the air it is small, and where it was taken there the mouse has it; it hangs over a finger, which hides none of it so.
        ghost={(_card, press, seen) => (on === null ? { x: press.x - 96 * share(press.x - seen.x, seen.w), y: press.y - 128 * share(press.y - seen.y, seen.h), w: 96, h: 128 } : { x: press.x - HELD / 2, y: press.y - 84 - 14, w: HELD, h: 84 })}
      />
    </div>
  );
}
