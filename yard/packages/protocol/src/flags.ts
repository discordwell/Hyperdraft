// A flag the game gives no name stands in core's texts by its id ("set *mark_copied*"), for the tools that read them. A page
// says what it records instead (client shared/ui/flags.ts), and so does the text session. Regression (test players of
// Harrow, 2026-12-25): "When it fills, set *nell_walked_down*."

type Told = Readonly<Record<string, string>>;

/** `text` with each flag as what it records: "notes “You copied the chalk mark”" for "sets *mark_copied* (You copied the chalk mark)"; one the game names, by its name. */
export function flagsSaid(text: string, meanings: Told, names: Told = {}): string {
  let out = text;
  for (const id of new Set([...text.matchAll(/\*([a-z0-9_]+)\*/g)].map((m) => m[1]!))) {
    const name = names[id], meaning = meanings[id]?.replace(/\.$/, "");
    if (name !== undefined) out = out.replaceAll(`*${id}*`, () => name);
    else if (meaning !== undefined)
      out = out
        .replaceAll(`*${id}* (${meaning})`, () => `*${id}*`)
        .replace(new RegExp(`\\b([Ss])et(s?) \\*${id}\\*`, "g"), (_, s: string, end: string) => `${s === "S" ? "N" : "n"}ote${end} “${meaning}”`)
        .replaceAll(`*${id}*`, () => `“${meaning}”`);
  }
  return out;
}
