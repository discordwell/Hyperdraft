// What the beasts' rules are written in: what is kept of a beast through a fight, what a rule may answer (`RuleOf`), and
// the small things several of them do. The rules themselves are in wood.ts, hasp.ts and king.ts, an act each, and the last fight's in loy.ts; what asks
// them is ../beasts.ts.

import type { CardUid, EffectCtx, EncSim, EnemyDef, EnemyId, EnemyState, EnemyUid, FallenFoe, FoeAttack, FoeHit, FoeTrait, LandedOnYou, UnitRef } from "../../../../packages/core/src/index.ts";
import { actionId, addBlock, addEnemy, applyStatus, arrivalOrigin, dealHit, defOf, drawFrom, emitMech, enemyByUid, enemyDef, enemyMaxHp, healEnemy, raiseFallen, relicId, rngKeys, showMove } from "../../../../packages/core/src/index.ts";
import type { Rule } from "../beasts.ts";
import { MOULT } from "../kinds.ts";
import type { Fight } from "../moult.ts";
import { holdsRule, inHerTurn, limbsOf } from "../moult.ts";

/** Said of every foe that draws a blow back. */
export const STAYS_DRAWN = "The blow it was winding up still comes.";
/** Words on a beast's hit: it goes past Shell; it is the fall, which is as deep as the Shell she wears; it is the bang after the fist; no
 *  cast of hers takes it; it comes beside what the foe is really doing, which is no attack: it can still smell her; it never misses, and no cast and no limb takes it. */
export const PAST = "past", FALL = "fall", BANG = "bang", OVER = "over", ASIDE = "aside", SURE = "sure";

/** The part of a move that is the ball getting to her (wood.ts `ball`). */
export const BALL = "ball";

/** What is kept of one beast. Each rule says at its entry what the last five are to it. */
export type Own = {
  /** Times it has made each of its moves: what it grows by. */
  made: Record<string, number>;
  n: number; more: number;
  in: boolean; flat: boolean; done: boolean;
  /** Whom it has picked: a foe, or null for her. */
  at: EnemyUid | null;
  /** It is in the middle of its move; the turn it last made one in, which may be hers (Get It Over With). */
  moving?: true; moved?: number;
  /** The hits of its move that have come: the first of them find her (loy.ts `knows`). What a move comes to is read ahead without anybody being about to act, so those that came are kept and not those to come. */
  found?: number;
  /** What no hit takes it below this turn, for one whose health goes by steps. */
  stop?: number;
  /** The orders it has given, the next turn's last: the page shows that one too. */
  gave?: readonly number[];
};
export type Beasts = {
  foes: Record<string, Own>;
  /** Foes that have fallen; the last hit of a foe's missed her; cards fewer she draws next turn. */
  fell: number; missed: boolean; fewer: number;
  /** The Shell the last hit of a foe's found on her; 0 where it never came to her. */
  found: number;
  /** Cards glued in her hand; what her shell holds less for straps undone. A moult ends both. */
  glued: CardUid[]; undone: number;
  /** She had none left in her hand to glue: the next card she draws is. */
  gluesNext?: true;
  /** The last card she played this turn; the first of a pair of claws to be known, a sham or not. */
  last: CardUid | null; sham: boolean | null;
  /** In what is played ahead for one of the two truths she cannot tell apart (ends.ts): so the first of them is found. */
  guess?: boolean;
  /** The card a foe has just had in her stead: it goes to the discard pile, whatever it is. */
  eaten: CardUid | null;
  /** The shells Perkin Loy has to put on, the one he wears or runs for, and the health left in that one while he is in her cast; `falls`: the shell that has still to come down on her. */
  loy: { readonly shells: readonly string[]; at: number; left: number; falls?: string } | null;
  /** Who has just been broken and goes on as another, and the card or jar of hers that did it; null where a moult did. */
  brokenBy?: { readonly foe: EnemyUid; readonly by: CardUid | null };
};
export type S = Fight & { beasts: Beasts };

