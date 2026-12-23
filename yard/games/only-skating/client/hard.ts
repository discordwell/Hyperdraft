// What the hard setting does, said from the pack where a run begins: in one line under HARD
// (`UNDER`), and at more length in its tooltip (game.ts `GameWords.hard`; ask T7-hard-healing). Each part is read off what the engine does on Hard: core puts the pack's junk card in the starter
// (run/new-run.ts), and a fight or a heal changes only where the pack's Hard numbers say so (run/difficulty.ts,
// engine/intents.ts). Regular's line says the other side of the same numbers, for a player choosing her first run.

import type { Content } from "../../../packages/core/src/index.ts";

/** The parts of the pack Hard reads. */
export type HardPack = Pick<Content, "economy" | "hardJunk" | "cards" | "enemies">;

/** Whether Hard changes a fight: a foe's health or hit, a wave's turn, a step's size. */
function fightsChange(c: HardPack): boolean {
  const h = c.economy.hard;
  if (h.eliteBossHp > 10000 || h.waveEarlier > 0 || h.largestStepExtra > 0) return true;
  return Object.values(c.enemies).some((e) => (e.hardBaseHp !== undefined && e.hardBaseHp !== e.hp) || e.pattern.actions.some((a) => a.hardEffect !== undefined));
}

/** Whether Hard heals less after a fight, and between acts (the heal after a boss: the story's seams, content/map.ts `SEAM_HEAL`). */
function healsLess(c: HardPack): { readonly afterFights: boolean; readonly betweenActs: boolean } {
  const e = c.economy;
  return { afterFights: e.healAfterCase.hard < e.healAfterCase.regular, betweenActs: e.bossHealMissing.hard < e.bossHealMissing.regular };
}

/** How Regular's foes are beside Hard's, or null where they are the same. */
function softer(c: HardPack): string | null {
  const foes = Object.values(c.enemies);
  const falls = foes.some((e) => e.hardBaseHp !== undefined && e.hp < e.hardBaseHp);
  const hits = foes.some((e) => e.pattern.actions.some((a) => a.hardEffect !== undefined));
  const both = [...(hits ? ["hit softer"] : []), ...(falls ? ["fall sooner"] : [])];
  return both.length === 0 ? null : `Foes ${both.join(" and ")}`;
}

/** REGULAR's tooltip: how its foes are beside Hard's, or null where they are the same. */
export function regularLine(c: HardPack): string | null {
  const foes = softer(c);
  return foes === null ? null : `${foes} than on Hard. Start here.`;
}

/** HARD's tooltip: what Hard changes, in the order a run meets it. */
export function hardLine(c: HardPack): string {
  const fights = fightsChange(c);
  const { afterFights, betweenActs } = healsLess(c);
  // T7 r2 (looker-rules 9, looker-screen 12, first-timer 11): since T5 this pack heals less on Hard between acts only,
  // and no fight heals after it on either setting; HARD said "after fights".
  const heal = afterFights && betweenActs ? "less healing after fights and between acts" : afterFights ? "less healing after fights" : betweenActs ? "less healing between acts" : null;
  const harder = fights && heal !== null ? `Harder fights, and ${heal}.` : fights ? "Harder fights." : heal !== null ? `${heal[0]!.toUpperCase()}${heal.slice(1)}.` : null;
  const junk = c.cards[c.hardJunk];
  if (junk === undefined) throw new Error(`hard.ts: the pack has no card ${String(c.hardJunk)}, its Hard junk`);
  // The cold read (T7 r1 fixer, 2026-12-15): "Pebble" and "never leaves" did not read cold; it is a card, and it stays.
  const stays = junk.type === "junk" && junk.leaves === "never" ? "It does nothing and can't be removed." : "It does nothing.";
  return [harder, `You start with a ${junk.name} card in your deck.`, stays].filter((s) => s !== null).join(" ");
}

/** Each setting's one line under its button, read without pointing at anything: what Hard changes, in the order a run meets it, and how Regular's foes are beside Hard's. */
export function underIt(c: HardPack): { readonly regular: string; readonly hard: string } {
  const { afterFights, betweenActs } = healsLess(c);
  const where = [...(afterFights ? ["after fights"] : []), ...(betweenActs ? ["between acts"] : [])].join(" and ");
  const junk = c.cards[c.hardJunk];
  if (junk === undefined) throw new Error(`hard.ts: the pack has no card ${String(c.hardJunk)}, its Hard junk`);
  const says = [...(fightsChange(c) ? ["harder fights"] : []), ...(where === "" ? [] : [`less healing ${where}`]), `a ${junk.name} ${junk.type === "junk" && junk.leaves === "never" ? "stuck in" : "in"} your deck`];
  const line = says.length > 2 ? `${says.slice(0, -1).join(", ")}, and ${says.at(-1)!}` : says.join(" and ");
  return { regular: `${softer(c) ?? "The same fights"}.`, hard: `${line[0]!.toUpperCase()}${line.slice(1)}.` };
}
