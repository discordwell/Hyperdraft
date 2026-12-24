// The words on a card that carry a rule, and what each of them means. What it means is the wiki's own sentence
// (wiki/fight.ts); nothing is explained here a second time.

import { findHits, formMatchers } from "../../../../packages/wiki/src/match.ts";
import { WORDS } from "../../wiki/fight.ts";
import { pieces, RULE_LIST } from "../../wiki/pages.ts";
import type { Fight, Rules } from "../fight/seam.ts";
import { handsOn } from "../fight/seam.ts";
import { NOW } from "./words.ts";

/** The words that open wherever they stand on a card. "held" and "caught" were asked for so by the lead, 2026-12-23; the others carry a rule as they do. */
export const OPENS = ["held", "caught", "pull", "squeeze", "slip", "let-go", "tire", "limp", "place", "drift", "spent", "wreck", "shell", "bleed", "blunt"] as const;
const opens: ReadonlySet<string> = new Set(OPENS);
/** What the wiki says of a word, among those of the fight or of the whole way: a wreck is a thing of both. */
const wordOf = (word: string): { readonly name: string; readonly short: string; readonly forms: readonly string[]; readonly inFight?: readonly string[] | undefined } | undefined => WORDS[word] ?? RULE_LIST.find((r) => r.id === word);

export type Bit = { readonly text: string; /** Its id among the wiki's words; null: it says nothing by itself. */ readonly word: string | null };
const terms = OPENS.flatMap((word) => { const it = wordOf(word); return it === undefined ? [] : [{ word, matchers: formMatchers([...it.forms, ...(it.inFight ?? [])]) }]; });
/** "wreck, missile and caught ship" is one thing to the wiki, and has three words in it that open. */
function* within(text: string, to: string | null): Generator<Bit> {
  if (to === null || !to.startsWith("t:")) return yield { text, word: null };
  if (opens.has(to.slice(2))) return yield { text, word: to.slice(2) };
  let at = 0;
  for (const h of to === "t:thing" ? findHits(terms, text) : []) {
    yield { text: text.slice(at, h.start), word: null };
    yield { text: text.slice(h.start, h.end), word: h.term.word };
    at = h.end;
  }
  yield { text: text.slice(at), word: null };
}
const cut = new Map<string, readonly Bit[]>();
/** A text in pieces, those that open marked. */
export function bits(text: string): readonly Bit[] {
  let it = cut.get(text);
  if (it === undefined) {
    const all: Bit[] = [];
    for (const b of pieces(text, undefined, true).flatMap((p) => [...within(p.text, p.to)])) {
      const last = all.at(-1);
      if (b.word === null && last?.word === null) all[all.length - 1] = { text: last.text + b.text, word: null };
      else if (b.text !== "") all.push(b);
    }
    cut.set(text, (it = all));
  }
  return it;
}

export type Meaning = { readonly name: string; readonly says: string; /** Its numbers at this moment, a line each. */ readonly now: readonly string[] };
/** What the numbers of a word are now, for a card that lies in a fight. */
export type Moment = (word: string) => readonly string[];
export function meaning(word: string, now?: Moment): Meaning | null {
  const it = wordOf(word);
  return it === undefined ? null : { name: it.name, says: it.short, now: now?.(word) ?? [] };
}

const moments = new WeakMap<Fight, Moment>();
/** The numbers of the fight as it is shown: how much of each ship's pull is held, and what has a hand on it. One fight, one moment: another is another. */
export function momentOf(rules: Pick<Rules, "pull" | "gripOn" | "caught" | "who" | "tell">, f: Fight): Moment {
  let it = moments.get(f);
  if (it === undefined) moments.set(f, (it = numbers(rules, f)));
  return it;
}
function numbers(rules: Pick<Rules, "pull" | "gripOn" | "caught" | "who" | "tell">, f: Fight): Moment {
  return (word) => {
    if (word === "caught" || word === "pull") {
      const lines = new Map<string, { readonly who: string; readonly say: (who: string) => string; n: number }>();
      // Those that are being held come first.
      for (const x of [...f.foes].sort((a, b) => rules.gripOn(f, b.id) - rules.gripOn(f, a.id))) {
        const pull = rules.pull(f, x), grip = rules.gripOn(f, x.id), who = rules.who(x.kind);
        if (pull === null) continue;
        const say = (name: string): string => NOW.caught(name, grip, pull, rules.caught(f, x)), had = lines.get(say(who));
        if (had === undefined) lines.set(say(who), { who, say, n: 1 }); else had.n += 1;
      }
      return [...lines.values()].map(({ who, say, n }) => say(NOW.times(who, n)));
    }
    if (word !== "held") return [];
    const ids = [...new Set(f.arms.flatMap((a) => (a.on === null ? [] : [a.on, ...(a.also ?? [])])))];
    return ids.length === 0 ? [NOW.none] : ids.map((id) => { const foe = f.foes.find((x) => x.id === id); return NOW.held(foe === undefined ? (rules.tell(f, id)?.title ?? "") : rules.who(foe.kind), handsOn(f, id).length); });
  };
}
