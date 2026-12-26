// The files the build carries. In a checkout every picture, relief and sound is asked for by its own address in public/,
// and the table here is empty. In a build each file goes in under a name that carries its content's hash (scripts/
// carry.ts), which the site's server lets a browser keep for a year, so a second visit asks for none of them. What
// exists is known from the table, and nothing is asked of the server first.

/** Each file's hash by its address in public/: the opening's files (known.ts), then every file (rest.ts). */
export const HASHES: Record<string, string> = {};
/** The sounds' index, which the build writes in here, or null where the page has to fetch it. */
export const SOUNDS: unknown = null;

const NAMED = /^(.*?)(?:-[0-9a-f]{8})?\.(\w+)$/;

/** Where this script came from. A build's scripts lie among its files, and those need not lie at the page's own address, which so says nothing of where they are. */
const HERE = import.meta.url;

/** The address to ask for the file that public/ has at `path`. */
export function fileAt(path: string): string {
  const hash = HASHES[path];
  return hash === undefined ? path : new URL(`../${hashed(path, hash)}`, HERE).href;
}

/** Whether there is a file to ask for at `path`: a build knows, a checkout has to ask. */
export const carries = (path: string): boolean => HASHES[path] !== undefined || Object.keys(HASHES).length === 0;

/** Where in the build's folder the file of `path` lies: beside the scripts. */
export const hashed = (path: string, hash: string): string => `assets/${path.replace(/\.(\w+)$/, `-${hash}.$1`)}`;

/** A file's name without its folder, its hash and its ending: "card.jab". */
export const nameOf = (url: string): string => NAMED.exec(url.slice(url.lastIndexOf("/") + 1))?.[1] ?? "";

/**
 * The small copies (small-copy.ts): the largest window each kind's fills, in the screen's own pixels, and what its name adds to its
 * painting's. A place he comes to between two fights, and a thing on his desk, stand in theirs until the painting is here.
 */
export const SMALL = { card: { w: 320, h: 160 }, bust: { w: 160, h: 160 }, place: { w: 1024, h: 576 }, prop: { w: 240, h: 240 } } as const;
/** Whose window a painting's small copy fills, by its file's name; null for one that has none. */
export const smallOf = (stem: string): { readonly w: number; readonly h: number } | null =>
  stem.startsWith("card.") ? SMALL.card : stem.startsWith("bust.") ? SMALL.bust : /^office\.prop\./.test(stem) ? SMALL.prop : /^(?:map|shop|duty|dayoff)\.|^office\.(?:base$|window\.)/.test(stem) ? SMALL.place : null;
export const SMALL_NAME = "small";
/** The face alone of a figure that has no bust (small-copy.ts): this many pixels a side, twice the face's disc across, and what its name adds. */
export const FACE_SIDE = 192;
export const FACE_NAME = "face";
