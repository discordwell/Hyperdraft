// How a picture of the story comes over the page, in the opening (opening.tsx) and after it (scenes.tsx): it is the train
// window's next view, as heavy as a boxcar's door. It is slow to give, runs along its rail faster and faster, meets the post
// at its full pace and stands back off it by a finger; the one before it goes in one piece with it. touch.ts has it heard so.

/** Of the time it takes, the share after which it meets the post. */
export const MEETS = 0.84;
/** How far it comes back off the post, as a share of the page's width. */
const BACK = 0.35;

const way = (at: (share: number) => number, end: "from" | "to"): string => {
  const x = (share: number): string => `translate: ${at(share)}% 0`;
  const home = `${MEETS * 100}% { ${x(0)}; animation-timing-function: ease-out } ${(MEETS * 100 + 100) / 2}% { ${x(BACK)}; animation-timing-function: ease-in }`;
  return `from { ${x(100)}; animation-timing-function: cubic-bezier(.5, .02, .72, .62) } ${home}${end === "to" ? ` to { ${x(0)} }` : ""}`;
};
/** The one that comes and the one that goes, for an animation with no pace of its own (`linear`). */
export const LEAF_CSS = `@keyframes lt-pan-in { ${way((x) => x, "from")} } @keyframes lt-pan-out { ${way((x) => x - 100, "to")} }`;
