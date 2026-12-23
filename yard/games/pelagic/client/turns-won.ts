// How the hunt gives way to the page of the one that was beaten, and what she did not take goes (turns.ts has every other
// turn). The hunt is four things as it goes: those in the water, who are carried by as she swims over to where the hunter
// lies, until he lies where the next page has him, as large as he is there; the water behind them, which is further off, so
// it only comes nearer, and gives way to that page's own once he is there; the hand, which goes down out of sight; and the
// bar, which stands. The next page is under all of it from the first moment, so no edge of the hunt's has nothing behind it.

import type { Lies } from "./beaten-at.ts";

/** A rule for every turn of one move (turns.ts `each`). */
type Each = (move: "won" | "next" | "out", part: string, css: string) => string;

/** What is carried by: the canvas of those in the water, and their plates. */
const THOSE = ["stage", "water"] as const;
const SEA = "pelagic-sea";
const BAR = "pelagic-bar";
/** Of what lies on the page of a hunt that is won, each by its place in the row. */
const LEFT = [1, 2, 3, 4, 5, 6] as const;
/** The keepsakes alone on the way to the cards: a name is a picture of the page that goes, and the cards that come are none. */
const row = (move: "next" | "out", i: number): string => ` [data-region="reward"] :is([data-region="options"]${move === "out" ? ',[data-zone="reward"]' : ""})>:nth-child(${i})`;

/** What lies in the water over all of it (blood, the dark) has no edge either as it is carried by: its side and its foot go soft, past where he lies. */
const EDGES = "linear-gradient(to right,#000 94%,#0000),linear-gradient(to bottom,#000 96%,#0000)";

/** Its foot goes soft before the hand under it has gone, and then all of it goes. */
const SOFT = "linear-gradient(to bottom,#000 50%,#0000 64%)";

export const wonSheet = (each: Each): readonly string[] => [
  "@keyframes pelagic-won-by{70%,to{translate:var(--won-x) var(--won-y);scale:var(--won-k)}}",
  "@keyframes pelagic-won-nears{70%,to{scale:1.6}}",
  "@keyframes pelagic-won-comes{from{translate:3% 3%;scale:1.12}}",
  "@keyframes pelagic-won-those{66%{opacity:1}92%,to{opacity:0}}",
  "@keyframes pelagic-won-sea{40%{opacity:1}80%,to{opacity:0}}",
  "@keyframes pelagic-won-softens{from{mask-position:0 0}to{mask-position:0 30%}}",
  "@keyframes pelagic-won-edges{from{mask-position:0 0,0 0}to{mask-position:100% 0,0 100%}}",
  "@keyframes pelagic-won-sinks{to{translate:0 calc(100% - var(--won-hand))}}",
  each("won", ' [data-region="stage"] [data-cinema="fight"]', `view-transition-name:${SEA}`),
  each("won", `::view-transition-group(${SEA})`, "z-index:-1"),
  each("won", `::view-transition-old(${SEA})`, `transform-origin:100% 100%;mask-image:${SOFT};mask-size:100% 200%;animation:pelagic-won-nears var(--turn-ms) cubic-bezier(.45,.05,.2,1) both,pelagic-won-sea var(--turn-ms) linear both,pelagic-won-softens calc(.4*var(--turn-ms)) linear both`),
  ...THOSE.flatMap((x) => [
    each("won", `:has([data-region="fight"]) [data-region="${x}"]`, `view-transition-name:pelagic-${x}`),
    each("won", `::view-transition-old(pelagic-${x})`, `transform-origin:var(--won-at);mask-image:${EDGES};mask-size:130% 100%,100% 130%;mask-composite:intersect;animation:pelagic-won-by var(--turn-ms) cubic-bezier(.45,.05,.2,1) both,pelagic-won-those var(--turn-ms) linear both,pelagic-won-edges calc(.2*var(--turn-ms)) linear both`),
  ]),
  each("won", ':has([data-region="fight"]) [data-region="run-bar"]', `view-transition-name:${BAR}`),
  each("won", `::view-transition-group(${BAR})`, "z-index:1"),
  each("won", `::view-transition-old(${BAR})`, "animation:pelagic-goes var(--turn-ms) linear both"),
  each("won", "::view-transition-old(root)", "clip-path:inset(var(--won-hand) 0 0 0);animation:pelagic-won-sinks calc(.6*var(--turn-ms)) cubic-bezier(.5,0,.9,.6) both"),
  each("won", ' [data-region="lain"]', "animation:pelagic-won-comes var(--turn-ms) cubic-bezier(.2,.6,.2,1) both"),
  // What she leaves lies down in the sand again, one after another; the picture behind the next choice is the same one.
  "@keyframes pelagic-left{30%{translate:0 -10px}to{translate:0 34vh;rotate:var(--left-turn,5deg);scale:.8;opacity:0}}",
  ...(["next", "out"] as const).flatMap((move) =>
    LEFT.flatMap((i) => [
      each(move, row(move, i), `view-transition-name:pelagic-left-${i}`),
      each(move, `::view-transition-group(pelagic-left-${i})`, "z-index:1"),
      each(move, `::view-transition-old(pelagic-left-${i})`, `--left-turn:${i % 2 ? -6 : 5}deg;animation:pelagic-left calc(var(--turn-ms) - ${20 * i}ms) ${15 * i}ms cubic-bezier(.4,0,.8,.5) both`),
    ]),
  ),
  each("next", "::view-transition-old(root)", "animation:pelagic-goes calc(.6*var(--turn-ms)) linear both"),
];

/** Where the one that is beaten is: in the hunt's water, all of it 1 by 1, and in a window of the next page. */
type Went = { readonly now: () => Lies; readonly then: (w: number, h: number) => Lies };
let went: Went | null = null;
/** Said by the hunt's water as he goes down (board/scene.ts `felled`). */
export const goesDown = (x: Went): void => void (went = x);

/** Says to the sheet how far it is from the one to the other, how much nearer, and where the hand begins. */
export function wonTurn(): void {
  if (typeof document === "undefined") return;
  const water = document.querySelector('[data-region="fight"] [data-region="water"]')?.getBoundingClientRect();
  const hand = document.querySelector('[data-region="fight"] [data-region="band"]')?.getBoundingClientRect();
  const app = document.querySelector('[data-region="app"]')?.getBoundingClientRect();
  if (water === undefined || app === undefined) return;
  const from = went?.now() ?? { x: 0.84, y: 0.86, long: 0.18 };
  const to = went?.then(app.width, app.bottom - water.top) ?? { x: 0.52 * app.width, y: 0.4 * app.height, long: 0.25 * app.width };
  went = null;
  const root = document.documentElement.style;
  const px = (n: number): string => `${Math.round(n)}px`;
  root.setProperty("--won-at", `${px(from.x * water.width)} ${px(from.y * water.height)}`);
  root.setProperty("--won-x", px(app.left + to.x - water.left - from.x * water.width));
  root.setProperty("--won-y", px(to.y - from.y * water.height));
  root.setProperty("--won-k", String(Math.max(1, Math.min(2.2, to.long / (from.long * water.width)))));
  root.setProperty("--won-hand", px(hand?.top ?? app.bottom));
}
