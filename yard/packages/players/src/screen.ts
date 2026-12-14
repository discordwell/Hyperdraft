// The screen a session prints: protocol's text with the spend actions
// compacted, in full or brief (card text already shown this encounter left
// out), and the extra lists `show --all` adds.
// Owner, 2026-12-02 (docs/yard/BRIEF.md section 1): automated play is
// fundamental and has to be efficient, so a model reads no screen line twice
// that it does not need.

import { capitalize, cardLabel, observe, pluralOf, relicWord } from "@yard/core";
import type { CardView, Game, GameState } from "@yard/core";
import { renderObservation, shownCardTexts } from "@yard/protocol";
import type { Shown } from "./store.ts";

/** Names the encounter on screen, so the brief form forgets texts when a new one starts. */
export function encounterId(state: GameState): string | null {
  const s = state.screen;
  return s.screen === "encounter" ? `${state.run.act}/${state.run.day}/${s.enc.key}` : null;
}

/** The screen after log line `line`, and the shown texts updated with what it printed; `hint`, a last line the driver adds. */
export function sessionScreen(game: Game, state: GameState, line: number, brief: boolean, shown: Shown, hint?: string): { readonly text: string; readonly shown: Shown } {
  const obs = observe(game, state);
  const id = encounterId(state);
  const before = shown.encounter === id ? shown.texts : [];
  const known = brief && id !== null ? new Set(before) : undefined;
  const body = renderObservation(obs, { compactSpends: true, ...(known === undefined ? {} : { known }) });
  const texts = [...new Set([...before, ...shownCardTexts(obs)])];
  return { text: `== Screen after log line ${line} ==\n${body}${hint === undefined ? "" : `\n${hint}`}`, shown: { encounter: id, texts: id === null ? [] : texts } };
}

const cardLine = (c: CardView) => `  ${cardLabel(c)} #${c.uid}${c.cost === null ? "" : ` (${c.cost})`}${c.symbols.length === 0 ? "" : ` [${c.symbols.join(", ")}]`}: ${c.text}`;

/** What `show --all` adds below the screen: relics with their text, the deck, and the discard and exhausted piles. */
export function extras(game: Game, state: GameState): string {
  const obs = observe(game, state);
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
