// Where an entry of the book has its parts, as it stands on the page, for what a pen or a knife does to it.

/** A part of an entry, in shares of its width and height. */
export type Part = { readonly x0: number; readonly x1: number; readonly y0: number; readonly y1: number };
/** Where an entry has its initial, its name, and each line of its words. */
export type Lines = { readonly initial: Part; readonly name: Part; readonly words: Part; readonly lines: readonly Part[] };

export function writtenOn(entry: Element): Lines | null {
  const all = entry.getBoundingClientRect(), initial = entry.querySelector(".m-initial"), name = entry.querySelector(".m-entry-name"), text = entry.querySelector(".m-entry-says");
  if (initial === null || name === null || text === null) return null;
  const part = (r: DOMRect): Part => ({ x0: (r.left - all.left) / all.width, x1: (r.right - all.left) / all.width, y0: (r.top - all.top) / all.height, y1: (r.bottom - all.top) / all.height });
  const range = document.createRange();
  range.selectNodeContents(text);
  const lines: Part[] = [];
  for (const r of [...range.getClientRects()].filter((r) => r.width > 0).map(part).sort((a, b) => a.y0 - b.y0 || a.x0 - b.x0)) {
    const on = lines.at(-1);
    if (on !== undefined && (r.y0 + r.y1) / 2 < on.y1) lines[lines.length - 1] = { x0: Math.min(on.x0, r.x0), x1: Math.max(on.x1, r.x1), y0: on.y0, y1: Math.max(on.y1, r.y1) };
    else lines.push(r);
  }
  range.selectNodeContents(name);
  const box = part(name.getBoundingClientRect()), says = part(text.getBoundingClientRect());
  return { initial: part(initial.getBoundingClientRect()), name: { ...box, x1: part(range.getBoundingClientRect()).x1 }, words: { ...says, x1: Math.max(...lines.map((l) => l.x1)), y1: lines.at(-1)?.y1 ?? says.y1 }, lines };
}