/** A beast as its rule finds it. `mine` is only to be written to in answers that say so (`RuleOf`). */
export type At = {
  readonly es: EncSim; readonly s: S; readonly e: EnemyState; readonly mine: Own;
  /** Every foe shows the move it makes now. */
  readonly show: () => void;
  /** The move its order stands at, `ahead` turns from the one it shows. */
  readonly order: (ahead?: number) => string;
  /** The move it makes next turn as things stand now: its order's, or what a rule of it puts there (`RuleOf.ahead`). */
  readonly next: () => string;
  /** Its order had it draw a blow back, this turn or so many ago: that blow comes the turn after, whatever she does. */
  readonly drew: (ago?: number) => boolean;
  /** It has become another beast (`e.enemy`): nothing is kept of what it was. */
  readonly anew: (e: EnemyState) => At;
  /** The same, of the one it has got up as: what is kept of it is its own still. */
  readonly of: (e: EnemyState) => At;
  /** What another kind is still to be, after it. */
  readonly after: (id: string) => readonly Coming[];
  /** A move of its own or of another kind it may become, or that kind's first, as it would land next turn: its name, its first hit and how many. `kept`: what is kept of it by then, where that is another than now. `inTurns`: where it lands later than that. */
  readonly opens: (id: string, move?: string, kept?: Partial<Own>, inTurns?: number) => { readonly name: string; readonly n: number; readonly times: number; readonly each: readonly Blow[] };
  /** The Might it brings along where it gets up as another at once, in a fight that drags on (../beasts.ts `DRAGS.loy`). */
  readonly brings: () => number;
  /** A move of another kind it gets up as at once, with nothing on it but what it brings, as it would land this turn: its first hit and how many. */
  readonly turnsTo: (id: string, move: string) => { readonly n: number; readonly times: number };
  /** How much harder each hit of that move is every time it makes it. */
  readonly grows: (move: string) => number;
  /** The hardest single hit in the move another foe shows now; 0 for one that does not strike. */
  readonly blowOf: (e: EnemyState) => number;
  /** What a move lands for now, statuses and all: its first hit and how many of them, or all it does together. */
  readonly hits: (move: string, inHerTurn?: boolean) => { readonly n: number; readonly times: number; readonly all: number; readonly each: readonly Blow[] };
  /** The same for the move its order has for next turn, as it will land then. */
  readonly hitsNext: () => { readonly n: number; readonly times: number; readonly all: number; readonly each: readonly Blow[] };
};

export type Coming = { readonly enemy: EnemyId; readonly hp: number };
/** One whole. */
export const whole = (es: EncSim, id: string): Coming => ({ enemy: id as EnemyId, hp: enemyMaxHp(es.game, es.run, enemyDef(es.game.content, id as EnemyId)) });

