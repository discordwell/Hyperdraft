// The registry of verbs. A verb is one entry: what it does, how it is said and what it is worth. Salvage, signals and what
// people do between fights are lists of verbs in use; their text and their worth come from here and are written nowhere
// else. What a part does is the fight's: here it has its words, its grip and its places.

import { fill } from "./fill.ts";
import type { Arm, Came, Card, CardInDeck, Face, Family, Person, Rarity, Rules, Use, Way, Worded } from "./types.ts";

/** What a verb may look at when it is weighed, or asked whether it can be done. */
export type Look = {
  readonly act: number;
  readonly blood: number;
  readonly bloodMax: number;
  readonly containers: number;
  readonly racks: number;
  readonly lights: number;
  readonly lightsMax: number;
  /** What she can still be told of: there is one ahead, and she does not know. */
  readonly knowable: readonly string[];
  /** Whether somebody who is promised now can still come back. */
  comes(id: string): boolean;
  /** What the best choice on the page of that event is worth to her as she is now. For the test players; no rule reads it. */
  page(id: string): number;
  readonly deck: readonly CardInDeck[];
  readonly people: readonly string[];
  readonly arms: readonly string[];
};

/**
 * One verb. `P` is its numbers, `C` the hands it acts with: what the place it is said in lets it do.
 * A verb with `run` happens at a moment. A verb with `rule` stands as long as its person is aboard.
 */
export type Verb<P, C = never> = {
  run?(c: C, p: P, t: Tongue<C>): void;
  rule?(rules: Rules, p: P): void;
  /** Whether it can be done, for a price that must be paid. Absent: always. */
  can?(at: Look, p: P, t: Tongue<C>): boolean;
  /** Whether it would come to nothing now, for a gain: a choice that gains nothing cannot be made. Absent: never. */
  idle?(at: Look, p: P, t: Tongue<C>): boolean;
  /** Without a full stop: "Take on 2 containers". With `came`, what it will come to now; `then`: that hangs on a later press. `free`: nothing is paid for it. */
  words(p: P, t: Tongue<C>, came?: Came | "then", free?: boolean): string;
  /** In points of blood: done once, or standing for a whole run. A price is worth less than nothing. */
  worth(p: P, at: Look, t: Tongue<C>): number;
};

/** Gives a verb its types; use it for every entry of a table. */
export const verb = <P extends object, C = never>(v: Verb<P, C>): Verb<P, C> => v;

/** A table holds verbs of every kind: each keeps its own types, which `UseOf` reads back. */
export type VerbTable = Readonly<Record<string, Verb<any, any>>>;

/** Every way a table's verbs can be used: content written with it cannot name a wrong verb or a wrong number. */
export type UseOf<T extends VerbTable> = { [K in keyof T & string]: { readonly v: K } & (T[K] extends Verb<infer P, infer _> ? P : never) }[keyof T & string];

/** A piece of a part's text. `changed`: growing further put it there. */
export type Span = { readonly text: string; readonly changed: boolean };

/** A part as it is read: as it is taken (`way` null), or grown further one of its two ways. */
export type CardView = Face & {
  readonly id: string;
  readonly way: Way | "both" | null;
  readonly name: string;
  readonly gripChanged: boolean;
  readonly placesChanged: boolean;
  readonly spans: readonly Span[];
  readonly rarity: Rarity;
  readonly family: Family;
  readonly looks: string;
  /** It can still grow further. */
  readonly more: boolean;
};

export type Lexicon = {
  readonly verbs: VerbTable;
  readonly cards: Readonly<Record<string, Card>>;
  readonly people: Readonly<Record<string, Person>>;
  readonly arms: Readonly<Record<string, Arm>>;
  readonly names: Readonly<Record<string, string>>;
  /** What several verbs do, as one text. */
  readonly told: (lines: readonly string[]) => string;
  /** In points of blood, over a whole run: what a part, or a person, is worth to her. For the test players and the odds; no rule reads it. */
  readonly worth: { card(id: string, way: Way | null): number; person(id: string): number };
};

/** The registry at work, for one game's content. */
export type Tongue<C> = {
  name(id: string): string;
  run(c: C, uses: readonly Use[]): void;
  can(uses: readonly Use[], at: Look): boolean;
  /** Whether none of these would come to anything. */
  idle(uses: readonly Use[], at: Look): boolean;
  /** `came`, one for each use: they are said as they will come out, and not as they are written. */
  words(uses: readonly Use[], came?: readonly (Came | "then" | undefined)[], free?: boolean): string;
  worth(uses: readonly Use[], at: Look): number;
  /** The base numbers as these people and arms bend them. */
  rules(base: Rules, people: readonly string[], arms: readonly string[]): Rules;
  /** Whether a part can grow further at all. */
  more(id: string): boolean;
  /** `both`: for a part in the deck that has grown its other way as well (`CardInDeck.both`). */
  card(id: string, way: Way | "both" | null): CardView;
  cardWorth(id: string, way: Way | null): number;
  /** What a person or a kind of arm does, in words: what they give and then what they ask for it. */
  personWords(id: string): string;
  personGives(id: string): string;
  personAsks(id: string): string | null;
  personWorth(id: string): number;
};

