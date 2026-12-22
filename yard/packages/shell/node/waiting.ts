// What stands on a game's page until its script has come and drawn it: the game's name over a moving line, in the
// game's own colours. Until 2026-12-22 the page was empty all that time, and on a slow network the Beast's script took
// more than a minute to come. It stands inside the element the app draws into, so the app's first draw takes its place.

import type { IconInks } from "./icons.ts";

/** The element the app draws into, as a game's `index.html` writes it. */
const ROOT = '<div id="root"></div>';

const MARKS: Readonly<Record<string, string>> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const text = (s: string): string => s.replace(/[&<>"]/g, (c) => MARKS[c]!);

/** The waiting page's markup: whole in itself, for nothing else has loaded when it is read. */
export function waitingPage(title: string, inks: IconInks): string {
  const page = `position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px;padding:24px;background:${inks.ground};color:${inks.paper};font:700 clamp(28px,5vw,60px)/1.1 system-ui,sans-serif;text-align:center`;
  const line = "width:min(240px,60vw);height:4px;border-radius:2px;overflow:hidden;background:color-mix(in srgb,currentColor 25%,transparent)";
  const run = `display:block;width:40%;height:100%;border-radius:2px;background:${inks.hot};animation:yard-waiting 1.3s ease-in-out infinite alternate`;
  return `<style>@keyframes yard-waiting{to{transform:translateX(150%)}}@media (prefers-reduced-motion:reduce){[data-waiting] i{animation-duration:6s!important}}</style><div data-waiting role="status" aria-label="${text(title)} is loading" style="${page}"><span>${text(title)}</span><span style="${line}"><i style="${run}"></i></span></div>`;
}

/** A game's page with the waiting page in it. A page with no empty root is refused: the game would open on nothing. */
export function withWaitingPage(html: string, title: string, inks: IconInks): string {
  if (!html.includes(ROOT)) throw new Error(`the page has no ${ROOT} to put the waiting page in`);
  return html.replace(ROOT, () => `<div id="root">${waitingPage(title, inks)}</div>`);
}
