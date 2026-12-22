// The floor (T4 unit fall-play; the architect's headers, 2026-12-19): followers' numbers read now, a follower picked by
// size, a body joining, food in and out of the fall, and the dead sinking. Every number is read where it is used from
// the floor as it stands (LN2017, promise 31): Lantern Shark, the Pelican Eel, a keepsake and Glowing are statics read
// here, never stamped on a follower as it joins.
//
// `sinkTheDead` runs at the top of every fall member call (6.4 item 3): a foe in `known` that no longer stands died
// since the last call (core's settle removed it) and sinks; a follower whose damage reaches its toughness dies and sinks.
// A death sinks its printed toughness, at most `deathMost`, and Rich more (promise 6); a body Gape swallowed leaves none.
//
// A foe gone from the board is read back by its arrival (core keeps each uid's origin in `enc.arrived`): a case's slot
// names its enemy, and a later arrival's origin carries its enemy's id. The fall's own removals (the kin fleeing as the
// hunter falls) leave `known` at once, so only a death is read as one.

import type { CardUid, EncSim, EnemyId, EnemyState, EnemyUid, Game } from "../../../../packages/core/src/index.ts";
import { cardId, changeStacks, defeatEnemies, emitMech, statusTableOf, toDiscard } from "../../../../packages/core/src/index.ts";
import { FRY, KIT, STATUS } from "../../content/keys.ts";
import type { FallFace, FallState, Follower, Keyword, Pick, Static } from "../types.ts";
import { FALL, FALL_EV } from "../types.ts";
import { cardOf, faceOfTier, fallKeepsakes, foeOf, idOf } from "./data.ts";
import { fallTuning } from "./tuning.ts";

// ---- a follower's face -------------------------------------------------------------------------------------------------

/** A fry's face: 1/1, Shoal, no card (13). */
export const FRY_FACE: FallFace = { cost: { generic: 0, pips: {} }, body: { power: 1, toughness: 1 }, keywords: [{ kw: "shoal" }] };

/**
 * The face a follower plays at its tier: its card's, a kit piece's (a content card keyed by the kit's key, never in a
 * deck), or a fry's. Throws for a body the content does not state.
 */
export function faceOfFollower(game: Game, f: Follower): FallFace {
  if (f.kind === FRY) return FRY_FACE;
  const card = cardOf(game, cardId(idOf(f.kind)));
  if (card === null || card.kind !== "follower") throw new Error(`the fall has no follower ${f.kind}: a kit piece is a content card with a follower's fall data`);
  return faceOfTier(card, f.tier, fallTuning(game));
}

/** Its keyword of a kind at its tier, or undefined. */
export function keywordOf<K extends Keyword["kw"]>(game: Game, f: Follower, kw: K): Extract<Keyword, { kw: K }> | undefined {
  return faceOfFollower(game, f).keywords?.find((k): k is Extract<Keyword, { kw: K }> => k.kw === kw);
}

/**
 * Its Gulp now: its own, or the Gulp a keepsake gives every follower of hers (Hollow Stone), whichever is larger, so
 * everything that reads Gulp (the strike, Jawbone, the Pelican Eel, the plans, the worth) reads the same number.
 */
export function gulpOf(es: EncSim, f: Follower): number {
  const own = keywordOf(es.game, f, "gulp")?.n ?? 0;
  return Math.max(own, ...fallKeepsakes(es.game, es.run).flatMap((k) => (k.k === "hollowStone" ? [k.gulp] : [])));
}

/** How much more every gulp of her followers takes (Jawbone): a Gulp follower's as it strikes, and one a card gives. */
export const gulpMore = (es: EncSim): number => fallKeepsakes(es.game, es.run).reduce((n, k) => n + (k.k === "gulpMore" ? k.n : 0), 0);

/** Its lasting rules at its tier. */
export const staticsOfFollower = (game: Game, f: Follower): readonly Static[] => faceOfFollower(game, f).statics ?? [];

const printed = (game: Game, f: Follower): { readonly power: number; readonly toughness: number } => faceOfFollower(game, f).body ?? { power: 0, toughness: 1 };

/**
 * What one bite is worth to this follower now, each way (+1/+1, or the Pelican Eel's): under F5's `gulp` (built) a Gulp
 * follower of hers takes the largest `gulpBites` standing (the Eel's own bites only with `self`); under `doubled` every
 * other follower's bite is doubled while an Eel stands; under `grows` a bite is +1/+1.
 */
