// What the whole game is dressed in: `ink`, a drawn and washed comic (asked for so by the owner, 2026-12-26), or `plum`, the look before.
// This one word sets it; `?dress=plum` in the address shows the look before, and a build may set it (VITE_HOLDFAST_DRESS=plum).
// All that the ink dress is lies in client/ink/ and is asked for by `inked`. When the old one goes: every `inked` is true, and what
// `cloth.ts` and `pen.ts` say of the old colours is written into the sheets once, by `cloth.ts` itself.

const OWN: string = import.meta.env?.VITE_HOLDFAST_DRESS ?? "ink";
export const inked: boolean = (new URLSearchParams(globalThis.location?.search ?? "").get("dress") ?? OWN) === "ink";
/** Whether she has her new body in the ink dress. Off: the owner did not want the ribs of the first one ("reads too much like whale bones", 2026-12-26); whoever puts in the next one turns this on, and everything that goes by her shape follows: her places, where she stands, the title. */
export const newBody: boolean = inked;
/**
 * The hand the ink dress is drawn in: "a" is Style A, the first of the three that were shown at the start: one thin even line round everything, flat colour, no hatching (chosen by the owner, 2026-12-26: "that was intended as a yes for style A").
 * Where a picture NAME has a sister NAME.a, that is taken. `?hand=now` in the address shows the hand before it, for comparing, and a build may set it (VITE_HOLDFAST_HAND). It stands in client/small.ts and client/comic/small.ts too, which the build reads outside the page.
 */
const HAND = "a";
export const styleA: boolean = inked && (new URLSearchParams(globalThis.location?.search ?? "").get("hand") ?? import.meta.env?.VITE_HOLDFAST_HAND ?? HAND) === "a";
if (styleA && typeof document !== "undefined" && "documentElement" in document) document.documentElement.dataset["hand"] = "a";
if (inked && typeof document !== "undefined" && "documentElement" in document) document.documentElement.dataset["dress"] = "ink";
