// The paintings that would take the place of a wiki picture built as a drawing: wiki-art.ts writes them on the picture,
// and wiki-paint.js looks for them once the site runs.

import { faceFigure } from "../src/shared/assets/heads.ts";
import { catalogRow, isReal } from "../src/shared/assets/resolve.ts";

/**
 * What a picture built as a drawing takes from the art folder once the site runs (wiki-paint.js): its own painting, else
 * its parent's, else, for a portrait, the figure it is cut from with the face's place on it.
 */
export function paintOf(key: string): string {
  if (isReal(key)) return "";
  const row = catalogRow(key);
  if (row === null) return "";
  const names = [row.file, ...(row.parent === null ? [] : [catalogRow(row.parent)?.file ?? ""])].filter((n) => n !== "");
  const who = key.startsWith("bust/") ? key.slice("bust/".length) : null;
  const figure = who === null ? null : faceFigure(who);
  if (figure !== null) names.push(catalogRow(figure.key)!.file);
  return ` data-paint="${names.join(" ")}"${figure === null ? "" : ` data-head="${figure.head.join(" ")}"`}`;
}
