// The deck's page: who goes down with her and who stays at home, seen at once (gathered.tsx). A press on one sends it over,
// and so does a drag to the other side; it turns and swims there, and those beside it close up. Her plain sources follow by
// themselves and stand by those who go. The act's least is said there; where none is to spare, one that is pressed says why
// it cannot stay. It stands in the gang's drawer (gang.tsx), over the whole page; in a fight that shows her piles (piles.tsx).

import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { CardView } from "../../../packages/core/src/index.ts";
import type { ActionKey, Rect, ViewProps } from "../../../packages/shell/src/game.ts";
import { sayTouch } from "../../../packages/shell/src/audio/touch.ts";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { DragLayer } from "../../../packages/shell/src/ui/DragLayer.tsx";
import type { DragState } from "../../../packages/shell/src/ui/drag.ts";
import { designRect, drags, startDrag } from "../../../packages/shell/src/ui/drag.ts";
import { focusQuietly, tips } from "../../../packages/shell/src/ui/Tip.tsx";
import type { DeckCard, DeckView } from "../mechanics/fall/home.ts";
import { lostNow } from "./bar.tsx";
import { faceOf } from "./cards.tsx";
import { carriedBack } from "./carried.ts";
import { DECK_WORDS, Sources, huntsAhead } from "./deck.tsx";
import type { Side } from "./gathered.tsx";
import { Gathered, called, gatheredLay, kindsIn } from "./gathered.tsx";
import { useCardTip } from "./meant.ts";
import { paceOf } from "./pace.ts";
import type { PgObs, Shape } from "./shape.tsx";
import { ART, moveKey } from "./shape.tsx";
import { Maren } from "./slope.tsx";
import { Figure } from "./stays.tsx";

type Row = "home" | "down";
const OTHER: Readonly<Record<Row, Row>> = { home: "down", down: "home" };
/** `data-drop` of each place. */
const DECK_DROP: Readonly<Record<Row, string>> = { home: "deck:home", down: "deck:down" };
type Entry = DeckCard & { readonly face: CardView };

// ---- swimming over ----------------------------------------------------------------------------------------------------------

/** ms at Normal: from one place to the other, and how long the others take to close up. */
const SWIMS = 420;
const CLOSES = 260;

type Stood = { readonly cards: ReadonlyMap<string, { readonly at: Rect; readonly row: string | undefined }>; readonly kinds: ReadonlyMap<string, Rect> };
const all = (root: HTMLElement, mark: string): HTMLElement[] => [...root.querySelectorAll<HTMLElement>(`[data-${mark}]`)];
const rowAt = (el: Element): string | undefined => el.closest<HTMLElement>("[data-row]")?.dataset["row"];
const figureOf = (card: Element): Element => card.querySelector("[data-figure]") ?? card;
const stoodIn = (root: HTMLElement): Stood => ({
  cards: new Map(all(root, "deck-card").map((el) => [el.dataset["deckCard"]!, { at: designRect(figureOf(el)), row: rowAt(el) }])),
  kinds: new Map(all(root, "kind").map((el) => [el.dataset["kind"]!, designRect(el)])),
});

/**
 * Whoever changed places swims over the page as a copy of itself, its head to where it goes; the other kinds go from where
 * they stood to where they stand.
 */
function goes(root: HTMLElement, over: HTMLElement, was: Stood, pace: number): void {
  for (const el of all(root, "kind")) {
    const from = was.kinds.get(el.dataset["kind"]!);
    if (from === undefined) continue;
    const to = designRect(el);
    const [dx, dy] = [from.x - to.x, from.y - to.y];
    if (Math.hypot(dx, dy) >= 1) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: CLOSES * pace, easing: "cubic-bezier(.2, .7, .2, 1)" });
  }
  for (const el of all(root, "deck-card")) {
    const from = was.cards.get(el.dataset["deckCard"]!);
    if (from === undefined || from.row === rowAt(el)) continue;
    const figure = figureOf(el) as HTMLElement;
    const to = designRect(figure);
    const copy = document.createElement("div");
    copy.append(...[...figure.childNodes].map((x) => x.cloneNode(true)));
    copy.setAttribute("data-fx", "swims");
    Object.assign(copy.style, { position: "absolute", left: `${to.x}px`, top: `${to.y}px`, width: `${to.w}px`, height: `${to.h}px` });
    over.append(copy);
    figure.style.opacity = "0";
    const [dx, dy, back] = [from.at.x - to.x, from.at.y - to.y, from.at.x > to.x];
    const at = (k: number, up: number, turn: number, flip: boolean): string => `translate(${dx * k}px, ${dy * k - up}px) rotate(${back ? -turn : turn}deg) scaleX(${flip ? -1 : 1})`;
    void copy
      .animate(
        [
          { transform: at(1, 0, 0, false), easing: "ease-in" },
          { offset: 0.14, transform: at(0.97, 4, -5, back), easing: "cubic-bezier(.4, .1, .4, 1)" },
          { offset: 0.86, transform: at(0.03, 6, 4, back), easing: "ease-out" },
          { transform: at(0, 0, 0, false) },
        ],
        { duration: SWIMS * pace },
      )
      .finished.catch(() => undefined)
      .then(() => {
        copy.remove();
        figure.style.opacity = "";
      });
  }
}

