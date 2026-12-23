// The trading boat as both pages have her (2026-12-23: the shop was a stall under a striped awning, and another game of
// the house has the same one): her painting in three layers, five cards pegged along the line between her masts, each on a
// piece of sailcloth with a lamp behind it, three finds in the straw of her hold, each with a small lamp of its own, and
// Pip's own lights on her rail once she has bought them. A lamp that is out says a thing is too dear.
//
// She comes alongside as the page does, her lamps lit one after another, and rides on the swell with all that is on her.

import type { CSSProperties, ReactNode, RefObject } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { paceOf } from "../pace.ts";
import { BOAT, CLOTHS, FIRE, HOLDS, PEGS, RAIL, railAt } from "./lighter.ts";
import { Painted, pictureOf } from "./place.tsx";
import type { Picture } from "./place.tsx";
import { DISH, HOOK, PEG, SOLD_LIGHT, WICK, clothArt, topsArt, traderStyle } from "./skin/trader.ts";

type Form = keyof typeof CLOTHS;
/** Her layers, painted like the sea under them ahead of the stop (chart.tsx), and finer for a phone, that sees two thirds of her. */
export const traderLayers = (act: number): readonly [Picture, Picture, Picture] => {
  const share = globalThis.innerWidth < 1000 ? 1.3 : 1;
  return [{ ...pictureOf("trader", act), share }, { ...pictureOf("traderLit", act), share }, { ...pictureOf("traderFire", act), share }];
};

/** In ms at the plain speed: how long she glides, when her first lamp is lit, one lamp after another, and how long one takes to burn. */
const GLIDES = 600, FIRST = 90, NEXT = 70, BURNS = 240, FROM = 420;
/** How long a lamp gutters that is asked for in vain, and how bright it is at which part of that: it catches twice and is out. */
const GUTTERS = 700, CATCHES = [[0, 0], [0.8, 0.1], [0.3, 0.24], [0.62, 0.34], [0.12, 0.5], [0.3, 0.6], [0, 1]] as const;
/** An empty line swings, and dies down. */
const SWINGS = 1900, BLOWN = 760;

const Svg = ({ of, className, style }: { readonly of: string; readonly className: string; readonly style?: CSSProperties }) => <i aria-hidden="true" className={className} style={style} dangerouslySetInnerHTML={{ __html: of }} />;

/** The stop where she has come alongside: the chart shut over her again, or a card chosen for her fire, she is there already. */
let there = "";
/** Brings her alongside `root`, once at each `stop`. */
function useAlongside(root: RefObject<HTMLDivElement | null>, pace: number, stop: string): void {
  useLayoutEffect(() => {
    const el = root.current, boat = el?.querySelector<HTMLElement>(".trader-comes"), came = there === stop;
    there = stop;
    if (came || pace === 0 || el === null || boat == null || typeof boat.animate !== "function") return;
    const all = [boat.animate([{ translate: `${FROM}px 0` }, { translate: "0 0" }], { duration: GLIDES * pace, easing: "cubic-bezier(0.08, 0.72, 0.2, 1)", fill: "backwards" })];
    // Lit lamps alone: one that is out stays out.
    const lamps = [...el.querySelectorAll<HTMLElement>("[data-lamp]")].sort((a, b) => Number(a.dataset["lamp"]) - Number(b.dataset["lamp"]));
    for (const lamp of lamps) {
      const after = (FIRST + NEXT * Number(lamp.dataset["lamp"])) * pace, takes = { duration: BURNS * pace, delay: after, fill: "backwards" } as const;
      all.push(lamp.classList.contains("trader-shade") ? lamp.animate([{ opacity: 1 }, { opacity: 0 }], takes) : lamp.animate([{ opacity: 0 }, { opacity: 0.75, offset: 0.25 }, { opacity: 0.45, offset: 0.5 }, { opacity: 1 }], takes));
    }
    return () => { for (const a of all) a.cancel(); };
  }, []);
}

