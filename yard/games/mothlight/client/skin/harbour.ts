import { titleLetters } from "./letters.ts";

/** The shell's way to the rules and the plan, at the corner of a page with no quay: on the title from its first frame. */
export const cornerStyle = `.left-corner { display: flex; gap: 8px; }
:is([data-region="page-rules"], .left-corner) button { text-transform: lowercase; font-size: 19px; min-height: 44px; padding: 0 20px; border-radius: 999px; background: rgba(7, 13, 34, 0.5); border-color: rgba(214, 236, 246, 0.3); }
:is([data-region="page-rules"], .left-corner) button::first-letter { text-transform: uppercase; }
[data-region="page-rules"] button:hover { border-color: rgb(255, 207, 120); color: rgb(255, 207, 120); }`;

// The title over the harbour (pages/title.tsx): the moon's half of the picture is left alone; the name and its three ways
// on stand in the dark half, the first of them lit. The words' case is set here as in skin/pages.ts, for the title stands
// before the script that adds those rules has come (packages/shell/src/app/early.ts).
export const harbourStyle = `
${titleLetters}
.title-shade { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(90deg, #040a1cf2, #071326c4 30%, transparent 58%), linear-gradient(0deg, #04061799, transparent 30%); }
.title-side { position: absolute; left: max(26px, calc(118 * var(--u))); top: 0; bottom: 0; width: max(240px, 36%); display: flex; flex-direction: column; justify-content: center; align-items: flex-start; gap: max(12px, calc(44 * var(--u))); padding-bottom: calc(40 * var(--u)); }
/* After another page it comes once that one's own line is gone (turning.ts). */
.harbour[data-follows] .title-side { animation: title-follows 300ms ease-out 130ms both; }
@keyframes title-follows { from { opacity: 0; } }
.harbour .name { text-transform: none; font-family: "Title letters", var(--font-display); font-size: max(46px, calc(122 * var(--u))); line-height: 1; letter-spacing: -0.01em; color: #eaf3f6; text-shadow: 0 0 calc(50 * var(--u)) #7fb6be55; }
.harbour .name span { color: #ffd489; text-shadow: 0 0 calc(34 * var(--u)) #ffb94fb0, 0 0 calc(90 * var(--u)) #ff9c3a66; }
/* Over the name, taking no room of its own, so nothing under it stands elsewhere for it. */
.harbour .first-words { position: relative; top: -7px; height: 0; margin: 0 0 calc(-1 * max(12px, calc(44 * var(--u)))) calc(6 * var(--u)); display: flex; align-items: flex-end; white-space: nowrap; color: #cfdee6; font-size: max(17px, calc(27 * var(--u))); }
.harbour nav { display: flex; flex-direction: column; align-items: flex-start; gap: max(2px, calc(8 * var(--u))); margin-left: calc(-22 * var(--u)); }
.harbour nav button { text-transform: none; font-family: "Title letters", var(--font-display); letter-spacing: 0.005em; min-height: max(44px, calc(56 * var(--u))); padding: 0 calc(24 * var(--u)); border: none; border-radius: 999px; background: none; color: #cfdee6; font-size: max(18px, calc(29 * var(--u))); transition: color 140ms, background 140ms, opacity 140ms; }
.harbour nav button.first { background: #ffcf78; color: #1a1c33; margin: 0 0 calc(8 * var(--u)) calc(22 * var(--u)); padding: 0 max(20px, calc(38 * var(--u))); box-shadow: 0 0 calc(40 * var(--u)) #ffb94f4d; }
.harbour nav button:not(.first):hover { color: #ffd489; }
.harbour .before { display: grid; justify-items: start; gap: max(4px, calc(10 * var(--u))); min-height: calc(60 * var(--u)); color: #a9c3d0; font-size: max(14px, calc(20 * var(--u))); }
.harbour nav button.first:hover { background: #ffe0a4; }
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
