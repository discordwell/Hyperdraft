// Where a trophy is chosen (2026-12-23): out of lockers with nobody by them, a thing in each (low-security.tsx draws them),
// the first one's in a storeroom of low security. As the page comes their locks let go one after another. He takes one or
// leaves them: the one he takes goes to its place in the bar (stops.ts), a grille comes down on every ordinary thing that
// is left, and bars come up out of the floor round every SCP.

import type { CSSProperties } from "react";
import { useEffect, useLayoutEffect, useReducer, useRef, useState } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Size } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { CAGED_ROOM, cagedStance, flatStance } from "./caged-how.ts";
import { runInStep, useMoves, usePace } from "./door.tsx";
import type { LockerForm } from "./in-locker.ts";
import { TAKE, inLocker } from "./in-locker.ts";
import { Lockers, lockersInside, wound } from "./low-security.tsx";
import { lineH } from "./phone/rect.tsx";
import { HOLDS, PALETTE } from "./skin.tsx";
import { ease, leap } from "./skin/foe-pose.ts";
import { cagedComes, cagedNow } from "./skin/site.tsx";
import type { Hands } from "./stop-moves.ts";
import { jumps, kept, useStop } from "./stop-moves.ts";
import type { Stop } from "./stops.ts";
import { STOPS, cagedFrom, isScp } from "./stops.ts";
import { TrophyPicture } from "./trophy-picture.tsx";
import type { TrophyOffered } from "./views.tsx";
import { keepWords, thingAttr, trophyPage } from "./wiki.tsx";
import { GLASS, MAIN_FACE } from "./keys.ts";

/** An SCP in its locker: its picture, and over it the canvas its half second behind the bars is laid on, drawn ahead of time. */
function Scp(props: { readonly relic: string; readonly side: number }) {
  const { relic, side } = props;
  const [, come] = useReducer((n: number) => n + 1, 0);
  // One that is met in a fight too stands here in that body from the start; laid once, for its half second lays the rest.
  const [there, setThere] = useState(false);
  const on = useRef<HTMLCanvasElement>(null);
  const here = cagedNow();
  useEffect(() => {
    if (here === null) return cagedComes(come);
    const first = (): void => setThere(here.isOfTheCast(relic) && on.current !== null && here.lay(relic, 0, on.current));
    const lets = here.ask(relic, side * Math.min(2, devicePixelRatio || 1), first);
    first();
    return lets;
  }, [here, relic, side]);
  const out = -((CAGED_ROOM - 1) / 2) * 100;
  return (
    <span data-scp={relic} style={{ position: "relative", display: "block", width: side, height: side }}>
      <span data-flat="" style={{ display: "block", transformOrigin: "50% 100%", visibility: there ? "hidden" : "visible" }}>
        <TrophyPicture relic={relic} side={side} />
      </span>
      <canvas ref={on} data-caged="" style={{ position: "absolute", left: `${out}%`, top: `${out}%`, width: `${CAGED_ROOM * 100}%`, height: `${CAGED_ROOM * 100}%`, visibility: there ? "visible" : "hidden" }} />
    </span>
  );
}

const BARE: CSSProperties = { padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, ...HOLDS, whiteSpace: "normal", color: "inherit", display: "block" };

