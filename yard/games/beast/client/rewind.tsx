// "A LOST RUN REWINDS: the picture stops at the blow that felled him, the tape runs back through this run's stops in two
// seconds and halts at the first cage, and SHOOT IT AGAIN goes on from there." (Asked for in these words, 2026-12-23.)
//
// The fight's own stage stays on the page (art.tsx `stage.pages`; `tapeScene`). As the page comes, a copy of what it shows
// is laid over it: the blow. Under that the stage is built anew for the run's first room, and the tape begins to run once
// that room is drawn, so nothing is built while it runs and none of it runs by unseen. Between the two the tape is one long
// hall with each stop's cage in it (run-tape.ts). What the page says and its buttons are there from the first moment; a
// press on nothing ends the running back.

import type { CSSProperties, ReactNode, RefObject } from "react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { Profile } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE } from "../../../packages/core/src/index.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Store } from "../../../packages/shell/src/app/store.ts";
import { useOwnStage } from "../../../packages/shell/src/cinema/available.ts";
import { useStill } from "../../../packages/shell/src/cinema/use-still.ts";
import type { DesignBox, GameShape, Rect, Send, StageScene } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { notBegun, seenFirst } from "../../../packages/shell/src/ui/seen-first.ts";
import { sparing } from "../../../packages/shell/src/ui/spare.ts";
import { game } from "../content/index.ts";
import { look } from "./art.tsx";
import { pictureNow, usePicturesOf } from "./back_in.tsx";
import { run } from "./door.tsx";
import type { Dress } from "./dress.tsx";
import { engine } from "./engine.tsx";
import { DrawnBox, InFront, cageNow } from "./fight.tsx";
import { GATE_STARTS, gateStartOf } from "./gate.ts";
import { mapGlyphs } from "./grid.tsx";
import { HEAD } from "./corners.ts";
import { keepPlan } from "./history.tsx";
import { Machine } from "./machine.tsx";
import { CageSlips } from "./pay.tsx";
import { RoomWon } from "./room-behind.tsx";
import type { TapeStop } from "./run-tape.ts";
import { AGAIN, PACE, SHADE, WINDS, mayRun, openedIn, shadeFrames, speedOf, tapeFrames, tapeOf, tapeTimes, timeAt } from "./run-tape.ts";
import type { BeastObs, KeptPlan, Model, Shape, TapeAt } from "./shape.tsx";
import { HERO } from "./shape.tsx";
import { PALETTE } from "./skin.tsx";
import { floorOf, litBy } from "./skin/brush.ts";
import { inFront } from "./skin/front.ts";
import { TapeGround, trophies } from "./skin/site.tsx";
import { fightLayout, pageObs, sceneOf } from "./table.tsx";
import { HIS_BAR, SITS } from "./skin/acts.ts";
import { bodyNow, onBody } from "./skin/body/man.ts";
import type { CagedScene } from "./skin/theatre.tsx";

// ---- what the stage shows ------------------------------------------------------------------------------------------------

/** The run's ending where it was lost and no script of the last room ends it: the observation the page is drawn from. */
function lostObs(m: Model): BeastObs | null {
  const o = pageObs(m);
  if (o === null || o.screen.view !== "over" || o.screen.result !== "lost") return null;
  // Opened again from a save, a run lost in the last room does not say how far that had come: it ends as it always did.
  return m.lost != null || o.run.map?.stops.find((s) => s.id === o.run.map?.at)?.kind !== "last" ? o : null;
}

/** Whether the page shows the tape running at all: with motion turned down and at Instant its last picture stands alone. */
const runs = (m: Model): "normal" | "fast" | null => (m.lost == null || levelOf(m.shell.settings.motion) === "off" || m.shell.settings.speed === "instant" ? null : m.shell.settings.speed);

/** How far back the tape is now; null on every page but a lost run's ending. */
export const tapeNow = (m: Model): TapeAt | null => (lostObs(m) === null ? null : runs(m) === null ? "first" : m.lost!.tape);

/** The plans of the run's acts, the one it ended in with them. */
const plansOf = (m: Model, o: BeastObs): readonly KeptPlan[] => [...(m.plans ?? []), ...[keepPlan(o)].flatMap((p) => p ?? [])];

/** One who has seen every room a run may open in but this: his next run opens there (core `coldOpenFor`). */
function seenAllBut(room: string): Profile {
  const { coldOpens, coldOpensHard = [] } = game.content.acts[0];
  return { ...NEW_PROFILE, runsPlayed: 1, coldOpensSeen: [...coldOpens, ...coldOpensHard].filter((c) => (c as string) !== room) };
}

