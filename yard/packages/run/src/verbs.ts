// The registry of verbs. A verb is one entry: what it does, how it is said, what it is worth, what it makes and what
// it reads. Cards, artifacts, foes, rests and events are lists of verbs in use; their text and their worth come from
// here and are written nowhere else. The run brings its verbs (run-verbs.ts) and the fight brings its own.

import type { Artifact, Card, CardInDeck, Face, Hook, Rarity, Rules, Use } from "./types.ts";

/** What a verb may look at when it is weighed, or asked whether it can be done. */
export type Look<Own = unknown> = {
  readonly act: number;
  /** How many acts a run has. */
  readonly acts: number;
  readonly health: number;
  readonly healthMax: number;
  /** Absent: the game has none. */
  readonly gold?: number | undefined;
  readonly deck: readonly CardInDeck[];
  readonly artifacts: readonly string[];
  /** What the game keeps in the state for itself. */
  readonly own?: Own;
};

/**
 * One verb. `P` is its numbers, `C` the hands it acts with: what the place it is said in lets it do.
 * A verb with `run` happens at a moment. A verb with `rule` stands as long as its artifact is held.
 */
export type Verb<P, C = never> = {
  run?(c: C, p: P, t: Tongue<C>): void;
  rule?(rules: Rules, p: P): void;
  /** Whether it can be done, for a price that must be paid. Absent: always. */
  can?(at: Look, p: P, t: Tongue<C>): boolean;
  /** Without a full stop: "Gain 15 gold". */
  words(p: P, t: Tongue<C>): string;
  /** The same with what it comes to at this moment, where a page says it: a rest that mends more than is broken. Absent: what it says. */
  comes?(p: P, at: Look): P;
  /** In points of health: done once, or standing for a whole run. A price is worth less than nothing. */
  worth(p: P, at: Look, t: Tongue<C>): number;
  /** The things it makes more of, and the things it is better for having: cards that share one belong together. */
  makes?: readonly string[];
  reads?: readonly string[];
  /** It asks the player for cards of the deck, so what it is said with can wait for the answer. */
  picks?: true;
  /** What the player must point at to say it. */
  aims?: "foe" | "place";
  /** The verbs it holds inside, whose things it makes, reads and needs too. */
  inner?(p: P): readonly Use[];
  /** What the Book has to hold for it to be done: `runOf` looks before anybody plays. */
  needs?(p: P): readonly Need[];
};

/** A part of the Book, and which one of its things by id; or a group of this rank, in every act the verb can be said in. */
export type Need = { readonly part: "cards" | "artifacts" | "events" | "gold" | "offers"; readonly id?: string } | { readonly rank: "fight" | "hard" };

/** Gives a verb its types; use it for every entry of a table. */
export const verb = <P extends object, C = never>(v: Verb<P, C>): Verb<P, C> => v;

/** A table holds verbs of every kind: each keeps its own types, which `UseOf` reads back. */
export type VerbTable = Readonly<Record<string, Verb<any, any>>>;

/** Every way a table's verbs can be used: content written with it cannot name a wrong verb or a wrong number. */
export type UseOf<T extends VerbTable> = { [K in keyof T & string]: { readonly v: K } & (T[K] extends Verb<infer P, infer _> ? P : never) }[keyof T & string];

/** A piece of a card's text. `changed`: the last upgrade put it there. */
export type Span = { readonly text: string; readonly changed: boolean };

/** A card as it is read, at one level. */
export type CardView = {
  readonly id: string;
  readonly level: number;
  readonly name: string;
  readonly cost: number | null;
  readonly costChanged: boolean;
  readonly text: string;
  readonly spans: readonly Span[];
  readonly rarity: Rarity;
  readonly build: string;
  readonly aims: "foe" | "place" | null;
  /** It can be upgraded once more. */
  readonly more: boolean;
};

/** The sentences around the verbs, in the world's words. */
export type Phrases = {
  /** Joins an artifact's moment to what it does then: "After a fight, heal 4". */
  readonly when: Readonly<Record<string, (every: number) => string>>;
  /** Something an artifact adds to rests. */
  rest(words: string): string;
  /** A card that cannot be played. */
  readonly unplayable: string;
};

