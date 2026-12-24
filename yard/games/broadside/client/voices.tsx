// The voices on the page: Gloria comes down from the top as a red F and a line, everybody else speaks from the corner
// beside their face. One at a time, in time to be read at a glance, and never in the way of a finger.

import { useEffect, useSyncExternalStore } from "react";
import { VOICE_NAMES } from "../content/voices.ts";
import type { Spoken, Story } from "../story/state.ts";
import { Face } from "./people.tsx";

type Said = Spoken & { readonly key: number; readonly going: boolean };

/** How long a line stands: time to look up, and then to read it. With `?still` it stays, for a picture. */
const standing = (says: string): number => (new URLSearchParams(location.search).has("still") ? 1e8 : 1600 + says.length * 55);
/** A line that has just come up is let finish its breath before the next one. */
const BREATH = 1300;
const GOING = 220;

/** The pages come and go under the voices, so what is being said is kept outside them. */
let heard: number | null = null;
let waiting: readonly Spoken[] = [];
let now: Said | null = null;
let since = 0;
let count = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
const watchers = new Set<() => void>();

function set(next: Said | null): void {
  now = next;
  for (const w of watchers) w();
}
function next(): void {
  clearTimeout(timer);
  const [first, ...rest] = waiting;
  waiting = rest;
  if (first === undefined) return set(null);
  since = Date.now();
  set({ ...first, key: ++count, going: false });
  timer = setTimeout(leave, standing(first.says));
}
function leave(): void {
  clearTimeout(timer);
  if (now === null) return next();
  set({ ...now, going: true });
  timer = setTimeout(next, GOING);
}

/** In a fight a line gives way to the first press: whoever is at the wheel again has read it, or has better to do. The press that brought it does not count. */
const GLANCE = 700;
function press(): void {
  if (now !== null && !now.going && Date.now() - since > GLANCE) leave();
}

/** What the run's story says now. A run taken up again and a step taken back say nothing twice. */
function hear(said: Story["now"]): void {
  if (said.n === heard) return;
  const news = said.n === 1 || (heard !== null && said.n > heard);
  heard = said.n;
  waiting = news ? said.lines : [];
  clearTimeout(timer);
  if (now === null) next();
  else timer = setTimeout(leave, news ? Math.max(0, BREATH - (Date.now() - since)) : 0);
}

export function Voices({ story, fight }: { readonly story: Pick<Story, "now"> | null; readonly fight: boolean }) {
  const said = useSyncExternalStore((w) => (watchers.add(w), () => void watchers.delete(w)), () => now);
  const n = story?.now.n;
  useEffect(() => { if (story !== null) hear(story.now); }, [n]);
  useEffect(() => {
    if (!fight) return;
    addEventListener("pointerdown", press, true);
    addEventListener("keydown", press, true);
    return () => { removeEventListener("pointerdown", press, true); removeEventListener("keydown", press, true); };
  }, [fight]);
  if (said === null) return null;
  const gloria = said.who === "gloria";
  const name = said.who === "other" ? said.name : (VOICE_NAMES as Readonly<Record<string, string>>)[said.who];
  return (
    <div key={said.key} className={gloria ? "bv bv-gloria" : "bv bv-crew"} data-voice={said.who} data-going={said.going} data-loud={said.name !== "shouting"} role="status">
      {gloria && said.fails === true ? <Failed /> : <Face who={said.who} size={64} />}
      <p><b>{name}</b><span>{said.says}</span></p>
    </div>
  );
}

/** The rubber stamp: a red F in a ring, worn where it has been used for forty years. */
export const Failed = () => (
  <svg className="bv-f" viewBox="0 0 100 100" aria-hidden="true">
    <mask id="bv-worn"><rect width={100} height={100} fill="#fff" /><path d="M8 30L34 22M62 8L70 20M80 60L96 56M22 84L40 74M58 88L60 97M46 40L52 36M60 62L52 70" stroke="#000" strokeWidth={2.2} strokeLinecap="round" /></mask>
    <g mask="url(#bv-worn)"><circle cx={50} cy={50} r={43} fill="none" stroke="currentColor" strokeWidth={8} /><path d="M33 76V24H71V37H48V46H66V58H48V76Z" fill="currentColor" /></g>
  </svg>
);

