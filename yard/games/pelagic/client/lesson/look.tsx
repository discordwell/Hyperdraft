// What a water of the lesson (waters.ts) has on the page beside its sentence, which the shell draws (packages/shell/src/
// lesson/lesson.tsx) and this file dresses: the move, shown in the water, and the way from one water to the next.

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { DesignBox, Rect } from "../../../../packages/shell/src/game.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { sayTouch } from "../../../../packages/shell/src/audio/touch.ts";
import type { Said } from "../../../../packages/shell/src/lesson/lead.ts";
import { told } from "../../../../packages/shell/src/lesson/lead.ts";
import { levelOf } from "../../../../packages/shell/src/stage/level.ts";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { designRect } from "../../../../packages/shell/src/ui/drag.ts";
import { HOMING } from "../../audio/touch.ts";
import { live } from "../board/live.ts";
import { useHeld } from "../board/water.tsx";
import { cornerRoom } from "../frame.ts";
import { useCardHeld } from "../hand.tsx";
import type { Model } from "../shape.tsx";
import { DROP, FIG } from "../shape.tsx";
import { backdropOf, encounterOf } from "../table.tsx";
import { dives } from "../turns.ts";
import type { Move } from "./waters.ts";
import { lesson, misses, waters } from "./waters.ts";

type At = { readonly x: number; readonly y: number };

/** What the water on the page is like, by its picture's name; "" where the page shows none. */
const seaOf = (o: Model["obs"]): string => (o === null || encounterOf(o) === null ? "" : backdropOf(o, encounterOf(o)!.enemies));

/** What the speaker takes of the page's right corner (triton.tsx `TritonAlone`): it lay on SKIP (2026-12-27). */
const soundRoom = (phone: boolean): number => {
  const { each, right } = cornerRoom(phone);
  return each + right;
};

/** The box in the run bar's place, which is empty while it stands: a sentence on paper, and at the page's corners how far it is and what can be pressed. */
const bar = (phone: boolean): string => `
[data-region="lesson"] { inset: 0 0 auto; transform: none; width: auto; max-width: none; display: grid; grid-template-columns: 1fr auto 1fr; gap: 0 12px; padding: ${phone ? "4px 6px" : "8px 14px"}; background: none; border: none; box-shadow: none; pointer-events: none; }
[data-region="lesson"] small { color: var(--paper); font-size: ${phone ? PHONE.text : 18}px; }
[data-region="lesson"] p { grid-column: 2; padding: ${phone ? "5px 14px 6px" : "9px 26px 11px"}; border: 2.5px solid var(--ink); border-radius: 999px; background: var(--paper); font-size: ${phone ? 17 : 27}px; line-height: 1.15; }
[data-region="lesson"] > span:last-child { grid-column: 3; justify-self: end; margin-right: ${soundRoom(phone)}px; }
[data-region="lesson"] button { min-height: ${PHONE.tap}px; font-size: ${phone ? 15 : 18}px; pointer-events: auto; }`;

/**
 * A turn of a lost run shown again ("Show me", packages/shell/src/lookback/show.ts), which the shell says in the lesson's
 * box: what it is called, its longer sentence, and its buttons, for this goes on only when she says so. MATH's place is
 * the box's, and nothing is taken back in it.
 */
export function ShownLook(props: { readonly phone: boolean }) {
  const { phone } = props;
  return (
    <style>{`${bar(phone)}
[data-region="lesson"] { grid-template-columns: minmax(0, 1fr) minmax(0, auto) minmax(0, 1fr); align-items: start; }
[data-region="lesson"] > span:first-child { flex-direction: column; gap: 2px; color: var(--paper); text-shadow: 0 0 4px var(--ink), 0 0 4px var(--ink); }
[data-region="lesson"] b { font-size: ${phone ? 15 : 24}px; line-height: 1.1; }
[data-region="lesson"] p { max-width: ${phone ? 470 : 860}px; border-radius: ${phone ? 18 : 28}px; font-size: ${phone ? 15 : 24}px; text-align: center; }
:is([data-control="math"], [data-region="fight"] [data-control="undo"]) { visibility: hidden; }`}</style>
  );
}

/**
 * The lesson's own: SKIP and how far she is are the same through all of it. What this turn has no use for is off the page:
 * MATH, the piles and the hand's limit.
 * Nor is a refusal given a reason before ink is taught: a source let go on Maren was told "She has inked this turn", to
 * somebody who had never heard of ink. It goes home, and the bubbles show its way.
 */