/** A thing in its locker over the tag on it: its name, what it does, TAKE. On a desk the whole of it takes the thing; under a finger TAKE alone does. */
function InLocker(props: { readonly t: TrophyOffered; readonly size: Size; readonly form: LockerForm; readonly out: boolean }) {
  const { t, form } = props;
  const at = inLocker(t, props.size, form);
  const take = useTip(keepWords(t), { page: trophyPage(t.relic) });
  const read = useTip({ title: t.name, line: t.text }, { focusable: false });
  const button = { actionKey: t.k, tip: take, control: `take-${t.relic}`, moveOn: "relic" } as const;
  const takes = <span className="display" style={{ display: "grid", placeItems: "center", height: TAKE[form].h, ...MAIN_FACE, boxSizing: "border-box", fontSize: form === "desk" ? 22 : 20 }}>TAKE</span>;
  const name = (
    <span className="display" data-trophy-name="" style={{ fontSize: at.name, letterSpacing: `${at.track}em`, lineHeight: `${lineH(at.name)}px`, ...(form === "phone" ? { flex: 1, textAlign: "left" } : {}) }}>
      {t.name}
    </span>
  );
  const words = (
    <span data-words="rules" style={{ fontSize: at.words, lineHeight: `${lineH(at.words)}px` }}>
      <RulesText text={t.text} size={at.words} tips />
    </span>
  );
  const box: CSSProperties = { width: "100%", height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "stretch", ...(props.out ? { opacity: 1 } : {}) };
  const picture = (
    <span aria-hidden="true" data-moved="trophy" style={{ flex: 1, minHeight: 0, display: "grid", placeItems: "center" }}>
      {isScp(t.relic) ? <Scp relic={t.relic} side={at.thing} /> : <TrophyPicture relic={t.relic} side={at.thing} />}
    </span>
  );
  const tag: CSSProperties = { flex: "none", boxSizing: "border-box", padding: at.pad, display: "flex", flexDirection: "column", gap: at.pad, background: GLASS, color: PALETTE.paper, textAlign: "center" };
  if (form === "desk")
    return (
      <ActionButton {...button} style={{ ...BARE, ...box }} attrs={{ "data-offer": `relic/${t.relic}` }}>
        {picture}
        <span data-its-tag="" style={tag}>
          {name}
          {words}
          {takes}
        </span>
      </ActionButton>
    );
  return (
    <div {...read} {...thingAttr(trophyPage(t.relic))} data-offer={`relic/${t.relic}`} style={box}>
      {picture}
      <span data-its-tag="" style={tag}>
        <span style={{ flex: "none", height: at.head, display: "flex", alignItems: "center", gap: at.pad }}>
          {name}
          <ActionButton {...button} style={{ ...BARE, flex: "none", width: TAKE.phone.w, minHeight: TAKE.phone.h }}>
            {takes}
          </ActionButton>
        </span>
        {words}
      </span>
    </div>
  );
}

/** How large a trophy stands in the bar. */
const IN_BAR = 24;

/** The page comes: when, in ms at Normal, the first lock turns green, how long after it the next, and when its grille leaves the sill and is up. */
export const ARRIVES = { first: 170, next: 130, lifts: 60, up: 330 } as const;

/** The parts of one locker that move (low-security.tsx names them). */
type Parts = { readonly grille: HTMLElement; readonly dark: HTMLElement; readonly alarm: HTMLElement; readonly open: HTMLElement; readonly shut: HTMLElement; readonly bars: SVGSVGElement | null };
const partsOf = (locker: Element): Parts => {
  const part = <E extends Element>(name: string): E => locker.querySelector<E>(name)!;
  return { grille: part("[data-grille] > span"), dark: part("[data-dark]"), alarm: part("[data-alarm]"), open: part('[data-lit="open"]'), shut: part('[data-lit="shut"]'), bars: part("[data-bars]") };
};
/** One locker's lock, green or red, and its grille `up`, 0 to 1. The lamp over the thing is as bright as the grille is high: `lit`. */
function stand(p: Parts, h: number, green: boolean, up: number, lit: number): void {
  p.open.style.opacity = green ? "1" : "0";
  p.shut.style.opacity = green ? "0" : "1";
  p.grille.style.transform = wound(h, up);
  p.dark.style.opacity = String(1 - lit);
}