const firsts = new Map<string, BeastObs>();
/**
 * The first room of the run that was lost, as a run that opens there finds it; one that set out at the last fight opened
 * before the gate. Regression (the page suite, 2026-12-23): a run opens in one of three rooms, and every tape halted in the
 * one a player's very first run opens in.
 */
function firstObs(m: Model, o: BeastObs): BeastObs {
  const from = gateStartOf(o), room = from === null ? openedIn(plansOf(m, o)) : null, key = `${from} ${room} ${o.run.difficulty} ${o.run.tuning?.name}`;
  const has = firsts.get(key);
  if (has !== undefined) return has;
  const setup = { seed: 1, difficulty: o.run.difficulty, variant: o.run.tuning?.name ?? null };
  const first = engine.observe(from === null ? engine.newRun(setup, room === null ? NEW_PROFILE : seenAllBut(room)) : GATE_STARTS[from]!(1));
  firsts.set(key, first);
  return first;
}

/** The model as a fight's page would draw the room the tape stands at: the one he fell in, or the run's first; null between them. */
function roomAt(m: Model, at: TapeAt | null): Model | null {
  const o = lostObs(m);
  if (o === null || at === null || at === "between") return null;
  if (at === "blow") return m.lost == null ? null : { ...m, ...m.lost, aim: null, cuts: [] };
  const first = firstObs(m, o);
  return { ...m, obs: first, shown: first, view: null, told: null, aim: null, cuts: [] };
}

/** What the stage stands on a lost run's ending (room-behind.tsx `stageScene`): the blow, held still; then the first room, and he breathes. */
export function tapeScene(m: Model, box: DesignBox): CagedScene | null {
  const at = tapeNow(m), room = roomAt(m, at);
  const scene = room === null ? null : sceneOf(room, box);
  if (scene === null || at !== "first") return scene === null ? null : { ...scene, quiet: { alive: [] } };
  // Who else is in the first room, and who lies dead on its floor, is another in the next run: they would be changed under the
  // player's eyes, so he is alone there until it begins.
  return { ...scene, figures: scene.figures.filter((f) => f.id === HERO), quiet: { alive: [HERO] }, won: SITS };
}

/** The run's stops so far, but for its first and the one he is at. */
function stopsOf(m: Model): readonly TapeStop[] {
  const o = pageObs(m);
  return o === null ? [] : tapeOf(o, plansOf(m, o));
}

let spare: (() => Promise<void>) | null = null;
/**
 * Has everybody the tape would show drawn while the run goes on, and the room it would halt in worked out in a fight's
 * spare moment: thirty pictures at once, as he falls, would hold the tape up, and so would that room (filmed on a Mac,
 * 2026-12-23: two frames of 75 and 92 ms as the page came).
 */
export function useTapePictures(m: Model): void {
  const o = pageObs(m);
  usePicturesOf(useMemo(() => stopsOf(m).flatMap((s) => s.met.map((x) => x.enemy)), [o, m.plans]));
  useEffect(() => {
    if (o?.screen.view !== "encounter") return;
    let here = true;
    void (spare ??= sparing(window))().then(() => void (here && firstObs(m, o)));
    return () => void (here = false);
  }, [m.shell.session, o?.run.act, o?.run.day, o?.screen.view]);
}

// ---- the tape ------------------------------------------------------------------------------------------------------------

/** A stop's picture, in heights of the hall: the cage by how many are in it, one who stayed out beside it, what else a stop is, the room between two stops, and how far down their feet are. */
const PIC = { cage: 0.46, one: 0.4, more: 0.17, foe: 0.36, free: 0.3, thing: 0.5, room: 0.2, feet: 0.9 } as const;
const cageWide = (n: number): number => (n === 0 ? PIC.one : PIC.one + (n - 1) * PIC.more);
const stopWide = (s: TapeStop): number => PIC.room + (s.met.length === 0 ? PIC.thing : cageWide(s.met.filter((x) => x.caught).length) + s.met.filter((x) => !x.caught).length * PIC.free);

function Foe(props: { readonly enemy: string; readonly x: number; readonly h: number; readonly tall: number }) {
  const url = pictureNow(look.figureArt(props.enemy)), side = props.tall;
  return <img alt="" draggable={false} src={url} style={{ position: "absolute", left: props.x - side / 2, top: props.h * PIC.feet - side, width: side, height: side }} />;
}

