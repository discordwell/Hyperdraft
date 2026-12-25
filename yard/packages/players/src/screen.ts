// The screen a session prints: protocol's text with the spend actions
// compacted, in full or brief (card text already shown this encounter left
// out), the words on it that nobody has told the reader yet (words.ts), and
// the extra lists `show --all` adds.
// Owner, 2026-12-02 (docs/yard/BRIEF.md section 1): automated play is
// fundamental and has to be efficient, so a model reads no screen line twice
// that it does not need.

import { capitalize, cardLabel, movesSaid, observe, pluralOf, relicWord, wordsOf } from "@yard/core";
import type { CardView, Game, GameState } from "@yard/core";
import { renderObservation, shownCardTexts } from "@yard/protocol";
import type { Shown } from "./store.ts";
import type { PageWords } from "./words.ts";
import { thingsGiven, wordsIn } from "./words.ts";

/** Names the encounter on screen, so the brief form forgets texts when a new one starts. */
export function encounterId(state: GameState): string | null {
  const s = state.screen;
  return s.screen === "encounter" ? `${state.run.act}/${state.run.day}/${s.enc.key}` : null;
}

export type ScreenOptions = {
  /** Card text already shown this encounter is left out. */
  readonly brief?: boolean;
  /** A last line the driver adds. */
  readonly hint?: string;
  /** The game's words (words.ts); null for a game that has no terms, whose statuses keep their notes. */
  readonly page?: PageWords | null;
  /** The lines printed above the screen, whose words are told with the screen's. */
  readonly above?: readonly string[];
  /** The relics, the deck and the piles below the screen, and every word on it again, with the words that those are told in. */
  readonly all?: boolean;
};

export const NOTHING_SHOWN: Shown = { encounter: null, texts: [], words: [] };

/** The screen after log line `line`, and what was shown updated with what it printed. */
export function sessionScreen(game: Game, state: GameState, line: number, shown: Shown, o: ScreenOptions = {}): { readonly text: string; readonly shown: Shown } {
  const obs = observe(game, state);
  const id = encounterId(state);
  const page = o.page ?? null;
  const before = shown.encounter === id ? shown.texts : [];
  const known = o.brief === true && id !== null ? new Set(before) : undefined;
  const body = [
    renderObservation(obs, { compactSpends: true, wordsTold: page !== null, moves: movesSaid(game, state), ...(known === undefined ? {} : { known }) }),
    ...(o.hint === undefined ? [] : [o.hint]),
    ...(page === null ? [] : thingsGiven(page, game, state)),
    ...(o.all === true ? [extras(game, state)] : []),
  ].join("\n");
  const words = page === null ? { lines: [], ids: [] } : wordsIn(page, [...(o.above ?? []), body].join("\n"), o.all === true ? [] : shown.words, o.all);
  const told = words.lines.length === 0 ? "" : `\n${o.all === true ? "Words" : "New words (told once; show --all tells every word on a screen)"}:\n${words.lines.join("\n")}`;
  return {
    text: `== Screen after log line ${line} ==\n${body}${told}`,
    shown: { encounter: id, texts: id === null ? [] : [...new Set([...before, ...shownCardTexts(obs)])], words: [...new Set([...shown.words, ...words.ids])] },
  };
}

/** What `show --all` adds below the screen: relics with their text, the deck, and the discard and exhausted piles. */
export function extras(game: Game, state: GameState): string {
  const obs = observe(game, state);
  const cardLine = (c: CardView) => `  ${cardLabel(c)} #${c.uid}${c.cost === null ? "" : ` (${c.cost})`}${c.symbols.length === 0 ? "" : ` [${c.symbols.join(", ")}]`}${c.type === "habit" ? `, ${wordsOf(game).power}` : ""}: ${c.text}`;
  // Headed by the game's own word for a relic ("Fittings:"; ask last-train T5-standing-word).
  const lines = [`${capitalize(pluralOf(relicWord(obs.words ?? {})))}:`];
  if (obs.run.relics.length === 0) lines.push("  none");
  for (const r of obs.run.relics) lines.push(`  ${r.name}: ${r.text}`);
  // A game whose content has no flags sets none, so it prints no line for them (HG; ask T5-chassis-text 3).
  if (Object.keys(obs.run.flagMeanings).length > 0)
    lines.push(obs.run.flags.length === 0 ? "Flags set: none" : "Flags set:", ...obs.run.flags.map((f) => `  ${obs.run.flagNames?.[f] ?? `*${f}*`}: ${obs.run.flagMeanings[f] ?? ""}`.trimEnd()));
  lines.push(`Deck (${obs.run.deck.length}):`, ...obs.run.deck.map(cardLine));
  if (obs.screen.view === "encounter") {
    const s = obs.screen;
    lines.push(s.discard.length === 0 ? "Discard pile: empty" : "Discard pile:", ...s.discard.map(cardLine));
    lines.push(s.exhausted.length === 0 ? "Exhausted: none" : "Exhausted:", ...s.exhausted.map(cardLine));
  }
  return lines.join("\n");
}
