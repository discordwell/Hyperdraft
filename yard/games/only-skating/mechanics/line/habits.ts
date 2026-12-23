// The Management's habits (types.ts `HabitKey`): what each foe of the undercity does to her skating by standing there. A
// habit is data on the foe (`FoeLine.habit`); its rule, its words on the foe (`habitTrait`) and what a screen shows of it
// now (`managementNow`) are all here, so none says a number another does not use. Brother Many's own is the fight's: the
// two Handfuls that crawl out of him are a wave of his case.

import type { EncSim, EnemyId, EnemyState, EnemyUid, FallenFoe, Game, TraitDef } from "../../../../packages/core/src/index.ts";
import { capitalize, caseDef, computeHit, dealHit, defOf, emitMech, enemyByUid, enemyDef, enemyMaxHp, hitFactors, raiseFallen, statusTableOf, toExhausted } from "../../../../packages/core/src/index.ts";
import type { FoeHabit, HabitKey, Kind, LineState, ManagementView } from "../types.ts";
import { KINDS, LINE, kindsOn } from "../types.ts";
import { barLanded } from "./bar.ts";
import { encoreUp, isEncore } from "./boards.ts";
import { foeLineOf } from "./data.ts";
import { FOE_EV, FOE_STATUS, foeName, setStacks } from "./foes.ts";
import { partsLeft, standsAgain } from "./park.ts";
import { KIND_WORD, numberWord } from "./say.ts";
import { spotRises } from "./spots.ts";
import { lineOf } from "../state.ts";

const NTH = ["", "first", "second", "third", "fourth", "fifth"] as const;

/** A habit as the foe's own trait says it. */
export function habitTrait(h: FoeHabit): TraitDef {
  switch (h.does) {
    case "worms":
      return { id: "worms", name: "In Your Bearings", says: `While it stands, ${h.n === 1 ? "one spin" : `${h.n} spins`} of each landing ${h.n === 1 ? "counts" : "count"} for nothing.` };
    case "upLate":
      return { id: "up_late", name: "Up Late", says: `Its hits are ${h.n} more for each turn you ride on. Land on it and it starts again.` };
    case "hush":
      return { id: "hush", name: "Shh", says: `Your ${NTH[h.n] ?? `${h.n}th`} trick each turn scores nothing.` };
    case "unimpressed":
      return { id: "unimpressed", name: "Not Impressed", says: `A landing under ${h.n} does nothing to it.` };
    case "keeps":
      return { id: "keeps", name: "Finders Keepers", says: `Each turn it eats the last card left in your hand, up to ${numberWord(h.n)}. It coughs them up when it falls.` };
    case "signs":
      return { id: "signs", name: "No", says: `Each turn he bans the kind of trick you played most in your last. Each one you play hits you for ${h.n}.` };
    case "fat":
      return { id: "fat", name: "Hot Fat", says: `Land on him and hot fat spits back: it hits you for 1 for each ${h.n} health the landing took.` };
    case "seen":
      return { id: "seen", name: "Seen Better", says: `A landing no bigger than the best you have put on him does ${h.n === 2 ? "half" : `one part in ${h.n}`}.` };
    case "long":
      return { id: "long", name: "Too Long", says: `Each trick past your ${NTH[h.n] ?? `${h.n}th`} in a turn hits you for ${h.hits ?? 0}.` };
    case "interest": {
      const says = (n: number): string => `It hits ${n} harder every turn.`;
      return { id: "interest", name: "Interest", says: says(h.n), ...(h.hard === undefined || h.hard === h.n ? {} : { hardSays: says(h.hard) }) };
    }
  }
}

/** The kinds of trick in a landing that keep down for good a foe that gets back up. */
export const KEEPS_DOWN = 3;

/** The rule in a line, for a foe that gets up with this much ("half his health", "225 health"). */
export const getsUpSays = (health: string, forGood = true): string => `When he falls he gets back up once, with ${health}.${forGood ? ` A landing with ${numberWord(KEEPS_DOWN)} kinds of trick keeps him down.` : ""}`;

/** What a foe that gets back up says of itself (`FoeLine.getsUp`). */
export const getsUpTrait: TraitDef = { id: "gets_up", name: "Gets Back Up", says: getsUpSays("half his health") };

/** The same said over him as it happens, in as few words: he gets up, or he is kept down and she learns by what. */
export const UP_SAYS = { up: getsUpTrait.name, down: `${capitalize(numberWord(KEEPS_DOWN))} kinds: down for good` } as const;

/** The health a foe of `maxHp` that falls for the first time gets back up with: half of it, or 0 for one that stays down. Under Encore everybody does, but for Velvet and what's in her. */
export function secondPart(game: Game, act: number, enemy: EnemyId, maxHp: number): number {
  const d = foeLineOf(game, enemy);
  if (d?.getsUp === true) return Math.ceil(maxHp / 2);
  return isEncore(game) && d?.role !== "velvet" && d?.role !== "receiver" ? Math.ceil(maxHp * encoreUp(act)) : 0;
}

