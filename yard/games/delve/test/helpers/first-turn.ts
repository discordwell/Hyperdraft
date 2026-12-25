// The first turn of a fight, searched: the least health any row of it costs (2026-12-22, as asked: "a blow on turn one
// that no play could have stopped feels bad"). The search knows what the dark hides and what the row will draw, so what
// it finds is a floor: no player loses less.

import { readFileSync } from "node:fs";
import type { CardId, CaseDef, CaseId, FlagId, GameState, RelicId } from "../../../../packages/core/src/index.ts";
import { createLog, encSim, legalAction, legalActions, payloadsOf, step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { kindId } from "../../mechanics/course/kinds.ts";

/** What a run brings to a fight: its deck as "kind@tier" (a card that is no kind by its own id), its keepsakes and its flags. */
export type Brought = { readonly deck: readonly string[]; readonly relics: readonly string[]; readonly flags: readonly string[] };

export const FULL = 70;

/** A fight on Hard as it opens on what a run brought, at full health. Hard's Rubble is the start's own, so one of the deck's stays out. */
export function opening(caseId: CaseId, b: Brought, seed: number): GameState {
  const rubble = b.deck.indexOf(`${game.content.hardJunk}@0`);
  const deck = b.deck
    .filter((_, i) => i !== rubble)
    .map((x) => {
      const [kind, tier] = x.split("@") as [string, string];
      return { card: kind in game.content.cards ? (kind as CardId) : kindId(kind as KindKey), upgraded: true, tier: Number(tier) };
    });
  return encounterState(game, { caseId, difficulty: "hard", soured: false, deck, relics: b.relics as readonly RelicId[], flags: b.flags as readonly FlagId[], hp: FULL }, seed);
}

/** Ten decks of each act, with the keepsakes held by then, from ten runs of the strongest player on Hard. */
const DECKS = JSON.parse(readFileSync(new URL("../fixtures/first-turn.json", import.meta.url), "utf8")) as Readonly<Record<string, readonly { readonly deck: string; readonly relics: string }[]>>;
const words = (s: string): string[] => s.split(" ").filter((x) => x !== "");

/** A room's first hands on Hard, of seeds 1 and up, dealt from the ten decks of its act in turn. */
export function firstHands(c: Pick<CaseDef, "id" | "act">, many: number): GameState[] {
  const decks = DECKS[c.act]!;
  return Array.from({ length: many }, (_, i) => {
    const d = decks[i % decks.length]!;
    return opening(c.id, { deck: words(d.deck), relics: words(d.relics).map((r) => `delve_${r}`), flags: [] }, 1 + i);
  });
}

/** The seventeen packs test players built and carried to a boss of Act 2 on Hard (playtests/decks/delve-act2-packs.json, Bad Air's; a + behind a card is one level). */
export function packsCarried(): readonly Brought[] {
  const { badAir } = JSON.parse(readFileSync(new URL("../../../../playtests/decks/delve-act2-packs.json", import.meta.url), "utf8")) as { readonly badAir: { readonly packs: readonly { readonly cards: readonly string[]; readonly keepsakes: readonly string[] }[] } };
  return badAir.packs.map((p) => ({ deck: p.cards.map((c) => `${c.replace(/^delve_|\++$/g, "")}@${c.length - c.replace(/\++$/, "").length}`), relics: p.keepsakes, flags: [] }));
}

/** What the turn takes from her, played to the next: nothing where its Work wins the fight. A choice it stops on is made the way that costs least. */
function takes(s: GameState, key: string): number {
  const l = legalAction(game, s, key);
  if (l === null) throw new Error(`${key} is not legal`);
  const r = step(game, s, l.action);
  if (!r.ok) throw new Error(`${key} was refused`);
  const now = r.state;
  if (now.screen.screen !== "encounter") return now.run.lastEncounter?.result === "victory" ? 0 : FULL;
  if (now.screen.enc.pending !== null) return Math.min(...legalActions(game, now).map((a) => takes(now, a.key)));
  return Math.max(0, FULL - now.run.hp);
}

/** The state after a turn with nothing laid. */
export function bareTurn(s: GameState): GameState {
  const l = legalAction(game, s, "endTurn:");
  if (l === null) throw new Error("a turn with nothing laid is not legal");
  const r = step(game, s, l.action);
  if (!r.ok) throw new Error("a turn with nothing laid was refused");
  return r.state;
}

export type Least = {
  /** The least health a row of the turn costs. */
  readonly lost: number;
  /** The row that costs it, as its payload. */
  readonly row: string;
  /** The rows played to find it. */
  readonly played: number;
  /** Every row there is was played, or one cost nothing: no row costs less. */
  readonly sure: boolean;
};

/** The least a first turn costs: rows grown a card at a time, the cheapest so far first, until one costs nothing or `most` are played. */
export function leastLost(s: GameState, most = Infinity): Least {
  const es = encSim({ game, state: s, log: createLog(false) });
  const { menu, search } = payloadsOf(game);
  const seen = new Set<string>();
  /** The rows still to grow, by what each cost. */
  const open = new Map<number, string[]>();
  let best = { lost: Infinity, row: "" };
  const look = (row: string): void => {
    if (seen.has(row) || best.lost === 0 || seen.size >= most) return;
    seen.add(row);
    const lost = takes(s, `endTurn:${row}`);
    if (lost < best.lost) best = { lost, row };
    const same = open.get(lost);
    if (same === undefined) open.set(lost, [row]);
    else same.push(row);
  };
  const next = (): string | undefined => open.get(Math.min(...[...open].flatMap(([lost, rows]) => (rows.length > 0 ? [lost] : []))))?.pop();
  menu(es).forEach(look);
  let row = next();
  for (; row !== undefined && best.lost > 0 && seen.size < most; row = next()) search!.grow!(es, row).forEach(look);
  return { ...best, played: seen.size, sure: best.lost === 0 || row === undefined };
}
