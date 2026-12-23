// How one page of Delve! gives way to the next (2026-12-23, as asked: "how one page becomes the next", in its own hand: "she
// steps on, the hill moves past"). The shell keeps a picture of the page that goes over the one that comes (packages/shell/
// src/app/turn.ts) and this is how the picture goes: at a stop of the map it is walked into, about that stop (walk.tsx says
// where it is in the window), and a reward or a stall she goes straight on from into a fight about its way out; as a run starts, about the mine's door; back to the map the place goes into the room it was dug
// in, where she stands; and anywhere else it fades.

/** What lies over a page, by its name, and is no page: the shell's own short fade is right for it. */
const OVER = /^(intro|over:|drawer:)/;
const HOME = new Set(["title", "newRun"]);
/**
 * What she walks on from straight into a fight, with no map between (2026-12-23, as asked: "from a reward or the stall
 * straight into a fight the three steps of the map are heard and the picture closes in as it does from the map").
 */
export const walksOn = (from: string, to: string): boolean => to === "fight" && /^(reward|service)\b/.test(from);

/** How long a page closes in on where she goes, ms at Normal. */
export const TURN_IN = 400;

/** How long each turn takes, ms at Normal; undefined for the shell's own. */
export function turn(from: string, to: string): { readonly ms: number } | undefined {
  if (OVER.test(from) || OVER.test(to)) return undefined;
  if (HOME.has(from) && HOME.has(to)) return { ms: 160 };
  if (from === "newRun") return { ms: 480 };
  if (from === "run" || walksOn(from, to)) return { ms: TURN_IN };
  // The run's end comes slowly off the stage it ended on (2026-12-23, as asked: "the turn has a breath before it").
  if (from === "fight" && to === "ending") return { ms: 560 };
  return to === "run" ? { ms: 380 } : undefined;
}

const PAGE = (end: "from" | "to"): string => ["intro", "title", "newRun"].map((p) => `:not([data-turn-${end}="${p}"])`).join("") + ["over:", "drawer:"].map((p) => `:not([data-turn-${end}^="${p}"])`).join("");
const OLD = "::view-transition-old(root)";

export const TURN_CSS = `
@keyframes delve-turn-into { 0% { transform: none; opacity: 1; } 45% { opacity: 1; } 100% { transform: scale(2.1); opacity: 0; } }
@keyframes delve-turn-off { from { transform: none; opacity: 1; } 55% { opacity: 1; } to { transform: scale(0.1); opacity: 0; } }
html[data-turn-from="run"]${PAGE("to")}${OLD} { transform-origin: var(--stop-x, 50%) var(--stop-y, 50%); animation: delve-turn-into var(--turn-ms) cubic-bezier(0.5, 0, 0.8, 0.6) both; }
html:is([data-turn-from^="reward"], [data-turn-from^="service"])[data-turn-to="fight"]${OLD} { transform-origin: var(--on-x, 50%) var(--on-y, 50%); animation: delve-turn-into var(--turn-ms) cubic-bezier(0.5, 0, 0.8, 0.6) both; }
html[data-turn-from^="service"] { --on-x: 57% !important; --on-y: 40% !important; }
html[data-turn-from="newRun"]${PAGE("to")}${OLD} { transform-origin: 74% 46%; animation: delve-turn-into var(--turn-ms) cubic-bezier(0.5, 0, 0.8, 0.6) both; }
html[data-turn-to="run"]${PAGE("from")}${OLD} { transform-origin: var(--here-x, 50%) var(--here-y, 24%); animation: delve-turn-off var(--turn-ms) cubic-bezier(0.45, 0, 0.35, 1) both; }
`;
