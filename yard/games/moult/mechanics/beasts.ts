// What a beast does beside its moves: one rule each, told in one line. The rules are written in beasts/ (wood.ts, hasp.ts, king.ts, loy.ts),
// and this asks them. It stands round the moult (`withBeasts`), since half of the beasts answer a moult and some of them
// take a limb or the cast. A move a rule puts in is put in at once, on the screen, and every number shown is the one that
// lands.

import type { ActionDef, ActionId, CardUid, Effect, EncSim, EnemyDef, EnemyId, EnemySlot, EnemyState, EnemyUid, FoeAttack, FoeTrait, IncomingHit, Json, LandedOnYou, Mechanic, Op, RelicId, TraitDef } from "../../../packages/core/src/index.ts";
import {
  aboutToAttack, actionId, addBlock, applyStatus, callWave, caseDef, changeStacks, computeHit, dealHit, defOf, defeatEnemies, drive, emitMech, enemyByUid, enemyDef, enemyMaxHp, enemyUid, fact, isFavor, loseBlock, opsIn, relicDef, relicId, rouse, showMove, stopAt, toExhausted, toldWave, waveSlots,
} from "../../../packages/core/src/index.ts";
import type { HaspRule } from "./beasts/hasp.ts";
import { GRUB, GRUB_BITES, HASP, HASP_DEEDS, carriedIn, measureIn, owedIn, takenAtTheDoor, takesBack } from "./beasts/hasp.ts";
import type { KingRule } from "./beasts/king.ts";
import { GUARDS, KING, KING_DEEDS } from "./beasts/king.ts";
import type { LoyRule } from "./beasts/loy.ts";
import { LOY, LOY_DEEDS, MORE_HITS, OPEN, isLoy, nextOf, runsFor } from "./beasts/loy.ts";
import type { At, Beasts, Blow, Coming, DeedOf, Own, Resting, RuleOf, S, Table } from "./beasts/own.ts";
import { ASIDE, BALL, BANG, FALL, OVER, PAST, PLAYER, SELF, STAYS_DRAWN, SURE, calledBy, comesNext, comesThen, might, nameOf, ordered, pick, plates, quarterOf, say, several, shows, smellsSays, unit, yourTurn } from "./beasts/own.ts";
import type { WoodRule } from "./beasts/wood.ts";
import { WOOD, WOOD_DEEDS, ballIn, otherwiseIn } from "./beasts/wood.ts";
import type { CountOf } from "./kinds.ts";
import type { Fight } from "./moult.ts";
import { LUNGE, answered, arrives, attacks, cannotSmell, findsHer, holdsNow, holdsRule, later, outOfIt, smellers } from "./moult.ts";
import { MOULT } from "./kinds.ts";
import { kindOf } from "./shells.ts";

export { ASIDE, BALL, BANG, FALL, GRUB, GRUB_BITES, GUARDS, OVER, PAST, STAYS_DRAWN, smellsSays };
export type Rule = WoodRule | HaspRule | KingRule | LoyRule;

/** A beast's own data, under `mech.moult`: its rules, what each of its moves grows by, and the moves in which it cannot smell. */
export type BeastData = { readonly rules: readonly Rule[]; readonly grows: Readonly<Record<string, number>>; readonly blind: readonly string[] };

/**
 * Where a foe begins: on this move of its order, or on the first of it (null), or on that with none of the count of its own that it
 * comes in with (0; `RuleOf.from`). A move no order names is one its rule puts in: it is already at that (`Own.in`).
 */
export type Begins = ActionId | 0 | null;
/** A room's own data, under `mech.moult`. */
export type RoomData = {
  /** Where each of its foes begins when the room opens the other way. */
  readonly or?: readonly Begins[];
  /**
   * What the room is on Hard from this stop of the act on: `opens`, by its place, where a foe begins whichever way the room opens,
   * and who comes in later (`CaseDef.hardWaves`). Met before that stop, it has neither.
   */
  readonly late?: { readonly from: number; readonly strikes?: true; readonly opens?: Readonly<Record<number, Begins>> };
};
const roomOf = (es: EncSim): RoomData => (caseDef(es.game.content, es.enc.caseId).mech?.[MOULT] ?? {}) as unknown as RoomData;

const RULES: Table<Rule> = { ...WOOD, ...HASP, ...KING, ...LOY };
const answers = (r: Rule): RuleOf<Rule> => RULES[r.is] as unknown as RuleOf<Rule>;

/** A beast's rules in words, for its plate and the wiki. */
export const traitsOf = (rules: readonly Rule[]): readonly TraitDef[] =>
  rules.flatMap((r) => { const { words } = answers(r); return words === null ? [] : [{ id: r.is, name: calledBy(words, r), says: words.says(r), ...(words.hard === undefined ? {} : { hardSays: words.hard(r) }) }]; });

const SMELLS = "smells_moult";
/** What is true of a beast's rules and is not on the fight's page, for the wiki: each rule's name, and what else there is to it. */
export function moreOf(e: EnemyDef): readonly { readonly name: string; readonly says: string }[] {
  const rules = (e.mech?.[MOULT] as unknown as BeastData | undefined)?.rules ?? [];
  const more = rules.flatMap((r) => { const { words } = answers(r), says = words?.more?.(r) ?? ""; return says === "" ? [] : [{ name: calledBy(words!, r), says }]; });
  const smells = e.traits?.find((t) => t.id === SMELLS);
  return smells !== undefined && e.pattern.actions.some(drawsBack) ? [...more, { name: smells.name, says: STAYS_DRAWN }] : more;
}

/** What a hit of hers does to this foe now in place of any harm ("Knocks off a body."), and by which rule, for the card to say; null where it does harm. */
export type Instead = { readonly rule: string; readonly says: string };
export function insteadOf(es: EncSim, foe: EnemyUid): Instead | null {
  const e = enemyByUid(es, foe), s = es.enc.mech?.[MOULT] as unknown as S | undefined;
  if (e === null || s === undefined) return null;
  const a = seen(es, s, e);
  for (const r of dataOf(es, e.enemy).rules) { const says = answers(r).instead?.(a, r) ?? null; if (says !== null) return { rule: r.is, says }; }
  return e.block === 0 && e.hp <= (floorOf(a) ?? 0) ? { rule: "keeps", says: e.hp === quarterOf(e) ? "Down to a quarter: it takes no more." : "It takes no more this turn." } : null;
}

/** The beasts' operations: what their own moves do beside core's words. */
const DEEDS = { ...WOOD_DEEDS, ...HASP_DEEDS, ...KING_DEEDS, ...LOY_DEEDS };
export type Deed = keyof typeof DEEDS;
export const does = (ev: Deed, n = 0): Op => ({ op: "mech", id: MOULT, ev, n });
const DRAWS: ReadonlySet<string> = new Set<Deed>(["winds", "steps", "looks", "behind", "ropes"]);
/** A move that only draws back the blow of the turn after it, and shows what that will be. */
export const drawsBack = (move: ActionDef): boolean => opsIn(move.effect).some((o) => o.op === "mech" && DRAWS.has(o.ev));
const isDeed = (ev: string): ev is Deed => ev in DEEDS;
const deedOf = (ev: Deed): DeedOf => DEEDS[ev];

// ---- what is kept of each -------------------------------------------------------------------------------------------

/** A beast's data, and what its rules answer at all (`RuleOf`): most questions of a fight go to beasts that have nothing to say to them. */
type Told = BeastData & { readonly answers: ReadonlySet<string> };
const EMPTY: BeastData = { rules: [], grows: {}, blind: [] };
/** Read once for each kind of the game asked about last: a rule asks for it some dozens of times for every card. */
let told: { readonly of: EncSim["game"]["content"]; readonly kinds: Map<EnemyId, Told> } | null = null;
function dataOf(es: EncSim, id: EnemyId): Told {
  const { content } = es.game;
  if (told === null || told.of !== content) told = { of: content, kinds: new Map() };
  let data = told.kinds.get(id);
  if (data === undefined) {
    const own = (enemyDef(content, id).mech?.[MOULT] as unknown as BeastData | undefined) ?? EMPTY;
    told.kinds.set(id, (data = { ...own, answers: new Set(own.rules.flatMap((r) => Object.keys(answers(r)))) }));
  }
  return data;
}
const fresh = (es: EncSim, e: EnemyState): Own => ({ made: {}, n: dataOf(es, e.enemy).rules.reduce((n, r) => n + (answers(r).from?.(r) ?? 0), 0), more: 0, in: false, flat: false, done: false, at: null });

