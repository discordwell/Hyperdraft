// A room one hand long (the owner's page brief, 2026-12-22: about half the Unknown rooms, own.md): this game's answer to
// a random event with two or three options, on its one tension. He plays one hand and shuts in as many as he dares.
//
// What is in it is asleep: it makes no move, and the bars, the push, the hold and the burst are every fight's. As his
// turn ends the door is judged as ever and the room is over. Only what burst out is awake: it hits him once, as it
// would in any fight, and then the room is over. So an empty cage is walking on, for nothing and at no cost.
//
// The room pays by rungs (`CaseData.oneHand`), all on the page before the first card, each another thing. A rung is
// reached by how many are shut in, or by which: the thing that sleeps on it. Every rung reached is paid. The rungs are
// the whole pay: no cell's squares and no cards (`cageOffer`, index.ts `run.close`). One reading of the cells (`gotOf`)
// is what the page lights, what the close pays and what the players weigh.

import type { EncSim, Game, RelicId } from "../../../../packages/core/src/index.ts";
import { relicPool, relicText, rngKeys, rollRelics } from "../../../../packages/core/src/index.ts";
import type { CageState, Cell, OneHand, Rung } from "../types.ts";
import { caseDataOf, ruleCtx } from "./data.ts";
import { cagePort } from "./port.ts";
import { headsOf } from "./rules.ts";
import { cageRelicWorth, moneyWorth } from "./value.ts";

/** The room's rungs, or null in a room that is a fight. */
export const oneHandOf = (game: Game, caseId: string): OneHand | null => caseDataOf(game, caseId).oneHand ?? null;

/** What a trophy's rung pays once the run holds every trophy there is: Nan's price for a common one. */
const noneLeft = (game: Game): number => game.content.economy.relicPrice.common;

/** The trophies the room shows, drawn as he walks in: for each rung its own, no two alike. Undefined in a room that is a fight. */
export function openOneHand(es: EncSim): CageState["oneHand"] {
  const room = oneHandOf(es.game, es.enc.caseId);
  if (room === null) return undefined;
  const pool = relicPool(es.game, es.run, ["common", "uncommon", "rare"]);
  let drawn = 0;
  return {
    trophies: room.rungs.map(({ pays }) => {
      if (pays.pays !== "trophy") return [];
      const of = rollRelics(es.run, rngKeys.relic(es.enc.key), pool, pays.of, drawn);
      drawn += pays.of;
      return of;
    }),
  };
}

/** Whether a thing of a one-hand room is asleep: loose, and not one that has just burst out. */
export const asleep = (es: EncSim, s: CageState, uid: number): boolean => s.oneHand !== undefined && !s.inCage.includes(uid) && !(s.breaking ?? []).includes(uid);

/**
 * Ends a one-hand room once its one turn is over: as the turn ends, where nothing burst out of the cage, and else once
 * the last that did has hit him (`hit`). Won, for what he shut in is his to keep; what is asleep stays where it is.
 */
export function endOneHand(es: EncSim, s: CageState, hit: number | null): void {
  if (s.oneHand === undefined || es.enc.outcome !== null) return;
  const awake = es.enc.enemies.filter((e) => (s.breaking ?? []).includes(e.uid)).at(-1)?.uid ?? null;
  if (awake === hit) es.enc.outcome = "victory";
}

/** Which rungs these cells reach: by the heads in all of them, or by the kind the rung is under. */
const gotOf = (room: OneHand, cells: readonly Pick<Cell, "heads" | "kinds">[]): readonly boolean[] => {
  const heads = cells.reduce((n, c) => n + c.heads, 0);
  return room.rungs.map(({ at }) => (typeof at === "number" ? heads >= at : cells.some((c) => c.kinds.includes(at))));
};

/** What a rung pays here: its own pay, or prize money where the run holds every trophy it could show. */
function payOf(es: EncSim, s: CageState, rung: Rung, i: number): Exclude<Rung["pays"], { pays: "trophy" }> | { readonly pays: "trophy"; readonly trophies: readonly RelicId[] } {
  if (rung.pays.pays !== "trophy") return rung.pays;
  const trophies = (s.oneHand?.trophies[i] ?? []) as readonly RelicId[];
  return trophies.length === 0 ? { pays: "money", n: noneLeft(es.game) } : { pays: "trophy", trophies };
}

/**
 * Pays every rung the room's cells reached, as it closes: the prize money, which it returns, and through the fight's
 * bonus rewards a card of his made better, one out of his deck, and a choice of the trophies the room showed.
 */