export function tongue<C>(lex: Lexicon): Tongue<C> {
  const verbOf = (u: Use): Verb<Use, C> => {
    const v = lex.verbs[u.v];
    if (!v) throw new Error(`no verb "${u.v}"`);
    return v as Verb<Use, C>;
  };
  const cardOf = (id: string): Card => {
    const c = lex.cards[id];
    if (!c) throw new Error(`no part "${id}"`);
    return c;
  };
  const ruleOf = (id: string): Pick<Person, "fight" | "run"> => {
    const a = lex.people[id] ?? lex.arms[id];
    if (!a) throw new Error(`nobody "${id}"`);
    return a;
  };

  const wordsOf = (id: string): Worded | undefined => ruleOf(id).fight ?? ruleOf(id).run;

  const t: Tongue<C> = {
    name: (id) => lex.names[id] ?? id,
    run(c, uses) {
      for (const u of uses) {
        const v = verbOf(u);
        if (!v.run) throw new Error(`"${u.v}" stands; it cannot be done`);
        v.run(c, u, t);
      }
    },
    can: (uses, at) => uses.every((u) => verbOf(u).can?.(at, u, t) ?? true),
    idle: (uses, at) => uses.length > 0 && uses.every((u) => verbOf(u).idle?.(at, u, t) ?? false),
    words: (uses, came, free) => lex.told(uses.map((u, i) => verbOf(u).words(u, t, came?.[i], free))),
    worth: (uses, at) => uses.reduce((sum, u) => sum + verbOf(u).worth(u, at, t), 0),
    rules(base, people, arms) {
      const rules = { ...base };
      for (const id of [...people, ...arms]) for (const u of ruleOf(id).run?.always ?? []) verbOf(u).rule?.(rules, u);
      return rules;
    },
    more: (id) => cardOf(id).ways !== null,
    card(id, way) {
      const c = cardOf(id);
      const f: Face = (way === null ? null : way === "both" ? c.both : c.ways?.[way]) ?? c;
      return {
        id, way, called: f.called, text: f.text, grip: f.grip, places: f.places, name: t.name(id), gripChanged: f.grip !== c.grip, placesChanged: f.places !== c.places, spans: marked(c.text, f.text),
        rarity: c.rarity, family: c.family, looks: c.looks, more: way === null && c.ways !== null,
      };
    },
    cardWorth: (id, way) => lex.worth.card(id, way),
    personWords: (id) => [t.personGives(id), t.personAsks(id) ?? ""].join(" ").trim(),
    personGives(id) {
      const said = wordsOf(id);
      return said ? fill(said.text, said.n) : "";
    },
    personAsks(id) {
      const said = wordsOf(id);
      return said?.asks ? fill(said.asks.text, said.n) : null;
    },
    personWorth: (id) => lex.worth.person(id),
  };
  return t;
}

/** `after` in pieces, those that `before` does not have marked. */
export function marked(before: string, after: string): Span[] {
  const cut = (s: string): string[] => s.match(/[\p{L}\p{N}'%+-]+|\s+|./gu) ?? [];
  const a = cut(before);
  const b = cut(after);
  // The longest run of pieces both texts share, counted from each pair of places to the end.
  const same: number[][] = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  const at = (i: number, j: number): number => same[i]?.[j] ?? 0;
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) (same[i] as number[])[j] = a[i] === b[j] ? at(i + 1, j + 1) + 1 : Math.max(at(i + 1, j), at(i, j + 1));
  const fresh = b.map(() => true);
  for (let i = 0, j = 0; i < a.length && j < b.length; ) {
    if (a[i] === b[j]) fresh[(i++, j++)] = false;
    else if (at(i + 1, j) >= at(i, j + 1)) i++;
    else j++;
  }
  const spans: Span[] = [];
  b.forEach((text, j) => {
    // A space is marked only between two marked words.
    const changed = /^\s/.test(text) ? fresh[j - 1] === true && fresh[j + 1] === true : fresh[j] === true;
    const last = spans.at(-1);
    if (last?.changed === changed) spans[spans.length - 1] = { text: last.text + text, changed };
    else spans.push({ text, changed });
  });
  return spans;
}
