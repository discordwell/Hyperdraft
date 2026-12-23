// A card is practised (the den's practice, the cleaners' and an Unknown's: rest.tsx, practise.tsx, stops.tsx). Her gang lies on
// the broad stones of the yard (slab.tsx), each with all the words it would have, the new ones marked, so the whole gang is
// read with nobody pointing; there may be more of them than the page holds, and then they slide. Beside them, always in the
// same place and never over them, stands the one pointed at: what it is now, the hoop it goes through, and what it is on the
// other side (the owner, 2026-12-23: "seeing the list of cards (e.g. when to upgrade) just doesn't work very well"). A press
// on one, or on its two cards, practises it. Nobody is chosen: the first is only shown first. On a phone the pairs lie side
// by side and slide, each the button that practises it, the gang is at the foot, and a touch on one of them slides to its pair.

import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode, RefObject } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CardView } from "../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, Send, Settings, Size } from "../../../packages/shell/src/game.ts";
import { useLater } from "../../../packages/shell/src/app/later.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { ScrollMore } from "../../../packages/shell/src/ui/ScrollMore.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { besideThe, faceOf, upgradesOf } from "./cards.tsx";
import { DECK_WORDS, StaysHome, inOrder } from "./deck.tsx";
import { DRAWINGS } from "./later.tsx";
import { useCardTip } from "./meant.ts";
import { paceOf } from "./pace.ts";
import type { Model, PgFace, Shape } from "./shape.tsx";
import { pageObs } from "./shape.tsx";
import { SLAB_CSS, SLAB_LEAST, Slab } from "./slab.tsx";
import { Figure } from "./stays.tsx";
import type { StepCard } from "./stops.tsx";
import { StopPage, stopLayout } from "./stops.tsx";

/** One of hers who can be practised: what it is, what it becomes, and the key that makes it so, null where it cannot be pressed now. */
export type Learner = { readonly was: CardView; readonly up: PgFace; readonly k: ActionKey | null };
/** The cards a hub's practice names, each with what it becomes; none for one that becomes nothing. */
export const learners = (cards: readonly StepCard[]): readonly Learner[] =>
  cards.flatMap((c): Learner[] => {
    const up = upgradesOf(faceOf(c.face, c.uid))?.[0];
    return up === undefined ? [] : [{ was: c.face as CardView, up, k: c.key }];
  });

/** One kind of card on the stones, by the one of it that is practised, and how many of it are in her deck. */
type Kind = Learner & { readonly n: number };
/**
 * One of each kind, and how many of it she has: three Rockfish are one stone (2026-12-23). Counted in her deck, since the
 * cleaners name one of each already. One that differs from its like (a Greenland Shark grown for the run) is a kind of its
 * own. Of its kind the one that goes down: what is practised at home goes down with nobody.
 */
export function kindsOf(all: readonly Learner[], deck: readonly CardView[], home: (uid: number) => boolean): readonly Kind[] {
  const kindOf = (c: CardView): string => JSON.stringify(faceOf(c, 0));
  const kinds = new Map<string, Learner>();
  for (const x of all) {
    const had = kinds.get(kindOf(x.was));
    if (had === undefined || (home(had.was.uid) && !home(x.was.uid))) kinds.set(kindOf(x.was), x);
  }
  const has = deck.map(kindOf);
  return [...kinds].map(([kind, x]) => ({ ...x, n: has.filter((k) => k === kind).length })).sort((a, b) => inOrder(a.was, b.was));
}

/** A card's face is laid out at this share of the size it is drawn at, so that its words are larger than the shell's largest. */
const DRAWN = 1.25;
/** The room between the two of a phone's pair, as a share of their height. */
const PHONE_HOOP = 0.16;
const CARD_SHAPE = 152 / 212;
/** How wide a stone is wanted, and at the most; from one to the next, how high most of them are, and how many lie side by side at the most: three to a row were read in six short lines each, and no more of them were seen. */
const STONE = { wide: 400, most: 460, gap: 8, high: 118, across: 2 } as const;
/** The two cards at the largest and the least, the hoop between them as a share of their height, and the water between them and the stones. */
const PAIR = { most: 410, least: 320, hoop: 0.36, beside: 30 } as const;
/** Room at the stones' right edge for the bar they slide by. */
const BAR = 12;
/** How long a pointer rests on one before it comes up, once one is up: the way from it to its cards leads over others. */
const RESTS = 70;
/** ms at Normal. */
const COMES = 240;