/** The health of each time a foe has still to stand up again, the next first, whatever puts it down: the Receiver's parts, and one the place has get up. */
export const partsYet = (es: EncSim, s: LineState, e: EnemyState): readonly number[] => spotRises(es, s, e.enemy)?.yet ?? partsLeft(es, s, e);
/** What a foe on the board gets back up with, in this fight: 0 once it has got up, or is kept down. */
export const getsUpWith = (es: EncSim, s: LineState, e: EnemyState): number => partsYet(es, s, e)[0] ?? (s.gotUp.includes(e.uid) || s.keptDown.includes(e.uid) ? 0 : secondPart(es.game, es.run.act, e.enemy, e.maxHp));
/** All the health a foe on the board has still to get back up with, each time together, past what it stands at. */
export const risesYet = (es: EncSim, s: LineState, e: EnemyState): number =>
  partsYet(es, s, e).length === 0 ? getsUpWith(es, s, e) : partsYet(es, s, e).slice(spotRises(es, s, e.enemy)?.up === true ? 1 : 0).reduce((n, hp) => n + hp, 0);

/** The foes the case set out with, one by one: the health each came with, all it gets back up with in the fight, and itself while it is on the board. */
export function ownFoes(es: EncSim): { readonly uid: number; readonly max: number; readonly back: number; readonly on: EnemyState | undefined }[] {
  const kase = caseDef(es.game.content, es.enc.caseId);
  const s = lineOf(es);
  return es.enc.arrived.flatMap((origin, i) => {
    const m = /^s(\d+)$/.exec(origin);
    const slot = m === null ? undefined : kase.enemies[Number(m[1])];
    if (slot === undefined) return [];
    const on = es.enc.enemies.find((e) => (e.uid as number) === i + 1);
    const max = on !== undefined && s?.gotUp.includes(on.uid) !== true ? on.maxHp : enemyMaxHp(es.game, es.run, enemyDef(es.game.content, slot.enemy));
    return max <= 0 ? [] : [{ uid: i + 1, max, back: allItRises(es, s, slot.enemy, max), on }];
  });
}

/** What a foe gets back up with in the whole fight: once by its own habit, or as often as the place has him do it. */
function allItRises(es: EncSim, s: LineState | null, enemy: EnemyId, max: number): number {
  return (s === null ? null : spotRises(es, s, enemy))?.whole ?? secondPart(es.game, es.run.act, enemy, max);
}

/** The health of the whole fight: every foe the case set out with as it came, one that gets back up both times, and whoever has come since and stands. */
export function wholeFight(es: EncSim): number {
  const own = ownFoes(es);
  const came = es.enc.enemies.filter((e) => !own.some((o) => o.uid === (e.uid as number)));
  return Math.max(1, own.reduce((n, o) => n + o.max + o.back, 0) + came.reduce((n, e) => n + e.maxHp, 0));
}

/** Whether what the line fells as it stands stays down; `e`: whether this one does, who may have more of him to come all the same. */
export const keepsDown = (es: EncSim, s: LineState, e?: EnemyState): boolean => (e === undefined || partsYet(es, s, e).length === 0) && !isEncore(es.game) && kindsOn(barLanded(es, s.bar)).length >= KEEPS_DOWN;

/**
 * A foe has left the board: one that fell and gets back up does, and makes the move it was about to; one kept down is said
 * to be. What fells him in the wake of her landing is part of it.
 */
export function getUp(es: EncSim, s: LineState, uid: EnemyUid, fallen: FallenFoe): void {
  if (fallen.was.hp <= 0 && standsAgain(es, s, fallen)) return;
  const place = spotRises(es, s, fallen.was.enemy);
  if (s.keeps && fallen.was.hp <= 0 && getsUpWith(es, s, fallen.was) > 0 && partsYet(es, s, fallen.was).length === 0) s.keptDown.push(uid);
  if (s.keptDown.includes(uid)) emitMech(es, LINE, FOE_EV.staysDown, KEEPS_DOWN, () => `${fallen.was.cast ?? enemyDef(es.game.content, fallen.was.enemy).name} stays down.`, { foe: uid });
  const hp = fallen.was.hp > 0 ? 0 : getsUpWith(es, s, fallen.was);
  if (hp === 0) return;
  s.gotUp.push(uid);
  raiseFallen(es, fallen, { hp, acts: true });
  // The place's says how much he has each time; one who gets up by his own habit is as far down as he was.
  if (place !== null) enemyByUid(es, uid)!.maxHp = hp;
  // What it lost before it fell counts against its aim.
  s.aimers = s.aimers.map((a) => (a.uid === (uid as number) ? { ...a, hp: a.hp + hp } : a));
  emitMech(es, LINE, FOE_EV.gotUp, hp, () => `${foeName(es, uid)} gets back up with ${hp} health.`, { foe: uid });
}

