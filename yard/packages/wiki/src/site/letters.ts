// A game's own letters on its wiki's pages: the files the game itself is drawn with (`games/<id>/client/fonts`), carried beside the pages with
// their licences, so that no page asks another site for its letters and none stands without them on a phone. They are cut already to the signs
// the game writes; a sign one of them lacks is drawn by the device, as in the game.

import { join } from "node:path";
import { HEADINGS } from "./look.ts";

export type LetterFile = {
  readonly family: string;
  /** Its name in the folder. */
  readonly file: string;
  /** Which weights it stands for: "400", "100 640". */
  readonly weight: string;
  /** For one whose width can be asked for, from the least to the most: "62% 68%". */
  readonly stretch?: string;
  /** How large it is drawn, in percent of the size that is asked for: the site's headings are set for a face half as wide as any other (look.ts). */
  readonly size?: number;
};
export type Letters = {
  /** The folder they lie in, whole. */
  readonly from: string;
  readonly files: readonly LetterFile[];
  /** The licence of each, by its name in the same folder: it goes along. */
  readonly licences: readonly string[];
  /** The site's three faces, each a CSS font stack, for a game with no look of its own; one that has a look says them there (`WikiLook.faces`). */
  readonly faces?: { readonly display: string; readonly text: string; readonly label: string };
  /** How much wider than drawn the gap between two words of a heading is, in shares of its size, for a face whose words run together. */
  readonly apart?: number;
};

/** Where they lie in the site. */
const FOLDER = "assets/fonts";

/** What brings them to a page, after the site's stylesheet, which lies in assets/. */
export const lettersCss = ({ files, faces, apart }: Letters): string => `
/* The game's own letters (site/letters.ts); their licences lie beside them. */
${files.map((f) => `@font-face { font-family: "${f.family}"; src: url("fonts/${f.file}") format("woff2"); font-weight: ${f.weight}; font-display: swap;${f.stretch === undefined ? "" : ` font-stretch: ${f.stretch};`}${f.size === undefined ? "" : ` size-adjust: ${f.size}%;`} }`).join("\n")}
${faces === undefined ? "" : `html:root { --display: ${faces.display}; --serif: ${faces.text}; --mono: ${faces.label}; }\n`}${apart === undefined ? "" : `${HEADINGS} { word-spacing: ${apart}em; }\n`}`;

/** The files of them, by their place in the site, each with the one it is copied from. */
export const lettersFiles = ({ from, files, licences }: Letters): readonly (readonly [path: string, from: string])[] => [...files.map((f) => f.file), ...licences].map((name) => [`${FOLDER}/${name}`, join(from, name)]);