export type YardLay = { readonly across: number; readonly every: number; readonly high: number };
/** How `n` of them lie in a room `w` by `h`: in as few columns as they are all seen in, or in as many as there is room for, and the two cards beside them as large as is left. */
export function yardLay(n: number, w: number, h: number): YardLay {
  const down = Math.max(1, Math.floor((h + STONE.gap) / (STONE.high + STONE.gap)));
  const pair = (high: number): number => high * (2 * CARD_SHAPE + PAIR.hoop);
  const left = w - PAIR.beside - BAR;
  const most = Math.max(1, Math.min(STONE.across, Math.floor((left - pair(PAIR.least) + STONE.gap) / (SLAB_LEAST + STONE.gap))));
  const across = Math.min(most, Math.ceil(n / down));
  const high = Math.round(Math.max(PAIR.least, Math.min(PAIR.most, (left - across * (STONE.wide + STONE.gap)) / pair(1))));
  return { across, every: Math.min(STONE.most, Math.floor((left - pair(high) + STONE.gap) / across) - STONE.gap), high };
}

const CSS = `
[data-yard] [data-learner] { position: relative; }
[data-yard] [data-learner] > button { display: block; width: 100%; height: 100%; padding: 0; border: none; background: none; min-width: 0; min-height: 0; color: var(--paper); text-transform: none; outline: none; }
[data-yard] [data-slab] > * { transition: transform 170ms cubic-bezier(.3,1.5,.5,1), filter 120ms; }
[data-yard] [data-slab] > img { filter: brightness(.92); }
[data-yard] [data-up] [data-slab] > img { filter: none; }
[data-yard] [data-up] [data-slab] > [data-lifts] { transform: translateY(-4px) scale(1.2); }
[data-yard] [data-learner] > button:active [data-slab] > * { transform: translateY(2px); transition-duration: 60ms; }
[data-yard] [data-stones] { display: grid; overflow-y: auto; overflow-x: hidden; scrollbar-width: thin; scrollbar-color: var(--line) transparent; overscroll-behavior: contain; }
[data-yard] .yard-name { display: block; position: relative; margin-top: 27px; font-family: var(--font-display); font-size: 17px; line-height: 1.05; text-align: center; text-wrap: balance; -webkit-text-stroke: 4px var(--ink); paint-order: stroke fill; }
[data-yard] [data-up] .yard-name { color: var(--game-lit); }
[data-yard] [data-learner] > button:focus-visible :is(.yard-name, [data-slab-name]) { text-decoration: underline 2px; text-underline-offset: 3px; }
[data-yard] .yard-pair { cursor: pointer; }
[data-yard] [data-was] .card-new { background: var(--yard-goes); box-shadow: 0 0 0 2px var(--yard-goes); --yard-goes: color-mix(in srgb, var(--ink) 15%, transparent); }
[data-yard] button[data-learner]:hover:not(:focus-visible) { outline: none; }
[data-yard="still"] * { transition: none !important; }
@keyframes yard-was { from { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(.2); } 45% { opacity: 1; } }
@keyframes yard-up { from { opacity: 0; transform: translateX(-46%) scale(.86); } 30% { opacity: 0; } }
@keyframes yard-hoop { from { opacity: 0; transform: scale(.8) rotate(9deg); } }
[data-yard="alive"] [data-was] { animation: yard-was var(--ms) cubic-bezier(.2,.85,.3,1) backwards; }
[data-yard="alive"] [data-becomes] { animation: yard-up calc(var(--ms) * 1.35) cubic-bezier(.2,.85,.3,1) backwards; }
[data-yard="alive"] [data-hoop] { animation: yard-hoop var(--ms) cubic-bezier(.3,1.4,.5,1) backwards; }
`;

const vars = (o: Readonly<Record<string, string>>): CSSProperties => o as CSSProperties;