export const VOICES_CSS = `
.bv { position: absolute; z-index: 6; display: flex; align-items: center; pointer-events: none; color: #22104a; filter: drop-shadow(0 4px 0 #1a0c3a55); }
.bv p { display: grid; gap: 1px; background: #fffdf4; box-shadow: 0 0 0 2.5px #22104a; border-radius: 12px; padding: 9px 18px 11px 16px; font-size: 21px; line-height: 1.18; text-wrap: balance; transform-origin: 0 60%; animation: bv-say .22s cubic-bezier(.2, 1.5, .5, 1) backwards; }
.bv b { font: 700 16px/1.1 var(--font-display); color: #6a4fb0; }
.bv-face { flex: none; border-radius: 50%; box-shadow: 0 0 0 2.5px #22104a, 0 0 0 5px #fffdf4; animation: bv-pop .26s cubic-bezier(.2, 1.9, .5, 1); }
.bv[data-going="true"] { opacity: 0; transition: opacity .2s; }
.bv-crew { left: 38px; bottom: 26px; max-width: 520px; gap: 17px; }
.bv-crew p { position: relative; }
.bv-crew p::before { content: ""; position: absolute; left: -9px; top: 50%; width: 15px; height: 15px; margin-top: -8px; background: #fffdf4; rotate: 45deg; box-shadow: -2.5px 2.5px 0 #22104a; clip-path: polygon(-20% -20%, 100% 100%, -20% 120%); }
.bs[data-page="fight"] .bv-crew { bottom: 98px; max-width: 344px; }
.bv-gloria { inset: calc(var(--bar) + 16px) 0 auto; width: fit-content; max-width: 860px; margin: 0 auto; }
.bv-gloria p { text-wrap: wrap; border-radius: 8px; padding: 10px 24px 12px 46px; margin-left: -34px; font-size: 24px; animation-delay: .1s; }
.bv-gloria b { color: #d0244c; }
.bv-gloria .bv-face { width: 78px; height: 78px; z-index: 1; }
.bs[data-page="fight"] .bv-gloria { inset: calc(var(--bar) + 14px) auto auto 240px; max-width: 356px; margin: 0; }
.bs[data-page="fight"] .bv-gloria p { font-size: 18px; line-height: 1.15; text-wrap: balance; padding: 6px 15px 8px 30px; margin-left: -23px; }
.bs[data-page="fight"] .bv-gloria b { font-size: 14px; }
.bs[data-page="fight"] .bv-gloria .bv-face { width: 54px; height: 54px; }
.bs[data-page="fight"] .bv-gloria .bv-f { width: 68px; height: 68px; margin: -6px 0; }
.bv-f { flex: none; width: 104px; height: 104px; margin: -14px 0; z-index: 1; color: #e0143c; background: radial-gradient(circle, #fffdf4 69%, #fffdf400 70%); rotate: -11deg; animation: bv-stamp .2s cubic-bezier(.5, 0, .9, .6); }
.bv-gloria[data-loud="false"] p { font-size: 15px; } .bv-gloria[data-loud="false"] .bv-face, .bv-gloria[data-loud="false"] .bv-f { scale: .62; }
@keyframes bv-stamp { from { scale: 3; rotate: -30deg; opacity: 0; } }
@keyframes bv-pop { from { scale: .2; } }
@keyframes bv-say { from { scale: .5; opacity: 0; } }
.bs[data-form="phone"] .bv p { font-size: 14px; padding: 5px 11px 7px 11px; border-radius: 9px; box-shadow: 0 0 0 2px #22104a; }
.bs[data-form="phone"] .bv b { font-size: 12px; }
.bs[data-form="phone"] .bv-face { width: 42px; height: 42px; box-shadow: 0 0 0 2px #22104a; }
.bs[data-form="phone"] .bv-crew { left: 10px; bottom: 9px; max-width: 330px; gap: 12px; }
.bs[data-form="phone"][data-page="fight"] .bv-crew { bottom: 77px; max-width: 214px; }
.bs[data-form="phone"] .bv-gloria { top: calc(var(--bar) + 7px); max-width: 590px; }
.bs[data-form="phone"] .bv-gloria p { font-size: 16px; padding: 5px 16px 7px 30px; margin-left: -22px; }
.bs[data-form="phone"] .bv-f { width: 66px; height: 66px; margin: -10px 0; }
.bs[data-form="phone"][data-page="fight"] .bv-gloria { inset: calc(var(--bar) + 5px) auto auto 141px; max-width: 224px; }
.bs[data-form="phone"][data-page="fight"] .bv-gloria p { font-size: 12.5px; padding: 3px 9px 5px 19px; margin-left: -15px; }
.bs[data-form="phone"][data-page="fight"] .bv-gloria b { font-size: 10.5px; }
.bs[data-form="phone"][data-page="fight"] .bv-gloria .bv-face { width: 32px; height: 32px; }
.bs[data-form="phone"][data-page="fight"] .bv-gloria .bv-f { width: 42px; height: 42px; margin: -4px 0; }
@media (prefers-reduced-motion: reduce) { .bv *, .bv { animation: none !important; } }
`;
