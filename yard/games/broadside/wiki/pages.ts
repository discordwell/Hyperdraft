// What the game says of itself, a page for each thing: the turn, its words, every card, part, foe, stop and signal. All of
// it is read from the tables the rules read, so a new card has its page the day it is written. What helps stands in hints.ts
// (the owner, 24 December 2026; until then no strategy went in but what a captain asks).
// The shell's Rules draw these (content/index.ts `ask`), and wiki/build.ts draws them as one page beside the game.

import type { Way } from "../../../packages/wiki/src/hints.ts";
import type { AskPage } from "../../../packages/wiki/src/registry.ts";
import { compileTerms, questionLine, termsUsed } from "../../../packages/wiki/src/registry.ts";
import { fight, run } from "../content/run.ts";
import { LIES } from "../play/grid/board/foot.js";
import { drawn, ICONS } from "../play/grid/board/icons.js";
import { FOES, PARTS, RULES } from "../play/grid/shadow/core.mjs";
import { WORDS } from "../play/grid/shadow/words.mjs";
import { ACTS, RARE, SIGNALS, YARD } from "../play/run/table.mjs";
import { hints } from "./hints.ts";
import { calledOf, captainId, cardId, MET, partId, plan, shipOf, signalLines } from "./plan.ts";
import { QUESTIONS } from "./questions.ts";
import { terms } from "./terms.ts";

export type Shelf = "turn" | "words" | "cards" | "parts" | "captains" | "foes" | "stops" | "signals" | "signs";
/** `lines`: what the page says; the questions it answers (questions.ts) stand under them, and in its `text` each is a line too. */
export type Page = AskPage & { readonly shelf: Shelf; /** The heading it stands under on its shelf. */ readonly under?: string; readonly lines: readonly string[] };

const { ROAD } = fight;
const compiled = compileTerms(terms);
const page = (p: Pick<Page, "id" | "kind" | "title" | "shelf" | "under" | "lines" | "short">, see: readonly string[] = []): Page => {
  const questions = QUESTIONS[p.id], text = [...p.lines, ...(questions ?? []).map(questionLine)].join("\n");
  return { ...p, text, ...(questions && { questions }), links: [...new Set([...see, ...termsUsed(compiled, text).map((t) => `t:${t.id}`)])].filter((id) => id !== p.id) };
};
const orders = (n: number): string => (n === 0 ? "Costs no order." : `Costs ${n} ${n === 1 ? "order" : "orders"}.`);
const actsOf = (is: (act: number) => boolean): string => { const at = ACTS.flatMap((_, i) => (is(i) ? [i + 1] : [])); return at.length === ACTS.length ? "In every act." : `In act ${at.join(" and ")}.`; };