/** A thing too dear, asked for all the same: its lamp catches, fails, and it sinks a little into the dark. A shut button hears no click, so a mouse is answered as it goes down; a finger may be on its way to swipe. */
function useGutters(root: RefObject<HTMLDivElement | null>, pace: number): void {
  useLayoutEffect(() => {
    const el = root.current;
    if (el === null) return;
    let finger = false;
    const pressed = (e: Event): void => {
      if (e.type === "pointerdown") finger = (e as PointerEvent).pointerType === "touch";
      if (finger !== (e.type === "click")) return;
      const slot = e.target instanceof Element ? e.target.closest<HTMLElement>(".trader-slot[data-out]") : null;
      if (slot === null || pace === 0) return;
      // Lit, and what its light falls on: the dark over a card, a find in its straw.
      const flares = (sel: string, looks: (light: number) => Keyframe): void => {
        for (const it of slot.querySelectorAll<HTMLElement>(sel)) it.animate?.(CATCHES.map(([light, offset]) => ({ ...looks(light), offset })), { duration: GUTTERS * pace });
      };
      flares(".trader-lit", (light) => ({ opacity: light }));
      flares(".trader-shade", (light) => ({ opacity: 1 - light }));
      flares(".trader-find", (light) => ({ filter: `brightness(${0.62 + 0.38 * light}) saturate(${0.8 + 0.2 * light})` }));
      slot.querySelector<HTMLElement>(".trader-sinks")?.animate?.([{ translate: "0 0", easing: "cubic-bezier(0.3, 0, 0.4, 1)" }, { translate: "0 11px", offset: 0.45, easing: "ease-in-out" }, { translate: "0 0" }], { duration: GUTTERS * 1.5 * pace });
    };
    const heard = ["pointerdown", "click"] as const;
    for (const what of heard) el.addEventListener(what, pressed);
    return () => { for (const what of heard) el.removeEventListener(what, pressed); };
  }, [pace]);
}

/** Something is taken off the line: its cloth goes off on the wind, and the empty pegs swing and die down. */
function useLeft(ref: RefObject<HTMLElement | null>, sold: boolean, pace: number): void {
  const was = useRef(sold);
  useLayoutEffect(() => {
    if (sold && !was.current && pace > 0) {
      ref.current?.querySelector<HTMLElement>(".trader-hangs")?.animate?.([{ opacity: 1, translate: "0 0", scale: 1, easing: "cubic-bezier(0.4, 0, 0.8, 0.6)" }, { opacity: 0.9, translate: "-26px 34px", scale: 0.97, offset: 0.35, easing: "ease-in" }, { opacity: 0, translate: "-210px 150px", scale: 0.8, rotate: "24deg" }], { duration: BLOWN * pace });
      ref.current?.querySelectorAll<HTMLElement>(".trader-peg").forEach((peg, i) => peg.animate?.([26, -19, 13, -9, 5, -2, 0].map((k) => ({ rotate: `${i === 0 ? k : -0.8 * k}deg`, easing: "ease-in-out" })), { duration: SWINGS * pace }));
    }
    was.current = sold;
  }, [sold]);
}

/**
 * Her place on a page: `scale` of her own px, her upper left corner at (`x`, `y`), so that the page lays her out as it lays
 * its picture.
 */