/** A beast as its rules find it. One is made for nearly every question a rule is asked, so what it can be asked back is said once for all of them. */
class Beast implements At {
  readonly es: EncSim; readonly s: S; readonly e: EnemyState; readonly mine: Own;
  /** What of Cracked is on her as the hits in question land. */
  private readonly cracked: number;
  constructor(es: EncSim, s: S, e: EnemyState, mine: Own, cracked: number) { this.es = es; this.s = s; this.e = e; this.mine = mine; this.cracked = cracked; }
  private get def(): EnemyDef { return enemyDef(this.es.game.content, this.e.enemy); }
  of(now: EnemyState): At { return new Beast(this.es, this.s, now, this.mine, this.cracked); }
  show(): void { show(this.es, this.s); }
  /** The one after a move it is kept from and makes all the same is that move: "Runs you down" stood over a Courser that then stopped to look (2026-12-28). */
  order(ahead = 0): string { return ordered(this.def.pattern, this.e, ahead > 0 && waitsWith(this) ? ahead - 1 : ahead); }
  next(): string { const to = this.order(1); return dataOf(this.es, this.e.enemy).rules.reduce<string | null>((move, r) => move ?? answers(r).ahead?.(this, r, to) ?? null, null) ?? to; }
  drew(ago = 0): boolean { const { def, e } = this; return e.cursor.taken > ago && def.pattern.actions.some((x) => (x.id as string) === ordered(def.pattern, e, -ago) && drawsBack(x)); }
  anew(now: EnemyState): At { return about(this.es, this.s, now, (this.s.beasts.foes[now.uid] = fresh(this.es, now))); }
  hits(move: string, inHerTurn = false): Hits { return hitsOf(this.es, this.s, this.e, move, inHerTurn ? this.es.enc.player.statuses.exposed : this.cracked); }
  hitsNext(): Hits { const { es, s, e } = this; return hitsOf(es, s, { ...e, statuses: byNextTurn(es, e) }, this.next(), crackedNext(es), undefined, es.enc.turn + 1); }
  opens(id: string, move?: string, kept?: Partial<Own>, inTurns = 1): { readonly name: string; readonly n: number; readonly times: number; readonly each: readonly Blow[] } {
    const { es, s, e } = this, def = enemyDef(es.game.content, id as EnemyId), as: EnemyState = { ...e, enemy: def.id }, first = move ?? ordered(def.pattern, { ...e, cursor: { ...e.cursor, taken: 1 } }, 0);
    // As another kind it begins anew, and has what that one begins with: Forty-legs stood over Loy in the open as 3 damage, without its fifteen pairs.
    const { n, times, each } = hitsOf(es, s, { ...as, statuses: byNextTurn(es, as) }, first, crackedNext(es), kept ?? (def.id === e.enemy ? undefined : fresh(es, as)), es.enc.turn + inTurns);
    return { name: def.pattern.actions.find((x) => (x.id as string) === first)!.name, n, times, each };
  }
  turnsTo(id: string, move: string): Hits {
    const { es, s, e } = this, as: EnemyState = { ...e, enemy: id as EnemyId, statuses: { ...(Object.fromEntries(Object.keys(e.statuses).map((k) => [k, 0])) as unknown as EnemyState["statuses"]), grit: this.brings() } };
    return hitsOf(es, s, as, move, this.cracked, fresh(es, as));
  }
  brings(): number { return brings(this.es); }
  after(id: string): readonly Coming[] { return comingAfter(this.es, this.s, { ...this.e, enemy: id as EnemyId }); }
  grows(move: string): number { return dataOf(this.es, this.e.enemy).grows[move] ?? 0; }
  blowOf(e: EnemyState): number { const move = shows(e); return move === null ? 0 : hitsOf(this.es, this.s, e, move).n; }
}
type Hits = { readonly n: number; readonly times: number; readonly all: number; readonly each: readonly Blow[] };
/** `cracked`: what of it is on her as the hits in question land. */
const about = (es: EncSim, s: S, e: EnemyState, mine: Own, cracked = crackedAtDusk(es)): At => new Beast(es, s, e, mine, cracked);
/** To read it; to write to what is kept of it. */
const seen = (es: EncSim, s: S, e: EnemyState, cracked?: number): At => about(es, s, e, s.beasts.foes[e.uid] ?? fresh(es, e), cracked);
const at = (es: EncSim, s: S, e: EnemyState): At => about(es, s, e, keptOfIt(es, s, e));
type Answer = keyof RuleOf<Rule>;
/** What is kept of it, begun if nothing is yet. */
const keptOfIt = (es: EncSim, s: S, e: EnemyState): Own => (s.beasts.foes[e.uid] ??= fresh(es, e));
/** Asks each of its rules. */
const ask = (a: At, what: (rule: RuleOf<Rule>, r: Rule) => void): void => { for (const r of dataOf(a.es, a.e.enemy).rules) what(answers(r), r); };
/** The health no hit takes it below now, or null; and what of a hit gets that far. */
const floorOf = (a: At): number | null => dataOf(a.es, a.e.enemy).rules.reduce<number | null>((n, r) => answers(r).floor?.(a, r) ?? n, null);
const downTo = (a: At, n: number): number => { const floor = floorOf(a); return floor === null ? n : Math.min(n, a.e.block + Math.max(0, a.e.hp - floor)); };
/** Asks each rule of each foe that stands there now, where one of them has an answer to `k` (null: to any). */
const askAll = (es: EncSim, s: S, k: Answer | null, what: (rule: RuleOf<Rule>, r: Rule, a: At) => void): void => {
  for (const e of [...es.enc.enemies]) {
    if (es.enc.outcome !== null) return;
    if (enemyByUid(es, e.uid) === null) continue;
    keptOfIt(es, s, e);
    const of = dataOf(es, e.enemy);
    if (k === null || of.answers.has(k)) for (const r of of.rules) what(answers(r), r, at(es, s, e));
  }
};
const total = (a: At, of: (rule: RuleOf<Rule>, r: Rule) => number | undefined): number => dataOf(a.es, a.e.enemy).rules.reduce((n, r) => n + (of(answers(r), r) ?? 0), 0);

/**
 * 2026-12-23, the lead: a room that opens in two ways, one of them drawn from the run's seed as she walks in, before a foe shows
 * its move. Every room showed the same moves on turns 1 to 4 in every run, and one met twice was known by heart.
 */
function opensEither(es: EncSim): Beasts["foes"] {
  const { or, late } = roomOf(es), other = or !== undefined && pick(es, "opens", [false, true]), deep = isLate(es) ? late?.opens : undefined;
  return Object.fromEntries(es.enc.enemies.flatMap((e, i) => { const begins = deep?.[i] ?? (other ? or[i] : undefined); return begins === undefined ? [] : [[e.uid, beginsOn(es, e, begins)] as const]; }));
}
function beginsOn(es: EncSim, e: EnemyState, begins: Begins): Own {
  const { actions, opener, then } = enemyDef(es.game.content, e.enemy).pattern;
  const from = typeof begins === "string" ? [...opener, ...(then.kind === "cycle" ? then.order : [])].indexOf(begins) : 0;
  if (from < 0 && !actions.some((x) => x.id === begins)) throw new Error(`${e.enemy} has no ${begins} to begin on`);
  e.cursor = { taken: Math.max(0, from), ...(from <= 0 ? {} : { from }), lastPick: null, prevPick: null };
  return { ...fresh(es, e), ...(begins === 0 ? { n: 0 } : {}), ...(from < 0 ? { in: true } : {}) };
}

// ---- a room deep in the act, on Hard ---------------------------------------------------------------------------------

/** She has got as far as the stop from which the room is another (`RoomData.late`). */
function isLate(es: EncSim): boolean {
  const from = roomOf(es).late?.from;
  return from !== undefined && es.run.difficulty === "hard" && stopOf(es) >= from;
}
/** The stop of the act she stands at, the first being 1. */
const stopOf = ({ run: { map } }: EncSim): number => ((map === undefined ? null : stopAt(map))?.row ?? 0) + 1;
/**
 * Where they strike as they come (`late.strikes`), they come as her turn ends and make their first move with the others. Hand players,
 * 2026-12-24: six rooms of the third act had somebody come in, and all together cost them 1 health: whoever came was dead before it had had a turn.
 */