/** How tall the Shop's machine is drawn, whatever it is seen at: under a hundred px its painter has no room for its parts, and throws. */
const MACHINE = 260;
/** What a stop with no fight is: the bunk of a Rest room, the Shop's machine, else its own sign from the plan. */
function StopThing(props: { readonly stop: TapeStop; readonly side: number }) {
  const { stop, side } = props;
  const bunk = useStill(trophies, stop.kind === "rest" ? "room/bunk" : null);
  if (stop.kind === "rest" && typeof bunk === "object") return <img alt="" draggable={false} src={bunk.url} style={{ display: "block", width: side, height: side }} />;
  if (stop.kind === "shop")
    return (
      <span style={{ display: "block", width: side * 0.8, height: side }}>
        <span style={{ display: "block", width: MACHINE * 0.8, height: MACHINE, transform: `scale(${side / MACHINE})`, transformOrigin: "0 0" }}>
          <Machine w={MACHINE * 0.8} h={MACHINE} chute={null}>{null}</Machine>
        </span>
      </span>
    );
  return (
    <span style={{ display: "grid", placeItems: "center", width: side * 0.6, height: side * 0.6, borderRadius: "50%", background: PALETTE.paper, color: PALETTE.ink }}>
      <Glyph name={mapGlyphs(undefined, stop.act)[stop.kind] ?? "unknown"} size={side * 0.38} />
    </span>
  );
}

function StopOn(props: { readonly stop: TapeStop; readonly x: number; readonly h: number }) {
  const { stop, h } = props;
  const inside = stop.met.filter((x) => x.caught), out = stop.met.filter((x) => !x.caught);
  const wide = cageWide(inside.length) * h, tall = PIC.cage * h, feet = PIC.feet * h;
  return (
    <div data-tape-stop={stop.kind} style={{ position: "absolute", left: props.x, top: 0, width: stopWide(stop) * h, height: h }}>
      {stop.met.length === 0 ? (
        <div style={{ position: "absolute", left: 0, width: PIC.thing * h, bottom: h - feet, height: PIC.thing * h, display: "grid", placeItems: "end center" }}>
          <StopThing stop={stop} side={PIC.thing * h} />
        </div>
      ) : (
        <>
          {inside.map((x, i) => <Foe key={i} enemy={x.enemy} x={wide * ((i + 0.5) / inside.length) * 0.86 + wide * 0.07} h={h * 0.985} tall={PIC.foe * h} />)}
          <DrawnBox svg={look.bareCell({ w: Math.round(wide), h: Math.round(tall) }, inside.length > 0 ? [0.1, 0.37, 0.63, 0.9] : [0.07, 0.93])} w={Math.round(wide)} h={Math.round(tall)} style={{ position: "absolute", left: 0, top: feet - tall }} />
          {out.map((x, i) => <Foe key={`out${i}`} enemy={x.enemy} x={wide + (i + 0.5) * PIC.free * h} h={h} tall={PIC.foe * h} />)}
        </>
      )}
    </div>
  );
}

/** The hall of one act, or of one of its rooms, along the tape. */
function Hall(props: { readonly place: string; readonly w: number; readonly h: number }) {
  return useOwnStage() ? <TapeGround {...props} /> : <Art artKey={props.place} w={props.w} h={props.h} fit="cover" />;
}

/** The tape between its two ends, laid out: each stop with its place from the tape's left, and each act's stretch of it. */
function laid(stops: readonly TapeStop[], h: number, least: number) {
  const wide = stops.reduce((w, s) => w + stopWide(s) * h, 0);
  const all = Math.max(wide + PIC.room * h, least);
  let x = all - (all - wide) / 2;
  const at = stops.map((stop) => ({ stop, x: (x -= stopWide(stop) * h) }));
  const acts: { act: number; from: number; to: number }[] = [];
  for (let a = Math.max(1, ...stops.map((s) => s.act)), to = all; a >= 1; a--) {
    const own = at.filter((s) => s.stop.act === a);
    const from = a === 1 ? 0 : own.length === 0 ? to : own.at(-1)!.x - (PIC.room * h) / 2;
    if (from < to) acts.push({ act: a, from, to });
    to = from;
  }
  return { wide: all, at, acts };
}