/** Calls `lift` once a finger's press moves. */
function onceMoved(e: PointerEvent, lift: () => void): void {
  const done = (): void => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", done);
    window.removeEventListener("pointercancel", done);
  };
  const move = (ev: PointerEvent): void => {
    if (ev.pointerId !== e.pointerId || Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 8) return;
    done();
    lift();
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", done);
  window.addEventListener("pointercancel", done);
}

const ARROWS: Readonly<Record<string, readonly [number, number]>> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

/** Whoever an arrow goes to from `now`: the nearest that way, what lies aside counted double; along a line with nobody left, the next one drawn. */
function besides(every: readonly HTMLElement[], now: HTMLElement, [dx, dy]: readonly [number, number]): HTMLElement | undefined {
  const middle = (el: HTMLElement): readonly [number, number] => {
    const r = designRect(el);
    return [r.x + r.w / 2, r.y + r.h / 2];
  };
  const [x, y] = middle(now);
  const that = every.flatMap((el) => {
    const [u, v] = middle(el);
    const [along, aside] = dx !== 0 ? [(u - x) * dx, Math.abs(v - y)] : [(v - y) * dy, Math.abs(u - x)];
    return along > 4 && (dx === 0 || aside < designRect(now).h) ? [{ el, far: along + 2 * aside }] : [];
  });
  return that.sort((a, b) => a.far - b.far)[0]?.el ?? (dx === 0 ? undefined : every[every.indexOf(now) + dx]);
}

// ---- the page ---------------------------------------------------------------------------------------------------------------

/** The deck's page (gang.tsx `GangDrawer`): it reads the newest observation, so a second tap never waits for the first. */
export function Going(props: ViewProps<Shape>) {
  const o = props.model.obs;
  return o === null || o.deck === null ? null : <Both {...props} o={o} deck={o.deck} />;
}