/** A rule: its words, and what it answers. The first group changes nothing; the second may write `mine` and the fight. */
export type RuleOf<R> = {
  /** Null for a rule that is told by another's words. */
  readonly words: { readonly name: string | ((r: R) => string); /** On the fight's page: two plain sentences at most (test/road.test.ts). */ readonly says: (r: R) => string; /** That on Hard, where Hard has another number in it. */ readonly hard?: (r: R) => string; /** What is true of it as well, and is seen there as it happens: the wiki alone has it. */ readonly more?: (r: R) => string } | null;
  /** Its own count as it comes in. */
  readonly from?: (r: R) => number;
  /** Its move may turn into another in the middle of her turn. */
  readonly live?: true;
  /** The move in place of `picked`, the one its order has for this turn. */
  readonly put?: (a: At, r: R, picked: string) => string | null;
  /** The same of the move it makes next turn, where that hangs on what is so already: the turn before says it. */
  readonly ahead?: (a: At, r: R, picked: string) => string | null;
  /** What each hit of this move comes to, before statuses, where `n` is what the move says and has grown by. */
  readonly size?: (a: At, r: R, move: string, n: number, as: FoeAttack | null) => number;
  /** How many times it hits, where the move says `times`. */
  readonly again?: (a: At, r: R, move: string, times: number) => number;
  /** What a hit of hers comes to on it; what it adds to one. */
  readonly takes?: (a: At, r: R, n: number) => number;
  /** The same of any hit, a relic's too, as it lands: no forecast asks. */
  readonly bears?: (a: At, r: R, n: number) => number;
  readonly more?: (a: At, r: R) => number;
  /** The health no hit takes it below now; null where there is none. */
  readonly floor?: (a: At, r: R) => number | null;
  /** The rule holds no longer, and its words go. */
  readonly over?: (a: At, r: R) => boolean;
  /**
   * Nothing of it can come about in this turn, or a mark of its own says all that it does: its sign does not stand at the beast's feet then, and
   * the note on the beast tells it still. A newcomer met five new signs in one fight, two or three to a foe (2026-12-24).
   */
  readonly rests?: (a: At, r: R) => boolean;
  /** What a hit of hers does there now in place of any harm, said on the card. */
  readonly instead?: (a: At, r: R) => string | null;
  /** Whether she can hit it at all; whether it keeps her from every other foe. */
  readonly open?: (a: At, r: R) => boolean;
  readonly bars?: (a: At, r: R) => boolean;
  /** It has come to do so in this turn of hers, at a hit. */
  readonly shutNow?: (a: At, r: R) => boolean;
  /** It has grown into her: she cannot moult, and Shell she would gain goes on it. */
  readonly roots?: (a: At, r: R) => boolean;
  /** Its lunge, once it has smelled her, where that is not the usual one. */
  readonly lunges?: (a: At, r: R) => string | null;
  /** The card she plays now would do nothing. */
  readonly eats?: (a: At, r: R) => boolean;
  /** Whom it cuts as this turn ends, where that is whoever has it the worst, and how deep. */
  readonly cuts?: (a: At, r: R) => { readonly on: EnemyUid | "her"; readonly n: number } | null;
  /** The cards she still holds stay in her hand as this turn ends. */
  readonly keepsHand?: (a: At, r: R) => boolean;
  readonly marks?: (a: At, r: R) => readonly FoeTrait[];
  /** The beasts it is still to be once this one is broken, with the health each will have, for the players that measure the game. */
  readonly toCome?: (a: At, r: R) => readonly Coming[];
  /** What it leaves for the turns to come, in her health, for the same players. */
  readonly worth?: (a: At, r: R) => number;

  /** The first turn starts; each of her turns starts. */
  readonly begins?: (a: At, r: R) => void;
  readonly turn?: (a: At, r: R) => void;
  /** All that comes by itself as her turn opens has come: what happens now is her doing. */
  readonly begun?: (a: At, r: R) => void;
  /** It is about to make its move. */
  readonly acts?: (a: At, r: R) => void;
  /** Its move is made. */
  readonly acted?: (a: At, r: R, move: string) => void;
  /** A hit of its own has landed on her. */
  readonly landed?: (a: At, r: R, hit: LandedOnYou, move: string | null) => void;
  /** One of her hits has met it. */
  readonly struck?: (a: At, r: R) => void;
  /** A hit has taken health from it, or (null) something else may have. */
  readonly hurt?: (a: At, r: R, hit: (FoeHit & { readonly lost: number }) | null) => void;
  /** One of her hits has landed, on whichever foe; Shell has come to her. */
  readonly blow?: (a: At, r: R, hit: FoeHit) => void;
  readonly gained?: (a: At, r: R, n: number) => void;
  /** She hands over so much Shell by a card. */
  readonly given?: (a: At, r: R, n: number) => void;
  /** Before it shows its move: between hits, never in the middle of one. */
  readonly between?: (a: At, r: R) => void;
  /** Whom its blow is for, where that is not told by the move: another foe, or "her". */
  readonly aims?: (a: At, r: R) => EnemyUid | "her" | null;
  readonly card?: (a: At, r: R, card: CardUid) => void;
  /** A card, a jar or a moult of hers has done all it does. */
  readonly settled?: (a: At, r: R) => void;
  /** The card it kept from doing anything. */
  readonly ate?: (a: At, r: R, card: CardUid) => void;
  /** Of the Might a moult gives her now, what it takes for itself. */
  readonly sips?: (a: At, r: R) => number;
  /** The health a moult that gives so much Might costs her now, by it. */
  readonly tears?: (a: At, r: R, gives: number) => number;
  /** It comes for her if she moults now, by this rule: one with a lunge does without. */
  readonly smells?: (a: At, r: R) => boolean;
  /** She plays a card, and it has done nothing yet. */
  readonly plays?: (a: At, r: R, card: CardUid) => void;
  /** She has climbed out, and got so much Might. True: it is gone with the old shell. */
  readonly moulted?: (a: At, r: R, gave: number) => void | true;
  /** She has ended her turn: from here to `begun` nothing that happens is her doing. */
  readonly closing?: (a: At, r: R) => void;
  /** Her turn is over. */
  readonly dusk?: (a: At, r: R) => void;
  /** It has just left the board, and may be put back on it (`raiseFallen`). */
  readonly gone?: (a: At, r: R, was: FallenFoe) => void;
  /** It has fallen (`mine` is what was kept of it); another has. */
  readonly fell?: (a: At, r: R) => void;
  readonly mourns?: (a: At, r: R, fallen: EnemyState) => void;
};
export type Table<R extends { readonly is: string }> = { readonly [K in R["is"]]: RuleOf<Extract<R, { readonly is: K }>> };