/** A card's face `high` px high, its words `DRAWN` times the shell's. */
export function Face(props: { readonly face: PgFace; readonly high: number; readonly zone?: string; readonly drawn: number }) {
  const w = Math.round((props.high * CARD_SHAPE) / props.drawn), h = Math.round(props.high / props.drawn);
  return (
    <span data-drawn={props.drawn} style={{ position: "relative", display: "block", flex: "none", width: w * props.drawn, height: h * props.drawn }}>
      <span style={{ position: "absolute", left: 0, top: 0, width: w, height: h, transformOrigin: "0 0", transform: `scale(${props.drawn})` }}>
        <Card face={props.face} w={w} h={h} {...(props.zone === undefined ? {} : { zone: props.zone })} tips={props.drawn > 1} kindWord={false} />
      </span>
    </span>
  );
}

/** One of a desk's two cards, saying what its own words mean; a press on it is the pair's. */
function Side(props: { readonly name: "was" | "becomes"; readonly of: Learner; readonly text: string; readonly children: ReactNode }) {
  const { was } = props.of;
  const tip = useCardTip({ card: was.card, name: was.name, text: props.text }, { acts: true, focusable: false });
  return <span {...tip} {...{ [`data-${props.name}`]: "" }} style={{ position: "relative", display: "flex" }}>{props.children}</span>;
}

/** What it is, the hoop, and what it becomes. */
function Two(props: { readonly of: Learner; readonly high: number; readonly zone: string; readonly act: number; readonly phone: boolean }) {
  const { of, high, zone, phone } = props;
  const { it } = useLater(DRAWINGS);
  const drawn = phone ? 1 : DRAWN, room = Math.round(high * (phone ? PHONE_HOOP : PAIR.hoop)), ry = Math.round(high * 0.27), rx = Math.round(ry * 0.3);
  return (
    <>
      <Side name="was" of={of} text={of.was.text}><Face face={besideThe(faceOf(of.was, of.was.uid), of.up)} high={high} zone={zone} drawn={drawn} /></Side>
      <span aria-hidden="true" style={{ position: "relative", flex: "none", display: "grid", placeItems: "center", width: room, height: 2 * ry + 20 }}>
        {!phone && it !== null && <span data-hoop="" style={{ position: "absolute", left: "50%", top: "50%", width: 2 * rx + 20, height: 2 * ry + 20, marginLeft: -rx - 10, marginTop: -ry - 10 }} dangerouslySetInnerHTML={{ __html: it.hoopArt(props.act, rx * 2, ry * 2, false) + `<i style="position:absolute;inset:0">${it.hoopArt(props.act, rx * 2, ry * 2, true)}</i>` }} />}
        <span className="display" style={{ position: "relative", fontSize: phone ? 20 : 52, lineHeight: 1, WebkitTextStroke: "7px var(--ink)", paintOrder: "stroke fill" }}>→</span>
      </span>
      <Side name="becomes" of={of} text={of.up.text}>
        <StaysHome uid={of.was.uid} />
        <Face face={besideThe(of.up, of.was)} high={high} drawn={drawn} />
      </Side>
    </>
  );
}

/** What a page says over its yard, and what stands at its foot. */
type YardPage = {
  readonly m: Model;
  readonly box: DesignBox;
  readonly send: Send<Shape>;
  readonly region: string;
  readonly zone: string;
  readonly all: readonly Learner[];
  /** The page's title and what is said under it, `under` px of that. */
  readonly title: ReactNode;
  readonly under: number;
  /** The way back, and what else can be done here. */
  readonly foot: ReactNode | null;
} & Pick<Parameters<typeof StopPage>[0], "behind" | "met">;

export function YardPage(props: YardPage) {
  const { m, box, send, region, zone, title, under, foot, behind, met } = props;
  const o = pageObs(m)!;
  const home = new Set((o.deck?.cards ?? []).flatMap((c) => (c.home ? [c.uid] : [])));
  const all = kindsOf(props.all, o.run.deck, (uid) => home.has(uid));
  const act = o.run.act;
  const pairs = useRef<HTMLDivElement>(null);
  const [at, slid] = useState(0);
  const page = { m, box, send, region, ...(behind === undefined ? {} : { behind }), ...(met === undefined ? {} : { met }) };
  if (box.form !== "phone") {
    const l = stopLayout(box, o, foot !== null);
    const room = { w: l.body.w - 2 * (l.pad + l.side), h: l.body.h - 2 * l.pad - l.head - l.gap - under };
    return <StopPage {...page} head={title} foot={foot}>{all.length > 0 && <Stones all={all} zone={zone} act={act} room={room} settings={m.shell.settings} />}</StopPage>;
  }
  const l = stopLayout(box, o, true);
  // Her gang is at the foot here, also where the page it is of has none (an Unknown's).
  const stands = met === undefined ? {} : { met: { ...met, words: l.body } };
  return (
    <StopPage {...page} {...stands} head={null} foot={<><Strip all={all} at={at} to={(i) => void pairs.current?.scrollTo({ left: i * pairs.current.clientWidth, behavior: "smooth" })} />{foot}</>}>
      <Slides all={all} zone={zone} act={act} room={{ w: l.body.w - 2 * l.pad, h: l.body.h - 2 * l.pad }} title={title} pairs={pairs} slid={slid} />
    </StopPage>
  );
}

