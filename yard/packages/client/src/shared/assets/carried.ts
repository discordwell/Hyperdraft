// The files the build carries. In a checkout every picture, relief and sound is asked for by its own address in public/,
// and the table here is empty. In a build each file goes in under a name that carries its content's hash (scripts/
// carry.ts), which the site's server lets a browser keep for a year, so a second visit asks for none of them. What
// exists is known from the table, and nothing is asked of the server first.

/** Each file's hash by its address in public/: the opening's files (known.ts), then every file (rest.ts). */
export const HASHES: Record<string, string> = {};
/** The sounds' index, which the build writes in here, or null where the page has to fetch it. */
export const SOUNDS: unknown = null;

const NAMED = /^(.*?)(?:-[0-9a-f]{8})?\.(\w+)$/;

/** The address to ask for the file that public/ has at `path`. */
export function fileAt(path: string): string {
  const hash = HASHES[path];
  return hash === undefined ? path : hashed(path, hash);
}

/** Whether there is a file to ask for at `path`: a build knows, a checkout has to ask. */
export const carries = (path: string): boolean => HASHES[path] !== undefined || Object.keys(HASHES).length === 0;

/** Where the build puts the file of `path`. */
export const hashed = (path: string, hash: string): string => `assets/${path.replace(/\.(\w+)$/, `-${hash}.$1`)}`;

/** A file's name without its folder, its hash and its ending: "card.jab". */
export const nameOf = (url: string): string => NAMED.exec(url.slice(url.lastIndexOf("/") + 1))?.[1] ?? "";

/** The small copies (small-copy.ts): the largest window each kind's fills, in the screen's own pixels, and what its name adds to its painting's. */
export const SMALL = { card: { w: 320, h: 160 }, bust: { w: 160, h: 160 } } as const;
export const SMALL_NAME = "small";
/** The face alone of a figure that has no bust (small-copy.ts): this many pixels a side, twice the face's disc across, and what its name adds. */
export const FACE_SIDE = 192;
export const FACE_NAME = "face";