const habitOf = (game: Game, enemy: EnemyId): FoeHabit | null => foeLineOf(game, enemy)?.habit ?? null;

/** Every foe standing with this habit, and its number. */
function having(es: EncSim, does: HabitKey): { readonly foe: EnemyState; readonly n: number }[] {
  return es.enc.enemies.flatMap((foe) => {
    const h = foe.hp > 0 ? habitOf(es.game, foe.enemy) : null;
    return h?.does === does ? [{ foe, n: h.n }] : [];
  });
}

/** What a habit's hit of `n` from this foe is as it lands on her, with what makes his hits harder counted in (an Oathless is, for each debt she owes). */
const hitOf = (es: EncSim, foe: EnemyState, n: number): number => computeHit(n, foe.statuses, es.enc.player.statuses, true, hitFactors(es.game.content.tuning), statusTableOf(es.game));

/** The spins of a landing the worms in her bearings take. */
export const spinsLost = (es: EncSim): number => having(es, "worms").reduce((n, h) => n + h.n, 0);

/** Which trick of a turn scores nothing, or null: the soonest, where two foes hush her. The first, where one who has stepped in saw it coming. */
function hushedNth(es: EncSim, s: LineState): number | null {
  const ns = [...having(es, "hush").map((h) => h.n), ...(s.hushed === true ? [1] : [])];
  return ns.length === 0 ? null : Math.min(...ns);
}

/** Whether the next trick she plays this turn scores nothing. */
export const hushedNow = (es: EncSim, s: LineState): boolean => hushedNth(es, s) === s.tricksThisTurn + 1;

/** Whether a landing that reaches a foe with `n` left does nothing to it. */
export function shrugsOff(es: EncSim, uid: EnemyUid, n: number): boolean {
  const e = enemyByUid(es, uid);
  const h = e === null ? null : habitOf(es.game, e.enemy);
  return h?.does === "unimpressed" && n < h.n;
}

/** How many times less a landing that reaches a foe with `n` left counts on it: 1, or more where it has seen as big a one. */
export function seenShare(es: EncSim, s: LineState, uid: EnemyUid, n: number): number {
  const e = enemyByUid(es, uid);
  const h = e === null ? null : habitOf(es.game, e.enemy);
  return h?.does === "seen" && n <= (s.biggestOn[uid - 1] ?? 0) ? h.n : 1;
}

/** What spits back at her for a landing that takes `took` health off a foe. */
export function spitsBack(es: EncSim, uid: EnemyUid, took: number): number {
  const e = enemyByUid(es, uid);
  const h = e === null ? null : habitOf(es.game, e.enemy);
  return h?.does === "fat" ? Math.floor(took / h.n) : 0;
}

/**
 * She has landed on a foe, which took `took` health off it: one that was kept up late starts its count again, and one in
 * hot fat spits, if it still stands.
 */
export function landedOnHabit(es: EncSim, uid: EnemyUid, took: number): void {
  const e = enemyByUid(es, uid);
  if (e === null || e.hp <= 0) return;
  if (habitOf(es.game, e.enemy)?.does === "upLate") setStacks(es, e, FOE_STATUS.upLate, 0);
  const n = spitsBack(es, uid, took);
  if (n > 0) dealHit(es, { src: "enemy", enemy: uid }, { unit: "enemy", uid }, { unit: "player" }, n, true);
}

/** Every foe standing that hits her for a kind of trick, by the sign he puts up. */
const against = (es: EncSim): ReturnType<typeof having> => having(es, "signs");

/** A trick has joined the line: one of the kind they are against is a hit on her for each foe that is. */
export function trickAgainstSign(es: EncSim, s: LineState, kind: Kind | null): void {
  if (kind === null || kind !== s.sign) return;
  for (const { foe, n } of against(es)) dealHit(es, { src: "enemy", enemy: foe.uid }, { unit: "enemy", uid: foe.uid }, { unit: "player" }, n, true);
}

/** How many more tricks she may play this turn before each hits her, by the shortest patience standing, and what each costs from all who count. */
function patience(es: EncSim, s: LineState): ManagementView["long"] {
  const who = es.enc.enemies.flatMap((foe) => {
    const h = foe.hp > 0 ? habitOf(es.game, foe.enemy) : null;
    return h?.does === "long" ? [{ n: h.n, hits: hitOf(es, foe, h.hits ?? 0) }] : [];
  });
  if (who.length === 0) return null;
  const n = Math.min(...who.map((h) => h.n));
  return { left: Math.max(0, n - s.tricksThisTurn), hits: who.reduce((sum, h) => sum + (h.n === n ? h.hits : 0), 0) };
}

