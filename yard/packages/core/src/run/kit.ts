// The kit (rules 189-193): the last act's ritual pieces, how they come in, and the top-up before its boss.
// Unit: run layer (Her Mark 4c, R4).

import type { ActDef, CaseDef, Content, FindDef, PieceKind, StepDef } from "../content.ts";
import type { CaseId, FlagId } from "../ids.ts";
import type { Game, Sim } from "../rules.ts";
import type { KitPiece, RunState, StartSource } from "../state.ts";
import type { Sym } from "../symbols.ts";
import { cardDef, deckCards } from "../engine/lookup.ts";
import { faceSymbols } from "../query.ts";
import { runCondition } from "./flags.ts";
import { dealtAct } from "./deal.ts";

/** Rule 189: the most pieces the kit holds besides the book. */
export const KIT_CAP = 3;
/** Rule 190: what a case pays for a find the kit did not take. */
export const REFUSED_FIND_GOLD = 15;
/** Rule 192: the fewest pieces besides the book the kit holds as the last boss case starts. */
export const KIT_TOP_UP_TO = 2;

/** Rules 189, 192: the kinds besides the book, in rule 1's order of their symbols (boot, lens, lips, key). */
export const KIT_KINDS: readonly Exclude<PieceKind, "book">[] = ["bell", "candle", "chant", "chalk"];

/** Rule 192: the symbol each kind besides the book is worked with, its step's (Ring the bell, boot; Light the candle, lens; Say the words, lips; Chalk a door, key). */
export const KIND_SYMBOL: Readonly<Record<Exclude<PieceKind, "book">, Sym>> = { bell: "boot", candle: "lens", chant: "lips", chalk: "key" };

const KEEPS = new WeakMap<Content, boolean>();

/** Whether the game keeps a kit at all: some case shows a find, some act carries a piece in or tops one up. */
function gameKeepsKit(content: Content): boolean {
  let keeps = KEEPS.get(content);
  if (keeps === undefined) {
    keeps = Object.values(content.cases).some((c) => c.find !== undefined) || content.acts.some((a) => (a.carried ?? []).length > 0 || a.boss.topUp !== undefined);
    KEEPS.set(content, keeps);
  }
  return keeps;
}

/** Rule 189: whether the run's act keeps the kit: the last act, in a game with one. */
export function actKeepsKit(game: Game, run: Pick<RunState, "act">): boolean {
  const acts = game.content.acts;
  return acts[acts.length - 1]!.act === run.act && gameKeepsKit(game.content);
}

/** Pieces in the kit besides the book (rule 189's cap counts these). */
export function kitPieces(kit: readonly KitPiece[]): KitPiece[] {
  return kit.filter((p) => p.kind !== "book");
}

/** Whether the kit holds a piece of this kind (rules 105, 107, 139, 193). */
export function kitHolds(kit: readonly KitPiece[] | undefined, kind: PieceKind): boolean {
  return (kit ?? []).some((p) => p.kind === kind);
}

/** What a piece comes from: a case, or an answer to somebody at the office (content `CallerGift` piece). */
type Finds = Pick<CaseDef, "tier" | "find"> & { readonly id: CaseId | "caller" };

/**
 * Rule 190's deal, pure: what closing `def` would do to `kit`. An elite case's piece always goes in (rule 191): it
 * replaces the piece of its kind, or, in a kit of three pieces besides the book, the oldest that did not come from an
 * elite. Any other case's piece goes in if the kit lacks its kind and holds fewer than three pieces besides the book (the
 * book outside the cap), and is otherwise refused for 15 gold. Null when the case shows no find.
 */
export function dealFind(
  kit: readonly KitPiece[],
  def: Finds,
): { readonly piece: KitPiece; readonly replaced: KitPiece | null } | { readonly refused: FindDef; readonly gold: number } | null {
  const find = def.find;
  if (find === undefined) return null;
  const elite = def.tier === "elite";
  const piece: KitPiece = { ...find, from: def.id, elite };
  const same = kit.find((p) => p.kind === find.kind) ?? null;
  if (elite) {
    if (same !== null) return { piece, replaced: same };
    const others = kitPieces(kit);
    if (find.kind === "book" || others.length < KIT_CAP) return { piece, replaced: null };
    // A full kit whose three pieces all came from elites cannot be reached by the first game's content (its three elites'
    // finds are three different kinds); the oldest piece then goes, so an elite's piece still always goes in.
    return { piece, replaced: others.find((p) => !p.elite) ?? others[0]! };
  }
  if (same === null && (find.kind === "book" || kitPieces(kit).length < KIT_CAP)) return { piece, replaced: null };
  return { refused: find, gold: REFUSED_FIND_GOLD };
}

/**
 * Rules 141 and 193: the symbols a step starts the encounter with and what gave them, in order and each once:
 * `startProgress`'s `amount` for each set flag; then each `startFrom` entry, a group's `amount` for each of its set flags
 * up to its cap (the flags named being those that gave symbols), and a piece's `amount` when the kit holds that kind.
 * The whole start stays at most the step's symbol size (`size`; 0 for a step with no symbol way).
 */
