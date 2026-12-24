// The trading boat as both pages have her (2026-12-23: the shop was a stall under a striped awning, and another game of
// the house has the same one): her painting in three layers, five cards pegged along the line between her masts, each on a
// piece of sailcloth with a lamp behind it, three finds in the straw of her hold, each with a small lamp of its own, and
// Pip's own lights on her rail once she has bought them. A lamp that is out says a thing is too dear.
//
// She comes alongside as the page does, her lamps lit one after another, and rides on the swell with all that is on her.
//
// Where the sea's stage has her herself (skin/scenes/shop.ts), nothing of her is painted: her page has the cards, the
// words and the boards, moves them as it always did, and tells her what it moves (stall.ts).

import type { CSSProperties, ReactNode, RefObject } from "react";
import { createContext, useContext, useLayoutEffect, useRef, useState } from "react";
import type { FenceView } from "../../../../packages/core/src/index.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import type { DesignBox } from "../../../../packages/shell/src/game.ts";
import { REFUSES } from "../../../../packages/shell/src/ui/refused.ts";
import { paceOf } from "../pace.ts";
import { ALONGSIDE } from "../passages.ts";
import { windowIn } from "../phone/edges.ts";
import { useOwnStage } from "../../../../packages/shell/src/cinema/available.ts";
import { usePlaceOnSea } from "../sea.tsx";
import type { Pointed, Ware } from "../stall.ts";
import { CATCHES, moved, newStall, pointAt, stallNow, tellStall } from "../stall.ts";
import { BOAT, CLOTHS, FIRE, HOLDS, PEGS, RAIL, railAt } from "./lighter.ts";
import { Painted, pictureOf } from "./place.tsx";
import type { Picture } from "./place.tsx";
import { DISH, HOOK, PEG, SOLD_LIGHT, WICK, clothArt, topsArt, traderStyle } from "./skin/trader.ts";
import { grows } from "../skin/grows.ts";
import { asText } from "../../../../packages/shell/src/theme/text.ts";

type Form = keyof typeof CLOTHS;
/** Her layers, painted like the sea under them ahead of the stop (chart.tsx), and finer for a phone, that sees two thirds of her. */
export const traderLayers = (act: number): readonly [Picture, Picture, Picture] => {
  const share = globalThis.innerWidth < 1000 ? 1.3 : 1;
  return [{ ...pictureOf("trader", act), share }, { ...pictureOf("traderLit", act), share }, { ...pictureOf("traderFire", act), share }];
};

/** In ms at the plain speed: how long she glides, when her first lamp is lit, one lamp after another, and how long one takes to burn. */
const GLIDES = 600, FIRST = 90, NEXT = 70, BURNS = 240, FROM = 1760;
/** How long a lamp gutters that is asked for in vain. */
const GUTTERS = 700;
/** An empty line swings, and dies down; whoever keeps her lifts his hat to what was bought. */
const SWINGS = 1900, BLOWN = 760, THANKS = 1500;
/** From her line to her fire, or back, where a window sees a part of her at a time. */
const PANS = 460;
/** On the sea itself she is there before the page left has opened on her: how much later she sets out then, to be seen coming. */
const LATER = 160;

/** What stands under the page: she herself on the sea's stage (`open`), and till that has her the dark, which thins away before her (`covered`); where a screen has no such stage, her painting (`painted`). */
export type Aboard = { readonly open: boolean; readonly covered: boolean; readonly painted: boolean; readonly goes: (() => void) | null };
export function useTrader(act: number): Aboard {
  const own = useOwnStage(), open = usePlaceOnSea(`shop-${act}`), [gone, setGone] = useState(open);
  if (gone && !open) setGone(false);
  return { open, covered: !gone, painted: !gone && !own, goes: open && !gone ? () => setGone(true) : null };
}
const Drawn = createContext(true);
/** What of her is painted here. */
function Paint({ children }: { readonly children: ReactNode }) { return useContext(Drawn) ? children : null; }