/** The same said to her: how many are left, or that each one costs from here. */
export const longSays = (v: NonNullable<ManagementView["long"]>): string => (v.left === 0 ? `each trick more this turn hits you for ${v.hits}.` : `${v.left === 1 ? "one more trick" : `${v.left} more tricks`} this turn, and each one after hits you for ${v.hits}.`);

/** A trick has been counted this turn: past what one of them has the patience for, it is a hit on her for each of them. */
export function trickTooMany(es: EncSim, s: LineState): void {
  for (const foe of [...es.enc.enemies]) {
    const h = foe.hp > 0 ? habitOf(es.game, foe.enemy) : null;
    if (h?.does === "long" && s.tricksThisTurn > h.n) dealHit(es, { src: "enemy", enemy: foe.uid }, { unit: "enemy", uid: foe.uid }, { unit: "player" }, h.hits ?? 0, true);
  }
}

/** The card Lost Property eats if her turn ends now, and who eats it: the last in her hand, while one of them has room. */
function eaten(es: EncSim, s: LineState): { readonly uid: number; readonly by: EnemyUid } | null {
  const last = es.enc.piles.hand.at(-1)?.uid;
  const by = having(es, "keeps").find((h) => s.seized.filter((x) => x.by === (h.foe.uid as number)).length < h.n);
  return last === undefined || by === undefined ? null : { uid: last as number, by: by.foe.uid };
}

/** Her turn has ended with the fight still on: the last card left in her hand is eaten. */
export function habitsAtTurnEnd(es: EncSim, s: LineState): void {
  const e = eaten(es, s);
  if (e === null) return;
  const uid = es.enc.piles.hand.at(-1)!.uid;
  toExhausted(es, uid);
  s.seized.push({ by: e.by as number, uid: e.uid });
  emitMech(es, LINE, FOE_EV.ate, e.uid, () => `${foeName(es, e.by)} eats ${defOf(es.game, es.run, uid).name}.`, { foe: e.by });
}

/** The kind with the most in `bar`, the first of the kinds where two are level; null where it holds none. */
function mostOf(bar: Readonly<Record<Kind, number>>): Kind | null {
  const best = [...KINDS].sort((a, b) => bar[b] - bar[a])[0]!;
  return bar[best] > 0 ? best : null;
}

/**
 * Her turn starts: a foe she rode past is up later by its number, and the sign goes up against the kind of trick she
 * played most last turn (`printed`, before it is counted afresh); against the spot's own kind as the fight opens, where
 * there is a sign, and the same as before after a turn with no trick in it.
 */
export function habitsAtTurnStart(es: EncSim, s: LineState): void {
  if (s.rode) {
    for (const { foe, n } of having(es, "upLate")) setStacks(es, foe, FOE_STATUS.upLate, ((foe.statuses as unknown as Record<string, number>)[FOE_STATUS.upLate] ?? 0) + n);
  }
  const holder = having(es, "signs")[0];
  const before = s.sign;
  s.sign = holder === undefined ? null : (mostOf(s.printed) ?? s.sign ?? s.spot.kinds[0] ?? KINDS[0]!);
  if (holder !== undefined && s.sign !== null && s.sign !== before) {
    const kind = s.sign;
    emitMech(es, LINE, FOE_EV.signed, KINDS.indexOf(kind), () => `${foeName(es, holder.foe.uid)} puts up a sign: NO ${KIND_WORD[kind].many.toUpperCase()}.`);
  }
}

/** What the Management's foes do to her now, for the screens (`ManagementView`). */
export function managementNow(es: EncSim, s: LineState): ManagementView {
  const nth = hushedNth(es, s);
  const signs = against(es);
  return {
    worms: spinsLost(es),
    hush: nth === null ? null : { nth, next: hushedNow(es, s) },
    sign: s.sign === null || signs.length === 0 ? null : { kind: s.sign, hits: signs.reduce((n, h) => n + hitOf(es, h.foe, h.n), 0) },
    long: patience(es, s),
    eats: eaten(es, s)?.uid ?? null,
    seen: having(es, "seen").map(({ foe }) => ({ uid: foe.uid as number, best: s.biggestOn[foe.uid - 1] ?? 0 })),
    fat: having(es, "fat").map(({ foe, n }) => ({ uid: foe.uid as number, per: n })),
    getsUp: es.enc.enemies.flatMap((e) => (e.hp > 0 && getsUpWith(es, s, e) > 0 ? [{ uid: e.uid as number, with: getsUpWith(es, s, e), ...(partsYet(es, s, e).length === 0 ? {} : { times: partsYet(es, s, e).length }) }] : [])),
  };
}
