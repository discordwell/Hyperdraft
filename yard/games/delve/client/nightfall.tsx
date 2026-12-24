// The bunk's page as its night passes (2026-12-23): what was still to choose goes, the light goes, and what the night was
// spent on is seen: Wren asleep while her health runs up, the card on the anvil going up a metal under her hammer, the cards
// going up in the fire. Then the page after comes up with the morning. Both are drawn by the page's own clock, the night by
// where its replay is (nights.ts), so a press that ends the one ends the other. The same on the desk and on a phone.

import type { CSSProperties } from "react";
import { useLayoutEffect, useRef } from "react";
import type { CardView } from "../../../packages/core/src/index.ts";
import type { Form, Size } from "../../../packages/shell/src/game.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import type { NightWork } from "./shape.tsx";
import { DUSK, NIGHT } from "./nights.ts";
import type { DelveObs, Night, Place } from "./shape.tsx";
import { HERO_OUT } from "./shape.tsx";
import { PaneFace } from "./bunk.tsx";
import { usePixels } from "./card.tsx";
import type { RaisedCard, SpentNight } from "./bunk.tsx";
import { useLively } from "./lively.ts";
import type { Hers } from "./frame/herself.tsx";
import { cellOf } from "./painted.tsx";
import { nextFace } from "./peek.tsx";
import { useReplayed } from "./replayed.ts";
import { INK } from "./skin.tsx";
import type { Rooms } from "./skin/bunkhouse.ts";
import { DawnScene, NightScene, nightPlaces } from "./skin/nights.ts";
import type { Ledge } from "./skin/nights.ts";
import { figure } from "./skin/cast.ts";
import type { Stamp } from "./skin/batch.ts";
import { BunkAtNight, fitCanvas, inTexels, texelsAcross } from "./skin/theatre.tsx";
import { faceOf } from "./table.tsx";
import { CARD } from "./views.tsx";

const clamp = (u: number): number => Math.min(1, Math.max(0, u));
const both = (u: number): number => u * u * (3 - 2 * u);
const mix = (a: number, b: number, u: number): number => a + (b - a) * u;

/** What goes from the page as the night begins, taking no press. */
export const GOES: CSSProperties = { opacity: "var(--night-goes, 1)", pointerEvents: "none" };
/** What comes up with the morning on the page after, the `k`th of them. */
export const rises = (k: number): CSSProperties => ({ opacity: `calc(var(--day, 9) * 4 - ${k})`, translate: `0 calc(max(0, 1 + ${k} - var(--day, 9) * 4) * 14px)` });

/** How much of her health is back `t` into a night asleep, 0 to 1. */
export const mended = (t: number): number => both(clamp((t - NIGHT.sleep.mends) / 720));

/** Her on her ledge (frame/herself.tsx) on the bunk's page: not there while a night or its morning draws her on her way. */
export const ON_LEDGE: CSSProperties = { opacity: "calc(1 - var(--wren-walks, 0))", transition: "none" };
const WALKS = "--wren-walks";

/** The texels the bunk is painted in down the page. */
const TALL = 168;

/** Her ledge on the page, in the bunk's texels, she as large on it as `Herself` draws her. */
function ledgeOn(page: Size, hers: Hers, px: number): Ledge {
  const rows = figure("hero", "idle").h, texel = page.h / TALL;
  return { x: hers.feet.x / texel, y: hers.feet.y / texel, k: cellOf(hers.height, px, rows) / texel };
}

/** What draws on `el` in the bunk's texels, from a clear canvas. */
function stampOn(el: HTMLCanvasElement, page: Size, form: Form): Stamp {
  const w = texelsAcross(page.w, page.h);
  fitCanvas(el, page.w, page.h, 1, form);
  const ctx = el.getContext("2d")!;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, el.width, el.height);
  ctx.setTransform(el.width / w, 0, 0, el.height / TALL, 0, 0);
  ctx.imageSmoothingEnabled = false;
  return (image, x, y, width, height, opacity = 1) => {
    ctx.globalAlpha = opacity;
    ctx.drawImage(image, x, y, width, height);
  };
}
const OVER_PAGE: CSSProperties = { position: "absolute", inset: 0, display: "block", width: "100%", height: "100%", imageRendering: "pixelated" };

