// What the hard setting does, said on the new-run page's HARD (game.ts `GameWords.hard`; ask T7-hard-healing), read off
// what the engine does on Hard with this pack, part by part: core puts the pack's junk card in the starter deck
// (run/new-run.ts); a foe's health, its strikes or a fight's waves change only where the pack's Hard numbers say so
// (run/difficulty.ts, engine/intents.ts); a heal changes only where the economy's Hard heal differs. The template said
// "Harder fights." from the healing alone. On Pelagic's pack as T4 left it, Hard changes no fight and no heal, so HARD says
// the one thing it does (B5.29-page-says): the Silt in the deck (ask T7-hard-same asks gameplay for more).

import type { Content } from "../../../packages/core/src/index.ts";

/** The parts of the pack Hard reads. */
export type HardPack = Pick<Content, "economy" | "hardJunk" | "cards" | "enemies">;

/** Whether Hard changes a fight: an elite's or a boss's health, a wave's turn, a step's size, a foe's health or a strike. */
function fightsChange(c: HardPack): boolean {
  const h = c.economy.hard;
  if (h.eliteBossHp > 10000 || h.waveEarlier > 0 || h.largestStepExtra > 0) return true;
  return Object.values(c.enemies).some((e) => (e.hardBaseHp !== undefined && e.hardBaseHp !== e.hp) || e.pattern.actions.some((a) => a.hardEffect !== undefined));
}

/** Whether Hard heals less after a fight, and between acts. */
function healsLess(c: HardPack): { readonly afterFights: boolean; readonly betweenActs: boolean } {
  const e = c.economy;
  return { afterFights: e.healAfterCase.hard < e.healAfterCase.regular, betweenActs: e.bossHealMissing.hard < e.bossHealMissing.regular };
}

/** Whether the cleaners can take a card out (core run/fence.ts, rule 135: a junk card that never leaves cannot). */
export const neverCleanedOut = (c: Pick<Content, "cards">, card: string): boolean => {
  const def = (c.cards as Readonly<Record<string, Content["cards"][keyof Content["cards"]] | undefined>>)[card];
  return def?.type === "junk" && def.leaves === "never";
};

/** HARD's tooltip: what Hard changes, in the order a run meets it. */
export function hardLine(c: HardPack): string {
  const fights = fightsChange(c);
  const { afterFights, betweenActs } = healsLess(c);
  const heal = afterFights && betweenActs ? "less healing after fights and between depths" : afterFights ? "less healing after fights" : betweenActs ? "less healing between depths" : null;
  const harder = fights && heal !== null ? `Harder fights, and ${heal}.` : fights ? "Harder fights." : heal !== null ? `${heal[0]!.toUpperCase()}${heal.slice(1)}.` : null;
  const junk = c.cards[c.hardJunk];
  if (junk === undefined) throw new Error(`hard.ts: the pack has no card ${String(c.hardJunk)}, its Hard junk`);
  // In words a player has before a run: "the cleaners" and "Silt" are met later (T7 r2's first-timer 14), so the card
  // is said as what it is, then by its name, and the cleaners' word is not used.
  const stays = neverCleanedOut(c, c.hardJunk) ? "It does nothing, and it can never leave your deck." : "It does nothing.";
  return [harder, `You start with a useless card in your deck, ${junk.name}.`, stays].filter((s) => s !== null).join(" ");
}