function biteWorth(es: EncSim, s: FallState, f: Follower): number {
  const t = fallTuning(es.game);
  const eels = s.followers.flatMap((o) => staticsOfFollower(es.game, o).flatMap((st) => (st.st === "gulpBites" ? [{ eel: o, st }] : [])));
  if (eels.length === 0) return 1;
  if (t.eel === "doubled") return eels.some(({ eel }) => eel.id !== f.id) ? 2 : 1;
  if (t.eel === "grows" || gulpOf(es, f) === 0) return 1;
  return Math.max(1, ...eels.filter(({ eel, st }) => eel.id !== f.id || st.self === true).map(({ st }) => st.each));
}

/** F5's `grows` arm: an Eel is +1/+1 for each food her side put down this turn. */
function eelGrowth(es: EncSim, s: FallState, f: Follower): number {
  if (fallTuning(es.game).eel !== "grows") return 0;
  return staticsOfFollower(es.game, f).some((st) => st.st === "gulpBites") ? s.putDown : 0;
}

/**
 * This round's pump on a follower: its own (a card that picked it) and the floor's (a card that gave all her followers
 * one, read here so a follower that joins after the card has it too; LN2017, promise 31).
 */
export function pumpOf(s: FallState, f: Follower): { readonly power: number; readonly toughness: number } {
  return { power: f.pump.power + s.floorPump.power, toughness: f.pump.toughness + s.floorPump.toughness };
}

/** A follower's power now: printed, bites (+1 each, or the Pelican Eel's), this round's pump, and the statics standing now. Shoal's striking bonus is the round's (fall-round), not this. */
export function powerOf(es: EncSim, s: FallState, f: Follower): number {
  return printed(es.game, f).power + f.bites * biteWorth(es, s, f) + pumpOf(s, f).power + eelGrowth(es, s, f);
}

/** A follower's toughness now, by the same reading. */
export function toughnessOf(es: EncSim, s: FallState, f: Follower): number {
  return printed(es.game, f).toughness + f.bites * biteWorth(es, s, f) + pumpOf(s, f).toughness + eelGrowth(es, s, f);
}

/** Size (13): power plus toughness now. */
export function sizeOf(es: EncSim, s: FallState, f: Follower): number {
  return powerOf(es, s, f) + toughnessOf(es, s, f);
}

/** The followers a card's `Pick` names: biggest or smallest by size (a tie, the first to join), all, or the card's own follower. */
export function pickOf(es: EncSim, s: FallState, who: Pick, self: Follower | null): readonly Follower[] {
  if (who === "all") return [...s.followers];
  if (who === "self") return self === null || !s.followers.some((f) => f.id === self.id) ? [] : [self];
  if (s.followers.length === 0) return [];
  const sign = who === "biggest" ? 1 : -1;
  const sorted = [...s.followers].sort((a, b) => sign * (sizeOf(es, s, b) - sizeOf(es, s, a)) || a.joined - b.joined);
  return [sorted[0]!];
}

// ---- the hunt's side, read ----------------------------------------------------------------------------------------------

/** A kin's or the hunter's power now: printed and its Grown. */
export function foePowerOf(es: EncSim, s: FallState, e: EnemyState): number {
  return (foeOf(es.game, e.enemy)?.power ?? 0) + (s.grown[String(e.uid)] ?? 0);
}

/**
 * A kin's size (13): power plus toughness now. A kin grows +1/+1 a bite: the hunt adds the bite to its Grown (its power)
 * and to its health (its toughness), so its health already holds it and the bite counts once each way.
 */
export function kinSizeOf(es: EncSim, s: FallState, e: EnemyState): number {
  return foePowerOf(es, s, e) + e.hp;
}

/** The kin standing, by size, biggest first; a tie goes to the leftmost (13). */
export function kinBySize(es: EncSim, s: FallState): readonly EnemyState[] {
  return es.enc.enemies
    .map((e, place) => ({ e, place }))
    .filter(({ e }) => foeOf(es.game, e.enemy)?.role === "kin")
    .sort((a, b) => kinSizeOf(es, s, b.e) - kinSizeOf(es, s, a.e) || a.place - b.place)
    .map(({ e }) => e);
}

