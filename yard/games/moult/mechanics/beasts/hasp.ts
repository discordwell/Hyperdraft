// The rules of Act 2's beasts, Hasp.

import type { CardId, EncSim, EnemyId, EnemyState, RelicId } from "../../../../packages/core/src/index.ts";
import {
  actionId, applyStatus, dealHit, defeatEnemies, emitMech, enemyByUid, enemyDef, enemyMaxHp, heldBy, isFavor, loseBlock, loseHp, pushEffect, raiseFallen, showMove, takeCard, toDiscard,
} from "../../../../packages/core/src/index.ts";
import type { Rule as FightRule } from "../kinds.ts";
import { MOULT, ONCE } from "../kinds.ts";
import type { ThingRule } from "../things.ts";
import { LUNGE, holdsNow, movesNow, throughSet, trim } from "../moult.ts";
import { kindOf, partOf } from "../shells.ts";
import type { At, DeedOf, Table } from "./own.ts";
import { BANG, NEXT, PLAYER, SELF, becomes, cardName, comeIn, counted, nameOf, pick, say, shows, soft, unit, yourTurn } from "./own.ts";

/** The card a Sabre Wasp leaves. */
export const GRUB = "grub_in";
/** What one takes of her health as she draws it. */
export const GRUB_BITES = 5;

export type HaspRule =
  /** What each turn's sharpening adds to the next cut; the turn on which they stop waiting. */
  | { readonly is: "waits"; readonly n: number; readonly until: number }
  | { readonly is: "lays"; readonly shell: number }
  | { readonly is: "gorges"; readonly most: number; readonly turns: number }
  | { readonly is: "undoes"; readonly n: number }
  | { readonly is: "glues"; readonly on: string }
  | { readonly is: "dodges" }
  | { readonly is: "walks"; readonly turns: number; readonly kick: number }
  | { readonly is: "sham"; readonly on: string; readonly kicks: string; readonly n: number; readonly tells: number }
  | { readonly is: "broods"; readonly turns: number; readonly into: string; readonly count: number }
  /** Just out of the egg: it gains nothing as a fight drags on. */
  | { readonly is: "young" }
  /** What Shell that holds is left with. */
  | { readonly is: "bangs"; readonly cracks: number }
  /** The blow it draws back. */
  | { readonly is: "hair"; readonly on: string }
  /** The suits from the front, and which of them this one has on. */
  | { readonly is: "queues"; readonly suits: readonly string[]; readonly at: number }
  | { readonly is: "knocks"; /** Cards to the first fall, and from one to the next. */ readonly first: number; readonly at: number; readonly falls: number; readonly more: number }
  | { readonly is: "door"; readonly on: string; readonly each: number; /** What each card puts on the blow through the gap. */ readonly gap?: number }
  /** `drops`: what it has to lose in a turn to drop them, or null for one that never does. */
  | { readonly is: "robs"; readonly each: number; readonly drops: number | null }
  | { readonly is: "cooks"; readonly at: number; readonly per: number; readonly eats: number }
  /** It has her relics on from the start, and each `each` of its health she takes gives her back one, the one she chooses. */
  | { readonly is: "carries"; readonly each: number; /** Who does it, where it is not the Porter himself. */ readonly who?: string }
  /** Each of her moves names the Shell she is to have on as her next turn ends (the deed `names`). */
  | { readonly is: "measures"; /** Who does it, where it is not the Upholsterer herself. */ readonly who?: string };

/** It has lost its head and walks on. */
const headless = (es: EncSim, s: At["s"], e: EnemyState): boolean => ruled(es, e, "walks") && s.beasts.foes[e.uid]?.in === true;
const ruled = (es: EncSim, e: Pick<EnemyState, "enemy">, is: HaspRule["is"]): boolean =>
  ((enemyDef(es.game.content, e.enemy).mech?.[MOULT] as unknown as { readonly rules: readonly { readonly is: string }[] } | undefined)?.rules ?? []).some((r) => r.is === is);
/** Those that stand there and have their heads. */
const whole = (a: At): EnemyState[] => a.es.enc.enemies.filter((e) => !headless(a.es, a.s, e));

/** One whose claw she knows for empty, this turn or the next: the sign still said "Next turn: The Claw", and it kicked (a player, 2026-12-27). */
const kicksInstead = (a: At, r: Extract<HaspRule, { readonly is: "sham" }>, picked: string): string | null => (a.mine.done && a.mine.in && picked !== r.kicks ? r.kicks : null);

