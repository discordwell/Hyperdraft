// Look-alike cards (WHY.md ask 9; the second game's Lampstone and Light the Room wore the same lamp once laid and their
// words opened with the same sentence, and one left its block after the Work while the other kept it: the argued cause
// of "It didn't disappear sometimes"). Two cards that look alike and differ in a rule the player watches, what stays
// and what leaves, are flagged:
//
// - From the words, at the mechanic in text (T4) and after: two cards whose words open with the same sentence (each
//   number read as #), and that differ in where the card is once its turn has ended, as the engine plays a card by the
//   chassis's own play, or, where the engine lays cards by a module's own way, in what their words say stays or leaves.
// - From the drawn page, from the slice (T7) on, where the game has a client: two cards whose picture window wears the
//   same glyph once laid or played on the board, or whose drawn words open alike, and whose places once the turn has
//   ended differ (the facts' `where`), as the generated sweep draws them (harness/checks/page/sweep.tsx).
//
// An advisory: a list, flagged on the stop page. What it lists is a pair to tell apart, by a glyph or words of its own.

import type { ActionCardDef, CardDef, CaseDef, Game, GameState, Observation } from "../../../packages/core/src/index.ts";
import type { Check, Verdict } from "../types.ts";
import { pagesOf } from "./pages.ts";

const ROW = "B5.29-look-alike";

/** A card's words as a player first reads them: their first sentence, each number as #. */
export const openingOf = (text: string): string => (/^.*?[.!?](?=\s|$)/.exec(text.trim())?.[0] ?? text.trim()).replace(/\d+/g, "#").replace(/\s+([.,!?;:])/g, "$1");

/** A card's words' sentences, each number as #. */
const sentencesOf = (text: string): string[] =>
  (text.trim().match(/.*?[.!?](?=\s|$)|.+$/g) ?? [])
    .map((x) => x.trim().replace(/\d+/g, "#").replace(/\s+([.,!?;:])/g, "$1"))
    .filter((x) => x !== "");

/**
 * Each card's opening as it tells the card from the others: its first sentence that is not the game's own form, a
 * sentence so many of the kinds open with (a third of them, and at least three) that it tells none apart. A card whose
 * every sentence is that form keeps its last. Regression (ask T7-width-opening, the second game's slice, 2026-12-11):
 * every card's words opened "Width N.", the width the face's glyphs already show, and 46 pairs read alike on it.
 */
export function openingsOf(texts: readonly string[]): readonly string[] {
  const sents = texts.map(sentencesOf);
  const at = sents.map(() => 0);
  const shared = Math.max(3, Math.ceil(texts.length / 3));
  for (let moved = true; moved; ) {
    moved = false;
    const count = new Map<string, number>();
    for (const [i, s] of sents.entries()) {
      const o = s[at[i]!];
      if (o !== undefined) count.set(o, (count.get(o) ?? 0) + 1);
    }
    for (const [i, s] of sents.entries()) {
      const o = s[at[i]!];
      if (o !== undefined && (count.get(o) ?? 0) >= shared && at[i]! + 1 < s.length) {
        at[i]!++;
        moved = true;
      }
    }
  }
  return sents.map((s, i) => s[at[i]!] ?? "");
}

/** The words that say what stays or leaves. */
const FATE = /\b(stays?|stand(s|ing)?|keeps?|frees?|leaves?|left|returns?|moves?|beside|exhausts?|exhausted|retains?|removed?|gone|for the fight|discards?|discarded)\b/i;

/**
 * What a card's words say of what stays or leaves, past their opening: each such sentence, numbers as #. `own` is the
 * game's own word for a card used up (Words.exhaust: the third game's "Used up", ask beast T4-look-alike-fate), read
 * beside the chassis's words.
 */
