// The fall between fights (T4 unit fall-run; the architect's headers, 2026-12-19; 6.1 `run`, story 7.6, promises 18 and
// 30). The run state is the kit alone (`FallRun`): pieces the Unknowns' ways bring, in the order brought, standing on
// her side as a fight opens (`initFall`). Nothing of a fight's floor, fall, grown bodies, Bold or inks is carried
// (promise 18). `close` pays the fight's deeds done (12; `deedPays` each, in catch, the run's gold). No `pays`: a deed is
// paid only when done, so it is no fixed pay of a case.
//
// What the kit gains as a fight closes (story 7.6, the bible's `collectible`): the first ones there, every run, once the
// run is in the act the kit is spent in (the act's call comes before its first fight closes); and a won fight's find,
// an elite's always and another's only while the kit lacks that kind. The Unknowns' pieces come by their ways (gang.ts).
// No piece leaves: the story names no place where one does, and the kit is spent in the run's last fight.

import type { EncSim, Game, RunState } from "../../../../packages/core/src/index.ts";
import { cardId, gainGold } from "../../../../packages/core/src/index.ts";
import { story } from "../../bible/story.ts";
import { KIT } from "../../content/keys.ts";
import type { FallRun, FallState, FightDeed } from "../types.ts";
import { caseOf, idOf } from "./data.ts";
import { fallTuning } from "./tuning.ts";

/** A kit piece's key (content/keys.ts `KIT`). */
export type KitPiece = (typeof KIT)[number];

/** Each kit piece's kind in the story's collectible (bible/story.ts `collectible.kinds`). */
export const KIT_KIND: Readonly<Record<KitPiece, string>> = {
  "kit-first": "crowd",
  "kit-freed": "freed",
  "kit-sparks": "sparks",
  "kit-deserter": "deserter",
  "kit-deserter-late": "deserter",
  "kit-unfed": "hungry",
  "kit-pigs": "walkers",
};

/** The piece every run brings (the collectible's `fixed`), and the act whose call brings it. */
export const KIT_FIXED: KitPiece = "kit-first";

/**
 * The pieces a won fight finds, by the fight's key (the collectible's `finds` that are fights): an elite's always goes
 * in; another's only while the kit lacks its kind. The squid pack freezing in Act 3 leaves the late one behind
 * (synthesis 12: the squid fed in Act 2 comes 3/3, the one found in Act 3 1/1). The story places that squid in "The
 * Pack, Freezing" (`a3-flashes`), which the pack's twenty fights do not hold; the pack's frozen pack, Frozen Squid
 * (`a3-first-frozen`), finds it (integrator, round 1).
 */
export const KIT_FINDS: Readonly<Record<string, { readonly piece: KitPiece; readonly elite: boolean }>> = {
  "a3-unfed": { piece: "kit-unfed", elite: true },
  "a3-first-frozen": { piece: "kit-deserter-late", elite: false },
};

/** Followers on her side at the win that make Win in a crowd (synthesis 12: "three followers or more"). */
export const CROWD_AT_WIN = 3;

/** The gang's own two that Bring everyone through asks for at the win (synthesis 12: Bosun and Whisk). */
export const TOGETHER: readonly string[] = ["grouper", "goatfish"];

const isPiece = (k: string): k is KitPiece => (KIT as readonly string[]).includes(k);

/** The story's words for a piece ("the firefly squid"), from the bible's collectible. */
function storyName(piece: KitPiece): string {
  const c = story.collectible;
  const kind = KIT_KIND[piece];
  if (c === null) return piece;
  if (c.fixed.kind === kind) return c.fixed.name;
  return [...c.carried, ...c.finds].find((p) => p.kind === kind)?.name ?? piece;
}

/** A piece's name as the screens say it: its content card's (the pack keys one by the piece), or the story's. */
export function kitName(game: Game, piece: string): string {
  const def = game.content.cards[cardId(idOf(piece))];
  if (def !== undefined) return def.name;
  return isPiece(piece) ? storyName(piece) : piece;
}

/** The run state with a piece added to the kit, or as it was when the piece is there already or the kit holds its kind (`onlyNewKind`); the rest of it kept. */
export function withPiece(r: FallRun, piece: KitPiece, onlyNewKind = false): FallRun {
  if (r.kit.includes(piece)) return r;
  if (onlyNewKind && r.kit.some((k) => isPiece(k) && KIT_KIND[k] === KIT_KIND[piece])) return r;
  return { ...r, kit: [...r.kit, piece] };
}

export function fallRunInit(_game: Game, _run: RunState): FallRun {
  return { kit: [] };
}

/**
 * Whether a deed of the fight was done at its win (12, LN2042), read from the floor as the fight ended:
 * - `together`: Bosun and Whisk both stand on her side;
 * - `untouched`: no hit reached Maren this fight (an inked strike halved to 0 is no hit, nor is the ink's bill). The
 *   fall's state says so once it keeps `touched` (a contract change this unit asks for: `fallAfterHit` sets it when a
 *   hit takes her health); until then the deed is never paid;
 * - `crowd`: three followers or more stand on her side.
 */
export function deedDone(s: FallState, deed: FightDeed): boolean {
  switch (deed) {
    case "together":
      return TOGETHER.every((kind) => s.followers.some((f) => f.kind === kind));
    case "untouched":
      return touchedOf(s) === false;
    case "crowd":
      return s.followers.length >= CROWD_AT_WIN;
  }
}

/** Whether a hit reached Maren this fight, or undefined while the fall's state does not keep it (see `deedDone`). */
function touchedOf(s: FallState): boolean | undefined {
  const kept = (s as FallState & { readonly touched?: boolean }).touched;
  return typeof kept === "boolean" ? kept : undefined;
}

/** The deeds of the fight that were done, in the case's order (none on a loss, or with no fall state). */
export function deedsDone(es: EncSim, s: FallState | null): readonly FightDeed[] {
  if (s === null || es.enc.outcome !== "victory") return [];
  return (caseOf(es.game, es.enc.caseId).deeds ?? []).filter((d) => deedDone(s, d));
}

/**
 * As a fight closes: each deed done pays `deedPays` catch (the run's gold), and the kit gains what the fight brings.
 * Nothing reads the fight's length, its floor, its fall, its grown bodies, Bold or the inks (promise 18): the run state
 * is the kit alone.
 */
export function fallRunClose(es: EncSim, s: FallState | null, r: FallRun): FallRun {
  const done = deedsDone(es, s);
  const pay = done.length * fallTuning(es.game).deedPays;
  if (pay > 0) gainGold(es, pay);
  if (es.enc.outcome !== "victory") return r;
  let next = r;
  const kitAct = story.collectible?.act ?? 3;
  if (es.run.act >= kitAct) next = withPiece(next, KIT_FIXED);
  for (const [key, find] of Object.entries(KIT_FINDS)) {
    if (es.enc.caseId === idOf(key)) next = withPiece(next, find.piece, !find.elite);
  }
  return next;
}

/** A list in words: "a", "a and b", "a, b and c". */
function listed(names: readonly string[]): string {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/**
 * What the run carries, in words: who comes to the whale, each by name (LN2016: the things held, never a count out of
 * the set), or null with no kit. In a fight whose case stands the kit on her side, null: the kit is on the floor.
 */
export function fallCarried(game: Game, r: FallRun, fight?: { readonly es: EncSim; readonly s: FallState | null }, _run?: RunState): string | null {
  if (r.kit.length === 0) return null;
  if (fight !== undefined && caseOf(game, fight.es.enc.caseId).kit === true) return null;
  return `Coming to the whale: ${listed(r.kit.map((k) => kitName(game, k)))}`;
}