/** The bars of his own cell and its foot, from his feet, in his heights: his face, from -0.28 to 0.14, is free between the middle two. */
const CELL = { bars: [-0.46, -0.32, HIS_BAR.across, 0.4], foot: 0.05, tall: 1.03, side: 0.035 } as const;
/** How high and how wide his fingers are before the bar he holds, in his heights: there the page's bar is left out, and they are seen round it. */
const FINGERS = { high: 0.1, wide: 0.05 } as const;
/** A picture with a piece left out of it. */
const without = (x: number, y: number, w: number, h: number): CSSProperties => ({ maskImage: "linear-gradient(#000 0 0), linear-gradient(#000 0 0)", maskRepeat: "no-repeat", maskPosition: `0 0, ${x}px ${y}px`, maskSize: `100% 100%, ${w}px ${h}px`, maskComposite: "exclude" });
/** His own cell over him where he stands at the first cage, `most` px to the right and `floor` px down at most, with the lock he asks about (asked for so, 2026-12-23): an electronic one, its one lamp red (2026-12-25, no padlock and no key). `place`: the backdrop of the room he stands in. */
function LockedUp(props: { readonly place: string; readonly x: number; readonly y: number; readonly tall: number; readonly most: number; readonly floor: number }) {
  const { tall } = props, side = CELL.side * tall, lock = tall * 0.17;
  const there = useSyncExternalStore(onBody, () => bodyNow() !== null, () => false);
  const bars = CELL.bars.map((b) => Math.min(props.x + b * tall, props.most - side - 2));
  const left = bars[0]! - side, w = bars.at(-1)! + side - left, h = CELL.tall * tall;
  const own = useRef<HTMLDivElement>(null), store = useStore();
  // SHOOT IT AGAIN "goes on from there": in the new run's first moment the cell goes up off him, on the stage both pages stand on.
  useLayoutEffect(() => {
    const el = own.current;
    // The room as it stood at the press: by the time this page goes, the stage may be built anew for another.
    let stood: HTMLElement | null = null, dark = false;
    const pressed = (e: Event): void => {
      if (!onAgain(e)) return;
      // Before the cell has landed nothing stands here yet to go on from.
      if (el?.getAnimations().some((a) => a.playState === "running") === true) {
        dark = true;
        lightOut(store)();
      } else stood = stageCopied(() => store.stageApi?.draw());
    };
    window.addEventListener("click", pressed, true);
    return () => {
      window.removeEventListener("click", pressed, true);
      const model = store.getSnapshot().model as Model, stage = stageOn(), { speed, motion } = model.shell.settings;
      if (dark || el === null || stage === null || model.shown?.screen.view !== "encounter" || speed === "instant" || levelOf(motion) === "off" || store.clock.frozen()) return;
      const cuts = look.backdrop(model.shown.screen.case.id as string) !== props.place;
      if (cuts && stood !== null) {
        Object.assign(stood.style, { left: "0", top: "0" });
        stage.append(stood);
      }
      const goes = el.cloneNode(true) as HTMLElement, [is, on] = [el.getBoundingClientRect(), stage.getBoundingClientRect()], k = is.width / el.offsetWidth;
      const y = (is.top - on.top) / k;
      Object.assign(goes.style, { left: `${(is.left - on.left) / k}px`, top: `${y}px`, animation: "none" });
      stage.append(goes);
      void goes.animate([{ transform: "none" }, { transform: `translateY(${-(y + h)}px)` }], { duration: AGAIN.lifts * PACE[speed], easing: "cubic-bezier(.5, 0, .9, .5)" }).finished.finally(() => {
        goes.remove();
        if (cuts) lightOut(store)();
        stood?.remove();
      });
    };
  }, []);
  return (
    <div ref={own} data-locked-up="" style={{ position: "absolute", left, top: Math.min(props.floor, props.y + CELL.foot * tall) - h, width: w, height: h, zIndex: 2, animation: `beast-cell-falls ${FALLS_IN}` }}>
      <DrawnBox svg={look.bareCell({ w, h }, bars.map((b) => (b - left) / w))} w={w} h={h} style={{ position: "absolute", inset: 0, ...(there ? without(bars[2]! - left - (FINGERS.wide * tall) / 2, h - (CELL.foot + HIS_BAR.paw + FINGERS.high / 2) * tall, FINGERS.wide * tall, FINGERS.high * tall) : {}) }} />
      <svg aria-hidden="true" viewBox="0 0 40 50" width={lock * 0.8} height={lock} style={{ position: "absolute", left: bars[2]! - left - lock * 0.4, top: h * 0.56 }}>
        <defs>
          <radialGradient id="cell-lamp">
            <stop offset="0" stopColor="#fff1ec" />
            <stop offset="0.35" stopColor="#ff4a3d" />
            <stop offset="1" stopColor="#ff2a1f" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x="1.5" y="3" width="37" height="44" rx="4.5" fill="#4d5a68" stroke={PALETTE.ink} strokeWidth="2.5" />
        <rect x="4" y="5.5" width="32" height="5" rx="2" fill="#8d9aa8" />
        {[[7.5, 9.5], [32.5, 9.5], [7.5, 40.5], [32.5, 40.5]].map(([x, y]) => <circle key={`${x} ${y}`} cx={x} cy={y} r="2" fill="#c3ced6" stroke={PALETTE.ink} strokeWidth="0.8" />)}
        <circle cx="20" cy="25" r="7" fill="#2a0d10" stroke={PALETTE.ink} strokeWidth="1.6" />
        <circle cx="20" cy="25" r="5" fill="#ff3b30" />
        <circle cx="20" cy="25" r="13" fill="url(#cell-lamp)" />
      </svg>
    </div>
  );
}

