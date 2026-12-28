// How the lesson looks (../lesson/page.tsx): its words over the water, in the hand of the pages between fights, and the
// dark between one water and the next. Pip's lantern is the light it is told by: a wrong move puts it out, and it is
// struck again over the water as it stood (the owner's word, 2026-12-23: out and lit again, and no tide); after a right
// one its flame is carried through the dark.

import type { Rect } from "../../../../packages/shell/src/game.ts";

const NIGHT = "7, 13, 34", LAMP = "255, 207, 120", MOON = "214, 236, 246";
const u = (n: number, least: number): string => `max(${least}px, calc(${n} * var(--u)))`;

/** The shell's box (its lesson/lesson.tsx) with nothing round it: the words, "1 of 3" over them, and Skip in the corner of the page. */
export const lessonStyle = `
/* A water asks for one thing. A foe's own mark and, before the last one, the lantern's sign say what it does not ask:
   two strangers puzzled over them there, and one over "Bleeding" on the second water's jellyfish (2026-12-23). */
[data-status^="foe-"] { display: none !important; }
[data-region="lesson"] { left: 0; right: 0; top: 0; width: auto; max-width: none; transform: none; display: grid; justify-items: center; gap: ${u(7, 2)}; padding: ${u(22, 8)} ${u(24, 12)} 0; background: none; border: none; box-shadow: none; color: var(--paper); pointer-events: none; }
[data-region="lesson"]::before { content: ""; position: absolute; z-index: -1; inset: 0 0 ${u(-70, -30)}; background: linear-gradient(180deg, rgba(${NIGHT}, 0.72), rgba(${NIGHT}, 0.42) 55%, transparent); }
[data-region="lesson"] > span { display: contents; }
[data-region="lesson"] small { font-family: var(--font-display); font-size: ${u(19, 13)}; line-height: 1.2; color: rgba(${MOON}, 0.72); }
/* On a phone it stands in the corner: under the words is what the fish is about to do. */
[data-region="lesson"][data-form="phone"] small { position: absolute; left: 14px; top: 12px; }
[data-region="lesson"] b { display: none; }
[data-region="lesson"] p { font-family: var(--font-display); font-size: ${u(40, 21)}; line-height: 1.15; text-align: center; text-shadow: 0 0 ${u(24, 12)} rgba(${NIGHT}, 0.9); animation: lesson-asks 420ms ease-out both; }
[data-region="lesson"][data-good="true"] p { color: rgb(${LAMP}); animation-name: lesson-right; }
[data-region="lesson"][data-good="false"] p { animation-name: lesson-helps; }
[data-region="lesson"] button { pointer-events: auto; box-sizing: border-box; min-height: ${u(48, 44)}; padding: 0 ${u(28, 20)}; line-height: 1; text-transform: none; font-size: ${u(22, 15)}; }
[data-region="lesson"] button[data-is="on"] { margin-top: ${u(8, 4)}; animation: lesson-right 420ms ease-out 160ms both; }
[data-region="lesson"] button[data-is="skip"] { position: absolute; right: ${u(24, 10)}; top: ${u(20, 6)}; }
/* On a phone the speaker has the corner, and the button stands beside it. */
[data-region="lesson"][data-form="phone"] :is(button[data-is="skip"], [data-control="lesson-back"]) { right: 82px !important; }
/* After a wrong move the lantern is lit again by itself, with nothing to press; and after the last water Done and Skip are one. */
[data-region="lesson"][data-good="false"] button:not([data-is="skip"]), [data-region="lesson"]:has([data-control="lesson-done"][data-is="on"]) [data-is="skip"] { display: none; }
/* A water that is over takes no more cards, and none of them goes under for it. */
[data-region="app"]:has([data-region="lesson"][data-good]) :is([data-hand-card], .ph-slot)[data-cant] { --dark: 0; }
@keyframes lesson-asks { from { opacity: 0; translate: 0 ${u(10, 5)}; } }
@keyframes lesson-right { from { opacity: 0; translate: 0 ${u(10, 5)}; } }
@keyframes lesson-helps { from { opacity: 0; } }
[data-region="app"]:has([data-still-lesson]) [data-region="lesson"] * { animation: none !important; }
`;