/** Whom a headless one walks into this turn: her as often as not. */
function walksInto(a: At): void {
  const others = whole(a).filter((e) => e.uid !== a.e.uid);
  a.mine.at = others.length === 0 || (a.s.beasts.guess ?? pick(a.es, `walks/${a.e.uid}/${a.es.enc.turn}`, [true, false])) ? null : pick(a.es, `into/${a.e.uid}/${a.es.enc.turn}`, others).uid;
}

/** The foe a headless one walks into, or null for her: one that has lost its own head since is out of the way. */
const intoWhom = (a: At): EnemyState | null => { const e = a.mine.at === null ? null : enemyByUid(a.es, a.mine.at); return e === null || headless(a.es, a.s, e) ? null : e; };
/** With no other foe left, each headless one has one kick in it, and it is for her. */
function lastKicks(a: At): void {
  if (whole(a).length > 0) return;
  for (const e of a.es.enc.enemies) Object.assign(a.s.beasts.foes[e.uid]!, { n: 1, at: null });
  if (yourTurn(a.es)) a.show();
}

/** Whose claw it is is settled as it is found out: of a pair, one is a sham. */
function found(a: At): void {
  const { es, s, mine } = a, first = s.beasts.sham;
  mine.done = true;
  mine.in = first === null ? (s.beasts.guess ?? pick(es, "sham", [true, false])) : !first;
  s.beasts.sham ??= mine.in;
  say(a, mine.in ? "sham" : "real", 1, mine.in ? "The claw is empty." : "The claw is real.");
}

/** What the rules of a relic of hers come to by this name. */
const comesTo = (es: EncSim, relic: RelicId, of: ThingRule | FightRule): number => es.game.content.relics[relic]!.passives.statics.reduce((n, s) => n + (s.mod === "mech" && s.id === MOULT && s.of === of ? s.n : 0), 0);
/** What of a relic is settled as a fight begins, taken off her with it or put on her with it. */
function fits(es: EncSim, s: Pick<At["s"], "holds" | "grown" | "slip">, relic: RelicId, sign: 1 | -1): void {
  s.holds += sign * comesTo(es, relic, "holds");
  s.grown += sign * comesTo(es, relic, "bud");
  if (sign > 0) s.slip += comesTo(es, relic, "lure");
}
/** Those it takes: all she has but Everything Must Go, which is in what her cards cost before any fight. */
const hers = (es: EncSim): RelicId[] => es.run.relics.filter((r) => r !== ONCE);
/** As a fight with one of them begins, before anything of hers does what it does at a fight's start. */
export function takenAtTheDoor(es: EncSim): EnemyState | null {
  const by = es.enc.enemies.find((e) => ruled(es, e, "carries")) ?? null;
  if (by !== null) es.enc.tagged = hers(es);
  return by;
}
/** What it still has of hers that she may take back now: all of it, while it owes her one. */
export const owedIn = (a: At): readonly RelicId[] => (ruled(a.es, a.e, "carries") && a.mine.more > 0 ? a.es.enc.tagged ?? [] : []);
/** Who has her relics on, which they are and how many of them she may take now; null where nobody has any. */
export const carriedIn = (a: At): { readonly foe: EnemyState["uid"]; readonly relics: readonly RelicId[]; readonly owes: number } | null =>
  ruled(a.es, a.e, "carries") && (a.es.enc.tagged ?? []).length > 0 ? { foe: a.e.uid, relics: a.es.enc.tagged!, owes: a.mine.more } : null;
/** She takes this one back, and it does from now on what it does. */
export function takesBack(a: At, relic: RelicId): void {
  a.es.enc.tagged = a.es.enc.tagged!.filter((r) => r !== relic);
  a.mine.more -= 1;
  fits(a.es, a.s, relic, 1);
  emitMech(a.es, MOULT, "back", a.es.enc.tagged.length, () => `You have ${a.es.game.content.relics[relic]!.name} back.`, { foe: a.e.uid, relic });
}
/** The damage to its health that gives her the next one; null once it owes her all it has. */
const toNext = (a: At, r: { readonly each: number }): number | null => ((a.es.enc.tagged ?? []).length > a.mine.more ? r.each * (a.mine.n + 1) - (a.e.maxHp - a.e.hp) : null);

/** The Shell somebody has named for the end of this turn of hers, and who; null where nobody has. */
export const measureIn = (a: At): { readonly foe: EnemyState["uid"]; readonly n: number } | null => (ruled(a.es, a.e, "measures") && a.mine.in ? { foe: a.e.uid, n: a.mine.n } : null);

/** What she reddens as this turn ends. */
const reddens = (a: At, r: { readonly per: number }): number => 1 + Math.floor(a.es.enc.player.block / r.per) + a.mine.more;