function walksIn(es: EncSim): void {
  if (es.enc.outcome !== null || roomOf(es).late?.strikes !== true || toldWave(es.enc) === null) return;
  callWave(es);
  for (const e of [...es.enc.enemies]) if (e.justIn && e.intent !== null) rouse(es, e.uid, e.intent.action);
}
/** Whoever comes in and strikes at once, and what it will hit her for as she stands now, with so much of Cracked left on her by then. `k`: how many come before it. */
function strikesIn(es: EncSim, s: S, { enemy, opensOn }: EnemySlot, k: number, cracked: number): { readonly comer: Comer; readonly blows: readonly Blow[] } {
  const def = enemyDef(es.game.content, enemy), hp = enemyMaxHp(es.game, es.run, def, caseDef(es.game.content, es.enc.caseId)), none = Object.fromEntries(Object.keys(es.enc.player.statuses).map((k) => [k, 0])) as unknown as EnemyState["statuses"];
  const e = { uid: 0 as EnemyUid, enemy, hp, maxHp: hp, block: 0, statuses: none, cursor: { taken: 1, lastPick: null, prevPick: null }, intent: null } as unknown as EnemyState;
  const move = put(seen(es, s, e, cracked), (opensOn as string | undefined) ?? ordered(def.pattern, e, 0));
  return { comer: { uid: enemyUid(es.enc.arrived.length + 1 + k), enemy, name: def.name, hp, move }, blows: hitsOf(es, s, e, move, cracked).each };
}
/** Who is still to come in, for the sign at the picture's edge: how many, at the end of which turn, what they strike for as they come, and that in words. */
function moreOnTheWay(es: EncSim, s: S): BeastsView["more"] {
  const at = es.enc.waves.findIndex((w) => w.came === 0), due = es.enc.waves[at]?.due, who = at < 0 ? [] : waveSlots(es, at);
  if (typeof due !== "number" || who.length === 0) return null;
  const turn = due - 1, when = turn <= es.enc.turn ? "this turn ends" : turn === es.enc.turn + 1 ? "your next turn ends" : `turn ${turn} ends`;
  const here = caseDef(es.game.content, es.enc.caseId).enemies.map((e) => e.enemy), kinds = [...new Set(who.map((w) => w.enemy))];
  const said = kinds.map((id) => several(who.filter((w) => w.enemy === id).length, nameOf(es, { enemy: id }), here.includes(id))).join(" and ");
  const cracked = Math.max(0, es.enc.player.statuses.exposed - (turn - es.enc.turn) - (yourTurn(es) ? 1 : 0));
  const coming = roomOf(es).late?.strikes === true ? who.map((w, k) => strikesIn(es, s, w, k, cracked)) : [], blows = coming.flatMap((x) => x.blows);
  const hits = blows.map(({ n, times, past }) => `${times > 1 ? `${times} times ` : ""}for ${n}${past ? " past Shell" : ""}`).join(" and ");
  return { n: who.length, turn, blows, comers: coming.map((x) => x.comer), says: `${said[0]!.toUpperCase()}${said.slice(1)} ${who.length === 1 ? "comes" : "come"} in when ${when}${hits === "" ? "" : ` and ${who.length === 1 ? "hits" : "hit"} ${hits}`}, even if everything else is dead.` };
}

// ---- the move it makes, and how hard --------------------------------------------------------------------------------

/** What it does in place of `picked`, the move its order has for this turn. Changes nothing. */
function put(a: At, picked: string): string {
  for (const r of dataOf(a.es, a.e.enemy).rules) {
    const move = answers(r).put?.(a, r, picked) ?? null;
    if (move !== null) return move;
  }
  return picked;
}

/** Shows the move each foe makes as what has happened this turn leaves it. One that smelled her goes on with its lunge. */
/** Those that are not about to attack her; a small blow beside a wind-up is no attack. */
const calmNow = (es: EncSim): EnemyUid[] => es.enc.enemies.filter((e) => !e.justIn && (e.intent === null || e.intent.hesitate === true || !attacks(enemyDef(es.game.content, e.enemy), e.intent.action))).map((e) => e.uid);
/** Whatever brought it on, a foe that attacks her now and did not when last looked at has come for her: told once a turn for each. */
function comers(es: EncSim, s: S): void {
  if (!answered(es, "comes")) {
    if (s.calm != null) s.calm = null;
    return;
  }
  const calm = calmNow(es), come = (s.calm ?? []).filter((foe) => !calm.includes(foe) && enemyByUid(es, foe) !== null && s.came?.includes(foe) !== true);
  s.calm = calm;
  for (const foe of come) {
    (s.came ??= []).push(foe);
    if (holdsRule(es, "unwinds") && seen(es, s, enemyByUid(es, foe)!).drew()) (s.unwound ??= []).push(foe);
    later(es, s, "comes", 0, { foe });
  }
}
function show(es: EncSim, s: S): void {
  shown(es, s);
  if (yourTurn(es) && es.enc.outcome === null) comers(es, s);
}
function shown(es: EncSim, s: S): void {
  if (es.enc.outcome !== null) return;
  for (const e of es.enc.enemies) {
    keptOfIt(es, s, e);
    if (dataOf(es, e.enemy).answers.has("between")) ask(at(es, s, e), (rule, r) => rule.between?.(at(es, s, e), r));
    if (shows(e) !== null && s.smelt.includes(e.uid)) {
      const a = seen(es, s, e);
      ask(a, (rule, r) => { const move = rule.lunges?.(a, r) ?? null; if (move !== null) showMove(es, e.uid, actionId(move)); });
      continue;
    }
    if (shows(e) === null || !dataOf(es, e.enemy).answers.has("live")) continue;
    const a = seen(es, s, e);
    showMove(es, e.uid, actionId(put(a, a.order())));
  }
}

/**
 * How many times over its blow of that turn is doubled: what she keeps waiting strikes harder when it does strike. "Butts: 11 damage" stood
 * over a Doorhead kept waiting, and 22 came (2026-12-28).
 */
function doubledAt(es: EncSim, s: S, e: EnemyState, turn: number): number {
  const waited = s.waiters.filter((w) => w.foe === e.uid).length, ahead = turn - es.enc.turn, now = enemyByUid(es, e.uid);
  if (ahead === 0) return 2 ** (waited + s.doubled.filter((x) => x === e.uid).length);
  return ahead === 1 && !(yourTurn(es) && now !== null && aboutToAttack(es, now)) ? 2 ** waited : 1;
}

/**
 * From these stops of the last act on, every plain attack of a foe hits once more on Hard, and once more again; one that hits once hits for two
 * thirds as much then. 2026-12-24: a good deck lost nothing in most rooms of that act, with its foes half as strong again too. What it answers
 * with (Here It Comes, Rather the Arm, Oiled Silk) is an answer to one blow, however hard. From its first stop on it was a wall at the door: 13
 * of the 21 runs of the strongest player that ended there ended at the first four stops, and from the tenth on a fight cost it 4 (players, 2026-12-25).
 * From the seventh it wore out whoever goes by habit, whichever room they were in: of 96, 26 reached Loy. From the tenth 39 do, and neither they nor
 * the strongest win more for it (2026-12-25). Up to there company is what the act asks (`DEEP`).
 * Loy hits as often again and once more, `loy` more at the most. With once more for every blow the strongest player's decks lost to them 11 times in 75
 * and half of all its runs were won; with this they lose 26 times in 75 (2026-12-25). The last fight is where that player is to be stopped: whoever
 * goes by habit seldom gets there. Loy comes to it one hit a turn: with all of them on turn 1, 85 to 100 damage against 10 to 15 Shell, each of the first
 * runs that got to him was over by its third turn (8 of 8, 2026-12-25).
 */
