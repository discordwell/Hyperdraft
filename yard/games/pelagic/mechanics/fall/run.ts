// The run: what lasts from one fight to the next. Who comes to the whale (`kit`), which cards stay at home, how often she
// has cast each, which card has fed which, and what a won fight's deeds pay.

import type { CardUid, EncSim, Game, RunState, RunStep, Sim } from "../../../../packages/core/src/index.ts";
import { cardId, gainGold } from "../../../../packages/core/src/index.ts";
import { KIT } from "../../content/keys.ts";
import { fallRunOf } from "../state.ts";
import type { FallRun, FallState, FightDeed, Follower } from "../types.ts";
import { FALL, FALL_EV } from "../types.ts";
import { followDeck } from "./button.ts";
import { caseOf, idOf } from "./data.ts";
import { firstRows, placed, tellHome } from "./home.ts";
import { tell } from "./queue.ts";
import { wonGrowth } from "./state.ts";
import { fallTuning } from "./tuning.ts";

// ---- who comes to the whale --------------------------------------------------------------------------------------------

/** A kit piece's key (content/keys.ts `KIT`). */
export type KitPiece = (typeof KIT)[number];

/** Each piece's kind in the story (bible/story.ts `collectible`): two of a kind are one creature met in two places. */
export const KIT_KIND: Readonly<Record<KitPiece, string>> = {
  "kit-first": "crowd",
  "kit-freed": "freed",
  "kit-sparks": "sparks",
  "kit-deserter": "deserter",
  "kit-deserter-late": "deserter",
  "kit-unfed": "hungry",
  "kit-pigs": "walkers",
};

/** The piece every run brings, once it is in the act the kit stands in. */
export const KIT_FIXED: KitPiece = "kit-first";
const KIT_ACT = 3;

/** The pieces a won fight finds, by the fight's key: a hard fight's always, another's only while the kit has none of its kind. */
export const KIT_FINDS: Readonly<Record<string, { readonly piece: KitPiece; readonly always: boolean }>> = {
  "a3-unfed": { piece: "kit-unfed", always: true },
  "a3-first-frozen": { piece: "kit-deserter-late", always: false },
};

const isPiece = (k: string): k is KitPiece => (KIT as readonly string[]).includes(k);

/** A piece's name, as its card says it. */
export const kitName = (game: Game, piece: string): string => game.content.cards[cardId(idOf(piece))]?.name ?? piece;

/** The run's state with a piece in the kit; as it was where it holds that piece, or with `onlyNewKind` one of its kind. */
export function withPiece(r: FallRun, piece: KitPiece, onlyNewKind = false): FallRun {
  if (r.kit.includes(piece)) return r;
  if (onlyNewKind && r.kit.some((k) => isPiece(k) && KIT_KIND[k] === KIT_KIND[piece])) return r;
  return { ...r, kit: [...r.kit, piece] };
}

// ---- a fight's deeds ------------------------------------------------------------------------------------------------------

/** Followers at the win that make a crowd. */
export const CROWD_AT_WIN = 3;
/** The two that "Bring everyone through" asks for: Bosun and Whisk. */
export const TOGETHER: readonly string[] = ["grouper", "goatfish"];

/** The deeds of the fight she is in. */
export const fightDeeds = (es: EncSim): readonly FightDeed[] => caseOf(es.game, es.enc.caseId).deeds ?? [];

/** Whether a deed was done, by the floor as the fight ended. A guest stands there as its host does. */
export function deedDone(s: FallState, deed: FightDeed): boolean {
  const all: readonly Follower[] = s.followers.flatMap((f) => [f, ...f.guests]);
  switch (deed) {
    case "together":
      return TOGETHER.every((key) => all.some((f) => f.key === key));
    case "untouched":
      return !s.touched;
    case "crowd":
      return all.length >= CROWD_AT_WIN;
  }
}

// ---- the run's state --------------------------------------------------------------------------------------------------------

export function fallRunInit(game: Game, run: RunState): FallRun {
  return { kit: [], home: [], cast: firstRows(game, run), fed: [], practised: 0, passed: 0 };
}

/** As a fight is won: her cards keep what they say they keep, each deed done pays, and the kit gains what the fight brings. */
export function fallRunClose(es: EncSim, s: FallState | null, before: FallRun): FallRun {
  if (es.enc.outcome !== "victory") return before;
  const { grown: _grown, next: _next, ...rest } = before;
  const r: FallRun = s === null ? before : { ...rest, ...wonGrowth(es, s, before) };
  const done = s === null ? [] : fightDeeds(es).filter((d) => deedDone(s, d));
  if (s !== null) for (const d of done) tell(es, s, FALL_EV.deed, fightDeeds(es).indexOf(d), { cause: { by: "rule", key: "deed" } });
  if (done.length > 0) gainGold(es, done.length * fallTuning(es.game).deedPays);
  const first = es.run.act >= KIT_ACT ? withPiece(r, KIT_FIXED) : r;
  const found = Object.entries(KIT_FINDS).find(([key]) => es.enc.caseId === idOf(key))?.[1];
  return found === undefined ? first : withPiece(first, found.piece, !found.always);
}

/** Between fights, as her deck changes or a day starts: a card just taken is placed, and her plain sources follow. */
export function fallSettle(sim: Sim, r: FallRun, after: RunStep): FallRun {
  const next = placed(sim.game, sim.state.run, after === "pass" ? { ...r, passed: r.passed + 1 } : r);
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

/** Who comes to the whale, by name, or null with no one; null too in the fight they stand in, where they are on the floor. */
export function fallCarried(game: Game, r: FallRun, fight?: { readonly es: EncSim; readonly s: FallState | null }): string | null {
  if (r.kit.length === 0 || (fight !== undefined && caseOf(game, fight.es.enc.caseId).kit === true)) return null;
  return `Beside you at the whale: ${listed(r.kit.map((k) => kitName(game, k)))}`;
}
