// The sheet of the title's before-and-after picture (title-line.tsx). All that moves by itself is here, in CSS, so that it
// moves in the page before the script too, goes on where it was as the script comes (the shell's app/early.ts), and does
// not wait for a script at work: the line's one way over him as the page opens, his breath and his blink, the cage and the
// bag that swing, the warning lamp.

import type { Lies } from "./title-lies.ts";
import { CANVAS, ENDS, HELD, IRISES, LIDS, MIDDLE, PIECES, REST, SHEET } from "./title-lies.ts";

const pc = (share: number): string => `${+(share * 100).toFixed(3)}%`;
const at = (x: number): number => x / CANVAS.w;

/** The line's way as the page opens, by its time: the young man alone for a moment, over him, a little too far, and back to its rest. */
const WAY = [
  { t: 0, x: ENDS.most, ease: "cubic-bezier(.6,.02,.22,1)" },
  { t: 78, x: REST - 34, ease: "ease-in-out" },
  { t: 100, x: REST, ease: "linear" },
] as const;
export const OPENS = { ms: 2300, after: 700 } as const;
/** How far his eyes go to the side with the line, in shares of their own round, and how that goes with it. */
export const GAZE = { most: 0.15, up: 0.09 } as const;
export const gazeAt = (x: number): number => Math.max(-1, Math.min(1, (x - REST) / (0.42 * CANVAS.w))) * GAZE.most;

const way = (name: string, value: (x: number) => string): string => `@keyframes ${name} { ${WAY.map(({ t, x, ease }) => `${t}% { transform: ${value(x)}; animation-timing-function: ${ease}; }`).join(" ")} }`;
const goes = (name: string): string => `animation: ${name} ${OPENS.ms}ms ${OPENS.after}ms both;`;

/** A piece's place in a frame, in shares of the frame. `from`: what lies there in the file lies at the frame's own head. */
const lies = (of: Lies, frame: Lies, from: { readonly x: number; readonly y: number } = frame): string => `left: ${pc((of.x - from.x) / frame.w)}; top: ${pc((of.y - from.y) / frame.h)}; width: ${pc(of.w / frame.w)}; height: ${pc(of.h / frame.h)};`;
const WHOLE: Lies = { x: 0, y: 0, ...CANVAS };
/** The corner of his file that is not of him is cut out of it. */
const uncornered = (of: Lies): string => {
  const x = pc((SHEET.x - of.x) / of.w), y = pc((SHEET.y + SHEET.h - of.y) / of.h);
  return `clip-path: polygon(0 0, ${x} 0, ${x} ${y}, 100% ${y}, 100% 100%, 0 100%);`;
};
/** Where all of it lies: here and not in the markup, which the page before the script holds once for each state it may be in. */
const PLACES = [
  ...IRISES.map(({ eye, at }, k) => `.beast-eye-${k} { ${lies(eye, WHOLE)} } .beast-eye-${k} .beast-round { ${lies(at, eye)} }`),
  `.beast-lids { ${lies(LIDS.at, WHOLE)} }`,
  ...([["host", "bag"], ["beast", "cage"]] as const).map(([who, hangs]) => {
    const on = `.beast-side[data-side="${who}"]`, of = PIECES[who];
    return [`${on} .beast-self { ${lies(of, WHOLE)} ${uncornered(of)} }`, `${on} .beast-held { ${lies(PIECES[hangs], WHOLE)} }`, `${on} .beast-lids > .beast-off { ${lies(of, LIDS.at, LIDS.from)} }`, ...IRISES.map(({ from, at }, k) => `${on} .beast-eye-${k} .beast-off { ${lies(of, at, from)} }`)].join("\n");
  }),
].join("\n");