export const HITS_MORE = { act: 3, from: [10, 13], loy: MORE_HITS } as const;
/** Loy reaches once for the shell he runs for: a second stroke would be on that one. */
const REACHES_ONCE = "takes_cast";
function hitsMore({ es, e }: At, move: string, { flags, times }: Pick<FoeAttack, "flags" | "times">, turn: number): number {
  if (es.run.difficulty !== "hard" || es.run.act < HITS_MORE.act || flags.length > 0 || move === REACHES_ONCE) return 0;
  if (enemyDef(es.game.content, e.enemy).role === "boss") return Math.min(times + 1, HITS_MORE.loy, turn - 1);
  return HITS_MORE.from.filter((stop) => stopOf(es) >= stop).length;
}
/** What one hit of this move comes to by the beast's own rules in this turn of the fight, before statuses. */
function sized(a: At, move: string, as: FoeAttack, turn = a.es.enc.turn): number {
  let n = as.amount + a.grows(move) * (a.mine.made[move] ?? 0);
  ask(a, (rule, r) => void (n = rule.size?.(a, r, move, n, as) ?? n));
  return as.times === 1 && hitsMore(a, move, as, turn) > 0 ? Math.round((2 * n) / 3) : n;
}
/** How many times a move of it hits. What comes beside a blow, or past her Shell, comes as often as it did. */
function again(a: At, move: string, as: FoeAttack, turn = a.es.enc.turn): number {
  let n = as.times + hitsMore(a, move, as, turn);
  ask(a, (rule, r) => void (n = rule.again?.(a, r, move, n) ?? n));
  return n;
}
/** What of Cracked is on her when they strike this turn: one is off by then. "Rushes, 21" was told to her at a moult, and 14 came (2026-12-28). */
const crackedAtDusk = (es: EncSim): number => Math.max(0, es.enc.player.statuses.exposed - (yourTurn(es) ? 1 : 0));
/** What of Cracked is on her when they strike next turn. */
const crackedNext = (es: EncSim): number => Math.max(0, es.enc.player.statuses.exposed - (yourTurn(es) ? 2 : 1));
/** What stands on it when it strikes next turn: Numb has worn off by one, and the fight may drag on by then. */
function byNextTurn(es: EncSim, e: EnemyState): EnemyState["statuses"] {
  const { from, n } = drags(es);
  return { ...e.statuses, shaken: Math.max(0, e.statuses.shaken - 1), grit: e.statuses.grit + (es.enc.turn + 1 >= from && !young(es, e) ? n : 0) };
}
/** What a move does on this run's level: Loy's blows are heavier on Hard (content/foes/kit.ts `LOY_HITS`). */
export const madeOf = (es: EncSim, x: ActionDef): Effect => (es.run.difficulty === "hard" ? (x.hardEffect ?? x.effect) : x.effect);
/** The hits of a move as they would land now, or on that `turn`, statuses and all: the first and how many of it, and all of them together; 0 for a move that does not strike. */
function hitsOf(es: EncSim, s: S, e: EnemyState, move: string, cracked = crackedAtDusk(es), kept?: Partial<Own>, turn = es.enc.turn): { readonly n: number; readonly times: number; readonly all: number; readonly each: readonly Blow[] } {
  const a = seen(es, s, e, cracked), by = kept === undefined ? a : about(es, s, e, { ...a.mine, ...kept }, cracked);
  const ops = enemyDef(es.game.content, e.enemy).pattern.actions.filter((x) => (x.id as string) === move).flatMap((x) => opsIn(madeOf(es, x))).flatMap((o) => (o.op === "attack" && typeof o.amount === "number" && typeof o.times === "number" ? [{ amount: o.amount, times: o.times, flags: o.flags ?? [] }] : []));
  const twice = doubledAt(es, s, e, turn);
  const land = (o: FoeAttack): number => computeHit(sized(by, move, o, turn) * twice, e.statuses, { ...es.enc.player.statuses, exposed: cracked }, true, undefined, es.game.statuses), often = (o: FoeAttack): number => again(by, move, o, turn);
  const [first] = ops;
  // The rest is worked out only when asked for: what follows a first hit may hang on it.
  return { n: first === undefined ? 0 : land(first), times: first === undefined ? 0 : often(first), get all() { return ops.reduce((sum, o) => sum + land(o) * often(o), 0); }, get each() { return ops.map((o) => ({ n: land(o), times: often(o), ...(o.flags.includes(PAST) || o.flags.includes(FALL) ? { past: true as const } : {}) })); } };
}

/** What a deed comes to now, for its intent. */
const nowOf = (a: At, ev: Deed, n: number): number => deedOf(ev).now?.(a, n) ?? n;
function deed(a: At, ev: Deed, n: number): void {
  const now = nowOf(a, ev, n), { does } = deedOf(ev);
  // Said, so that a quiet move is seen to be made: one that says nothing is shown as a move that comes to nothing.
  if (does === undefined) emitMech(a.es, MOULT, ev, now, () => "", { foe: a.e.uid });
  else does(a, now, n);
}

// ---- what happens to it, and what it does then ----------------------------------------------------------------------

/** What her shell holds less for straps undone is let in again, as the shell comes off. */
function strapsUp(s: S): number {
  const { undone } = s.beasts;
  s.holds += undone;
  s.beasts.undone = 0;
  return undone;
}

/** Who takes how much of the Might a moult gives her, one after another as long as there is any. */
function sips(es: EncSim, s: S, might: number): readonly { readonly uid: EnemyUid; readonly n: number }[] {
  let left = might;
  return es.enc.enemies.flatMap((e) => { const a = seen(es, s, e), n = Math.min(left, total(a, (rule, r) => rule.sips?.(a, r))); left -= n; return n > 0 ? [{ uid: e.uid, n }] : []; });
}
/** The health a moult that gives so much Might costs her now by what the beasts have done to her. */
export const tornBy = (es: EncSim, gives: number): number => { const s = es.enc.mech![MOULT] as unknown as S; return Math.min(kindOf(es.game).most ?? Infinity, es.enc.enemies.reduce((n, e) => { const a = seen(es, s, e); return n + total(a, (rule, r) => rule.tears?.(a, r, gives)); }, 0)); };
/** What is left to her of the Might a moult would give her now. */
export const keptOf = (es: EncSim, might: number): number => sips(es, es.enc.mech![MOULT] as unknown as S, might).reduce((left, x) => left - x.n, might);

/** She has climbed out: what the beasts make of it beside the smell. `gave`: the Might it gave her. */
function climbed(es: EncSim, s: S, gave: number): void {
  strapsUp(s);
  for (const { uid, n } of sips(es, s, gave)) {
    const e = enemyByUid(es, uid)!;
    changeStacks(es, PLAYER, "grit", -n);
    might(es, e, n, "drinks");
    emitMech(es, MOULT, "drinksDeep", n, () => `Takes ${n} of your Might.`, { foe: uid });
  }
  s.beasts.glued = [];
  delete s.beasts.gluesNext;
  for (const { uid } of [...es.enc.piles.hand]) if ((defOf(es.game, es.run, uid).id as string) === GRUB) toExhausted(es, uid);
  const off: EnemyUid[] = [];
  askAll(es, s, "moulted", (rule, r, a) => { if (rule.moulted?.(a, r, gave) === true) off.push(a.e.uid); });
  if (off.length > 0) defeatEnemies(es, off, "fled");
  show(es, s);
}

const CLIMBS: ReadonlySet<string> = new Set(["moult", "moultAt", "moultAgain", "halfMoult"]);
/** Runs what may be a moult, and the beasts hear of it. `climbs`: it is one, if she can. */
function hearing<T>(es: EncSim, s: S, climbs: boolean, body: () => T): T {
  const before = s.moults, had = es.enc.player.statuses.grit;
  const undone = climbs ? strapsUp(s) : 0;
  try {
    return body();
  } finally {
    if (s.moults > before) climbed(es, s, es.enc.player.statuses.grit - had);
    else if (undone > 0) Object.assign(s, { holds: s.holds - undone, beasts: Object.assign(s.beasts, { undone }) });
  }
}

function fell(es: EncSim, s: S, foe: EnemyState): void {
  // One that got up again as it fell is still what it was.
  if (enemyByUid(es, foe.uid) !== null) return;
  const was = seen(es, s, foe);
  delete s.beasts.foes[foe.uid];
  ask(was, (rule, r) => rule.fell?.(was, r));
  if (!dataOf(es, foe.enemy).rules.some((r) => r.is === "small")) s.beasts.fell += 1;
  askAll(es, s, "mourns", (rule, r, a) => rule.mourns?.(a, r, foe));
}

/** Its move is made. */
function acted(es: EncSim, s: S, e: EnemyState): void {
  const move = shows(e), was = at(es, s, e).mine;
  // Broken by its own blow it is another beast by now, and what that one shows it has not done yet.
  if (move === null || was.moving !== true) return;
  // Kept anew and not deleted from: V8 turns a record that loses a member into a hash table, slow to read and to copy.
  const { moving: _moving, found, ...mine } = was;
  // Its first hits of a turn find her once, though it makes two moves in it.
  s.beasts.foes[e.uid] = found !== undefined && found > 0 && s.both?.some((b) => b.foe === e.uid && b.made === 1) === true ? { ...mine, found } : mine;
  const a = at(es, s, e);
  a.mine.moved = es.enc.turn;
  a.mine.made[move] = (a.mine.made[move] ?? 0) + 1;
  // What she kept it from is begun again: but not a blow it has drawn back, which comes when it said, nor what it only does as the fight opens.
  // One that came for her with a blow drawn back, and has forgotten it, goes on behind that blow.
  if (move.startsWith(LUNGE) && s.unwound?.includes(e.uid) === true && a.drew()) e.cursor.taken += 1;
  else if (move.startsWith(LUNGE) && !a.drew() && e.cursor.taken > enemyDef(es.game.content, e.enemy).pattern.opener.length) e.cursor.taken -= 1;
  ask(a, (rule, r) => rule.acted?.(a, r, move));
}

/**
 * It makes no move this turn, and next turn the one it was kept from: a blow it was kept from drawing back is not drawn, so it does that
 * again and strikes the turn after; and one that rests, for it made two moves last turn, makes this one when it has rested. A blow it is kept from is lost.
 */
const waitsWith = (a: At): boolean => !a.e.justIn && a.e.intent?.hesitate === true && a.mine.moved !== a.es.enc.turn && (a.drew() || a.s.rests?.includes(a.e.uid) === true);
function keptBack(es: EncSim, s: S): void {
  for (const e of es.enc.enemies) if (waitsWith(seen(es, s, e))) e.cursor.taken -= 1;
}