/** And under "Show me", which has no Skip: whose way it is, in place of how many there are. */
export const shownStyle = `
[data-region="lesson"] small { display: none; }
[data-region="lesson"] b { display: block; font: 400 ${u(24, 15)}/1.2 var(--font-display); text-transform: lowercase; letter-spacing: 0; color: rgb(${LAMP}); }
[data-region="lesson"] b::first-letter { text-transform: uppercase; }
[data-region="lesson"] p { font-size: ${u(32, 18)}; }
[data-region="lesson"] > span:last-child { display: flex; gap: ${u(18, 12)}; }
[data-region="lesson"] > span:last-child button { margin-top: ${u(8, 4)}; }
[data-region="lesson"] [data-control="lesson-back"] { position: absolute; right: ${u(24, 10)}; top: ${u(20, 6)}; }
/* On a phone the way it is played stands in the corner too, as "1 of 3" does: over the sentence it pressed that onto the foe's sign. */
[data-region="lesson"][data-form="phone"] b { position: absolute; left: 14px; top: 12px; }
[data-region="lesson"][data-form="phone"] p { max-width: calc(100% - 226px); }
`;

/**
 * How long each part takes, in ms at the plain speed. Out: the light gutters down to the lantern and goes (`dies`), it is
 * dark (`dark`), and the lantern is struck and shows the water again (`strikes`). Carried: the dark draws in to the flame
 * (`draws`), which goes to where the lantern is next as long as Pip takes to walk there (`goes`), and gives way (`opens`).
 */
export const DARK = { dies: 900, dark: 260, strikes: 640, draws: 340, goes: 440, opens: 480 } as const;

type Spot = { readonly x: number; readonly y: number };

/** The light's edge is wide, and the dark behind it whole. `--shows` is how far from the lantern it lies. */
const darkStyle = `
@property --shows { syntax: "<length>"; inherits: false; initial-value: 0px; }
[data-region="lesson-dark"] > i { position: absolute; inset: 0; background: radial-gradient(circle at var(--lamp), rgba(${NIGHT}, 0) calc(var(--shows) * 0.14), rgba(${NIGHT}, 0.5) calc(var(--shows) * 0.45), rgba(${NIGHT}, 0.92) calc(var(--shows) * 0.78), rgb(${NIGHT}) var(--shows)); }
[data-region="lesson-dark"] > b { position: absolute; left: 0; top: 0; width: 0; height: 0; opacity: 0; }
[data-region="lesson-dark"] > b > * { position: absolute; }
[data-region="lesson-dark"] .glow { left: -4.2em; top: -4.2em; width: 8.4em; height: 8.4em; border-radius: 50%; background: radial-gradient(closest-side, rgba(${LAMP}, 0.5), rgba(${LAMP}, 0.14) 45%, transparent); }
[data-region="lesson-dark"] svg { overflow: visible; }
[data-region="lesson-dark"] .flame { left: -0.5em; top: -1em; width: 1em; height: 1.5em; transform-origin: 50% 88%; }
[data-region="lesson-dark"] .spark { left: -1.4em; top: -1.4em; width: 2.8em; height: 2.8em; opacity: 0; }
[data-region="lesson-dark"] .smoke { left: -0.5em; top: -3.4em; width: 1em; height: 3em; opacity: 0; }
`;
const FLAME = `<span class="glow"></span>
<svg class="smoke" viewBox="0 0 20 60"><path d="M10 60C2 48 17 40 10 29S5 12 12 2" fill="none" stroke="rgba(${MOON}, 0.6)" stroke-width="2.4" stroke-linecap="round"/></svg>
<svg class="flame" viewBox="0 0 20 30"><path d="M10 0C12 8 19 12 19 20a9 9 0 0 1-18 0C1 13 8 9 10 0Z" fill="rgb(${LAMP})"/><path d="M10 11c1 5 5 7 5 11.5a5 5 0 0 1-10 0C5 18 9 16 10 11Z" fill="#fff6dc"/></svg>
<svg class="spark" viewBox="-20 -20 40 40"><path d="M0-20 2.6-2.6 20 0 2.6 2.6 0 20-2.6 2.6-20 0-2.6-2.6Z" fill="#fffbe9"/></svg>`;

/**
 * The dark over the window `at` of `home`, by the lantern at `lamp` (in that window's px). `under` is done while nothing
 * of the page is seen, and says where the lantern is then; `lit` as it is struck. A press before it gives way goes
 * nowhere, nor does a second dark. `haste` is for all but Pip's walk. At a pace of 0 nothing moves, and `under` is done at once.
 */