function Both(props: ViewProps<Shape> & { readonly o: PgObs; readonly deck: DeckView }) {
  const { o, deck, box, model: m } = props;
  const phone = box.form === "phone";
  const root = useRef<HTMLDivElement>(null);
  const over = useRef<HTMLDivElement>(null);
  const was = useRef<Stood | null>(null);
  const moved = useRef<number | null>(null);
  const [no, setNo] = useState<{ readonly uid: number; readonly n: number } | null>(null);
  const [key, setKey] = useState<number | null>(null);
  const held = useSyncExternalStore(drags.subscribe, drags.get, drags.get);
  const pace = paceOf(m.shell.settings);
  const act = o.run.act;

  const cards = useMemo(() => {
    const faces = new Map(o.run.deck.map((c) => [c.uid as number, c]));
    return new Map(deck.cards.flatMap((c): [number, Entry][] => (c.stands === "follows" || !faces.has(c.uid) ? [] : [[c.uid, { ...c, face: faces.get(c.uid)! }]])));
  }, [o, deck]);
  const here = (is: (c: Entry) => boolean): CardView[] => [...cards.values()].filter(is).map((c) => c.face);
  const home = here((c) => c.home);
  const kinds = { home: kindsIn(home), down: kindsIn(here((c) => !c.home && c.stands === "counts")) };
  const spare = deck.down - deck.least;
  const every = kindsIn(here((c) => c.stands === "counts")).length;
  const lay = gatheredLay(box, Math.min(cards.size, Math.max(kinds.home.length, home.length + Math.max(0, spare))), every);
  const plain = deck.cards.flatMap((c) => (c.stands === "follows" ? [{ uid: c.uid, card: o.run.deck.find((x) => x.uid === c.uid)?.card as string | undefined }] : []));
  const legal = useMemo(() => new Set(m.legal.map((x) => x.key as string)), [m.legal]);
  const keyOf = (c: Entry): ActionKey | null => {
    const k = moveKey(c.uid, OTHER[c.home ? "home" : "down"]);
    return legal.has(k) ? k : null;
  };
  const why = (c: Entry): string => (c.stands === "always" ? DECK_WORDS.always(called(c.face)) : o.gang === null ? DECK_WORDS.later : DECK_WORDS.cannot(called(c.face), act, deck.least));

  const refuse = (c: Entry): void => {
    setNo((x) => ({ uid: c.uid, n: (x?.n ?? 0) + 1 }));
    if (pace > 0) carriedBack(root.current?.querySelector(`[data-deck-card="${c.uid}"] [data-figure]`) ?? null, { x: c.home ? 1 : -1, y: 0 });
  };
  useEffect(() => {
    if (no === null) return;
    const t = setTimeout(() => setNo(null), 2600);
    return () => clearTimeout(t);
  }, [no]);

  /** Where every one stands as one is moved; `from`: where the one let go was held. */
  const moving = (uid: number, from?: Rect): void => {
    if (root.current === null) return;
    const now = stoodIn(root.current);
    const mine = now.cards.get(`${uid}`);
    was.current = from === undefined || mine === undefined ? now : { ...now, cards: new Map(now.cards).set(`${uid}`, { ...mine, at: from }) };
    moved.current = uid;
    setNo(null);
    tips.lifted(-1);
  };
  const homes = home.map((c) => c.uid).join(" ");
  useLayoutEffect(() => {
    const [from, uid] = [was.current, moved.current];
    was.current = moved.current = null;
    if (from === null || uid === null || root.current === null || over.current === null) return;
    const el = root.current.querySelector<HTMLElement>(`[data-deck-card="${uid}"]`);
    el?.scrollIntoView({ block: "nearest", inline: "nearest" });
    if (pace > 0) goes(root.current, over.current, from, pace);
    focusQuietly(el?.querySelector("button") ?? null);
  }, [homes]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      const to = ARROWS[e.key];
      const el = root.current;
      if (to === undefined || el === null || e.altKey || e.ctrlKey || e.metaKey || el.closest("[inert]") !== null) return;
      const buttons = all(el, "deck-card").flatMap((x) => x.querySelector("button") ?? []);
      const now = buttons.find((x) => x === document.activeElement);
      const next = now === undefined ? buttons[0] : besides(buttons, now, to);
      e.preventDefault();
      next?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const press = (c: Entry) => (e: ReactPointerEvent<HTMLElement>): void => {
    if (o.gang === null) return;
    const row: Row = c.home ? "home" : "down";
    const card = designRect(figureOf(e.currentTarget));
    const event = e.nativeEvent;
    const lift = (): void =>
      startDrag({
        uid: c.uid,
        from: row,
        event,
        card,
        blocked: () => m.shell.replayKind === "other",
        onDrop: (_uid, target, at: DragState) => {
          if (target !== DECK_DROP[OTHER[row]]) return "none";
          const k = keyOf(c);
          if (k === null) {
            refuse(c);
            return "none";
          }
          moving(c.uid, { x: at.x - at.grab.x, y: at.y - at.grab.y, w: at.w, h: at.h });
          props.send({ kind: "act", key: k });
          return "taken";
        },
      });
    if (event.pointerType === "mouse") lift();
    else onceMoved(event, lift);
  };

  const first = key !== null && cards.has(key) ? key : ((kinds.home[0] ?? kinds.down[0])?.cards[0]?.uid ?? null);
  const side = (row: Row, more: Pick<Side, "head" | "count" | "beside" | "under" | "none" | "swims" | "apart">): Side => ({ name: row, zone: `deck-${row}`, kinds: kinds[row], drop: DECK_DROP[row], lit: held !== null && held.over === DECK_DROP[row] && held.from !== row, ...more });
  const hunt = huntsAhead(o.run.map);
  const sources = <Sources plain={plain} line={deck.sources} phone={phone} />;
  const hers = phone ? 74 : 190;
  return (
    <div ref={root} style={{ display: "contents" }}>
      <Gathered
        box={box}
        act={act}
        lay={lay}
        pace={pace}
        art={ART.stop(`rest-${act}-out`)}
        left={side("home", { head: DECK_WORDS.home, count: home.length, under: null, none: DECK_WORDS.all, swims: false })}
        right={side("down", {
          head: DECK_WORDS.down,
          count: deck.down,
          ...(phone ? { beside: sources } : {}),
          under: (
            <>
              <span key={no?.n ?? 0} className="gathered-word" data-words="least" style={no === null ? undefined : { color: "var(--game-lit)" }}>{DECK_WORDS.needs(act, deck.least, spare)}</span>
              {!phone && sources}
            </>
          ),
          none: null,
          swims: true,
          apart: kindsIn(here((c) => !c.home && c.stands !== "counts")),
        })}
        press={(x, _side, figure) => {
          const c = cards.get(x.uid)!;
          return <Mine c={c} k={keyOf(c)} phone={phone} tab={c.uid === first} lifted={held?.uid === c.uid} no={no?.uid === c.uid} why={why(c)} onDown={press(c)} onFocus={() => setKey(c.uid)} onMove={() => moving(c.uid)} onNo={() => (sayTouch("refused", { kind: "card", id: `${c.uid}`, zone: c.home ? "home" : "down" }), refuse(c))}>{figure}</Mine>;
        }}
        under={(x, pointed) => {
          const c = cards.get(x.uid)!;
          return (
            <>
              {pointed && no?.uid !== c.uid && <span className="gathered-word" style={{ fontSize: 22, lineHeight: 1.15, textWrap: "balance" }}>{keyOf(c) === null ? why(c) : c.home ? DECK_WORDS.take(called(x)) : DECK_WORDS.leave(called(x))}</span>}
              {c.stands === "counts" && <span className="gathered-word" data-cast={c.cast} style={{ fontSize: 18 }}>{DECK_WORDS.cast(c.cast)}</span>}
            </>
          );
        }}
      >
        <div aria-hidden="true" style={{ position: "absolute", right: phone ? 4 : 18, bottom: phone ? 2 : 10, width: hers, height: hers * 0.87, pointerEvents: "none" }}>
          <Maren act={act} w={hers} lost={lostNow(m)} />
        </div>
        {hunt.length > 0 && <span className="gathered-word" data-words="hunt" style={{ position: "absolute", bottom: phone ? 6 : 18, fontSize: phone ? 13 : 20, whiteSpace: "nowrap", ...(phone ? { left: lay.rooms.left.x } : { left: lay.rooms.left.x, width: lay.left.w - lay.rooms.left.x, textAlign: "center" }) }}>{DECK_WORDS.hunt(hunt)}</span>}
        <div ref={over} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, zIndex: "var(--z-flight)", pointerEvents: "none" }} />
        <DragLayer faceOf={(uid) => (cards.has(uid) ? faceOf(cards.get(uid)!.face, uid) : null)} draw={(face, w, h) => <div style={{ width: w, height: h }}><Figure card={(face as ReturnType<typeof faceOf>).card} w={w} h={h} /></div>} />
      </Gathered>
    </div>
  );
}

