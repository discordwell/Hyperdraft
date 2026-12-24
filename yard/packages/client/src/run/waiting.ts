// The title as the page opens on it, before any script has come (vite.config.ts puts it into the built page): the night as a
// blur, the dark, the name where the title sets it and, where its first choice will stand, a bar with a light going over
// it. The title is then drawn over it and nothing moves. The same page opens a run in the save and says nothing of either.

import { COVER_WIDE, TITLE_AUGIE, TITLE_SHAPE } from "../shared/layout/title-picture.ts";
import { phoneTitleMenu, TITLE_PHONE } from "../shared/layout/run-phone.ts";
import { skin } from "../shared/theme/skin.ts";
import { FIRST, frontCss, shade } from "./front.ts";
import { TITLE_TINY } from "./title-still.gen.ts";

const name = skin.title.name;
const light = skin.color.acts[1].spot;
/** How far over the page's foot the lit choice of a first visit stands, the tutorial: over the small row at a desk, on a phone over that and the line on recording. */
const FIRST_UP = 109;
const PHONE_UP = TITLE_PHONE.pad + phoneTitleMenu(2) + TITLE_PHONE.gap;
/** The title's picture as `titlePicture` lays it at a desk, its place across taken from the page's middle: a blur this soft shows no more. */
const wide = `max(100vw, ${TITLE_SHAPE * 100}vh)`;

const css = `
[data-loading-page] { position: fixed; inset: 0; overflow: hidden; background: ${skin.title.cover.slice(0, 7)} url(${TITLE_TINY}) ${TITLE_AUGIE.x * 100 - 40}% 60% / ${wide} auto no-repeat; color: ${skin.color.paper}; --u: max(0.66px, min(calc(100vw / 1665), calc(100vh / 900))); }
${frontCss((n) => `calc(${n} * var(--u))`)}
.front-name h1 { margin-top: 0; margin-bottom: 0; font-family: "League Gothic", Impact, sans-serif; font-weight: 400; letter-spacing: ${skin.trackDisplay}; text-transform: uppercase; }
.front-name { padding-top: calc(48 * var(--u)); }
[data-loading] { position: absolute; left: calc(64 * var(--u)); bottom: calc(${FIRST_UP} * var(--u)); width: calc(${FIRST.wide} * var(--u)); height: calc(${FIRST.high} * var(--u)); overflow: hidden; background: color-mix(in srgb, ${light} 16%, transparent); }
[data-loading] i { display: block; width: 40%; height: 100%; background: color-mix(in srgb, ${light} 34%, transparent); animation: waits 1.3s ease-in-out infinite alternate; }
@keyframes waits { to { transform: translateX(150%); } }
@media (prefers-reduced-motion: reduce) { [data-loading] i { animation-duration: 6s; } }
@media (max-width: 1023px), (max-height: 699px) {
  .front-shade { inset: 0 auto 0 0; width: ${COVER_WIDE}; background: ${skin.title.cover} !important; }
  .front-name { left: ${TITLE_PHONE.side}px; top: ${TITLE_PHONE.pad + TITLE_PHONE.kicker + TITLE_PHONE.between}px; padding: 0; }
  .front-name h1 { margin: 0; font-size: calc((${COVER_WIDE} - ${2 * TITLE_PHONE.side}px) / ${skin.title.nameEm}); line-height: 0.9; white-space: nowrap; }
  .front-name h1 span { display: inline; }
  [data-loading] { left: ${TITLE_PHONE.side}px; bottom: ${PHONE_UP}px; width: calc(${COVER_WIDE} - ${2 * TITLE_PHONE.side}px); max-width: 400px; height: ${TITLE_PHONE.row}px; }
}`;

export const titleWaits = `<div data-loading-page="" role="status" aria-label="${name} is loading"><style>${css}</style><div class="front-shade" style="background:${shade}"></div><div class="front-name"><h1>${name.split(" ").map((w) => `<span>${w} </span>`).join("")}</h1></div><span data-loading=""><i></i></span></div>`;