/** What a rule is called on this beast. */
export const calledBy = <R>(words: NonNullable<RuleOf<R>["words"]>, r: R): string => (typeof words.name === "string" ? words.name : words.name(r));

/** What a beast's own move does beside core's words: its words in an intent with the number it comes to now, and what it does; without `does` it is only said. */
export type DeedOf = {
  readonly says: (n: number) => string;
  readonly now?: (a: At, n: number) => number;
  readonly does?: (a: At, now: number, n: number) => void;
  /** Its number is the blow of the turn after, all of it (`At.hitsNext`). */
  readonly next?: true;
};
/** What a move that draws its blow back shows of it; without a number where nobody stands in a fight yet, as on a page of the wiki. */
export const NEXT: DeedOf = { says: (n) => (n > 0 ? `${n} next turn` : "winds up"), now: (a) => a.hitsNext().all, next: true };

export const SELF: EffectCtx = { source: { src: "module", id: MOULT }, target: null, subject: null, paired: false };
export const PLAYER: UnitRef = { unit: "player" };
export const unit = (e: Pick<EnemyState, "uid">): UnitRef => ({ unit: "enemy", uid: e.uid });
export const yourTurn = (es: EncSim): boolean => es.enc.phase === "player";
/** One that she broke has got up as another: the rest of that blow is lost on it. */
export const breaksBy = (a: At): void => { if (yourTurn(a.es)) a.s.beasts.brokenBy = { foe: a.e.uid, by: a.es.enc.piles.resolving }; };
/**
 * What lands on it now is the rest of the blow that broke it. The mark is that card's or that jar's and nobody else's: one that was to be
 * taken off as the blow ended was never taken off after a jar, and the next Cut said 25 and did nothing (2026-12-23, by hand).
 */
export const isRest = (a: At): boolean => { const { brokenBy: b } = a.s.beasts; return b !== undefined && b.foe === a.e.uid && b.by === a.es.enc.piles.resolving; };
/**
 * What one that smells a moult comes with; `n` may say that it grows. `now`: a moult this turn would bring it. One with a small blow of 5 before
 * the great one of next turn came too, and its words said "while it is not attacking" (a player, 2026-12-24).
 */