/** What is pinned over the picture falls into it with his cell, from over its upper edge (2026-12-23, as asked: "it comes in as the other things of that page do"). */
const LANDS_MS = 260, FALLS_IN = `${LANDS_MS}ms cubic-bezier(.5, 0, .9, .5)`;
const STYLES = `@keyframes beast-cell-falls { from { transform: translateY(-110%); } to { transform: none; } } @keyframes beast-pinned-falls { from { transform: translateY(calc(-100% - 130px)); } } [data-tape-over] :is([data-region="ending-run"], [data-region="ending-block"]) { animation: beast-pinned-falls ${FALLS_IN}; } [data-tape-hall] > div { animation: none !important; }`;

/** What the tape moves is a layer of its own from the start, painted under the copy of the blow while the picture stands, and not as it begins to run. */
/**
 * What is said there is said of him in his cell, so it stands there once that is down over him. Regression (a new reader, 2026-12-27): "back in its
 * cell" and "Who locked this?" stood for two seconds under him as he lay on the floor of the room he fell in, with nothing locked.
 */
const SAID_LOCKED = `[data-under-tape="the tape"] [data-scene-lines] { opacity: 0; } [data-under-tape="his cell"] [data-scene-lines] { animation: beast-said-locked 180ms ease-out ${LANDS_MS}ms both; } @keyframes beast-said-locked { from { opacity: 0; } to { opacity: 1; } }`;
const TO_MOVE = `[data-region="stage"] { will-change: transform; }`;

/** The shell's own stage on the page: what of it there is to move with the tape. */
const stageOn = (): HTMLElement | null => document.querySelector<HTMLElement>('[data-region="stage"]');

/** Whether a press is on SHOOT IT AGAIN. */
const onAgain = (e: Event): boolean => (e.target as Element | null)?.closest?.('[data-control="again"]') != null;

/**
 * The whole picture dark at once, under the words and keys in his camera's corners. What it answers, once called, brings
 * the light back when the next run's picture stands, `AGAIN.dark` after it went at the soonest; `stays` is told instead
 * where the run is still the one that was lost.
 */
function lightOut(store: Store<GameShape>): (stays?: () => void) => void {
  const { speed } = store.getSnapshot().shell.settings, dark = document.createElement("div");
  dark.dataset["lightOut"] = "";
  dark.style.cssText = "position: absolute; inset: 0; z-index: calc(var(--z-live) - 1); background: #000; pointer-events: none";
  document.querySelector('[data-region="app"]')?.append(dark);
  const least = dark.animate([{ opacity: 1 }, { opacity: 1 }], { duration: AGAIN.dark * (speed === "instant" ? 0 : PACE[speed]) }).finished;
  return (stays) => {
    const look = (): void => {
      const lost = (store.getSnapshot().model as Model).obs?.screen.view === "over";
      // The page he goes to may still wait for its pictures (`GameClient.needs`).
      if (!lost && document.querySelector("[data-tape]") !== null) return void requestAnimationFrame(look);
      if (lost) stays?.();
      requestAnimationFrame(() => void least.finally(() => dark.remove()));
    };
    requestAnimationFrame(look);
  };
}

/** The end of a press: a click, where it makes one, comes with it. */
const UPS = ["pointerup", "pointercancel", "keyup"] as const;

/** A lost run's tape on the page: `still` at the blow, `back` through the run, `halted` at its first cage. */
export type Tape = {
  readonly at: "still" | "back" | "halted";
  readonly blow: Model | null;
  readonly first: Model;
  readonly scene: StageScene;
  readonly strip: ReturnType<typeof laid>;
  /** How far it runs, in px. */
  readonly far: number;
  /** What moves with it, and in that the copy of the stage at the blow. */
  readonly mover: RefObject<HTMLDivElement | null>;
  readonly stood: RefObject<HTMLDivElement | null>;
  /** What lies dark over the picture while it runs. */
  readonly shade: RefObject<HTMLDivElement | null>;
};

