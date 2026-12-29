// The stylesheet of the places between cases (office-and-city.md §2 to §8): the office's hotspots, the map's
// districts and pins, a district's stations, the close scene, the opening and the pencil notes. Written
// only in the skin's custom properties, as the run screens' are (run/style.ts installs it with them).

import { asText } from "../../shared/theme/text.ts";

export const HUB_CSS = `
.hub { position: absolute; inset: 0; background: var(--ink); color: var(--paper); overflow: hidden; }
.hub > [data-region="run-bar"] { z-index: 5; }
.hub-pic { position: absolute; overflow: hidden; }
.hub-pic > img { display: block; width: 100%; height: 100%; object-fit: fill; }
.hub-backdrop { position: absolute; inset: -40px; overflow: hidden; filter: blur(26px) brightness(0.38) saturate(0.8); pointer-events: none; }
.hot { position: absolute; background: transparent; border: 2px solid transparent; border-radius: 6px; padding: 0; cursor: pointer; color: inherit; }
.hot:hover, .hot:focus-visible, .hot[data-down] { border-color: var(--spot); box-shadow: 0 0 0 3px color-mix(in srgb, var(--ink) 35%, transparent), inset 0 0 24px color-mix(in srgb, var(--spot) 25%, transparent); outline: none; }
/* Pressed, with the page it leads to still on its way, it fills with light from the left: of its own it has a frame only, and that shows no filling (the shell's press-fill.ts). */
.hot[data-press-fills] { background: color-mix(in srgb, var(--spot) 24%, transparent); }
.hot[disabled], .hot[data-closed="true"] { cursor: default; }
/* A painted thing keeps its paint as it is pressed, though the page takes no second press while it goes on. */
:is(.hot, .day-place):disabled { background: none; border-style: solid; color: inherit; }
/* Each thing's name shows on a small plaque under it only under the pointer or the keyboard's focus (first-run.new.md 18:
   "nothing carries a plaque"; it stood at rest since the hub look's defect 1); hover lights its outline. The plaque is
   part of its button, so pressing it presses the thing (tidy, 2026-12-06: the plaques hung below their boxes and let
   presses through, and STUDY, DECK and CASE FILE did nothing when clicked). */
.hot-label { position: absolute; left: 50%; bottom: -2px; transform: translate(-50%, 100%); display: inline-flex; align-items: center; gap: 4px; font-family: var(--font-display); text-transform: uppercase; letter-spacing: 0.12em; font-size: var(--fs-xs); background: var(--ink); color: var(--paper); border: 1px solid var(--spot); padding: 2px 8px; white-space: nowrap; box-shadow: 0 2px 6px color-mix(in srgb, var(--ink) 40%, transparent); opacity: 0; }
.hot:hover .hot-label, .hot:focus-visible .hot-label, .hot[data-lit="true"] .hot-label, .hot.hot-lit .hot-label { opacity: 1; }
/* The lit door's names where it leads: from the door's own edge, so a long name on a small painting is whole. */
.hot.hot-lit .hot-label { left: 0; transform: translate(0, 100%); }
.hot[data-idle="true"]:hover .hot-label, .hot[data-idle="true"]:focus-visible .hot-label { opacity: 0.6; }
/* A day off shut today: the thing dark, a small padlock on it, why under the pointer (first-run.new.md 18). */
.hot[data-dayoff][data-closed="true"] { background: radial-gradient(ellipse 60% 60% at 50% 50%, color-mix(in srgb, var(--ink) 48%, transparent) 0%, color-mix(in srgb, var(--ink) 30%, transparent) 55%, transparent 100%); }
.padlock { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); display: inline-flex; padding: 6px; border-radius: 50%; color: var(--paper); background: color-mix(in srgb, var(--ink) 82%, transparent); box-shadow: 0 0 0 1.5px color-mix(in srgb, var(--paper) 55%, transparent); pointer-events: none; }
.hot[data-lit="true"], .hot.hot-lit { border-color: var(--spot); box-shadow: 0 0 0 4px color-mix(in srgb, var(--spot) 45%, transparent), inset 0 0 40px color-mix(in srgb, var(--spot) 35%, transparent); }
/* What the office marks, it marks once he is there, not while he is still on his way over it. */
.hub .padlock { transition: opacity calc(160ms * var(--pace)); }
.hub[data-on-the-way="true"] .hot { border-color: transparent; box-shadow: none; }
.hub[data-on-the-way="true"] :is(.padlock, .hot-label) { opacity: 0 !important; }
.cal-pad { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.cal-pad text { font-family: var(--font-display); fill: color-mix(in srgb, var(--ink) 88%, transparent); }
.cal-pad rect { fill: none; stroke: color-mix(in srgb, var(--ink) 70%, transparent); stroke-width: 0.8; }
.cal-pad rect.past { fill: color-mix(in srgb, var(--ink) 40%, transparent); }
.cal-pad rect.today { fill: var(--mark); stroke: var(--mark); }
.cal-pad rect.boss { fill: color-mix(in srgb, var(--ink) 88%, transparent); }
/* The enlarged calendar on its paper: a sheet of twelve days, today ringed in the red pencil. */
[data-region="calendar-big"] { background: var(--paper); color: var(--on-paper); padding: 14px; border: var(--stroke) solid var(--ink); box-shadow: 0 12px 36px color-mix(in srgb, var(--ink) 55%, transparent); cursor: pointer; }
[data-region="calendar-big"] .cal { display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; height: auto; }
[data-region="calendar-big"] .cal-day { min-height: 118px; background: transparent; color: var(--on-paper); border: 2px solid var(--ink); }
[data-region="calendar-big"] .cal-day .d { font-size: var(--fs-title); color: var(--on-paper); }
[data-region="calendar-big"] .cal-day[data-past="true"] { opacity: 0.75; }
[data-region="calendar-big"] .cal-day[data-today="true"] { background: transparent; color: var(--on-paper); border: 2px solid var(--ink); box-shadow: inset 0 0 0 4px var(--mark); }
[data-region="calendar-big"] .cal-day[data-today="true"] .fact { color: var(--on-paper); --cut: var(--paper); }
[data-region="calendar-big"] .cal-day .fact { color: var(--on-paper); --cut: var(--paper); }
[data-region="calendar-big"] .cal-thumb { border-color: var(--ink); width: 64px; height: 40px; }
[data-region="calendar-big"] .cal-day > .cal-thumb { width: 100%; height: auto; }
/* On a phone a past day's picture on the calendar opened large is a tap tall and wide (verify r1: 64 by 40; mend r1: 32
   wide at 750 by 340). */
[data-form="phone"] [data-region="calendar-big"] .cal-thumb { height: 44px; min-width: 44px; }
[data-form="phone"] [data-region="calendar-big"] .cal-day > .cal-thumb { min-height: 44px; }
.office-shade { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; fill: var(--ink); }
.office-night { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse 70% 80% at 22% 62%, color-mix(in srgb, var(--ink) 0%, transparent) 0%, color-mix(in srgb, var(--ink) 18%, transparent) 55%, color-mix(in srgb, var(--ink) 52%, transparent) 100%); }
/* A night ends (Dawn.tsx): the lamp goes out, grey comes up at the window, and the light over the room after it. */
.dawn, .dawn > span { position: absolute; inset: 0; pointer-events: none; }
.dawn > span { animation: calc(var(--dawn) * var(--pace)) linear both; }
.dawn > .dawn-room, .dawn > .dawn-pool, .dawn > .dawn-glass { background: var(--night); mix-blend-mode: multiply; }
.dawn > .dawn-room { mask-image: radial-gradient(ellipse 36% 46% at 20% 70%, transparent 0%, transparent 25%, black 100%); animation-name: dawn-room; }
.dawn > .dawn-pool { mask-image: radial-gradient(ellipse 36% 46% at 20% 70%, black 0%, black 25%, transparent 100%); animation-name: dawn-pool; }
.dawn > .dawn-lamp { background: radial-gradient(ellipse 34% 40% at 20% 68%, var(--lamplight) 0%, color-mix(in srgb, var(--lamplight) 45%, transparent) 45%, transparent 100%); mix-blend-mode: soft-light; animation-name: dawn-lamp; }
.dawn > .dawn-glass { inset: auto; animation-name: dawn-glass; }
.dawn > .dawn-grey { inset: auto; background: var(--first-light); animation-name: dawn-grey; }
@keyframes dawn-room { 0%, 36% { opacity: 1; } 100% { opacity: 0; } }
@keyframes dawn-pool { 0%, 24% { opacity: 0; } 34% { opacity: 0.9; } 40% { opacity: 0.9; } 100% { opacity: 0; } }
@keyframes dawn-lamp { 0%, 24% { opacity: 1; } 34%, 100% { opacity: 0; } }
@keyframes dawn-glass { 0%, 26% { opacity: 1; } 62%, 100% { opacity: 0; } }
@keyframes dawn-grey { 0%, 26% { opacity: 0; } 55% { opacity: 0.6; } 100% { opacity: 0; } }
.mini-pin { position: absolute; width: 9px; height: 9px; border-radius: 50%; background: var(--mark); border: 2px solid var(--paper); transform: translate(-50%, -50%); pointer-events: none; }
.mini-pin[data-elite="true"] { box-shadow: 0 0 0 2px var(--mark); }
/* A lead that came today: its pin falls onto the wall map from the hand that pins it, one after another, and rings once. */
.mini-pin[data-new="true"] { width: 12px; height: 12px; }
.mini-pin[data-falls="true"] { animation: mini-pin calc(110ms * var(--pace)) cubic-bezier(0.5, 0, 0.9, 0.6) calc(var(--at) * var(--pace)) backwards, pin-pulse calc(900ms * var(--pace)) ease-out calc((var(--at) + 110ms) * var(--pace)) 1; }
@keyframes mini-pin { from { visibility: hidden; transform: translate(-50%, -50%) translate(10px, -46px) scale(2.6); } 1% { visibility: visible; } }
/* Yesterday's leaf off the wall calendar: its foot lifts, it tears along the top and falls behind the desk. */
.cal-fall { position: absolute; overflow: hidden; pointer-events: none; }
/* The wall or the desk with nothing of his on it, over the painted thing. */
.room-bare { position: absolute; overflow: hidden; pointer-events: none; mask: linear-gradient(90deg, transparent, var(--ink) 16%, var(--ink) 84%, transparent), linear-gradient(transparent, var(--ink) 11%, var(--ink) 89%, transparent); mask-composite: intersect; }
.cal-leaf { position: absolute; box-shadow: 0 3px 0 color-mix(in srgb, var(--ink) 40%, transparent); transform-origin: 100% 0; animation: cal-leaf calc(320ms * var(--pace)) linear calc(var(--at) * var(--pace)) both; }
@keyframes cal-leaf { 0% { transform: none; animation-timing-function: ease-out; } 25% { transform: rotate(5deg) scaleY(0.9); animation-timing-function: linear; } 60% { transform: translate(-75%, 80%) rotate(-16deg); animation-timing-function: linear; } 100% { transform: translate(-125%, 330%) rotate(-42deg); } }
/* The door's lettering, gilt on the frosted pane and read from inside, reversed. */
.door-letters text { font-family: var(--font-display); fill: color-mix(in srgb, var(--ink) 55%, var(--spot)); opacity: 0.72; }

.station, .station *, .at-glass, .at-glass * { text-transform: none; letter-spacing: normal; }
.notebook-face { display: block; width: 40px; height: 40px; flex: none; border: 2px solid var(--ink); background: var(--paper); overflow: hidden; }
/* The one line the office speaks, beside the face at the door's glass (Act 1 day 9's road kid; BUILD-WORDS W4). */
.at-glass { display: flex; gap: 12px; align-items: flex-start; padding: 12px 14px; background: var(--paper); color: var(--on-paper); border: var(--stroke) solid var(--ink); box-shadow: 0 10px 30px color-mix(in srgb, var(--ink) 45%, transparent); z-index: 3; pointer-events: none; }
.at-glass .face { display: block; width: 56px; height: 56px; flex: none; border: 2px solid var(--ink); background: var(--paper); overflow: hidden; }
.at-glass .says { font-family: var(--font-body); font-size: var(--fs-md); line-height: 1.38; margin: 0; }
/* Two rings, 400 of each and 600 between, as the bell has them: the arcs stand out while it rings. */
.ring-ringing { animation: ring calc(100ms * min(1, var(--pace) * 9)) linear 4, ring calc(100ms * min(1, var(--pace) * 9)) linear 1s 4; }
.ring-ringing .ring-arcs { animation: rings calc(1400ms * min(1, var(--pace) * 9)) linear; }
@keyframes rings { 0%, 28% { opacity: 1; scale: 1.12; } 29%, 71% { opacity: 0.35; scale: 1; } 72%, 99% { opacity: 1; scale: 1.12; } }
/* Who has come is first a shadow far down the hall, then stands at the glass. */
.door-glass [data-comes] { transform-origin: 50% 100%; animation: at-the-glass calc(280ms * var(--pace)) ease-out calc(var(--at) * var(--pace)) backwards; }
@keyframes at-the-glass { from { opacity: 0; scale: 0.72; } }
/* The telephone ringing: two arcs each side of it, as a comic draws a ring, besides its lit outline. */
.ring-arcs { position: absolute; inset: -14% -60%; width: 220%; height: 128%; overflow: visible; pointer-events: none; opacity: 0.55; }
.ring-arcs path { fill: none; stroke: var(--paper); stroke-width: 3; stroke-linecap: round; opacity: 0.9; filter: drop-shadow(0 0 2px color-mix(in srgb, var(--ink) 70%, transparent)); }
/* Someone in the street shouting up at the window: it rings as the telephone does, and in Act 1 smoke rises over the roofs. */
.window-call { overflow: visible; }
.window-smoke { filter: blur(4px); }
.window-smoke path { fill: color-mix(in srgb, var(--ink) 58%, var(--paper)); opacity: 0.55; }
@keyframes ring { 0% { transform: rotate(-4deg); } 50% { transform: rotate(4deg); } 100% { transform: rotate(0); } }
/* The telephone itself goes with its bell, on its foot (Alive.tsx): it is there only while it rings. */
.alive-phone { position: absolute; pointer-events: none; animation: alive-gone 1ms linear calc(1420ms * min(1, var(--pace) * 9)) forwards; }
.alive-phone-swing { transform-origin: 45% 94%; animation: alive-swing calc(80ms * min(1, var(--pace) * 9)) linear 5, alive-swing calc(80ms * min(1, var(--pace) * 9)) linear calc(1s * min(1, var(--pace) * 9)) 5; }
@keyframes alive-swing { 0%, 100% { transform: none; } 25% { transform: translate(-1.5px, -1px) rotate(-1.5deg); } 75% { transform: translate(1.5px, 0) rotate(1.5deg); } }
@keyframes alive-gone { to { visibility: hidden; } }

/* What lives in the office by itself (Alive.tsx), each in its own time. */
.alive-view { position: absolute; left: 0; width: 100%; overflow: hidden; pointer-events: none; }
.alive-flow { position: absolute; overflow: hidden; mask: linear-gradient(to bottom, transparent, var(--ink) 18%, var(--ink) 82%, transparent), linear-gradient(to right, transparent, var(--ink) 18%, var(--ink) 82%, transparent); mask-composite: intersect; }
.alive-flow > span { position: absolute; opacity: 0; animation: alive-flow 4.4s linear calc(var(--nth) * -2.2s) infinite; }
@keyframes alive-flow { from { transform: translate(-0.8%, 3.6%); } 50% { opacity: 1; } to { transform: translate(0.8%, 0); } }
.alive-puff { position: absolute; aspect-ratio: 1; margin: -6% 0 0 -6%; border-radius: 50%; opacity: 0; animation: alive-puff 10s linear infinite; }
@keyframes alive-puff { from { opacity: 0; transform: scale(0.3, 0.5); } 22% { opacity: 0.34; } 60% { opacity: 0.24; } to { opacity: 0; transform: translate(var(--x), var(--y)) scale(1.7, 1.2); } }
.alive-rain { position: absolute; inset: 0 -12%; transform: skewX(-11deg); }
.alive-rain svg { position: absolute; left: 0; top: 0; width: 100%; height: 200%; animation: alive-rain calc(900ms + var(--nth) * 330ms) linear infinite; }
.alive-rain path { fill: none; stroke-width: 1.3; vector-effect: non-scaling-stroke; opacity: calc(0.42 - var(--nth) * 0.16); }
@keyframes alive-rain { from { transform: translateY(-50%); } }
.alive-lamp { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse 34% 42% at 20% 68%, var(--ink) 0%, color-mix(in srgb, var(--ink) 55%, transparent) 45%, transparent 100%); opacity: 0; --dim: 0.1; animation: alive-lamp 13.7s ease-in-out infinite; }
.alive-lamp[data-night="true"] { --dim: 0.16; }
@keyframes alive-lamp { 0%, 9% { opacity: 0; } 26%, 34% { opacity: var(--dim); } 52%, 61% { opacity: 0; } 61.6% { opacity: calc(var(--dim) * 2.4); } 62.2%, 63.2% { opacity: 0; } 63.8% { opacity: calc(var(--dim) * 1.7); } 64.5% { opacity: 0; } 84% { opacity: calc(var(--dim) * 0.7); } }
.alive-shift { position: absolute; inset: 0; transform-origin: 50% 118%; animation: alive-shift 11.3s cubic-bezier(0.4, 0, 0.3, 1) -1.5s infinite; }
@keyframes alive-shift { 0%, 21% { transform: none; } 27%, 54% { transform: translateX(1.6%) rotate(1.1deg); } 57%, 61% { transform: translateX(1.2%) rotate(0.8deg); } 68%, 92% { transform: translateX(-1.8%) rotate(-1deg); } }

/* The map (§3). */
.map-district { cursor: pointer; fill: transparent; }
.map-dusk { fill: color-mix(in srgb, var(--ink) 58%, transparent); }
.map-fog { fill: color-mix(in srgb, var(--paper) 9%, transparent); }
.rain-streak { fill: none; stroke: color-mix(in srgb, var(--paper) 30%, transparent); stroke-width: 1.4; stroke-linecap: round; }
.d-name { position: absolute; transform: translate(-50%, -50%); font-family: var(--font-display); text-transform: uppercase; letter-spacing: 0.14em; font-size: var(--fs-sm); color: var(--paper); background: color-mix(in srgb, var(--ink) 72%, transparent); border: 2px solid transparent; padding: 1px 8px; cursor: pointer; white-space: nowrap; }
.d-name:hover, .d-name:focus-visible { border-color: var(--spot); outline: none; }
.d-name[data-dusk="true"] { opacity: 0.75; font-size: var(--fs-xs); }
/* After the profile's first map a district's name shows only under the pointer or on focus (BUILD-WORDS W8). It takes no
   pointer while quiet, so pointing at the district (its polygon) is what shows it, and nothing flickers under the name. */
.d-name[data-quiet="true"] { pointer-events: none; opacity: 0; }
.d-name[data-quiet="true"][data-shown="true"], .d-name[data-quiet="true"]:focus-visible { opacity: 1; }
.d-name[data-quiet="true"][data-dusk="true"][data-shown="true"] { opacity: 0.75; }
/* The first map: each pin lifts once, in turn (W8), all done within the second an entrance has (the resize sweep reads
   a screen 1.2 s after it opens: a pin still lifting then stood elsewhere on a fresh page than after a resize). */
.pin.pin[data-lift="true"] { animation: pin-lift 0.6s ease-out 1 backwards; animation-delay: calc(min(var(--lift-i, 0), 4) * 90ms + 80ms); }
/* Each time the map is up: its pins light one after another, from the west. Only their light moves, so each is where it is
   from the first and takes a press. */
.pin { animation: pin-lights calc(160ms * var(--pace)) linear backwards; animation-delay: calc((240ms + var(--nth, 0) * 60ms) * var(--pace)); }
@keyframes pin-lights { from { filter: brightness(0.35); } }
@keyframes pin-lift { 0%, 100% { transform: translate(-50%, -50%); } 40% { transform: translate(-50%, calc(-50% - 16px)); } }
.pin { position: absolute; width: 46px; height: 46px; transform: translate(-50%, -50%); border-radius: 50%; padding: 0; border: 4px solid var(--spot); background: var(--ink); overflow: visible; cursor: pointer; box-shadow: 0 3px 8px color-mix(in srgb, var(--ink) 50%, transparent); }
.pin > .face { position: absolute; inset: 0; border-radius: 50%; overflow: hidden; }
.pin:hover, .pin:focus-visible { outline: 3px solid var(--spot); outline-offset: 2px; }
.pin[data-dim="true"] { filter: grayscale(0.8) brightness(0.6); }
/* A day with one way on: that lead's pin is the big one, and what the others pay is not to be had today. */
.pin[data-dim="true"] .pin-tag { display: none; }
.pin[data-way="true"] { width: 68px; height: 68px; box-shadow: 0 0 0 6px color-mix(in srgb, var(--spot) 45%, transparent), 0 3px 8px color-mix(in srgb, var(--ink) 50%, transparent); }
.day-place { position: absolute; transform: translate(-50%, -50%); display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 0; border: 0; background: none; cursor: pointer; }
.day-place-face { display: flex; align-items: center; justify-content: center; border-radius: 50%; background: var(--ink); color: var(--paper); border: 4px solid var(--spot); box-sizing: content-box; box-shadow: 0 0 0 8px color-mix(in srgb, var(--spot) 45%, transparent), 0 3px 8px color-mix(in srgb, var(--ink) 50%, transparent); }
.day-place-name { background: var(--ink); color: var(--paper); border: 2px solid var(--spot); padding: 4px 12px; font-family: var(--font-display); font-size: var(--fs-md); letter-spacing: 0.08em; text-transform: uppercase; white-space: nowrap; }
.day-place:hover .day-place-name, .day-place:focus-visible .day-place-name { background: var(--spot); color: var(--on-spot); }
.day-place:focus-visible { outline: none; }
[data-form="phone"] .day-place-name { font-size: var(--fs-sm); padding: 2px 8px; }
.pin[data-loose="true"] { transform: translate(-50%, -50%) rotate(14deg); }
.pin.pin[data-arrived="true"] { animation: pin-pulse 0.9s ease-out 1; }
@keyframes pin-pulse { 0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--spot) 90%, transparent); } 100% { box-shadow: 0 0 0 22px color-mix(in srgb, var(--spot) 0%, transparent); } }
.pin .pencil-ring { position: absolute; inset: -11px; pointer-events: none; }
.pin .sours { position: absolute; right: -10px; top: -10px; }
.pin-tag { position: absolute; left: 50%; top: 100%; transform: translate(-50%, 4px); display: flex; flex-direction: column; align-items: center; background: var(--paper); color: var(--on-paper); border: 2px solid var(--ink); padding: 1px 4px; white-space: nowrap; }
/* Further from the next mark than a mark is from its own number (.fact, run/style.ts). */
.pin-marks { display: flex; gap: 8px; align-items: center; }
/* The kind of lead, under its tag's symbols: the tag is as wide as the longer of the two. */
.pin-job { margin-top: 1px; color: var(--mark); font-family: var(--font-display); font-size: ${asText(14.5)}; line-height: 1; text-transform: uppercase; letter-spacing: var(--track-display); }
/* A pin's tag takes the press as its pin does, and each of its marks says itself under the pointer or a held finger (LN496). */
.pin-tag .by-day { margin: 1px; }
/* A lead's last day: its leaf lit (run/style.ts) and the tag's corner curled, a page about to come off (W8). */
.pin[data-last-day="true"] .pin-tag { padding-right: 13px; clip-path: polygon(0 0, calc(100% - 11px) 0, 100% 11px, 100% 100%, 0 100%); }
.pin[data-last-day="true"] .pin-tag::after { content: ""; position: absolute; right: 0; top: 0; width: 11px; height: 11px; background: linear-gradient(to bottom left, transparent 50%, color-mix(in srgb, var(--on-paper) 30%, var(--paper)) 50%); box-shadow: -1px 1px 1px color-mix(in srgb, var(--ink) 50%, transparent); }
.building { position: absolute; transform: translate(-50%, -50%); display: flex; flex-direction: column; align-items: center; gap: 2px; }
.building .sign { display: flex; align-items: center; gap: 4px; background: var(--ink); color: var(--paper); border: 3px solid var(--spot); padding: 3px 8px; font-family: var(--font-display); letter-spacing: 0.08em; text-transform: uppercase; font-size: var(--fs-xs); white-space: nowrap; cursor: pointer; }
/* A press beside the sign is a press on it, not on the district under it. Regression (a first half hour, 2026-12-24): SHOP on the map led to a street with SHOP on it. */
.building .sign { position: relative; }
.building .sign::after { content: ""; position: absolute; inset: -14px -18px; }
.building .sign:hover, .building .sign:focus-visible { border-color: var(--spot); outline: none; }
.building .sign:disabled { opacity: 0.55; cursor: default; }
.building[data-dark="true"] .sign { filter: brightness(0.5); }
.day-line-map { position: absolute; display: flex; gap: 12px; align-items: center; background: color-mix(in srgb, var(--ink) 78%, transparent); padding: 4px 10px; font-family: var(--font-type); font-size: var(--fs-sm); }
.days-off .fact[data-loses-one] { background: var(--paper); padding: 1px 6px; }
.ahead-face { position: absolute; display: flex; gap: 8px; align-items: center; }
.ahead-name { display: flex; align-items: center; gap: 6px; background: color-mix(in srgb, var(--ink) 82%, transparent); padding: 3px 8px; font-family: var(--font-display); font-size: var(--fs-sm); letter-spacing: 0.06em; text-transform: uppercase; width: max-content; box-sizing: border-box; line-height: 1.2; text-align: right; }
[data-form="phone"] .ahead-name { font-size: ${asText(11)}; padding: 2px 5px; }
.day-strip { position: absolute; display: grid; grid-template-columns: repeat(12, 1fr); gap: 3px; background: color-mix(in srgb, var(--ink) 85%, transparent); padding: 6px; border: 2px solid var(--paper); }
.day-strip span { height: 22px; border: 1px solid var(--paper); display: flex; align-items: center; justify-content: center; font-family: var(--font-display); font-size: ${asText(14.5)}; }
/* A phone's tap pad in the strip (CityMap.tsx DayStrip) is no day. */
.day-strip > [data-tap-pad] { height: auto; border: 0; }
.day-strip span[data-past="true"] { opacity: 0.45; text-decoration: line-through; }
.day-strip span[data-boss="true"] { background: var(--mark); color: var(--paper); }
.day-strip span[data-today="true"] { background: var(--spot); color: var(--on-spot); }
/* The first map: today's square glows while the pins lift (W8). */
.day-strip span[data-glow="true"] { animation: day-glow 1.1s ease-in-out 3 both; }
@keyframes day-glow { 0%, 100% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--spot) 80%, transparent); } 50% { box-shadow: 0 0 10px 4px color-mix(in srgb, var(--spot) 80%, transparent); } }
/* A day a fight takes for itself: ringed in the red pencil. */
.day-strip span[data-due="true"] { border: 3px solid var(--mark); border-radius: 11px; }
.back { position: absolute; z-index: 7; font-family: var(--font-display); letter-spacing: 0.14em; text-transform: uppercase; }
.back.file-way-on { border-color: var(--spot); box-shadow: 0 0 0 4px color-mix(in srgb, var(--spot) 45%, transparent); }
.lead-pop { position: absolute; z-index: 8; }
/* The map over another page (MapOver.tsx): the wall's sheet tacked over whatever he is at. */
.map-sheet { position: absolute; z-index: var(--z-dialog); box-sizing: border-box; border: 6px solid var(--paper); background: var(--paper); box-shadow: 8px 10px 0 color-mix(in srgb, var(--ink) 60%, transparent); outline: none; }
.map-sheet[data-drawer="open"] { animation: map-comes calc(160ms * var(--pace)) var(--ease-out); }
.map-sheet[data-drawer="going"] { animation: map-goes calc(110ms * var(--pace)) var(--ease-in) forwards; pointer-events: none; }
@keyframes map-comes { from { opacity: 0; translate: 0 -18px; } }
@keyframes map-goes { to { opacity: 0; translate: 0 -18px; } }
/* What he is choosing from, clipped to the map's right edge (OnOffer.tsx). */
.on-offer { position: absolute; isolation: isolate; display: flex; flex-direction: column; }
/* Its own ground: the page under it holds the same things, larger, and would show through between them. */
.on-offer::before { content: ""; position: absolute; z-index: -1; inset: -7px -10px -8px -14px; background: var(--ink); }
.on-offer-cards, .on-offer-rest { display: grid; align-items: start; }
.on-offer-it { position: relative; display: flex; flex-direction: column; align-items: center; gap: 4px; min-width: 0; padding: 0; border: none; background: none; box-shadow: none; color: inherit; text-transform: none; letter-spacing: normal; }
.on-offer-it:is(:hover, :focus-visible) { outline: 3px solid var(--spot); outline-offset: 2px; }
.on-offer .price { padding: 2px 8px; background: var(--ink); font-size: var(--fs-lg); }
.on-offer-clip { position: absolute; z-index: 2; left: -21px; top: 26px; width: 15px; rotate: -90deg; fill: none; stroke-linecap: round; overflow: visible; pointer-events: none; }
.on-offer-slip { box-sizing: border-box; width: 100%; display: grid; grid-template-columns: 48px minmax(0, 1fr); gap: 2px 10px; align-items: start; padding: 10px 12px; background: var(--paper); color: var(--on-paper); --cut: var(--paper); font: var(--fs-sm)/1.3 var(--font-body); text-align: left; box-shadow: 3px 4px 0 color-mix(in srgb, var(--ink) 60%, transparent); }
.on-offer-slip > :not(.on-offer-mark) { grid-column: 2; }
.on-offer-slip b { font: normal var(--fs-md)/1.1 var(--font-display); letter-spacing: 0.03em; }
.on-offer-slip [data-side="pays"] { color: var(--mark); }
.on-offer-slip[data-answer="true"] { display: flex; flex-direction: column; gap: 3px; }
.on-offer-mark { position: relative; width: 48px; height: 48px; grid-row: 1 / span 3; overflow: hidden; }
.on-offer-marks { display: flex; gap: 6px; align-items: center; }
.on-offer-slip[data-brief="true"] { grid-template-columns: minmax(0, 1fr); justify-items: center; gap: 4px; padding: 6px 4px; text-align: center; }
.on-offer-slip[data-brief="true"] > * { grid-column: 1; grid-row: auto; }
.on-offer-slip[data-brief="true"] b { font-size: var(--fs-sm); }
[data-form="phone"] .on-offer .price { padding: 0 4px; font-size: var(--fs-sm); }
[data-form="phone"] .on-offer-it { gap: 1px; }
[data-form="phone"] .on-offer::before { bottom: -20px; }
/* A card without its words says its kind by the colour of its name. */
.on-offer-cards[data-wordless="true"] .enc-type-tag { display: none; }
[data-form="phone"] .on-offer-slip { grid-template-columns: 36px minmax(0, 1fr); gap: 0 8px; padding: 5px 8px; font-size: ${asText(12)}; line-height: 1.2; }
[data-form="phone"] .on-offer-mark { width: 36px; height: 36px; }
[data-form="phone"] .on-offer-slip[data-brief="true"] { grid-template-columns: minmax(0, 1fr); padding: 3px; }
[data-form="phone"] .on-offer-slip[data-brief="true"] .on-offer-mark { width: 24px; height: 24px; }
[data-form="phone"] .on-offer-slip[data-brief="true"] b { font-size: ${asText(11)}; }
[data-form="phone"] .on-offer-clip { left: -15px; top: 16px; width: 9px; }
.map-sheet :is(.map-district, .building .sign, .d-name) { cursor: default; }
.here { position: absolute; width: 54px; height: 54px; transform: translate(-50%, -50%); border-radius: 50%; border: 4px solid var(--mark); background: var(--paper); box-shadow: 0 0 0 5px color-mix(in srgb, var(--mark) 40%, transparent), 0 3px 8px color-mix(in srgb, var(--ink) 50%, transparent); }
.here > .face { position: absolute; inset: 0; border-radius: 50%; overflow: hidden; }
[data-form="phone"] .here { width: 40px; height: 40px; }
/* A day off looked at before it is taken (the owner, 2026-12-06): Study, the Fence or Rest over the place. */
/* One page laid over another (Laid.tsx). */
.laid { position: absolute; inset: 0; overflow: hidden; z-index: var(--z-flight); }
/* Whatever stands over such pages is above them, though each is above the place under it. */
.laid-pages { position: absolute; inset: 0; isolation: isolate; }
.laid[data-laid="comes"] { animation: sheet-comes calc(240ms * var(--pace)) var(--ease-out) backwards; }
.laid[data-laid="fades"] { pointer-events: none; animation: sheet-fades calc(200ms * var(--pace)) linear forwards; }
@keyframes sheet-fades { to { opacity: 0; } }
/* What was found goes to its pin (Close.tsx): its place is dark with the press, what was said goes off by the lower edge. */
.laid[data-laid="pin"] { pointer-events: none; }
.laid[data-laid="pin"] .hub { background: none; }
.laid[data-laid="pin"] :is(.hub-pic:not([data-close-picture]), .hub-backdrop, .dim, .go-on) { visibility: hidden; }
.laid[data-laid="pin"] :is(.close-card, .close-slip) { animation: sheet-falls calc(160ms * var(--pace)) var(--ease-in) forwards; }
@keyframes sheet-falls { to { translate: 0 60vh; } }
.laid[data-laid="leaves"] { pointer-events: none; animation: sheet-leaves calc(160ms * var(--pace)) var(--ease-in) forwards; }
@keyframes sheet-leaves { to { translate: 100% 0; } }
/* A day off's page goes into its place again (Laid.tsx): nothing in it takes a press, and the cot is drawn as it stands there. */
.laid[data-laid="shrinks"] { pointer-events: none; }
.laid[data-laid="shrinks"] .rest-scene > .hub-pic { animation: from-the-cot calc(160ms * var(--pace)) var(--ease-in) forwards; }
@keyframes from-the-cot { to { transform: none; filter: none; } }
.dayoff-look { position: absolute; inset: 0; background: var(--ink); }
.day-mark { display: inline-flex; align-items: center; gap: 6px; font-family: var(--font-display); letter-spacing: var(--track-display); font-size: var(--fs-md); color: var(--paper); background: var(--ink); padding: 2px 8px; border: var(--stroke-hair) solid var(--paper); white-space: nowrap; }
.day-mark[data-day-mark="look"] { border-style: dashed; }
.pop-shade { position: absolute; inset: 0; z-index: 5; background: color-mix(in srgb, var(--ink) 25%, transparent); border: 0; padding: 0; cursor: default; }
/* A press beside what lies open puts it away: the shade is as large as the page, and no button to be ringed. */
.pop-shade:hover:enabled { outline: none; }

/* A district (§3.4). */
.district-head { position: absolute; left: 24px; display: flex; flex-direction: column; gap: 2px; background: color-mix(in srgb, var(--ink) 80%, transparent); padding: 8px 14px; }
.district-head h1 { font-size: var(--fs-title); line-height: 0.95; margin: 0; }
.district-head .owner { font-family: var(--font-display); letter-spacing: 0.14em; font-size: var(--fs-sm); opacity: 0.9; }
.station { position: absolute; transform: translate(-50%, 0); display: flex; flex-direction: column; align-items: center; gap: 6px; background: transparent; border: 0; padding: 0; color: inherit; cursor: pointer; }
.station .door { display: block; position: relative; box-sizing: border-box; border: 4px solid var(--ink); border-radius: 50% 50% 0 0 / 30% 30% 0 0; overflow: hidden; background: var(--ink); box-shadow: 0 6px 18px color-mix(in srgb, var(--ink) 50%, transparent); }
.station .door[data-square="true"] { border-radius: 0; border-color: var(--spot); }
.station:hover .door, .station:focus-visible .door { border-color: var(--spot); }
.station:focus-visible { outline: none; }
.station .door-wrap { display: block; }
.station .figure { position: absolute; bottom: 0; pointer-events: none; filter: drop-shadow(0 6px 8px color-mix(in srgb, var(--ink) 55%, transparent)); }
.station .figure-bust { border: 3px solid var(--ink); border-radius: 50%; overflow: hidden; background: var(--paper); box-shadow: 0 6px 14px color-mix(in srgb, var(--ink) 55%, transparent); filter: none; }
.station .contact { position: absolute; right: -18px; bottom: -6px; width: 64px; height: 64px; border: 3px solid var(--ink); border-radius: 50%; overflow: hidden; background: var(--paper); }
.station .tag { background: var(--paper); color: var(--on-paper); border: 2px solid var(--ink); padding: 4px 8px; font-family: var(--font-type); font-size: var(--fs-xs); line-height: 1.25; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 4px; }
.station .tag .facts { display: flex; flex-wrap: wrap; justify-content: center; gap: 2px 8px; align-items: center; }
/* On a phone a station's words are cut to two lines: a hold on it reads them whole, a tap opens its card. */
[data-form="phone"] .station .tag [data-hook] { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; }
.station .pencil-ring { position: absolute; inset: -8px; pointer-events: none; }
.teaser { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); font-family: var(--font-body); font-style: italic; font-size: var(--fs-xl); background: color-mix(in srgb, var(--ink) 80%, transparent); padding: 14px 24px; max-width: 70%; text-align: center; }

/* The close scene and the walk home (§1.4, §11). */
.close-scene { position: absolute; inset: 0; cursor: pointer; }
.close-scene .dim { position: absolute; inset: 0; background: color-mix(in srgb, var(--ink) 60%, transparent); }
.close-slip { position: absolute; top: 0; bottom: 0; display: flex; flex-direction: column; justify-content: center; }
.close-card { position: absolute; z-index: 1; display: flex; flex-direction: column; gap: 10px; }
:is(.close-card, .close-slip) { animation: sheet-rises calc(160ms * var(--pace)) var(--ease-out) calc(98ms * var(--pace)) backwards; }
@keyframes sheet-rises { from { translate: 0 60vh; } }
.close-speech { display: flex; gap: 22px; align-items: flex-start; }
.close-speech .who, .at-glass .who { display: flex; flex-direction: column; align-items: center; gap: 4px; flex: none; }
.close-card .bust { width: 168px; height: 168px; border: var(--stroke) solid var(--paper); flex: none; background: var(--paper); }
.close-card[data-short="true"] .close-speech { justify-content: center; align-items: center; }
.close-card[data-short="true"] .bust { width: 120px; height: 120px; }
/* Under the found thing (BUILD-WORDS W6) the portraits are smaller, so the picture keeps the frame's height. */
.close-card[data-under-found="true"] .close-speech { gap: 14px; align-items: center; }
.close-card[data-under-found="true"] .bust { width: 96px; height: 96px; }
.close-card[data-under-found="true"] .words { flex: 1 1 auto; padding: 12px 18px; }
/* Over the case's file, out of which it is drawn (Close.tsx). */
.close-found { position: absolute; z-index: 1; border: var(--stroke) solid var(--paper); box-shadow: var(--shadow-hard); background: var(--ink); }
.close-card .handed { display: flex; gap: 12px; align-items: center; }
.close-card .handed + .handed { margin-top: 8px; }
.close-card .handed .lead-name { font-size: var(--fs-lg); letter-spacing: var(--track-display); text-transform: uppercase; line-height: 1.05; }
/* A lead told with nobody's words: its pin and its name on the picture, no paper, which looked like a button (12-23). */
.close-card .words.handed-only { align-self: center; background: none; border: 0; color: var(--paper); text-shadow: 0 2px 6px var(--ink), 0 0 2px var(--ink); }
.close-card .caret { display: inline-block; width: 0.5em; height: 1.05em; margin-left: 1px; vertical-align: text-bottom; background: currentColor; opacity: 0.55; }
.close-card .drop-slot { position: relative; width: 44px; height: 44px; flex: none; }
.close-card .one-more { position: absolute; right: -6px; bottom: -4px; width: 20px; height: 20px; border-radius: 50%; background: var(--mark); color: var(--paper); font: 700 18px/19px var(--font-display); text-align: center; text-shadow: none; }
/* The words box hugs its words: a short day-off line sits in a small card, not an empty 840-wide one (hub look, defect 10). */
.close-card .words { flex: 0 1 auto; min-width: 0; box-sizing: border-box; background: var(--paper); color: var(--on-paper); border: var(--stroke) solid var(--ink); padding: 18px 22px; }
.close-card .how { font-family: var(--font-body); font-size: var(--fs-md); line-height: 1.45; margin: 0; }
.close-card .rule { border: 0; border-top: 2px solid var(--ink); margin: 12px 0; opacity: 0.6; }
.close-card .drop { display: block; width: 44px; height: 44px; border-radius: 50%; border: 3px solid var(--spot); overflow: hidden; flex: none; animation: drop-in 0.35s ease-out 1; }
@keyframes drop-in { 0% { transform: translateY(-30px); opacity: 0; } 100% { transform: none; opacity: 1; } }
.walk-step { fill: var(--paper); stroke: color-mix(in srgb, var(--ink) 80%, transparent); stroke-width: 4; paint-order: stroke; animation: walk-step calc(60ms * var(--pace)) ease-out calc(var(--at) * var(--pace)) backwards; transform-box: fill-box; transform-origin: center; }
@keyframes walk-step { from { visibility: hidden; transform: scale(1.7); } }
[data-region="walk"][data-left="true"] .walk-step { animation: none; }
/* The map carried off the office's wall and back up on it (Carry.tsx). */
.carried { position: absolute; inset: 0; overflow: hidden; transform-origin: 0 0; will-change: transform; z-index: 4; box-shadow: 0 6px 0 color-mix(in srgb, var(--ink) 55%, transparent); animation: carry-goes calc(240ms * var(--pace)) cubic-bezier(0.5, 0, 0.4, 1) both; }
.carried[data-comes="true"] { animation: carry-comes calc(280ms * var(--pace)) cubic-bezier(0.3, 0, 0.2, 1) both; }
.carried[data-comes="false"] { pointer-events: none; }
@keyframes carry-comes { from { transform: var(--wall); } to { transform: none; } }
@keyframes carry-goes { from { transform: none; } to { transform: var(--wall); } }
.walk-from { cursor: default; }
/* The light comes up on the city, and as what was found sits on the pin, the pin's own picture takes its place. */
[data-region="walk"] > .hub-pic::after { content: ""; position: absolute; inset: 0; background: var(--ink); opacity: 0; animation: city-dark calc(240ms * var(--pace)) linear backwards; }
@keyframes city-dark { from { opacity: 0.75; } }
.pin.walk-from { animation: pin-sits calc(60ms * var(--pace)) linear calc(180ms * var(--pace)) backwards; }
@keyframes pin-sits { from { opacity: 0; } }
[data-region="walk"][data-left="true"] > .hub-pic::after, [data-region="walk"][data-left="true"] .walk-from { animation: none; }

/* The opening (§1.2). */
.prologue { position: absolute; inset: 0; z-index: calc(var(--z-flight) + 1); cursor: pointer; }
/* The first case with nothing on it but who is there: his hand, the plates, the chips and END TURN come with the fight. */
[data-opening] [data-region="encounter"] > :not(style, [data-region="backdrop"], .enc-say) { opacity: 0 !important; }
/* The place stands dim in the dark until who is in it has come. */
[data-region="prologue"][data-phase="coming"] { opacity: 0.9; }
.prologue .lamp-up { --from: 0.9; }
.freeze-photo { position: absolute; inset: 0; backdrop-filter: grayscale(1) brightness(0.85); -webkit-backdrop-filter: grayscale(1) brightness(0.85); animation: freeze-taken 1ms linear calc(360ms * var(--pace)) backwards; }
@keyframes freeze-taken { from { opacity: 0; } }
.freeze-flash { position: absolute; inset: 0; background: var(--paper); opacity: 0; animation: freeze-flash 50ms linear calc(360ms * var(--pace)); }
@keyframes freeze-flash { from, to { opacity: 1; } }
.prologue[data-phase="black"], .panel-sheet { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; }
.prologue .freeze-line { position: absolute; left: 50%; bottom: 22%; transform: translateX(-50%); background: var(--paper); color: var(--on-paper); font-family: var(--font-body); font-size: var(--fs-lg); padding: 10px 18px; border: var(--stroke) solid var(--ink); max-width: 70%; text-align: center; }
.prologue { container-type: size; }
.prologue[data-phase="black"], .panel-sheet { padding: 12px 16px; }
.panel-sheet { position: absolute; inset: 0; box-sizing: border-box; }
.panel-sheet[data-comes] { animation: sheet-comes calc(240ms * var(--pace)) var(--ease-out) backwards; }
/* The owner, 2026-12-08 (BRIEF 5.17): black opens every run. The first picture comes in over it. */
.prologue .panel-sheet[data-first][data-comes] { animation-delay: calc(500ms * var(--pace)); }
@keyframes sheet-comes { from { translate: 100% 0; } }
/* A picture as large as the window leaves room for over its lines, the opening's and those between acts alike. */
.pic-room { flex: 1 1 0; min-height: 0; width: 100%; display: grid; place-items: center; container-type: size; }
.pic-room > * { grid-area: 1 / 1; position: relative; box-sizing: border-box; width: min(100cqw, calc(100cqh * 16 / 9)); aspect-ratio: 16 / 9; border: var(--stroke) solid var(--paper); overflow: hidden; }
/* Halfway up the right edge: in the corner below, the pages that follow have END TURN, and whatever leaves them. */
.go-on { position: absolute; right: 18px; top: calc(50% - 22px); width: 44px; height: 44px; color: var(--paper); filter: drop-shadow(0 0 3px var(--ink)); pointer-events: none; animation: yard-go-on 1.4s ease-in-out 700ms infinite alternate both; }
@keyframes yard-go-on { from { opacity: 0.25; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .go-on { animation: none; } }
.comes-on { position: absolute; right: 18px; top: calc(50% - 4px); width: 44px; height: 8px; overflow: hidden; background: color-mix(in srgb, var(--spot) 16%, transparent); pointer-events: none; animation: yard-comes-on 200ms 300ms both; }
.comes-on i { display: block; width: 40%; height: 100%; background: color-mix(in srgb, var(--spot) 60%, transparent); animation: yard-comes 1.3s ease-in-out infinite alternate; }
@keyframes yard-comes-on { from { opacity: 0; } }
@keyframes yard-comes { to { transform: translateX(150%); } }
@media (prefers-reduced-motion: reduce) { .comes-on i { animation-duration: 6s; } }
.prologue .panel-lines { display: flex; flex-direction: column; gap: 8px; max-width: min(1100px, 90cqw); }
/* On a phone two who speak stand side by side, so the picture keeps the height. */
[data-form="phone"] .prologue .panel-lines { flex-direction: row; gap: 20px; padding: 0 36px; max-width: none; }
/* Here his line stands at the height of the sign that the page goes on (.go-on), and ends before it. */
[data-form="phone"] .prologue[data-phase="black"] .panel-lines { flex-direction: column; padding-right: 72px; }
[data-form="phone"] .prologue[data-phase="panel"] .panel-face, [data-form="phone"] .cutscene .cutscene-face { width: 44px; height: 44px; }
[data-form="phone"] .prologue[data-phase="panel"] .panel-line, [data-form="phone"] .cutscene .cutscene-line { font-size: var(--fs-md); line-height: 1.25; }
[data-form="phone"] .cutscene .cutscene-lines { flex-wrap: nowrap; gap: 20px; padding: 0 36px; }
.prologue .panel-said { display: flex; gap: 14px; align-items: center; }
.prologue .panel-face { width: 64px; height: 64px; flex: none; border: var(--stroke) solid var(--paper); background: var(--paper); }
/* How hard the run is and who tells it, over his line. */
.prologue .hook-run { margin: 0 0 10px; color: var(--spot); font-size: var(--fs-xl); line-height: 1; text-transform: uppercase; letter-spacing: var(--track-display); }
[data-form="desk"] .prologue .hook-run { margin: 0 0 26px 120px; font-size: ${asText(44)}; }
.prologue .hook-run:has(.hook-teller) { display: flex; align-items: center; gap: 14px; }
.prologue .hook-teller { flex: none; width: 50px; height: 50px; margin-inline: 7px; box-sizing: border-box; padding: 3px; rotate: -4deg; background: var(--slip); overflow: hidden; }
[data-form="desk"] .prologue .hook-run:has(.hook-teller) { margin-left: 0; gap: 24px; }
[data-form="desk"] .prologue .hook-teller { width: 80px; height: 80px; margin-inline: 8px; padding: 4px; }
[data-form="desk"] .prologue[data-phase="black"] .panel-line { font-size: ${asText(30)}; line-height: 1.35; }
[data-form="desk"] .prologue[data-phase="black"] .panel-face { width: 96px; height: 96px; }
[data-form="desk"] .prologue[data-phase="black"] .panel-said { gap: 24px; }
.prologue .panel-line { margin: 0; font-family: var(--font-body); font-size: var(--fs-lg); text-align: left; }

/* The cutscenes between acts (rule 186, K1): built from the opening's player, on the same near-black. */
.cutscene { position: absolute; inset: 0; z-index: calc(var(--z-flight) + 1); cursor: pointer; isolation: isolate; }
/* Each page slides over the one before it as the opening's do, and its painting comes a little closer for as long as it stands. */
.cutscene[data-over] { pointer-events: none; }
.cutscene .act-card { animation: none; }
/* The corner's tabs hang beside its picture on a phone and over it on a desk. Regression (a stranger on a phone, 2026-12-24): they lay on the picture's corner. */
.cutscene .pic-room { box-sizing: border-box; padding-top: calc(var(--his-head) - 4px); }
[data-form="phone"] .cutscene .pic-room { padding: 0 calc(var(--his-signs) - 8px) 0 0; }
/* The next act is a larger thing than the next page: it is seen to come, and its number after it. */
.cutscene[data-region="act-beat"] .laid[data-laid="comes"] { animation-duration: calc(480ms * var(--pace)); animation-timing-function: cubic-bezier(0.45, 0, 0.2, 1); }
.cutscene .act-word { animation-delay: calc(420ms * var(--pace)); }
.closer { position: absolute; inset: 0; animation: closer calc(6s * min(1, var(--pace) * 9)) linear forwards; }
@keyframes closer { to { scale: 1.02; } }
.cutscene .heal-over { position: absolute; left: 0; right: 0; bottom: 8%; display: flex; justify-content: center; }
.cutscene .cutscene-lines { max-width: 1240px; display: flex; gap: 36px; align-items: flex-start; justify-content: center; flex-wrap: wrap; }
.cutscene .cutscene-said { display: flex; gap: 14px; align-items: center; }
.cutscene .cutscene-face { width: 64px; height: 64px; flex: none; border: var(--stroke) solid var(--paper); background: var(--paper); }
.cutscene .cutscene-said .cutscene-line { text-align: left; }
.cutscene .cutscene-line { margin: 0; font-family: var(--font-body); font-size: var(--fs-lg); line-height: 1.4; text-align: center; color: var(--paper); }
.cutscene blockquote.cutscene-line { font-style: italic; }
.cutscene blockquote.cutscene-line footer { font-style: normal; margin-top: 4px; font-size: var(--fs-md); }
/* The case file's Scenes: each seen cutscene's first picture, small, pressed to play it again. */
.scene-thumb { position: relative; width: 96px; height: 54px; padding: 0; border: var(--stroke) solid var(--paper); overflow: hidden; background: var(--ink); }
.scene-thumb:hover, .scene-thumb:focus-visible { border-color: var(--spot); }
[data-form="phone"] .scene-thumb { flex: 0 1 78px; min-width: 56px; height: 44px; }
[data-form="phone"] [data-region="scenes"] { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; }

/* The pencil notes that teach once (§8). */
.margin-note { position: absolute; z-index: calc(var(--z-flight) + 2); pointer-events: none; font-family: var(--font-type); font-size: var(--fs-sm); color: var(--ink); background: var(--paper); border: 2px dashed var(--ink); padding: 4px 10px; transform: rotate(-2deg); white-space: nowrap; }
/* A strip stuck down from one end to the other, and then its line drawn from it to what it names. Until that thing stands it is only measured. */
.margin-note { animation: note-comes calc(160ms * var(--pace)) var(--ease-out) backwards; }
.margin-arrow path { stroke-dasharray: 1 1; animation: line-drawn calc(180ms * var(--pace)) var(--ease-out) calc(160ms * var(--pace)) backwards; }
:is(.margin-note, .margin-arrow)[data-comes] { visibility: hidden; }
.margin-note[data-comes], .margin-arrow[data-comes] path { animation: none; }
@keyframes note-comes { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }
@keyframes line-drawn { from { stroke-dashoffset: 1; } }
/* While a lead's card is turned up over the map, a note about another pin would be read as about that card. */
body:has(.lead-pop) :is(.margin-note, .margin-arrow) { visibility: hidden; }
/* On a phone's small map a long note on one line, 375 px wide, had no clear place and stood on THE OFFICE (2026-12-20). */
.margin-note[data-long="very"] { white-space: normal; width: max-content; max-width: 42ch; line-height: 1.25; }
[data-form="phone"] .margin-note[data-long] { white-space: normal; width: max-content; max-width: 232px; line-height: 1.25; }
.margin-arrow { position: absolute; z-index: calc(var(--z-flight) + 2); pointer-events: none; overflow: visible; }
.margin-arrow path { fill: none; stroke: var(--paper); stroke-width: 3; stroke-linecap: round; }

/* Somebody in the office of a morning (Caller.tsx): him and what he says at the left, his answers at the right, each a slip of paper. */
.caller-room { position: absolute; inset: 0; }
.caller-room img { display: block; width: 100%; height: 100%; }
.caller-room:not([data-there]) { filter: brightness(0.42); }
/* He comes in from the door's side. */
.caller, .at-the-door { animation: from-the-door calc(200ms * var(--pace)) var(--ease-out) backwards; }
.caller { animation-delay: calc(160ms * var(--pace)); }
@keyframes from-the-door { from { translate: -100vw 0; } }
.caller { position: absolute; inset: 0 0 0 var(--his-column); display: flex; align-items: center; justify-content: center; gap: 48px; padding: 24px; overflow-y: auto; }
.caller-room[data-there] img { filter: brightness(0.85); object-position: 50% 0 !important; }
.caller-room[data-there]::after { content: ""; position: absolute; inset: 45% 0 0; background: linear-gradient(transparent, var(--ink) 85%); }
.caller[data-there] { flex-direction: column; align-items: stretch; justify-content: flex-end; gap: 14px; --caller-side: 48px; padding: 24px var(--caller-side) 36px; }
.caller[data-there] .caller-who, .caller[data-there] .caller-ways { flex: 0 0 auto; }
.caller[data-there] .caller-ways { flex-direction: row; }
.caller[data-there] .caller-way { flex: 1 1 0; }
.caller-room[data-there="dark"] img { filter: none; }
.caller-room[data-there="dark"]::after { inset: 60% 0 0; background: linear-gradient(transparent, color-mix(in srgb, var(--ink) 55%, transparent) 45%, var(--ink) 96%); }
.caller[data-there="dark"] { padding-bottom: 24px; }
.caller[data-there] .caller-who { text-shadow: 0 0 3px var(--ink), 0 0 10px var(--ink), 0 0 18px var(--ink); }
.caller[data-words-at="right"] .caller-who { align-items: flex-end; }
.caller-who { flex: 0 1 320px; display: flex; flex-direction: column; align-items: flex-start; gap: 14px; }
.caller-face { display: block; width: 260px; height: 260px; border: var(--stroke) solid var(--paper); background: var(--paper); overflow: hidden; }
.caller-who h1 { margin: 0; font-family: var(--font-display); font-size: var(--fs-xl); line-height: 1.05; }
.caller-who p { margin: 0; font-family: var(--font-body); font-size: var(--fs-lg); line-height: 1.35; }
.caller-ways { flex: 0 1 520px; display: flex; flex-direction: column; gap: 14px; }
.caller-way { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; padding: 14px 18px; text-align: left; text-transform: none; letter-spacing: normal; font-family: var(--font-body); font-size: var(--fs-md); line-height: 1.35; background: var(--paper); color: var(--on-paper); border: var(--stroke) solid var(--ink); }
.caller-way b { font-family: var(--font-display); font-weight: normal; font-size: var(--fs-lg); letter-spacing: 0.04em; }
.caller-way [data-side="pays"] { color: var(--mark); }
.caller-way:hover:enabled, .caller-way:focus-visible { outline: 3px solid var(--spot); outline-offset: 2px; }
.caller .caller-way:disabled { opacity: 1; background: color-mix(in srgb, var(--paper) 38%, var(--ink)); color: var(--ink); }
.caller .caller-way:disabled [data-side="pays"] { color: inherit; text-decoration: underline; }
/* The answer he gave stays lit while the others go dark. */
.caller .caller-way.given:disabled { background: var(--paper); color: var(--on-paper); border-style: solid; }
.caller .caller-way.given:disabled [data-side="pays"] { color: var(--mark); text-decoration: none; }
/* Somebody at the door with something to sell (AtTheDoor.tsx): his paper tag on the door, and what he has opened large. */
.caller-face img { object-position: 50% 100% !important; }
/* Over the places on the room's picture beside it: on a phone Study's ran into it. */
.door-tag { --cut: var(--paper); position: absolute; z-index: 1; display: flex; align-items: center; gap: 8px; padding: 5px; min-width: 0; min-height: 0; border: var(--stroke-hair) solid var(--ink); border-radius: 3px; background: var(--paper); color: var(--ink); transform: rotate(-2deg); box-shadow: 0 4px 8px color-mix(in srgb, var(--ink) 60%, transparent); }
.door-tag:hover, .door-tag:focus-visible { outline: 3px solid var(--spot); outline-offset: 2px; }
.door-thing { position: relative; display: block; height: 100%; aspect-ratio: 1.05; flex: none; }
.door-thing > img { display: block; width: 100%; height: 100%; border-radius: 2px; }
.door-thing-sign { position: absolute; right: -6px; bottom: -4px; display: grid; place-items: center; padding: 3px; border-radius: 5px; background: var(--ink); color: var(--paper); --cut: var(--ink); }
.door-good .door-thing { height: 190px; aspect-ratio: 1.5; }
.door-tag .day-sign { position: absolute; right: -11px; top: -13px; }
.day-sign { flex: none; display: grid; place-items: center; width: 32px; height: 32px; border: var(--stroke-hair) solid var(--ink); border-radius: 50%; background: var(--spot); color: var(--ink); --cut: var(--spot); }
.door-tag-price { flex: 1; display: inline-flex; align-items: center; justify-content: center; gap: 6px; font-family: var(--font-display); font-size: var(--fs-xl); line-height: 1; }
/* A price of three figures stays on its card on a small window too. */
[data-form="desk"] .door-tag-price { font-size: min(var(--fs-xl), calc(var(--tag) * 0.17)); gap: min(6px, calc(var(--tag) * 0.03)); }
[data-form="desk"] .door-tag-price svg { width: min(30px, calc(var(--tag) * 0.15)); height: auto; }
.door-tag[data-short] .door-tag-price { color: var(--mark); }
.at-the-door { left: 50%; top: 50%; transform: translate(-50%, -50%); flex-direction: row; align-items: center; gap: 36px; padding: 24px 30px; max-width: calc(100% - 24px); }
.at-the-door-who { flex: 0 0 260px; display: flex; flex-direction: column; gap: 12px; }
.at-the-door-who h1 { margin: 0; font-family: var(--font-display); font-size: var(--fs-xl); line-height: 1.05; }
.at-the-door-day { display: flex; align-items: center; gap: 6px; font-size: var(--fs-md); line-height: 1; text-transform: uppercase; }
.at-the-door-who p { margin: 0; font-family: var(--font-body); font-size: var(--fs-lg); line-height: 1.35; }
.at-the-door-good { display: flex; flex-direction: column; align-items: center; gap: 20px; min-width: 300px; }
.at-the-door-short { color: var(--mark); font-size: var(--fs-md); }
.door-good { width: 320px; display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center; font-size: var(--fs-lg); line-height: 1.35; padding: 18px 0; }
.door-good b { font-family: var(--font-display); font-weight: normal; font-size: var(--fs-xl); line-height: 1.15; }
.door-good .emblem { width: 120px; height: 120px; }
[data-form="phone"] .at-the-door { gap: 18px; padding: 10px 14px; }
[data-form="phone"] .at-the-door-who { flex-basis: 200px; gap: 6px; }
[data-form="phone"] .at-the-door-who p { font-size: var(--fs-md); }
[data-form="phone"] .at-the-door-good { gap: 10px; }
[data-form="phone"] .door-good { padding: 4px 0; }
[data-form="phone"] .door-good .emblem { width: 64px; height: 64px; }
/* A phone's door is narrow: the price stands under the thing. */
/* 74: AtTheDoor.tsx TAG_TAP, by which the way on under the tag begins where it ends. */
[data-form="phone"] .door-tag { min-height: 74px; min-width: 88px; flex-direction: column; gap: 2px; padding: 4px; }
[data-form="phone"] .door-tag .door-thing { height: auto; width: 100%; flex: 1 1 0; min-height: 0; aspect-ratio: auto; }
[data-form="phone"] .door-tag .door-thing-sign { right: -2px; bottom: -2px; padding: 1px; }
[data-form="phone"] .door-tag-price { flex: none; font-size: var(--fs-lg); }
[data-form="phone"] .door-good .door-thing { height: 96px; }
[data-form="phone"] .caller { inset: 0 0 0 var(--his-column); gap: 20px; padding: 10px 16px; align-items: flex-start; }
[data-form="phone"] .caller-who { flex: 0 0 200px; gap: 6px; }
[data-form="phone"] .caller-face { width: 96px; height: 96px; }
[data-form="phone"] .caller-who p { font-size: var(--fs-md); }
[data-form="phone"] .caller-ways { gap: 8px; flex: 1 1 auto; }
[data-form="phone"] .caller-way { padding: 6px 12px; gap: 0; min-height: 44px; }
[data-form="phone"] .caller[data-there] { --caller-side: 12px; padding: 8px var(--caller-side) 10px; gap: 6px; align-items: stretch; }
[data-form="phone"] .caller[data-there] .caller-who, [data-form="phone"] .caller[data-there] .caller-ways { flex: 0 0 auto; }
/* Regression (a newcomer on a phone, 2026-12-25): Rosa's name and what she says were cream on the white of her towel. */
[data-form="phone"] .caller-room[data-there]::after { inset: 25% 0 0; }
[data-form="phone"] .caller-room[data-there="dark"]::after { inset: 38% 0 0; }
[data-form="phone"] .caller-room[data-sits="low"] img { object-position: 50% 100% !important; }
[data-form="phone"] .caller[data-words-at="right"] .caller-who { align-items: flex-start; }

/* The telephone's tag on the desk (Exchange.tsx), its middle under the telephone's foot. */
.door-tag.call-tag { gap: 6px; padding: 5px 8px; transform: translate(-40%, 2px) rotate(2deg); }
[data-form="desk"] .call-tag .door-tag-price { font-size: var(--fs-lg); }
/* It hangs on the telephone by a string. */
.call-tag::before { content: ""; position: absolute; left: 30%; bottom: 100%; width: 0; height: 26px; border-left: 2px solid var(--slip); transform-origin: 50% 100%; rotate: 14deg; }
.three-cards { display: inline-flex; flex: none; }
.three-cards > span { display: grid; place-items: center; width: 1.25em; height: 1.7em; border: 2px solid var(--ink); border-radius: 0.16em; background: var(--slip); color: var(--ink); --cut: var(--slip); }
.three-cards > span + span { margin-left: -0.42em; }
.three-cards > span:first-child { rotate: -7deg; }
.three-cards > span:nth-child(2) { z-index: 1; translate: 0 -0.2em; }
.three-cards > span:last-child { rotate: 7deg; }
.three-cards svg { width: 0.95em; height: 0.95em; }
/* What she was asked for, under her name on the page of the three cards (Reward.tsx). */
.giver-asked { display: flex; align-items: center; gap: 8px; font-size: var(--fs-xl); line-height: 1.05; }
/* Opal Finch at her switchboard: she at the left, a jack for each word on the board, and the call at the foot. */
.exchange { position: absolute; inset: 0; z-index: 4; overflow: hidden; background: var(--ink); --cord: var(--mark); animation: off-hook calc(160ms * var(--pace)) var(--ease-out) backwards; }
@keyframes off-hook { from { opacity: 0; } }
.exchange-room, .exchange-room img { position: absolute; inset: 0; width: 100%; height: 100%; }
.exchange-room img { object-position: 50% 0 !important; }
.exchange-who { position: absolute; left: calc(var(--his-column) - 10px); bottom: 0; width: 34%; max-width: 520px; aspect-ratio: 1; pointer-events: none; transform: translateY(18%); }
.exchange-who img { width: 100%; height: 100%; }
.exchange-says { position: absolute; left: calc(var(--his-column) + 26px); top: 46%; margin: 0; padding: 10px 18px; background: var(--paper); color: var(--on-paper); border: var(--stroke) solid var(--ink); font-family: var(--font-body); font-style: italic; font-size: var(--fs-lg); line-height: 1.25; max-width: 330px; box-sizing: border-box; rotate: -1deg; }
.exchange-board { position: absolute; left: 42%; right: 3%; top: 46%; display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px 16px; }
.jack { --cut: var(--paper); position: relative; display: flex; align-items: center; gap: 12px; min-height: 76px; padding: 8px 14px 8px 12px; text-align: left; background: var(--paper); color: var(--on-paper); border: var(--stroke) solid var(--ink); border-radius: 4px; }
.jack b { font-family: var(--font-display); font-weight: normal; font-size: var(--fs-xl); line-height: 1; letter-spacing: 0.03em; }
.jack svg { flex: none; width: 34px; height: 34px; }
.jack-hole { flex: none; width: 26px; height: 26px; border-radius: 50%; background: var(--ink); box-shadow: 0 0 0 4px #b98a35, 0 0 0 6px var(--ink); margin: 0 4px 0 2px; }
.jack:hover, .jack:focus-visible { outline: 3px solid var(--spot); outline-offset: 2px; }
.jack[data-on] { background: var(--spot); color: var(--ink); --cut: var(--spot); }
.jack[data-on] .jack-hole { background: var(--cord); }
.cord { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 1; }
.cord path { fill: none; stroke: var(--cord); stroke-width: 9; stroke-linecap: round; stroke-dasharray: 1; animation: line-drawn calc(180ms * var(--pace)) var(--ease-out) backwards; }
.exchange-foot { position: absolute; left: 42%; right: max(3%, var(--undo-from)); bottom: 28px; display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.exchange-ask { display: inline-flex; align-items: center; gap: 14px; font-size: var(--fs-xl); }
.exchange-price { display: inline-flex; align-items: center; gap: 6px; --cut: var(--ink); }
.spot-fill > .exchange-price { --cut: var(--spot); }
.exchange-price[data-short] { color: var(--mark); }
[data-form="phone"] .door-tag.call-tag { flex-direction: row; min-height: 44px; min-width: 88px; }
[data-form="phone"] .exchange-who { width: 26%; }
[data-form="phone"] .exchange-says { left: calc(var(--his-column) + 4px); top: 43%; max-width: calc(38% - var(--his-column) - 14px); padding: 5px 10px; font-size: var(--fs-md); }
[data-form="phone"] .exchange-board { left: 38%; right: 8px; top: 21%; gap: 8px; }
[data-form="phone"] .jack { min-height: 58px; padding: 4px 8px; gap: 8px; }
[data-form="phone"] .jack b { font-size: var(--fs-lg); }
[data-form="phone"] .jack svg { width: 26px; height: 26px; }
[data-form="phone"] .jack-hole { width: 16px; height: 16px; box-shadow: 0 0 0 3px #b98a35, 0 0 0 5px var(--ink); }
[data-form="phone"] .cord path { stroke-width: 5; }
[data-form="phone"] .exchange-foot { left: 38%; bottom: 10px; }

/* The shop and the days off as rooms (§5). */
[data-region="fence"] .run-body, [data-region="study"] .run-body { isolation: isolate; }
.room-pic { position: absolute; inset: 0; }
.room-pic img { filter: brightness(0.55); }
[data-region="fence"] .price { background: var(--ink); padding: 2px 8px; }
.fence-rosa .host-line { font-family: var(--font-body); font-style: italic; background: var(--paper); color: var(--on-paper); padding: 8px 12px; border: 2px solid var(--ink); transform: rotate(-1deg); }
.rest-scene { position: absolute; inset: 0; z-index: var(--z-flight); background: var(--ink); overflow: hidden; }
.rest-scene > .hub-pic { inset: 0; transform: scale(1.7); filter: brightness(0.6); container-type: size; }
.rest-scene > .hub-pic[data-to-the-cot="true"] { animation: to-the-cot calc(240ms * var(--pace)) var(--ease-out); }
@keyframes to-the-cot { from { transform: none; filter: none; } }
.falls-dark { position: absolute; inset: 0; animation: falls-dark calc(var(--falls) * var(--pace)) linear; }
@keyframes falls-dark { from { opacity: 0; } }
/* The night comes up under his pad and his deck: they are his, not the room's. */
.close-scene > .lamp-up { z-index: auto; }
/* A day off's night: its light sinks at its end, and the office comes out of that dark (Dawn.tsx). */
.night { animation: night calc(var(--turns) * var(--pace)) ease-in calc(var(--comes) * var(--pace)) both; }
@keyframes night { from, 55% { filter: none; } to { filter: brightness(0.6) saturate(0.85); } }
.night-heal { position: absolute; left: 0; right: 0; bottom: 6%; display: flex; justify-content: center; }
.heal-large { flex: 0 1 640px !important; padding: 12px 22px; background: var(--ink); color: var(--paper); border-radius: var(--radius); box-shadow: var(--shadow-hard); font-size: ${asText(34)}; }
.rest-scene .line { position: absolute; left: 50%; bottom: 10%; transform: translateX(-50%); background: var(--paper); color: var(--on-paper); font-family: var(--font-body); font-style: italic; font-size: var(--fs-lg); padding: 10px 18px; border: var(--stroke) solid var(--ink); max-width: 70%; display: flex; gap: 18px; align-items: center; }
`;