type Lies = { readonly all: readonly Kind[]; readonly zone: string; readonly act: number; /** The room for them. */ readonly room: Size };

function Stones({ all, zone, act, room, settings }: Lies & { readonly settings: Pick<Settings, "motion" | "speed"> }) {
  const [shown, show] = useState<number | null>(null);
  const up = all.find((x) => x.was.uid === shown) ?? all[0]!;
  const lay = yardLay(all.length, room.w, room.h);
  const pace = paceOf(settings);
  const gang = useRef<HTMLDivElement>(null);
  const pair = useRef<HTMLDivElement>(null);
  const rests = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(rests.current), []);
  const points = (uid: number, soon: boolean): void => {
    clearTimeout(rests.current);
    if (soon) show(uid);
    else rests.current = setTimeout(() => show(uid), RESTS);
  };
  const lifted = () => gang.current?.querySelector<HTMLElement>("[data-up]") ?? null;
  // The two cards come from where the one that is up lies, in the page's own px.
  useLayoutEffect(() => {
    const from = lifted()?.getBoundingClientRect(), to = pair.current;
    if (from === undefined || to === null) return;
    const at = to.getBoundingClientRect(), px = at.width / Math.max(1, to.offsetWidth);
    to.style.setProperty("--dx", `${Math.round((from.left + 50 * px - at.left - at.width * 0.2) / px)}px`);
    to.style.setProperty("--dy", `${Math.round((from.top + from.height / 2 - at.top - at.height / 2) / px)}px`);
  }, [up.was.uid]);
  // A finger points as it presses: its first touch on one shows it, and the next practises it.
  const finger = useRef(false);
  return (
    <div data-yard={pace === 0 ? "still" : "alive"} className="row" style={{ width: "100%", height: room.h, alignItems: "center", justifyContent: "center", flexWrap: "nowrap", gap: PAIR.beside, ...vars({ "--ms": `${Math.round(COMES * pace)}ms` }) }}>
      <style>{CSS + SLAB_CSS}</style>
      <div
        key={up.was.uid}
        ref={pair}
        data-pair={up.was.uid}
        className="yard-pair row"
        onClick={() => lifted()?.querySelector("button")?.click()}
        onWheel={(e) => void gang.current?.scrollBy({ top: e.deltaY })}
        style={{ flex: "none", alignItems: "center", justifyContent: "center", gap: 0, flexWrap: "nowrap" }}
      >
        <Two of={up} high={lay.high} zone={zone} act={act} phone={false} />
      </div>
      <div data-zone={zone} className="col" style={{ flex: "none", maxHeight: "100%", gap: 0 }}>
        <div ref={gang} data-stones="" style={{ gridTemplateColumns: `repeat(${lay.across}, ${lay.every}px)`, gap: STONE.gap, paddingRight: BAR, minHeight: 0 }}>
          {all.map((x, i) => {
            const uid = x.was.uid as number;
            return (
              <span
                key={uid}
                data-learner={uid}
                {...(x === up ? { "data-up": "" } : {})}
                onPointerEnter={(e: ReactPointerEvent) => e.pointerType !== "touch" && points(uid, shown === null)}
                onPointerLeave={() => clearTimeout(rests.current)}
                onFocus={() => !finger.current && points(uid, true)}
                onPointerDownCapture={(e) => { finger.current = e.pointerType === "touch" && x !== up; points(uid, true); }}
                onClickCapture={(e) => { if (finger.current) e.stopPropagation(); finger.current = false; }}
              >
                <ActionButton actionKey={x.k} tip={null}>
                  <Slab face={besideThe(x.up, x.was)} name={DECK_WORDS.kind(x.was.name, x.n)} act={act} w={lay.every} seed={i} />
                </ActionButton>
              </span>
            );
          })}
        </div>
        <ScrollMore list={gang} name="yard" bare />
      </div>
    </div>
  );
}