export function fateWords(text: string, own?: string): readonly string[] {
  const sentences = text.match(/[^.!?]+[.!?]?/g) ?? [];
  const mine = own === undefined || own.trim() === "" ? null : new RegExp(`\\b${own.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
  return sentences
    .slice(1)
    .map((x) => x.trim().replace(/\d+/g, "#"))
    .filter((x) => FATE.test(x) || (mine !== null && mine.test(x)))
    .sort();
}

/** A kind as its words and the chassis's play read it: its words, and where it is once its turn has ended (or null). */
export type WordsSeen = { readonly id: string; readonly name: string; readonly text: string; readonly fate: string | null };

/** Where each card is, by uid, in a fight's observation: the piles the chassis shows. */
function piles(o: Observation): ReadonlyMap<number, string> {
  const at = new Map<number, string>();
  if (o.screen.view !== "encounter") return at;
  const e = o.screen;
  const standing = new Set<number>((e.standing ?? []) as readonly number[]);
  for (const c of e.hand) at.set(c.uid as unknown as number, "hand");
  for (const c of e.discard) at.set(c.uid as unknown as number, "discard");
  for (const c of e.exhausted) at.set(c.uid as unknown as number, standing.has(c.uid as unknown as number) ? "board" : "exhausted");
  return at;
}

/**
 * The action that ends the turn as the defining module ends it: the empty payload, or, for a module that names its
 * payloads (the third game's cage lists "press" alone), the first it lists (ask beast T4-look-alike-fate: 0 of 54 kinds
 * were read, since no action with an empty payload was ever offered).
 */
export function turnEnd<L extends { readonly action: { readonly t: string; readonly payload?: string } }>(legal: readonly L[]): L | undefined {
  const ends = legal.filter((l) => l.action.t === "endTurn");
  return ends.find((l) => l.action.payload === "") ?? ends[0];
}

/** Every card kind's words and fate, read off the engine: a fight whose deck is ten of the kind, its first card played by the chassis's own play, then the turn ended. */
export async function wordsOf(game: Game): Promise<readonly WordsSeen[]> {
  const { encounterState } = await import("../../../packages/sim/src/bot.ts");
  const { legalActions, observe, step } = await import("../../../packages/core/src/index.ts");
  const place = (Object.values(game.content.cases) as CaseDef[])[0];
  if (place === undefined) return [];
  const out: WordsSeen[] = [];
  for (const kind of Object.values(game.content.cards) as CardDef[]) {
    let s: GameState;
    try {
      s = encounterState(game, { caseId: place.id, difficulty: "regular", soured: false, deck: Array.from({ length: 10 }, () => ({ card: kind.id, upgraded: false })), relics: [], flags: [], hp: game.content.economy.maxHp }, 1);
    } catch {
      continue;
    }
    const o0 = observe(game, s);
    const hand = o0.screen.view === "encounter" ? o0.screen.hand : [];
    const card = hand.find((h) => h.card === kind.id);
    if (card === undefined) continue;
    let fate: string | null = null;
    const play = legalActions(game, s).find((l) => l.action.t === "play" && (l.action.card as unknown as number) === (card.uid as unknown as number));
    const r1 = play === undefined ? null : step(game, s, play.action);
    if (r1 !== null && r1.ok) {
      // The turn ends as the defining module ends it: a module that names its payloads (the third game's cage lists
      // "press" alone) has no empty one, and its first listed is the turn ended (ask beast T4-look-alike-fate).
      const end = turnEnd(legalActions(game, r1.state));
      const r2 = end === undefined ? null : step(game, r1.state, end.action);
      if (r2 !== null && r2.ok) fate = piles(observe(game, r2.state)).get(card.uid as unknown as number) ?? null;
    }
    out.push({ id: kind.id, name: kind.name, text: card.text, fate });
  }
  return out;
}

/** The pairs of kinds whose words open alike and that differ in what stays or leaves; `own`, the game's word for a card used up. */
export function wordsAlike(seen: readonly WordsSeen[], own?: string): string[] {
  const out: string[] = [];
  const openings = openingsOf(seen.map((s) => s.text));
  for (const [i, a] of seen.entries())
    for (const [j, b] of seen.entries()) {
      if (j <= i) continue;
      const opening = openings[i]!;
      if (opening === "" || opening !== openings[j]) continue;
      const fates = a.fate !== null && b.fate !== null && a.fate !== b.fate;
      const fa = fateWords(a.text, own).join(" ");
      const fb = fateWords(b.text, own).join(" ");
      if (fates) out.push(`words: ${a.name} and ${b.name} open alike ("${opening}"), and once its turn has ended ${a.name} is at ${a.fate} and ${b.name} at ${b.fate}`);
      else if (fa !== fb) out.push(`words: ${a.name} and ${b.name} open alike ("${opening}"), and only later do their words differ on what stays or leaves (${a.name}: ${fa === "" ? "nothing" : `"${fa}"`}; ${b.name}: ${fb === "" ? "nothing" : `"${fb}"`})`);
    }
  return out;
}

/** The pairs of kinds the drawn page shows alike (one glyph on the board, or drawn words that open alike) that end the turn in different places. */
export function pageAlike(seen: readonly { readonly name: string; readonly opening: string | null; readonly board: readonly string[]; readonly fate: string | null; readonly words?: string | null | undefined }[]): string[] {
  const out: string[] = [];
  // The drawn words' openings past the game's own form, where the sweep kept the words; else the first sentence it read.
  const told = openingsOf(seen.map((k) => k.words ?? k.opening ?? ""));
  const opening = (i: number): string | null => (seen[i]!.words === undefined || seen[i]!.words === null ? seen[i]!.opening : told[i]!);
  for (const [i, a] of seen.entries())
    for (const [j, b] of seen.entries()) {
      if (j <= i) continue;
      if (a.fate === null || b.fate === null || a.fate === b.fate) continue;
      const glyph = a.board.find((g) => b.board.includes(g));
      const oa = opening(i);
      if (glyph !== undefined) out.push(`page: ${a.name} and ${b.name} wear the same glyph (${glyph}) once laid, and once the turn has ended ${a.name} is at ${a.fate} and ${b.name} at ${b.fate}`);
      else if (oa !== null && oa !== "" && oa === opening(j)) out.push(`page: ${a.name} and ${b.name} are drawn with words that open alike ("${oa}"), and once the turn has ended ${a.name} is at ${a.fate} and ${b.name} at ${b.fate}`);
    }
  return out;
}

const check: Check = {
  id: "page.look-alike",
  rows: [ROW],
  // A game's own row of the same fault (the second game's LN106, LN107) binds to it by `yard note --bind`.
  gameRows: true,
  level: "engine",
  cls: "advisory",
  side: { is: "advice", why: "a list of look-alike cards" },
  stages: ["T4", "T7", "A3", "F1"],
  plants: ["page.look-alike-pack"],
  async run(game, ctx): Promise<Verdict> {
    const words = await wordsOf(game);
    const { wordsOf: gameWords } = await import("../../../packages/core/src/index.ts");
    const entries = wordsAlike(words, gameWords(game).exhaust);
    const said = [`${words.length} card kinds read from the engine's words, ${words.filter((w) => w.fate !== null).length} played by the chassis's own play`];
    let examined = words.length;
    const p = await pagesOf(game, ctx);
    if ("state" in p) said.push(`the drawn page not read: ${p.why}`);
    else if (p.out.blind !== null) said.push(`the drawn page not read: ${p.out.blind}`);
    else {
      entries.push(...pageAlike(p.out.seen));
      examined += p.out.seen.length;
      said.push(`${p.out.seen.length} card kinds drawn, ${p.out.seen.filter((k) => k.fate !== null).length} with their place once the turn has ended`);
    }
    return { check: check.id, state: entries.length === 0 ? "pass" : "fail", examined, stamp: ctx.stamp, entries: entries.map((path) => ({ path })), evidence: [...said, entries.length === 0 ? "no look-alike pair" : `${entries.length} look-alike pairs`].join("; ") };
  },
};

export default check;

/** The kinds as the pack holds them, for a plant. */
export const actionCards = (game: Game): readonly ActionCardDef[] => (Object.values(game.content.cards) as CardDef[]).filter((c): c is ActionCardDef => c.type !== "junk");
