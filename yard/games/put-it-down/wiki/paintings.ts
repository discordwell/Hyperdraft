// Which painting of ../art stands for what the wiki shows, by the address of an entry or by a painting's own key. The page finds its
// still by it (../client/stills.tsx), and the build makes that still of it (stills.ts).

/** Who has no painting of standing there. The cage is the open lift one meets at every stop. */
const WHO: Readonly<Record<string, string>> = { lift: "foe.lift", cage: "lift.open", crate: "foe.crate.sits" };

/** The painting's name in ../art, without its ending; null for a sign, which is drawn, and for a word. */
export function paintingOf(pic: string): string | null {
  const [, kind, id = ""] = /^([a-z]):(.+)$/.exec(pic) ?? [];
  if (kind === "e") return WHO[id] ?? `foe.${id}.stands`;
  if (kind === "r") return `relic.${id}`;
  if (kind === "c") return `card.${id}`;
  return /^[a-z]+(?:\/[a-z0-9]+)+$/.test(pic) ? pic.replaceAll("/", ".") : null;
}