export const HASP: Table<HaspRule> = {
  // n: turns he has sharpened; in: one of the others has fallen, and he waits no more.
  waits: {
    words: { name: "Waits for you", says: (r) => `While you have Shell it only nicks you. Go Soft, kill a foe or come to turn ${r.until}, and it cuts.` },
    live: true,
    put: (a, r) => (a.mine.in || a.es.enc.turn + (yourTurn(a.es) ? 0 : 1) >= r.until ? "opens" : soft(a.es) ? (LUNGE as string) : null),
    size: (a, r, _move, n) => n + r.n * a.mine.n,
    acted: (a, _r, move) => void (a.mine.n = move === "sharpens" ? a.mine.n + 1 : 0),
    mourns(a) {
      if (a.mine.in) return;
      a.mine.in = true;
      say(a, "stops", 1, "Stops waiting.");
      if (yourTurn(a.es)) a.show();
    },
    marks: (a, r) => (a.mine.n > 0 ? [{ id: "edge", name: "Sharpened", n: r.n * a.mine.n, says: `Its next cut does ${r.n * a.mine.n} more.` }] : []),
    worth: (a, r) => -0.6 * r.n * a.mine.n,
  },
  lays: { words: { name: "Lays where it is thick", says: (r) => `If its drill finds ${r.shell} Shell or more on you, it leaves a Grub on your draw pile. As you draw that, it bites for ${GRUB_BITES}, past Shell.` }, rests: (a) => shows(a.e) !== "drill" },
  // n: turns it still lies up full.
  gorges: {
    words: { name: "Flat until it drinks", says: (r) => `While it is flat, no hit of yours does more than ${r.most} to it. Once it has drunk, every hit on it does double for ${r.turns} turns.`, more: () => "What the Chained Collars pass on from a kill is no hit of yours, and does all of it." },
    // Flat or full, its mark says what that does.
    rests: () => true,
    put: (a) => (a.mine.n > 0 ? "full" : null),
    takes: (a, r, n) => (a.mine.n > 0 ? 2 * n : Math.min(r.most, n)),
    landed(a, r, hit) {
      if ((hit.lost ?? 0) <= 0 || a.mine.n > 0) return;
      a.mine.n = r.turns;
      a.mine.flat = true;
      say(a, "drinks", r.turns, "Full: your hits do double.");
    },
    // The bite that filled it is no turn of lying up.
    acted: (a) => void (a.mine.flat ? (a.mine.flat = false) : a.mine.n > 0 && (a.mine.n -= 1)),
    marks: ({ mine }, r) => (mine.n > 0 ? [{ id: "full", name: "Full", n: mine.n, says: "Every hit on it does double." }] : [{ id: "flat", name: "Flat", says: `No hit of yours does more than ${r.most} to it.` }]),
    worth: (a) => 7 * a.mine.n,
  },
  undoes: { words: { name: "Undoes your straps", says: (r) => `For each strap it undoes, your shell holds ${r.n} less until you moult.` } },
  glues: {
    words: { name: "Spits glue", says: () => "Its spit glues the cards left in your hand, or else the next one you draw. Until you moult you cannot play them, and you draw a card fewer for each." },
    rests: (a, r) => shows(a.e) !== r.on,
    keepsHand: (a, r) => shows(a.e) === r.on,
  },
  // n: hits it has been thrown.
  dodges: {
    words: { name: "Whirls", says: () => "Every second hit on it misses." },
    rests: () => true,
    takes: (a, _r, n) => (a.mine.n % 2 === 1 ? 0 : n),
    struck(a) {
      a.mine.n += 1;
      if (a.mine.n % 2 === 0) say(a, "whirls", 1, "Spins, and you miss.");
    },
    instead: (a) => (a.mine.n % 2 === 1 ? "This hit will miss." : null),
    marks: ({ mine }) => [mine.n % 2 === 1 ? { id: "misses", name: "Next hit misses", says: "It is spinning." } : { id: "lands", name: "Next hit lands", says: "The one after it will miss." }],
    worth: (a) => (a.mine.n % 2 === 1 ? -2 : 0),
  },
  // in: it has lost its head; n: turns it still walks; at: whom it walks into.
  walks: {
    words: { name: "Goes on without its head", says: (r) => `Killed, it gets up headless and kicks that turn and the next: you for ${r.kick}, or another foe. If it is the last one, it kicks you once and is gone.`, more: () => "Nothing hurts it then." },
    live: true,
    over: (a) => a.mine.in,
    put: (a) => (!a.mine.in ? null : intoWhom(a) === null ? "kicks" : "blunders"),
    open: (a) => !a.mine.in,
    // What is left of the hits that felled it finds it on its feet again, and does nothing to it.
    takes: (a, _r, n) => (a.mine.in ? 0 : n),
    gone(a, r, was) {
      if (was.was.hp > 0 || a.mine.in) return;
      const mine = yourTurn(a.es);
      raiseFallen(a.es, was, { hp: 1, ...(mine ? { acts: true } : {}) });
      const e = enemyByUid(a.es, was.was.uid);
      if (e === null) return;
      a.mine.in = true;
      a.mine.n = r.turns;
      const up = a.of(e);
      walksInto(up);
      say(up, "headless", r.turns, "Gets up without its head.");
      if (mine) showMove(a.es, e.uid, actionId(intoWhom(up) === null ? "kicks" : "blunders"));
      lastKicks(up);
    },
    turn: (a) => void (a.mine.in && walksInto(a)),
    acted(a) {
      if (!a.mine.in) return;
      a.mine.n -= 1;
      if (a.mine.n <= 0) defeatEnemies(a.es, [a.e.uid], "fled");
    },
    mourns: lastKicks,
    marks: (a) => {
      if (!a.mine.in) return [];
      const to = intoWhom(a);
      return [{ id: "headless", name: "Headless", n: a.mine.n, says: `Nothing hurts it. This turn it kicks ${to === null ? "you" : nameOf(a.es, to)}.` }];
    },
    worth: (a) => (a.mine.in ? -4 * a.mine.n : 0),
  },
  // done: she knows; in: it is a sham.
  sham: {
    words: { name: "One big claw", says: (r) => `The claw is real, or it grew back empty and does ${r.n}. One hit of ${r.tells} or more tells you which.`, more: () => "Once you know it is empty, it kicks instead." },
    rests: (a) => a.mine.done,
    live: true,
    // There is no scaring anybody with an empty claw she has seen into.
    put: kicksInstead, ahead: kicksInstead,
    size: (a, r, move, n) => (move === r.on && a.mine.done && a.mine.in ? r.n : n),
    // The forecast is told no more than she is: it reads the whole blow, where it is not asked for one truth or the other.
    acts: (a, r) => void (shows(a.e) === r.on && !a.mine.done && (a.es.run.ahead !== true || a.s.beasts.guess !== undefined) && found(a)),
    hurt: (a, r, hit) => void (hit !== null && hit.amount >= r.tells && !a.mine.done && found(a)),
    marks: ({ mine }) => (mine.done ? [mine.in ? { id: "shamClaw", name: "A sham", says: "There is nothing in it, so it kicks." } : { id: "realClaw", name: "Real", says: "There is something in it." }] : []),
    worth: (a) => (a.mine.done ? (a.mine.in ? -5 : 2) : 0),
  },
  // in: she is roused; n: blows since; done: the eggs are hatched.
  broods: {
    words: { name: "Minds its eggs", says: (r) => `It leaves you alone until you hit it. At the end of turn ${r.turns} the eggs hatch.` },
    live: true,
    put: (a) => (!a.mine.in ? null : a.mine.n % 2 === 0 ? "pincers" : "nips"),
    struck(a) {
      if (a.mine.in || a.e.hp <= 0) return;
      a.mine.in = true;
      a.s.smelt = a.s.smelt.filter((uid) => uid !== a.e.uid);
      say(a, "roused", 1, "Leaves the eggs.");
      if (yourTurn(a.es)) a.show();
    },
    acted(a, r, move) {
      if (move === "pincers" || move === "nips") a.mine.n += 1;
      hatch(a, r);
    },
    turn: (a, r) => void (a.es.enc.turn > r.turns && hatch(a, r)),
    marks: (a, r) => (a.mine.done ? [] : [{ id: "eggs", name: "Eggs", n: Math.max(1, r.turns + 1 - a.es.enc.turn), says: `${young(a, r)} young come out. Kill it first and they never will.` }]),
    worth: (a, r) => (a.mine.done ? 0 : -2.5 * Math.min(r.turns, a.es.enc.turn)),
  },
  young: { words: null },
  // done: this move's fist has landed; flat: it broke her Shell; in: her Shell held it.
  bangs: {
    words: { name: "Fist, then bang", says: (r) => `If the fist breaks the last of your Shell, the bang does double. If you have Shell left, the bang leaves you Cracked ${r.cracks}.` },
    size(a, _r, move, n, as) {
      if (as === null || !as.flags.includes(BANG)) return n;
      if (a.mine.done) return a.mine.flat ? 2 * n : n;
      const fist = a.hits(move).n, shell = a.es.enc.player.block;
      return shell > 0 && shell <= throughSet(a.es, a.s, fist) && a.s.stand === null && a.s.slip === 0 ? 2 * n : n;
    },
    landed(a, r, hit) {
      if (hit.flags.includes(BANG)) {
        if (!a.mine.in) return;
        say(a, "cracksYou", r.cracks, "The bang cracks you.");
        applyStatus(a.es, PLAYER, "exposed", r.cracks, SELF);
        return;
      }
      Object.assign(a.mine, { done: true, in: !soft(a.es), flat: (hit.absorbed ?? 0) > 0 && soft(a.es) });
      if (a.mine.flat) say(a, "breaks", 1, "The bang does double.");
    },
    acted: (a) => void Object.assign(a.mine, { done: false, in: false, flat: false }),
  },
  // more: a card of hers sets it off, and it comes down when that card is done. 2026-12-23: a strong hand spent the turn of the great
  // blow as it liked, and had the beast dead before it fell. A moult is no card.
  hair: {
    words: { name: "Hair trigger", says: () => "Once its arm is folded back, the first card you play brings it down." },
    // Over its head stands when the arm comes down (`atFirst`).
    rests: () => true,
    turn: (a) => void (a.mine.more = 0),
    card: (a) => void (a.mine.more = 1),
    settled(a, r) {
      // A card played while it eats, its arm out of sight, has set nothing off: a moult that then called the meal off brought the arm down (hand players, 2026-12-24).
      const set = a.mine.more > 0;
      a.mine.more = 0;
      if (!set || shows(a.e) !== r.on || !yourTurn(a.es)) return;
      say(a, "hair", a.hits(r.on, true).all, "The arm comes down.");
      movesNow(a.es, a.e.uid);
    },
    marks: (a, r) => (shows(a.e) === r.on || a.order(1) === r.on ? [{ id: "atFirst", name: "Hair trigger", says: `${shows(a.e) === r.on ? "The" : "Next turn the"} first card you play brings the arm down, once the card has done its work.` }] : []),
  },
  queues: {
    // n: how many right behind it have died this turn. By hand, 2026-12-24: eleven of thirteen came out no poorer. Killed from the back they had no answer.
    words: { name: "They queue", says: () => "Kill one: smaller ones move up a suit, healed, and the next bigger one hits once more this turn. Moult: the smallest moves up." },
    again: (a, _r, _move, times) => times + a.mine.n,
    turn: (a) => void (a.mine.n = 0),
    mourns(a, r, fallen) {
      const fell = r.suits.indexOf(fallen.enemy), next = a.es.enc.enemies.reduce((x, e) => { const at = r.suits.indexOf(e.enemy); return at < fell ? Math.max(x, at) : x; }, -1);
      if (r.at === next) a.mine.n += 1;
    },
    fell(a, r) {
      for (const e of a.es.enc.enemies) if (r.suits.indexOf(e.enemy) > r.at) movesUp(a, r, e);
    },
    moulted(a, r) {
      // Every one of them is asked, one after another: the first answers for all, or a second goes up once the smallest has.
      const men = a.es.enc.enemies.filter((e) => r.suits.includes(e.enemy));
      if (men[0]!.uid !== a.e.uid) return;
      const last = men.reduce((x, e) => (r.suits.indexOf(e.enemy) >= r.suits.indexOf(x.enemy) ? e : x));
      if (r.suits.indexOf(last.enemy) > 0) movesUp(a, r, last);
    },
  },
  // n: knocks since the last fall; more: falls so far; in: it listens, and each card is two.
  knocks: {
    words: { name: "Answers knocks", says: (r) => `After ${r.first} cards or moults, then every ${r.at}, the ceiling falls on you both, past an old shell: ${r.falls}, and ${r.more} more each time.` },
    card: knocked,
    // Her shell hits the floor. By hand and by `knows` this was the cheapest hard fight of the act, over on the turn of her first moult (2026-12-24).
    moulted: knocked,
    acted: (a, _r, move) => void (a.mine.in = move === "listens"),
    // One who stood behind a cast of 40 took the 29 all the same, and had 14 health left (a hand, 2026-12-23).
    marks: ({ mine, s }, r) => [{ id: "count", name: "Cards to go", n: cardsTo(mine, r), says: `${cardsTo(mine, r) === 1 ? "The next one" : `In ${counted(cardsTo(mine, r), "card")}`}: ${r.falls + r.more * mine.more}${s.stand === null ? "" : ", past your old shell"}.${mine.in ? " Each counts twice now." : ""}` }],
  },
  // n: cards it has counted.
  door: {
    words: { name: "Behind a door", says: (r) => `While its door is shut nothing hurts it, and each card you play makes ${r.gap === undefined ? "" : `its blow ${r.gap} harder, and `}each hit of the next one ${r.each}${r.gap === undefined ? " harder" : ""}.` },
    takes: (a, r, n) => (shows(a.e) === r.on ? 0 : n),
    instead: (a, r) => (shows(a.e) === r.on ? "The door is shut: it does nothing." : null),
    size: (a, r, move, n) => n + a.mine.n * (move === "comes" ? r.each : move === r.on ? (r.gap ?? 0) : 0),
    card: (a, r) => void (shows(a.e) === r.on && (a.mine.n += 1)),
    acted: (a, _r, move) => void (move === "comes" && (a.mine.n = 0)),
    marks: (a, r) => (shows(a.e) === r.on || a.mine.n > 0 ? [{ id: "counted", name: "Cards counted", n: a.mine.n, says: `Each hit: ${r.each * a.mine.n} more.` }] : []),
  },
  // n: health it has lost this turn; more: cards it has the use of that lie elsewhere.
  robs: {
    words: { name: "Robs you", says: (r) => `It takes the last card you play each turn, and hits ${r.each} harder for each. ${r.drops === null ? "They come back when the shell breaks." : `Take ${r.drops} off it in a turn and it drops them.`}` },
    size: (a, r, move, n) => n + r.each * (heldBy(a.es, a.e.uid).length + a.mine.more + stillTakes(a, move)),
    turn: (a) => void (a.mine.n = 0),
    hurt(a, r, hit) {
      if (hit === null) return;
      a.mine.n += hit.lost;
      const has = heldBy(a.es, a.e.uid), n = has.length + a.mine.more;
      if (r.drops === null || a.mine.n < r.drops || n === 0) return;
      a.mine.more = 0;
      for (const card of has) toDiscard(a.es, card);
      say(a, "drops", n, "Drops your cards.");
    },
    dusk(a) {
      const { last } = a.s.beasts, { discard } = a.es.enc.piles;
      if (last === null || isFavor(a.es.run, last)) return;
      // One that stays in force, or is used up, only counts.
      if (discard.includes(last)) takeCard(a.es, last, a.e.uid);
      else a.mine.more += 1;
      say(a, "robbed", 1, `Keeps ${cardName(a.es, last)}.`);
    },
    marks(a, r) {
      const n = heldBy(a.es, a.e.uid).length + a.mine.more;
      return [{ id: "took", name: "Cards it has", n, says: n === 0 ? "It has none yet." : `${r.drops === null ? "" : `${Math.max(0, r.drops - a.mine.n)} to go. `}Now ${r.each * n} harder.` }];
    },
    worth: (a) => -5 * (heldBy(a.es, a.e.uid).length + a.mine.more),
  },
  // n: how red she is; more: how much hotter the water is; flat: this turn's red is on her.
  cooks: {
    words: { name: "Cooks you", says: (r) => `You gain 1 Red a turn, and 1 more for every ${r.per} Shell. At ${r.at} it eats you for ${r.eats}, past Shell; a moult takes it off, and then you gain 1 more a turn.`, more: () => "When it rakes the fire, each Red does 1 to you." },
    live: true,
    put: (a, r) => (a.mine.n + (a.mine.flat ? 0 : reddens(a, r)) >= r.at ? "eats" : null),
    turn: (a) => void (a.mine.flat = false),
    dusk: (a, r) => void Object.assign(a.mine, { n: a.mine.n + reddens(a, r), flat: true }),
    // The fire scalds her as red as she is.
    size: (a, r, move, n) => (move === "rakes" ? n + a.mine.n + (a.mine.flat ? 0 : reddens(a, r)) : n),
    moulted(a) {
      Object.assign(a.mine, { n: 0, more: a.mine.more + 1 });
      say(a, "cools", a.mine.more, "Puts more wood on.");
    },
    acted: (a, _r, move) => void (move === "eats" && (a.mine.n = 0)),
    marks: (a, r) => [{ id: "red", name: "Red", n: a.mine.n, says: `${reddens(a, r)} more this turn.` }],
    worth: (a) => -1.2 * a.mine.n - 3 * a.mine.more,
  },
  // in: it has them; n: how many its wounds have loosened so far; more: how many of those she has still to choose.
  carries: {
    words: { name: "Wears your relics", says: ({ who = "He", each }) => `${who} takes your relics at the start and wears them. Every ${each} damage gives you one back, the one you choose.`, more: () => "The rest are yours again when he falls." },
    // The Porter has them from the door on (`takenAtTheDoor`); Perkin Loy takes them once he is in the shell.
    begins: (a) => { if (a.mine.in) say(a, "takesRelics", (a.es.enc.tagged ?? []).length, "Takes your relics."); },
    turn(a, r) {
      if (a.mine.in) return;
      a.mine.in = true;
      // Only what is done to him from here on counts.
      a.mine.n = Math.floor((a.e.maxHp - a.e.hp) / r.each);
      a.es.enc.tagged = hers(a.es);
      for (const r of a.es.enc.tagged) fits(a.es, a.s, r, -1);
      say(a, "takesRelics", a.es.enc.tagged.length, "Takes your relics.");
    },
    hurt(a, r) {
      const left = (a.es.enc.tagged ?? []).length - a.mine.more, loose = Math.floor((a.e.maxHp - a.e.hp) / r.each) - a.mine.n;
      if (!a.mine.in || a.e.hp <= 0 || left <= 0) return;
      a.mine.n += Math.max(0, loose);
      const now = Math.min(left, Math.max(0, loose));
      a.mine.more += now;
      const next = toNext(a, r);
      if (now > 0) say(a, "loosens", now, now === 1 ? "You get a relic back." : `You get ${now} relics back.`);
      else if (next !== null) say(a, "loosened", next, null);
    },
    gone(a) {
      const { tagged = [] } = a.es.enc;
      delete a.es.enc.tagged;
      for (const r of tagged) fits(a.es, a.s, r, 1);
    },
    marks(a, r) {
      const n = toNext(a, r);
      return n === null || !a.mine.in ? [] : [{ id: "toNext", name: "To the next one", n, says: `${n} for the next one.` }];
    },
    // One it owes her does nothing for her until she has taken it.
    worth: (a) => -4 * a.mine.more,
  },
  // in: an amount stands for the end of this turn; n: which.
  measures: {
    words: { name: "Names an amount", says: ({ who = "She" }) => `${who} names an amount of Shell for the end of your next turn. Whatever you have above it or below it, you lose in health.` },
    dusk(a) {
      if (!a.mine.in) return;
      const off = Math.abs(a.es.enc.player.block - a.mine.n);
      a.mine.in = false;
      say(a, off === 0 ? "fits" : "misfit", off, off === 0 ? "It fits." : null);
      if (off > 0) loseHp(a.es, PLAYER, partOf(kindOf(a.es.game), off), { src: "enemy", enemy: a.e.uid });
    },
    marks: (a) => (a.mine.in ? [{ id: "named", name: "Shell she wants", n: a.mine.n, says: `This turn: ${a.mine.n} Shell.` }] : []),
    // She has a turn to come nearer.
    worth: (a) => (a.mine.in ? -0.3 * Math.abs(a.es.enc.player.block - a.mine.n) : 0),
  },
};

