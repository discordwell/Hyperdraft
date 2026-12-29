// Two players for any Book, until its game has better ones. Both fight an act at a time, taking whatever leaves the turn's
// end worth most by the door. Between fights `looks` chooses as a newcomer does, the rarest and the first of what is
// there, and `knows` by what the verbs say things are worth. A person lies between them.
//
// A game gives its own in players/run.ts: `export const pilots = { looks: (seed) => (s) => key, knows: ... }`.

import type { Book } from "./book.ts";
import { type Die, loose, pick } from "./dice.ts";
import type { FightAct, FightDoor } from "./fight-door.ts";
import { lookOf, restsOf } from "./reckon.ts";
import type { Run } from "./run.ts";
import type { Act, CardInDeck, Game, RunState } from "./types.ts";

/** The next key for a state. It may remember the turn it is in: give each run one of its own. */
export type Player<G extends Game = {}> = (s: RunState<G>) => string;
export type Pilots<G extends Game = {}> = { readonly looks: (seed: number) => Player<G>; readonly knows: (seed: number) => Player<G> };

/** What a game that stands on this package exports, read from any game's pack; null where it stands on something else. */
export function packOf(pack: unknown): { readonly content: Book; readonly rules: Run } | null {
  const at = pack as { readonly content?: Partial<Book>; readonly rules?: Partial<Run> } | null | undefined;
  const { content, rules } = at ?? {};
  return content?.door && content.tongue && typeof content.map?.ahead === "function" && typeof rules?.newRun === "function" ? (at as { readonly content: Book; readonly rules: Run }) : null;
}

export const pilotsOf = <G extends Game>(book: Book<G>, run: Pick<Run<G>, "legal">): Pilots<G> => lend(book as unknown as Book, run as unknown as Run) as unknown as Pilots<G>;

/** The most acts it tries from one state, and the most it takes in one turn before it ends it. */
const TRIED = 24;
const TAKEN = 20;

function fighter(door: FightDoor, d: Die): (f: unknown) => string {
  let taken = 0;
  return (f) => {
    const legal = door.legal(f);
    const end = legal.find((a) => a.kind === "end") as FightAct;
    const others = legal.filter((a) => a !== end);
    while (others.length > TRIED) others.splice(Math.floor(d() * others.length), 1);
    let best = { act: end, worth: door.value(door.forecast(f)) };
    if (taken < TAKEN)
      for (const act of others) {
        const next = door.step(f, act).state;
        const over = door.over(next);
        const worth = over === null ? door.value(door.forecast(next)) : over === "won" ? Infinity : -Infinity;
        if (worth > best.worth) best = { act, worth };
      }
    taken = best.act === end ? 0 : taken + 1;
    return `f:${best.act.key}`;
  };
}

/** The one worth most, if it is worth more than nothing. */
function most<T>(from: readonly T[], worth: (x: T) => number): T | undefined {
  let top: { readonly x: T; readonly worth: number } | undefined;
  for (const x of from) {
    const w = worth(x);
    if (w > (top?.worth ?? 0)) top = { x, worth: w };
  }
  return top?.x;
}

const RARE = ["common", "uncommon", "rare"];
const HURT = ["rest", "find", "shop", "unknown", "fight", "hard"];

/** Where to go first with half the health or more: to a fight, and to a hard one, for what the Book pays there and never for itself. A stop of the game's own is no fight, and stands with the unknown ones. */
function well({ gold, offers, prizes, won }: Book): readonly string[] {
  const pays = !!(gold ?? offers ?? won);
  const more = !!won || prizes?.hard === true || (!!gold && gold.won.hard[1] > gold.won.fight[1]) || (!!offers && (offers.uncommon.hard > offers.uncommon.fight || offers.rare.hard > 0));
  return ["find", ...(more ? ["hard"] : []), "shop", "unknown", ...(pays ? ["fight", "rest"] : ["rest", "fight"]), ...(more ? [] : ["hard"])];
}

function lend(book: Book, run: Pick<Run, "legal">): Pilots {
  const { tongue } = book;
  const WELL = well(book);

  /** By how a thing looks: the rarest card, and else the first of what stands there. */
  const looks = (_s: RunState, acts: readonly Act[]): Act | undefined => {
    const rare = (a: Act): number => (a.do === "take" ? 1 + RARE.indexOf(book.cards[a.card]?.rarity ?? "") : 0);
    return most(acts, rare) ?? acts.find((a) => a.do !== "buy" && a.do !== "remove");
  };

  /** By what it is worth, and past what is worth nothing. */
  const knows = (s: RunState, acts: readonly Act[]): Act | undefined => {
    const at = lookOf(book, s);
    const [ask] = s.asks;
    const card = (c: Pick<CardInDeck, "id" | "level">, more = 0): number => tongue.cardWorth(c.id, c.level + more, at);
    const { place } = s;
    const price = (a: Extract<Act, { do: "buy" }>): number => (place.at === "shop" ? (place.shelf[a.ware].find((w) => w.id === a.id)?.price ?? 1) : 1);
    const worth = (a: Act): number => {
      switch (a.do) {
        case "take":
          return card(ask?.ask === "offer" ? (ask.cards?.find((c) => c.id === a.card) ?? { id: a.card, level: 0 }) : { id: a.card, level: 0 });
        case "hold":
          return tongue.artifactWorth(a.artifact, at);
        case "buy":
          return (a.ware === "cards" ? card({ id: a.id, level: 0 }) : a.ware === "artifacts" ? tongue.artifactWorth(a.id, at) : tongue.worth(book.shop?.odd?.[a.id]?.does ?? [], at)) / price(a);
        case "rest":
          return tongue.worth(restsOf(book, s).find((r) => r.id === a.id)?.does ?? [], at);
        case "choose": {
          const c = place.at === "event" ? book.events?.[place.id]?.choices.find((x) => x.id === a.id) : undefined;
          return tongue.worth([...(c?.price ?? []), ...(c?.gain ?? [])], at);
        }
        case "go": {
          const kinds = s.health * 2 >= s.healthMax ? WELL : HURT;
          const kind = s.chart.stops.find((x) => x.id === a.stop)?.kind ?? "";
          return kinds.length - kinds.indexOf(kinds.includes(kind) ? kind : "unknown");
        }
        default:
          return 0;
      }
    };
    if (ask?.ask === "pick") {
      const picks = acts.flatMap((a) => (a.do === "pick" ? [{ a, c: s.deck.find((c) => c.uid === a.uid) as CardInDeck }] : []));
      const by = (c: CardInDeck): number => (ask.why === "remove" || ask.why === "change" ? -card(c) : ask.why === "upgrade" ? card(c, 1) - card(c) : card(c));
      return picks.reduce((x, y) => (by(y.c) > by(x.c) ? y : x)).a;
    }
    return most(acts, worth) ?? acts.find((a) => a.do === "pass" || a.do === "decline" || a.do === "leave") ?? acts[0];
  };

  const player = (choose: typeof knows) => (seed: number): Player => {
    const d = loose(seed);
    const fight = fighter(book.door, d);
    return (s) => {
      if (s.place.at === "fight" && s.asks.length === 0) return fight(s.place.fight);
      const acts = run.legal(s);
      // Of a place or an ask of the game's own nothing is known here: anything there will do.
      const at = s.asks[0]?.ask ?? s.place.at;
      const own = at in (book.places ?? {}) || at in (book.asks ?? {});
      return ((own ? undefined : choose(s, acts)) ?? pick(d, acts)).key;
    };
  };
  return { looks: player(looks), knows: player(knows) };
}
