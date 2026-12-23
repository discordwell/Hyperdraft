// The wiki's pages, made from the data the rules read: a new card, artifact or foe has its page the day it is written.
// The build writes them beside the page (wiki/ask.json), where RULES finds them, and build.ts makes the wiki's own page.

import type { AskFile, AskKind, AskPage } from "../../../packages/wiki/src/registry.ts";
import { ARTIFACTS } from "../content/artifacts.ts";
import { NAMES, STOPS, WAY, words } from "../content/words.ts";
import { CARDS } from "../fight/cards.ts";
import type { Shape } from "../fight/foes.ts";
import { FOES } from "../fight/foes.ts";
import { terms } from "./terms.ts";

const page = (kind: AskKind, id: string, title: string, lines: readonly string[]): AskPage => {
  const text = lines.join("\n");
  const links = kind === "term" ? [] : terms.terms.filter((t) => (t.forms ?? [t.name]).some((f) => new RegExp(`\\b${f}\\b`).test(text))).map((t) => `t:${t.id}`);
  return { id, kind, title, text, links, ...(kind === "term" ? { short: lines[0] ?? "" } : {}) };
};

const HITS: Readonly<Record<Shape, string>> = { next: "the square before it", wide: "the square before it and both beside that one", round: "all eight squares about it", line: "the first body in a straight line" };
const costs = (cost: number | null): string => (cost === null ? "" : `Costs ${cost} energy. `);

const pages: readonly AskPage[] = [
  page("rule", "u:fight", "A fight", ["Each foe shows where it will go and the squares it will hit. It does just that when you end your turn, whatever you did in between.", "It hits whoever stands there, its own kind too.", "Your cards go back into the pile at the end of the turn and you draw new ones."]),
  page("rule", "u:undo", "UNDO", ["Takes back what you did last, as often as you like, until something hidden is shown: a card drawn, a turn ended, a stop come to."]),
  page("rule", "u:map", WAY.name, Object.values(STOPS).map((s) => `${s.name}: ${s.says}`)),
  ...terms.terms.map((t) => page("term", `t:${t.id}`, t.name, t.page)),
  ...Object.keys(CARDS).map((id) => {
    const [now, up] = [words.card(id, 0), words.more(id, 0) ? words.card(id, 1) : null];
    return page("card", `c:${id}`, now.name, [`${costs(now.cost)}${now.text}`, ...(up === null ? [] : [`Upgraded: ${costs(up.cost)}${up.text}`])]);
  }),
  ...Object.keys(ARTIFACTS).map((id) => page("trophy", `r:${id}`, NAMES[id] ?? id, [words.artifactWords(id)])),
  ...Object.entries(FOES).map(([id, foe]) => page("foe", `e:${id}`, foe.name, [`${foe.health} health.${foe.heavy ? " Too heavy to push." : ""}`, ...foe.moves.map((m) => `Goes up to ${m.steps}, then hits ${HITS[m.shape]} for ${m.n}.`)])),
];

export const ask: AskFile = { v: 1, game: terms.game, title: "Put It Down", relic: ["artifact", "artifacts"], build: "1", pages };