const css = (phone: number | null, over: string, still: boolean, leaves: boolean): string => `${bar(phone !== null)}
[data-region="lesson"] b, [data-region="lesson"] button:not([data-is="skip"]) { display: none; }
${phone === null ? "" : `[data-region="lesson"][data-low] p { grid-column: auto; position: absolute; top: ${phone - 7}px; left: 226px; right: 196px; width: fit-content; margin: 0 auto; translate: 0 -100%; border-radius: 22px; text-wrap: balance; text-align: center; }`}
body:has([data-region="lesson-look"][data-plays]) [data-region="lesson"] p, [data-region="lesson"] p:empty { display: none; }
body:has([data-region="lesson"]) :is([data-control="math"], [data-region="piles"] > *) { visibility: hidden; }
${over === "Ink" ? "" : '[data-region="refused"] { visibility: hidden; }'}
body:has([data-region="lesson"][data-waits="end"]) [data-control="end-turn"]:not(:disabled) { outline: none; }
@keyframes pg-lesson-goes { 0%, 90%, 100% { opacity: 0; transform: scale(.4); } 25%, 55% { opacity: 1; transform: none; } }
@keyframes pg-lesson-comes { from { translate: 0 90%; } }
@keyframes pg-lesson-pressed { from { opacity: 0; } }
${still ? "" : `[data-hand-card] { animation: pg-lesson-comes .42s cubic-bezier(.2, .8, .3, 1) backwards; }
[data-hand-card] ~ [data-hand-card] { animation-delay: 80ms; }
[data-hollow] { animation: pg-lesson-pressed .3s .16s ease-out backwards; }
[data-region="fight"]:not([data-lost]) [data-shore] { transition: opacity .5s ease-out; }
[data-region="fight"]:not([data-lost], [data-won], [data-swims]) > :not([data-region="band"], [data-in-water]), [data-region="fight"]:not([data-lost]) [data-region="water"] { transition: opacity .3s ease-out; }`}
${leaves ? '[data-region="water"] > * { opacity: 0 !important; transition: opacity .2s linear !important; }' : ""}
@keyframes pg-lesson-breathes { 50% { transform: scale(var(--breath)); opacity: .6; } }
[data-region="lesson-look"] * { transform-box: fill-box; transform-origin: center; }
`;

/** Where what is moved is on the page. */
const TAKES = ({ take, to }: Move): string => (take === "card" ? `[data-hand-card]${to === "maren" ? "" : ":not([data-cant])"}` : `[data-figure-of="${FIG.follower(take.follower)}"]`);
const TO: Readonly<Record<Move["to"], string>> = { strike: '[data-drop="place:s"]', guard: '[data-drop^="place:g"]', food: '[data-drop="place:e"]', water: '[data-region="water"]', maren: '[data-region="ink"] > span' };
const ENDS = '[data-control="end-turn"]';
const COLOURS = `[data-control^="${DROP.pearl("glow").replace("glow", "")}"]`;

/** How long what came of a turn is looked at before it goes on: to the next water, on in the same one, or back after a wrong move. */
const SEEN_MS = { on: 250, stays: 120, wrong: 100 };

/** Goes on by itself: she swims on; the hunt goes on where it is; or, after a wrong move, all goes back to how it stood. `still`: everyone is where they belong at once. */
function useTide(said: Said, still: boolean): void {
  useEffect(() => {
    const on = said.buttons.find((b) => b.is === "on");
    if (said.good === null || on === undefined) return;
    const { good, over, at } = said;
    const next = good ? waters()[at + 1] : undefined;
    const t = setTimeout(() => {
      misses(good ? null : over);
      if (!good || (still && next?.goesOn !== true)) live.anew();
      else if (next?.goesOn !== true) live.onward();
      else if (next.comes === true && !still) live.more();
      on.go();
      const heard = !good ? "ui.undo" : next?.goesOn === true ? next.heard : "ui.down";
      if (heard !== undefined) sayTouch("back", { kind: "control", id: `${HOMING}${heard}` });
    }, !good ? SEEN_MS.wrong : next?.goesOn === true ? SEEN_MS.stays : SEEN_MS.on);
    return () => clearTimeout(t);
  }, [said, still]);
}

/** Where a move goes: the place itself, not where a finger that carries a fish there is; and of the whole water the clear middle of it. */
function placeOf(to: Element, whole: boolean): Rect {
  const r = designRect(to);
  if (!whole) return { ...r, y: r.y - Number((to as HTMLElement).dataset["below"] ?? 0) };
  const d = r.h * 0.36;
  return { x: r.x + (r.w - d) / 2, y: r.y + r.h * 0.58 - d / 2, w: d, h: d };
}
/** What holds them all. */
function round(all: readonly Rect[]): Rect {
  const [x, y] = [Math.min(...all.map((r) => r.x)), Math.min(...all.map((r) => r.y))];
  return { x, y, w: Math.max(...all.map((r) => r.x + r.w)) - x, h: Math.max(...all.map((r) => r.y + r.h)) - y };
}
const middle = (r: Rect): At => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