const pageOf = (el: HTMLElement | null): HTMLElement | null => el?.closest<HTMLElement>('[data-region="rest"]') ?? null;

type Passes = {
  readonly on: Night;
  readonly place: Place;
  /** The page the bunk is painted on, its rooms in shares of it, and where in it the card of the page after stands. */
  readonly page: Size;
  readonly rooms: Rooms;
  readonly hers: Hers;
  readonly lands: { readonly x: number; readonly y: number; readonly w: number } | null;
  readonly o: DelveObs;
  readonly raises: RaisedCard | null;
  readonly burns: SpentNight | null;
};

/** The night as it passes, over the bunk as it was and under the page's own things. */
export function NightPasses(props: Passes) {
  const { on, place, page, rooms, hers, burns } = props, px = usePixels();
  const dark = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), scene = useRef<NightScene | null>(null);
  const form = useForm();
  const n = burns?.n ?? 0;
  useReplayed((t) => {
    const el = canvas.current!;
    pageOf(el)?.style.setProperty("--night-goes", String(1 - clamp(t / 180)));
    dark.current!.style.opacity = String(both(clamp((t - NIGHT[on].dark) / DUSK)));
    const w = texelsAcross(page.w, page.h);
    scene.current ??= new NightScene(on, w, TALL, inTexels(rooms, w, TALL), ledgeOn(page, hers, px));
    scene.current.draw(stampOn(el, page, form), t, n);
    pageOf(el)?.style.setProperty(WALKS, "1");
  });
  useLayoutEffect(() => {
    const of = pageOf(canvas.current);
    return () => void of?.style.removeProperty(WALKS);
  }, []);
  return (
    <div data-behind="" data-night-passes={on} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: -1 }}>
      <div ref={dark} style={{ position: "absolute", inset: 0, opacity: 0 }}>
        <BunkAtNight on={on} place={place} rooms={rooms} />
      </div>
      {on === "sleep" && <Sleeper {...props} />}
      {on === "sit" && props.raises !== null && <OnAnvil {...props} raises={props.raises} />}
      {on === "burn" && burns !== null && Array.from({ length: n }, (_, k) => <OnFire key={k} {...props} card={burns.card} k={k} n={n} />)}
      {/* Her hammer comes down on the card, and the flames stand before it. */}
      <canvas ref={canvas} style={OVER_PAGE} />
    </div>
  );
}

/** A card's width in the bunk, in texels, and no wider than this many px. */
const SMALLER = { texels: 21, most: 104 } as const;
const cardScale = (page: Size): number => Math.min(SMALLER.most, (SMALLER.texels * page.h) / TALL) / CARD.w;
const placesOn = ({ page, rooms }: Pick<Passes, "page" | "rooms">) => {
  const w = texelsAcross(page.w, page.h), at = nightPlaces(w, TALL, inTexels(rooms, w, TALL));
  const px = ({ x, y }: { readonly x: number; readonly y: number }) => ({ x: x * page.w, y: y * page.h });
  return { asleep: px(at.asleep), anvil: px(at.anvil), hand: px(at.hand), fire: px(at.fire) };
};
/** Stands a card with its foot's middle at (x, y), `k` as large as it is drawn, turned so. */
const stands = (el: HTMLElement, x: number, y: number, k: number, turn = 0): void => {
  el.style.transform = `translate(${x - (CARD.w * k) / 2}px, ${y - CARD.h * k}px) scale(${k}) rotate(${turn}deg)`;
};
const held = (): CSSProperties => ({ position: "absolute", left: 0, top: 0, width: CARD.w, height: CARD.h, transformOrigin: "0 0", opacity: 0, pointerEvents: "none", willChange: "transform" });

