// The pictures of a game, and those no code asks for: the files its running code loads by a glob, and all that stand in its
// own folders of art beside them. A picture is asked for by its name, whole or in its parts, so one is unused only when
// nothing in the running code says its name and no template there can make it.

import { spawnSync } from "node:child_process";
import { globSync } from "node:fs";
import { dirname, join, matchesGlob, relative } from "node:path";
import type { Asked } from "./flow.ts";

const PICTURE = /\.(?:webp|png|jpe?g|avif|svg)$/;
/** Kept beside the art and shown to nobody: drafts, masks, and what only the makers look at. */
const ASIDE = /(?:^|\/)(?:raw|rejected|matte|masks|style|test|tools|tiles|src)\/|(?:^|\/)cover\.\w+$/;

export type Picture = {
  /** From the repository's root. */
  readonly file: string;
  /** Its folder and its name, as a page's markup has them: `part/crane.webp`. */
  readonly name: string;
  /** Whether this checkout holds it: a page here cannot show one it does not. */
  readonly here: boolean;
};
export type Pictures = { readonly all: readonly Picture[]; readonly unused: readonly Picture[] };

/**
 * The names a picture's thing may go by: `tug.hurt.relief` whole, and of `tug`; `char.tug.hurt` of `char`, `tug.hurt`
 * and `tug`, since a folder may keep all its kinds together.
 */
export const idsOf = (name: string): readonly string[] => {
  const whole = name.slice(name.lastIndexOf("/") + 1).replace(PICTURE, "");
  const parts = whole.split(".");
  return [...new Set([whole, parts[0]!, parts.slice(1).join("."), parts.slice(1, -1).join(".")])].filter((x) => x !== "");
};

/** The thing a picture is of, by its file's name: `crane` of `part/crane-metal.webp`. */
export const pictureThing = (name: string): string => /^[^.-]*/.exec(name.slice(name.lastIndexOf("/") + 1))![0];

export function picturesOf(root: string, id: string, asked: Pick<Asked, "globs" | "named">): Pictures {
  const globs = asked.globs.map(({ from, patterns }) => patterns.map((p) => (p.startsWith("!") ? `!${join(dirname(from), p.slice(1))}` : join(dirname(from), p)))).filter((ps) => ps.some((p) => !p.startsWith("!") && /webp|png|jpe?g|avif|svg/.test(p)));
  const loads = (p: string): boolean => globs.some((ps) => ps.some((g) => !g.startsWith("!") && matchesGlob(p, g)) && !ps.some((g) => g.startsWith("!") && matchesGlob(p, g.slice(1))));
  const home = join(root, "yard/games", id);
  // A lane may leave the art out of its checkout: git still knows what there is.
  const roots = [...new Set([home, ...globs.flat().filter((g) => !g.startsWith("!")).map((g) => g.slice(0, g.search(/[*{]|$/)).replace(/\/[^/]*$/, ""))])].map((d) => relative(root, d));
  const kept = spawnSync("git", ["-C", root, "ls-files", "-z", "--", ...roots], { encoding: "utf8", maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] }).stdout.split("\0");
  const here = new Set(globSync(roots.map((d) => `${d}/**/*.{webp,png,jpg,jpeg,avif,svg}`), { cwd: root }));
  const own = /\/(?:art|pictures)\//;
  const all = [...new Set([...kept, ...here])]
    .filter((f) => PICTURE.test(f) && (loads(join(root, f)) || (join(root, f).startsWith(`${home}/`) && own.test(f) && !ASIDE.test(f))))
    .sort()
    .map((file): Picture => ({ file, name: file.split("/").slice(-2).join("/"), here: here.has(file) }));
  const said = ({ name }: Picture): boolean => {
    const [whole] = idsOf(name) as [string];
    const folder = name.slice(0, name.indexOf("/"));
    // `moth.idle`, `stand-wilf`: made of names the code has, whichever way it puts them together.
    return asked.named(whole) || asked.named(`${folder}/${whole}`) || whole.split(/[._-]+/).every((x) => x === "" || asked.named(x));
  };
  return { all, unused: all.filter((p) => !said(p)) };
}