/** What cards and artifacts are weighed by, in points of health: the test players choose by it, and no rule does. */
export type Weights = {
  /** How often each moment comes in a run, to weigh what waits for it. */
  readonly often: Readonly<Record<string, number>>;
  /** What an energy is worth: a card pays for its cost. */
  readonly energy: number;
  /** What a card that cannot be played costs, by taking a place in the hand. */
  readonly dead: number;
  /** What each card that shares a thing with it adds to a card, and how many such partners in a deck still make it better. */
  readonly fit: number;
  readonly partners: number;
  /** What one more thing to choose from at every rest is worth, as a share of doing it there each time. */
  readonly rest: number;
};

export type Lexicon = {
  readonly verbs: VerbTable;
  readonly cards: Readonly<Record<string, Card>>;
  readonly artifacts?: Readonly<Record<string, Artifact>>;
  /** The name of a thing by its id; one without is called by its id. */
  readonly names?: Readonly<Record<string, string>>;
  /** For artifacts, and for cards that cannot be played. */
  readonly phrases?: Phrases;
  readonly weigh?: Weights;
};

/** The registry at work, for one game's content. */
export type Tongue<C> = {
  name(id: string): string;
  run(c: C, uses: readonly Use[]): void;
  can(uses: readonly Use[], at: Look): boolean;
  /** The first of them that cannot be done, by its verb; null where all can. */
  shut(uses: readonly Use[], at: Look): string | null;
  words(uses: readonly Use[]): string;
  /** These as they come to at this moment (`Verb.comes`). */
  comes(uses: readonly Use[], at: Look): readonly Use[];
  worth(uses: readonly Use[], at: Look): number;
  makes(uses: readonly Use[]): readonly string[];
  reads(uses: readonly Use[]): readonly string[];
  /** What must be pointed at to say these, or null. */
  aims(uses: readonly Use[]): "foe" | "place" | null;
  /** Whether saying this asks the player to pick cards of the deck. */
  picks(use: Use): boolean;
  needs(uses: readonly Use[]): readonly Need[];
  /** The base numbers as these artifacts bend them. */
  rules(base: Rules, artifacts: readonly string[]): Rules;
  face(id: string, level: number): Face;
  /** Whether a card can be upgraded past this level. */
  more(id: string, level: number): boolean;
  card(id: string, level: number): CardView;
  /** What a card brings to a deck: what it does for its cost, and what the deck has that goes with it. */
  cardWorth(id: string, level: number, at: Look): number;
  artifactWords(id: string): string;
  artifactWorth(id: string, at: Look): number;
};

const NO_WEIGHTS: Weights = { often: {}, energy: 0, dead: 0, fit: 0, partners: 0, rest: 0 };

