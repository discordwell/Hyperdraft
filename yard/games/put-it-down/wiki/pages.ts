// The wiki's pages, made from the data the rules read: a new card, artifact or foe has its page the day it is written.
// The build writes them beside the page (wiki/ask.json), where RULES finds them, and build.ts makes the wiki's own page.

import type { AskFile, AskKind, AskPage } from "../../../packages/wiki/src/registry.ts";
import { ARTIFACTS } from "../content/artifacts.ts";
import { NAMES, STOPS, WAY, words } from "../content/words.ts";
import { CARDS } from "../fight/cards.ts";
import type { Way } from "../fight/foes.ts";
import { KINDS, RISES, TRIPS } from "../fight/foes.ts";
import { terms } from "./terms.ts";

const page = (kind: AskKind, id: string, title: string, lines: readonly string[]): AskPage => {
  const text = lines.join("\n");
  const links = kind === "term" ? [] : terms.terms.filter((t) => (t.forms ?? [t.name]).some((f) => new RegExp(`\\b${f}\\b`).test(text))).map((t) => `t:${t.id}`);
  return { id, kind, title, text, links, ...(kind === "term" ? { short: lines[0] ?? "" } : {}) };
};

const DOES: Readonly<Record<Way, string>> = {
  settle: "Gets on, sits, and weighs 1 more each turn, twice.", put: "Puts a crate on when the turn ends, at one end and then at the other.", climb: "Gets on and goes 3 places towards the higher end each turn.",
  jump: "Gets on, runs to the other end, and jumps there: 2 more weight that turn.", tug: "Gets off when the turn ends, hangs from the end he is nearer to and pulls: 1 more than he weighs. Pull the other end down and he is pulled up onto the lid, or throw somebody off where he hangs: he is hit.",
  tie: "When the turn is over he ties the end he stands at, as it hangs then, and goes to the other one. A tied end moves neither up nor down for a turn, whatever weighs on it.",
  sleep: "Gets on, goes 3 places towards the middle each turn, and sleeps there. Whoever runs into him stops there and takes as much off him as off himself, and he does not wake. In the middle he weighs on neither end.",
  lift: `Stands at her end. Everything on the floor there stands in it, and each weight lights a square of its sign. When all are lit it goes down with them, and they are home. Whoever is in it when the turn ends gets out again. It makes ${TRIPS.length} trips and takes ${TRIPS.map((t) => t.takes).join(", then ")}, and each time it is away for a turn. Every ${RISES.hard} turns its floor comes up 1 under her end, on Regular every ${RISES.regular}. If somebody goes home by himself, another gets out of it.`, none: "Wants nothing.",
};
const costs = (id: string, cost: number | null): string => (cost === null ? "" : `Costs ${cost === 0 ? "nothing" : `${cost}, ${{ his: "his", hers: "hers", both: "half his and half hers" }[CARDS[id]!.by]}`}. `);

const pages: readonly AskPage[] = [
  page("rule", "u:fight", "A fight", ["A turn begins with the piano level and everybody on it. Your keys put people and things where you want them: along the lid, into the middle, a crate behind them.", "Then you pull one end down, as far as you like. Whoever can't hold on slides, and each place takes off as much as it slopes. The numbers show what will be left before you let go. Somebody is thrown once a turn.", "When you end the turn, they do what the signs over their heads say, whoever fell gets on again, and the two lift the piano level. Each weight that nobody carries breaks a rung, and so does each rung an end hung low that nobody has the strength to lift.", "It is won when nobody on this floor wants it put down any more, and lost when no rung is left.", "The keys left in your hand go on the discard pile, and you draw new ones."]),
  page("rule", "u:key", "A key", ["What you hold in your hand and play are keys of the piano. The black keys on one are what it costs: his at its left, hers at its right. Each of them has 2 to spend every turn.", "One that can't be played now lies pressed down, and says why where you point at it."]),
  page("rule", "u:undo", "UNDO", ["Takes back what you did last, as often as you like, until something hidden is shown: a key drawn, a turn ended, a stop come to."]),
  page("rule", "u:map", WAY.name, Object.values(STOPS).map((s) => `${s.name}: ${s.says}`)),
  ...terms.terms.map((t) => page("term", `t:${t.id}`, t.name, t.page)),
  ...Object.keys(CARDS).map((id) => {
    const [now, up] = [words.card(id, 0), words.more(id, 0) ? words.card(id, 1) : null];
    return page("card", `c:${id}`, now.name, [`${costs(id, now.cost)}${now.text}`, ...(up === null ? [] : [`Tuned: ${costs(id, up.cost)}${up.text}`])]);
  }),
  ...Object.keys(ARTIFACTS).map((id) => page("trophy", `r:${id}`, NAMES[id] ?? id, [words.artifactWords(id)])),
  ...Object.entries(KINDS).map(([id, k]) => page("foe", `e:${id}`, k.name, [...(k.way === "lift" ? [] : [`${k.thing ? "" : `Wants it ${k.want}. `}Weighs ${k.weight}.${k.grip < 9 ? ` Slides from a slope of ${k.grip} on.` : ""}`]), DOES[k.way]])),
];

export const ask: AskFile = { v: 1, game: terms.game, title: "Put It Down", relic: ["thing on the lid", "things on the lid"], build: "1", pages };