type Knocks = Extract<HaspRule, { readonly is: "knocks" }>;
/** The knocks the next fall takes, the first one fewer: at eight a strong hand had the beast dead before anything came down (a stranger and five hands, 2026-12-24). */
const due = (mine: At["mine"], r: Knocks): number => (mine.more === 0 ? r.first : r.at);
/** One more knock, or two while it listens: with the last of them the ceiling comes down. */
function knocked(a: At, r: Knocks): void {
  const { es, mine } = a;
  mine.n += mine.in ? 2 : 1;
  if (mine.n < due(mine, r)) return;
  const n = r.falls + r.more * mine.more;
  Object.assign(mine, { n: 0, more: mine.more + 1 });
  say(a, "ceiling", n, "The ceiling comes down.");
  dealHit(es, SELF.source, null, PLAYER, n, false);
  for (const e of [...es.enc.enemies]) dealHit(es, SELF.source, null, unit(e), n, false);
}
/** The cards she has still to play before the ceiling comes down. */
const cardsTo = (mine: At["mine"], r: Knocks): number => Math.ceil((due(mine, r) - mine.n) / (mine.in ? 2 : 1));

/**
 * What the Robber has besides by the time it makes this move: the last card she plays this turn (21 was said, and 24 came, 2026-12-25), and what it
 * takes on the way up, if anything is there. Called down by a moult it takes nothing on the way: 8 was said, and 5 came (2026-12-28).
 */
