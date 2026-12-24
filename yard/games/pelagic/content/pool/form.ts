// How a card is written. Each file beside this one holds its cards as plain data: what a card costs, its body, and for
// the plain card and the practised one its words and the lines that do them (mechanics/fall/lines.ts says the language).
// To change a card, change it there: nothing else knows it.

import type { Rarity } from "../../../../packages/core/src/index.ts";
import type { Ask, AskOf, Build, Colour, Face, FallCard, Keyword, KeywordName, ManaCost } from "../../mechanics/types.ts";

/** The part of the work a card came with: content/pool.ts says which parts are in the game. 1: it has left it. */
export type Step = 1 | 2 | 3 | 4 | 5 | 6;

export type NamedCard = {
  /**
   * What the players read: an object, a deed or a joke, and no rules text. The sea's own words stay. The owner, 2026-12-24,
   * of a card whose name said the opposite of what it did: so a name changes when it points the wrong way, or when hardly
   * anybody knows the word and the picture does not show the thing. The key stays when a name changes.
   */
  readonly name: string;
  readonly rarity: Rarity;
  /** The animal it is, for its figure and its page. A trick and a source are none. */
  readonly animal?: string;
  /** What is true of the animal in the sea. */
  readonly fact?: string;
  /** Absent for the starter's cards, which are always in the game. */
  readonly step?: Step;
  readonly data: FallCard;
};
export type Cards = Readonly<Record<string, NamedCard>>;

/** A keyword as the card prints it. */
type Printed = "Shoal" | "Through" | "Quick" | "Rise" | "Guest" | `Gulp ${number}` | `Young ${number}`;

/** One side of a card: `text` is what it says, `rule` the same as lines. */
type Side = {
  readonly text: string;
  readonly rule: readonly string[];
  /** What she names as she lets the card go. */
  readonly ask?: Ask;
  /** What she names for its Act. */
  readonly actAsk?: Ask;
  /** What its Act does in a word or two, for the button that does it. */
  readonly act?: string;
  /** Where they are not the plain card's. */
  readonly keywords?: readonly Printed[];
};
type Head = Omit<NamedCard, "data" | "animal"> & { readonly builds?: readonly Build[]; /** One a build starts with. */ readonly starts?: true };
type Sides = { readonly plain: Side; readonly practised: Side };

/** Generic mana, then a colour for each coloured one: `cost(1, "drift")` is 1 mana and 1 Drift. */
export function cost(generic: number, ...colours: readonly Colour[]): ManaCost {
  const pips: Partial<Record<Colour, number>> = {};
  for (const c of colours) pips[c] = (pips[c] ?? 0) + 1;
  return { generic, pips };
}

// What a card asks as it is let go.
const ask = (of: AskOf, least: number, most: number | "any", that?: string): Ask => ({ of, least, most, ...(that === undefined ? {} : { that }) });
/** She names one, and the card cannot be let go without; only a follower joins where there is none to name. `that`: which will do, in the lines' language, `it` being the thing. */
export const one = (of: AskOf, that?: string): Ask => ask(of, 1, 1, that);
/** She may name one. Where she names none, the line picks. */
export const maybe = (of: AskOf, that?: string): Ask => ask(of, 0, 1, that);
/** She marks as many as she likes, or none. */
export const anyOf = (of: AskOf, that?: string): Ask => ask(of, 0, "any", that);
/** She marks so many. */
export const some = (of: AskOf, least: number, most: number | "any"): Ask => ask(of, least, most);

const keyword = (k: Printed): Keyword => {
  const [name, n] = k.toLowerCase().split(" ") as [KeywordName, string | undefined];
  return (n === undefined ? { kw: name } : { kw: name, n: Number(n) }) as Keyword;
};
const face = (c: ManaCost, side: Side, keywords: readonly Printed[] = [], body?: readonly [number, number]): Face => ({
  cost: c,
  ...(body === undefined ? {} : { body: { power: body[0], toughness: body[1] } }),
  keywords: (side.keywords ?? keywords).map(keyword),
  rule: side.rule,
  text: side.text,
  ...(side.ask === undefined ? {} : { ask: side.ask }),
  ...(side.actAsk === undefined ? {} : { actAsk: side.actAsk }),
  ...(side.act === undefined ? {} : { act: side.act }),
});
const named = ({ builds = [], starts, ...head }: Head & { readonly animal?: string }, data: Omit<FallCard, "builds" | "starts">): NamedCard => ({
  ...head,
  data: { ...data, builds, ...(starts === undefined ? {} : { starts }) },
});
const coloursOf = (c: ManaCost): Colour[] => Object.keys(c.pips) as Colour[];

/** A follower. `body`: its power and its toughness. */
export function follower(c: Head & Sides & { readonly animal: string; readonly cost: ManaCost; readonly body: readonly [number, number]; readonly keywords?: readonly Printed[] }): NamedCard {
  const { plain, practised, cost: m, body, keywords, ...head } = c;
  return named(head, { kind: "follower", colours: coloursOf(m), faces: [face(m, plain, keywords, body), face(m, practised, keywords, body)] });
}

export function trick(c: Head & Sides & { readonly cost: ManaCost }): NamedCard {
  const { plain, practised, cost: m, ...head } = c;
  return named(head, { kind: "trick", colours: coloursOf(m), faces: [face(m, plain), face(m, practised)] });
}

/** A source: it costs nothing and is never practised. `rested`: it gives no mana the turn it is laid. */
export function source(c: Head & { readonly gives: readonly Colour[]; readonly text: string; readonly rule?: readonly string[]; readonly ask?: Ask; readonly rested?: true; readonly basic?: true }): NamedCard {
  const { gives, text, rule = [], ask: asks, rested, basic, ...head } = c;
  const only = face(cost(0), { text, rule, ...(asks === undefined ? {} : { ask: asks }) });
  return named(head, { kind: "source", colours: gives, faces: [only, only], source: { ...(rested === undefined ? {} : { rested }), ...(basic === undefined ? {} : { basic }) } });
}
