// "A LOST RUN REWINDS: the picture stops at the blow that felled him, the tape runs back through this run's stops in two
// seconds and halts at the first cage, and SHOOT IT AGAIN goes on from there." (Asked for in these words, 2026-12-23.)
//
// The blow and the first cage stand on the fight's own stage, which the page keeps (art.tsx `stage.pages`; `tapeScene`);
// between the two the tape is one long hall with each stop's cage in it (run-tape.ts). The browser moves both by the same
// frames, so the stage can be set for the first room out of sight without the tape standing still for it. What the page
// says and its buttons are there from the first moment; a press on nothing ends the running back.

import type { ReactNode, RefObject } from "react";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { NEW_PROFILE } from "../../../packages/core/src/index.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { useOwnStage } from "../../../packages/shell/src/cinema/available.ts";
import { useStill } from "../../../packages/shell/src/cinema/use-still.ts";
import type { DesignBox, Rect, Send, StageScene } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { look } from "./art.tsx";
import { pictureNow, usePicturesOf } from "./back_in.tsx";
import { run } from "./door.tsx";
import type { Dress } from "./dress.tsx";
import { engine } from "./engine.tsx";
import { DrawnBox } from "./fight.tsx";
import { GATE_STARTS, gateStartOf } from "./gate.ts";
import { mapGlyphs } from "./grid.tsx";
import { keepPlan } from "./history.tsx";
import { Machine } from "./machine.tsx";
import { RoomWon } from "./room-behind.tsx";
import type { TapeStop } from "./run-tape.ts";
import { tapeFrames, tapeOf, tapeTimes, timeAt } from "./run-tape.ts";
import type { BeastObs, Model, Shape, TapeAt } from "./shape.tsx";
import { HERO, thingFigure } from "./shape.tsx";
import { PALETTE } from "./skin.tsx";
import { floorOf, litBy } from "./skin/brush.ts";
import { TapeGround, trophies } from "./skin/site.tsx";
import { fightLayout, pageObs, sceneOf, standing } from "./table.tsx";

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

const firsts = new Map<string, BeastObs>();
/** The first room of the run he would shoot again: every run opens in the same one, and one that set out at the last fight before the gate. */
function firstObs(o: BeastObs): BeastObs {
  const from = gateStartOf(o), key = `${from} ${o.run.difficulty} ${o.run.tuning?.name}`;
  const has = firsts.get(key);
  if (has !== undefined) return has;
  const first = engine.observe(from === null ? engine.newRun({ seed: 1, difficulty: o.run.difficulty, variant: o.run.tuning?.name ?? null }, NEW_PROFILE) : GATE_STARTS[from]!(1));
  firsts.set(key, first);
  return first;
}

/** The model as a fight's page would draw the room the tape stands at: the one he fell in, or the run's first; null between them. */
function roomAt(m: Model, at: TapeAt | null): Model | null {
  const o = lostObs(m);
  if (o === null || at === null || at === "between") return null;
  if (at === "blow") return m.lost == null ? null : { ...m, ...m.lost, aim: null, cuts: [] };
  const first = firstObs(o);
  return { ...m, obs: first, shown: first, view: null, told: null, aim: null, cuts: [] };
}

/** What the stage stands on a lost run's ending (room-behind.tsx `stageScene`): the blow, held still; then the first room, where both breathe. */
export function tapeScene(m: Model, box: DesignBox): StageScene | null {
  const at = tapeNow(m), room = roomAt(m, at);
  const scene = room === null ? null : sceneOf(room, box);
  return scene === null ? null : { ...scene, quiet: { alive: at === "first" ? [HERO, ...standing(room!).map((e) => thingFigure(e.uid as unknown as number))] : [] } };
}

/** The run's stops so far, but for its first and the one he is at. */
function stopsOf(m: Model): readonly TapeStop[] {
  const o = pageObs(m);
  return o === null ? [] : tapeOf(o, [...(m.plans ?? []), ...[keepPlan(o)].flatMap((p) => p ?? [])]);
}