export function tongue<C>(lex: Lexicon): Tongue<C> {
  const by = lex.weigh ?? NO_WEIGHTS;
  const verbOf = (u: Use): Verb<Use, C> => {
    const v = lex.verbs[u.v];
    if (!v) throw new Error(`no verb "${u.v}": the tongue was given none of that name`);
    return v as Verb<Use, C>;
  };
  const cardOf = (id: string): Card => {
    const c = lex.cards[id];
    if (!c) throw new Error(`no card "${id}": the tongue was given none of that name`);
    return c;
  };
  const artifactOf = (id: string): Artifact => {
    const a = lex.artifacts?.[id];
    if (!a) throw new Error(`no artifact "${id}": the tongue was given none of that name`);
    return a;
  };
  const phrases = (): Phrases => {
    if (!lex.phrases) throw new Error("the lexicon has no phrases");
    return lex.phrases;
  };
  const kinds = (uses: readonly Use[], of: "makes" | "reads"): string[] => [
    ...new Set(uses.flatMap((u) => [...(verbOf(u)[of] ?? []), ...kinds(verbOf(u).inner?.(u) ?? [], of)])),
  ];
  const faces = new Map<string, Face>();
  const aims = (uses: readonly Use[]): "foe" | "place" | null => uses.map((u) => verbOf(u).aims).find((a) => a !== undefined) ?? null;

  const t: Tongue<C> = {
    name: (id) => lex.names?.[id] ?? id,
    run(c, uses) {
      for (const u of uses) {
        const v = verbOf(u);
        if (!v.run) throw new Error(`"${u.v}" stands; it cannot be done`);
        v.run(c, u, t);
      }
    },
    can: (uses, at) => t.shut(uses, at) === null,
    shut: (uses, at) => uses.find((u) => verbOf(u).can?.(at, u, t) === false)?.v ?? null,
    // What is done three times over is said once: "Hand somebody 6 hours, three times."
    words: (uses) => uses.map((u) => verbOf(u).words(u, t)).reduce<{ readonly say: string; n: number }[]>((all, say) => (all.at(-1)?.say === say ? (all.at(-1)!.n++, all) : [...all, { say, n: 1 }]), []).map(({ say, n }) => `${say}${n === 1 ? "" : n === 2 ? ", twice" : `, ${["three", "four", "five", "six"][n - 3] ?? n} times`}.`).join(" "),
    comes: (uses, at) => uses.map((u) => verbOf(u).comes?.(u, at) ?? u),
    worth: (uses, at) => uses.reduce((sum, u) => sum + verbOf(u).worth(u, at, t), 0),
    makes: (uses) => kinds(uses, "makes"),
    reads: (uses) => kinds(uses, "reads"),
    aims,
    picks: (u) => verbOf(u).picks === true,
    needs: (uses) => uses.flatMap((u) => [...(verbOf(u).needs?.(u) ?? []), ...t.needs(verbOf(u).inner?.(u) ?? [])]),
    rules(base, artifacts) {
      const rules = { ...base };
      for (const id of artifacts) for (const u of artifactOf(id).always ?? []) verbOf(u).rule?.(rules, u);
      return rules;
    },
    face(id, level) {
      const key = `${id}+${level}`;
      const had = faces.get(key);
      if (had) return had;
      const c = cardOf(id);
      const face = c.up.slice(0, level).reduce<Face>((f, up) => ({ ...f, ...up }), { cost: c.cost, does: c.does });
      faces.set(key, face);
      return face;
    },
    more: (id, level) => level < cardOf(id).up.length,
    card(id, level) {
      const c = cardOf(id);
      const f = t.face(id, level);
      const before = level > 0 ? t.face(id, level - 1) : f;
      const say = (x: Face): string => [...(x.cost === null ? [phrases().unplayable] : []), t.words(x.does)].filter(Boolean).join(" ");
      const text = say(f);
      return {
        id, level, text, name: t.name(id), cost: f.cost, costChanged: f.cost !== before.cost, spans: marked(say(before), text),
        rarity: c.rarity, build: c.build, aims: f.cost === null ? null : aims(f.does), more: t.more(id, level),
      };
    },
    cardWorth(id, level, at) {
      const f = t.face(id, level);
      const others = at.deck.filter((c) => c.id !== id).map((c) => t.face(c.id, c.level).does);
      const partners = (mine: readonly string[], theirs: "makes" | "reads"): number =>
        mine.reduce((sum, k) => sum + Math.min(by.partners, others.filter((o) => t[theirs](o).includes(k)).length), 0);
      return t.worth(f.does, at) - (f.cost === null ? by.dead : f.cost * by.energy) + by.fit * (partners(t.makes(f.does), "reads") + partners(t.reads(f.does), "makes"));
    },
    artifactWords(id) {
      const a = artifactOf(id);
      return [
        ...(a.always ? [t.words(a.always)] : []),
        ...(a.when ?? []).map((h) => hookWords(h)),
        ...(a.rest ?? []).map((b) => phrases().rest(clause(t.words(b.does)))),
      ].join(" ");
    },
    artifactWorth(id, at) {
      const a = artifactOf(id);
      const often = (on: string): number => by.often[on] ?? 1;
      const run = t.worth(a.always ?? [], at)
        + (a.when ?? []).reduce((sum, h) => sum + (t.worth(h.does, at) * often(h.on)) / (h.every ?? 1), 0)
        + (a.rest ?? []).reduce((sum, b) => sum + t.worth(b.does, at) * often("rest") * by.rest, 0);
      return (run * (at.acts + 1 - at.act)) / at.acts;
    },
  };
  function hookWords(h: Hook): string {
    const when = phrases().when[h.on];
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