function stillTakes(a: At, move: string): number {
  const { window, unseen } = a.es.enc.piles, { last } = a.s.beasts;
  const robbed = yourTurn(a.es) && last !== null && !isFavor(a.es.run, last), climbs = shows(a.e) === "climbs" && move !== LUNGE;
  return (robbed ? 1 : 0) + (climbs && (a.s.cast > 0 || a.s.stand !== null || window.length + unseen.length > 0) ? 1 : 0);
}
/** It gets into the next suit, and is as good as new. */
function movesUp(a: At, r: Extract<HaspRule, { readonly is: "queues" }>, e: EnemyState): void {
  const at = r.suits.indexOf(e.enemy) - 1, suit = r.suits[at]! as EnemyId, hp = enemyMaxHp(a.es.game, a.es.run, enemyDef(a.es.game.content, suit));
  becomes(a.es, e, suit, hp, r.is);
  say({ es: a.es, e }, "movesUp", at, "Gets into the next suit.");
}

/** As many as there is ground for: a page shows five foes side by side. */
const young = (a: At, r: Extract<HaspRule, { readonly is: "broods" }>): number => Math.min(r.count, 5 - a.es.enc.enemies.length);
/** The eggs hatch, once, and she has nothing left to sit on. */
function hatch(a: At, r: Extract<HaspRule, { readonly is: "broods" }>): void {
  if (a.mine.done || a.es.enc.turn < r.turns) return;
  Object.assign(a.mine, { done: true, in: true });
  const n = young(a, r);
  say(a, "hatch", n, "The eggs hatch.");
  for (let i = 0; i < n; i++) comeIn(a.es, r.into);
}