/** Has everybody the tape would show drawn while the run goes on: thirty pictures at once, as he falls, would hold the tape up. */
export function useTapePictures(m: Model): void {
  const o = pageObs(m);
  usePicturesOf(useMemo(() => stopsOf(m).flatMap((s) => s.met.map((x) => x.enemy)), [o, m.plans]));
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

/** What a stop with no fight is: the bunk of a Rest room, the Shop's machine, else its own sign from the plan. */
function StopThing(props: { readonly stop: TapeStop; readonly side: number }) {
  const { stop, side } = props;
  const bunk = useStill(trophies, stop.kind === "rest" ? "room/bunk" : null);
  if (stop.kind === "rest" && typeof bunk === "object") return <img alt="" draggable={false} src={bunk.url} style={{ display: "block", width: side, height: side }} />;
  if (stop.kind === "shop") return <Machine w={side * 0.8} h={side} slot={null} chute={null}>{null}</Machine>;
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
          <DrawnBox svg={inside.length > 0 ? look.cell({ w: Math.round(wide), h: Math.round(tall) }) : look.cage({ w: Math.round(wide), h: Math.round(tall) }, undefined, { up: 0 })} w={Math.round(wide)} h={Math.round(tall)} style={{ position: "absolute", left: 0, top: feet - tall }} />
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

/** His own cell over him where he stands at the first cage, shut, with the lock the Site speaks of. */
function LockedUp(props: { readonly at: Rect }) {
  const { x, y, w, h } = props.at, lock = h * 0.17;
  return (
    <div data-locked-up="" style={{ position: "absolute", left: x, top: y, width: w, height: h, zIndex: 2, animation: "beast-cell-falls 260ms cubic-bezier(.5, 0, .9, .5)" }}>
      <DrawnBox svg={look.cell({ w: Math.round(w), h: Math.round(h) })} w={Math.round(w)} h={Math.round(h)} style={{ position: "absolute", inset: 0 }} />
      <svg aria-hidden="true" viewBox="0 0 40 50" width={lock * 0.8} height={lock} style={{ position: "absolute", left: w * 0.63 - lock * 0.4, top: h * 0.5 }}>
        <path d="M10 24V14a10 10 0 0 1 20 0v10" fill="none" stroke={PALETTE.ink} strokeWidth="9" />
        <path d="M10 24V14a10 10 0 0 1 20 0v10" fill="none" stroke="#c3ced6" strokeWidth="5" />
        <rect x="2" y="21" width="36" height="27" rx="4" fill="#f0b429" stroke={PALETTE.ink} strokeWidth="2.5" />
        <path d="M20 30a3.6 3.6 0 0 1 2 6.6V42h-4v-5.4a3.6 3.6 0 0 1 2-6.6z" fill={PALETTE.ink} />
      </svg>
    </div>
  );
}

const STYLES = `@keyframes beast-cell-falls { from { transform: translateY(-110%); } to { transform: none; } } [data-tape-hall] > div { animation: none !important; }`;

/** The shell's own stage on the page: what of it there is to move with the tape. */
const stageOn = (): HTMLElement | null => document.querySelector<HTMLElement>('[data-region="stage"]');

/** A lost run's tape on the page: `still` at the blow, `back` through the run, `halted` at its first cage. */
export type Tape = {
  readonly at: "still" | "back" | "halted";
  readonly blow: Model | null;
  readonly first: Model;
  readonly scene: StageScene;
  readonly strip: ReturnType<typeof laid>;
  /** How far it runs, in px. */
  readonly far: number;
  readonly mover: RefObject<HTMLDivElement | null>;
};

/** Runs a lost run's tape as its ending comes, `w` px of it in the picture; null on a won run's, and on one that ends as the last room's script says. A press anywhere halts it. */
export function useTape(m: Model, box: DesignBox, w: number, send: Send<Shape>): Tape | null {
  const store = useStore();
  const shows = tapeNow(m), speed = runs(m), o = shows === null ? null : lostObs(m);
  const blow = useMemo(() => roomAt(m, "blow"), [o, m.lost?.view, m.lost?.told]), first = useMemo(() => roomAt(m, "first"), [o]);
  const scene = useMemo(() => (first === null ? null : sceneOf(first, box)), [first, box]);
  const h = scene?.rect.h ?? 0;
  const strip = useMemo(() => laid(o === null ? [] : stopsOf(m), h, w * 1.5), [o, m.plans, h, w]);
  const far = strip.wide + w, stops = strip.at.length;
  const [at, setAt] = useState<Tape["at"]>(speed === null || store.clock.frozen() ? "halted" : "still");
  const mover = useRef<HTMLDivElement>(null), began = useRef(0), moves = useRef<Animation[]>([]);
  const goes = (el: HTMLElement | null, from: number): void => {
    if (el === null || speed === null) return;
    const a = el.animate(tapeFrames(from, far), { duration: tapeTimes(stops, speed).runs, fill: "both" });
    a.startTime = began.current;
    moves.current.push(a);
  };
  const say = (to: TapeAt): void => void (m.lost != null && send({ kind: "local", msg: { t: "tape", at: to } }));
  useLayoutEffect(() => {
    if (o === null) return;
    if (at === "halted") {
      for (const a of moves.current.splice(0)) a.cancel();
      if (m.lost?.tape !== "first") say("first");
      return;
    }
    if (at === "back") {
      began.current = Number(document.timeline.currentTime);
      goes(mover.current, 0);
      goes(stageOn(), 0);
    }
    const t = tapeTimes(stops, speed!), lasts = at === "still" ? t.still : t.runs, gone = t.runs * timeAt(w / far) + 16;
    let left: TapeAt = "blow";
    const stop = run(store.clock, (ms) => {
      // The blow is out of the picture: its stage goes, and with the next frame the first room's is built.
      if (at === "back" && left !== "first" && ms >= gone) say((left = left === "blow" ? "between" : "first"));
      if (ms >= lasts) setAt(at === "still" ? "back" : "halted");
      return ms < lasts;
    });
    // A press anywhere ends it, and does what it does besides: the buttons stand there from the first moment.
    const ends = (): void => setAt("halted");
    for (const e of ["pointerdown", "keydown"] as const) window.addEventListener(e, ends, true);
    return () => {
      stop();
      for (const e of ["pointerdown", "keydown"] as const) window.removeEventListener(e, ends, true);
    };
  }, [at, o === null]);
  // The first room comes in on the same frames from the other end of the tape.
  useLayoutEffect(() => {
    if (shows === "first" && at === "back") goes(stageOn(), -far);
  }, [shows]);
  return first === null || scene === null ? null : { at, blow: shows === "blow" ? blow : null, first, scene, strip, far, mover };
}

/** The dress with the line of the way through the run gone back to its start, once the tape has begun to run. */
export const woundBack = (dress: Dress | null, tape: Tape | null): Dress | null =>
  dress === null || tape === null || tape.at === "still" ? dress : { ...dress, bar: (o) => { const bar = dress.bar(o); return { ...bar, ...(bar.progress === undefined ? {} : { progress: { ...bar.progress, parts: bar.progress.parts.map(() => 0) } }) }; } };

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
  const { h } = scene.rect, top = scene.rect.y - at.y;
  const hero = fightLayout(props.dress, first, box)?.stands.get(HERO) ?? null;
  const parts = box.form === "phone" ? woundBack(props.dress, tape)?.bar(pageObs(props.model)!).progress?.parts : undefined;
  const room = (own: Model, left: number) => (
    <div style={{ position: "absolute", left: left - at.x, top: -at.y, width: 0, height: 0, ...litBy(scene.backdrop) }}>
      <RoomWon won={own} dress={props.dress} box={box} />
    </div>
  );
  return (
    <div data-region="scene" data-tape={tape.at} style={{ position: "absolute", left: at.x, top: at.y, width: at.w, height: at.h, borderRadius: props.radius, overflow: "hidden", border: "var(--stroke-hair) solid var(--frame-line, var(--line))", boxSizing: "border-box" }}>
      <style>{tape.at === "back" && speed !== null ? STYLES + lineCss(tape, tapeTimes(strip.at.length, speed).runs) : STYLES}</style>
      <div data-region="scene-picture" style={{ position: "absolute", left: 0, right: 0, top: 0, height: props.h, overflow: "hidden" }}>
        <div aria-hidden="true">
          <div ref={tape.mover} style={{ position: "absolute", inset: 0, willChange: halted ? "auto" : "transform" }}>
            {halted ? room(first, 0) : (
              <>
                {blow !== null && room(blow, 0)}
                <div style={{ position: "absolute", left: -strip.wide, top, width: strip.wide, height: h }}>
                  {strip.acts.map((a) => (
                    <div key={a.act} data-tape-hall={a.act} style={{ position: "absolute", left: a.from, top: 0, width: a.to - a.from, height: h, overflow: "hidden" }}>
                      <Hall place={look.corridor(a.act)} w={a.to - a.from} h={h} />
                    </div>
                  ))}
                  {strip.at.map((s, i) => <StopOn key={i} stop={s.stop} x={s.x} h={h} />)}
                </div>
                {room(first, -far)}
              </>
            )}
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: top + h - MELTS, bottom: 0, background: `linear-gradient(transparent, ${floorOf(scene.backdrop).near} ${MELTS}px)` }} />
          {halted && hero !== null && <LockedUp at={{ x: hero.feet.x - at.x - hero.height * 0.48, y: hero.feet.y - at.y - hero.height, w: hero.height * 0.92, h: hero.height * 1.05 }} />}
          {!halted && <Sign on={tape.at} />}
          {parts !== undefined && <PhoneLine parts={parts} />}
        </div>
        {halted && props.over}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: props.h, bottom: 0 }}>{props.children}</div>
    </div>
  );
}

/** How far up the picture its floor begins to go into the dark under it. */
const MELTS = 40;

/** What his camera says of itself in the picture's corner: the red light gone out, then two arrows back. */
function Sign(props: { readonly on: "still" | "back" }) {
  const line = { stroke: PALETTE.ink, strokeWidth: 3, strokeLinejoin: "round" } as const;
  return (
    <span data-tape-sign={props.on} className="display" style={{ position: "absolute", left: 20, top: 16, zIndex: 3, display: "flex", alignItems: "center", gap: 8, color: PALETTE.paper, fontSize: "var(--fs-lg)", textShadow: `0 0 3px ${PALETTE.ink}, 0 0 3px ${PALETTE.ink}` }}>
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