/** What the page's stage shows now, copied: its canvases as they are drawn, with all that lies over them. Null with no stage. */
function stageCopied(draw: (() => void) | undefined): HTMLElement | null {
  const el = stageOn();
  if (el === null) return null;
  const copy = el.cloneNode(true) as HTMLElement, drawn = [...copy.querySelectorAll("canvas")];
  copy.removeAttribute("data-region");
  // A picture drawn by WebGL can be read only in the task that drew it.
  draw?.();
  for (const [i, from] of [...el.querySelectorAll("canvas")].entries()) {
    const to = drawn[i]!;
    [to.width, to.height] = [from.width, from.height];
    if (from.width > 0 && from.height > 0) to.getContext("2d")?.drawImage(from, 0, 0);
  }
  return copy;
}

/** Runs a lost run's tape as its ending comes, `w` px of it in the picture; null on a won run's, and on one that ends as the last room's script says. A press anywhere halts it. */
export function useTape(m: Model, box: DesignBox, w: number, send: Send<Shape>): Tape | null {
  const store = useStore();
  const shows = tapeNow(m), speed = runs(m), o = shows === null ? null : lostObs(m);
  const blow = useMemo(() => roomAt(m, "blow"), [o, m.lost?.view, m.lost?.told]), first = useMemo(() => roomAt(m, "first"), [o, m.plans]);
  const scene = useMemo(() => (first === null ? null : sceneOf(first, box)), [first, box]);
  const h = scene?.rect.h ?? 0;
  const strip = useMemo(() => laid(o === null ? [] : stopsOf(m), h, w * 1.5), [o, m.plans, h, w]);
  const far = strip.wide + w, stops = strip.at.length;
  const [at, setAt] = useState<Tape["at"]>(speed === null || m.lost?.tape === "first" || store.clock.frozen() ? "halted" : "still");
  const mover = useRef<HTMLDivElement>(null), stood = useRef<HTMLDivElement>(null), shade = useRef<HTMLDivElement>(null), ran = useRef(false);
  useLayoutEffect(() => {
    if (o === null) return;
    const say = (to: TapeAt): void => void (m.lost != null && m.lost.tape !== to && send({ kind: "local", msg: { t: "tape", at: to } }));
    const hear = (what: "winds" | "halts", step?: number): void => void send({ kind: "local", msg: { t: "heard", what, ...(step === undefined ? {} : { step }) } });
    if (at === "halted") {
      if (ran.current) hear("halts");
      return say("first");
    }
    ran.current = true;
    const t = tapeTimes(stops, speed!), moves: Animation[] = [];
    let set = false, there = 0, next = 0;
    if (at === "still") {
      const copy = stageCopied(() => store.stageApi?.draw());
      if (copy !== null) stood.current?.replaceChildren(copy);
      // Whoever came out before the cage to strike him was drawn over it once more with that, and stays as he stood.
      inFront(null);
      // With no stage between the two rooms, whoever stands in the first is in his place there and does not walk in.
      say("between");
    } else {
      const frames: KeyframeAnimationOptions = { duration: t.runs, fill: "both" };
      for (const [el, from] of [[mover.current, 0], [stageOn(), -far]] as const) if (el !== null) moves.push(el.animate(tapeFrames(from, far), frames));
      if (shade.current !== null) moves.push(shade.current.animate(shadeFrames(), frames));
    }
    const goes = (): (() => void) => run(store.clock, (ms) => {
      if (at === "back") {
        if (ms >= t.runs) setAt("halted");
        else if (ms >= next) {
          hear("winds", 6 * speedOf((ms + WINDS / 2) / t.runs));
          next += WINDS;
        }
        return ms < t.runs;
      }
      if (ms > 0 && !set) {
        set = true;
        send({ kind: "local", msg: { t: "tape", at: "first" } });
      }
      // Drawn, and a frame more for it to be on the glass.
      there = set && store.stagePresent()?.has(HERO) === true ? there + 1 : 0;
      const may = mayRun(ms, t.still, there > 1);
      if (may) setAt("back");
      return !may;
    });
    // It runs, and is heard, from when its first frame is on the glass (seen-first.ts), and the line at the picture's foot with it.
    let stop = at === "back" ? seenFirst(notBegun(), () => (stop = goes())) : goes();
    // A press anywhere ends it, and does what it does besides: the buttons stand there from the first moment. One on SHOOT
    // IT AGAIN goes dark at once, and the next run's picture is the first seen after it. Regression (filmed on a Mac,
    // 2026-12-23): the hall the tape would halt in flashed up for 100 ms before the new run's, which was another.
    const ends = (e: Event): void => {
      if (!onAgain(e)) return setAt("halted");
      const lights = lightOut(store), up = (): void => {
        for (const u of UPS) window.removeEventListener(u, up, true);
        lights(() => setAt("halted"));
      };
      for (const u of UPS) window.addEventListener(u, up, true);
    };
    for (const e of ["pointerdown", "keydown"] as const) window.addEventListener(e, ends, true);
    return () => {
      stop();
      for (const a of moves) a.cancel();
      for (const e of ["pointerdown", "keydown"] as const) window.removeEventListener(e, ends, true);
    };
  }, [at, o === null]);
  return first === null || scene === null ? null : { at, blow, first, scene, strip, far, mover, stood, shade };
}

