// A card is practised (the den's practice, the cleaners' and an Unknown's: rest.tsx, practise.tsx, stops.tsx). Her gang lies on
// the stones of the yard, each as itself with its name; the one pointed at comes up out of the row, and over them all is seen
// what it is now, the hoop it goes through, and what it is on the other side (2026-12-23: twelve pairs of cards at once were
// too small to read). A press on one, or on its two cards, practises it. Nobody is chosen: the first is only shown first. On a
// phone the pairs lie side by side and slide, each the button that practises it, the gang is at the foot, and a touch on one
// of them slides to its pair.

import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode, RefObject } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { CardView } from "../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, Send, Settings, Size } from "../../../packages/shell/src/game.ts";
import { useLater } from "../../../packages/shell/src/app/later.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { besideThe, faceOf, upgradesOf } from "./cards.tsx";
import { DECK_WORDS, StaysHome, inOrder } from "./deck.tsx";
import { DRAWINGS } from "./later.tsx";
import { useCardTip } from "./meant.ts";
import { paceOf } from "./pace.ts";
import type { Model, PgFace, Shape } from "./shape.tsx";
import { pageObs } from "./shape.tsx";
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
/** The room of one on the stones at the least and the most; how high a row of them is, and one of them, in one row, in two and in more. */
const PLACE = { least: 106, most: 176, one: { row: 154, figure: 86 }, two: { row: 132, figure: 64 }, many: { row: 108, figure: 48 } } as const;
/** The two cards at the largest and the least, the hoop between them as a share of their height, and the water under them. */
const PAIR = { most: 410, least: 268, hoop: 0.36, under: 22 } as const;
/** How long a pointer rests on one before it comes up, once one is up: the way from it to its cards leads over others. */
const RESTS = 70;
/** ms at Normal. */
const COMES = 240;

export type YardLay = { readonly across: number; readonly every: number; readonly high: number; readonly row: number; readonly figure: number };
/** Where `n` of them lie in a room `w` by `h`: in as few rows as they have their place in, and the cards as large as is left. */
export function yardLay(n: number, w: number, h: number): YardLay {
  const rows = Math.max(1, Math.ceil(n / Math.max(1, Math.floor(w / PLACE.least))));
  const across = Math.ceil(n / rows);
  const lies = rows > 2 ? PLACE.many : rows > 1 ? PLACE.two : PLACE.one;
  return { across, every: Math.min(PLACE.most, Math.floor(w / across)), high: Math.round(Math.max(PAIR.least, Math.min(PAIR.most, h - rows * lies.row - PAIR.under))), ...lies };
}

const CSS = `
[data-yard] [data-learner] { position: relative; }
[data-yard] [data-learner] > button { display: block; width: 100%; height: 100%; padding: 0; border: none; background: none; min-width: 0; min-height: 0; color: var(--paper); text-transform: none; outline: none; }
[data-yard] [data-learner] [data-lifts] { display: block; transition: transform 170ms cubic-bezier(.3,1.5,.5,1); }
[data-yard] [data-learner][data-up] [data-lifts] { transform: translateY(-9px) scale(1.22); }
[data-yard] [data-learner] > button:active [data-lifts] { transform: translateY(-2px) scale(1.08); transition-duration: 60ms; }
[data-yard] .yard-name { display: block; position: relative; margin-top: 27px; font-family: var(--font-display); font-size: 17px; line-height: 1.05; text-align: center; text-wrap: balance; -webkit-text-stroke: 4px var(--ink); paint-order: stroke fill; }
[data-yard] [data-up] .yard-name { color: var(--game-lit); }
[data-yard] [data-learner] > button:focus-visible .yard-name { text-decoration: underline 2px; text-underline-offset: 3px; }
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
  const at = all.indexOf(up);
  const lay = yardLay(all.length, room.w, room.h);
  const pace = paceOf(settings);
  const gang = useRef<HTMLDivElement>(null);
  const rests = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(rests.current), []);
  const points = (uid: number, soon: boolean): void => {
    clearTimeout(rests.current);
    if (soon) show(uid);
    else rests.current = setTimeout(() => show(uid), RESTS);
  };
  // Where the one that is up lies, from the middle of its card.
  const col = at % lay.across, row = Math.floor(at / lay.across), last = Math.min(lay.across, all.length - row * lay.across);
  const dx = (col - (last - 1) / 2) * lay.every + lay.high * (CARD_SHAPE + PAIR.hoop) * 0.5;
  const dy = lay.high / 2 + PAIR.under + (row + 0.3) * lay.row;
  // A finger points as it presses: its first touch on one shows it, and the next practises it.
  const finger = useRef(false);
  const { it } = useLater(DRAWINGS);
  const lies = useMemo(() => it === null ? [] : Array.from({ length: Math.ceil(all.length / lay.across) }, (_, i) => it.stonesArt(act, Math.min(lay.across, all.length - i * lay.across), lay.every, i)), [it, act, all.length, lay.across, lay.every]);
  return (
    <div data-yard={pace === 0 ? "still" : "alive"} className="col" style={{ width: "100%", alignItems: "center", gap: PAIR.under, ...vars({ "--ms": `${Math.round(COMES * pace)}ms` }) }}>
      <style>{CSS}</style>
      <div key={up.was.uid} data-pair={up.was.uid} className="yard-pair row" onClick={() => gang.current?.querySelector<HTMLButtonElement>("[data-up] > button")?.click()} style={{ alignItems: "center", justifyContent: "center", gap: 0, flexWrap: "nowrap", ...vars({ "--dx": `${Math.round(dx)}px`, "--dy": `${Math.round(dy)}px` }) }}>
        <Two of={up} high={lay.high} zone={zone} act={act} phone={false} />
      </div>
      <div ref={gang} data-zone={zone} style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", width: lay.every * lay.across, position: "relative" }}>
        {lies.map((src, i) => <img key={i} aria-hidden="true" alt="" draggable={false} src={src} style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", maxWidth: "none", top: i * lay.row + lay.figure - 22, pointerEvents: "none" }} />)}
        {all.map((x) => {
          const uid = x.was.uid as number;
          return (
            <span
              key={uid}
              data-learner={uid}
              {...(x === up ? { "data-up": "" } : {})}
              style={{ width: lay.every, height: lay.row }}
              onPointerEnter={(e: ReactPointerEvent) => e.pointerType !== "touch" && points(uid, shown === null)}
              onPointerLeave={() => clearTimeout(rests.current)}
              onFocus={() => !finger.current && points(uid, true)}
              onPointerDownCapture={(e) => { finger.current = e.pointerType === "touch" && x !== up; points(uid, true); }}
              onClickCapture={(e) => { if (finger.current) e.stopPropagation(); finger.current = false; }}
            >
              <ActionButton actionKey={x.k} tip={null}>
                <span data-lifts="" style={{ height: lay.figure }}><Figure card={x.was.card} w={Math.min(lay.every - 14, lay.figure * 1.8)} h={lay.figure} /></span>
                <span className="yard-name">{DECK_WORDS.kind(x.was.name, x.n)}</span>
              </ActionButton>
            </span>
          );
        })}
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