export const smellsSays = (name: string, n: string, times: number, past: boolean, now = false): string => `${now ? "If you moult this turn, it comes for you instead" : "Moult while it is not attacking, and it comes for you"}: ${name}, ${n}${times > 2 ? `, ${times} times` : times === 2 ? ", twice" : ""}${past ? ", past Shell" : ""}.`;
/** Something that is true of it and does not matter in this turn (`RuleOf.rests`). */
export type Resting = FoeTrait & { readonly rests: true };
/** One blow, how often it comes, and whether her Shell stops nothing of it. */
export type Blow = { readonly n: number; readonly times: number; readonly past?: true };
/** How it is told that it goes past her Shell. */
export const pastSays = (blow: Pick<Blow, "past">): string => (blow.past === true ? ", past Shell" : "");
/**
 * What comes next turn: `n` is all of it, `hits` each blow of it with how often it comes, and so it is written, as this turn's is. A run
 * of 26, three times, had 78 over the Courser (a stranger, 2026-12-23).
 */
export type NextBlow = FoeTrait & { readonly what: string; readonly hits: readonly Blow[] };
export const comesNext = (what: string, hits: readonly Blow[]): NextBlow => ({ id: "next", name: "Next turn", n: hits.reduce((sum, { n, times }) => sum + n * times, 0), what, hits, says: `${what}: ${hits.map((hit) => `${hit.n} damage${hit.times > 1 ? `, ${hit.times} times` : ""}${pastSays(hit)}`).join(" and ")}.` });
/** The second of two moves it makes this turn: End turn counted it, and the signs over its head left it out (2026-12-28). */
export const comesThen = (what: string, hits: readonly Blow[]): NextBlow => ({ ...comesNext(what, hits), id: "then", name: "And then", says: `Then ${hits.length === 0 ? `${what}.` : comesNext(what, hits).says}` });
/**
 * A blow that comes next turn whatever she does, told a turn before it. The Doorhead's and the Master Gunner's came on one turn, 99 of
 * them, and on the turn before the one kept the door and the other had 40 in the claw (2026-12-23).
 */
export const nextBlow = (a: At, move: string, kept?: Partial<Own>): readonly FoeTrait[] => { const { name, each } = a.opens(a.e.enemy as string, move, kept); return [comesNext(name, each)]; };
/** A blow more than a turn off, told from the first turn on. */
export type LaterBlow = FoeTrait & Blow & { readonly turns: number };
export const later = (name: string, turns: number, { n, times }: Blow): LaterBlow => ({ id: "inTurns", name, n, times, turns, says: `${name}: ${n} damage${times > 1 ? `, ${times} times` : ""}.` });
/** The quarter of its health that some keep whatever she deals them. */
export const quarterOf = (e: Pick<EnemyState, "maxHp">): number => Math.ceil(e.maxHp / 4);
/** That quarter as a mark: what no hit takes it below. */
export const notBelow = (a: At, says: string): FoeTrait => ({ id: "keeps", name: "Not below", n: quarterOf(a.e), says });
/**
 * Her old shells once her own relics have had their share as her turn ends: the Shell Soup Pot boils one of 10 or more that lies there, the
 * Lodger halves it, or the one in front of her where none lies. The Master Gunner's sign said 27 and it fired 20; Loy's said 304, and the
 * Pot had boiled that shell before Loy moved (2026-12-25).
 */