/** What she has for sale. */
export type Goods = { readonly cards: readonly Ware[]; readonly finds: readonly Ware[]; readonly lights: number; readonly hook: boolean };
export function goodsOf(stock: FenceView, gold: number, lights: number, hook: boolean): Goods {
  const ware = (it: { readonly price: number; readonly sold: boolean }): Ware => (it.sold ? "gone" : it.price > gold ? "out" : "lit");
  return { cards: stock.cards.map(ware), finds: stock.relics.map(ware), lights: Math.min(RAIL.most, lights), hook };
}
/** Tells her what she has, and that something of it was just bought. */
function useGoods(root: RefObject<HTMLDivElement | null>, goods: Goods, pace: number, form: Form, stern: boolean): void {
  const said = JSON.stringify([goods, pace, form, stern]), left = [...goods.cards, ...goods.finds].filter((w) => w !== "gone").length - goods.lights, had = useRef(left);
  // Before anything of this one's is under way.
  useLayoutEffect(() => {
    newStall();
    if (stallNow().stern !== stern && pace > 0) moved("pans", root.current?.animate?.(null, { duration: PANS * pace, easing: "ease-in-out" }));
    tellStall({ lay: stallNow().lies });
  }, []);
  useLayoutEffect(() => {
    tellStall({ ...goods, pace, form, stern });
    if (left < had.current && pace > 0) moved("bought", root.current?.animate?.(null, THANKS * pace));
    had.current = left;
  }, [said]);
}

/** What of a page can be pointed at, by who keeps her: a card, a find, the board of her fire, the one of the lights, and the way off. */
const BOARDS: Readonly<Record<string, Pointed>> = { burn: { at: "fire", i: 0 }, sell: { at: "sale", i: 0 }, leave: { at: "away", i: 0 } };
function pointedAt(target: EventTarget | null): Pointed | null {
  const it = target instanceof Element ? target.closest<HTMLElement>("[data-ware], [data-control], [data-move-on]") : null;
  const [at, i] = it?.closest<HTMLElement>("[data-ware]")?.dataset["ware"]?.split(" ") ?? [];
  return at !== undefined ? { at: at as "card" | "find", i: Number(i) } : BOARDS[it?.dataset["control"] ?? ""] ?? BOARDS[it?.dataset["moveOn"] ?? ""] ?? null;
}
function usePointing(root: RefObject<HTMLDivElement | null>): void {
  useLayoutEffect(() => {
    const page = root.current?.closest<HTMLElement>("[data-region]") ?? null;
    if (page === null) return;
    const says = (e: Event): void => { if (!(e.type === "focusin" && e.target instanceof Element && !e.target.matches(":focus-visible"))) pointAt(pointedAt(e.target)); };
    // A finger has left the glass again before anybody has looked: what it was on is looked at until the next.
    const ends = (e: PointerEvent): void => { if (e.pointerType === "mouse") pointAt(null); };
    for (const what of ["pointermove", "pointerdown", "focusin"] as const) page.addEventListener(what, says);
    page.addEventListener("pointerleave", ends);
    return () => { for (const what of ["pointermove", "pointerdown", "focusin"] as const) page.removeEventListener(what, says); page.removeEventListener("pointerleave", ends); };
  }, []);
}

const Svg = ({ of, className, style }: { readonly of: string; readonly className: string; readonly style?: CSSProperties }) => <i aria-hidden="true" className={className} style={style} dangerouslySetInnerHTML={{ __html: of }} />;

/** The stop where she has come alongside: the chart shut over her again, or a card chosen for her fire, she is there already. */
let there = "";
/** Brings her alongside `root`, once at each `stop`; and from then on she rides there. */
function useAlongside(root: RefObject<HTMLDivElement | null>, pace: number, stop: string, open: boolean): void {
  useLayoutEffect(() => {
    const el = root.current, boat = el?.querySelector<HTMLElement>(".trader-comes"), came = there === stop;
    there = stop;
    if (el === null || boat == null || typeof boat.animate !== "function") return;
    const rides = (of: Element | null | undefined): Animation | undefined => of?.getAnimations?.().find((a) => a instanceof CSSAnimation);
    moved("rides", rides(el.querySelector(".trader-rides")));
    el.querySelectorAll(".trader-sways").forEach((it, i) => moved(`sways ${i}`, rides(it)));
    if (came || pace === 0) return;
    // Moved by the page and not by the browser, she and her cards are in one drawing with the sea's.
    const later = open ? LATER * pace : 0, glides = open ? [{ left: `${FROM}px`, right: `${-FROM}px` }, { left: "0px", right: "0px" }] : [{ translate: `${FROM}px 0` }, { translate: "0 0" }];
    const all = [boat.animate(glides, { duration: GLIDES * pace, delay: later, easing: ALONGSIDE, fill: "backwards" }), el.animate(null, { duration: (FIRST + NEXT * 7 + BURNS) * pace, delay: later })];
    moved("comes", all[0]);
    moved("lamps", all[1]);
    // Lit lamps alone: one that is out stays out.
    const lamps = [...el.querySelectorAll<HTMLElement>("[data-lamp]")].sort((a, b) => Number(a.dataset["lamp"]) - Number(b.dataset["lamp"]));
    for (const lamp of lamps) {
      const after = later + (FIRST + NEXT * Number(lamp.dataset["lamp"])) * pace, takes = { duration: BURNS * pace, delay: after, fill: "backwards" } as const;
      all.push(lamp.classList.contains("trader-shade") ? lamp.animate([{ opacity: 1 }, { opacity: 0 }], takes) : lamp.animate([{ opacity: 0 }, { opacity: 0.75, offset: 0.25 }, { opacity: 0.45, offset: 0.5 }, { opacity: 1 }], takes));
    }
    return () => { for (const a of all) a.cancel(); };
  }, []);
}