/** Bars round an SCP, `t` ms after its lock went red: the outer ones first, the rails with the last of them, and a ring in all of them as they are home. */
function cage(p: Parts, h: number, t: number): void {
  const { rises, shut } = STOPS.cages, bars = p.bars;
  if (bars === null) return;
  p.alarm.style.opacity = String(Math.min(1, t / 40) * (0.72 + 0.28 * Math.cos(t / 60)));
  bars.style.visibility = t >= rises ? "visible" : "hidden";
  const on = t - shut, rings = on < 0 ? 0 : Math.exp(-on / 70) * Math.sin(on / 9);
  const goes = (el: SVGElement, late: number): void => {
    const k = Math.min(1, Math.max(0, (t - rises - late) / (shut - rises - 45)));
    // Fast out of the floor and stopped dead in the housing, a little too far and back.
    el.style.transform = `translate(${(1.6 * rings).toFixed(2)}px, ${((h + 50) * (1 - k * (2 - k)) - 5 * Math.max(0, rings)).toFixed(2)}px)`;
  };
  for (const el of bars.querySelectorAll<SVGElement>("[data-bar]")) goes(el, 45 * (1 - 2 * Number(el.dataset["bar"])));
  for (const el of bars.querySelectorAll<SVGElement>("[data-rail]")) goes(el, 45);
}

/** The SCP itself as that happens: out of its own body where that is drawn, else its picture moved. */
function takesIt(locker: Element, hands: Hands): (t: number) => void {
  const it = locker.querySelector<HTMLElement>("[data-scp]");
  if (it === null) return () => {};
  const on = hands.takes(it.querySelector<HTMLCanvasElement>("[data-caged]")!), flat = hands.takes(it.querySelector<HTMLElement>("[data-flat]")!), relic = it.dataset["scp"]!;
  return (t) => {
    if (t < 0) return;
    const laid = cagedNow()?.lay(relic, t, on) === true;
    on.style.visibility = laid ? "visible" : "hidden";
    flat.style.visibility = laid ? "hidden" : "visible";
    if (!laid) flat.style.transform = flatStance(cagedStance(relic, t));
  };
}

/** Every locker as the page comes: shut, its lock red, then green and open, one after another. */
function useArrives(host: { readonly current: HTMLElement | null }, of: string, h: number, rests: boolean, up: { current: number[] }): void {
  const store = useStore(), pace = usePace(), moves = useMoves(), back = useSnap().shell.back === true;
  const now = useRef({ rests, h });
  now.current = { rests, h };
  useLayoutEffect(() => {
    const all = [...(host.current?.querySelectorAll("[data-locker]") ?? [])].map(partsOf);
    up.current = all.map(() => 1);
    if (!moves || back || !now.current.rests) return;
    const last = ARRIVES.first + (all.length - 1) * ARRIVES.next + ARRIVES.up;
    const set = (ms: number): void => all.forEach((p, i) => {
      const t = ms - ARRIVES.first - i * ARRIVES.next, k = ease(t, ARRIVES.lifts, ARRIVES.up);
      up.current[i] = k;
      // The tube over it catches with a stutter.
      stand(p, now.current.h, t >= 0, k, t < ARRIVES.lifts ? 0.25 : t < ARRIVES.lifts + 50 ? 0.9 : t < ARRIVES.lifts + 95 ? 0.45 : 1);
    });
    const ends = runInStep(store, pace, (ms) => {
      // He chose before they were all up: from where each is, what he did goes on (`Storeroom`).
      if (!now.current.rests) return false;
      const over = ms >= last || (ms === 0 && store.clock.frozen());
      set(over ? last : ms);
      return !over;
    });
    return () => (ends(), now.current.rests ? set(last) : undefined);
  }, [of]);
}

