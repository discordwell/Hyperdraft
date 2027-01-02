// The undercity's habits (types.ts `HabitKey`): what each foe of the undercity does to her skating by standing there. A
// habit is data on the foe (`FoeLine.habit`); its rule, its words on the foe (`habitTrait`) and what a screen shows of it
// now (`managementNow`) are all here, so none says a number another does not use. Brother Many's own is the fight's: the
// two Tangles that crawl out of him are a wave of his case.

import type { EncSim, EnemyId, EnemyState, EnemyUid, FallenFoe, Game, TraitDef } from "../../../../packages/core/src/index.ts";
import { capitalize, caseDef, computeHit, dealHit, emitMech, enemyByUid, enemyDef, enemyMaxHp, hitFactors, raiseFallen, statusTableOf, toExhausted } from "../../../../packages/core/src/index.ts";
import type { BarRead, FoeHabit, HabitKey, Kind, LineState, ManagementView, Stops } from "../types.ts";
import { KINDS, LINE, kindsOn } from "../types.ts";
import { barLands } from "./bar.ts";
import { encoreUp, isEncore } from "./boards.ts";
import { foeLineOf } from "./data.ts";
import { cardName } from "./card-name.ts";
import { FOE_EV, FOE_STATUS, foeName, setStacks } from "./foes.ts";
import { fliesAbout } from "./marks.ts";
import { habitN } from "./park.ts";
import { KIND_WORD, NTH, numberWord } from "./say.ts";
import { spotRises } from "./spots.ts";
import { notesFall } from "./watched.ts";
import { lineOf } from "../state.ts";


/** A habit as the foe's own trait says it. */
export function habitTrait(h: FoeHabit): TraitDef {
  switch (h.does) {
    case "worms":
      return { id: "worms", name: "In Your Bearings", says: `While it stands, ${h.n === 1 ? "one spin" : `${h.n} spins`} of each landing ${h.n === 1 ? "counts" : "count"} for nothing.` };
    case "upLate":
      return { id: "up_late", name: "Filling Up", says: `Its hits are ${h.n} more for each turn you ride on. Land on it and it starts again.` };
    case "hush":
      return { id: "hush", name: h.n === 1 ? "Seen It Coming" : "Every Third", says: `Your ${NTH[h.n] ?? `${h.n}th`} trick each turn scores nothing.` };
    case "unimpressed":
      return { id: "unimpressed", name: "Only Rocks", says: `A landing under ${h.n} only rocks it, and it loses nothing.` };
    case "keeps":
      return { id: "keeps", name: "Finders Keepers", says: `Each turn it takes the last card left in your hand, up to ${numberWord(h.n)}. You have them back when it falls.` };
    case "bans": {
      const says = (n: number): string => `Each ${KIND_WORD[h.kind!].one} you play hits you for ${n}.`;
      return { id: `no_${h.kind!}`, name: noKind(h.kind!), says: says(h.n), ...(h.hard === undefined || h.hard === h.n ? {} : { hardSays: says(h.hard) }) };
    }
    case "fat":
      return { id: "fat", name: "Hot Fat", says: `Land on him and hot fat spits back: it hits you for 1 for each ${h.n} health the landing took.` };
    case "seen":
      return { id: "seen", name: "Seen Better", says: `A landing no bigger than the best you have put on him does ${h.n === 2 ? "half" : `one part in ${h.n}`}.` };
    case "long":
      return { id: "long", name: `Holds ${capitalize(numberWord(h.n))}`, says: `Each trick past your ${NTH[h.n] ?? `${h.n}th`} in a turn hits you for ${h.hits ?? 0}.` };
    case "interest": {
      const says = (n: number): string => `She has a line too. Every turn it gets one move longer, and she hits ${n} harder for each move on it. She never lands it.`;
      return { id: "interest", name: "Never Lands", says: says(h.n), ...(h.hard === undefined || h.hard === h.n ? {} : { hardSays: says(h.hard) }) };
    }
  }
}

/** What a sign against a kind of trick is called, and what it says of itself. */
export const noKind = (kind: Kind): string => `No ${KIND_WORD[kind].many.split(" ").map(capitalize).join(" ")}`;

/** The kinds of trick in a landing that keep down for good a foe that gets back up. */
export const KEEPS_DOWN = 3;

/** The rule in a line, for a foe that gets up with this much ("half his health", "225 health"). */
export const getsUpSays = (health: string, forGood = true): string => `When he falls he gets back up once, with ${health}.${forGood ? ` A landing with ${numberWord(KEEPS_DOWN)} kinds of trick keeps him down.` : ""}`;

/** The same of one whom the place has get up so many times yet, and nothing keeps him down (`SpotRow.rises`). */
const partsSay = (times: number, next: number): string => `It's a body he sends, and he isn't hurt by it. Put it down and he walks in in another, ${times === 1 ? "once more" : `${numberWord(times)} more times`}, next with ${next} health.`;
/** The same of one who stands there, with the health he gets up with (`ManagementView.getsUp`). `encore`: under it nothing keeps him down. */
export const risesSaid = (up: ManagementView["getsUp"][number], encore: boolean): string => up.says ?? (up.times === undefined ? getsUpSays(`${up.with} health`, !encore) : partsSay(up.times, up.with));

