// How a hunt that is won gives way to the page after it, and what goes from there. That page is the hunt's own water
// (stilled.tsx), so nothing of it moves: the hunt's hand goes down out of sight, and what else stood round the water is
// gone. What she did not take of keepsakes lies down in the sand; of those who would come along the cards go down in it,
// and they themselves turn round and swim home.

/** A rule for every turn of one move (turns.ts `each`). */
type Each = (move: "won" | "next" | "out", part: string, css: string) => string;

/** Of what lies or stands in a row on the page of a hunt that is won, each by its place in it. */
const LEFT = [1, 2, 3, 4, 5, 6] as const;
/** The keepsakes alone on the way to the cards: a name is a picture of the page that goes, and the cards that come are none. */
const row = (move: "next" | "out", i: number): string => ` [data-region="reward"] :is([data-region="options"]${move === "out" ? ',[data-zone="reward"]' : ""})>:nth-child(${i})`;

export const wonSheet = (each: Each): readonly string[] => [
  "@keyframes pelagic-hand-sinks{to{translate:0 70%;opacity:0}}",
  each("won", ' [data-region="fight"] [data-region="hand"]', "view-transition-name:pelagic-hand"),
  each("won", "::view-transition-old(pelagic-hand)", "animation:pelagic-hand-sinks var(--turn-ms) cubic-bezier(.5,0,.9,.6) both"),
  each("won", "::view-transition-old(root)", "animation:pelagic-goes calc(.5*var(--turn-ms)) linear both"),
  // What she leaves lies down in the sand again, one after another; the water behind the next choice is the same one.
  "@keyframes pelagic-left{30%{translate:0 -10px}to{translate:0 34vh;rotate:var(--left-turn,5deg);scale:.8;opacity:0}}",
  "@keyframes pelagic-homeward{0%{animation-timing-function:ease-out}22%{translate:10px -4px;scale:-1 1;animation-timing-function:cubic-bezier(.5,0,.8,.6)}70%{opacity:1}to{translate:34vw -16vh;scale:-.6 .6;opacity:0}}",
  ...(["next", "out"] as const).flatMap((move) =>
    LEFT.flatMap((i) => [
      each(move, row(move, i), `view-transition-name:pelagic-left-${i}`),
      each(move, `::view-transition-group(pelagic-left-${i})`, "z-index:1"),
      each(move, `::view-transition-old(pelagic-left-${i})`, `--left-turn:${i % 2 ? -6 : 5}deg;animation:pelagic-left calc(var(--turn-ms) - ${20 * i}ms) ${15 * i}ms cubic-bezier(.4,0,.8,.5) both`),
    ]),
  ),
  ...LEFT.flatMap((i) => [
    each("out", `${row("out", i)} [data-animal]:not([data-away])`, `view-transition-name:pelagic-homeward-${i}`),
    each("out", `::view-transition-group(pelagic-homeward-${i})`, "z-index:2"),
    each("out", `::view-transition-old(pelagic-homeward-${i})`, `animation:pelagic-homeward calc(var(--turn-ms) - ${20 * i}ms) ${15 * i}ms both`),
  ]),
  each("next", "::view-transition-old(root)", "animation:pelagic-goes calc(.6*var(--turn-ms)) linear both"),
];
