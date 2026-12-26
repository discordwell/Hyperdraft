// The very small copies of the comic's paintings, which stand softly in a panel until its painting is there: those of the intro on the first sheet, which comes with the reader, and the others on the second. The build packs them (the shell's
// `node/small.ts`) and reads this file by itself: nothing may be imported here.

type Size = readonly [sheet: number, tall: number, wide: number];
/** As `client/small.ts` has it: of two sisters NAME and NAME.a only the one that is shown. */
const HAND = (globalThis as { readonly process?: { readonly env?: Readonly<Record<string, string | undefined>> } }).process?.env?.["VITE_HOLDFAST_HAND"] ?? "now";
const copy = (name: string, all: ReadonlySet<string> = new Set()): Size | null => { const plain = name.replace(/\.a$/, ""); return name !== (HAND === "a" && all.has(`${plain}.a`) ? `${plain}.a` : plain) ? null : /^\d/.test(name) ? [0, 96, 3] : [1, 44, 3]; };
export default { from: "./art", copy };
