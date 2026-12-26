// What the whole game is dressed in: `plum`, the look before, or `ink`, a drawn and washed comic (asked for so by the owner, 2026-12-26).
// This one word sets it; `?dress=ink` or `?dress=plum` in the address shows the other, and a build may set it (VITE_HOLDFAST_DRESS=ink).
// All that the ink dress is lies in client/ink/ and is asked for by `inked`. When the old one goes: every `inked` is true, and what
// `cloth.ts` and `pen.ts` say of the old colours is written into the sheets once, by `cloth.ts` itself.

const OWN: string = import.meta.env?.VITE_HOLDFAST_DRESS ?? "plum";
export const inked: boolean = (new URLSearchParams(globalThis.location?.search ?? "").get("dress") ?? OWN) === "ink";
if (inked && typeof document !== "undefined" && "documentElement" in document) document.documentElement.dataset["dress"] = "ink";