export function darkOver(home: HTMLElement, at: Rect, lamp: Spot, how: "out" | "carried", { pace, haste }: { readonly pace: number; readonly haste: number }, under: () => Spot, lit?: () => void): void {
  if (pace === 0 || typeof home.animate !== "function") return void under();
  if (home.querySelector('[data-region="lesson-dark"]') !== null) return;
  const over = document.createElement("div"), px = (n: number): string => `${n}px`, spot = ({ x, y }: Spot): string => `${px(x)} ${px(y)}`;
  over.setAttribute("aria-hidden", "true");
  over.dataset["region"] = "lesson-dark";
  Object.assign(over.style, { position: "absolute", left: px(at.x), top: px(at.y), width: px(at.w), height: px(at.h), overflow: "hidden", zIndex: "calc(var(--z-flight) + 6)" });
  over.innerHTML = `<style>${darkStyle}</style><i></i><b style="font-size: ${px(Math.max(13, at.h * 0.024))}">${FLAME}</b>`;
  const [night, flame] = [over.querySelector("i")!, over.querySelector("b")!], part = (of: string): HTMLElement => flame.querySelector<HTMLElement>(`.${of}`)!;
  const far = px(Math.hypot(at.w, at.h) * 2.4), near = (n: number): string => px(at.h * n);
  night.style.setProperty("--lamp", spot(lamp));
  flame.style.translate = spot(lamp);
  home.append(over);
  const ms = (n: number) => ({ duration: n * pace * haste, fill: "both" as const });
  const gone = (): void => over.remove(), out = how === "out";
  const falls: Keyframe[] = out
    ? [
      { "--shows": far, opacity: 0, easing: "ease-out" }, { opacity: 1, offset: 0.14 }, { "--shows": near(0.95), offset: 0.3, easing: "ease-in-out" }, { "--shows": near(1.2), offset: 0.42, easing: "ease-in-out" },
      { "--shows": near(0.5), offset: 0.62, easing: "ease-in-out" }, { "--shows": near(0.62), offset: 0.72, easing: "ease-in" }, { "--shows": "0px", opacity: 1 },
    ]
    : [{ "--shows": far, opacity: 0, easing: "cubic-bezier(0.1, 0.7, 0.4, 1)" }, { opacity: 1, offset: 0.3 }, { "--shows": near(0.3), offset: 0.72, easing: "ease-in" }, { "--shows": "0px", opacity: 1 }];
  void flame.animate([{ opacity: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 1, offset: 0.7 }, { opacity: 1 }], ms(out ? DARK.dies : DARK.draws));
  // It gutters with the light, and is an ember as the last of that goes.
  if (out) void part("flame").animate([{ scale: "1 1" }, { scale: "1 1.15", offset: 0.4 }, { scale: "0.85 0.6", offset: 0.62 }, { scale: "0.95 0.85", offset: 0.72 }, { scale: "0.3 0.16", offset: 0.97 }, { scale: "0.3 0.12", opacity: 0 }], ms(DARK.dies));
  void night.animate(falls, ms(out ? DARK.dies : DARK.draws)).finished.then(() => {
    const to = under(), wait = out ? DARK.dark * pace * haste : DARK.goes * pace, opens = out ? DARK.strikes : DARK.opens;
    night.style.setProperty("--lamp", spot(to));
    if (out) {
      void part("glow").animate([{ opacity: 0.35 }, { opacity: 0 }], ms(DARK.dark));
      void part("smoke").animate([{ opacity: 0, translate: "0 0.6em" }, { opacity: 0.55, offset: 0.35 }, { opacity: 0, translate: "0 -0.9em" }], ms(DARK.dark + DARK.strikes * 0.6));
    } else void flame.animate([{ translate: spot(lamp) }, { translate: spot(to) }], { duration: wait, fill: "both", easing: "ease-in-out" });
    void over.animate([], { duration: wait }).finished.then(() => {
      over.style.pointerEvents = "none";
      lit?.();
      if (out) {
        flame.style.translate = spot(to);
        void part("spark").animate([{ opacity: 1, scale: 0.2, rotate: "-20deg" }, { opacity: 1, scale: 1.5, offset: 0.4 }, { opacity: 0, scale: 0.5, rotate: "40deg" }], ms(opens * 0.5));
        void part("glow").animate([{ opacity: 0 }, { opacity: 1 }], ms(opens * 0.2));
        void part("flame").animate([{ scale: "0.2 0.1", opacity: 1 }, { scale: "1.2 1.5", offset: 0.5 }, { scale: "1 1", opacity: 1 }], ms(opens * 0.45));
      }
      void flame.animate([{ opacity: 1 }, { opacity: 1, offset: 0.4 }, { opacity: 0, offset: 0.85 }, { opacity: 0 }], ms(opens));
      // Slowly off the lantern at first, then over the whole water.
      void night.animate([{ "--shows": "0px", opacity: 1, easing: "ease-out" }, { "--shows": near(0.34), offset: 0.3, easing: "cubic-bezier(0.6, 0, 0.9, 0.6)" }, { opacity: 1, offset: 0.7 }, { "--shows": far, opacity: 0 }], ms(opens)).finished.then(gone, gone);
    }, gone);
  }, gone);
}