/** A thing too dear, asked for all the same: its lamp catches, fails, and it sinks a little into the dark, while the shell says what is missing (ui/refused.ts). */
function useGutters(root: RefObject<HTMLDivElement | null>, pace: number): void {
  useLayoutEffect(() => {
    const el = root.current;
    if (el === null) return;
    const refused = (e: Event): void => {
      const slot = e.target instanceof Element ? e.target.closest<HTMLElement>(".trader-slot[data-out]") : null;
      if (slot === null || pace === 0) return;
      // Lit, and what its light falls on: the dark over a card, a find in its straw.
      const flares = (sel: string, looks: (light: number) => Keyframe): void => {
        for (const it of slot.querySelectorAll<HTMLElement>(sel)) it.animate?.(CATCHES.map(([light, offset]) => ({ ...looks(light), offset })), { duration: GUTTERS * pace });
      };
      flares(".trader-lit", (light) => ({ opacity: light }));
      flares(".trader-shade", (light) => ({ opacity: 1 - light }));
      flares(".trader-find", (light) => ({ filter: `brightness(${0.62 + 0.38 * light}) saturate(${0.8 + 0.2 * light})` }));
      const [what, i] = slot.dataset["ware"]!.split(" ");
      moved(`${what === "card" ? "sinks" : "begs"} ${Number(i)}`, slot.querySelector<HTMLElement>(".trader-sinks")?.animate?.([{ translate: "0 0", easing: "cubic-bezier(0.3, 0, 0.4, 1)" }, { translate: "0 11px", offset: 0.45, easing: "ease-in-out" }, { translate: "0 0" }], { duration: GUTTERS * 1.5 * pace }));
    };
    el.addEventListener(REFUSES, refused);
    return () => el.removeEventListener(REFUSES, refused);
  }, [pace]);
}

/** Card `i` is taken off the line: its cloth goes off on the wind, and the empty pegs swing and die down. */
function useLeft(ref: RefObject<HTMLElement | null>, i: number, sold: boolean, pace: number): void {
  const was = useRef(sold);
  useLayoutEffect(() => {
    if (sold && !was.current && pace > 0) {
      moved(`blown ${i}`, ref.current?.querySelector<HTMLElement>(".trader-hangs")?.animate?.([{ opacity: 1, translate: "0 0", scale: 1, easing: "cubic-bezier(0.4, 0, 0.8, 0.6)" }, { opacity: 0.9, translate: "-26px 34px", scale: 0.97, offset: 0.35, easing: "ease-in" }, { opacity: 0, translate: "-210px 150px", scale: 0.8, rotate: "24deg" }], { duration: BLOWN * pace }));
      moved(`pegs ${i}`, ref.current?.animate?.(null, SWINGS * pace));
      ref.current?.querySelectorAll<HTMLElement>(".trader-peg").forEach((peg, j) => peg.animate?.([26, -19, 13, -9, 5, -2, 0].map((k) => ({ rotate: `${j === 0 ? k : -0.8 * k}deg`, easing: "ease-in-out" })), { duration: SWINGS * pace }));
    }
    // Given back while its cloth is still on the wind.
    if (!sold && was.current) for (const it of [ref.current?.querySelector(".trader-hangs"), ...(ref.current?.querySelectorAll(".trader-peg") ?? [])]) for (const a of it?.getAnimations?.() ?? []) if (!(a instanceof CSSAnimation)) a.cancel();
    was.current = sold;
  }, [sold]);
}