export function closeOneHand(es: EncSim, s: CageState): number {
  const room = oneHandOf(es.game, es.enc.caseId)!;
  const got = gotOf(room, s.cells);
  let money = 0;
  room.rungs.forEach((rung, i) => {
    if (!got[i]) return;
    const pay = payOf(es, s, rung, i);
    if (pay.pays === "money") money += pay.n;
    else if (pay.pays === "trophy") es.enc.bonusRewards.push({ grant: "relicOf", relics: pay.trophies });
    else es.enc.bonusRewards.push({ grant: "deck", does: pay.pays === "page" ? "upgrade" : "remove", n: 1 });
  });
  return money;
}

// ---- the page ------------------------------------------------------------------------------------------------------------

/**
 * A rung as the page draws it: what it asks (`heads`, how many shut in; `on`, the thing that sleeps on it, by uid, null
 * once it is shut in), what it pays, and `now`: `got`, a shut cell has it; `held`, it is his if the door shuts on the
 * cage as it stands.
 */
export type RungView = {
  readonly heads?: number;
  readonly on?: number | null;
  readonly pays: Rung["pays"]["pays"];
  readonly n?: number;
  readonly trophies?: readonly { readonly relic: string; readonly name: string; readonly text: string }[];
  readonly now?: "got" | "held";
};

/** A one-hand room in the cage's view: its rungs, and who makes no move, by uid. The page wakes one with Fright on it (client/one-hand.tsx `sleeps`), and it makes none either. */
export type OneHandView = { readonly rungs: readonly RungView[]; readonly asleep: readonly number[] };

/** Nothing in a room that is a fight. `inside`: who is in the cage as the door will judge it. */
export function oneHandView(es: EncSim, s: CageState, inside: readonly number[]): { readonly oneHand?: OneHandView } {
  const room = s.oneHand === undefined ? null : oneHandOf(es.game, es.enc.caseId);
  if (room === null) return {};
  const ctx = ruleCtx(es);
  const things = cagePort(es, null).things();
  const caged = things.filter((th) => inside.includes(th.uid));
  const got = gotOf(room, s.cells);
  const then = gotOf(room, [...s.cells, { heads: caged.reduce((n, th) => n + headsOf(s, th, ctx), 0), kinds: caged.map((th) => th.enemy) }]);
  const rungs = room.rungs.map((rung, i): RungView => {
    const pay = payOf(es, s, rung, i);
    return {
      ...(typeof rung.at === "number" ? { heads: rung.at } : { on: things.find((th) => th.enemy === rung.at)?.uid ?? null }),
      pays: pay.pays,
      ...(pay.pays === "money" ? { n: pay.n } : pay.pays === "trophy" ? { trophies: pay.trophies.map((relic) => ({ relic, name: es.game.content.relics[relic]!.name, text: relicText({ game: es.game, combat: null }, es.game.content.relics[relic]!) })) } : {}),
      ...(got[i] ? { now: "got" as const } : then[i] ? { now: "held" as const } : {}),
    };
  });
  return { oneHand: { rungs, asleep: things.filter((th) => asleep(es, s, th.uid)).map((th) => th.uid) } };
}

// ---- the players ---------------------------------------------------------------------------------------------------------

/** What a rung is worth to a run, in health: its prize money, or what Nan asks for the like, in prize money's worth. */
function rungWorth(es: EncSim, s: CageState, rung: Rung, i: number): number {
  const pay = payOf(es, s, rung, i);
  const { cardPrice, removal } = es.game.content.economy;
  const money = moneyWorth(es.game);
  switch (pay.pays) {
    case "money":
      return money * pay.n;
    case "page":
      return money * cardPrice.common;
    case "off":
      return money * removal.base;
    case "trophy":
      return Math.max(money * es.game.content.economy.relicPrice.common, ...pay.trophies.map((r) => cageRelicWorth(es.game, r)));
  }
}

/** What the room has paid at a leaf (value.ts `cageValue`): the worth of every rung its cells reach. Null in a room that is a fight. */
export function oneHandWorth(es: EncSim, s: CageState): number | null {
  const room = s.oneHand === undefined ? null : oneHandOf(es.game, es.enc.caseId);
  if (room === null) return null;
  const got = gotOf(room, s.cells);
  return room.rungs.reduce((v, rung, i) => v + (got[i] ? rungWorth(es, s, rung, i) : 0), 0);
}