/** One of hers: a press sends it to the other place, or says why it cannot go. On a phone its card is shown as it is held. */
function Mine(props: {
  readonly c: Entry;
  readonly k: ActionKey | null;
  readonly phone: boolean;
  readonly tab: boolean;
  readonly lifted: boolean;
  readonly no: boolean;
  readonly why: string;
  readonly onDown: (e: ReactPointerEvent<HTMLElement>) => void;
  readonly onFocus: () => void;
  readonly onMove: () => void;
  readonly onNo: () => void;
  readonly children: ReactNode;
}) {
  const { c, k, phone } = props;
  const name = called(c.face);
  const says = k === null ? name : c.home ? DECK_WORDS.take(name) : DECK_WORDS.leave(name);
  const face = phone ? { extra: { key: `${c.uid}`, node: <Card face={faceOf(c.face, c.uid)} w={150} h={209} zone="gathered" tips={false} kindWord={false} wordsFirst /> } } : { hovers: false };
  const tip = useCardTip(c.face, { title: says, ...face });
  const attrs = { tabIndex: props.tab ? "0" : "-1" };
  return (
    <span data-deck-card={c.uid} data-moves={k === null ? undefined : ""} onPointerDown={props.onDown} onFocus={props.onFocus} style={{ width: "100%", height: "100%", opacity: props.lifted ? 0.3 : 1, touchAction: phone ? "none" : undefined }}>
      {k === null ? (
        <UiButton tip={tip} attrs={attrs} label={name} onClick={props.onNo}>{props.children}</UiButton>
      ) : (
        <ActionButton actionKey={k} tip={tip} attrs={attrs} label={says} onPressed={props.onMove}>{props.children}</ActionButton>
      )}
      {props.no && (
        <span role="status" className="ink" style={{ position: "absolute", left: "50%", bottom: "100%", width: phone ? 150 : 210, transform: "translateX(-50%)", padding: phone ? "4px 6px" : "8px 10px", borderRadius: 14, fontSize: phone ? 13 : 17, lineHeight: 1.25, textAlign: "center", textWrap: "balance", border: "var(--stroke-hair) solid var(--line)", pointerEvents: "none", zIndex: 9 }}>
          {props.why}
        </span>
      )}
    </span>
  );
}
