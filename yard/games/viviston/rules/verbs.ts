// The registry of verbs. A verb is one entry: what it does, how it is said, what it is worth, what it makes and what
// it reads. Cards, people, arms, salvage and signals are lists of verbs in use; their text and their worth come from
// here and are written nowhere else. The run brings its verbs (run-verbs.ts) and the fight brings its own.

import type { Arm, Card, CardInDeck, Face, Family, Hook, Person, Rarity, Rules, Use, Way } from "./types.ts";

/** What a verb may look at when it is weighed, or asked whether it can be done. */
export type Look = {
  readonly act: number;
  readonly acts: number;
  readonly blood: number;
  readonly bloodMax: number;
  readonly containers: number;
  readonly racks: number;
  readonly lights: number;
  readonly lightsMax: number;
  /** What a day costs in blood once no quarter is lit. */
  readonly dark: number;
  /** What she can still be told of: there is one ahead, and she does not know. */
  readonly knowable: readonly string[];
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
  /** Without a full stop: "Take on 2 containers". */
  words(p: P, t: Tongue<C>): string;
  /** In points of blood: done once, or standing for a whole run. A price is worth less than nothing. */
  worth(p: P, at: Look, t: Tongue<C>): number;
  /** The things it makes more of, and the things it is better for having: cards that share one belong together. */
  makes?: readonly string[];
  reads?: readonly string[];
  /** It asks the player for cards of the deck, so what it is said with can wait for the answer. */
  picks?: true;
  /** What the player must point at to say it. */
  aims?: "foe" | "place";
  /** The verbs it holds inside, whose things it makes and reads too. */
  inner?(p: P): readonly Use[];
};

/** Gives a verb its types; use it for every entry of a table. */
export const verb = <P extends object, C = never>(v: Verb<P, C>): Verb<P, C> => v;

/** A table holds verbs of every kind: each keeps its own types, which `UseOf` reads back. */
export type VerbTable = Readonly<Record<string, Verb<any, any>>>;

/** Every way a table's verbs can be used: content written with it cannot name a wrong verb or a wrong number. */
export type UseOf<T extends VerbTable> = { [K in keyof T & string]: { readonly v: K } & (T[K] extends Verb<infer P, infer _> ? P : never) }[keyof T & string];

/** A piece of a card's text. `changed`: growing further put it there. */
export type Span = { readonly text: string; readonly changed: boolean };

/** A part as it is read: as it is taken (`way` null), or grown further one of its two ways. */
export type CardView = {
  readonly id: string;
  readonly way: Way | null;
  readonly name: string;
  readonly hands: number | null;
  readonly handsChanged: boolean;
  readonly text: string;
  readonly spans: readonly Span[];
  readonly rarity: Rarity;
  readonly family: Family;
  readonly looks: string;
  readonly build: string;
  readonly aims: "foe" | "place" | null;
  /** It can still grow further. */
  readonly more: boolean;
};

/** The sentences around the verbs, in the world's words. */
export type Phrases = {
  /** Joins a person's moment to what they do then: "After a fight, heal 4". */
  readonly when: Readonly<Record<string, (every: number) => string>>;
  /** A card that cannot be played. */
  readonly unplayable: string;
};

export type Lexicon = {
  readonly verbs: VerbTable;
  readonly cards: Readonly<Record<string, Card>>;
  readonly people: Readonly<Record<string, Person>>;
  readonly arms: Readonly<Record<string, Arm>>;
  readonly names: Readonly<Record<string, string>>;
  readonly phrases: Phrases;
  /** How often each moment comes in a run, to weigh what waits for it. */
  readonly often: Readonly<Record<string, number>>;
  /** What a hand is worth, in points of blood: a card pays for the hands it wants. */
  readonly hand: number;
  /** What a card that cannot be played costs, by taking a place in the hand. */
  readonly dead: number;
  /** What each card that shares a thing with it adds to a card. */
  readonly fit: number;
};

/** The registry at work, for one game's content. */
export type Tongue<C> = {
  name(id: string): string;
  run(c: C, uses: readonly Use[]): void;
  can(uses: readonly Use[], at: Look): boolean;
  /** Whether none of these would come to anything. */
  idle(uses: readonly Use[], at: Look): boolean;
  words(uses: readonly Use[]): string;
  worth(uses: readonly Use[], at: Look): number;
  makes(uses: readonly Use[]): readonly string[];
  reads(uses: readonly Use[]): readonly string[];
  /** What must be pointed at to say these, or null. */
  aims(uses: readonly Use[]): "foe" | "place" | null;
  /** Whether saying this asks the player to pick cards of the deck. */
  picks(use: Use): boolean;
  /** The base numbers as these people and arms bend them. */
  rules(base: Rules, people: readonly string[], arms: readonly string[]): Rules;
  face(id: string, way: Way | null): Face;
  /** Whether a part can grow further at all. */
  more(id: string): boolean;
  card(id: string, way: Way | null): CardView;
  /** What a card brings to a deck: what it does for its hands, and what the deck has that goes with it. */
  cardWorth(id: string, way: Way | null, at: Look): number;
  /** What a person or a kind of arm does, in words. */
  personWords(id: string): string;
  personWorth(id: string, at: Look): number;
};