/** A card she drew: the spit is on it, or a grub bites as it comes up. */
function drawn(es: EncSim, s: S, card: CardUid): void {
  if (s.beasts.gluesNext === true) {
    delete s.beasts.gluesNext;
    s.beasts.glued.push(card);
  }
  if (!isFavor(es.run, card) && (defOf(es.game, es.run, card).id as string) === GRUB) bite(es, card);
}
const bite = (es: EncSim, card: CardUid): void => void dealHit(es, { src: "card", card, attack: false }, null, PLAYER, GRUB_BITES, false, [PAST]);
/** What a grub's bite would take off her, had she the health for it; what is left of her fight is not to be used after it. */
export function biteOf(spent: EncSim, grub: CardUid): number {
  const hp = (spent.run.hp += GRUB_BITES);
  bite(spent, grub);
  return hp - spent.run.hp;
}

// ---- what stands on it now ------------------------------------------------------------------------------------------

/**
 * From which turn a fight drags on, a boss's later than another, and the Might every foe gains then as each turn starts, by the act. On Hard an ordinary or a
 * hard one of the last act does sooner: 2026-12-24, whoever plays well sat behind Shell for seven turns there and came out with all her health, where others
 * were done in four. A turn sooner in the second act ended slow decks and cost good ones nothing.
 * `loy`: on Hard the last fight does from this turn on, and Loy brings what it has given him into the next shell (`brings`). 2026-12-25: each shell he got
 * into began with none, so in the longest fight of the game to sit behind Shell was free. The strongest player's decks won it 19 times in 26, never in
 * fewer than eleven turns; with this they lose 29 of 50.
 */
export const DRAGS = { from: 6, boss: 13, might: [2, 3, 4], hard: [6, 6, 4], loy: 9 } as const;
const drags = (es: EncSim): { readonly from: number; readonly n: number } => {
  const k = Math.min(3, es.run.act) - 1;
  const boss = es.game.content.cases[es.enc.caseId]?.tier === "boss", hard = es.run.difficulty === "hard";
  return { from: boss ? (hard && k === 2 ? DRAGS.loy : DRAGS.boss) : hard ? DRAGS.hard[k]! : DRAGS.from, n: DRAGS.might[k]! };
};
/** The Might Loy brings from the shell that broke into the next. */
const brings = (es: EncSim): number => { const { from, n } = drags(es); return es.run.difficulty === "hard" ? Math.max(0, es.enc.turn - from + 1) * n : 0; };

/** One that gains nothing as a fight drags on. */
const young = (es: EncSim, e: EnemyState): boolean => dataOf(es, e.enemy).rules.some((r) => r.is === "young");

/** What it comes with if it smells her, as that stands now; nothing where it cannot, as a Blackbeetle without its head. With 40 in the Gunner's claw it said "20 or more", and 40 came (2026-12-23). */
function smellsNow(a: At): readonly FoeTrait[] {
  const def = enemyDef(a.es.game.content, a.e.enemy), smells = def.traits?.find((t) => t.id === SMELLS), lunge = def.pattern.actions.find((x) => (x.id as string) === "lunge");
  if (smells === undefined || lunge === undefined || cannotSmell(a.es, a.e) || holdsRule(a.es, "unsmelt")) return [];
  const intent = a.e.intent, own = intent?.hesitate === true && a.s.busy.includes(a.e.uid) && attacks(def, intent.action) ? def.pattern.actions.find((x) => x.id === intent.action) : undefined;
  // One that eats in the turn of a blow of its own is called off its meal to that blow, and to no other (hand players, 2026-12-24).
  if (own !== undefined) return [{ id: SMELLS, name: smells.name, says: `If you moult this turn, it stops eating and makes its move after all: ${own.name}, ${a.hits(own.id).all} damage.` }];
  const { n, times } = a.hits("lunge");
  const now = smellers(a.es).includes(a.e.uid), says = smellsSays(lunge.name, `${n}`, times, opsIn(lunge.effect).some((o) => o.op === "attack" && o.flags?.includes(PAST) === true), now);
  return [{ id: SMELLS, name: smells.name, says, ...(now ? {} : { rests: true as const }) }];
}
const rulesAt = (a: At, are: (rule: RuleOf<Rule>, r: Rule) => boolean): readonly Rule[] => dataOf(a.es, a.e.enemy).rules.filter((r) => are(answers(r), r));
/** The second of the two moves she lets it make this turn, until it has made the first. */
function second(a: At): readonly FoeTrait[] {
  if (a.s.both?.some((b) => b.foe === a.e.uid && b.made === 0) !== true || a.e.intent === null || a.e.intent.hesitate) return [];
  const move = a.next(), { all, each } = a.hits(move);
  return [comesThen(enemyDef(a.es.game.content, a.e.enemy).pattern.actions.find((x) => (x.id as string) === move)!.name, all === 0 ? [] : each)];
}
/** What it carries of its own rule now, beside the rule itself, and its rules that rest. */
function marks(a: At): FoeTrait[] {
  const out: FoeTrait[] = [...smellsNow(a), ...rulesAt(a, (rule, r) => rule.rests?.(a, r) === true && rule.over?.(a, r) !== true).flatMap((r) => traitsOf([r]).map((t): Resting => ({ ...t, rests: true })))];
  // Two rules may hold it at the same quarter, as they do the Dowager's last size: that is told once.
  ask(a, (rule, r) => void out.push(...(rule.marks?.(a, r) ?? []).filter((t) => t.id !== "keeps" || !out.some((was) => was.id === "keeps"))));
  // A move that draws its blow back says which it is and what each hit of it is: one blow is told once, whatever else would tell it.
  const def = enemyDef(a.es.game.content, a.e.enemy), move = def.pattern.actions.find((x) => (x.id as string) === shows(a.e));
  // One that makes its next move this turn too makes none in the next, whichever rule tells it (a Courser's run stood there, 2026-12-28).
  if (a.s.unwound?.includes(a.e.uid) === true || a.s.both?.some((b) => b.foe === a.e.uid) === true) return [...out.filter((t) => t.id !== "next"), ...second(a)];
  if (move === undefined || !opsIn(move.effect).some((o) => o.op === "mech" && isDeed(o.ev) && deedOf(o.ev).next === true)) return out;
  const { each, all } = a.hitsNext(), after = a.next();
  return all === 0 ? out : [...out.filter((t) => t.id !== "next"), comesNext(def.pattern.actions.find((x) => (x.id as string) === after)!.name, each)];
}

/** What the beasts' rules leave for the turns to come, in health, for the players that measure the game. */
function standing(es: EncSim, s: S): number {
  if (es.enc.outcome !== null) return 0;
  return es.enc.enemies.reduce((n, e) => { const a = seen(es, s, e); return n + total(a, (rule, r) => rule.worth?.(a, r)); }, 0) - 3 * s.beasts.glued.length - 0.3 * s.beasts.undone;
}

const comingAfter = (es: EncSim, s: S, e: EnemyState): readonly Coming[] => { const a = seen(es, s, e); return dataOf(es, e.enemy).rules.flatMap((r) => answers(r).toCome?.(a, r) ?? []); };
/** What those on the board are still to be once they are broken: the shells Perkin Loy has to hand, the Dowager's next sizes. A fight is as long as these and those together. */
export const stillToCome = (es: EncSim): readonly Coming[] => (es.enc.outcome === null ? es.enc.enemies.flatMap((e) => comingAfter(es, es.enc.mech![MOULT] as unknown as S, e)) : []);

/**
 * The rules of the shell Loy gets into next, as they stand there next turn: the kind's own words know neither Hard nor how long the fight has gone on, and said
 * "first hit" where it is the first three, and 7 damage 5 times where 10 came 9 times (players, 2026-12-25). That Loy wears it is said of every one.
 */
function rulesNext(es: EncSim, s: S): readonly FoeTrait[] {
  const id = nextOf(es, s.beasts.loy) as EnemyId | null, now = es.enc.enemies.find((e) => isLoy(e.enemy));
  if (id === null || now === undefined) return [];
  const { pattern, traits = [] } = enemyDef(es.game.content, id), lunge = pattern.actions.find((x) => (x.id as string) === "lunge");
  // Out of a shell Loy brings no more than the Might of a long fight; in the open that is on Loy already.
  const none = Object.fromEntries(Object.keys(now.statuses).map((k) => [k, 0])) as unknown as EnemyState["statuses"], has = (now.enemy as string) === OPEN ? now : { ...now, statuses: { ...none, grit: brings(es) } };
  const as: EnemyState = { ...has, enemy: id, block: 0, intent: null }, e = { ...as, statuses: byNextTurn(es, as) }, a = about(es, s, e, fresh(es, e));
  return traits.filter((t) => t.id !== "wears").flatMap((t): readonly FoeTrait[] => {
    if (t.id === SMELLS && lunge !== undefined) {
      const { n, times, each } = hitsOf(es, s, e, "lunge", crackedNext(es), a.mine, es.enc.turn + 1);
      return [{ ...t, says: smellsSays(lunge.name, `${n}`, times, each[0]?.past === true) }];
    }
    const r = dataOf(es, id).rules.find((x) => x.is === t.id), rule = r === undefined ? undefined : answers(r);
    return r === undefined || rule?.over?.(a, r) !== true ? [t] : (rule.marks?.(a, r) ?? []);
  });
}