export function stepStart(step: Pick<StepDef, "startProgress" | "startFrom">, run: Pick<RunState, "flags" | "kit">, size: number): { readonly placed: number; readonly startedBy: readonly StartSource[] } {
  let total = 0;
  const by: StartSource[] = [];
  const flags = new Set<FlagId>();
  const flagGave = (flag: FlagId): void => {
    if (flags.has(flag)) return;
    flags.add(flag);
    by.push({ flag });
  };
  for (const sp of step.startProgress) {
    if (!run.flags.includes(sp.flag)) continue;
    total += sp.amount;
    flagGave(sp.flag);
  }
  for (const from of step.startFrom ?? []) {
    if ("piece" in from) {
      if (!kitHolds(run.kit, from.piece)) continue;
      total += from.amount;
      if (!by.some((s) => "piece" in s && s.piece === from.piece)) by.push({ piece: from.piece });
      continue;
    }
    let group = 0;
    for (const flag of from.flags) {
      if (group >= from.cap) break;
      if (!run.flags.includes(flag)) continue;
      group = Math.min(from.cap, group + from.amount);
      flagGave(flag);
    }
    total += group;
  }
  const placed = Math.min(total, size);
  return { placed, startedBy: placed > 0 ? by : [] };
}

/** Puts a piece in the kit, after the one it replaces goes out (rule 191), and says so. */
export function putInKit(sim: Sim, piece: KitPiece, replaced: KitPiece | null): void {
  const run = sim.state.run;
  const kit = (run.kit ?? []).filter((p) => p !== replaced);
  kit.push(piece);
  run.kit = kit;
  sim.log.emit({ e: "piece", piece, replaced });
}

/**
 * Rules 189 and 190, as the act that keeps the kit starts (days.endDay, before its day 1): the kit, empty, and each of
 * the act's carried pieces whose conditions all hold, the first of a kind only (Act 1's chalk).
 */
export function startKit(sim: Sim, act: ActDef): void {
  const run = sim.state.run;
  run.kit = [];
  for (const c of act.carried ?? []) {
    if (kitHolds(run.kit, c.find.kind) || !c.when.every((w) => runCondition(run, w))) continue;
    putInKit(sim, { ...c.find, from: "carried", elite: false }, null);
  }
}

/** How many of each symbol the deck's cards show, as printed (rule 192). */
function deckSymbols(game: Game, run: RunState): Map<Sym, number> {
  const out = new Map<Sym, number>();
  for (const c of deckCards(run)) {
    const def = cardDef(game.content, c.card);
    for (const s of faceSymbols(def, c.tier)) if (s !== "wild") out.set(s, (out.get(s) ?? 0) + 1);
  }
  return out;
}

/**
 * Rule 192, pure: the pieces a thin kit gets as the last act's boss case starts, in the order they go in: while it holds
 * fewer than two pieces besides the book, the missing kind whose symbol the deck holds most, a tie going to rule 1's
 * order (bell, candle, chant, chalk), named by the boss's top-up. None outside the act that keeps the kit or for a boss
 * with no top-up.
 */
export function topUpPieces(game: Game, run: RunState): KitPiece[] {
  const act = game.content.acts.find((a) => a.act === run.act);
  const names = act === undefined ? undefined : dealtAct(act, run).boss.topUp;
  if (names === undefined || !actKeepsKit(game, run)) return [];
  const kit = run.kit ?? [];
  const lacking = KIT_TOP_UP_TO - kitPieces(kit).length;
  if (lacking <= 0) return [];
  const counts = deckSymbols(game, run);
  const missing = KIT_KINDS.filter((k) => !kitHolds(kit, k));
  // A stable sort keeps rule 1's order among kinds the deck holds equally.
  const ranked = [...missing].sort((a, b) => (counts.get(KIND_SYMBOL[b]) ?? 0) - (counts.get(KIND_SYMBOL[a]) ?? 0));
  return ranked.slice(0, lacking).map((kind) => ({ kind, name: names[kind], from: "topUp" as const, elite: false }));
}

/** Rule 192, as the last act's boss case starts (days.startDay): the top-up's pieces go in, each said. */
export function topUpKit(sim: Sim): void {
  for (const piece of topUpPieces(sim.game, sim.state.run)) putInKit(sim, piece, null);
}

/** Rules 190 and 191 as a case closes (rewards.closeCase, before its gold): its find goes in, or its 15 gold is paid. */
export function dealOnClose(sim: Sim, def: CaseDef, gainGold: (sim: Sim, delta: number) => void): void {
  dealFindOf(sim, def, gainGold);
}

/** Rule 190's deal for one find: the case's own, or one a step or a person paid (`RewardGrant` piece). */
export function dealFindOf(sim: Sim, def: Finds, gainGold: (sim: Sim, delta: number) => void): void {
  const run = sim.state.run;
  if (!actKeepsKit(sim.game, run)) return;
  const deal = dealFind(run.kit ?? [], def);
  if (deal === null) return;
  if ("piece" in deal) return putInKit(sim, deal.piece, deal.replaced);
  sim.log.emit({ e: "pieceRefused", find: deal.refused, case: def.id });
  gainGold(sim, deal.gold);
}
