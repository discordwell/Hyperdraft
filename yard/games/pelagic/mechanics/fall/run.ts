// The run: what lasts from one fight to the next. Who comes to the whale (`kit`), which cards stay at home, how often she
// has cast each, which card has fed which, and what a won fight's deeds pay.

import type { CardUid, EncSim, Game, RunState, RunStep, Sim } from "../../../../packages/core/src/index.ts";
import { cardId, gainGold } from "../../../../packages/core/src/index.ts";
import { KIT } from "../../content/keys.ts";
import { fallRunOf } from "../state.ts";
import type { FallRun, FallState, FightDeed } from "../types.ts";
import { FALL, FALL_EV } from "../types.ts";
import { followDeck } from "./button.ts";
import { caseOf, idOf } from "./data.ts";
import { firstRows, placed, tellHome } from "./home.ts";
import { noteHalves } from "./pairs.ts";
import { tell } from "./queue.ts";
import { wonGrowth } from "./state.ts";
import { fallTuning } from "./tuning.ts";
import { homeOf } from "./verbs/card.ts";

// ---- who comes to the whale --------------------------------------------------------------------------------------------

/** A kit piece's key (content/keys.ts `KIT`). */
export type KitPiece = (typeof KIT)[number];

/** The piece every run brings, once it is in the act the kit stands in. */
export const KIT_FIXED: KitPiece = "kit-first";
const KIT_ACT = 3;

/** The piece a won fight finds, by the fight's key. */
export const KIT_FINDS: Readonly<Record<string, KitPiece>> = { "a3-unfed": "kit-unfed", "a3-first-frozen": "kit-deserter-late" };

/** A piece's name, as its card says it. */
export const kitName = (game: Game, piece: string): string => game.content.cards[cardId(idOf(piece))]?.name ?? piece;

/** The run's state with a piece in the kit; as it was where it holds that piece. */
export const withPiece = (r: FallRun, piece: KitPiece): FallRun => (r.kit.includes(piece) ? r : { ...r, kit: [...r.kit, piece] });

// ---- a fight's deeds ------------------------------------------------------------------------------------------------------

/** The two that "Bring everyone through" asks for: Bosun and Whisk. */
export const TOGETHER: readonly string[] = ["grouper", "goatfish"];
/** The flag of one of those two that has sunk in this fight, by its card's key. */
export const LOST = "lost ";

/** The deeds of the fight she is in. */
export const fightDeeds = (es: EncSim): readonly FightDeed[] => caseOf(es.game, es.enc.caseId).deeds ?? [];

/**
 * Whether a deed is done, were the fight won now. Each is so from the start and can only be lost: one that could still be
 * done kept a good player in a won fight (the owner, 2026-12-24, on Harrow: "optimal play being unfun"). Until then Bosun
 * and Whisk had to stand on the floor at the win, and one went through the deck for them.
 */
export function deedDone(es: EncSim, s: FallState, deed: FightDeed): boolean {
  switch (deed) {
    case "together": {
      const home = homeOf(es, s);
      return TOGETHER.every((key) => s.flags[`${LOST}${key}`] === undefined && Object.values(es.run.deck).some((c) => c.card === idOf(key) && !home.includes(c.uid)));
    }
    case "untouched":
      return !s.touched;
  }
}

// ---- the run's state --------------------------------------------------------------------------------------------------------

export function fallRunInit(game: Game, run: RunState): FallRun {
  return { kit: [], home: [], cast: firstRows(game, run), fed: [], practised: 0, passed: 0 };
}

/** The flag of a hunt whose hunter has gone, alive, by its own rule. */
export const AWAY = "own.away";

/** As a fight is won: her cards keep what they say they keep, each deed done pays, and the kit gains what the fight brings. */
export function fallRunClose(es: EncSim, s: FallState | null, before: FallRun): FallRun {
  if (es.enc.outcome !== "victory") return before;
  const { grown: had, away: _away, shut: _shut, ...rest } = before;
  const shut = s?.signs?.at.slice(s.signs.old) ?? [];
  const grown = s === null ? had : wonGrowth(es, s, had);
  const r: FallRun = s === null ? before : { ...rest, ...(grown === undefined ? {} : { grown }), ...(s.flags[AWAY] === undefined ? {} : { away: true }), ...(shut.length === 0 ? {} : { shut }) };
  const done = s === null ? [] : fightDeeds(es).filter((d) => deedDone(es, s, d));
  if (s !== null) for (const d of done) tell(es, s, FALL_EV.deed, fightDeeds(es).indexOf(d), { cause: { by: "rule", key: "deed" } });
  if (done.length > 0) gainGold(es, done.length * fallTuning(es.game).deedPays);
  const first = es.run.act >= KIT_ACT ? withPiece(r, KIT_FIXED) : r;
  const found = Object.entries(KIT_FINDS).find(([key]) => es.enc.caseId === idOf(key))?.[1];
  return found === undefined ? first : withPiece(first, found);
}

/** Between fights, as her deck changes or a day starts: a card just taken is placed, and her plain sources follow. */
export function fallSettle(sim: Sim, r: FallRun, after: RunStep): FallRun {
  const seen = after === "day" ? noteHalves(sim.game, sim.state.run, r) : r;
  const next = placed(sim.game, sim.state.run, after === "pass" ? { ...seen, passed: seen.passed + 1 } : seen);
  tellHome(sim, r, next);
  followDeck(sim, next.home);
  return next;
}

/** The cards that stay at home, which no fight's draw pile holds. */
export const fallSitsOut = (_run: RunState, r: FallRun | null): readonly CardUid[] => (r?.home ?? []) as CardUid[];

/** Her mana stones in this act. */
export const stonesIn = (game: Game, act: number): number => fallTuning(game).stones[Math.min(Math.max(act, 1), 3) - 1]!;

// ---- what a fight tells the run ----------------------------------------------------------------------------------------------

const write = (es: EncSim, r: FallRun): void => {
  es.run.mech = { ...(es.run.mech ?? {}), [FALL]: r };
};

/** She has cast this card from her hand once more. */
export function castOnce(es: EncSim, uid: CardUid): void {
  const r = fallRunOf(es.run);
  write(es, { ...r, cast: { ...r.cast, [uid]: (r.cast[uid] ?? 0) + 1 } });
}

/** One card has fed another: each pair is kept once, by key, the one that fed first. A card does not feed its own kind. */
export function fedOnce(es: EncSim, from: string, to: string): void {
  const r = fallRunOf(es.run);
  const pair = `${from}>${to}`;
  if (from !== to && !r.fed.includes(pair)) write(es, { ...r, fed: [...r.fed, pair] });
}

// ---- what the run line says ----------------------------------------------------------------------------------------------------

const listed = (names: readonly string[]): string => (names.length <= 1 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);

/**
 * Who fights beside her in the last fight, by name, or null with no one; null too in the fight they stand in, where they are on the floor.
 * Regression (two strangers, 2026-12-24): "Beside you at the whale", and neither knew which fight that is.
 */
export function fallCarried(game: Game, r: FallRun, fight?: { readonly es: EncSim; readonly s: FallState | null }): string | null {
  if (r.kit.length === 0 || (fight !== undefined && caseOf(game, fight.es.enc.caseId).kit === true)) return null;
  return `Beside you in the last fight, against Carmine: ${listed(r.kit.map((k) => kitName(game, k)))}`;
}