// ---- round the moult ------------------------------------------------------------------------------------------------

/** Whether one's own rules let her hit it at all. */
const openIn = (es: EncSim, s: S, e: EnemyState): boolean => dataOf(es, e.enemy).rules.every((r) => answers(r).open?.(seen(es, s, e), r) ?? true);

/** What the fight's page shows of the beasts beside what stands on each: cards glued in her hand, Shell her shell holds less for straps undone, whether the next card she plays does nothing, since a foe has it, whom the King's leg comes down on as things stand, and which of Perkin Loy's shells has still to come down, and the health no hit takes a foe below now. */
export type Comer = { readonly uid: EnemyUid; readonly enemy: EnemyId; readonly name: string; readonly hp: number; readonly move: string };
export type Dragging = { readonly from: number; readonly n: number; readonly brings?: true };
export type BeastsView = { /** Those who come in as that turn ends, whoever is dead by then; null when nobody does. */ readonly more: { readonly n: number; readonly turn: number; readonly blows: readonly Blow[]; /** Those who strike as they come, as they will stand there, and the move they come with. */ readonly comers: readonly Comer[]; readonly says: string } | null; readonly glued: readonly CardUid[]; readonly undone: number; readonly eats: boolean; readonly under: EnemyUid | "her" | "cast" | null; /** Whom the Headsman (`by`) cuts as things stand, and how deep, before anything of hers takes off it. */ readonly cuts: { readonly by: EnemyUid; readonly on: EnemyUid | "her"; readonly n: number } | null; /** Her back is sewn shut. */ readonly sewn: boolean; readonly floors: Readonly<Record<number, number>>; /** Those that nothing hurts now, by a rule of their own. */ readonly unhurt: readonly EnemyUid[]; /** Of each foe that gains Might as a long fight goes on, from two turns before it does: from which turn, how much each turn, and whether it is Loy, who brings it into the next shell. */ readonly drags: Readonly<Record<number, Dragging>>; /** The ball between her and the Dor: `n` more damage and it is there, of `far` between the two; what whoever it reaches gets, and how far it comes toward her as the turn ends. */ readonly ball: { readonly foe: EnemyUid; readonly n: number; readonly far: number; readonly weight: number; readonly back: number } | null; /** What a foe of two blows does if she ends the turn the other way. */ readonly otherwise: { readonly foe: EnemyUid; readonly soft: boolean; readonly says: string } | null; /** The Shell the Upholsterer has named for the end of this turn. */ readonly measure: { readonly foe: EnemyUid; readonly n: number } | null; /** Who has her relics on: which, and how many of them she may take back now. */ readonly carried: { readonly foe: EnemyUid; readonly relics: readonly RelicId[]; readonly owes: number } | null; readonly loy: { readonly stands: string | null; readonly next: string | null; /** The rules of that next one, as they will stand on Loy in it. */ readonly rules: readonly FoeTrait[]; readonly runsFor: { readonly shell: string; readonly keeps: number } | null } };
/** The same, out of what a page sees of the fight. */
export const beastsIn = (enc: { readonly mech?: Readonly<Record<string, unknown>> } | null): BeastsView | null => (enc?.mech?.[MOULT] as { readonly beasts?: BeastsView } | undefined)?.beasts ?? null;

const foeAt = (es: EncSim, uid: EnemyUid | null): EnemyState | null => (uid === null ? null : enemyByUid(es, uid));

function doneBy(es: EncSim, s: S, ev: Deed, n: number, by: EnemyUid | null): true {
  const e = foeAt(es, by);
  if (e !== null) deed(at(es, s, e), ev, n);
  return true;
}
/** The first foe a rule of which says yes. */
function whose(es: EncSim, s: S, k: Answer, says: (rule: RuleOf<Rule>, r: Rule, a: At) => boolean | undefined): EnemyState | null {
  for (const e of es.enc.enemies) {
    const of = dataOf(es, e.enemy);
    if (!of.answers.has(k)) continue;
    const a = seen(es, s, e);
    for (const r of of.rules) if (says(answers(r), r, a) === true) return e;
  }
  return null;
}
/** The foe that has the next card she plays; the one that has grown into her. */
const eater = (es: EncSim, s: S): EnemyState | null => whose(es, s, "eats", (rule, r, a) => rule.eats?.(a, r));
/** The card she plays next does nothing: nothing it would do or fail to do keeps it in her hand. */
export const eaten = (es: EncSim, s: S): boolean => eater(es, s) !== null;
/** Nobody eats the card she plays next. For its words: they say what it is, and not what becomes of it. */
export function fed(es: EncSim, s: S, card: CardUid): void {
  for (let by = eater(es, s); by !== null; by = eater(es, s)) { const a = at(es, s, by); ask(a, (rule, r) => rule.ate?.(a, r, card)); }
}
const rooted = (es: EncSim, s: S): EnemyState | null => whose(es, s, "roots", (rule, r, a) => rule.roots?.(a, r));
const cutNow = (es: EncSim, s: S): BeastsView["cuts"] => es.enc.enemies.flatMap((e) => { const a = seen(es, s, e); return dataOf(es, e.enemy).rules.map((r) => ((x) => (x === null ? null : { by: e.uid, ...x }))(answers(r).cuts?.(a, r) ?? null)); }).find((x) => x !== null) ?? null;
/** Whom a foe's blow is for where its move does not tell; her cast, if that stands in front of her. */
function under(es: EncSim, s: S): BeastsView["under"] {
  for (const e of es.enc.enemies) {
    const a = seen(es, s, e), whom = dataOf(es, e.enemy).rules.map((r) => answers(r).aims?.(a, r) ?? null).find((x) => x !== null) ?? null;
    if (whom !== null) return whom === "her" && s.stand !== null ? "cast" : whom;
  }
  return null;
}
/** Another foe stands between her and this one. */
const barred = (es: EncSim, s: S, uid: EnemyUid): boolean => whose(es, s, "bars", (rule, r, a) => a.e.uid !== uid && rule.bars?.(a, r)) !== null;
/** Whoever owes her a relic, and those of hers she may take. */
const owing = (es: EncSim, s: S): { readonly e: EnemyState; readonly relics: readonly RelicId[] } | null => es.enc.enemies.map((e) => ({ e, relics: owedIn(seen(es, s, e)) })).find((x) => x.relics.length > 0) ?? null;
/** The act that takes one back, before the relic's id. */
export const BACK = "back:";
const IN_YOU = "It has grown into you: you cannot moult.";
/** A card that does this moults her. */
const isMoult = fact((effect: Effect): boolean => opsIn(effect).some((o) => o.op === "mech" && o.id === MOULT && CLIMBS.has(o.ev)));
const gluedNow = (es: EncSim, s: S): CardUid[] => s.beasts.glued.filter((uid) => es.enc.piles.hand.some((h) => h.uid === uid));

const hasCast = (es: EncSim): boolean => { const s = es.enc.mech?.[MOULT] as unknown as Fight | undefined; return s !== undefined && (s.cast > 0 || s.stand !== null); };

const DRAG_ON = { id: "moult.drags", text: `From turn ${DRAGS.from} of a fight the foes gain Might as each turn starts: ${DRAGS.might[0]} in the first act, ${DRAGS.might[1]} in the second, ${DRAGS.might[2]} in the third. A boss does from turn ${DRAGS.boss}. On Hard all but the bosses do from turn ${DRAGS.hard[1]} in the second act and ${DRAGS.hard[2]} in the third, and the last boss does from turn ${DRAGS.loy}. A Young Earwig gains none.` };