/** Where she lies, for what the night gives her: it rose over the ledge she had left (2026-12-24). */
function Sleeper(props: Passes) {
  const { x, y } = placesOn(props).asleep;
  return <span data-card-zone={HERO_OUT} style={{ position: "absolute", left: x, top: y }} />;
}

/** The card on the anvil: it takes each blow, comes up in its new metal under the last, and goes to its place on the page after. */
function OnAnvil(props: Passes & { readonly raises: RaisedCard }) {
  const { page, o, raises, lands } = props;
  const el = useRef<HTMLSpanElement>(null), was = useRef<HTMLSpanElement>(null), flash = useRef<HTMLSpanElement>(null);
  const uid = raises.card.uid as unknown as number;
  const { anvil } = placesOn(props), small = cardScale(page);
  const { by, blows, ends } = NIGHT.sit, last = blows[2];
  useReplayed((t) => {
    const down = clamp((t - by + 130) / 130), s = t - last;
    el.current!.style.opacity = String(down);
    was.current!.style.visibility = s < 0 ? "visible" : "hidden";
    flash.current!.style.opacity = String(s < 0 ? 0 : 1 - clamp(s / 280));
    // It gives under a blow and is back.
    const hit = Math.max(0, ...blows.map((b) => (t < b ? 0 : 1 - (t - b) / 130)));
    const pops = s < 0 ? 0 : Math.max(0, 1 - s / 260) * 0.22;
    const u = lands === null ? 0 : both(clamp((t - last - 380) / (ends - last - 420)));
    const k = mix(small * (1 + pops), lands === null ? small : lands.w / CARD.w, u);
    const x = lands === null ? anvil.x : mix(anvil.x, lands.x + lands.w / 2, u);
    const y = lands === null ? anvil.y : mix(anvil.y, lands.y + (lands.w / CARD.w) * CARD.h, u);
    // Off the anvil it is over all that stands there.
    el.current!.style.zIndex = u > 0 ? "1" : "";
    stands(el.current!, x, y - (1 - down) * 46 + hit * 4, k, hit * (blows.findIndex((b) => t < b) === 1 ? -3 : 3));
  });
  const next = nextFace(raises.card, uid, o.inner, raises.to);
  return (
    <span ref={el} data-on-anvil={String(uid)} style={held()}>
      <span style={{ position: "absolute", inset: 0 }}>{next !== null && <PaneFace faced={next} tier={raises.to.tier} size={CARD} />}</span>
      <span ref={was} style={{ position: "absolute", inset: 0 }}>
        <PaneFace faced={faceOf(raises.card, uid, o.inner)} tier={raises.card.tier} size={CARD} />
      </span>
      <span ref={flash} style={{ position: "absolute", inset: -3, borderRadius: "var(--radius-card)", background: INK.lamp, opacity: 0 }} />
    </span>
  );
}

/** How long a card burns, ms at Normal. */
const BURNS = 560;