/** The dress with the line of the way through the run gone back to its start, once the tape has begun to run. */
export const woundBack = (dress: Dress | null, tape: Tape | null): Dress | null =>
  dress === null || tape === null || tape.at === "still" ? dress : { ...dress, bar: (o) => { const bar = dress.bar(o); return { ...bar, ...(bar.progress === undefined ? {} : { progress: { ...bar.progress, parts: bar.progress.parts.map(() => 0) } }) }; } };

/** Once the tape has halted the line is where it goes to: a width on its way would go on without this. */
const LINE_STANDS = `[data-tape-line] [data-dress="progress"] span { transition: none; }`;
/** How that line goes back: an act's part empties while the tape is in that act. */
function lineCss(tape: Tape, ms: number): string {
  const { strip, far } = tape, mid = far - (far - strip.wide) / 2;
  const when = (x: number): number => ms * timeAt(Math.min(1, Math.max(0, (mid - x) / far)));
  return strip.acts.map(({ act, from, to }, i) => {
    const t0 = i === 0 ? 0 : when(to), t1 = from === 0 ? ms : when(from);
    return `[data-tape-line] [data-dress="progress"] > span:nth-child(${act + 1}) > span, [data-tape-line] [data-tape-parts] > span:nth-child(${act}) > span { transition: width ${Math.round(t1 - t0)}ms linear ${Math.round(t0)}ms; }`;
  }).join(" ");
}

/** The same line on a phone, whose bar has none: along the picture's lower edge. */
function PhoneLine(props: { readonly parts: readonly number[] }) {
  return (
    <span data-tape-parts="" aria-hidden="true" style={{ position: "absolute", left: 10, right: 10, bottom: 5, height: 5, display: "flex", gap: 5, zIndex: 3 }}>
      {props.parts.map((p, i) => (
        <span key={i} style={{ flex: 1, borderRadius: 3, overflow: "hidden", background: `${PALETTE.paper}66` }}>
          <span style={{ display: "block", width: `${p * 100}%`, height: "100%", background: PALETTE.chalk }} />
        </span>
      ))}
    </span>
  );
}

/**
 * The picture of a lost run's ending: the tape, `h` px tall at the top of the page's window (`at`), and once it has halted
 * what is pinned over it (`over`). What the page says and its ways on (`children`) stand under it.
 */
