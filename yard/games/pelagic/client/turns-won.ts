// How the hunt gives way to the page of the one that was beaten, and what she did not take goes (turns.ts has every other
// turn). The hunt's water, the hand under it and the bar are three things: the water goes by as she swims over to where the
// hunter lies, the next page's own picture going the same way under it, so that he is one body throughout; the hand goes
// down out of sight; the bar stands.

/** A rule for every turn of one move (turns.ts `each`). */
type Each = (move: "won" | "next" | "out", part: string, css: string) => string;

const WATER = ["stage", "water"] as const;
const BAR = "pelagic-bar";
/** Of what lies on the page of a hunt that is won, each by its place in the row. */
const LEFT = [1, 2, 3, 4, 5, 6] as const;
/** The keepsakes alone on the way to the cards: a name is a picture of the page that goes, and the cards that come are none. */
const row = (move: "next" | "out", i: number): string => ` [data-region="reward"] :is([data-region="options"]${move === "out" ? ',[data-zone="reward"]' : ""})>:nth-child(${i})`;

/** Where the hunter lies in the hunt's water, and on its own page: each a part of the window it is in, across and down. */
const LIES = { hunt: { x: 0.845, y: 0.89 }, page: { x: 0.515, y: 0.36 } } as const;

export const wonSheet = (each: Each): readonly string[] => [
  // Both go the same way at the same time, the new one from so near that it covers whatever the old one uncovers.
  "@keyframes pelagic-won-by{to{translate:var(--won-x) var(--won-y);scale:1.25}}",
  "@keyframes pelagic-won-comes{from{translate:calc(-1*var(--won-x)) calc(-1*var(--won-y));scale:1.66}}",
  "@keyframes pelagic-won-goes{32%{opacity:1}72%,to{opacity:0}}",
  // The edges that come into sight as it goes by are soft.
  "@keyframes pelagic-won-softens{from{mask-position:0 0,0 0}to{mask-position:46% 0,0 46%}}",
  "@keyframes pelagic-won-sinks{to{translate:0 calc(100% - var(--won-hand))}}",
  ...WATER.flatMap((x) => [
    each("won", `:has([data-region="fight"]) [data-region="${x}"]`, `view-transition-name:pelagic-${x}`),
    each("won", `::view-transition-old(pelagic-${x})`, `transform-origin:${100 * LIES.hunt.x}% ${100 * LIES.hunt.y}%;mask-image:linear-gradient(to right,#000 62.5%,#0000 82%),linear-gradient(to bottom,#000 62.5%,#0000 82%);mask-size:160% 100%,100% 160%;mask-composite:intersect;animation:pelagic-won-by var(--turn-ms) cubic-bezier(.45,.05,.2,1) both,pelagic-won-goes var(--turn-ms) linear both,pelagic-won-softens calc(.36*var(--turn-ms)) ease-out both`),
  ]),
  each("won", ':has([data-region="fight"]) [data-region="run-bar"]', `view-transition-name:${BAR}`),
  each("won", `::view-transition-group(${BAR})`, "z-index:1"),
  each("won", `::view-transition-old(${BAR})`, "animation:pelagic-goes var(--turn-ms) linear both"),
  each("won", "::view-transition-old(root)", "clip-path:inset(var(--won-hand) 0 0 0);animation:pelagic-won-sinks calc(.7*var(--turn-ms)) cubic-bezier(.5,0,.9,.6) both"),
  each("won", ' [data-region="lain"]', `transform-origin:${100 * LIES.page.x}% ${100 * LIES.page.y}%;animation:pelagic-won-comes var(--turn-ms) cubic-bezier(.45,.05,.2,1) both`),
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

/** Says to the sheet how far it is from the one to the other, and where the hand begins. */
export function wonTurn(): void {
  if (typeof document === "undefined") return;
  const water = document.querySelector('[data-region="fight"] [data-region="water"]')?.getBoundingClientRect();
  const hand = document.querySelector('[data-region="fight"] [data-region="band"]')?.getBoundingClientRect();
  const app = document.querySelector('[data-region="app"]')?.getBoundingClientRect();
  if (water === undefined || app === undefined) return;
  const root = document.documentElement.style;
  const px = (n: number): string => `${Math.round(n)}px`;
  root.setProperty("--won-x", px(app.left + LIES.page.x * app.width - water.left - LIES.hunt.x * water.width));
  root.setProperty("--won-y", px(water.top + LIES.page.y * (app.bottom - water.top) - water.top - LIES.hunt.y * water.height));
  root.setProperty("--won-hand", px(hand?.top ?? app.bottom));
}