/** A kin struck or went to eat in the hunt's turn: it is tapped until the hunt's next turn begins. The hunter never taps. */
export function tapKin(es: EncSim, s: FallState, uid: EnemyUid): void {
  const e = es.enc.enemies.find((x) => x.uid === uid);
  if (e !== undefined && foeOf(es.game, e.enemy)?.role === "kin" && !s.tapped.includes(uid as number)) s.tapped.push(uid as number);
}

/** Whether a kin may block in her turn now: it is untapped, and neither Dazzled nor Grabbed. */
export function canBlock(s: FallState, e: EnemyState): boolean {
  const has = (status: string): boolean => ((e.statuses as Readonly<Record<string, number>>)[status] ?? 0) > 0;
  return e.hp > 0 && !s.tapped.includes(e.uid as number) && !has(STATUS.dazzled) && !has(STATUS.grabbed);
}

/** The hunter standing, or null once it has fallen. */
export function theHunter(es: EncSim): EnemyUid | null {
  return es.enc.enemies.find((e) => e.hp > 0 && foeOf(es.game, e.enemy)?.role === "hunter")?.uid ?? null;
}

// ---- joining -----------------------------------------------------------------------------------------------------------

/**
 * A body joins Maren's side: a follower's card (`card` its uid, to the exhausted pile), a fry, or a kit piece. New and
 * not ready (promise 4) unless a `ready` static says so. Null when the floor is full (`floor`, promise 30): a kit piece
 * then waits in `kitWaiting`. Emits `join`.
 */
export function join(es: EncSim, s: FallState, kind: string, card: CardUid | null, tier: number): Follower | null {
  if (s.followers.length >= fallTuning(es.game).floor) {
    if ((KIT as readonly string[]).includes(kind)) s.kitWaiting.push(kind);
    return null;
  }
  s.joins += 1;
  const f: Follower = { id: s.nextId, card: card === null ? null : (card as number), kind, tier, joined: s.joins, isNew: true, tapped: false, bites: 0, damage: 0, pump: { power: 0, toughness: 0 }, eatsIfLives: 0 };
  s.nextId += 1;
  if (staticsOfFollower(es.game, f).some((st) => st.st === "ready")) f.isNew = false;
  s.followers.push(f);
  emitMech(es, FALL, FALL_EV.join, f.id, undefined, card === null ? undefined : { card });
  return f;
}

// ---- the fall -----------------------------------------------------------------------------------------------------------

/** Puts `n` into the fall; `byHer` counts it in `putDown` (her dead, Tend, a card). */
export function putIn(es: EncSim, s: FallState, n: number, byHer: boolean): void {
  void es;
  if (n <= 0) return;
  s.fall += n;
  if (byHer) s.putDown += n;
}

/** Takes up to `n` from the fall; returns what was taken. */
export function takeOut(s: FallState, n: number): number {
  const taken = Math.max(0, Math.min(n, s.fall));
  s.fall -= taken;
  return taken;
}

// ---- dying and sinking --------------------------------------------------------------------------------------------------

/** What a death leaves: its printed toughness, at most `deathMost`, and Rich more (promise 6). */
const leaves = (game: Game, toughness: number, rich: number): number => Math.min(toughness, fallTuning(game).deathMost) + rich;

/**
 * One of her followers dies: it leaves the floor, its card goes to the spent pile, and (unless Gape swallowed it) it
 * sinks its printed toughness, at most `deathMost`, and its Rich more, put down by her. A keepsake's "+N Rich" (Picked
 * Bones for every follower, Glass Bottle for the fight's first to die) adds to its own. Its `dies` triggers fire after
 * (`dies` is given them, so the floor does not import the card's play). Emits `sink`.
 */
export function followerDies(es: EncSim, s: FallState, f: Follower, how: "sinks" | "swallowed", dies: (f: Follower) => void = () => {}): void {
  const at = s.followers.findIndex((o) => o.id === f.id);
  if (at === -1) return;
  s.followers.splice(at, 1);
  s.orders = s.orders.filter((o) => o.follower !== f.id);
  if (f.card !== null) toDiscard(es, f.card as CardUid);
  s.deaths += 1;
  if (how === "sinks") {
    const more = fallKeepsakes(es.game, es.run).reduce((n, k) => n + (k.k === "deathsFeed" || (k.k === "firstDeathFeeds" && s.deaths === 1) ? k.n : 0), 0);
    const food = leaves(es.game, printed(es.game, f).toughness, (keywordOf(es.game, f, "rich")?.n ?? 0) + more);
    putIn(es, s, food, true);
    emitMech(es, FALL, FALL_EV.sink, food, undefined, { block: f.id, ...(f.card === null ? {} : { card: f.card as CardUid }) });
  } else emitMech(es, FALL, FALL_EV.sink, 0, undefined, { block: f.id });
  dies(f);
}

