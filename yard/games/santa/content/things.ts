// What the artifacts do that the engine has no word for, by their ids in relics.ts. limit.ts asks here at the places its rule has anyway.

import type { CardFace, CardUid, EffectSource, EncSim, Game, RunState } from "../../../packages/core/src/index.ts";
import { changeEnergy, relicDef, relicId, toDrawTop, zoneOf } from "../../../packages/core/src/index.ts";
import { nightOf, now, set } from "./night.ts";

export const has = (run: Pick<RunState, "relics">, id: string): boolean => run.relics.includes(relicId(id));
/** Once a turn, once a reset or once a fight: whether it still can, and that it has. */
const can = (es: EncSim, what: string): boolean => has(es.run, what.split(":")[1]!) && !now(es).done.includes(what);
const did = (es: EncSim, what: string): void => set(es, { done: [...now(es).done, what] });
export const forget = (es: EncSim, what: "turn" | "reset"): void => set(es, { done: now(es).done.filter((d) => !d.startsWith(`${what}:`)) });

const JORGE = relicId("jorge");
/** Fights the suitcase is still good for, this one counted. */
const suitcase = (es: EncSim): number => (has(es.run, JORGE) ? (relicDef(es.game.content, JORGE).fights ?? 0) - (es.run.worn?.[JORGE] ?? 0) : 0);
/** What a reset by the clock gives in place of the whole limit: the fight after the three that cost nothing begins with half. */
export const givesAtFirst = (es: EncSim, whole: number): number => (es.enc.turn === 1 && suitcase(es) === 1 ? Math.min(whole, 5) : whole);

/** As a fight's first turn begins, before the hand is dealt. */
export function opens(es: EncSim): void {
  const first = nightOf(es.run)?.first as CardUid | undefined;
  if (has(es.run, "minjun") && first !== undefined && es.run.deck[first] !== undefined && zoneOf(es.enc, first) !== "hand") toDrawTop(es, first);
  if (has(es.run, "zeynep") && es.enc.tier === "elite") {
    es.enc.noRelic = true;
    for (const e of es.enc.enemies) {
      if (e.hp <= 1) continue;
      es.log.emit({ e: "hp", unit: { unit: "enemy", uid: e.uid }, delta: 1 - e.hp, after: 1, cause: "damage" });
      e.hp = 1;
    }
  }
}

/** How much less of the limit a card uses. */
export const less = (es: EncSim, face: CardFace): number => (typeof face.cost === "number" && es.enc.turn === 1 && suitcase(es) > 1 ? face.cost : 0);

/** A hit has cost him minutes. */
export function hurt(es: EncSim, lost: number): void {
  if (lost <= 0 || !can(es, "fight:davit")) return;
  did(es, "fight:davit");
  set(es, { more: 3 });
}
/** The limit has just come to nothing. */
export function emptied(es: EncSim): void {
  if (!can(es, "fight:bao")) return;
  did(es, "fight:bao");
  changeEnergy(es, 3);
}
export const keepsHand = (es: EncSim): boolean => has(es.run, "haruka");

export function keepsUp(es: EncSim): boolean {
  if (!has(es.run, "yusuf")) return false;
  const delta = 20 - es.run.hp;
  es.run.relics = es.run.relics.filter((r) => r !== relicId("yusuf"));
  es.run.hp = 20;
  es.log.emit({ e: "relicWorn", relic: relicId("yusuf") });
  es.log.emit({ e: "hp", unit: { unit: "player" }, delta, after: 20, cause: "heal" });
  return true;
}

export function harder(es: EncSim, by: EffectSource): number {
  if (by.src !== "card" || !by.attack || !has(es.run, "oksana")) return 0;
  const it = es.run.deck[by.card], def = it === undefined ? undefined : es.game.content.cards[it.card];
  const cost = def === undefined || def.type === "junk" ? 9 : (it!.tier > 0 ? def.upgraded : def.base).cost;
  return typeof cost === "number" && cost <= 1 ? 2 : 0;
}

/** The stamp's own fights are counted as each is won, before its cards are laid out, so the last of them pays them all too. */
export const allCards = (run: RunState): boolean => has(run, "mateo");
export const economy = (_: Game, run: RunState, field: string): number => (field === "wholeOffer" && nightOf(run)?.all === true ? 1 : 0);
