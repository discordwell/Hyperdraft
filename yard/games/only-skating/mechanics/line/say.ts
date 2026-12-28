// The small words every sentence of the line is made of: a number, a kind and its symbols, a share, a figure. The card
// words (words.ts), the registry of what cards do (effects.ts) and the screens all say them from here.

import { andList } from "../../../../packages/core/src/index.ts";
import type { FoeParts, GodTrick, Kind, LineView, Symbols } from "../types.ts";
import { KINDS } from "../types.ts";

/** "The third trick", "the second bell": by its number, from 1. */
export const NTH = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth"] as const;
/** A number as a card says it: a small whole number as a word, any other as digits. */
export function numberWord(n: number): string {
  return ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n] ?? String(n);
}

/**
 * Who closes in on her: all of them, or by his name the only one who stands. Regression (a reader new to it, 2026-12-27):
 * "They close in for 7" stood beside one clock.
 */
export const whoCloses = (alone: string | null): string => (alone === null ? "They close in" : `${alone} closes in`);
/** A foe's name inside a sentence. */
export const inside = (name: string): string => name.replace(/^The /, "the ");

/** What `who` takes of her Block after an end of the turn, what it wears then where that is another number (a move of its own gives it more), and what else it does. */
export const takesBlockWords = (who: string, n: number, wears: number, ...other: readonly string[]): string => `${who} ${andList([`takes the ${n} Block you have left`, ...(wears === n ? [] : [`wears ${wears} then`]), ...other])}.`;

/** The points on her line that no card on it brought: what lay on it as it began (the last landing's Style, Block she lost), and what came besides. */
export const ofNoCard = (v: Pick<LineView, "cards" | "points">): number => Math.max(0, Math.round((v.points.tricks - v.cards.reduce((n, c) => n + (c.framed !== undefined ? 0 : c.plain ? c.into ?? 0 : c.points), 0)) * 100) / 100);

/** Each kind's word, one and many ("a spin", "spins"; "a hand trick"). The kind of the last is Hands by name. */
export const KIND_WORD: Readonly<Record<Kind, { readonly one: string; readonly many: string }>> = {
  spin: { one: "spin", many: "spins" },
  grind: { one: "grind", many: "grinds" },
  hands: { one: "hand trick", many: "hand tricks" },
  flip: { one: "flip", many: "flips" },
};

/** Each god trick's name (2.5): the 720, Last Rail, Dead Hang, Four Under. Names searched by unit pool (names.py). */
export const GOD_TRICK_NAME: Readonly<Record<GodTrick, string>> = { seven20: "720", lastRail: "Last Rail", deadHang: "Dead Hang", fourUnder: "Four Under" };

/** `n` symbols of a kind: "a spin", "two spins", "three hand tricks". */
export function kindCount(k: Kind, n: number): string {
  return n === 1 ? `a ${KIND_WORD[k].one}` : `${numberWord(n)} ${KIND_WORD[k].many}`;
}

/** Symbols as a list, `first`'s kind first and the rest in `KINDS` order ("a flip and a grind"), "two of each kind" for as many of all four; "" for none. */
export function symbolWords(s: Symbols, first: Kind | null = null): string {
  const each = s.spin ?? 0;
  if (each > 0 && KINDS.every((k) => s[k] === each)) return `${numberWord(each)} of each kind`;
  const order = first === null ? KINDS : [first, ...KINDS.filter((k) => k !== first)];
  return andList(order.filter((k) => (s[k] ?? 0) > 0).map((k) => kindCount(k, s[k]!)));
}

/** A share as a person says it: "a tenth", "a fifth", "a quarter", "a third", "half"; any other as a per cent. */
export function shareWord(x: number): string {
  const near = (y: number): boolean => Math.abs(x - y) < 1e-9;
  const said: readonly (readonly [number, string])[] = [
    [0.1, "a tenth"],
    [0.2, "a fifth"],
    [0.25, "a quarter"],
    [1 / 3, "a third"],
    [0.4, "two fifths"],
    [0.5, "half"],
    [0.6, "three fifths"],
    [2 / 3, "two thirds"],
    [0.75, "three quarters"],
    [0.9, "nine tenths"],
  ];
  return said.find(([y]) => near(y))?.[1] ?? `${Math.round(x * 100)}%`;
}

/** A number as it reads in a rule: at most two places ("0.5", "4.67"). */
export const figure = (x: number): string => String(Number(x.toFixed(2)));

/** A card's words where she holds the Best Trick Medal: it changes what these mean. */
export const medalSaid = (words: string): string => words.replaceAll("the trick before it", "the biggest trick in the line").replaceAll("the last trick in your line", "the biggest trick in your line");

// What the Receiver asks for (tolls.ts), in words. They stand here since spots4.ts writes its sentences with them as it loads, and tolls.ts
// asks half the rules: a ring that closed on 2026-12-25, and the wiki could not be built.
export type Terms = NonNullable<FoeParts["hard"]["tolls"]>;
/** So much of a hit of its in words: "its hit", "half its hit". */
export const ofHit = (t: Terms, hit: string): string => (t.hit === 1 ? hit : `${shareWord(1 / t.hit)} ${hit}`);
/** All four in one breath: "10 health, 2 a trick, a quarter of your health, or its hit". */
export const tollsSaid = (t: Terms): string => `${t.flat} health, ${t.trick} a trick, ${shareWord(1 / t.share)} of your health, or ${ofHit(t, "its hit")}`;

/** One of a band by the name they all have, "A Greedygut"; whoever is alone of his name, or is told from the others by a number, is called by it. Regression (played by thumb, 2026-12-28): "You can land only on Greedygut", whom the map calls the Greedyguts, read as two of them. */
export const oneOf = (name: string): string => (/^(The|A) | the |\d$/.test(name) ? name : `A ${name}`);
