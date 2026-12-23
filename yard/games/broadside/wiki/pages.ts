// What the game says of itself, a page for each thing: the turn, its words, every card, part, foe, stop and signal. All of
// it is read from the tables the rules read, so a new card has its page the day it is written. No strategy goes in, but for
// the one sentence of what a captain asks (the lead, 2026-12-23).
// The shell's Rules draw these (content/index.ts `ask`), and wiki/build.ts draws them as one page beside the game.

import type { AskPage } from "../../../packages/wiki/src/registry.ts";
import { compileTerms, termsUsed } from "../../../packages/wiki/src/registry.ts";
import { fight, run } from "../content/run.ts";
import { FOES, RULES } from "../play/grid/shadow/core.mjs";
import { WORDS } from "../play/grid/shadow/words.mjs";
import { ACTS, RARE, SIGNALS, YARD } from "../play/run/table.mjs";
import { captainId, cardId, partId, plan, shipOf, signalLines } from "./plan.ts";
import { terms } from "./terms.ts";

export type Shelf = "turn" | "words" | "cards" | "parts" | "captains" | "foes" | "stops" | "signals";
export type Page = AskPage & { readonly shelf: Shelf; /** The heading it stands under on its shelf. */ readonly under?: string; readonly lines: readonly string[] };

const { ROAD } = fight;
const compiled = compileTerms(terms);
const page = (p: Pick<Page, "id" | "kind" | "title" | "shelf" | "under" | "lines" | "short">, see: readonly string[] = []): Page => {
  const text = p.lines.join("\n");
  return { ...p, text, links: [...new Set([...see, ...termsUsed(compiled, text).map((t) => `t:${t.id}`)])].filter((id) => id !== p.id) };
};
const orders = (n: number): string => (n === 0 ? "Costs no order." : `Costs ${n} ${n === 1 ? "order" : "orders"}.`);
const actsOf = (is: (act: number) => boolean): string => { const at = ACTS.flatMap((_, i) => (is(i) ? [i + 1] : [])); return at.length === ACTS.length ? "In every act." : `In act ${at.join(" and ")}.`; };

const ONLY_HIS = "Only captains have it";
/** Cards a captain plays that no run brings her. */
const hisOnly = [...new Set(ACTS.flatMap((_, act) => [...run.act(act).captains, ...run.act(act).end]).flatMap((id) => [id, ...(ROAD.again[id] === undefined ? [] : [ROAD.again[id]!])]).flatMap((id) => run.captain(id).deck.map(run.plain)))].filter((id) => ROAD.cards[id] === undefined);
const cardPage = (id: string): Page => {
  const card = WORDS.cards[id]!;
  const better = run.REFITTED[id];
  const [kind, how] = ROAD.cards[id] ?? [];
  return page({
    id: cardId(id), kind: "card", title: card.name, shelf: "cards", under: kind !== undefined ? ROAD.trades[kind]! : id === "jammed" ? "In your way" : ONLY_HIS,
    lines: [card.text, `${card.goes}. ${orders(card.cost)}`, ...(better === undefined ? [] : [`Refitted: ${WORDS.cards[better]!.text}${WORDS.cards[better]!.cost === card.cost ? "" : ` ${orders(WORDS.cards[better]!.cost)}`}`]), ...(kind !== undefined ? [`${ROAD.trades[kind]!}, ${RARE[how!]}.`] : id === "jammed" ? [] : [`${ONLY_HIS}.`])],
  });
};
const partPage = ([id, size]: readonly [string, "small" | "great"]): Page => page({ id: partId(id), kind: "trophy", title: WORDS.parts[id]!.name, shelf: "parts", lines: [WORDS.parts[id]!.text, `${YARD.price[size]} steel in a Foundry.`, "It sits at one of her six bays, one part at each. A part that takes the place of another sends that one off for good, for no steel."] });
const foePage = ([kind, f]: readonly [string, (typeof FOES)[string]]): Page => page({ id: `e:${kind}`, kind: "foe", title: WORDS.kinds[kind]!.name, shelf: "foes", lines: [`Size ${f.size}. ${f.hits === 0 ? "" : `Hits for ${f.hits}. `}${f.go === 0 ? "It stays where it is." : `Goes ${f.go}.`}`, WORDS.kinds[kind]!.text] });
const captainPage = (id: string, act: number): Page => {
  const c = run.captain(id), later = ROAD.again[id], then = later === undefined ? undefined : run.captain(later);
  return page({ id: captainId(id), kind: "foe", title: c.name, shelf: "captains", under: ACTS[act]!.name, lines: [...shipOf(id), c.asks, ...(c.chase ? [`From turn ${c.chase} on he comes for her and goes one space faster than she does.`] : []), c.stays ? "He holds the end of the act and does not get away: all his hull has to go." : `Down to ${WORDS.half(c.hull)} hull by turn ${RULES.lasts} and he is beaten. With more he gets away.`, ...(then === undefined ? [] : [`Met an act later: ${then.now} ${shipOf(later!).join(" ")}`])] }, [...new Set(c.deck.map(cardId)), ...c.parts.map(partId)]);
};

/** Every page, in the order it stands on its shelf. */
export const PAGES: readonly Page[] = [
  page({ id: "u:turn", kind: "rule", title: "How a turn goes", shelf: "turn", lines: WORDS.turn }),
  page({ id: "u:match", kind: "rule", title: "Against a captain", shelf: "turn", lines: WORDS.match }),
  ...terms.terms.map((t) => page({ id: `t:${t.id}`, kind: "term", title: t.name, shelf: "words", short: t.short, lines: t.page })),
  ...[...Object.keys(ROAD.cards), ...hisOnly, "jammed"].map(cardPage),
  ...Object.entries(run.PARTS).map(partPage),
  ...ACTS.flatMap((_, act) => [...run.act(act).captains, ...run.act(act).end].map((id) => captainPage(id, act))),
  ...Object.entries(FOES).map(foePage),
  ...plan.stops.map((s) => page({ id: `u:stop-${s.id}`, kind: "rule", title: s.name, shelf: "stops", lines: [...(s.gives ?? []), ...(s.id === "yard" ? [`Sells up to ${YARD.parts} parts: ${YARD.price.small} steel for a small one, ${YARD.price.great} for a great one.`] : [])] })),
  page({ id: "u:hard", kind: "rule", title: "On Hard", shelf: "stops", lines: plan.hard ?? [] }),
  ...Object.entries(SIGNALS).map(([id, s]) => page({ id: `u:signal-${id}`, kind: "rule", title: s.name, shelf: "signals", lines: [...signalLines(s), actsOf((a) => s.acts.includes(a))] }, ["u:stop-signal"])),
];

/** The pages as the shell and the site read them. */
export const askPages: readonly AskPage[] = PAGES.map(({ shelf: _shelf, under: _under, lines: _lines, ...p }) => p);
