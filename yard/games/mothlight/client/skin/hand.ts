import type { CSSProperties } from "react";

const NIGHT = "7, 13, 34";
const LAMP = "255, 207, 120";
const HEART = "255, 246, 220";
const MOON = "214, 236, 246";

export const HAND_INKS = { NIGHT, LAMP, HEART, MOON } as const;

export const vars = (extra: Record<string, string>): CSSProperties => extra as CSSProperties;

const CSS = `
:root {
  --hand-night: rgb(${NIGHT});
  --hand-lamp: rgb(${LAMP});
  --hand-heart: rgb(${HEART});
  --hand-moon: rgb(${MOON});
  --hand-sunk-card: #10243f;
  --hand-sunk-ink: #d6ecf6;
  --hand-sunk-frame: #41627f;
}

/* The fight is one piece of water. The old footer shade is gone, with only the sea darkening at its nearest edge. */
[data-form="desk"] [data-region="fight"] [data-shade] { background: linear-gradient(to bottom, transparent, rgba(${NIGHT}, 0.32) 38%, rgba(${NIGHT}, 0.66)); }
[data-form="desk"] [data-region="fight"] [data-region="band"] { background: transparent !important; border: 0 !important; }
[data-form="desk"] [data-region="fight"] [data-hand] { overflow: visible !important; }
[data-form="desk"] [data-region="fight"] [data-zone="hand"] { overflow: visible !important; }

/* Whole hand faces keep their words at the readable size. Narrow faces keep their own mark layout. */
[data-form="desk"] [data-region="fight"] [data-zone="hand"] .card-kind { font-size: 16px; line-height: 1.05; }
[data-form="desk"] [data-region="fight"] [data-zone="hand"] .card { --card-frame: #b6d7dc; }
[data-form="desk"] [data-region="fight"] [data-zone="hand"] [data-hand-card]:not([data-cant]) .card {
  --card-frame: rgb(${LAMP});
  box-shadow: 0 8px 18px rgba(${NIGHT}, 0.7), 0 0 25px rgba(${LAMP}, 0.38);
}
[data-form="desk"] [data-region="fight"] [data-zone="hand"] [data-hand-card][data-cant] .card {
  --card: var(--hand-sunk-card);
  --on-card: var(--hand-sunk-ink);
  --card-frame: var(--hand-sunk-frame);
}
[data-form="desk"] [data-region="fight"] [data-zone="hand"] [data-hand-card][data-cant] .card-window { opacity: 0.38; }
[data-form="desk"] [data-region="fight"] [data-zone="hand"] [data-hand-card][data-cant] > :is(button, [role="button"]) {
  -webkit-mask-image: linear-gradient(to bottom, #000 0 140px, rgba(0, 0, 0, 0.24) 175px, rgba(0, 0, 0, 0.2) 100%);
  mask-image: linear-gradient(to bottom, #000 0 140px, rgba(0, 0, 0, 0.24) 175px, rgba(0, 0, 0, 0.2) 100%);
  mask-clip: no-clip;
  -webkit-mask-clip: no-clip;
}
[data-form="desk"] [data-region="fight"] [data-zone="hand"] [data-hand-card][data-cant]:hover > :is(button, [role="button"]) { -webkit-mask-image: none; mask-image: none; }
[data-form="desk"] [data-region="fight"] [data-zone="hand"] [data-hand-card][data-cant]:hover .card { --card: #f8f2e1; --on-card: #132033; --card-frame: rgb(${LAMP}); }

/* A line is painted on every face by the game's over layer. */
.hand-waterline { position: absolute; left: 4%; right: 4%; bottom: 10px; height: 4px; border-radius: 50%; background: linear-gradient(90deg, transparent, currentColor 18%, rgba(255,255,255,.78) 48%, currentColor 80%, transparent); opacity: 0.9; }
.hand-waterline[data-cool] { color: rgba(${MOON}, 0.74); }
.hand-waterline:not([data-cool]) { color: rgba(${LAMP}, 0.8); }

/* Each face has a slightly different, slow swell. The pointer freezes it before lifting it. */
@media (prefers-reduced-motion: no-preference) {
  [data-form="desk"] [data-region="fight"] [data-zone="hand"] [data-hand-card] > :is(button, [role="button"]) { animation: hand-swell var(--swell-time, 5.2s) ease-in-out var(--swell-delay, 0s) infinite; transform-origin: 50% 100%; }
  [data-form="desk"] [data-region="fight"] [data-zone="hand"] [data-hand-card]:hover > :is(button, [role="button"]),
  [data-form="desk"] [data-region="fight"] [data-zone="hand"] [data-hand-card][data-up] > :is(button, [role="button"]) { animation-play-state: paused; }
  [data-form="desk"] [data-region="fight"] [data-zone="hand"] [data-hand-card]:hover > :is(button, [role="button"]) { animation: none; rotate: 0deg; }
}
@keyframes hand-swell { 0%, 100% { translate: 0 0; rotate: -0.12deg; } 48% { translate: 0 -3px; rotate: 0.14deg; } }
[data-form="desk"] [data-zone="hand"] [data-hand-card]:nth-child(1) > :is(button, [role="button"]) { --swell-time: 4.3s; --swell-delay: -0.4s; }
[data-form="desk"] [data-zone="hand"] [data-hand-card]:nth-child(2) > :is(button, [role="button"]) { --swell-time: 5.7s; --swell-delay: -2.1s; }
[data-form="desk"] [data-zone="hand"] [data-hand-card]:nth-child(3) > :is(button, [role="button"]) { --swell-time: 6.4s; --swell-delay: -4.2s; }
[data-form="desk"] [data-zone="hand"] [data-hand-card]:nth-child(4) > :is(button, [role="button"]) { --swell-time: 4.9s; --swell-delay: -1.8s; }
[data-form="desk"] [data-zone="hand"] [data-hand-card]:nth-child(5) > :is(button, [role="button"]) { --swell-time: 6.8s; --swell-delay: -5.5s; }
[data-form="desk"] [data-zone="hand"] [data-hand-card]:nth-child(6) > :is(button, [role="button"]) { --swell-time: 5.2s; --swell-delay: -3.4s; }
[data-form="desk"] [data-zone="hand"] [data-hand-card]:nth-child(7) > :is(button, [role="button"]) { --swell-time: 4.6s; --swell-delay: -2.8s; }
[data-form="desk"] [data-zone="hand"] [data-hand-card]:nth-child(8) > :is(button, [role="button"]) { --swell-time: 6.1s; --swell-delay: -0.9s; }
[data-form="desk"] [data-zone="hand"] [data-hand-card]:nth-child(9) > :is(button, [role="button"]) { --swell-time: 4.7s; --swell-delay: -3.7s; }
[data-form="desk"] [data-zone="hand"] [data-hand-card]:nth-child(10) > :is(button, [role="button"]) { --swell-time: 6.6s; --swell-delay: -5.9s; }
[data-form="desk"] [data-zone="hand"] [data-hand-card][data-cant]:hover > :is(button, [role="button"]) { translate: 0 -80px; scale: 1.08; }
[data-form="desk"] [data-region="fight"][data-still] [data-zone="hand"] [data-hand-card] > :is(button, [role="button"]) { animation: none !important; }

/* A warm card leaves a broken reflection just below the shared waterline. */
.hand-reflection { position: absolute; pointer-events: none; height: 34px; transform: translateX(-50%); opacity: 0.68; background: repeating-linear-gradient(176deg, transparent 0 4px, rgba(${LAMP}, 0.55) 5px 8px, transparent 9px 14px); -webkit-mask: linear-gradient(90deg, transparent, #000 12% 88%, transparent); mask: linear-gradient(90deg, transparent, #000 12% 88%, transparent); }
.hand-reflection::after { content: ""; position: absolute; left: 18%; right: 18%; top: 17px; height: 3px; background: rgba(${HEART}, 0.52); border-radius: 50%; }

/* Energy is a little floating brass dish instead of a row of UI pips. */
.hand-energy { position: absolute; width: 112px; height: 104px; display: grid; justify-items: center; align-content: end; color: rgb(${HEART}); pointer-events: none; }
.hand-energy-count { position: absolute; left: 0; bottom: 0; font: 400 46px/0.9 var(--font-display); color: rgb(${HEART}); text-shadow: 0 2px 8px rgba(${NIGHT}, 0.9); }
.hand-energy[data-zero] .hand-energy-count { color: rgba(${MOON}, 0.66); }
.hand-energy-dish { position: absolute; right: 0; bottom: 2px; width: 73px; height: 33px; border-radius: 50%; background: radial-gradient(ellipse at 50% 34%, #f4d98e 0 18%, #a77635 22% 37%, #5b3d21 39% 50%, #bc8e49 53% 67%, #3b2b22 70%); border: 2px solid #d9b56a; box-shadow: inset 0 -6px 8px rgba(${NIGHT}, 0.75), 0 7px 7px rgba(${NIGHT}, 0.6); }
.hand-energy-dish::after { content: ""; position: absolute; left: 12px; right: 12px; bottom: 4px; height: 5px; border-radius: 50%; background: rgba(${HEART}, 0.45); }
.hand-energy-flames { position: absolute; right: 5px; bottom: 24px; width: 76px; height: 55px; }
.hand-energy-flame { position: absolute; width: 14px; height: 28px; transform-origin: 50% 100%; background: radial-gradient(ellipse at 50% 70%, rgb(${HEART}) 0 22%, rgb(${LAMP}) 36%, rgba(${LAMP}, 0.14) 76%, transparent); clip-path: polygon(50% 0, 78% 30%, 66% 50%, 100% 75%, 82% 100%, 22% 100%, 0 76%, 34% 49%, 20% 30%); filter: drop-shadow(0 0 7px rgba(${LAMP}, 0.8)); }
.hand-energy-flame[data-last] { width: 18px; height: 42px; background: radial-gradient(ellipse at 50% 70%, #fff 0 26%, rgb(${HEART}) 38%, rgb(${LAMP}) 62%, transparent 82%); filter: drop-shadow(0 0 11px rgba(${LAMP}, 0.95)); }
.hand-energy[data-zero] .hand-energy-flame { opacity: 0.2; filter: none; }
.hand-energy-smoke { position: absolute; right: 30px; bottom: 63px; width: 18px; height: 30px; border-radius: 50%; border-left: 2px solid rgba(${MOON}, 0.5); transform: rotate(18deg); opacity: 0; }
.hand-energy[data-zero] .hand-energy-smoke { opacity: 0.75; }

/* The end-turn board belongs to the same driftwood and brass as the dish. */
[data-form="desk"] [data-region="band"] .turn-ends { position: relative; isolation: isolate; min-height: 86px; padding: 11px 16px 12px; border: 0; border-radius: 8px 12px 10px 8px; background: linear-gradient(160deg, #805b37 0 8%, #b9874c 10% 52%, #70492f 55% 100%); color: #fff6dc; box-shadow: inset 0 0 0 2px rgba(44, 28, 22, 0.58), inset 0 4px 0 rgba(255, 222, 150, 0.42), 0 10px 14px rgba(${NIGHT}, 0.7); }
[data-form="desk"] [data-region="band"] .turn-ends::before { content: ""; position: absolute; inset: 5px 8px; z-index: -1; border: 1px solid rgba(255, 220, 150, 0.42); border-radius: 5px 8px 6px 5px; background: repeating-linear-gradient(175deg, rgba(50, 29, 19, 0.15) 0 2px, transparent 2px 9px); }
[data-form="desk"] [data-region="band"] .turn-ends::after { content: ""; position: absolute; right: 12px; top: 8px; width: 20px; height: 20px; border-radius: 50%; border: 2px solid #d9b56a; background: radial-gradient(circle at 42% 35%, #fff 0 12%, rgb(${LAMP}) 34%, #6d4325 70%); box-shadow: 0 0 12px rgba(${LAMP}, 0.55); opacity: 0.8; }
[data-form="desk"] [data-region="band"] .turn-ends[data-lit]::after { opacity: 1; box-shadow: 0 0 19px rgba(${LAMP}, 0.95); }
[data-form="desk"] [data-region="band"] .turn-ends b { position: relative; font-size: 25px; text-shadow: 0 2px 4px rgba(${NIGHT}, 0.9); }
[data-form="desk"] [data-region="band"] .turn-ends small { position: relative; font-size: 18px; }
[data-form="desk"] [data-region="band"] .turn-ends [data-region="turn-wick"] { position: relative; font-size: 16px; color: #f7dfad; }
[data-form="desk"] [data-region="band"] .turn-ends [data-region="turn-wick"][data-lit] { color: rgb(${HEART}); text-shadow: 0 0 9px rgba(${LAMP}, 0.8); }
[data-form="desk"] [data-region="band"] [data-control="undo"] { font-size: 16px !important; min-height: 42px; }
[data-form="desk"] [data-region="band"] [data-region="lantern"] { font-size: 16px !important; }

/* The cards and words are still, and readable, when the player asks for no motion. */
[data-region="fight"][data-still] .hand-energy-flame { filter: none; }
`;

let installed = false;
export function installHandCss(doc: Document | undefined = globalThis.document): void {
  if (installed || doc === undefined) return;
  installed = true;
  const el = doc.createElement("style");
  el.id = "mothlight-hand";
  el.textContent = CSS;
  doc.head.appendChild(el);
}