export function atDusk<T extends Pick<S, "cast" | "stand">>(es: EncSim, s: T): T {
  const has = (id: string): boolean => yourTurn(es) && es.run.relics.includes(relicId(id));
  const cast = has("kettle") && s.cast >= 10 ? 0 : s.cast;
  if (!has("lodger")) return { ...s, cast };
  return cast > 0 ? { ...s, cast: Math.floor(cast / 2) } : { ...s, cast, stand: s.stand === null ? null : { ...s.stand, hp: Math.ceil(s.stand.hp / 2) } };
}
/** She has a limb to spare. */
export const spare = (a: Pick<At, "s">): boolean => limbsOf(a.s) > 1;
export const soft = (es: EncSim): boolean => es.enc.player.block === 0;
/** It strikes her in her own turn, for `n`. */
export const strikesNow = (a: Pick<At, "es" | "e">, n: number, attack: boolean, flags: readonly string[] = []): void =>
  inHerTurn(a.es, () => void dealHit(a.es, { src: "enemy", enemy: a.e.uid }, unit(a.e), PLAYER, n, attack, flags));
/** So much of a foe's blow comes down on her when she is Soft in this turn: the hurdle takes half (moult.ts `inHerTurn`). */
export const onSoft = (a: Pick<At, "es" | "s">, n: number): number => (a.s.wedge === 0 && holdsRule(a.es, "wedge") ? Math.floor(n / 2) : n);
/** The same as she stands now. */
export const asNow = (a: Pick<At, "es" | "s">, n: number): number => (soft(a.es) ? onSoft(a, n) : n);
/** The move its order stands at, `ahead` turns from the one it shows. */
export function ordered({ then, opener }: EnemyDef["pattern"], e: EnemyState, ahead: number): string {
  if (then.kind !== "cycle") throw new Error("a beast's moves go round in order");
  const i = e.cursor.taken - 1 + ahead;
  return (opener[i] ?? then.order[(((i - opener.length) % then.order.length) + then.order.length) % then.order.length]!) as string;
}
/** The move it shows; null for one that will make none. */
export const shows = (e: EnemyState): string | null => (e.intent === null || e.intent.hesitate ? null : (e.intent.action as string));
/** What a rule has done, in two to five words: the page puts those that change something for her on a plate over the beast (client/beats.tsx `PLATES`). */
export const say = (a: Pick<At, "es" | "e">, ev: string, n: number, words: string | null): void => emitMech(a.es, MOULT, ev, n, () => words ?? "", { foe: a.e.uid });
/** Said just before a foe rises by a rule and not by the move it shows; the rule's `is` follows, and what comes to the foe by every fight's own rule is "drags". */
export const BY = "by:";
/** Which rule, by its `is`. */
export type Why = Rule["is"] | "drags";
/**
 * What comes to a foe by a rule: the page has the rule's title stand with the number (client/beats.tsx `titled`). "The Slater's health rose
 * from 167 to 174 and I had no idea why; I think it ate the shell I had left lying" (a stranger, 2026-12-23).
 */