export const HASP_DEEDS = {
  sharpens: { says: (n) => `${n} more on its next cut` },
  cleans: { says: () => "leaves you alone" },
  feelers: NEXT,
  lies_up: { says: (n) => (n > 1 ? `does nothing for ${n} turns` : "does nothing, then is hungry again"), now: (a) => (a.mine.n > 1 ? a.mine.n : 0) },
  // `n`: the Shell it takes to hold a grub.
  lays: {
    says: (n) => (n > 0 ? "leaves a Grub on top of your draw pile" : "no Grub: too little Shell"),
    now: (a, n) => ((yourTurn(a.es) ? a.es.enc.player.block : a.s.beasts.missed ? 0 : a.s.beasts.found) >= n ? 1 : 0),
    does(a, now) {
      if (now === 0) return say(a, "noGrub", 1, null);
      say(a, "lays", 1, "Leaves you a Grub.");
      pushEffect(a.es, [{ op: "addJunk", card: GRUB as CardId, to: "drawTop" }], SELF, null);
    },
  },
  undoes: {
    says: (n) => `your shell holds ${n}`,
    now: (a, n) => Math.max(0, holdsNow(a.s) - n),
    does(a, _now, n) {
      const { es, s } = a, less = Math.min(n, s.holds);
      s.holds -= less;
      s.beasts.undone += less;
      say(a, "undoes", n, "Undoes a strap.");
      trim(es, s);
    },
  },
  glues: {
    says: (n) => (n === 0 ? "glues the next card you draw" : n === 1 ? "glues the card left in your hand" : `glues the ${n} cards left in your hand`),
    now: (a) => a.es.enc.piles.hand.length,
    does(a, now) {
      a.s.beasts.glued = a.es.enc.piles.hand.map((h) => h.uid);
      if (now === 0) a.s.beasts.gluesNext = true;
      say(a, "glues", now, now === 0 ? "Glues your next card." : `Glues ${counted(now, "card")}.`);
    },
  },
  blunders: {
    says: (n) => `kicks another foe for ${n}`,
    does(a, now) {
      const to = intoWhom(a);
      if (to === null) return;
      say(a, "blunders", now, `Walks into ${nameOf(a.es, to)}.`);
      dealHit(a.es, { src: "enemy", enemy: a.e.uid }, unit(a.e), unit(to), now, false);
    },
  },
  steps: NEXT,
  // As it climbs it takes what she has left there, or the next card she would draw.
  snatches: {
    says: (n) => (n > 0 ? "takes your old shell up with it" : "takes the top card of your draw pile"),
    now: (a) => a.s.cast + (a.s.stand?.hp ?? 0),
    does(a, now) {
      const { es, s } = a, { window, unseen } = es.enc.piles, [top] = [...window, ...unseen];
      if (now > 0) {
        Object.assign(s, { cast: 0, stand: null, roped: 0 });
        a.mine.more += 1;
        say(a, "takesCast", now, null);
        say(a, "robbed", 2, "Takes your old shell.");
      } else if (top !== undefined) {
        takeCard(es, top, a.e.uid);
        say(a, "robbed", 1, `Takes ${cardName(es, top)}.`);
      }
    },
  },
  listens: { says: () => "next turn each card counts for two" },
  names: {
    says: (n) => `names ${n} Shell for your next turn`,
    now: (a, n) => Math.min(n, holdsNow(a.s)),
    does(a, now) { Object.assign(a.mine, { n: now, in: true }); say(a, "names", now, null); },
  },
  rakes: { says: (n) => `you gain ${n} Red`, does(a, now) { a.mine.n += now; say(a, "rakes", now, null); } },
} satisfies Record<string, DeedOf>;