/** How many partners in a deck still make a card better. */
const PARTNERS = 4;

export function tongue<C>(lex: Lexicon): Tongue<C> {
  const verbOf = (u: Use): Verb<Use, C> => {
    const v = lex.verbs[u.v];
    if (!v) throw new Error(`no verb "${u.v}"`);
    return v as Verb<Use, C>;
  };
  const cardOf = (id: string): Card => {
    const c = lex.cards[id];
    if (!c) throw new Error(`no card "${id}"`);
    return c;
  };
  const personOf = (id: string): Pick<Person, "always" | "when"> => {
    const a = lex.people[id] ?? lex.arms[id];
    if (!a) throw new Error(`nobody "${id}"`);
    return a;
  };
  const kinds = (uses: readonly Use[], of: "makes" | "reads"): string[] => [
    ...new Set(uses.flatMap((u) => [...(verbOf(u)[of] ?? []), ...kinds(verbOf(u).inner?.(u) ?? [], of)])),
  ];
  const faces = new Map<string, Face>();
  const aims = (uses: readonly Use[]): "foe" | "place" | null => uses.map((u) => verbOf(u).aims).find((a) => a !== undefined) ?? null;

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
    words: (uses) => uses.map((u) => `${verbOf(u).words(u, t)}.`).join(" "),
    worth: (uses, at) => uses.reduce((sum, u) => sum + verbOf(u).worth(u, at, t), 0),
    makes: (uses) => kinds(uses, "makes"),
    reads: (uses) => kinds(uses, "reads"),
    aims,
    picks: (u) => verbOf(u).picks === true,
    rules(base, people, arms) {
      const rules = { ...base };
      for (const id of [...people, ...arms]) for (const u of personOf(id).always ?? []) verbOf(u).rule?.(rules, u);
      return rules;
    },
    face(id, way) {
      const key = `${id}+${way ?? ""}`;
      const had = faces.get(key);
      if (had) return had;
      const c = cardOf(id);
      const face: Face = { hands: c.hands, does: c.does, ...(way ? c.ways?.[way] : {}) };
      faces.set(key, face);
      return face;
    },
    more: (id) => cardOf(id).ways !== null,
    card(id, way) {
      const c = cardOf(id);
      const f = t.face(id, way);
      const before = t.face(id, null);
      const say = (x: Face): string => [...(x.hands === null ? [lex.phrases.unplayable] : []), t.words(x.does)].filter(Boolean).join(" ");
      const text = say(f);
      return {
        id, way, text, name: t.name(id), hands: f.hands, handsChanged: f.hands !== before.hands, spans: marked(say(before), text),
        rarity: c.rarity, family: c.family, looks: c.looks, build: c.build, aims: f.hands === null ? null : aims(f.does), more: way === null && t.more(id),
      };
    },
    cardWorth(id, way, at) {
      const f = t.face(id, way);
      const others = at.deck.filter((c) => c.id !== id).map((c) => t.face(c.id, c.way).does);
      const partners = (mine: readonly string[], theirs: "makes" | "reads"): number =>
        mine.reduce((sum, k) => sum + Math.min(PARTNERS, others.filter((o) => t[theirs](o).includes(k)).length), 0);
      return t.worth(f.does, at) - (f.hands === null ? lex.dead : f.hands * lex.hand) + lex.fit * (partners(t.makes(f.does), "reads") + partners(t.reads(f.does), "makes"));
    },
    personWords(id) {
      const a = personOf(id);
      return [...(a.always ? [t.words(a.always)] : []), ...(a.when ?? []).map((h) => hookWords(h))].join(" ");
    },
    personWorth(id, at) {
      const a = personOf(id);
      const often = (on: string): number => lex.often[on] ?? 1;
      const run = t.worth(a.always ?? [], at) + (a.when ?? []).reduce((sum, h) => sum + (t.worth(h.does, at) * often(h.on)) / (h.every ?? 1), 0);
      return (run * (4 - at.act)) / 3;
    },
  };
  function hookWords(h: Hook): string {
    const when = lex.phrases.when[h.on];
    if (!when) throw new Error(`no words for the moment "${h.on}"`);
    const says = when(h.every ?? 1);
    // A moment with no words is now, and goes without saying.
    return says === "" ? t.words(h.does) : `${says}, ${clause(t.words(h.does))}`;
  }
  return t;
}

const lower = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);
/** Sentences as one, to stand after the moment they wait for. */
const clause = (s: string): string => lower(s).replace(/\. (.)/g, (_, c: string) => `, ${c.toLowerCase()}`);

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
