// What the players, the tests and the tools import: the game, and what its Rules panel says of each word, card and
// artifact. The page imports game.ts instead, so that it does not carry the panel's text.

import { createHash } from "node:crypto";
import { ARTIFACTS } from "./artifacts.ts";
import { CARDS } from "./cards.ts";
import { tongue } from "./game.ts";
import { TITLE } from "./names.ts";
import { terms } from "../wiki/terms.ts";
import type { AskFile, AskPage } from "../../../packages/wiki/src/registry.ts";

export * from "./game.ts";

const linksIn = (text: string): string[] => terms.terms.filter((t) => (t.forms ?? [t.name]).some((f) => new RegExp(`\\b(?:${f})\\b`).test(text))).map((t) => `t:${t.id}`);

const pages: AskPage[] = [
  ...terms.terms.map((t): AskPage => ({ id: `t:${t.id}`, kind: "term", title: t.name, short: t.short, text: t.short, links: linksIn(t.short).filter((l) => l !== `t:${t.id}`), makes: [], reads: [] })),
  ...Object.keys(CARDS).map((id): AskPage => {
    const text = [tongue.card(id, 0), ...(tongue.card(id, 0).more ? [tongue.card(id, 1)] : [])].map((c) => `${tongue.name(id)}${c.level > 0 ? "+" : ""}: ${c.text}`).join("\n");
    return { id: `c:${id}`, kind: "card", title: tongue.name(id), text, links: linksIn(text) };
  }),
  ...Object.keys(ARTIFACTS).map((id): AskPage => ({ id: `r:${id}`, kind: "trophy", title: tongue.name(id), text: tongue.artifactWords(id), links: linksIn(tongue.artifactWords(id)) })),
];

/** What the shell's Rules panel reads, written beside the page as it is built. */
export const ask: AskFile = { v: 1, game: "broadside", title: TITLE, build: createHash("sha256").update(JSON.stringify(pages)).digest("hex").slice(0, 16), pages };