const by = (es: EncSim, e: EnemyState, why: Why): void => emitMech(es, MOULT, BY + why, 0, () => "", { foe: e.uid });
export const might = (es: EncSim, e: EnemyState, n: number, why: Why): void => {
  if (n <= 0) return;
  by(es, e, why);
  applyStatus(es, unit(e), "grit", n, { ...SELF, source: { src: "enemy", enemy: e.uid } });
};
export const plates = (es: EncSim, e: EnemyState, n: number, why: Why): void => {
  if (n <= 0) return;
  by(es, e, why);
  addBlock(es, unit(e), n);
};
export const mends = (es: EncSim, e: EnemyState, n: number, why: Why): void => {
  if (n <= 0 || e.hp >= e.maxHp) return;
  by(es, e, why);
  healEnemy(es, e.uid, n);
};
/** Two and more of those whose name takes more than an s at its end. */
const MANY: Readonly<Record<string, string>> = { "Victualler's Man": "Victualler's Men", "Chucker-out": "Chuckers-out", "Long-legs": "Long-legs", Chinch: "Chinches", "Gentleman of the Seam": "Gentlemen of the Seam" };
/** "a Ked", "an Earwig", "one more Ked", "two Chuckers-out", "three more Keds". */
export function several(n: number, name: string, more = false): string {
  if (n === 1) return `${more ? "one more" : /^[AEIO]/.test(name) ? "an" : "a"} ${name}`;
  return `${["two", "three", "four"][n - 2] ?? n}${more ? " more" : ""} ${MANY[name] ?? `${name}s`}`;
}
export const nameOf = (es: EncSim, e: Pick<EnemyState, "enemy">): string => enemyDef(es.game.content, e.enemy).name;
export const comeIn = (es: EncSim, enemy: string): EnemyUid => addEnemy(es, enemy as EnemyId, { origin: arrivalOrigin(es, enemy as EnemyId), cast: null, ownStep: null, from: null });
export const cardName = (es: EncSim, card: CardUid): string => defOf(es.game, es.run, card).name;
/** A few of them, in words: "a card", "two cards". */
export const counted = (n: number, what: string): string => (n === 1 ? `a ${what}` : `${["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"][n] ?? n} ${what}s`);
/**
 * It is another kind from here on, with `hp` health, by the rule `why` where that is no worse than it had: said in the log, or the page's own count of the fight parts from it.
 * From that moment it shows a move of the new kind's, whatever brought the change on: the one it showed, if the new kind has
 * that too, or else the first of the new kind's order, which it then begins.
 */
export function becomes(es: EncSim, e: EnemyState, enemy: string, hp: number, why: Why | null, maxHp = hp): void {
  const delta = hp - e.hp, { actions, opener, then } = enemyDef(es.game.content, enemy as EnemyId).pattern;
  Object.assign(e, { enemy: enemy as EnemyId, hp, maxHp });
  if (e.intent !== null && !actions.some((a) => a.id === e.intent!.action)) {
    e.cursor.taken = 0;
    const first = opener[0] ?? (then.kind === "cycle" ? then.order[0] : undefined) ?? actions[0]!.id;
    // In the foes' own turn the next move is told with everybody's, as that turn ends. In hers this is the first of the order, and the second comes after it.
    if (yourTurn(es)) {
      showMove(es, e.uid, first);
      e.cursor.taken = 1;
    } else e.intent.action = first;
  }
  if (delta > 0 && why !== null) by(es, e, why);
  if (delta !== 0) es.log.emit({ e: "hp", unit: unit(e), delta, after: hp, cause: delta > 0 ? "heal" : "damage" });
}
/** One that has just left the board gets up as another beast, whole or with `hp`, and shows `move` if it is her turn. */
export function risesAs(a: At, fallen: FallenFoe, as: string, move: string, hp?: number): At {
  const { es } = a, def = enemyDef(es.game.content, as as EnemyId), max = enemyMaxHp(es.game, es.run, def), { intent, cursor } = fallen.was;
  const was: EnemyState = { ...fallen.was, enemy: def.id, maxHp: max, cursor: { ...cursor, taken: 0 }, intent: intent === null ? null : { ...intent, action: actionId(move), hesitate: false } };
  // One that Leaking felled as it was about to move makes no move: what it was is asked for it still.
  fallen.was.intent = null;
  // What broke in the middle of its own blow does not finish it.
  if (a.mine.moving === true) for (const f of es.stack) if (f.ctx.source.src === "enemy" && f.ctx.source.enemy === was.uid) f.next = f.effect.length;
  raiseFallen(es, { ...fallen, was }, { hp: hp ?? max, ...(yourTurn(es) && intent !== null ? { acts: true as const } : {}) });
  return a.anew(enemyByUid(es, was.uid)!);
}
/** One of these, by the fight's own chance: the same for the same fight, turn and `what`. */
export const pick = <T>(es: EncSim, what: string, of: readonly T[]): T => of[drawFrom(es.run.seed, rngKeys.event(es.run.act, es.enc.key, what), 0, of.map((_, i) => i), String) ?? 0]!;