/** The pairs of a phone, one at a time across the page, and the page's title at the side of them. */
function Slides({ all, zone, act, room, title, pairs, slid }: Lies & { readonly title: ReactNode; readonly pairs: RefObject<HTMLDivElement | null>; readonly slid: (at: number) => void }) {
  const high = Math.min(room.h, 300);
  const side = (room.w - high * (2 * CARD_SHAPE + PHONE_HOOP)) / 2;
  return (
    <div data-yard="still" style={{ position: "relative", width: "100%", height: high }}>
      <style>{CSS}</style>
      <div ref={pairs} data-zone={zone} onScroll={(e) => slid(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} style={{ display: "flex", overflowX: "auto", overflowY: "hidden", scrollSnapType: "x mandatory", scrollbarWidth: "none", overscrollBehaviorX: "contain" }}>
        {all.map((x) => (
          <Slide key={x.was.uid} of={x} high={high} zone={zone} act={act} />
        ))}
      </div>
      <div className="col" style={{ position: "absolute", left: 0, top: 0, width: side - 10, height: "100%", justifyContent: "center", alignItems: "center", textAlign: "center", gap: 2, pointerEvents: "none" }}>
        <span className="col" style={{ pointerEvents: "auto", alignItems: "center" }}>{title}</span>
      </div>
    </div>
  );
}

/** One pair of a phone's, the button that practises it; held, it says what it does and has the way to the card's page. */
function Slide(props: { readonly of: Learner; readonly high: number; readonly zone: string; readonly act: number }) {
  const { was, up, k } = props.of;
  const tip = useCardTip({ card: was.card, name: was.name, text: up.text }, { title: `Practise ${was.name}` });
  return (
    <span style={{ flex: "0 0 100%", display: "flex", justifyContent: "center", scrollSnapAlign: "center" }}>
      <ActionButton actionKey={k} tip={tip} attrs={{ "data-pair": String(was.uid) }} style={{ display: "flex", alignItems: "center", padding: 0, border: "none", background: "none", minHeight: 0, textTransform: "none" }}>
        <Two {...props} phone />
      </ActionButton>
    </span>
  );
}

/** One of the gang at a phone's foot. */
const STRIP = { every: 94, figure: 32, high: 54 } as const;
function Strip(props: { readonly all: readonly Kind[]; readonly at: number; readonly to: (i: number) => void }) {
  const strip = useRef<HTMLDivElement>(null);
  // `scrollTo` gives a promise in some browsers, which is no clean-up.
  useEffect(() => void strip.current?.scrollTo({ left: (props.at + 0.5) * STRIP.every - strip.current.clientWidth / 2, behavior: "smooth" }), [props.at]);
  return (
    <div ref={strip} data-yard="still" style={{ flex: "1 1 0", minWidth: 0, display: "flex", overflowX: "auto", scrollbarWidth: "none", height: STRIP.high }}>
      {props.all.map((x, i) => (
        <button key={x.was.uid} type="button" aria-label={DECK_WORDS.kind(x.was.name, x.n)} data-learner={x.was.uid} {...(i === props.at ? { "data-up": "" } : {})} onClick={() => props.to(i)} style={{ flex: `0 0 ${STRIP.every}px`, padding: 0, border: "none", background: "none", color: "var(--paper)", textTransform: "none", minHeight: STRIP.high, minWidth: 0 }}>
          <span style={{ display: "block", height: STRIP.figure, paddingTop: 3, scale: i === props.at ? "1.12" : undefined }}><Figure card={x.was.card} w={STRIP.every - 26} h={STRIP.figure - 3} /></span>
          <span className="yard-name" style={{ fontSize: 12, marginTop: 5, whiteSpace: "nowrap", letterSpacing: 0 }}>{DECK_WORDS.kind(x.was.name, x.n)}</span>
        </button>
      ))}
    </div>
  );
}