export function Rewind(props: { readonly tape: Tape; readonly model: Model; readonly dress: Dress | null; readonly box: DesignBox; readonly at: Rect; readonly radius: number; readonly h: number; readonly over: ReactNode; readonly children: ReactNode }) {
  const { tape, box, at } = props;
  const { first, blow, scene, strip, far } = tape;
  const halted = tape.at === "halted", speed = runs(props.model);
  const { h } = scene.rect, top = scene.rect.y - at.y, floor = floorOf(scene.backdrop);
  const l = fightLayout(props.dress, first, box), hero = l?.stands.get(HERO) ?? null;
  const parts = box.form === "phone" ? woundBack(props.dress, tape)?.bar(pageObs(props.model)!).progress?.parts : undefined;
  const shown = tapeNow(props.model) === "blow" ? blow : first;
  const room = (own: Model, left: number, out: ReactNode = null) => (
    <div key={left} style={{ position: "absolute", left: left - at.x, top: -at.y, width: 0, height: 0, ...litBy(scene.backdrop) }}>
      <RoomWon won={own} dress={props.dress} box={box} onStage={own === shown} />
      {out}
      <Pays room={own} dress={props.dress} box={box} />
    </div>
  );
  return (
    <div data-region="scene" data-tape={tape.at} style={{ position: "absolute", left: at.x, top: at.y, width: at.w, height: at.h, borderRadius: props.radius, overflow: "hidden", border: "var(--stroke-hair) solid var(--frame-line, var(--line))", boxSizing: "border-box" }}>
      <style>{SAID_LOCKED + (tape.at === "back" && speed !== null ? STYLES + TO_MOVE + lineCss(tape, tapeTimes(strip.at.length, speed).runs) : halted ? STYLES + LINE_STANDS : STYLES + TO_MOVE)}</style>
      {/* The room's floor goes on under the words to the window's foot, as it does under the hand in a fight. */}
      <div aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: top + h - MELTS, bottom: 0, zIndex: 1, background: `linear-gradient(transparent, ${floor.near} ${MELTS}px, ${floor.far})` }} />
      <div data-region="scene-picture" style={{ position: "absolute", left: 0, right: 0, top: 0, height: props.h, overflow: "hidden" }}>
        <div aria-hidden="true">
          <div ref={tape.mover} style={{ position: "absolute", inset: 0, willChange: halted ? "auto" : "transform" }}>
            {halted ? room(first, 0) : (
              <>
                {/* Its key keeps it from being taken for the halted room, with the copy of the blow still in it. */}
                <div key="stood" ref={tape.stood} style={{ position: "absolute", left: -at.x, top: -at.y, width: 0, height: 0 }} />
                {blow !== null && room(blow, 0, <InFront stage={scene.rect} />)}
                <div style={{ position: "absolute", left: -strip.wide, top, width: strip.wide, height: h }}>
                  {strip.acts.map((a) => (
                    <div key={a.act} data-tape-hall={a.act} style={{ position: "absolute", left: a.from, top: 0, width: a.to - a.from, height: h, overflow: "hidden" }}>
                      <Hall place={look.corridor(a.act)} w={a.to - a.from} h={h} />
                      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: SHADE.hall }} />
                    </div>
                  ))}
                  {strip.at.map((s, i) => <StopOn key={i} stop={s.stop} x={s.x} h={h} />)}
                </div>
                {room(first, -far)}
              </>
            )}
          </div>
          {halted && hero !== null && <LockedUp place={scene.backdrop} x={hero.feet.x - at.x} y={hero.feet.y - at.y} tall={hero.height} most={l!.cage.x - at.x} floor={props.h} />}
          {!halted && <div ref={tape.shade} style={{ position: "absolute", left: 0, right: 0, top: 0, height: top + h, zIndex: 2, background: `linear-gradient(#000 ${top + h - MELTS}px, transparent)`, opacity: 0, willChange: "opacity" }} />}
          {!halted && (box.form === "phone" || tape.at === "back") && <Sign on={tape.at} at={box.form === "phone" ? { left: 14, top: 14 } : { left: 24, top: HEAD }} />}
          {!halted && parts !== undefined && <PhoneLine parts={parts} />}
        </div>
        {/* What beat him stands past his cell, which lay over its name (2026-12-27). */}
        {halted && <div data-tape-over="" style={{ display: "contents", ...(hero === null || box.form === "phone" ? {} : { "--past-his-cell": `${Math.ceil(hero.feet.x - at.x + (CELL.bars.at(-1)! + CELL.side) * hero.height + 18)}px` }) } as CSSProperties}>{props.over}</div>}
      </div>
      <div data-under-tape={halted ? "his cell" : "the tape"} style={{ position: "absolute", left: 0, right: 0, top: props.h, bottom: 0 }}>{props.children}</div>
    </div>
  );
}

/** What the open cage of a room stands at, on its tag as in the fight. */
function Pays(props: { readonly room: Model; readonly dress: Dress | null; readonly box: DesignBox }) {
  const l = fightLayout(props.dress, props.room, props.box), cage = cageNow(props.room);
  return l === null || cage === null ? null : <div style={{ pointerEvents: "none" }}><CageSlips cage={{ pays: cage.pays }} preview={null} rect={l.cage} plate={null} /></div>;
}

/** How far up the picture its floor begins to go into the dark under it. */
const MELTS = 40;

/** What his camera says of itself in the picture's corner: the red light gone out (a desk's own corner says that), then two arrows back. */
function Sign(props: { readonly on: "still" | "back"; readonly at: { readonly left: number; readonly top: number } }) {
  const line = { stroke: PALETTE.ink, strokeWidth: 3, strokeLinejoin: "round" } as const;
  return (
    <span data-tape-sign={props.on} className="display" style={{ position: "absolute", ...props.at, zIndex: 3, display: "flex", alignItems: "center", gap: 6, color: PALETTE.paper, fontSize: "var(--fs-lg)", textShadow: `0 0 3px ${PALETTE.ink}, 0 0 3px ${PALETTE.ink}` }}>
      {props.on === "still" ? (
        <>
          <span style={{ width: 16, height: 16, boxSizing: "border-box", borderRadius: "50%", border: `2.5px solid ${PALETTE.paper}` }} />
          REC
        </>
      ) : (
        <svg width="54" height="34" viewBox="0 0 54 34" aria-hidden="true"><path d="M26 3V31L4 17ZM50 3V31L28 17Z" fill={PALETTE.paper} {...line} paintOrder="stroke" /></svg>
      )}
    </span>
  );
}