/** What a foe that gets back up says of itself (`FoeLine.getsUp`). */
export const getsUpTrait: TraitDef = { id: "gets_up", name: "Gets Back Up", says: getsUpSays("half his health") };

/** How a landing stops at one of Act 3's, as he says it of himself (`FoeLine.stops`). */
export const STOPS: Readonly<Record<Stops, TraitDef>> = {
  base: { id: "on_base", name: "On His Own Base", says: "What's left of a landing on somebody else doesn't reach him." },
  rope: { id: "holds_rope", name: "Holds the Rope", says: "A landing goes no further than him." },
};
/** How a landing stops at this one, or null where he is like anybody. */
export const stopsAt = (es: EncSim, uid: EnemyUid): Stops | null => ((e) => (e === null ? null : (foeLineOf(es.game, e.enemy)?.stops ?? null)))(enemyByUid(es, uid));

/** The same said over him as it happens, in as few words: he gets up, or walks in as another (the Collector, who never comes in person), or he is kept down and she learns by what. */
export const UP_SAYS = { up: getsUpTrait.name, another: "Takes another body", down: `${capitalize(numberWord(KEEPS_DOWN))} kinds: down for good` } as const;

/** The health a foe of `maxHp` that falls for the first time gets back up with: half of it, or 0 for one that stays down. Under Encore everybody does, but for Velvet and what's in her. */
export function secondPart(game: Game, act: number, enemy: EnemyId, maxHp: number): number {
  const d = foeLineOf(game, enemy);
  if (d?.getsUp === true) return Math.ceil(maxHp / 2);
  return isEncore(game) && d?.role !== "velvet" && d?.role !== "receiver" ? Math.ceil(maxHp * encoreUp(act)) : 0;
}

/** The health of each time the place has a foe stand up again yet, the next first, whatever puts him down. */
export const partsYet = (es: EncSim, s: LineState, e: EnemyState, felled: readonly number[] = []): readonly number[] => spotRises(es, s, e.enemy, felled)?.yet ?? [];
/** What a foe on the board gets back up with, in this fight: 0 once it has got up, or is kept down. `felled`: whom a landing not yet made has gone through by the time it is on him. */
export const getsUpWith = (es: EncSim, s: LineState, e: EnemyState, felled: readonly number[] = []): number => fliesAbout(es, e.uid as number) ? e.maxHp : partsYet(es, s, e, felled)[0] ?? (s.gotUp.includes(e.uid) || s.keptDown.includes(e.uid) ? 0 : secondPart(es.game, es.run.act, e.enemy, e.maxHp));
/** All the health a foe on the board has still to get back up with, each time together, past what it stands at. */
export const risesYet = (es: EncSim, s: LineState, e: EnemyState): number =>
  partsYet(es, s, e).length === 0 ? getsUpWith(es, s, e) : partsYet(es, s, e).reduce((n, hp) => n + hp, 0);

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

/** Whether what the line fells as it stands stays down; `e`: whether this one does, who may have more of him to come all the same. */
export const keepsDown = (es: EncSim, s: LineState, e?: EnemyState): boolean => (e === undefined || partsYet(es, s, e).length === 0) && !isEncore(es.game) && kindsOn(barLands(es, s)).length >= KEEPS_DOWN;

/**
 * A foe has left the board: one that fell and gets back up does, and makes the move it was about to; one kept down is said
 * to be. What fells him in the wake of her landing is part of it.
 */
