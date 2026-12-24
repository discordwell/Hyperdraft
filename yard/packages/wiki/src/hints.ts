// What a game's own people tell a player beside the rules: how to play, ways to win, what beginners get wrong, what helps
// against each foe, what goes well with a card. The owner, 2026-12-24: "The wiki does need sections, like a how-to-play,
// card lists, event lists, that sort of thing. If it provides gameplay hints I think that's actually good."
//
// One file a game, `yard/games/<id>/wiki/hints.ts`, which exports `hints: Hints`. A card game outside `yard/` gives the
// same as JSON. Every wiki reads this one form, whatever draws it.
//
// Browser-safe: it imports types only.

/** A plan a deck can follow. `cards` and `relics` are ids of the game's content: what the plan is built on, the ones to look for first. */
export type Way = { readonly name: string; readonly lines: readonly string[]; readonly cards?: readonly string[]; readonly relics?: readonly string[] };

/** What goes well with a card or a relic, by ids; `line` says why, where the two alone do not show it. */
export type Pair = { readonly cards?: readonly string[]; readonly relics?: readonly string[]; readonly line?: string };

/**
 * Lines are plain sentences to the player ("you"), each true of the rules as they are now. The wiki links the names of
 * the game's things in them by itself; `[Name]` links one it would not find, by the name on its face.
 */
export type Hints = {
  /** How to play, as one tells a friend: what one does in a turn, what makes it hard, how a run goes. Five to eight lines. */
  readonly play: readonly string[];
  /** Three to five ways to win. */
  readonly ways: readonly Way[];
  /** About ten things a beginner gets wrong. The first sentence of each says what they do, the rest what to do instead. */
  readonly mistakes: readonly string[];
  /** One line for every foe, by its whole id: what helps against it. A foe held back until its act holds back its line too. */
  readonly helps: Readonly<Record<string, string>>;
  /** By the id of a card or a relic: what goes well with it. */
  readonly pairs?: Readonly<Record<string, Pair>>;
  /**
   * Words a player would type for a page before they know the game's own, by the page's address (`c:<card>`, `r:<relic>`,
   * `e:<foe>`, `t:<term>`). A game with `wiki/terms.ts` has them there already (`GameTerms.asks`) and leaves this out.
   */
  readonly asks?: Readonly<Record<string, readonly string[]>>;
};

/** The ids the hints may name, and the foes that need a line. */
export type HintIds = { readonly cards: ReadonlySet<string>; readonly relics: ReadonlySet<string>; readonly foes: ReadonlySet<string> };

/** Where a full stop ends no sentence. */
const SHORT = /\b(?:Mr|Mrs|Ms|Dr|St|No)$/;

/** A mistake as two parts: what beginners do, and what to do instead ("" where the line has one sentence). */
export function mistakeOf(line: string): { readonly wrong: string; readonly instead: string } {
  for (const { index } of line.matchAll(/[.!?](?=\s+["“A-Z0-9[])/g)) {
    if (!SHORT.test(line.slice(0, index))) return { wrong: line.slice(0, index + 1), instead: line.slice(index + 1).trim() };
  }
  return { wrong: line, instead: "" };
}

/** What is missing from a game's hints, or names what the game does not have. Advice: each a line for whoever writes them. */
export function hintFaults(h: Hints, ids: HintIds): string[] {
  const out: string[] = [];
  const known = (where: string, xs: readonly string[] | undefined, among: ReadonlySet<string>, what: string): void => {
    for (const x of xs ?? []) if (!among.has(x)) out.push(`${where}: no ${what} has the id ${x}`);
  };
  if (h.play.length === 0) out.push("play: nothing says how to play");
  if (h.ways.length === 0) out.push("ways: no way to win is told");
  if (h.mistakes.length === 0) out.push("mistakes: none is told");
  for (const w of h.ways) {
    known(`ways, ${w.name}`, w.cards, ids.cards, "card");
    known(`ways, ${w.name}`, w.relics, ids.relics, "relic");
    if ((w.cards?.length ?? 0) + (w.relics?.length ?? 0) === 0) out.push(`ways, ${w.name}: it names nothing it is built on`);
  }
  for (const id of Object.keys(h.helps)) if (!ids.foes.has(id)) out.push(`helps: no foe has the id ${id}`);
  for (const id of ids.foes) if ((h.helps[id] ?? "") === "") out.push(`helps: ${id} has no line`);
  for (const [id, p] of Object.entries(h.pairs ?? {})) {
    if (!ids.cards.has(id) && !ids.relics.has(id)) out.push(`pairs: nothing has the id ${id}`);
    known(`pairs, ${id}`, p.cards, ids.cards, "card");
    known(`pairs, ${id}`, p.relics, ids.relics, "relic");
  }
  return out;
}