/** The `k`th of `n` cards for the fire: out of her hand, into the flames, and burned from its foot up. */
function OnFire(props: Passes & { readonly card: CardView; readonly k: number; readonly n: number }) {
  const { page, o, card, k, n } = props;
  const el = useRef<HTMLSpanElement>(null), face = useRef<HTMLSpanElement>(null), edge = useRef<HTMLSpanElement>(null);
  const uid = card.uid as unknown as number;
  const { hand, fire } = placesOn(props), small = cardScale(page);
  const { lets, catches, next } = NIGHT.burn, late = k * next, fan = k - (n - 1) / 2;
  useReplayed((t) => {
    const u = clamp((t - lets - late) / (catches - lets)), s = clamp((t - catches - late) / BURNS), gone = 100 * s;
    el.current!.style.opacity = t < lets + late || s >= 1 ? "0" : "1";
    const size = small * mix(0.45, 1, u), foot = fire.y + CARD.h * small * 0.12;
    stands(el.current!, mix(hand.x, fire.x + fan * small * 34, u), mix(hand.y, foot, u) - Math.sin(Math.PI * u) * page.h * 0.09 + s * CARD.h * small * 0.5, size, mix(-70, fan * 7, u));
    face.current!.style.clipPath = `inset(-4px -4px ${gone}% -4px)`;
    face.current!.style.filter = s === 0 ? "" : `brightness(${1 - 0.7 * s}) sepia(${s})`;
    edge.current!.style.opacity = s > 0 && s < 1 ? "1" : "0";
    edge.current!.style.bottom = `${gone}%`;
  });
  return (
    <span ref={el} data-on-fire={String(uid)} style={held()}>
      <span ref={face} style={{ position: "absolute", inset: 0 }}>
        <PaneFace faced={faceOf(card, uid, o.inner)} tier={card.tier} size={CARD} />
      </span>
      <span ref={edge} style={{ position: "absolute", left: 2, right: 2, height: 9, marginBottom: -5, background: `repeating-linear-gradient(90deg, ${INK.flame} 0 9px, ${INK.amber} 9px 21px, ${INK.flame} 21px 26px)`, opacity: 0 }} />
    </span>
  );
}

/** How long the morning takes to come, in ms at Normal. */
const MORNING = 760;

type Dawns = { readonly place: Place; readonly page: Size; readonly rooms: Rooms; readonly hers: Hers };

/** The morning over the page after a night just seen: the dark goes off the bunk, she goes back up to her ledge, and the page's own things come up (`rises`). Nothing waits for it. */
export function Morning(props: Dawns & { readonly on: Night | null }) {
  const lively = useLively();
  return props.on === null || !lively ? null : <Breaks {...props} on={props.on} />;
}

function Breaks(props: Dawns & { readonly on: Night }) {
  const { on, place, page: size, rooms, hers } = props;
  const dark = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const form = useForm(), px = usePixels();
  const { clock } = useStore();
  const { speed } = useSnap().shell.settings;
  useLayoutEffect(() => {
    const page = pageOf(dark.current), began = clock.now(), long = MORNING * (speedFactor[speed] || 1);
    const w = texelsAcross(size.w, size.h), scene = new DawnScene(on, w, TALL, inTexels(rooms, w, TALL), ledgeOn(size, hers, px));
    let runs = true;
    const over = (): void => {
      page?.style.removeProperty("--day");
      page?.style.removeProperty(WALKS);
    };
    page?.style.setProperty(WALKS, "1");
    const frame = (): boolean => {
      const u = clamp((clock.now() - began) / long);
      if (!runs || dark.current === null || canvas.current === null) return false;
      dark.current.style.opacity = String(1 - both(u));
      const stamp = stampOn(canvas.current, size, form);
      if (u < 1) {
        page?.style.setProperty("--day", String(u));
        scene.draw(stamp, u * MORNING);
      } else over();
      return u < 1;
    };
    if (frame()) clock.loop(frame);
    return () => {
      runs = false;
      over();
    };
  }, []);
  return (
    <div data-behind="" data-morning="" aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: -1 }}>
      <div ref={dark} style={{ position: "absolute", inset: 0 }}>
        <BunkAtNight on={on} place={place} rooms={rooms} />
      </div>
      <canvas ref={canvas} style={OVER_PAGE} />
    </div>
  );
}

/** The card that a night on `work` goes on, as its list had it, or null. */
export const raisedIn = (picks: readonly RaisedCard[], work: Night | null, uid: number | null): RaisedCard | null => (work !== ("sit" satisfies NightWork) ? null : (picks.find((p) => (p.card.uid as unknown as number) === uid) ?? null));