/** The row of lockers `w` by `h` with what stands in them; `label` names the page to what reads it (its `sign` alone is seen). `stop`: what the step now told does. */
export function Storeroom(props: { readonly things: readonly TrophyOffered[]; readonly stop: Stop | null; readonly sign: string; readonly label: string; readonly w: number; readonly h: number; readonly form: LockerForm }) {
  const { things, w, h, form } = props;
  const all = useRef<HTMLDivElement>(null), up = useRef<number[]>([]);
  const stop = props.stop?.on === "chooses" || props.stop?.on === "leaves" ? props.stop : null;
  const taken = stop?.on === "chooses" ? things.findIndex((t) => t.relic === stop.relic) : -1;
  const inside = lockersInside(w, h, things.length), high = inside[0]?.h ?? 0;
  useArrives(all, things.map((t) => t.relic).join(), high, stop === null, up);
  useStop(all, stop === null ? null : `${stop.on} ${taken}`, (host, hands) => {
    const from = cagedFrom(stop!), shuts = STOPS[stop!.on].shuts;
    const left = [...host.querySelectorAll<HTMLElement>("[data-locker]")].map((locker, i) => {
      const p = partsOf(locker), was = up.current[i] ?? 1;
      for (const el of [p.grille, p.dark, p.alarm, p.open, p.shut]) hands.takes(el);
      // Its grille goes on up if he chose before it was.
      const opens = (t: number): number => was + (1 - was) * ease(t, 0, 110);
      if (i === taken) return (t: number) => stand(p, high, true, opens(t), 1);
      if (!isScp(things[i]!.relic)) {
        return (t: number) => {
          const down = Math.min(1, Math.max(0, (t - 20) / (shuts - 20))) ** 2, on = t - shuts;
          stand(p, high, t < 20, on < 0 ? was * (1 - down) : (0.02 * Math.exp(-on / 50) * Math.abs(Math.sin(on / 28))), on < 0 ? 1 - 0.55 * down : 0.45 - 0.45 * ease(on, 0, 60));
        };
      }
      if (p.bars !== null) hands.takes(p.bars);
      const tag = hands.takes(locker.querySelector<HTMLElement>("[data-its-tag]")!), moves = takesIt(locker, hands);
      return (t: number) => {
        const on = t - from;
        stand(p, high, on < 0, opens(t), 1);
        tag.style.opacity = String(1 - ease(on, 0, 90));
        if (on >= 0) cage(p, high, on);
        moves(on);
      };
    });
    const goes = taken < 0 ? null : comesOut(host, hands, taken), wall = stop!.left.scps > 0 ? hands.takes(host.querySelector<HTMLElement>("[data-lockers]")!) : null;
    return (t) => {
      for (const draw of left) draw(t);
      goes?.(t);
      // The bars go home hard enough for the whole wall to feel it.
      const home = t - from - STOPS.cages.shut;
      if (wall !== null) wall.style.transform = home < 0 ? "none" : `translateY(${(-3 * Math.exp(-home / 45) * Math.cos(home / 14)).toFixed(2)}px)`;
    };
  });
  return (
    <div ref={all} data-region="options" role="group" aria-label={props.label} style={{ flex: "none", width: w, height: h }}>
      <Lockers sign={props.sign} w={w} h={h} rests={stop === null} scps={things.map((t) => isScp(t.relic))}>
        {things.map((t, i) => (
          <div key={t.relic} data-trophy-of={t.relic} style={{ position: "relative", width: "100%", height: "100%" }}>
            <InLocker t={t} size={inside[i]!} form={form} out={taken === i} />
          </div>
        ))}
      </Lockers>
    </div>
  );
}

/** The trophy he takes out of its locker and into the bar; its tag goes, and the locker stands open and empty. */
function comesOut(host: HTMLElement, hands: Hands, taken: number): (t: number) => void {
  const { out, lands } = STOPS.chooses;
  const locker = host.querySelector<HTMLElement>(`[data-locker="${taken}"]`)!, tag = hands.takes(locker.querySelector<HTMLElement>("[data-its-tag]")!);
  // What it stands in the middle of is moved, and not its picture: one that came meanwhile took the place of the sign on its way, and stood in the locker again.
  const thing = hands.takes(locker.querySelector<HTMLElement>("[data-moved]")!);
  const from = hands.at(thing.querySelector("[data-scp], img, svg") ?? thing), to = kept(hands, "trophies"), small = IN_BAR / from.h;
  hands.takes(locker).style.zIndex = "5";
  return (t) => {
    tag.style.opacity = String(1 - ease(t, 0, 110));
    const comes = ease(t, 0, out), u = to === null ? 0 : ease(t, out, lands);
    const x = u * ((to?.x ?? 0) - from.x), y = u * ((to?.y ?? 0) - from.y) - 12 * comes * (1 - u) - leap(t, out, lands, 60);
    thing.style.transform = `translate(${x}px, ${y}px) scale(${(1 + 0.16 * comes) * (1 - u) + small * u}) ${jumps((t - lands) / 120)}`;
  };
}