/** Where she lies in the window, on a page whose px are `by` of the window's. */
export type Berth = { readonly scale: number; readonly x: number; readonly y: number };
export function lies(box: DesignBox, { scale, x, y }: Berth, by = 1): void {
  const { w, h } = windowIn(box);
  tellStall({ lies: { x: x * by, y: y * by, k: scale * by, w, h } });
}

/**
 * Her place on a page: `scale` of her own px, her upper left corner at (`x`, `y`), so that the page lays her out as it lays
 * its picture. `stern`: only that end of her is seen, and her line is bare.
 */
export function Trader(props: Berth & { readonly act: number; /** Which of the run's stops this is. */ readonly stop: string; readonly aboard: Aboard; readonly goods: Goods; readonly form: Form; readonly stern?: true; readonly children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null), pace = paceOf(useStore().getSnapshot()), [hull, light, fire] = traderLayers(props.act), { open, painted, goes } = props.aboard;
  /** How many of the lamps on her line burn, of one: so much of their light falls on her. */
  const lit = props.stern === true ? 1 : props.goods.cards.filter((c) => c === "lit").length / Math.max(1, props.goods.cards.length);
  useGoods(root, props.goods, pace, props.form, props.stern === true);
  usePointing(root);
  useAlongside(root, pace, props.stop, open);
  useGutters(root, pace);
  return (
    <Drawn.Provider value={painted}>
    <div ref={root} className="trader" data-moves={pace > 0 ? "" : undefined} data-goes={goes === null ? undefined : ""} data-dark={props.aboard.covered && !painted ? "" : undefined} style={{ left: props.x, top: props.y, width: BOAT.w * props.scale, height: BOAT.h * props.scale }}>
      <style>{grows(traderStyle)}</style>
      <div className="trader-boat" style={{ transform: `scale(${props.scale})` }}>
        <div className="trader-comes trader-layer">
          <div className="trader-rides">
            <Paint>
              {props.y > -4 && <Svg className="trader-tops" of={topsArt(props.act)} />}
              <Painted of={hull} goes={goes} />
              <div className="trader-layer" data-lamp="5"><div className="trader-layer" style={{ opacity: 0.35 + 0.65 * lit, transition: "opacity .3s" }}><Painted of={light} /></div></div>
              <div className="trader-layer" data-lamp="7"><Painted of={fire} /></div>
            </Paint>
            <span aria-hidden="true" className="road-flare" data-drawn={open ? undefined : ""} style={{ left: FIRE.x - 130, top: FIRE.y - 170 }} />
            {props.children}
          </div>
        </div>
      </div>
    </div>
    </Drawn.Provider>
  );
}

/** Card `i`'s place on the line: its cloth, its pegs and its price, and `children`, the card's own button. */
export function Hung(props: { readonly i: number; readonly form: Form; readonly act: number; /** Too dear: its lamp is out. */ readonly out: boolean; readonly sold: boolean; readonly price: ReactNode; /** Its price is a tag on its picture: the window ends above the foot of the cloth. */ readonly tag?: boolean; readonly children: ReactNode }) {
  const { i, out, sold } = props, { x, y, lean } = PEGS[i]!, { w, hem, card, foot } = CLOTHS[props.form], h = hem + card.h + foot;
  const slot = useRef<HTMLDivElement>(null), pace = paceOf(useStore().getSnapshot()), lamp = out ? undefined : i;
  /** Whether it has hung here since the page came: only then is there a cloth to go off on the wind. One given back hangs again (regression, 2026-12-24: its cloth came back bare). */
  const [hung, setHung] = useState(!sold);
  if (!hung && !sold) setHung(true);
  useLeft(slot, i, sold, pace);
  return (
    <div ref={slot} className="trader-slot" data-ware={`card ${i}`} data-out={out && !sold ? "" : undefined} data-sold={sold ? "" : undefined} style={{ left: x, top: y }}>
      <div className="trader-sways" style={{ animationDuration: `${5.2 + ((i * 7) % 5) * 0.8}s`, animationDelay: `${-1.7 * i}s` }}>
        <div className="trader-sinks">
          {hung && (
            <div className="trader-hangs" style={{ left: -w / 2, top: -4, width: w, height: h, rotate: `${lean}deg` }}>
              <Paint>
                <i className="trader-halo trader-lit" data-lamp={lamp} />
                <i className="trader-cloth" aria-hidden="true" dangerouslySetInnerHTML={{ __html: clothArt(i, w, h, props.act, false) }} />
                <i className="trader-cloth trader-lit" aria-hidden="true" data-lamp={lamp} dangerouslySetInnerHTML={{ __html: clothArt(i, w, h, props.act, true) }} />
              </Paint>
              {!sold && <div style={{ position: "absolute", left: (w - card.w) / 2, top: hem }}>{props.children}</div>}
              {!sold && <span className="trader-price" data-short={out ? "" : undefined} data-tag={props.tag === true ? "" : undefined} style={props.tag === true ? { top: hem + 62, height: 36, fontSize: asText(27) } : { top: hem + card.h, height: foot, fontSize: props.form === "desk" ? 26 : 29 }}>{props.price}</span>}
            </div>
          )}
          <Paint>{[-0.2, 0.2].map((at) => <Svg key={at} className="trader-peg" of={PEG} style={{ left: at * w }} />)}</Paint>
        </div>
      </div>
    </div>
  );
}

