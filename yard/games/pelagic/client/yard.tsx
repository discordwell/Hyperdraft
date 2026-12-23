// A card is practised (the den's practice, the cleaners' and an Unknown's: rest.tsx, practise.tsx, stops.tsx). Her gang lies on
// the stones of the yard, each as itself with its name; the one pointed at comes up out of the row, and over them all is seen
// what it is now, the hoop it goes through, and what it is on the other side (2026-12-23: twelve pairs of cards at once were
// too small to read). A press on one, or on its two cards, practises it. Nobody is chosen: the first is only shown first. On a
// phone the pairs themselves lie side by side and slide, each the button that practises it, and a touch on one of the gang
// slides to its pair.

import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { CardFaceView, CardView } from "../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, Settings, Size } from "../../../packages/shell/src/game.ts";
import { useLater } from "../../../packages/shell/src/app/later.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { betterThan, faceOf } from "./cards.tsx";
import { StaysHome, inOrder } from "./deck.tsx";
import { DEEP } from "./later.tsx";
import { paceOf } from "./offered.tsx";
import type { PgFace } from "./shape.tsx";
import { Figure } from "./stays.tsx";

/** One of hers who can be practised: what it is, what it becomes, and the key that makes it so, null where it cannot be pressed now. */
export type Learner = { readonly was: CardView; readonly up: PgFace; readonly k: ActionKey | null };
/** What it becomes, as the engine's list of what can be improved has it. */
export const becomes = (up: CardFaceView, uid: number): PgFace => faceOf(up, -uid);

/** A card's face is laid out at this share of the size it is drawn at, so that its words are larger than the shell's largest. */
const DRAWN = 1.25;
const CARD_SHAPE = 152 / 212;
/** The room of one on the stones at the least and the most, how high a row of them is, and one of them. */
const PLACE = { least: 106, most: 150, high: 132, figure: 64 } as const;
/** The two cards at the largest and the least, the hoop between them as a share of their height, and the water under them. */
const PAIR = { most: 410, least: 268, hoop: 0.36, under: 22 } as const;
/** How long a pointer rests on one before it comes up, once one is up: the way from it to its cards leads over others. */
const RESTS = 70;
/** ms at Normal. */
const COMES = 240;

export type YardLay = { readonly across: number; readonly rows: number; readonly every: number; readonly high: number };
/** Where `n` of them lie in a room `w` by `h`: in as few rows as they have their place in, and the cards as large as is left. */
export function yardLay(n: number, w: number, h: number): YardLay {
  const rows = Math.max(1, Math.ceil(n / Math.max(1, Math.floor(w / PLACE.least))));
  const across = Math.ceil(n / rows);
  return { across, rows, every: Math.min(PLACE.most, Math.floor(w / across)), high: Math.round(Math.max(PAIR.least, Math.min(PAIR.most, h - rows * PLACE.high - PAIR.under))) };
}

