import { titleLetters } from "./letters.ts";

/** The shell's way to the rules and the plan, at the corner of a page with no quay: on the title from its first frame. */
export const cornerStyle = `.left-corner { display: flex; gap: 8px; }
:is([data-region="page-rules"], .left-corner) button { text-transform: lowercase; font-size: 19px; min-height: 44px; padding: 0 22px; }
[data-region="sound"] button { width: 62px; height: 44px !important; margin-top: 8px; }
:is([data-region="page-rules"], .left-corner) button::first-letter { text-transform: uppercase; }`;

// The title over the harbour (pages/title.tsx): the moon's half of the picture is left alone; the name and the ways to
// begin stand in the dark half, the one to press first lit. The words' case is set here as in skin/pages.ts, for the title stands
// before the script that adds those rules has come (packages/shell/src/app/early.ts).
export const harbourStyle = `
${titleLetters}
.title-shade { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(90deg, #040a1cf2, #071326c4 30%, transparent 58%), linear-gradient(0deg, #04061799, transparent 30%); }
.title-side { position: absolute; left: max(26px, calc(118 * var(--u))); top: 0; bottom: 0; width: max(240px, 36%); display: flex; flex-direction: column; justify-content: center; align-items: flex-start; gap: max(12px, calc(44 * var(--u))); padding-bottom: calc(40 * var(--u)); }
/* After another page it comes once that one's own line is gone (turning.ts). */
.harbour[data-going] .title-side { opacity: 0; pointer-events: none; transition: opacity 260ms ease-out; }
.harbour[data-follows] .title-side { animation: title-follows 300ms ease-out 130ms both; }
@keyframes title-follows { from { opacity: 0; } }
.harbour .name { text-transform: none; font-family: "Title letters", var(--font-display); font-size: max(46px, calc(122 * var(--u))); line-height: 1; letter-spacing: -0.01em; color: #eaf3f6; text-shadow: 0 0 calc(50 * var(--u)) #7fb6be55; }
.harbour .name span { color: #ffd489; text-shadow: 0 0 calc(34 * var(--u)) #ffb94fb0, 0 0 calc(90 * var(--u)) #ff9c3a66; }
/* Over the name, taking no room of its own, so nothing under it stands elsewhere for it. */
.harbour .first-words { position: relative; top: -7px; height: 0; margin: 0 0 calc(-1 * max(12px, calc(44 * var(--u)))) calc(6 * var(--u)); display: flex; align-items: flex-end; white-space: nowrap; color: #cfdee6; font-size: max(17px, calc(27 * var(--u))); }
.harbour nav { --wide: max(334px, calc(470 * var(--u))); display: flex; flex-direction: column; align-items: flex-start; gap: max(8px, calc(15 * var(--u))); }
.harbour nav button { text-transform: none; font-family: "Title letters", var(--font-display); letter-spacing: 0.005em; min-height: max(44px, calc(56 * var(--u))); padding: 0 max(20px, calc(32 * var(--u))); font-size: max(18px, calc(27 * var(--u))); }
/* With a run saved, going on with it stands over the three boards and is larger than they are. */
.harbour nav > .onward { min-width: var(--wide); min-height: max(54px, calc(92 * var(--u))); margin-bottom: calc(10 * var(--u)); padding: 0 max(24px, calc(42 * var(--u))); font-size: max(22px, calc(40 * var(--u))); }
/* What a run is chosen by: three boards of one size, a ship's window at the head of each (starts.ts). The one that asks says so inside itself. */
.harbour .starts { display: flex; flex-direction: column; align-items: flex-start; gap: max(5px, calc(14 * var(--u))); margin-left: calc(12 * var(--u)); }
.harbour nav .starts button { position: relative; box-sizing: border-box; display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: calc(3 * var(--u)); width: calc(var(--wide) - 12 * var(--u)); height: max(46px, calc(94 * var(--u))); min-height: 0; margin: 0; padding: 0 max(16px, calc(30 * var(--u))) max(3px, calc(5 * var(--u))) calc(var(--port) - 2px); font-size: max(19px, calc(33 * var(--u))); line-height: 1; text-align: left; --port: max(56px, calc(92 * var(--u))); }
.harbour .starts img { position: absolute; left: max(-8px, calc(-16 * var(--u))); top: 50%; width: max(50px, calc(90 * var(--u))); aspect-ratio: 1; translate: 0 -53%; filter: drop-shadow(0 3px 5px #02040cb0); }
.harbour nav .starts button[data-asking]:not(:active) { filter: none; translate: none; }
.harbour .starts small { font-family: var(--font-body); font-weight: 500; font-size: max(13px, calc(17 * var(--u))); line-height: 1.2; letter-spacing: 0; text-wrap: balance; }
/* While it asks, the question has the whole board, and its window says which it is. */
.harbour .starts [data-asking] .start-word { display: none; }
.harbour .starts [data-asking] small { font-size: max(13px, calc(21 * var(--u))); }
[data-form="phone"] .harbour .title-side { gap: 9px; padding-bottom: 6px; }
.harbour .asides { display: flex; gap: max(8px, calc(12 * var(--u))); margin-top: calc(6 * var(--u)); }
.harbour nav .asides button { min-height: max(40px, calc(46 * var(--u))); padding: 0 max(14px, calc(22 * var(--u))); font-size: max(16px, calc(21 * var(--u))); }
/* Where the run stands is said inside the board's rim. */
.harbour nav button:has([data-region="goes-on"]) { padding-top: max(7px, calc(9 * var(--u))); padding-bottom: max(12px, calc(16 * var(--u))); line-height: 1.1; }
.harbour .before { display: grid; justify-items: start; gap: max(4px, calc(10 * var(--u))); min-height: calc(60 * var(--u)); color: #a9c3d0; font-size: max(14px, calc(20 * var(--u))); }
body [data-loading] i { background: #ffcf78 !important; }
${cornerStyle}`;

/** The sea in a picture, with Pip hovering over it, until the sea itself is drawn: the title's, and the page a run is set out from (pages/title.tsx). */
export const stillStyle = `
.title-still { position: absolute; inset: 0; transition: opacity 400ms ease-in-out, visibility 400ms; }
.title-still[data-gone] { opacity: 0; visibility: hidden; }
.title-still img { position: absolute; }
.title-still .title-sky { inset: 0; width: 100%; height: 100%; object-fit: cover; }
/* Pip hovers as over the sea itself: as high, as fast and with the same lean (skin/show.ts, skin/pip.ts). */
.title-still:not([data-held]) .title-pip { animation: title-hovers 1745ms infinite; }
@keyframes title-hovers {
  0% { translate: 0 0; rotate: 0deg; animation-timing-function: cubic-bezier(0.61, 1, 0.88, 1); }
  25% { translate: 0 -1.75%; rotate: 1.26deg; animation-timing-function: cubic-bezier(0.37, 0, 0.63, 1); }
  75% { translate: 0 1.75%; rotate: -1.26deg; animation-timing-function: cubic-bezier(0.12, 0, 0.39, 0); }
  100% { translate: 0 0; rotate: 0deg; }
}
`;
