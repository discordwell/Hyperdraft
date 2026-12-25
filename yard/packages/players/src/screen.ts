// The screen a session prints: protocol's text with the spend actions
// compacted, in full or brief (card text already shown this encounter left
// out), the words on it that nobody has told the reader yet (words.ts), and
// the extra lists `show --all` adds.
// Owner, 2026-12-02 (docs/yard/BRIEF.md section 1): automated play is
// fundamental and has to be efficient, so a model reads no screen line twice
// that it does not need.

import * as core from "@yard/core";
import { capitalize, cardLabel, economyValue, heroHealthWord, observe, pluralOf, relicWord, step, wordsOf } from "@yard/core";
import type { CardView, Game, GameState } from "@yard/core";
import { renderObservation, shownCardTexts } from "@yard/protocol";
import type { Shown } from "./store.ts";
import type { PageWords } from "./words.ts";
import { comesUp, thingsGiven, wordsIn } from "./words.ts";

// These packages are laid over the build of a game that is live, whose core may be older than these two: their lines are
// left out there. Imported by name, a missing one would stop every command.
const { clearedOtherwise, movesSaid }: Partial<Pick<typeof core, "clearedOtherwise" | "movesSaid">> = core;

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

/**
 * What a won fight's reward tells beside its choice: what each won fight gives back, told once (`told`), and that the act
 * ends with this choice, and with it what the next one starts with. Which fight that is stays the game's to say. And who
 * owes you one for the fight, who is on the page's receipt beside the cards and in the run only once one is taken.
 * Regression (test players of Delve!, 2026-12-25): health came back without a word on why, and acts 2 and 3 began on a
 * fight that nobody had seen coming.
 */
function rewardTells(game: Game, state: GameState, told: readonly string[]): { readonly lines: readonly string[]; readonly id: string | null } {
  const { screen, legal, run } = observe(game, state);
  if (screen.view !== "reward" || screen.opening === true) return { lines: [], id: null };
  const w = wordsOf(game), heals = economyValue(game, state.run, "healAfterCase"), id = heals > 0 ? `heals:${heals}` : null;
  const choice = legal.find((l) => l.action.t === "skipCard") ?? legal.find((l) => l.action.t === "takeCard");
  const went = choice === undefined ? null : step(game, state, choice.action, { events: false });
  const owing = went?.ok === true ? (observe(game, went.state).run.favors ?? []).filter((f) => run.favors?.some((x) => x.favor === f.favor) !== true) : [];
  const next = went?.ok === true && went.state.run.act !== state.run.act ? went.state : null;
  const back = next === null ? 0 : next.run.hp - state.run.hp;
  return {
    lines: [
      ...(id === null || told.includes(id) ? [] : [`Each ${w.fight} ${w.passed} heals ${heals}, up to your full ${heroHealthWord(w)}.`]),
      ...owing.map((f) => `${f.name} owes you one, whichever you choose: ${f.text}`),
      ...(next === null ? [] : [`Act ${state.run.act} ends with this choice, and act ${next.run.act} starts${next.screen.screen === "encounter" ? ` at once with a ${w.fight}` : ""}${back > 0 ? `. You get ${back} ${heroHealthWord(w)} back as it does` : ""}.`]),
    ],
    id,
  };
}

export const NOTHING_SHOWN: Shown = { encounter: null, texts: [], words: [] };

/** The screen after log line `line`, and what was shown updated with what it printed. */
export function sessionScreen(game: Game, state: GameState, line: number, shown: Shown, o: ScreenOptions = {}): { readonly text: string; readonly shown: Shown } {
  const obs = observe(game, state);
  const id = encounterId(state);
  const page = o.page ?? null;
  const before = shown.encounter === id ? shown.texts : [];
  const known = o.brief === true && id !== null ? new Set(before) : undefined;
  const tells = rewardTells(game, state, o.all === true ? [] : shown.words);
  const body = [
    renderObservation(obs, { compactSpends: true, wordsTold: page !== null, viewsSaid: true, ...(page?.foes == null ? {} : { foesOwn: new Map([...page.foes.of(game, state)].map(([uid, x]) => [uid, x.now])) }), ...(movesSaid === undefined ? {} : { moves: movesSaid(game, state) }), clearedOtherwise: clearedOtherwise?.(game, state), ...(known === undefined ? {} : { known }) }),
    ...tells.lines,
    ...(o.hint === undefined ? [] : [o.hint]),
    ...(page === null ? [] : thingsGiven(page, game, state)),
    ...(o.all === true ? [extras(game, state)] : []),
  ].join("\n");
  const was = o.all === true ? [] : shown.words, up = page === null ? { lines: [], ids: [] } : comesUp(page, game, state, was);
  const own = page === null ? { lines: [], ids: [] } : wordsIn(page, [...(o.above ?? []), body, ...up.lines].join("\n"), was, o.all);
  const words = { lines: [...up.lines, ...own.lines], ids: [...up.ids, ...own.ids] };
  const told = words.lines.length === 0 ? "" : `\n${o.all === true ? "Words" : "New words (told once; show --all tells every word on a screen)"}:\n${words.lines.join("\n")}`;
  return {
    text: `== Screen after log line ${line} ==\n${body}${told}`,
    shown: { encounter: id, texts: id === null ? [] : [...new Set([...before, ...shownCardTexts(obs)])], words: [...new Set([...shown.words, ...words.ids, ...(tells.id === null ? [] : [tells.id])])] },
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
    lines.push(obs.run.flags.length === 0 ? "Noted so far: nothing" : "Noted so far:", ...obs.run.flags.map((f) => [obs.run.flagNames?.[f], obs.run.flagMeanings[f]].filter((x) => x !== undefined && x !== "").join(": ")).filter((x) => x !== "").map((x) => `  ${x}`));
  lines.push(`Deck (${obs.run.deck.length}):`, ...obs.run.deck.map(cardLine));
  if (obs.screen.view === "encounter") {
    const s = obs.screen;
    lines.push(s.discard.length === 0 ? "Discard pile: empty" : "Discard pile:", ...s.discard.map(cardLine));
    lines.push(s.exhausted.length === 0 ? "Exhausted: none" : "Exhausted:", ...s.exhausted.map(cardLine));
  }
  return lines.join("\n");
}