const CSS = `
[data-yard] [data-learner] { position: relative; }
[data-yard] [data-learner] > button { display: block; width: 100%; height: 100%; padding: 0; border: none; background: none; min-width: 0; min-height: 0; color: var(--paper); text-transform: none; outline: none; }
[data-yard] [data-learner] [data-lifts] { display: block; transition: transform 170ms cubic-bezier(.3,1.5,.5,1); }
[data-yard] [data-learner][data-up] [data-lifts] { transform: translateY(-9px) scale(1.22); }
[data-yard] [data-learner] > button:active [data-lifts] { transform: translateY(-2px) scale(1.08); transition-duration: 60ms; }
[data-yard] .yard-name { display: block; position: relative; margin-top: 25px; font-family: var(--font-display); font-size: 17px; line-height: 1.05; text-align: center; text-wrap: balance; -webkit-text-stroke: 4px var(--ink); paint-order: stroke fill; }
[data-yard] [data-up] .yard-name { color: var(--game-lit); }
[data-yard] [data-learner] > button:focus-visible .yard-name { text-decoration: underline 2px; text-underline-offset: 3px; }
[data-yard] .yard-pair { cursor: pointer; }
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
function Face(props: { readonly face: PgFace; readonly high: number; readonly zone?: string; readonly drawn: number }) {
  const w = Math.round((props.high * CARD_SHAPE) / props.drawn), h = Math.round(props.high / props.drawn);
  return (
    <span data-drawn={props.drawn} style={{ position: "relative", display: "block", flex: "none", width: w * props.drawn, height: h * props.drawn }}>
      <span style={{ position: "absolute", left: 0, top: 0, width: w, height: h, transformOrigin: "0 0", transform: `scale(${props.drawn})` }}>
        <Card face={props.face} w={w} h={h} {...(props.zone === undefined ? {} : { zone: props.zone })} tips={props.drawn > 1} kindWord={false} />
      </span>
    </span>
  );
}

/** What it is, the hoop, and what it becomes. */
function Two(props: { readonly of: Learner; readonly high: number; readonly zone: string; readonly act: number; readonly phone: boolean }) {
  const { of, high, zone, phone } = props;
  const { it } = useLater(DEEP);
  const drawn = phone ? 1 : DRAWN, room = Math.round(high * (phone ? 0.16 : PAIR.hoop)), ry = Math.round(high * 0.27), rx = Math.round(ry * 0.3);
  return (
    <>
      <span data-was="" style={{ display: "block" }}><Face face={faceOf(of.was, of.was.uid)} high={high} zone={zone} drawn={drawn} /></span>
      <span aria-hidden="true" style={{ position: "relative", flex: "none", display: "grid", placeItems: "center", width: room, height: 2 * ry + 20 }}>
        {!phone && it !== null && <span data-hoop="" style={{ position: "absolute", left: "50%", top: "50%", width: 2 * rx + 20, height: 2 * ry + 20, marginLeft: -rx - 10, marginTop: -ry - 10 }} dangerouslySetInnerHTML={{ __html: it.hoopArt(props.act, rx * 2, ry * 2, false) + `<i style="position:absolute;inset:0">${it.hoopArt(props.act, rx * 2, ry * 2, true)}</i>` }} />}
        <span className="display" style={{ position: "relative", fontSize: phone ? 20 : 52, lineHeight: 1, WebkitTextStroke: "7px var(--ink)", paintOrder: "stroke fill" }}>→</span>
      </span>
      <span data-becomes="" style={{ position: "relative", display: "flex" }}>
        <StaysHome uid={of.was.uid} />
        <Face face={betterThan(of.up, of.was)} high={high} drawn={drawn} />
      </span>
    </>
  );
}

export type YardProps = { readonly all: readonly Learner[]; readonly zone: string; readonly act: number; readonly box: DesignBox; /** The room for it, under the page's title. */ readonly room: Size; readonly settings: Pick<Settings, "motion" | "speed"> };

export function Yard(props: YardProps) {
  const all = [...props.all].sort((a, b) => inOrder(a.was, b.was));
  return all.length === 0 ? null : props.box.form === "phone" ? <Slides {...props} all={all} /> : <Stones {...props} all={all} />;
}

function Stones({ all, zone, act, room, settings }: YardProps) {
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
  const dy = lay.high / 2 + PAIR.under + (row + 0.3) * PLACE.high;
  // A finger points as it presses: its first touch on one shows it, and the next practises it.
  const finger = useRef(false);
  const { it } = useLater(DEEP);
  const lies = useMemo(() => it === null ? [] : Array.from({ length: Math.ceil(all.length / lay.across) }, (_, i) => it.stonesArt(act, Math.min(lay.across, all.length - i * lay.across), lay.every, i)), [it, act, all.length, lay.across, lay.every]);
  return (
    <div data-yard={pace === 0 ? "still" : "alive"} className="col" style={{ width: "100%", alignItems: "center", gap: PAIR.under, ...vars({ "--ms": `${Math.round(COMES * pace)}ms` }) }}>
      <style>{CSS}</style>
      <div key={up.was.uid} data-pair={up.was.uid} className="yard-pair row" onClick={() => gang.current?.querySelector<HTMLButtonElement>("[data-up] > button")?.click()} style={{ alignItems: "center", justifyContent: "center", gap: 0, flexWrap: "nowrap", ...vars({ "--dx": `${Math.round(dx)}px`, "--dy": `${Math.round(dy)}px` }) }}>
        <Two of={up} high={lay.high} zone={zone} act={act} phone={false} />
      </div>
      <div ref={gang} data-zone={zone} style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", width: lay.every * lay.across, position: "relative" }}>
        {lies.map((src, i) => <img key={i} aria-hidden="true" alt="" draggable={false} src={src} style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", maxWidth: "none", top: i * PLACE.high + PLACE.figure - 20, pointerEvents: "none" }} />)}
        {all.map((x) => {
          const uid = x.was.uid as number;
          return (
            <span
              key={uid}
              data-learner={uid}
              {...(x === up ? { "data-up": "" } : {})}
              style={{ width: lay.every, height: PLACE.high }}
              onPointerEnter={(e: ReactPointerEvent) => e.pointerType !== "touch" && points(uid, shown === null)}
              onPointerLeave={() => clearTimeout(rests.current)}
              onFocus={() => !finger.current && points(uid, true)}
              onPointerDownCapture={(e) => { finger.current = e.pointerType === "touch" && x !== up; points(uid, true); }}
              onClickCapture={(e) => { if (finger.current) e.stopPropagation(); finger.current = false; }}
            >
              <ActionButton actionKey={x.k} tip={null}>
                <span data-lifts="" style={{ height: PLACE.figure }}><Figure card={x.was.card} w={Math.min(lay.every - 14, 118)} h={PLACE.figure} /></span>
                <span className="yard-name">{x.was.name}</span>
              </ActionButton>
            </span>
          );
        })}
      </div>
    </div>
  );
}

/** One of the gang on a phone's strip, and what the strip leaves for the pairs. */
const STRIP = { every: 74, figure: 30, high: 52 } as const;
function Slides({ all, zone, act, room }: YardProps) {
  const pairs = useRef<HTMLDivElement>(null);
  const [at, set] = useState(0);
  const high = Math.max(150, room.h - STRIP.high - 8);
  return (
    <div data-yard="still" className="col" style={{ width: "100%", alignItems: "stretch", gap: 8 }}>
      <style>{CSS}</style>
      <div ref={pairs} data-zone={zone} onScroll={(e) => set(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} style={{ display: "flex", overflowX: "auto", scrollSnapType: "x mandatory", scrollbarWidth: "none", overscrollBehaviorX: "contain" }}>
        {all.map((x) => (
          <span key={x.was.uid} style={{ flex: "0 0 100%", display: "flex", justifyContent: "center", scrollSnapAlign: "center" }}>
            <ActionButton actionKey={x.k} tip={null} attrs={{ "data-pair": String(x.was.uid) }} style={{ display: "flex", alignItems: "center", padding: 0, border: "none", background: "none", minHeight: 0, textTransform: "none" }}>
              <Two of={x} high={high} zone={zone} act={act} phone />
            </ActionButton>
          </span>
        ))}
      </div>
      <div style={{ display: "flex", overflowX: "auto", scrollbarWidth: "none", height: STRIP.high }}>
        {all.map((x, i) => (
          <button key={x.was.uid} type="button" className="plain" aria-label={x.was.name} data-learner={x.was.uid} {...(i === at ? { "data-up": "" } : {})} onClick={() => pairs.current?.scrollTo({ left: i * pairs.current.clientWidth, behavior: "smooth" })} style={{ flex: `0 0 ${STRIP.every}px`, padding: 0, border: "none", background: "none", color: "var(--paper)", textTransform: "none", minHeight: STRIP.high }}>
            <Figure card={x.was.card} w={STRIP.every - 14} h={STRIP.figure} />
            <span className="yard-name" style={{ fontSize: 12, marginTop: 1 }}>{x.was.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