export const LINE_CSS = `
.beast-line { position: absolute; bottom: 0; aspect-ratio: ${CANVAS.w} / ${CANVAS.h}; --cut: ${pc(at(REST))}; --gaze: 0%; --looks: 0%; --swing: 0deg; pointer-events: none; }
.beast-line :is(div, i) { position: absolute; }
.beast-side { inset: 0; overflow: hidden; will-change: transform; }
.beast-side > div { inset: 0; will-change: transform; }
.beast-side[data-side="beast"] { transform: translateX(var(--cut)); }
.beast-side[data-side="beast"] > div { transform: translateX(calc(-1 * var(--cut))); }
.beast-side[data-side="host"] { transform: translateX(calc(var(--cut) - 100%)); }
.beast-side[data-side="host"] > div { transform: translateX(calc(100% - var(--cut))); }
.beast-rule { inset: 0; transform: translateX(var(--cut)); will-change: transform; }
.beast-rule::before { content: ""; position: absolute; left: -1.5px; width: 3px; top: -150%; bottom: 0; background: #fff; box-shadow: 0 0 14px #ffffffb0, 0 0 44px #bfe9ff70; }
.beast-knob { left: 0; top: 62.5%; width: 46px; height: 46px; margin: -23px; border-radius: 50%; box-sizing: border-box; border: 3px solid #fff; background: var(--btn); box-shadow: 0 2px 14px #000a; }
.beast-knob svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.beast-body { inset: 0; transform-origin: ${pc(at(MIDDLE))} 94%; }
.beast-hop { inset: 0; transform-origin: ${pc(at(MIDDLE))} 94%; }
.beast-hangs { inset: 0; transform-origin: ${pc(at(HELD.x))} ${pc(HELD.y / CANVAS.h)}; }
.beast-kick { inset: 0; transform-origin: inherit; transform: rotate(var(--swing)); }
.beast-eye { overflow: hidden; border-radius: 50%; }
.beast-iris { inset: 0; transform: translate(var(--gaze), var(--looks)); }
.beast-lids { overflow: hidden; opacity: 0; }
.beast-round { overflow: hidden; }
${PLACES}
.beast-lamp { position: absolute; border-radius: 50%; background: radial-gradient(circle, #ff3b4ae0 0%, #ff20305c 26%, #ff203000 68%); mix-blend-mode: screen; opacity: 0.5; }
.beast-hold { position: absolute; bottom: 0; top: 0; touch-action: none; cursor: ew-resize; -webkit-tap-highlight-color: transparent; user-select: none; -webkit-user-select: none; }
.beast-hold[data-dragged] { cursor: grabbing; }
[data-form="phone"] .beast-knob { width: 34px; height: 34px; margin: -17px; top: 42.5%; border-width: 2px; }
[data-form="phone"] .beast-rule::before { left: -1px; width: 2px; }
.beast-line[data-moves] .beast-body { animation: beast-breath 3800ms ease-in-out infinite; }
.beast-line[data-moves] .beast-hangs { animation: beast-swings 3300ms ease-in-out infinite alternate; }
.beast-line[data-moves] .beast-side[data-side="host"] .beast-hangs { animation-duration: 2700ms; }
.beast-line[data-moves] .beast-lids { animation: beast-blink 5200ms linear infinite; }
.beast-lamp[data-moves] { animation: beast-lamp 1500ms ease-in-out infinite alternate; }
.beast-line[data-opens] .beast-side[data-side="beast"] { ${goes("beast-line-r")} }
.beast-line[data-opens] .beast-side[data-side="beast"] > div { ${goes("beast-line-rb")} }
.beast-line[data-opens] .beast-side[data-side="host"] { ${goes("beast-line-l")} }
.beast-line[data-opens] .beast-side[data-side="host"] > div { ${goes("beast-line-lb")} }
.beast-line[data-opens] .beast-rule { ${goes("beast-line-r")} }
.beast-line[data-opens] .beast-iris { ${goes("beast-line-gaze")} }
${way("beast-line-r", (x) => `translateX(${pc(at(x))})`)}
${way("beast-line-rb", (x) => `translateX(${pc(-at(x))})`)}
${way("beast-line-l", (x) => `translateX(${pc(at(x) - 1)})`)}
${way("beast-line-lb", (x) => `translateX(${pc(1 - at(x))})`)}
${way("beast-line-gaze", (x) => `translate(${pc(gazeAt(x))}, 0%)`)}
@keyframes beast-breath { 0%, 6%, 100% { transform: scale(1); } 46%, 54% { transform: scale(1.005, 1.011); } }
@keyframes beast-swings { from { transform: rotate(-1.5deg); } to { transform: rotate(1.7deg); } }
@keyframes beast-blink { 0%, 95.8% { opacity: 0; } 96%, 98.4% { opacity: 1; } 98.6%, 100% { opacity: 0; } }
@keyframes beast-lamp { from { opacity: 0.22; } to { opacity: 0.95; } }
@media (prefers-reduced-motion: reduce) { .beast-line *, .beast-line, .beast-lamp { animation: none !important; } }
`;
