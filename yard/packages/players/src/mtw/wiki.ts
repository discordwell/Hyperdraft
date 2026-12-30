// What the game's own wiki says of a thing by its name, or by a word that a player brings for it (wiki/ask.ts).

import type { AskPage, Mtw } from "./game.ts";

const plain = (x: string): string => x.toLowerCase().replace(/['’]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").replace(/\b(the|a|an) /g, "").trim();
export type Told = { readonly asked: string; readonly pages: readonly { readonly name: string; readonly kind: string; readonly says: readonly string[] }[]; /** Where nothing is called so: what comes near it. */ readonly near?: readonly string[] };
const KINDS: Readonly<Record<string, string>> = { rule: "how it goes", term: "a word", card: "a card", trophy: "a thing to wear", foe: "somebody" };

/** The rules of the game, and not a stop, a city or a story, which the wiki files with them. */
export const isRule = (p: AskPage): boolean => p.kind === "rule" && p.id.startsWith("u:");
/** `act`: how far the run is. What a later one holds is not told of. */
export function wikiOf(g: Mtw, asked: string, act: number): Told {
  const pages: readonly AskPage[] = [...g.ask.pages, ...(g.ask.later ?? []).filter((p) => p.act <= act)], said = plain(asked), one = said.replace(/s$/, ""), told = (some: readonly AskPage[]): Told => ({ asked, pages: some.map((p) => ({ name: p.title, kind: KINDS[p.kind] ?? p.kind, says: p.text.split("\n") })) });
  if (said === "") return { asked, pages: [], near: pages.filter((p) => isRule(p) || p.kind === "term").map((p) => p.title) };
  const exact = pages.filter((p) => [said, one].includes(plain(p.title)) || (p.asks ?? []).some((x) => plain(x) === said));
  if (exact.length > 0) return told(exact);
  const near = pages.filter((p) => plain(p.title).includes(one));
  if (near.length > 0 && near.length <= 2) return told(near);
  return { asked, pages: [], near: (near.length > 0 ? near : pages.filter((p) => said.split(" ").some((w) => w.length > 3 && plain(p.title).includes(w)))).map((p) => p.title) };
}
export const tellWiki = ({ asked, pages, near }: Told): string =>
  pages.length > 0 ? pages.map((p) => `${p.name} (${p.kind})\n${p.says.map((x) => `  ${x}`).join("\n")}`).join("\n\n") : `${asked === "" ? "The wiki has a page for every card, everybody and everything to wear, by its name, and besides them" : `The wiki has no page called "${asked}"`}${(near ?? []).length === 0 ? "." : `${asked === "" ? "" : ". What comes near it"}: ${near!.join(", ")}.`}`;
