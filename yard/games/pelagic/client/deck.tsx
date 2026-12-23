// The deck's page: she owns every card she takes, and between fights the player chooses which go down with her
// (mechanics/fall/home.ts). Two rows, those that stay home over those that go down, so a card dragged down goes down. A
// tap moves a card to the other row, and so does a drag; its sources follow by themselves and are drawn beside the row.
// The act's least is said over the row; where none is to spare, a tap on a card going down says why it cannot stay.
// It stands in the gang's drawer (gang.tsx), drawn over the whole page; in a fight that shows her piles instead (piles.tsx).
//
// `WentNote` is the word by her cards at the foot of the line, or on a phone at the page's foot, after a card is taken: which card stays home for it, with one tap to put it
// back, and which came back as an act asks for more cards. It covers no stop and holds nothing up: it goes as she
// travels on.

import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { useEffect, useInsertionEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { CardView, MapView } from "../../../packages/core/src/index.ts";
import type { ActionKey, Committed, DesignBox, Rect, Size, ViewProps } from "../../../packages/shell/src/game.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { sayTouch } from "../../../packages/shell/src/audio/touch.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { DragLayer } from "../../../packages/shell/src/ui/DragLayer.tsx";
import type { DragState } from "../../../packages/shell/src/ui/drag.ts";
import { designRect, drags, startDrag } from "../../../packages/shell/src/ui/drag.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { focusQuietly, tips, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { DeckCard, DeckView } from "../mechanics/fall/home.ts";
import { bodyWord } from "../mechanics/fall/observe.ts";
import { FALL } from "../mechanics/types.ts";
import { faceOf, glyphOfCard, headOf } from "./cards.tsx";
import { carriedBack } from "./carried.ts";
import { Bank } from "./bank.tsx";
import { byHerCards } from "./frame.ts";
import { readable } from "./letters.ts";
import type { Model, PgObs, Shape, Went } from "./shape.tsx";
import { ART, THING, moveKey, pageObs, placeOf } from "./shape.tsx";

/** "Nip", "Nip and Scraps", "Nip, Scraps and Whisk". */
const listed = (names: readonly string[], last = "and"): string => (names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} ${last} ${names.at(-1)}`);

/** Every word the deck's page says, and the note under the bar. */
export const DECK_WORDS = {
  home: "Staying home",
  down: "Going down",
  cards: (n: number) => (n === 1 ? "1 card" : `${n} cards`),
  /** The act's least and how many are over it. */
  needs: (act: number, least: number, spare: number) => `Act ${act} needs ${least}: ${spare <= 0 ? "none" : spare} to spare`,
  cast: (n: number) => (n === 0 ? "not cast yet" : n === 1 ? "cast once" : `cast ${n} times`),
  all: "All your cards go down.",
  hunt: (marks: readonly string[]) => `Next hunt: ${listed(marks, "or")}`,
  leave: (name: string) => `Leave ${name} home`,
  take: (name: string) => `Take ${name} down`,
  cannot: (name: string, act: number, least: number) => `${name} cannot stay: Act ${act} needs ${least} cards.`,
  always: (name: string) => `${name} always goes down.`,
  later: "Not here.",
  stays: (names: readonly string[]) => `${listed(names)} ${names.length === 1 ? "stays" : "stay"} home`,
  back: (names: readonly string[], act: number, least: number) => `Act ${act} needs ${least} cards: ${listed(names)} came back.`,
  grew: (name: string, body: string) => `${name} grew: it is ${body} now.`,
  /** Asked as a card is taken (stays.tsx), and one kind of those who may, `n` of them going down. */
  who: "Who stays home?",
  kind: (name: string, n: number) => (n === 1 ? name : `${name} ×${n}`),
  putBack: "PUT BACK",
  putBackTip: (name: string) => ({ title: `Take ${name} down`, line: "It goes down with the rest." }),
} as const;

// ---- what the page reads --------------------------------------------------------------------------------------------------

type Row = "home" | "down";
const OTHER: Readonly<Record<Row, Row>> = { home: "down", down: "home" };
/** `data-drop` of each row. */
export const DECK_DROP: Readonly<Record<Row, string>> = { home: "deck:home", down: "deck:down" };

/**
 * Who is hunted next, in the map's own words: the marks of the nearest fights the ways open now lead to. None where the
 * map tells none (a boss has none).
 */
export function huntsAhead(map: Pick<MapView, "at" | "next" | "stops" | "paths"> | undefined): readonly string[] {
  if (map === undefined) return [];
  const on = (ids: readonly string[]): string[] => [...new Set(map.paths.flatMap(([from, to]) => (ids.includes(from) ? [to] : [])))];
  for (let row: readonly string[] = map.next.length > 0 ? map.next : map.at === null ? [] : on([map.at]); row.length > 0; row = on(row)) {
    const marks = map.stops.flatMap((s) => (row.includes(s.id) ? (s.marks ?? []) : []));
    if (marks.length > 0) return [...new Set(marks)];
  }
  return [];
}

type Entry = DeckCard & { readonly face: CardView };

/** What a card costs in all, the order its row is drawn in; a source and a card that is neither come last. */
const costOf = (c: CardView): number => {
  const cost = headOf(c.card, c.tier)?.cost;
  return cost == null ? 99 : cost.generic + Object.values(cost.pips).reduce((n, x) => n + (x ?? 0), 0);
};
export const inOrder = (a: CardView, b: CardView): number => costOf(a) - costOf(b) || a.name.localeCompare(b.name) || (a.uid as number) - (b.uid as number);

// ---- the layout -------------------------------------------------------------------------------------------------------------

type Lay = { readonly card: Size; readonly strip: boolean; readonly gap: number; readonly pad: number; readonly head: number; readonly label: number };

/** The drawer's own title over the page, with its edges (the shell's Drawer). */
const TITLE = { desk: 64, phone: 56 } as const;

/**
 * The cards' size: on a desk the largest at which both rows stand whole however the cards are shared between them, so no
 * card changes its size as one moves; past the least size the page scrolls. On a phone each row is one line that slides.
 */
export function deckLayout(box: DesignBox, cards: number, least: number): Lay {
  const phone = box.form === "phone";
  const h = box.size.h - TITLE[phone ? "phone" : "desk"];
  if (phone) {
    const [gap, pad, head, label] = [6, 4, 24, 16];
    const card = Math.floor((h - 2 * head - 4 * pad - gap) / 2) - label;
    return { card: { w: Math.round((card * 152) / 212), h: card }, strip: true, gap, pad, head, label };
  }
  const [gap, pad, head, label] = [10, 10, 34, 20];
  const w = box.size.w - 24 - 2 * pad;
  const size = (cw: number): Size => ({ w: cw, h: Math.round((cw * 212) / 152) });
  const fits = (cw: number): boolean => {
    const row = Math.floor((w + gap) / (cw + gap));
    let lines = 2;
    for (let home = 0; home <= Math.max(0, cards - least); home++) lines = Math.max(lines, Math.max(1, Math.ceil(home / row)) + Math.max(1, Math.ceil((cards - home) / row)));
    return lines * (size(cw).h + label + gap) - 2 * gap + 2 * head + 4 * pad + gap <= h;
  };
  let cw = 152;
  while (cw > 104 && !fits(cw)) cw -= 4;
  return { card: size(cw), strip: false, gap, pad, head, label };
}

const CSS = `
[data-region="drawer-gang"] { width: 100% !important; border-left: none !important; border-radius: 0; }
[data-deck-card] { position: relative; flex: none; transition: transform .14s ease-out; }
:is([data-deck-card], [data-deck-copy]) button { display: block; padding: 0; border: none; background: transparent; min-height: 0; min-width: 0; text-transform: none; }
@media (hover: hover) {
  [data-row="home"] [data-moves]:hover { transform: translateY(5px); }
  [data-row="down"] [data-moves]:hover { transform: translateY(-5px); }
}
[data-row][data-lit] { outline: var(--stroke) dashed var(--line); outline-offset: -3px; }
@keyframes pg-needs { from { color: var(--game-hurt); } }
@keyframes pg-come { from { opacity: 0; scale: .3; } 60% { scale: 1.25; } to { opacity: 1; scale: 1; } }
@keyframes pg-bank { from { transform: translateY(110%); } }
@keyframes pg-swim { from { translate: -110% 0; opacity: 0; } to { translate: 0 0; opacity: 1; } }
`;

/** The page's rules, installed once. */
export function useDeckCss(): void {
  useInsertionEffect(() => {
    if (document.getElementById("pelagic-deck") !== null) return;
    const el = document.createElement("style");
    el.id = "pelagic-deck";
    el.textContent = CSS;
    document.head.appendChild(el);
  }, []);
}

// ---- moving -----------------------------------------------------------------------------------------------------------------

type Stood = ReadonlyMap<string, { readonly at: Rect; readonly row: string | undefined }>;
const cardsIn = (root: HTMLElement | null): HTMLElement[] => [...(root?.querySelectorAll<HTMLElement>("[data-deck-card]") ?? [])];
const rowAt = (el: Element): string | undefined => el.closest<HTMLElement>("[data-row]")?.dataset["row"];
const stoodIn = (root: HTMLElement | null): Map<string, { at: Rect; row: string | undefined }> => new Map(cardsIn(root).map((el) => [el.dataset["deckCard"]!, { at: designRect(el), row: rowAt(el) }]));

const SWIM = { duration: 260, easing: "cubic-bezier(.2, .7, .2, 1)" } as const;

/**
 * Each card goes from where it stood to where it stands. One that changes rows swims over the page as a copy of itself,
 * since a phone's row cuts what leaves it.
 */
function glide(root: HTMLElement, over: HTMLElement, was: Stood): void {
  for (const el of cardsIn(root)) {
    const from = was.get(el.dataset["deckCard"]!);
    if (from === undefined) continue;
    const to = designRect(el);
    const [dx, dy] = [from.at.x - to.x, from.at.y - to.y];
    if (Math.hypot(dx, dy) < 1) continue;
    const path = [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }];
    if (from.row === rowAt(el)) {
      el.animate(path, SWIM);
      continue;
    }
    const copy = el.cloneNode(true) as HTMLElement;
    for (const x of [copy, ...copy.querySelectorAll("*")]) for (const a of ["data-deck-card", "data-card-uid", "data-card-zone", "data-action-key", "data-control", "id"]) x.removeAttribute(a);
    copy.setAttribute("data-deck-copy", "");
    Object.assign(copy.style, { position: "absolute", left: `${to.x}px`, top: `${to.y}px`, width: `${to.w}px` });
    over.append(copy);
    el.style.opacity = "0";
    void copy
      .animate(path, SWIM)
      .finished.catch(() => undefined)
      .then(() => {
        copy.remove();
        el.style.opacity = "";
      });
  }
}

/** Calls `lift` once a finger's press moves; in a row that slides, only if it goes up or down more than along, which slides it. */
function onceMoved(e: PointerEvent, slides: boolean, lift: () => void): void {
  const done = (): void => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", done);
    window.removeEventListener("pointercancel", done);
  };
  const move = (ev: PointerEvent): void => {
    if (ev.pointerId !== e.pointerId) return;
    const [dx, dy] = [Math.abs(ev.clientX - e.clientX), Math.abs(ev.clientY - e.clientY)];
    if (Math.max(dx, dy) < 8) return;
    done();
    if (!slides || dy > dx) lift();
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", done);
  window.addEventListener("pointercancel", done);
}

const ARROWS: Readonly<Record<string, readonly [number, number]>> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

/** The card an arrow goes to from `now`: along its line, then on to the next one drawn; or the nearest on the line over or under it. */
function besides(all: readonly HTMLElement[], now: HTMLElement, [dx, dy]: readonly [number, number]): HTMLElement | undefined {
  if (dx !== 0) return all[all.indexOf(now) + dx];
  const a = designRect(now);
  const far = (el: HTMLElement): number => (designRect(el).y - a.y) * dy;
  const that = all.filter((el) => far(el) > a.h / 2);
  const line = Math.min(...that.map(far));
  return that.filter((el) => far(el) < line + a.h / 2).sort((p, q) => Math.abs(designRect(p).x - a.x) - Math.abs(designRect(q).x - a.x))[0];
}

// ---- the page ---------------------------------------------------------------------------------------------------------------

/** The deck's page (gang.tsx `GangDrawer`): it reads the newest observation, so a second tap never waits for the first. */
export function Deck(props: ViewProps<Shape>) {
  const o = props.model.obs;
  return o === null || o.deck === null ? null : <Rows {...props} o={o} deck={o.deck} />;
}

type Page = ViewProps<Shape> & { readonly o: PgObs; readonly deck: DeckView };

function Rows(props: Page) {
  const { o, deck, box, model: m } = props;
  useDeckCss();
  const phone = box.form === "phone";
  const root = useRef<HTMLDivElement>(null);
  const over = useRef<HTMLDivElement>(null);
  const was = useRef<Stood | null>(null);
  const moved = useRef<number | null>(null);
  const [no, setNo] = useState<{ readonly uid: number; readonly n: number } | null>(null);
  const [key, setKey] = useState<number | null>(null);
  const held = useSyncExternalStore(drags.subscribe, drags.get, drags.get);

  const cards = useMemo(() => {
    const faces = new Map(o.run.deck.map((c) => [c.uid as number, c]));
    return deck.cards.flatMap((c): Entry[] => (c.stands === "follows" || !faces.has(c.uid) ? [] : [{ ...c, face: faces.get(c.uid)! }])).sort((a, b) => inOrder(a.face, b.face));
  }, [o, deck]);
  const rows: Readonly<Record<Row, readonly Entry[]>> = { home: cards.filter((c) => c.home), down: cards.filter((c) => !c.home) };
  const plain = deck.cards.flatMap((c) => (c.stands === "follows" ? [{ uid: c.uid, card: o.run.deck.find((x) => x.uid === c.uid)?.card as string | undefined }] : []));
  const l = deckLayout(box, cards.length, deck.least);
  const legal = useMemo(() => new Set(m.legal.map((x) => x.key as string)), [m.legal]);
  const keyOf = (c: Entry): ActionKey | null => {
    const k = moveKey(c.uid, OTHER[c.home ? "home" : "down"]);
    return legal.has(k) ? k : null;
  };
  const spare = deck.down - deck.least;
  const why = (c: Entry): string => (c.stands === "always" ? DECK_WORDS.always(c.face.name) : o.gang === null ? DECK_WORDS.later : DECK_WORDS.cannot(c.face.name, o.run.act, deck.least));

  const refuse = (uid: number): void => {
    setNo((x) => ({ uid, n: (x?.n ?? 0) + 1 }));
    if (levelOf(m.shell.settings.motion) !== "off") carriedBack(root.current?.querySelector(`[data-deck-card="${uid}"]`) ?? null, { x: 0, y: rows.home.some((c) => c.uid === uid) ? 1 : -1 });
  };
  useEffect(() => {
    if (no === null) return;
    const t = setTimeout(() => setNo(null), 2600);
    return () => clearTimeout(t);
  }, [no]);

  /** Where every card stands as one is moved; `from`: where the one let go was held. */
  const moving = (uid: number, from?: Rect): void => {
    const now = stoodIn(root.current);
    const mine = now.get(`${uid}`);
    if (from !== undefined && mine !== undefined) now.set(`${uid}`, { ...mine, at: from });
    was.current = now;
    moved.current = uid;
    setNo(null);
    tips.lifted(-1);
  };
  const homes = rows.home.map((c) => c.uid).join(" ");
  useLayoutEffect(() => {
    const [from, uid] = [was.current, moved.current];
    was.current = moved.current = null;
    if (from === null || uid === null || root.current === null || over.current === null) return;
    const el = cardsIn(root.current).find((x) => x.dataset["deckCard"] === `${uid}`);
    if (phone) el?.scrollIntoView({ block: "nearest", inline: "nearest" });
    focusQuietly(el?.querySelector("button") ?? null);
    if (levelOf(m.shell.settings.motion) !== "off") glide(root.current, over.current, from);
  }, [homes]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      const to = ARROWS[e.key];
      const el = root.current;
      if (to === undefined || el === null || e.altKey || e.ctrlKey || e.metaKey || el.closest("[inert]") !== null) return;
      const all = cardsIn(el).flatMap((x) => x.querySelector("button") ?? []);
      const now = all.find((x) => x === document.activeElement);
      const next = now === undefined ? all[0] : besides(all, now, to);
      e.preventDefault();
      next?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  /** Whether a phone's row is longer than the page, so a finger along it slides it. */
  const slides = (which: Row): boolean => l.strip && rows[which].length * (l.card.w + l.gap) - l.gap + 2 * l.pad > box.size.w - 24;

  const press = (c: Entry) => (e: ReactPointerEvent<HTMLElement>): void => {
    if (o.gang === null) return;
    const card = designRect(e.currentTarget);
    const event = e.nativeEvent;
    const row: Row = c.home ? "home" : "down";
    const lift = (): void =>
      startDrag({
        uid: c.uid,
        from: row,
        event,
        card: { ...card, h: l.card.h },
        blocked: () => m.shell.replayKind === "other",
        onDrop: (_uid, target, at: DragState) => {
          if (target !== DECK_DROP[OTHER[row]]) return "none";
          const k = keyOf(c);
          if (k === null) {
            refuse(c.uid);
            return "none";
          }
          moving(c.uid, { x: at.x - at.grab.x, y: at.y - at.grab.y, w: at.w, h: at.h });
          props.send({ kind: "act", key: k });
          return "taken";
        },
      });
    if (event.pointerType === "mouse") lift();
    else onceMoved(event, slides(row), lift);
  };

  const first = key !== null && cards.some((c) => c.uid === key) ? key : ([...rows.home, ...rows.down][0]?.uid ?? null);
  const row = (which: Row, head: ReactNode, empty: string | null): ReactNode => (
    <section style={{ display: "flex", flexDirection: "column", flex: which === "down" && !l.strip ? "1 0 auto" : "none" }}>
      <header className="row" style={{ height: l.head, gap: phone ? 10 : 16, alignItems: "center", flexWrap: "nowrap", whiteSpace: "nowrap", fontSize: phone ? "var(--fs-sm)" : "var(--fs-md)" }}>
        <h3 style={{ fontSize: phone ? "var(--fs-md)" : "var(--fs-lg)" }}>{DECK_WORDS[which]}</h3>
        {head}
      </header>
      <Ground {...behind[which](o)} w={box.size.w - 24}>
        <div
          data-row={which}
          data-zone={`deck-${which}`}
          data-drop={DECK_DROP[which]}
          data-lit={held !== null && held.over === DECK_DROP[which] && held.from !== which ? "" : undefined}
          className="row"
          style={{ gap: l.gap, padding: l.pad, minHeight: l.card.h + l.label + 2 * l.pad, position: "relative", flex: "1 1 auto", minWidth: 0, alignContent: "flex-start", ...(l.strip ? { flexWrap: "nowrap", overflowX: "auto", overflowY: "hidden", scrollbarWidth: "none", overscrollBehaviorX: "contain" } : {}) }}
        >
          {rows[which].map((c) => (
            <Mine key={c.uid} c={c} k={keyOf(c)} lay={l} phone={phone} slides={slides(which)} zone={which} tab={c.uid === first} lifted={held?.uid === c.uid && held.from === which} no={no?.uid === c.uid ? { n: no.n, why: why(c) } : null} why={why(c)} onDown={press(c)} onFocus={() => setKey(c.uid)} onMove={() => moving(c.uid)} onNo={() => (sayTouch("refused", { kind: "card", id: `${c.uid}`, zone: which }), refuse(c.uid))} />
          ))}
          {rows[which].length === 0 && empty !== null && <span style={{ alignSelf: "center", margin: "0 auto", opacity: 0.85 }}>{empty}</span>}
        </div>
      </Ground>
    </section>
  );
  const hunt = huntsAhead(o.run.map);
  return (
    <div ref={root} data-region="gang-drawer" className="col" style={{ gap: l.gap, ...(l.strip ? {} : { minHeight: "100%" }) }}>
      {row(
        "home",
        <>
          {rows.home.length > 0 && <span>{DECK_WORDS.cards(rows.home.length)}</span>}
          <span style={{ flex: 1 }} />
          {hunt.length > 0 && <span data-words="hunt">{DECK_WORDS.hunt(hunt)}</span>}
        </>,
        DECK_WORDS.all,
      )}
      {row(
        "down",
        <>
          <span>{DECK_WORDS.cards(deck.down)}</span>
          <span key={no?.n ?? 0} data-words="least" style={no === null ? undefined : { animation: "pg-needs .6s" }}>
            {DECK_WORDS.needs(o.run.act, deck.least, spare)}
          </span>
          <span style={{ flex: 1 }} />
          <Sources plain={plain} line={deck.sources} phone={phone} />
        </>,
        null,
      )}
      <div ref={over} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, zIndex: "var(--z-flight)", pointerEvents: "none" }} />
      <DragLayer faceOf={(uid) => faceFor(cards, uid)} brief={phone} />
    </div>
  );
}

const DEN = "color-mix(in srgb, var(--ink), transparent 58%)";
const DEEP = "linear-gradient(color-mix(in srgb, var(--ink), transparent 62%), color-mix(in srgb, var(--ink), black 34%) 96%)";
/** What lies behind the rows: the den, with nobody in, for those that stay; the water they are hunted in, darker the deeper, for the others. Shaded, so that what is written under a card is plain. */
export const behind = {
  home: (o: PgObs) => ({ art: ART.stop(`rest-${o.run.act}-empty`), at: "50% 84%", shade: DEN }),
  down: (o: PgObs) => ({ art: placeOf(o), at: "50% 70%", shade: DEEP }),
} as const satisfies Readonly<Record<Row, (o: PgObs) => object>>;

/** A row's ground, `w` wide: its picture, and what stands on it. */
export function Ground(props: { readonly art: string; readonly at: string; readonly shade: string; readonly w: number; readonly children: ReactNode }) {
  return (
    <div style={{ position: "relative", flex: "1 0 auto", display: "flex", borderRadius: "var(--radius)", overflow: "hidden", textShadow: "0 0 4px var(--ink), 0 0 2px var(--ink)" }}>
      <div aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
        <Art artKey={props.art} w={props.w} h={Math.round(props.w * 0.54)} fit="cover" style={{ objectPosition: props.at }} />
        <div style={{ position: "absolute", inset: 0, background: props.shade }} />
      </div>
      {props.children}
    </div>
  );
}

const faceFor = (cards: readonly Entry[], uid: number) => {
  const c = cards.find((x) => x.uid === uid);
  return c === undefined ? null : faceOf(c.face, c.uid);
};

/** One of her cards: a tap sends it to the other row, or says why it cannot go; under it, how often she has cast it. */
function Mine(props: {
  readonly c: Entry;
  readonly k: ActionKey | null;
  readonly lay: Lay;
  readonly phone: boolean;
  readonly slides: boolean;
  readonly zone: Row;
  readonly tab: boolean;
  readonly lifted: boolean;
  readonly no: { readonly n: number; readonly why: string } | null;
  readonly why: string;
  readonly onDown: (e: ReactPointerEvent<HTMLElement>) => void;
  readonly onFocus: () => void;
  readonly onMove: () => void;
  readonly onNo: () => void;
}) {
  const { c, k, lay, phone, no } = props;
  const name = c.face.name;
  const says = k === null ? name : c.home ? DECK_WORDS.take(name) : DECK_WORDS.leave(name);
  // The face's words are whole on a desk; a phone's are too small to read, and a hold shows them.
  const tip = useTip({ title: says, line: phone ? c.face.text : k === null ? props.why : "" }, { page: THING.card(c.face.card) });
  const attrs = { tabIndex: props.tab ? "0" : "-1" };
  const face = <Card face={faceOf(c.face, c.uid)} w={lay.card.w} h={lay.card.h} zone={props.zone} tips={!phone} kindWord={false} brief={phone ? true : "cut"} {...readable(phone, lay.card.w)} />;
  return (
    <span
      data-deck-card={c.uid}
      data-moves={k === null ? undefined : ""}
      onPointerDown={props.onDown}
      onFocus={props.onFocus}
      style={{ width: lay.card.w, opacity: props.lifted ? 0.3 : 1, touchAction: phone ? (props.slides ? "pan-x" : "none") : undefined }}
    >
      <span style={{ display: "block" }}>
        {k === null ? (
          <UiButton tip={tip} attrs={attrs} label={name} onClick={props.onNo}>
            {face}
          </UiButton>
        ) : (
          <ActionButton actionKey={k} tip={tip} attrs={attrs} onPressed={props.onMove}>
            {face}
          </ActionButton>
        )}
      </span>
      {c.stands === "counts" && (
        <span data-cast={c.cast} style={{ display: "block", height: lay.label, lineHeight: `${lay.label + 2}px`, fontSize: phone ? 11 : 16, textAlign: "center", whiteSpace: "nowrap", opacity: 0.9 }}>
          {DECK_WORDS.cast(c.cast)}
        </span>
      )}
      {no !== null && (
        <span role="status" className="ink" style={{ position: "absolute", left: 3, right: 3, top: lay.card.h / 2, transform: "translateY(-50%)", padding: phone ? "4px 3px" : "8px 6px", fontSize: phone ? 12 : 16, lineHeight: 1.25, textAlign: "center", textWrap: "balance", border: "var(--stroke-hair) solid var(--line)", pointerEvents: "none", zIndex: 1 }}>
          {no.why}
        </span>
      )}
    </span>
  );
}

/** Her plain sources, one mark each in the order of the colours: one that comes in as the deck changes is seen to come. */
export function Sources(props: { readonly plain: readonly { readonly uid: number; readonly card: string | undefined }[]; readonly line: string; readonly why?: string; readonly phone: boolean }) {
  const tip = useTip({ title: props.line, line: props.why ?? "They follow your deck." });
  const opened = useRef(true);
  useEffect(() => void (opened.current = false), []);
  const size = props.phone ? 16 : 20;
  const order = ["glow", "drift", "heat"];
  const marks = props.plain.flatMap((s) => (s.card === undefined ? [] : [{ uid: s.uid, glyph: glyphOfCard(s.card) }])).sort((a, b) => order.indexOf(a.glyph) - order.indexOf(b.glyph) || a.uid - b.uid);
  return (
    <span {...tip} role="img" aria-label={props.line} data-words="sources" style={{ display: "inline-flex", alignItems: "center", gap: 3, minHeight: size + 4 }}>
      {marks.map((s) => (
        <span key={s.uid} style={{ display: "inline-flex", ...(opened.current ? {} : { animation: "pg-come .4s" }) }}>
          <Glyph name={s.glyph} size={size} />
        </span>
      ))}
    </span>
  );
}

// ---- a card taken -------------------------------------------------------------------------------------------------------------

/** The face a card just taken was offered as (stops.tsx `Offered`: on a reward, at the cleaners and in an Unknown), or null for one that comes by itself. */
export function offeredAs(o: PgObs | null, card: string): { readonly uid: number; readonly from: string } | null {
  const s = o?.screen;
  if (s?.view === "reward" && s.choice.choice === "card") {
    const i = s.choice.options.findIndex((f) => f.card === card);
    return i < 0 ? null : { uid: 1000 + i, from: "reward" };
  }
  if (s?.view === "board") {
    const takes = (s.hub ?? []).flatMap((h) => { const p = String(h.key).split(":take:"); return p.length === 2 ? [p[1]] : []; });
    const at = takes.indexOf(card);
    return at < 0 ? null : { uid: 3000 + at, from: "unknown" };
  }
  const i = s?.view === "fence" ? s.cards.findIndex((c) => !c.sold && c.card.card === card) : -1;
  return i < 0 ? null : { uid: 2000 + i, from: "shop" };
}

/** On a card offered for practice: that it stays home, so what is paid for it goes down with nobody. */
export function StaysHome(props: { readonly uid: number }) {
  const o = pageObs(useSnap().model as Model);
  if (o?.deck?.cards.some((c) => c.uid === props.uid && c.home) !== true) return null;
  return (
    <span style={{ position: "relative", zIndex: 3, width: 0, marginLeft: -4, alignSelf: "flex-end" }}>
      <span className="ink" style={{ position: "absolute", left: -12, bottom: -14, transform: "translateX(-50%)", padding: "2px 8px", border: "var(--stroke-hair) solid var(--line)", fontSize: "var(--fs-sm)", whiteSpace: "nowrap" }}>
        {DECK_WORDS.home}
      </span>
    </span>
  );
}

// ---- the note under the bar -----------------------------------------------------------------------------------------------------

const atHome = (o: PgObs): readonly number[] => (o.deck?.cards ?? []).flatMap((c) => (c.home ? [c.uid] : []));

/**
 * Who came back by themselves and who grew for the run in a step (`Local.went`), told until she travels on or changes the
 * deck by hand; a later step that moves none leaves the note as it was.
 */
export function wentAfter(was: Went | null, c: Pick<Committed<Shape>, "action" | "before" | "after">): Went | null {
  const act = c.action.t === "pack" ? c.action.action.t : null;
  if (act === "setting" || c.after.screen.view === "encounter") return null;
  const after = atHome(c.after);
  const back = atHome(c.before).filter((uid) => !after.includes(uid) && c.after.deck?.cards.some((x) => x.uid === uid) === true);
  const had = new Map((c.before.deck?.cards ?? []).map((x) => [x.uid, x.grown]));
  const grew = (c.after.deck?.cards ?? []).filter((x) => x.grown > (had.get(x.uid) ?? 0)).map((x) => x.uid);
  return back.length + grew.length > 0 ? { back, grew } : act === "travel" ? null : was;
}

/** How long a card taken is on its way to the deck, in ms (homing.tsx): the note comes after it. */
const ON_ITS_WAY = 820;
/** How large its words are on a desk: nothing one has to read is under 16 px at the owner's size. */
const NOTE_WORDS = 18;
/** How high the bank it lies on is with one line on it, and how much each more adds on a desk. */
export const NOTE_HIGH = { desk: 60, phone: 72 } as const;
const NOTE_MORE = 42;

/** What the note says now: who stays home for a card, who came back, and who grew; null with nothing to say, or while she is asked who stays, for whoever may stands there then (stays.tsx). */
export function wentOf(m: Model): { readonly out: readonly CardView[]; readonly back: readonly CardView[]; readonly grew: readonly CardView[] } | null {
  const o = pageObs(m);
  if (o === null || o.deck === null || o.screen.view === "encounter" || o.deck.asks.length > 0) return null;
  const mine = (uids: readonly number[] = []): CardView[] => uids.flatMap((uid) => o.run.deck.find((c) => c.uid === uid) ?? []);
  const went = { out: mine(o.deck.sent), back: mine(m.local.went?.back), grew: mine(m.local.went?.grew) };
  return went.out.length + went.back.length + went.grew.length === 0 ? null : went;
}

/**
 * The word of it, in one line, on a bank of the hand's sand (bank.tsx) at the page's foot: on a desk by her cards at the foot
 * of the line, on a phone at the right, and at a stop over LEAVE.
 */
export function WentNote(props: { readonly m: Model; readonly box: DesignBox }) {
  const o = pageObs(props.m);
  useDeckCss();
  const went = wentOf(props.m);
  if (o === null || went === null) return null;
  const { out, back, grew } = went;
  const phone = props.box.form === "phone";
  const map = o.screen.view === "board";
  const { speed, motion } = props.m.shell.settings;
  const after = (props.m.local.brought?.cards.length ?? 0) > 0 && levelOf(motion) !== "off" ? ON_ITS_WAY * speedFactor[speed] : 250;
  const lines = back.length > 0 ? 1 + grew.length + out.length : grew.length + out.length;
  // LEAVE stands under it.
  const under = phone && !map ? PHONE.tap + PHONE.gap : 0;
  const high = phone ? NOTE_HIGH.phone + under - (map ? 0 : 14) : (NOTE_HIGH.desk + NOTE_MORE * (lines - 1));
  const wide = !phone ? 520 : map ? props.box.size.w + 80 : 480;
  const place: CSSProperties = phone ? { right: map ? -80 : -40, padding: `${map ? 16 : 10}px ${(map ? 80 : 40) + PHONE.edge}px 0 70px`, justifyContent: "flex-end" } : map ? { left: 0, padding: `10px 90px 0 ${byHerCards("board").left + 14}px` } : { left: byHerCards(o.screen.view).left - 26, padding: "10px 90px 0 70px" };
  const word: CSSProperties = { fontSize: NOTE_WORDS, lineHeight: 1.25, whiteSpace: phone ? "normal" : "nowrap" };
  const uids = (cards: readonly CardView[]): string => cards.map((c) => c.uid).join(" ");
  return (
    <div key={`${uids(out)}:${uids(back)}:${uids(grew)}`} role="status" data-region="went" style={{ position: "absolute", bottom: 0, height: high, minWidth: wide, boxSizing: "border-box", zIndex: 4, display: "flex", flexDirection: phone ? "row" : "column", alignItems: phone ? "flex-start" : "stretch", gap: phone ? 12 : 4, color: "var(--ink)", fontFamily: "var(--font-display)", pointerEvents: "none", animation: `pg-bank .36s cubic-bezier(.2,.8,.3,1) ${after}ms backwards`, ...place }}>
      <Bank o={o} w={wide} h={high} open={map} />
      {back.length > 0 && <span style={word}>{DECK_WORDS.back(back.map((c) => c.name), o.run.act, o.deck!.least)}</span>}
      {grew.map((c) => {
        const body = faceOf(c, c.uid).head?.body;
        return body == null ? null : <span key={c.uid} style={word}>{DECK_WORDS.grew(c.name, bodyWord(body))}</span>;
      })}
      {out.map((c) => (
        <OneOut key={c.uid} c={c} phone={phone} after={after} />
      ))}
    </div>
  );
}

/** One card that stays home: its picture swimming in, its name, and PUT BACK. */
function OneOut(props: { readonly c: CardView; readonly phone: boolean; readonly after: number }) {
  const { c, phone, after } = props;
  const tip = useTip(DECK_WORDS.putBackTip(c.name));
  const pic = { w: 46, h: 32 };
  return (
    <div style={{ display: "flex", gap: 16, alignItems: "center", justifyContent: "space-between", minHeight: 38, pointerEvents: "auto" }}>
      <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span aria-hidden="true" style={{ flex: "none", ...{ width: pic.w, height: pic.h }, borderRadius: 4, overflow: "hidden" }}>
          <span style={{ display: "block", animation: `pg-swim .7s ease-out ${after + 150}ms backwards` }}>
            <Art artKey={ART.card(c.card)} w={pic.w} h={pic.h} fit="cover" />
          </span>
        </span>
        <span style={{ fontSize: NOTE_WORDS, lineHeight: 1.25, whiteSpace: "nowrap" }}>{DECK_WORDS.stays([c.name])}</span>
      </span>
      <ActionButton actionKey={moveKey(c.uid, "down")} tip={tip} control="put-back" style={{ minHeight: phone ? PHONE.tap : 36, padding: "0 14px", fontSize: phone ? 16 : NOTE_WORDS }}>
        {DECK_WORDS.putBack}
      </ActionButton>
    </div>
  );
}