/** The dark over a card or a find whose lamp is out, or not lit yet. */
export const Shade = ({ lamp, style }: { readonly lamp: number; readonly style?: CSSProperties }) => <i aria-hidden="true" className="trader-shade" data-lamp={lamp} style={style} />;

/** Find `i`'s place in the hold: its lamp and the light of it on the straw, and `children`, the find's own button with its words. */
export function Laid(props: { readonly i: number; readonly out: boolean; readonly sold: boolean; readonly children: ReactNode }) {
  const { i, out, sold } = props, { x, y } = HOLDS[i]!, side = i === 1 ? 1 : -1;
  return (
    <div className="trader-slot" data-ware={`find ${i}`} data-out={out && !sold ? "" : undefined} data-sold={sold ? "" : undefined} style={{ left: x, top: y }}>
      <Paint><i className="trader-glow trader-lit" data-lamp={out ? undefined : 5 + i / 2} style={{ left: -170, top: -150, width: 340, height: 190, opacity: sold ? 0.45 : undefined }} /></Paint>
      <div className="trader-sinks">{!sold && props.children}</div>
      <Paint>
        <Svg className="trader-lamp" of={DISH} style={{ left: side * 100 - 20, top: -26 }} />
        <Svg className="trader-lamp trader-lit" of={WICK} style={{ left: side * 100 - 20, top: -26 }} />
      </Paint>
    </div>
  );
}

/** The lights she has bought, along her rail from the bow, and the hook for the next while there is one to sell. */
export function Rail({ sold, hook, form }: { readonly sold: number; readonly hook: boolean; readonly form: Form }) {
  const rail = RAIL[form], n = Math.min(RAIL.most, sold), all = n + (hook ? 1 : 0), step = Math.min(44, rail.long / Math.max(1, all - 1)), pace = paceOf(useStore().getSnapshot());
  const last = useRef<HTMLSpanElement>(null), [had] = useState(sold);
  useLayoutEffect(() => {
    if (sold <= had || pace === 0) return;
    moved("hung", last.current?.animate?.(null, 1300 * pace));
    last.current?.querySelector<HTMLElement>("i:nth-of-type(" + n + ")")?.animate?.([{ opacity: 0, translate: "0 -22px", rotate: "0deg" }, { opacity: 1, translate: "0 0", rotate: "13deg", offset: 0.3 }, { rotate: "-9deg", offset: 0.5 }, { rotate: "5deg", offset: 0.7 }, { opacity: 1, translate: "0 0", rotate: "0deg" }], { duration: 1300 * pace, easing: "ease-in-out" });
  }, [sold]);
  return (
    <span ref={last} className="trader-rail" aria-hidden="true">
      <Paint>{Array.from({ length: all }, (_, i) => { const x = rail.x + i * step; return <Svg key={i} className={i < n ? "trader-light" : "trader-hook"} of={i < n ? SOLD_LIGHT : HOOK} style={{ left: x, top: railAt(x) + 3 }} />; })}</Paint>
    </span>
  );
}