/** The moult with the beasts round it: what the moult's own module does comes first, then what a beast makes of it. */
export function withBeasts(moult: Mechanic): Mechanic {
  const m = moult as unknown as Mechanic<S & Json>;
  const mechanic: Mechanic<S & Json> = {
    ...m,
    writes: [...m.writes, "enemies", "arrivals", "hand"],
    rules: [...m.rules, DRAG_ON],
    // A game is asked for the rules of the shell it is played in, and `rules` is not looked at then (core `rulesOf`).
    rulesAt: (game) => [...(m.rulesAt?.(game) ?? m.rules), DRAG_ON],
    init(es, run) {
      if (roomOf(es).late !== undefined && !isLate(es)) es.enc.waves = [];
      const porter = takenAtTheDoor(es), foes = opensEither(es);
      if (porter !== null) foes[porter.uid] = { ...(foes[porter.uid] ?? fresh(es, porter)), in: true };
      return { ...(m.init!(es, run) as unknown as Fight), beasts: { foes, fell: 0, missed: false, fewer: 0, found: 0, glued: [], undone: 0, last: null, sham: null, eaten: null, loy: null } satisfies Beasts } as unknown as S & Json;
    },
    copy: (s) => {
      const c = m.copy!(s), { foes, glued, loy } = s.beasts, kept: Record<string, Own> = Object.assign({}, foes);
      for (const uid in kept) kept[uid] = { ...kept[uid]!, made: { ...kept[uid]!.made } };
      c.beasts = { ...s.beasts, foes: kept, glued: glued.slice(), loy: loy && { ...loy } };
      return c;
    },
    acts: {
      ...m.acts!,
      menu: (es, s) => [...(rooted(es, s) === null ? m.acts!.menu(es, s) : []), ...(owing(es, s)?.relics ?? []).map((r) => `${BACK}${r}`)],
      problem: (es, s, payload) => (payload.startsWith(BACK) ? (owing(es, s)?.relics.some((r) => payload === `${BACK}${r}`) === true ? null : "Nobody owes you that one.") : rooted(es, s) === null ? m.acts!.problem(es, s, payload) : IN_YOU),
      name: (es, s, payload) => (payload.startsWith(BACK) ? `take ${relicDef(es.game.content, relicId(payload.slice(BACK.length))).name} back` : m.acts!.name(es, s, payload)),
      apply: (es, s, payload) => {
        if (payload.startsWith(BACK)) return takesBack(at(es, s, owing(es, s)!.e), relicId(payload.slice(BACK.length)));
        hearing(es, s, true, () => m.acts!.apply(es, s, payload));
        // All that the moult set off belongs to it: only then has it settled.
        drive(es);
        delete s.beasts.brokenBy;
        askAll(es, s, "settled", (rule, r, a) => rule.settled?.(a, r));
      },
    },
    ownOp: {
      apply: (es, s, ev, n, ctx) => (ev === "gives" ? (askAll(es, s, "given", (rule, r, a) => rule.given?.(a, r, n)), true) : isDeed(ev) ? doneBy(es, s, ev, n, ctx.source.src === "enemy" ? ctx.source.enemy : null) : CLIMBS.has(ev) && rooted(es, s) !== null ? true : hearing(es, s, CLIMBS.has(ev), () => m.ownOp!.apply(es, s, ev, n, ctx))),
      // A beast's words are said with the number they come to now (`enemyOp`).
      text: (ev, n) => (isDeed(ev) ? (null as unknown as string) : m.ownOp!.text(ev, n)),
    },
    enemyOp: {
      apply: (es, s, ev, n, by) => void (isDeed(ev) && doneBy(es, s, ev, n, by)),
      text: (ev, n) => (isDeed(ev) ? deedOf(ev).says(n) : ev),
      now: (es, s, ev, n, by) => { const e = foeAt(es, by); return e === null || !isDeed(ev) ? n : nowOf(seen(es, s, e), ev, n); },
    },
    foes: {
      ...m.foes,
      move: (es, s, uid, picked) => { const e = foeAt(es, uid); return e === null ? picked : turned(at(es, s, e), picked); },
      attack: (es, s, uid, as: FoeAttack) => { const e = foeAt(es, uid); if (e === null || shows(e) === null) return null; const a = seen(es, s, e), move = shows(e)!; return { amount: sized(a, move, as), times: again(a, move, as) }; },
      acts: (es, s, uid) => { const e = foeAt(es, uid); if (e !== null) { const a = at(es, s, e); a.mine.moving = true; a.mine.found = 0; ask(a, (rule, r) => rule.acts?.(a, r)); } return m.foes?.acts?.(es, s, uid) ?? false; },
      gone: (es, s, uid, was) => {
        m.foes?.gone?.(es, s, uid, was);
        const a = at(es, s, was.was);
        ask(a, (rule, r) => rule.gone?.(a, r, was));
        // One that fell is told of in `foeFell`; one that fled is not.
        if (was.was.hp > 0) delete s.beasts.foes[uid];
      },
      reach: (es, s, uid) => { const e = foeAt(es, uid); return (m.foes?.reach?.(es, s, uid) ?? true) && !barred(es, s, uid) && (e === null || openIn(es, s, e)); },
      takes: (es, s, uid, amount, source) => {
        const e = foeAt(es, uid);
        // The first hit of a blow at everybody has shut the door: the rest of it does not get past.
        if (source?.src === "card" && whose(es, s, "shutNow", (rule, r, a) => a.e.uid !== uid && rule.shutNow?.(a, r)) !== null) return 0;
        let n = m.foes?.takes?.(es, s, uid, amount, source) ?? amount;
        if (e !== null) { const a = seen(es, s, e); ask(a, (rule, r) => void (n = rule.takes?.(a, r, n) ?? n)); n = downTo(a, n); }
        return n;
      },
      struck: (es, s, uid, source) => {
        m.foes?.struck?.(es, s, uid, source);
        const e = foeAt(es, uid);
        if (e !== null) { const a = at(es, s, e); ask(a, (rule, r) => rule.struck?.(a, r)); }
      },
      traits: (es, s, uid) => { const e = foeAt(es, uid); return [...(m.foes?.traits?.(es, s, uid) ?? []), ...(e === null ? [] : marks(seen(es, s, e)))]; },
      traitsOver: (es, s, uid) => { const e = foeAt(es, uid); return [...(m.foes?.traitsOver?.(es, s, uid) ?? []), SMELLS, ...(e === null ? [] : ((a) => rulesAt(a, (rule, r) => rule.over?.(a, r) === true || rule.rests?.(a, r) === true).map((r) => r.is))(seen(es, s, e)))]; },
      acted: (es, s, uid) => { m.foes?.acted?.(es, s, uid); const e = foeAt(es, uid); if (e !== null) acted(es, s, e); },
    },
    hitBonus: (es, s, uid, source) => {
      const e = foeAt(es, uid);
      if (e === null) return m.hitBonus?.(es, s, uid, source) ?? 0;
      const a = seen(es, s, e);
      return (m.hitBonus?.(es, s, uid, source) ?? 0) + total(a, (rule, r) => rule.more?.(a, r));
    },
    // A throw takes what she wears: outside a fight that has no number yet. And while she has no cast there is none to go past.
    hitWords: (game, flag, ...rest) => (flag === OVER && rest[0] !== undefined && !hasCast(rest[0].es) ? null : flag === FALL && rest[0] === undefined ? "as much as the Shell you wear" : flag === PAST || flag === FALL ? "past Shell" : flag === OVER ? "past a standing old shell" : flag === BANG ? "as the bang" : flag === BALL ? "from the ball" : flag === GUARDS ? "from the guards" : (m.hitWords?.(game, flag, ...rest) ?? null)),
    beforeBlock: (es, s, came: IncomingHit) => {
      const mine = came.attack && came.source.src === "enemy" ? s.beasts.foes[came.source.enemy] : undefined, landed = mine?.found ?? 0, hit = mine !== undefined && landed < findsHer(es, (came.source as { readonly enemy: EnemyUid }).enemy) ? { ...came, flags: [...came.flags, SURE] } : came;
      if (mine !== undefined) mine.found = landed + 1;
      const slips = s.slip, out = outOfIt(s, came.source.src === "enemy" ? came.source.enemy : null) && !hit.flags.includes(SURE), moults = s.moults, found = es.enc.player.block, had = es.enc.player.statuses.grit;
      // What stands before her is not there for a blow that goes over it.
      const { stand } = s, over = hit.flags.includes(OVER);
      if (over) s.stand = null;
      // Nothing stands between her and the ground.
      if (hit.flags.includes(FALL) && slips === 0 && !out) s.thrown = (s.thrown ?? 0) + hit.amount;
      const answer = hit.flags.includes(FALL) && slips === 0 && !out ? arrives(es, s, hit, hit.amount, hit.amount) : m.beforeBlock!(es, s, hit);
      if (over) s.stand ??= stand;
      s.beasts.missed = out || s.slip < slips;
      // A hit that never came to her found nothing on her.
      if (hit.source.src === "enemy") s.beasts.found = answer.pass > 0 && answer.to === undefined ? found : 0;
      if (s.moults > moults) climbed(es, s, es.enc.player.statuses.grit - had);
      return hit.flags.includes(PAST) || hit.flags.includes(FALL) ? { ...answer, block: false } : answer;
    },
    afterHit: (es, s, hit: LandedOnYou) => {
      m.afterHit?.(es, s, hit);
      const e = hit.source.src === "enemy" && hit.attack ? foeAt(es, hit.source.enemy) : null;
      if (e === null) return;
      const a = at(es, s, e), move = shows(e);
      ask(a, (rule, r) => rule.landed?.(a, r, hit, move));
    },
    afterFoeHit: (es, s, hit) => {
      m.afterFoeHit?.(es, s, hit);
      const e = foeAt(es, hit.foe);
      if (e !== null) {
        const a = at(es, s, e);
        ask(a, (rule, r) => rule.hurt?.(a, r, hit));
        if (hit.lost > 0 && e.hp === floorOf(a)) say(a, "blowStops", e.hp, null);
      }
      if (hit.source.src !== "enemy") askAll(es, s, "blow", (rule, r, a) => rule.blow?.(a, r, hit));
    },
    foeHit: (es, s, hit) => {
      let n = m.foeHit?.(es, s, hit) ?? hit.amount;
      const e = foeAt(es, hit.foe);
      if (e !== null) { const a = seen(es, s, e); ask(a, (rule, r) => void (n = rule.bears?.(a, r, n) ?? n)); n = downTo(a, n); }
      return n;
    },
    // The number is the sign's own: the blow over its head that the card names is the blow it deals.
    counter: (es, s, of, ctx) => {
      if (of === ("mightBack" satisfies CountOf) && rooted(es, s) !== null) return 0;
      if (of !== ("aimNext" satisfies CountOf)) return m.counter!(es, s, of, ctx);
      const e = ctx.target === null || es.enc.player.block > 0 ? null : foeAt(es, ctx.target);
      return e === null ? 0 : (marks(seen(es, s, e)).find((t) => t.id === "next")?.n ?? 0);
    },
    foeFell: (es, s, foe) => { m.foeFell?.(es, s, foe); fell(es, s, foe); },
    foesKeepBlock: () => true,
    playing: (es, s, card, cost, effect, given) => {
      if (!isFavor(es.run, card)) askAll(es, s, "plays", (rule, r, a) => rule.plays?.(a, r, card));
      const plays = m.playing?.(es, s, card, cost, effect, given) ?? effect, by = isFavor(es.run, card) ? null : eater(es, s);
      s.beasts.eaten = by === null ? null : card;
      if (by === null) return plays;
      const a = at(es, s, by);
      ask(a, (rule, r) => rule.ate?.(a, r, card));
      return [];
    },
    playedTo: (es, s, card) => (s.beasts.eaten === card ? "discard" : (m.playedTo?.(es, s, card) ?? null)),
    canPlay: (es, s, card, face) => (s.beasts.glued.includes(card) ? "It is glued in your hand until you moult." : isMoult(face.effect) && rooted(es, s) !== null ? IN_YOU : (m.canPlay?.(es, s, card, eaten(es, s) ? { ...face, effect: [] } : face) ?? null)),
    keepsHand: (es, s) => {
      const kept = m.keepsHand?.(es, s) ?? [], hand = es.enc.piles.hand.map((h) => h.uid);
      const held = es.enc.enemies.some((e) => { const a = seen(es, s, e); return dataOf(es, e.enemy).rules.some((r) => answers(r).keepsHand?.(a, r) === true); });
      return held ? hand : [...new Set([...kept, ...gluedNow(es, s)])];
    },
    draw: (es, s, chassis) => Math.max(1, (m.draw?.(es, s, chassis) ?? chassis) - s.beasts.fewer - gluedNow(es, s).length),
    hooks: {
      ...m.hooks,
      turnStart: (es, s) => {
        delete s.came;
        delete s.unwound;
        const moults = s.moults;
        // A moult that waited for the turn to begin is smelt by those who were about to do something else in it.
        s.calm = answered(es, "comes") ? calmNow(es) : null;
        m.hooks.turnStart?.(es, s);
        if (s.moults > moults) { comers(es, s); drive(es); }
        s.beasts.last = null;
        delete s.beasts.brokenBy;
        if (es.enc.turn === 1) askAll(es, s, "begins", (rule, r, a) => rule.begins?.(a, r));
        const { from, n } = drags(es);
        if (es.enc.turn >= from) for (const e of [...es.enc.enemies]) if (!young(es, e)) might(es, e, n, "drags");
        // What Leaking took of it as it was about to act.
        askAll(es, s, null, (rule, r, a) => { rule.hurt?.(a, r, null); rule.turn?.(a, r); });
        shown(es, s);
        // What a foe turns to by its own rule as the turn begins is what it does in it.
        if (s.calm != null) s.calm = calmNow(es);
      },
      afterDraw: (es, s) => { m.hooks.afterDraw?.(es, s); s.beasts.fewer = 0; },
      turnBegun: (es, s) => { m.hooks.turnBegun?.(es, s); askAll(es, s, "begun", (rule, r, a) => rule.begun?.(a, r)); },
      cardDrawn: (es, s, card) => { m.hooks.cardDrawn?.(es, s, card); drawn(es, s, card); },
      blockComing: (es, s, n) => {
        const by = rooted(es, s);
        if (by === null) return m.hooks.blockComing?.(es, s, n) ?? n;
        plates(es, by, n, "roots");
        return 0;
      },
      blockGained: (es, s, n, by) => {
        m.hooks.blockGained?.(es, s, n, by);
        if (yourTurn(es)) askAll(es, s, "gained", (rule, r, a) => rule.gained?.(a, r, n));
        show(es, s);
      },
      cardDone: (es, s, card, target) => {
        // Before the moult's own, which may end the turn (`endTurn`).
        if (!isFavor(es.run, card)) {
          s.beasts.last = card;
          askAll(es, s, "card", (rule, r, a) => rule.card?.(a, r, card));
        }
        delete s.beasts.brokenBy;
        askAll(es, s, "settled", (rule, r, a) => rule.settled?.(a, r));
        show(es, s);
        m.hooks.cardDone?.(es, s, card, target);
        show(es, s);
      },
      turnEnd: (es, s, end) => {
        delete s.beasts.brokenBy;
        askAll(es, s, "closing", (rule, r, a) => rule.closing?.(a, r));
        m.hooks.turnEnd?.(es, s, end);
        if (es.enc.outcome !== null) return;
        askAll(es, s, "dusk", (rule, r, a) => rule.dusk?.(a, r));
        show(es, s);
        drive(es);
        keptBack(es, s);
        walksIn(es);
      },
    },
    value: (es, s, worth) => (m.value?.(es, s, worth) ?? 0) + standing(es, s),
    observe: (es, s) => {
      const view = m.observe!(es, s) as { readonly moult: { readonly smells: readonly EnemyUid[] } }, comes = es.enc.enemies.filter((e) => { const a = seen(es, s, e); return dataOf(es, e.enemy).rules.some((r) => answers(r).smells?.(a, r) === true); });
      return { ...view, moult: { ...view.moult, smells: [...view.moult.smells, ...comes.map((e) => e.uid)], ...(rooted(es, s) === null ? {} : { why: IN_YOU }) }, beasts: { more: moreOnTheWay(es, s), ball: es.enc.enemies.map((e) => ballIn(seen(es, s, e))).find((x) => x !== null) ?? null, otherwise: es.enc.enemies.map((e) => otherwiseIn(seen(es, s, e))).find((x) => x !== null) ?? null, measure: es.enc.enemies.map((e) => measureIn(seen(es, s, e))).find((x) => x !== null) ?? null, carried: es.enc.enemies.map((e) => carriedIn(seen(es, s, e))).find((x) => x !== null) ?? null, glued: gluedNow(es, s), undone: s.beasts.undone, eats: eater(es, s) !== null, under: under(es, s), cuts: cutNow(es, s), sewn: tornBy(es, 1) > 0, floors: Object.fromEntries(es.enc.enemies.flatMap((e) => ((n) => (n === null ? [] : [[e.uid, n]]))(floorOf(seen(es, s, e))))), unhurt: es.enc.enemies.filter((e) => !openIn(es, s, e)).map((e) => e.uid), drags: ((d) => Object.fromEntries(es.enc.turn < d.from - 2 ? [] : es.enc.enemies.filter((e) => !young(es, e)).map((e) => [e.uid, d])))({ ...drags(es), ...(s.beasts.loy !== undefined && es.run.difficulty === "hard" ? { brings: true as const } : {}) }), loy: { stands: s.beasts.loy?.falls ?? null, next: nextOf(es, s.beasts.loy), rules: rulesNext(es, s), runsFor: runsFor(es, s.beasts.loy) } } satisfies BeastsView } as unknown as Json;
    },
  };
  return mechanic as unknown as Mechanic;
}

/** The move it shows for the turn to come: its order's, or its rule's. One that a rule has put on its back lies there Cracked. */
function turned(a: At, picked: ActionId): ActionId {
  const move = put(a, picked as string);
  if (move === "back" && move !== picked) applyStatus(a.es, unit(a.e), "exposed", 2, SELF);
  return actionId(move);
}