/** A foe of the hunt that died sinks its printed toughness (its printed health), at most `deathMost`, and its Rich, `more` of it from the card that killed it (Nip practised). */
export function foeSinks(es: EncSim, s: FallState, uid: EnemyUid, enemy: EnemyId, more = 0): void {
  const def = es.game.content.enemies[enemy];
  const food = leaves(es.game, def?.hp ?? 0, (foeOf(es.game, enemy)?.rich ?? 0) + more);
  // Crab Claw: what the hunt's dead leave counts as put down by her.
  putIn(es, s, food, fallKeepsakes(es.game, es.run).some((k) => k.k === "theirDeadMine"));
  delete s.grown[String(uid)];
  emitMech(es, FALL, FALL_EV.sink, food, undefined, { foe: uid });
}

/** The enemy a uid was, read from its arrival: a case's slot, or a later arrival's origin (`<moment>/<enemy>#<n>`). */
export function enemyOfUid(es: EncSim, uid: EnemyUid): EnemyId | null {
  const origin = es.enc.arrived[(uid as number) - 1] as string | undefined;
  if (origin === undefined) return null;
  const slot = /^s(\d+)$/.exec(origin);
  if (slot !== null) return es.game.content.cases[es.enc.caseId]?.enemies[Number(slot[1])]?.enemy ?? null;
  const arrival = /^[^/]*\/(.+)#\d+$/.exec(origin);
  return arrival === null ? null : (arrival[1] as EnemyId);
}

/**
 * The dead on both sides since the last call sink; `known` is set to the foes standing now. Emits `sink` for each. When
 * the hunter has fallen the kin flee (`defeatEnemies` as fled) and `flee` is emitted. `dies` fires a dead follower's
 * `dies` triggers (the card play's `doClauses`; absent, none fire).
 */
export function sinkTheDead(es: EncSim, s: FallState, dies?: (f: Follower) => void): void {
  const standing = new Set(es.enc.enemies.map((e) => e.uid as number));
  for (const uid of s.known) {
    if (standing.has(uid)) continue;
    const enemy = enemyOfUid(es, uid as EnemyUid);
    if (enemy !== null) foeSinks(es, s, uid as EnemyUid, enemy);
  }
  s.known = [...standing];
  // A dying follower's `dies` trigger may bring a fry, which may not die again here: each follower is read once.
  for (const f of [...s.followers]) if (f.damage >= toughnessOf(es, s, f)) followerDies(es, s, f, "sinks", dies);
  fleeIfFallen(es, s);
}

/** The hunter has fallen (by anything, promise 12): the kin still standing flee, so the fight is won. */
export function fleeIfFallen(es: EncSim, s: FallState): void {
  if (es.enc.outcome !== null || theHunter(es) !== null) return;
  const kin = es.enc.enemies.map((e) => e.uid);
  if (kin.length === 0) return;
  const fled = defeatEnemies(es, kin, "fled");
  s.known = es.enc.enemies.map((e) => e.uid as number);
  emitMech(es, FALL, FALL_EV.flee, fled.length);
}

/** The module's `standing`: each follower's card and each laid source's card (promise 29). */
export function fallStanding(es: EncSim, s: FallState): readonly CardUid[] {
  void es;
  return [...s.followers.flatMap((f) => (f.card === null ? [] : [f.card as CardUid])), ...s.sources.map((x) => x.card as CardUid)];
}

// ---- Maren's marks ------------------------------------------------------------------------------------------------------

/** Away on Maren: the fall's `away` and the status the screen shows, set together (Jet Away) and cleared together. */
export function setAway(es: EncSim, s: FallState, on: boolean): void {
  s.away = on;
  if (!statusTableOf(es.game).some((d) => d.id === STATUS.away)) return;
  const stacks: Readonly<Record<string, number>> = es.enc.player.statuses;
  const has = stacks[STATUS.away] ?? 0;
  changeStacks(es, { unit: "player" }, STATUS.away, (on ? 1 : 0) - has);
}