export function Trader(props: { readonly act: number; /** Which of the run's stops this is. */ readonly stop: string; /** How many of the lamps on her line burn, of one: so much of their light falls on her. */ readonly lit: number; readonly scale: number; readonly x: number; readonly y: number; readonly children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null), pace = paceOf(useStore().getSnapshot()), [hull, light, fire] = traderLayers(props.act);
  useAlongside(root, pace, props.stop);
  useGutters(root, pace);
  return (
    <div ref={root} className="trader" data-moves={pace > 0 ? "" : undefined} style={{ left: props.x, top: props.y, width: BOAT.w * props.scale, height: BOAT.h * props.scale }}>
      <style>{traderStyle}</style>
      <div className="trader-boat" style={{ transform: `scale(${props.scale})` }}>
        <div className="trader-comes trader-layer">
          <div className="trader-rides">
            {props.y > 0 && <Svg className="trader-tops" of={topsArt(props.act)} />}
            <Painted of={hull} />
            <div className="trader-layer" data-lamp="5"><div className="trader-layer" style={{ opacity: 0.35 + 0.65 * props.lit, transition: "opacity .3s" }}><Painted of={light} /></div></div>
            <div className="trader-layer" data-lamp="7"><Painted of={fire} /></div>
            <span aria-hidden="true" className="road-flare" style={{ left: FIRE.x - 130, top: FIRE.y - 170 }} />
            {props.children}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Of `cards`, how many hang there with their lamps lit. */
export const litOf = (cards: readonly { readonly price: number; readonly sold: boolean }[], gold: number): number => cards.filter((c) => !c.sold && c.price <= gold).length / Math.max(1, cards.length);

/** Card `i`'s place on the line: its cloth, its pegs and its price, and `children`, the card's own button. */
export function Hung(props: { readonly i: number; readonly form: Form; readonly act: number; /** Too dear: its lamp is out. */ readonly out: boolean; readonly sold: boolean; readonly price: ReactNode; /** Its price is a tag on its picture: the window ends above the foot of the cloth. */ readonly tag?: boolean; readonly children: ReactNode }) {
  const { i, out, sold } = props, { x, y, lean } = PEGS[i]!, { w, hem, card, foot } = CLOTHS[props.form], h = hem + card.h + foot;
  const slot = useRef<HTMLDivElement>(null), pace = paceOf(useStore().getSnapshot()), lamp = out ? undefined : i;
  /** Whether it hung here as the page came: only then is there a cloth to go off on the wind. */
  const [hung] = useState(!sold);
  useLeft(slot, sold, pace);
  return (
    <div ref={slot} className="trader-slot" data-out={out && !sold ? "" : undefined} data-sold={sold ? "" : undefined} style={{ left: x, top: y }}>
      <div className="trader-sways" style={{ animationDuration: `${5.2 + ((i * 7) % 5) * 0.8}s`, animationDelay: `${-1.7 * i}s` }}>
        <div className="trader-sinks">
          {hung && (
            <div className="trader-hangs" style={{ left: -w / 2, top: -4, width: w, height: h, rotate: `${lean}deg` }}>
              <i className="trader-halo trader-lit" data-lamp={lamp} />
              <i className="trader-cloth" aria-hidden="true" dangerouslySetInnerHTML={{ __html: clothArt(i, w, h, props.act, false) }} />
              <i className="trader-cloth trader-lit" aria-hidden="true" data-lamp={lamp} dangerouslySetInnerHTML={{ __html: clothArt(i, w, h, props.act, true) }} />
              {!sold && <div style={{ position: "absolute", left: (w - card.w) / 2, top: hem }}>{props.children}</div>}
              {!sold && <span className="trader-price" data-short={out ? "" : undefined} data-tag={props.tag === true ? "" : undefined} style={props.tag === true ? { top: hem + 62, height: 36, fontSize: 27 } : { top: hem + card.h, height: foot, fontSize: props.form === "desk" ? 26 : 29 }}>{props.price}</span>}
            </div>
          )}
          {[-0.2, 0.2].map((at) => <Svg key={at} className="trader-peg" of={PEG} style={{ left: at * w }} />)}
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
    <div className="trader-slot" data-out={out && !sold ? "" : undefined} data-sold={sold ? "" : undefined} style={{ left: x, top: y }}>
      <i className="trader-glow trader-lit" data-lamp={out ? undefined : 5 + i / 2} style={{ left: -170, top: -150, width: 340, height: 190, opacity: sold ? 0.45 : undefined }} />
      <div className="trader-sinks">{!sold && props.children}</div>
      <Svg className="trader-lamp" of={DISH} style={{ left: side * 100 - 20, top: -26 }} />
      <Svg className="trader-lamp trader-lit" of={WICK} style={{ left: side * 100 - 20, top: -26 }} />
    </div>
  );
}

/** The lights she has bought, along her rail from the bow, and the hook for the next while there is one to sell. */
export function Rail({ sold, hook, form }: { readonly sold: number; readonly hook: boolean; readonly form: Form }) {
  const rail = RAIL[form], n = Math.min(RAIL.most, sold), all = n + (hook ? 1 : 0), step = Math.min(44, rail.long / Math.max(1, all - 1)), pace = paceOf(useStore().getSnapshot());
  const last = useRef<HTMLSpanElement>(null), [had] = useState(sold);
  useLayoutEffect(() => {
    if (sold <= had || pace === 0) return;
    last.current?.querySelector<HTMLElement>("i:nth-of-type(" + n + ")")?.animate?.([{ opacity: 0, translate: "0 -22px", rotate: "0deg" }, { opacity: 1, translate: "0 0", rotate: "13deg", offset: 0.3 }, { rotate: "-9deg", offset: 0.5 }, { rotate: "5deg", offset: 0.7 }, { opacity: 1, translate: "0 0", rotate: "0deg" }], { duration: 1300 * pace, easing: "ease-in-out" });
  }, [sold]);
  return (
    <span ref={last} className="trader-rail" aria-hidden="true">
      {Array.from({ length: all }, (_, i) => { const x = rail.x + i * step; return <Svg key={i} className={i < n ? "trader-light" : "trader-hook"} of={i < n ? SOLD_LIGHT : HOOK} style={{ left: x, top: railAt(x) + 3 }} />; })}
    </span>
  );
}