const listed = (names: readonly string[]): string => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)!}`);
/** What was counted to be worth more together with this card or part. */
const goesWith = (id: string): readonly string[] => { const pair = hints.pairs?.[id]; return pair === undefined ? [] : [`Goes well with ${listed([...(pair.cards ?? []).map((c) => WORDS.cards[c]!.name), ...(pair.relics ?? []).map((r) => WORDS.parts[r]!.name)])}. ${pair.line ?? ""}`.trim()]; };
const pairLinks = (id: string): readonly string[] => [...(hints.pairs?.[id]?.cards ?? []).map(cardId), ...(hints.pairs?.[id]?.relics ?? []).map(partId)];

const cardPage = (id: string): Page => {
  const card = WORDS.cards[id]!;
  const better = run.REFITTED[id];
  const [kind, how] = MET[id] ?? [];
  return page({
    id: cardId(id), kind: "card", title: card.name, shelf: "cards", under: kind !== undefined ? ROAD.trades[kind]! : id === "jammed" ? "In your way" : "Only captains have it",
    lines: [card.text, `${card.goes}. ${orders(card.cost)}`, ...(better === undefined ? [] : [`${WORDS.cards[better]!.name}, refitted: ${WORDS.cards[better]!.text}${WORDS.cards[better]!.cost === card.cost ? "" : ` ${orders(WORDS.cards[better]!.cost)}`}`]), ...goesWith(id), ...(kind === undefined ? [] : [`${ROAD.trades[kind]!}, ${RARE[how!]}.${ROAD.theirs[id] === undefined ? "" : " It is offered nowhere: a captain who has one can leave it."}`])],
  }, pairLinks(id));
};
/** The parts that only the ship of a captain can have, by their ids: whose it is. */
const OWN: Readonly<Record<string, string>> = Object.fromEntries(Object.entries(run.starters).flatMap(([ship, { own = {} }]) => Object.keys(own).map((id) => [id, WORDS.ships[ship]!.name])));
const partPage = ([id, size]: readonly [string, "small" | "great"]): Page => page({ id: partId(id), kind: "trophy", title: WORDS.parts[id]!.name, shelf: "parts", lines: [WORDS.parts[id]!.text, ...goesWith(id), OWN[id] === undefined ? `${YARD.price[size]} steel in a Foundry.` : `Only for whoever has set out in ${OWN[id]}. The captain at the end of an act holds it out, until she has it. In a Foundry it is ${YARD.price[size]} steel.`, "It sits at one of her six bays, one part at each. A part that takes the place of another sends that one off for good, for no steel."] }, pairLinks(id));
/** What helps against whom: nothing for somebody who is met nowhere. */
const helpsWith = (id: string): readonly string[] => (hints.helps[id] === undefined ? [] : [`What helps: ${hints.helps[id]}`]);
/** Who comes with a shell in some fight: the sixth number of a foe in road.mjs. */
const CLOSED = new Set(Object.values(fight.FOES_OF).flatMap((foes) => foes.filter((q) => q[5] === 1).map(([, kind]) => kind)));
const foePage = ([kind, f]: readonly [string, (typeof FOES)[string]]): Page => page({ id: `e:${kind}`, kind: "foe", title: WORDS.kinds[kind]!.name, shelf: "foes", lines: [f.great ? `As much hull as he had left when he broke. One turn takes at most ${PARTS.bulkheads.most} of it.` : `Size ${f.size}. ${f.hits === 0 ? "" : `Hits for ${f.hits}. `}${f.go === 0 ? "It stays where it is." : `Goes ${f.go}.`}`, WORDS.kinds[kind]!.text, ...(CLOSED.has(kind) ? [`On Hard it can come closed: twice as much breaks it then. In the turn in which it strikes it is open.`] : []), ...helpsWith(kind)] });
/** What he has only on Hard, there where he is met: his own act, or an act later. */
const onHard = (id: string): readonly string[] => [id, ROAD.again[id]].flatMap((q) => (q !== undefined && ROAD.harder[q] !== undefined ? [`On Hard${q === id ? "" : ", met an act later"}: ${run.captain(ROAD.harder[q]!).now}`] : []));
const captainPage = (id: string, act: number): Page => {
  const c = run.captain(id), later = ROAD.again[id], then = later === undefined ? undefined : run.captain(later);
  return page({ id: captainId(id), kind: "foe", title: calledOf(id), shelf: "captains", under: ACTS[act]!.name, lines: [...shipOf(id), c.asks, ...helpsWith(id), ...(c.chase ? [`From turn ${c.chase} on he goes one space faster than she does.`] : []), ...(c.heir ? ["He can hold the end of the last act as soon as you have lost a run, and comes with the last ship you lost, however long ago that was."] : []), c.stays ? "He holds the end of the act and does not get away: all his hull has to go." : `Down to ${WORDS.half(c.hull)} hull by turn ${RULES.lasts} and he is beaten. With more he gets away.`, ...(then === undefined ? [] : [`Met an act later: ${then.now} ${c.brings?.length && !then.brings?.length ? "None of his small ships is out from the start. " : ""}${shipOf(later!).join(" ")}`]), ...onHard(id), ...Object.entries(run.starters).filter(([, q]) => q.beaten === id).map(([ship]) => `Beat him, and from then on you can set out in his ship. ${WORDS.ships[ship]!.text}`)] }, [...new Set(c.deck.map(cardId)), ...c.parts.map(partId)]);
};

/** The captains of an act, him at its end with them. */
const captainsOf = (act: number): readonly string[] => [...run.act(act).captains, ...run.act(act).end];
/** What a captain lays and no stop offers: his page leads to it all the same. */
const HIS = [...new Set(ACTS.flatMap((_, act) => captainsOf(act).flatMap((id) => run.captain(id).deck.map(run.plain))))].filter((id) => id !== "jammed" && MET[id] === undefined);

/** Every sign that stands beside a number, from the table the game itself draws and explains them by, and the places a card is laid. */
export const SIGNS: readonly { readonly id: string; readonly name: string; readonly says: string }[] = [
  ...Object.entries(ICONS).filter(([, q]) => !("old" in q)).map(([id, { name, says }]) => ({ id, name, says })),
  ...Object.entries(LIES).map(([id, [name, says]]) => ({ id, name, says: says("so many") })),
].filter((q, i, all) => drawn(q.id) !== "" && all.findIndex((p) => p.id === q.id) === i);

/** A way to win: how it plays, and what it is built on. */
const wayPage = (w: Way, i: number): Page => page({
  id: `u:way-${i + 1}`, kind: "rule", title: w.name, shelf: "turn", under: "Ways to win",
  lines: [w.lines.join(" "), `Cards: ${listed((w.cards ?? []).map((id) => WORDS.cards[id]!.name))}.`, `Parts: ${listed((w.relics ?? []).map((id) => WORDS.parts[id]!.name))}.`],
}, [...(w.cards ?? []).map(cardId), ...(w.relics ?? []).map(partId), ...ACTS.flatMap((_, act) => captainsOf(act)).filter((id) => w.lines.some((l) => l.includes(run.captain(id).name))).map(captainId)]);

/** Every page, in the order it stands on its shelf. */
export const PAGES: readonly Page[] = [
  page({ id: "u:play", kind: "rule", title: "How to play", shelf: "turn", under: "How to play", lines: hints.play }),
  ...hints.ways.map(wayPage),
  page({ id: "u:mistakes", kind: "rule", title: "What beginners get wrong", shelf: "turn", under: "What beginners get wrong", lines: hints.mistakes }),
  page({ id: "u:turn", kind: "rule", title: "How a turn goes", shelf: "turn", under: "The turn, step by step", lines: WORDS.turn }),
  page({ id: "u:signs", kind: "rule", title: "Signs", shelf: "signs", lines: SIGNS.map((q) => `${q.name}: ${q.says}`) }),
  page({ id: "u:match", kind: "rule", title: "Against a captain", shelf: "turn", under: "Against a captain", lines: WORDS.match }),
  ...terms.terms.map((t) => page({ id: `t:${t.id}`, kind: "term", title: t.name, shelf: "words", short: t.short, lines: t.page })),
  ...[...Object.keys(MET), "jammed", ...HIS].map(cardPage),
  ...Object.entries(run.COMMON).map(partPage), ...Object.values(run.starters).flatMap(({ own = {} }) => Object.entries(own)).map(partPage),
  ...ACTS.flatMap((_, act) => captainsOf(act).map((id) => captainPage(id, act))),
  ...Object.entries(FOES).map(foePage),
  ...plan.stops.map((s) => page({ id: `u:stop-${s.id}`, kind: "rule", title: s.name, shelf: "stops", lines: [...(s.gives ?? []), ...(s.id === "yard" ? [`Sells up to ${YARD.parts} parts: ${YARD.price.small} steel for a small one, ${YARD.price.great} for a great one.`] : [])] })),
  page({ id: "u:hard", kind: "rule", title: "On Hard", shelf: "stops", lines: plan.hard ?? [] }),
  ...Object.entries(SIGNALS).map(([id, s]) => page({ id: `u:signal-${id}`, kind: "rule", title: s.name, shelf: "signals", lines: [...signalLines(s), actsOf((a) => s.acts.includes(a))] }, ["u:stop-signal"])),
];

/** The pages as the shell and the site read them. */
export const askPages: readonly AskPage[] = PAGES.map(({ shelf: _shelf, under: _under, lines: _lines, ...p }) => p);