export function getUp(es: EncSim, s: LineState, uid: EnemyUid, fallen: FallenFoe): void {
  if (fallen.was.hp <= 0) notesFall(es, s);
  // The flies have no say in how often he gets up by himself, and nothing keeps him down for them.
  if (fallen.was.hp <= 0 && fliesAbout(es, uid as number)) {
    raiseFallen(es, fallen, { hp: fallen.was.maxHp, acts: true });
    emitMech(es, LINE, FOE_EV.gotUp, fallen.was.maxHp, () => `The flies get ${foeName(es, uid)} up again, whole.`, { foe: uid });
    return;
  }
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

/** Which trick of each turn scores nothing, or null: the soonest, where two foes hush her. */
function hushedNth(es: EncSim): number | null {
  const ns = having(es, "hush").map((h) => h.n);
  return ns.length === 0 ? null : Math.min(...ns);
}

/** Whether the next trick she plays this turn scores nothing. */
export const hushedNow = (es: EncSim, s: LineState): boolean => hushedNth(es) === s.tricksThisTurn + 1;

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

/** What spits back at her for a landing that takes `took` health off a foe, before what makes his hits less or more. */
export function spitsBack(es: EncSim, uid: EnemyUid, took: number): number {
  const e = enemyByUid(es, uid);
  const h = e === null ? null : habitOf(es.game, e.enemy);
  return h?.does === "fat" ? Math.floor(took / h.n) : 0;
}

/** The same as it hits her: Disarmed, he spits half. */
export function spitHits(es: EncSim, uid: EnemyUid, took: number): number {
  const e = enemyByUid(es, uid), n = spitsBack(es, uid, took);
  return e === null || n === 0 ? 0 : hitOf(es, e, n);
}

/**
 * She has landed on a foe, which took `took` health off it: one that has filled up on her rides starts again, and one in
 * hot fat spits, if it still stands.
 */
export function landedOnHabit(es: EncSim, uid: EnemyUid, took: number): void {
  const e = enemyByUid(es, uid);
  if (e === null || e.hp <= 0) return;
  if (habitOf(es.game, e.enemy)?.does === "upLate") setStacks(es, e, FOE_STATUS.upLate, 0);
  const n = spitsBack(es, uid, took);
  if (n > 0) dealHit(es, { src: "enemy", enemy: uid }, { unit: "enemy", uid }, { unit: "player" }, n, true);
}

/** Everybody standing that hits her for a kind of trick, with the kind and the hit. */
function against(es: EncSim): { readonly foe: EnemyState; readonly kind: Kind; readonly n: number }[] {
  return having(es, "bans").map(({ foe }) => {
    const h = habitOf(es.game, foe.enemy)!;
    return { foe, kind: h.kind!, n: habitN(es, h) };
  });
}

/**
 * A trick has joined the line with these symbols: whoever is against a kind among them hits her. Regression (played, 2026-12-31): signs went by the one
 * kind a card is filed under, so a fixed Boneless ("A hand trick") was none to No Hand Tricks, and Body Armour ("A grind and a hand trick") was only a grind.
 */
export function trickAgainst(es: EncSim, put: BarRead): void {
  for (const { foe, n } of against(es).filter((b) => put[b.kind] > 0)) {
    emitMech(es, LINE, FOE_EV.against, n, () => `${foeName(es, foe.uid)} hits you.`, { foe: foe.uid });
    dealHit(es, { src: "enemy", enemy: foe.uid }, { unit: "enemy", uid: foe.uid }, { unit: "player" }, n, true);
  }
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

/** The card the Picker takes if her turn ends now, and who takes it: the last in her hand, while one of them has room. */
function eaten(es: EncSim, s: LineState): { readonly uid: number; readonly by: EnemyUid } | null {
  const last = es.enc.piles.hand.at(-1)?.uid;
  const by = having(es, "keeps").find((h) => s.seized.filter((x) => x.by === (h.foe.uid as number)).length < h.n);
  return last === undefined || by === undefined ? null : { uid: last as number, by: by.foe.uid };
}

/** Her turn has ended with the fight still on: the last card left in her hand is taken. */
export function habitsAtTurnEnd(es: EncSim, s: LineState): void {
  const e = eaten(es, s);
  if (e === null) return;
  const uid = es.enc.piles.hand.at(-1)!.uid;
  toExhausted(es, uid);
  s.seized.push({ by: e.by as number, uid: e.uid });
  emitMech(es, LINE, FOE_EV.ate, e.uid, () => `${foeName(es, e.by)} takes ${cardName(es, uid)}.`, { foe: e.by });
}

/** Her turn starts: a foe she rode past is fuller by its number. */
export function habitsAtTurnStart(es: EncSim, s: LineState): void {
  if (s.rode) {
    for (const { foe, n } of having(es, "upLate")) setStacks(es, foe, FOE_STATUS.upLate, ((foe.statuses as unknown as Record<string, number>)[FOE_STATUS.upLate] ?? 0) + n);
  }
}

/** What the undercity's foes do to her now, for the screens (`ManagementView`). */
export function managementNow(es: EncSim, s: LineState): ManagementView {
  const nth = hushedNth(es);
  return {
    worms: spinsLost(es),
    hush: nth === null ? null : { nth, next: hushedNow(es, s) },
    bans: against(es).map((b) => ({ uid: b.foe.uid as number, kind: b.kind, hits: hitOf(es, b.foe, b.n) })),
    long: patience(es, s),
    eats: eaten(es, s)?.uid ?? null,
    seen: having(es, "seen").map(({ foe }) => ({ uid: foe.uid as number, best: s.biggestOn[foe.uid - 1] ?? 0 })),
    fat: having(es, "fat").map(({ foe, n }) => ({ uid: foe.uid as number, per: n })),
    getsUp: es.enc.enemies.flatMap((e) => {
      const back = e.hp > 0 ? getsUpWith(es, s, e) : 0;
      if (back === 0) return [];
      const [says, times] = [spotRises(es, s, e.enemy)?.says, partsYet(es, s, e).length];
      return [{ uid: e.uid as number, with: back, ...(says !== undefined ? { says } : times > 0 ? { times } : {}) }];
    }),
  };
}