/** The bubbles from what is taken to the middle of where it goes, in a bend, one after another. */
function trail(from: Rect, to: Rect, gap: number): readonly At[] {
  const [a, b] = [middle(from), middle(to)];
  const long = Math.hypot(b.x - a.x, b.y - a.y);
  // One that goes straight up bends out, so as not to run over Maren; and one that goes down goes behind her and under her.
  const top = b.y - a.y > Math.abs(b.x - a.x) * 0.6 ? { x: a.x, y: b.y } : { x: (a.x + b.x) / 2 + Math.max(0, Math.abs(b.y - a.y) - 2 * Math.abs(b.x - a.x)) * 0.8, y: Math.min(a.y, b.y) - long * 0.12 };
  const n = Math.floor(long / gap);
  const clear = (p: At, r: Rect, most: number): boolean => Math.hypot((p.x - r.x - r.w / 2) / Math.min(most, r.w / 2 + 10), (p.y - r.y - r.h / 2) / Math.min(most, r.h / 2 + 10)) > 1;
  return Array.from({ length: n }, (_, i) => {
    const t = (i + 1) / (n + 1), s = 1 - t;
    return { x: s * s * a.x + 2 * s * t * top.x + t * t * b.x, y: s * s * a.y + 2 * s * t * top.y + t * t * b.y };
  }).filter((p) => clear(p, from, 1e4) && clear(p, to, gap * 1.6));
}

export function LessonLook(props: { readonly m: Model; readonly box: DesignBox; readonly said: Said }) {
  const { m, box, said } = props;
  const [fish, card] = [useHeld(), useCardHeld(m)];
  const holds = fish !== null || card !== null;
  const quiet = useSyncExternalStore(live.subscribe, live.quiet, live.quiet);
  const plays = m.shell.busy || quiet;
  const still = levelOf(m.shell.settings.motion) === "off";
  useTide(said, still);
  // Over, or skipped: she swims on to where the run is. Its first water is this one's like, and no other: from the first of
  // the lesson, or into any other water, everyone comes in as in any hunt.
  const store = useStore();
  const here = useRef({ at: said.at, sea: "", still });
  here.current = { at: said.at, sea: seaOf(m.obs), still };
  useLayoutEffect(() => () => {
    if (here.current.at > 0 && !here.current.still && seaOf(store.obs() as Model["obs"]) === here.current.sea) return live.onward();
    dives();
    live.anew();
  }, []);
  const [at, setAt] = useState<{ readonly take: Rect | null; readonly to: Rect } | null>(null);
  const now = m.obs === null ? null : lesson.at(m.obs);
  const step = waters()[said.at]!;
  // While a card in her arm waits for its colour the three of them are over it: all are pointed at, and none of them.
  const inArm = m.local.arms.length > 0 && step.inArm !== undefined;
  const next = said.waits === null || plays || now === null ? null : inArm ? "colour" : step.move(now);
  const text = said.good !== null || now === null ? said.text : inArm ? step.inArm!() : told(step, now).text;
  useLayoutEffect(() => {
    if (text !== said.text) store.say({ ...said, text });
  }, [store, said, text]);
  const [take, to] = next === null ? [null, null] : next === "end" ? [null, ENDS] : next === "colour" ? [null, COLOURS] : [TAKES(next), TO[next.to]];
  useLayoutEffect(() => {
    if (to === null) return setAt(null);
    const look = (): void => {
      const [it, places] = [take === null ? null : document.querySelector(take), [...document.querySelectorAll(to)].slice(0, to === COLOURS ? undefined : 1)];
      setAt(places.length === 0 || (take !== null && it === null && !holds) ? null : { take: it === null ? null : designRect(it), to: round(places.map((p) => placeOf(p, to === TO.water))) });
    };
    look();
    const t = setInterval(look, 200);
    return () => clearInterval(t);
  }, [take, to, said, holds]);
  const phone = box.form === "phone";
  // Her arm comes to meet a card held over her: a ring where the arm was would point beside it.
  const met = card !== null && card.now.over === DROP.maren;
  const wide = phone ? 3 : 4;
  return (
    <>
      <style>{css(phone ? box.size.h : null, said.over, still, said.good === true && waters()[said.at + 1]?.goesOn !== true)}</style>
      <svg data-region="lesson-look" data-plays={plays ? "" : undefined} aria-hidden="true" width={box.size.w} height={box.size.h} style={{ position: "absolute", inset: 0, zIndex: 12, pointerEvents: "none", overflow: "visible" }}>
        {at !== null && !met && (
          <>
            {!holds && at.take !== null && trail(at.take, at.to, phone ? 20 : 34).map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={phone ? 4 : 7} style={{ fill: "var(--paper)", stroke: "var(--ink)", strokeWidth: phone ? 1.5 : 2, ...(still ? {} : { animation: `pg-lesson-goes 1.8s ${i * 70}ms ease-in-out infinite backwards` }) }} />)}
            <g style={{ ["--breath" as never]: 1 + (phone ? 8 : 14) / Math.max(at.to.w, at.to.h), ...(still ? {} : { animation: "pg-lesson-breathes 1.6s ease-in-out infinite" }) }}>
              {/* Light on dark, so that it is seen on every water. */}
              {([["var(--ink)", wide * 2, 0.55], ["var(--game-glow)", wide, 1]] as const).map(([stroke, strokeWidth, opacity]) => <rect key={stroke} x={at.to.x - wide} y={at.to.y - wide} width={at.to.w + 2 * wide} height={at.to.h + 2 * wide} rx={Math.min(at.to.w, at.to.h) / 2 + wide} style={{ fill: "none", stroke, strokeWidth, opacity }} />)}
            </g>
          </>
        )}
      </svg>
    </>
  );
}
