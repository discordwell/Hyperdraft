// The rules of Act 3's beasts, the King's court.

import type { EnemyState, EnemyUid } from "../../../../packages/core/src/index.ts";
import { actionId, addBlock, applyStatus, caseDef, changeStacks, computeHit, dealHit, defOf, defeatEnemies, enemyByUid, enemyDef, healEnemy, loseBlock, loseHp, moveEnemy, pushEffect, showMove } from "../../../../packages/core/src/index.ts";
import { MOULT } from "../kinds.ts";
import { LUNGE, thrown } from "../moult.ts";
import type { At, DeedOf, Table } from "./own.ts";
import { PAST, PLAYER, SELF, STAYS_DRAWN, asNow, atDusk, breaksBy, cardName, comeIn, comesNext, isRest, mends, nameOf, nextBlow, notBelow, onSoft, pick, plates, quarterOf, risesAs, say, shows, soft, spare, strikesNow, unit, whole, yourTurn } from "./own.ts";

/** On the hit that comes from the guards, for an order she broke. */
export const GUARDS = "guards";
/** Added to a move's name: the same move, with the guards. */
export const WITH_GUARDS = "_g";

export type KingRule =
  | { readonly is: "squirts"; /** The move with its tail up. */ readonly on: string }
  | { readonly is: "drinks"; readonly might: number }
  /** The move it looks in, the Shell it does not see her under, and the least single hit that turns its head. */
  | { readonly is: "courses"; readonly on: string; readonly under: number; readonly least: number }
  /** The move it stands shut in, the blow that comes after it, and the least single hit that shuts it. */
  | { readonly is: "doors"; readonly on: string; readonly then: string; readonly shell: number; readonly least: number }
  /** What each turn puts in, and how many it fires at once. */
  | { readonly is: "loads"; readonly on: string; readonly n: number; readonly full: number }
  /** The move it is to fire in; its lunge is one too. */
  | { readonly is: "lit"; readonly on: string; readonly n: number }
  | { readonly is: "barbers" }
  /** The move in which it sews. */
  | { readonly is: "sews"; readonly on: string }
  | { readonly is: "tastes" }
  /** The move in which it cuts, and how deep. */
  | { readonly is: "worst"; readonly on: string; readonly n: number }
  | { readonly is: "begs"; readonly n: number; readonly more: number; /** The Shell it cannot leave alone. */ readonly deep: number }
  /** The knight and what he carries; what it does once it has only her. */
  /** `more`: what each turn puts on its blows. */
  | { readonly is: "minds"; readonly what: string; readonly every: number }
  /** `bursts`: health it takes for each turn it is broken before `ripe`. */
  | { readonly is: "roots"; readonly in: string; readonly shell: number; readonly n: number; readonly more: number; readonly bursts: number; readonly ripe: number }
  | { readonly is: "pair"; readonly of: string }
  /** It goes when nobody but these is left. */
  | { readonly is: "goesWith"; readonly these: readonly string[] }
  /** The move the leg comes down in. */
  | { readonly is: "scratches"; readonly on: string; readonly n: number }
  | { readonly is: "orders"; readonly guards: number; readonly more: number; readonly grows: number }
  /** Its next size, and the shell it leaves standing. */
  | { readonly is: "climbsOut"; readonly into: string | null; readonly leaves: string | null }
  | { readonly is: "empty" }
  | StrikesFirst
  | { readonly is: "suit"; readonly shell: number }
  | { readonly is: "levers"; readonly n: number; readonly grows: Readonly<Record<string, number>>; /** Its lever draws a blow back. */ readonly draws?: true };

/**
 * No hit takes it below a quarter before it has done something, and `deed` says what: any move of its but those that are no blow
 * (`but`), or one of these (`till`), which may be another foe's (`by`). `last`: of several of its kind only the one that is left.
 * `whom`: what it is called, where its signs stand on another's plate.
 */
type StrikesFirst = { readonly is: "strikesFirst"; readonly name?: string; readonly deed?: string; readonly whom?: string; readonly but?: readonly string[]; readonly till?: readonly string[]; readonly by?: string; readonly last?: true };

/** A Courser that looks and sees her with too little on, as her turn stands now. */
const sees = (a: At, r: { readonly on: string; readonly under: number }): boolean => shows(a.e) === r.on && !a.mine.flat && a.es.enc.player.block < r.under;
/** It did, or will if she ends the turn now. What the foes' own blows take off her afterwards it does not see: the second of two said 54 for a run of 27. */
const seesYou = (a: At, r: { readonly on: string; readonly under: number }): boolean => a.mine.in || (yourTurn(a.es) && sees(a, r));
const others = (a: At, of: string): EnemyState[] => a.es.enc.enemies.filter((e) => e.uid !== a.e.uid && (e.enemy as string) === of);

/** She breaks one, and it tears the other in two: once the turn is over it holds two whole ones again. */
function tears(a: At, of: string): void {
  const [left, two] = others(a, of);
  if (a.mine.in || left === undefined || two !== undefined || a.e.hp <= 0) return;
  say(a, "tears", 1, "Tears the other in two.");
  mends(a.es, left, left.maxHp, "pair");
  comeIn(a.es, of);
}

/** Whom the leg comes down on: whoever struck the hardest blow of this turn, or is about to; null for her. A tie goes to the lice. */
function scratched(a: At): EnemyUid | null {
  if (a.mine.done) return a.mine.at;
  const lice = a.es.enc.enemies.filter((e) => e.uid !== a.e.uid);
  const [first] = lice.map((e) => ({ uid: e.uid, n: a.blowOf(e) })).sort((x, y) => y.n - x.n);
  return first === undefined || a.mine.n > first.n ? null : first.uid;
}

/** Whom the Headsman cuts: the other foe that has lost the most health; null for her, where none has lost more than she has. */
function worstHurt(a: At): EnemyUid | null {
  if (a.mine.done) return a.mine.at;
  const [first] = a.es.enc.enemies.filter((e) => e.uid !== a.e.uid).map((e) => ({ uid: e.uid, n: e.maxHp - e.hp })).sort((x, y) => y.n - x.n);
  return first === undefined || first.n <= a.es.run.maxHp - a.es.run.hp ? null : first.uid;
}

const LOYS = "Loy has made a move in it";

const ORDERS = [
  { name: "Nobody strikes", by: "Play an attack" },
  { name: "Nobody puts anything on", by: "Gain Shell" },
  { name: "Nobody moults", by: "Moult" },
  { name: "Three things each", by: "Play a fourth card" },
  { name: "Nobody sits there in armour", by: "End the turn with Shell on" },
] as const;
const [STRIKES, WEARS, CASTS, THREE, ARMOUR] = [0, 1, 2, 3, 4];
/**
 * Its orders up to this turn's: each of them once before any comes again, and none twice running. Never "Nobody strikes" as the first of a fight.
 * Those the page has told are kept: drawn anew from the seed each time, a test player that thinks on copies of another seed played under other orders (2026-12-24).
 */
function gives(a: At): readonly number[] {
  const all = [...(a.mine.gave ?? [])];
  while (all.length < a.es.enc.turn) {
    const k = all.length % ORDERS.length, round = (all.length - k) / ORDERS.length, given = all.slice(all.length - k);
    all.push(pick(a.es, `order/${round}/${k}`, ORDERS.map((_, i) => i).filter((i) => !given.includes(i) && i !== all.at(-1) && (i !== STRIKES || all.length > 0))));
  }
  return all;
}
/** The orders that hold this turn, the new one first. 2026-12-24: one at a time, and told a turn ahead, a good hand kept them all and lost nothing. */
const inForce = (a: At): readonly number[] => gives(a).slice(Math.max(0, a.es.enc.turn - 2), a.es.enc.turn).reverse();
type Orders = Extract<KingRule, { readonly is: "orders" }>;
/** She breaks it, once a turn, and the guards are on her before anything else happens. */
function breaks(a: At, r: Orders, order: number): void {
  if (a.mine.flat || !a.mine.done || !inForce(a).includes(order)) return;
  const n = r.guards + r.more * a.mine.more;
  a.mine.more += 1;
  broken(a, n);
  strikesNow(a, n, true, [GUARDS]);
}
/** `n`: what comes of it at once; 0 where they come with its move. */
function broken(a: At, n: number): void {
  a.mine.flat = true;
  say(a, "disobeys", n, "The guards saw that.");
}

/** The one order that ending the turn breaks, where it holds: she has Shell on where nobody may, and the guards come with its move. */
const guardsCome = (a: At): boolean => a.mine.in && (a.mine.flat || !soft(a.es));

const alone = (a: At): boolean => a.es.enc.enemies.every((e) => e.uid === a.e.uid || e.hp <= 0);

/** The Petitioner has her: at once, on the screen, and she has the rest of the turn to be rid of it. */
function fastens(a: At): void {
  if (a.mine.in || a.e.hp <= 0) return;
  a.mine.in = true;
  say(a, "fastens", 1, "Takes hold of your arm.");
  if (yourTurn(a.es)) a.show();
}

/** It has done what it cannot fall before; or its turn for that is past, for she fed it or kept it back, and nothing holds it any longer. */
function hasShown(a: At, r: StrikesFirst): boolean {
  if (r.till === undefined) return hasStruck(a, r);
  if (r.last === true && caseDef(a.es.game.content, a.es.enc.caseId).enemies.filter((e) => e.enemy === a.e.enemy).length < 2) return true;
  const by = r.by === undefined ? a.e : a.es.enc.enemies.find((e) => (e.enemy as string) === r.by);
  if (by === undefined) return true;
  const { opener, then } = enemyDef(a.es.game.content, by.enemy).pattern, order: readonly string[] = [...opener, ...(then.kind === "cycle" ? then.order : [])], own = a.s.beasts.foes[by.uid];
  // The leg may come down on the very one that waits for it.
  return r.till.some((move) => (own?.made[move] ?? 0) > 0) || (r.by !== undefined && own?.moving === true && r.till.includes(shows(by) ?? "")) || by.cursor.taken - 1 > Math.max(...r.till.map((move) => order.indexOf(move)));
}
/** It is held at a quarter now. Of two of a kind the first to fall is not, nor the other if she had it lower before. */
const isHeld = (a: At, r: StrikesFirst): boolean => !hasShown(a, r) && !(r.last === true && (others(a, a.e.enemy).length > 0 || wasLower(a)));
const wasLower = (a: At): boolean => a.e.hp < quarterOf(a.e);

/** The Vinegaroon's tail is up: it drips on her as the turn ends. 2026-12-23: turn 1 was hers to put on Shell in, for twice the Might on turn 2. */
const threatens = (a: At, r: { readonly on: string }): boolean => shows(a.e) === r.on && !a.s.wet && a.e.hp > 0;

/** It has made a move that is a blow, since it came or became what it is. */
export const hasStruck = (a: At, r: { readonly but?: readonly string[] }): boolean => Object.keys(a.mine.made).some((move) => r.but?.includes(move) !== true);

/** What the Gunner has in the claw with this turn's load of `n`, beside her old shell; and what the Shell in that comes to there. */
const inClaw = (a: At, n: number): number => n * (a.mine.n + 1) + a.mine.more;
const asShot = (cast: number): number => Math.floor(cast / 2);
/** What the Gunner finds of an old shell of so much as her turn ends. */
const leftOf = (a: At, cast: number): number => atDusk(a.es, { cast, stand: null }).cast;

/**
 * What it fires as it falls, statuses and all; 0 in a turn in which it is not to fire. It is one shot of all that is in the claw, also where its
 * blow is three hits: "Kill it now and it fires 28", and it fired 41 (2026-12-25).
 */
const shotOf = (a: At, r: { readonly on: string; readonly n: number }): number => { const move = shows(a.e); return move === r.on || move === LUNGE ? asNow(a, computeHit(inClaw(a, r.n) + asShot(a.s.cast), a.e.statuses, a.es.enc.player.statuses, true, undefined, a.es.game.statuses)) : 0; };
function goesOff(a: At, r: { readonly on: string; readonly n: number }): void {
  const n = shotOf(a, r);
  if (n === 0 || a.mine.done) return;
  a.mine.done = true;
  say(a, "goesOff", n, "Fires as it falls.");
  // One that is off the board already has nothing of its own standing on it any more.
  const here = enemyByUid(a.es, a.e.uid) !== null;
  const shot = inClaw(a, r.n) + asShot(a.s.cast);
  a.s.cast = 0;
  strikesNow(a, shot + (here ? 0 : a.e.statuses.grit), true);
}

/** What no hit takes it below, as a mark of its own. */

/** The shells the Dowager has left standing. */
const empties = (a: At): readonly EnemyState[] => a.es.enc.enemies.filter((e) => (e.enemy as string).startsWith("dowager_empty"));

export const KING: Table<KingRule> = {
  // The first hit on it in a turn of hers, whatever makes it, till she ends the turn (done): not one that kills it, and not what lands once she can do no more about it.
  squirts: {
    words: { name: "Sprays when hit", says: () => "Hit it, or end your turn while its tail is up, and the Shell you wear then will not count double.", more: () => "An old shell that stands in front of you takes nothing of what it sprays." },
    rests: () => true,
    turn: (a) => void (a.mine.done = false),
    closing(a, r) {
      a.mine.done = true;
      if (!threatens(a, r)) return;
      a.s.wet = true;
      say(a, "squirts", 1, null);
    },
    struck(a) {
      if (a.s.wet || a.mine.done || a.e.hp <= 0 || !yourTurn(a.es)) return;
      a.s.wet = true;
      say(a, "squirts", 1, null);
    },
    marks: (a, r) => [threatens(a, r) ? { id: "tailUp", name: "Its tail is up", says: "The Shell you wear as this turn ends will not count double." } : a.s.wet ? { id: "sprayed", name: "Has sprayed", says: "The Shell you wear as this turn ends will not count double." } : { id: "unhit", name: "Has not sprayed", says: "The Shell you wear as this turn ends will count double." }],
  },
  // in: she has hit it this turn.
  drinks: {
    words: { name: "Drinks", says: (r) => `Moult, and each one you have not hit this turn takes ${r.might} of the Might.` },
    rests: () => true,
    turn: (a) => void (a.mine.in = false),
    struck: (a) => void (a.mine.in = true),
    sips: ({ mine }, r) => (mine.in ? 0 : r.might),
    marks: ({ mine }, r) => [mine.in ? { id: "dry", name: "Hit", says: "It takes none of the Might if you moult this turn." } : { id: "thirsty", name: "Not hit yet", says: `If you moult now, it takes ${r.might} of the Might.` }],
  },
  // in: it saw her Soft; flat: a hit has turned its head this turn.
  // 2026-12-23: 15 Shell was the one answer to its look, and it ended more runs than any other room of the act. A hard hit is the second.
  courses: {
    words: { name: "Has to stop to see", says: (r) => `When it stops to look, end the turn in ${r.under} Shell or hit it once for ${r.least}, or its next run does double.` },
    turn: (a) => void (a.mine.flat = false),
    blow(a, r, hit) {
      if (hit.foe !== a.e.uid || hit.amount < r.least || a.mine.flat || shows(a.e) !== r.on || a.e.hp <= 0 || !yourTurn(a.es)) return;
      a.mine.flat = true;
      say(a, "looksAway", 1, "Looks away.");
    },
    size: (a, r, move, n) => (move !== r.on && seesYou(a, r) ? 2 * n : n),
    dusk(a, r) {
      if (!sees(a, r)) return;
      a.mine.in = true;
      say(a, "seen", 1, "Has seen you.");
    },
    acted: (a, r, move) => void (move !== r.on && (a.mine.in = false)),
    marks(a, r) {
      // It has seen her for one run: the run after that one is as it was. 26 stood there, three times, and 17 came (2026-12-23).
      const next = a.order(1), runs = shows(a.e) !== null && shows(a.e) !== r.on, { each } = runs ? a.opens(a.e.enemy as string, next, { in: false }) : a.hitsNext();
      return [
        ...(seesYou(a, r) ? [{ id: "sees", name: "Sees you", says: "Its run does double." }] : []),
        next === r.on ? { id: "next", name: "Looks next turn", says: "It stops to look." } : comesNext("Runs you down", each),
      ];
    },
  },
  doors: {
    words: { name: "Is the door", says: (r) => `While it is open, one hit of ${r.least} or more shuts it until its next move: ${r.shell} Shell and no blow.`, more: () => "You cannot hit anybody behind it, and no hit takes it below a quarter." },
    rests: () => true,
    // It puts up again what she has knocked off it.
    turn: (a, r) => void (shows(a.e) === r.on && plates(a.es, a.e, r.shell - a.e.block, r.is)),
    bars: (a, r) => shows(a.e) === r.on,
    // flat: it was open, and a hit has shut it.
    shutNow: (a) => a.mine.flat,
    // So its blow comes, whatever she deals: shut, it could be broken in the same turn.
    floor: (a) => (a.mine.flat ? quarterOf(a.e) : null),
    blow(a, r, hit) {
      if (hit.foe !== a.e.uid || hit.amount < r.least || shows(a.e) === null || shows(a.e) === r.on || a.e.hp <= 0 || !yourTurn(a.es)) return;
      a.mine.flat = true;
      showMove(a.es, a.e.uid, actionId(r.on));
      say(a, "shuts", r.shell, "Shuts.");
      plates(a.es, a.e, r.shell - a.e.block, r.is);
    },
    acted(a) {
      // The blow it was kept from is still to come.
      if (a.mine.flat) a.e.cursor.taken -= 1;
      a.mine.flat = false;
    },
    marks: (a, r) => {
      if (shows(a.e) !== r.on) return [{ id: "openDoor", name: "Open", n: r.least, says: `You can hit whoever is behind it. One hit of ${r.least} or more on this one and it shuts.` }];
      return [{ id: "shutDoor", name: "Shut", says: `You cannot hit anybody behind it.${a.mine.flat ? ` No hit takes it below ${quarterOf(a.e)} now.` : ""}`, ...(a.mine.flat ? { n: quarterOf(a.e) } : {}) }, ...nextBlow(a, r.then)];
    },
  },
  // n: turns it has loaded; more: what it has made of her old shells. 2026-12-24: a good deck moulted every turn and was fired at for 20 every
  // turn, however much it threw off. What she throws off is shot too, and she may use it up first.
  loads: {
    words: { name: "Loads", says: (r) => `Each turn it loads ${r.n}, and your old shell for half its Shell. It fires with ${r.n * r.full} in the claw, or when you moult.` },
    // It has loaded once before she came.
    from: () => 1,
    put: (a, r) => (inClaw(a, r.n) >= r.n * r.full ? "fires" : r.on),
    // While it loads it fires if she moults, and then with what she throws off now.
    size: (a, r, move, n) => (move === r.on ? n : inClaw(a, r.n) + asShot(leftOf(a, move === LUNGE && shows(a.e) === r.on ? thrown(a.es, a.s) : a.s.cast))),
    acted(a, r, move) {
      if (move === r.on) return void (a.mine.n += 1);
      Object.assign(a.mine, { n: 0, more: 0 });
      a.s.cast = 0;
    },
    // "What it fires if you moult now" had no number, and 20 was read off the rule where 40 came (2026-12-23).
    marks(a, r) {
      const n = inClaw(a, r.n) + asShot(leftOf(a, a.s.cast)), move = shows(a.e), loads = move === r.on, { n: each, times } = a.hits(loads || move === null ? LUNGE : move), often = times > 2 ? `, ${times} times` : times === 2 ? ", twice" : "";
      return [
        { id: "loaded", name: "In the claw", n, says: move === null ? "It does not fire this turn." : loads ? `Moult now and it fires ${onSoft(a, each)}${often}.` : `It fires ${asNow(a, each)} now${often}.` },
        ...(loads && n + r.n >= r.n * r.full ? nextBlow(a, "fires", { n: a.mine.n + 1 }) : []),
      ];
    },
    worth: (a, r) => -0.4 * (r.n * a.mine.n + a.mine.more),
  },
  // done: it has gone off. 2026-12-23: it was always dead on the turn its shot was to come, so nobody had to ask when to kill it.
  lit: {
    words: { name: "Fires, alive or dead", says: () => "In a turn in which it is to fire, killing it does not stop the shot: it comes as it falls." },
    // It says so itself in the turn in which it is to fire (`primed`).
    rests: () => true,
    hurt: (a, r, hit) => { if (hit !== null && a.e.hp <= 0) goesOff(a, r); },
    // What fells it without a hit.
    fell: goesOff,
    marks: (a, r) => ((n) => (n > 0 ? [{ id: "primed", name: "The match is lit", n, says: `Kill it now and it fires ${n} as it falls.` }] : []))(shotOf(a, r)),
  },
  // n: limbs of hers it has sewn on. 2026-12-24: it healed her 3 for each, and a good deck grew one back every turn and stayed up to 21 turns for it.
  barbers: {
    words: { name: "Trims you", says: () => "Each turn it sews one of your limbs on itself and hits once more for it. With none to spare, it uses the razor." },
    live: true,
    put: (a) => (spare(a) ? null : "razor"),
    again: (a, _r, move, times) => (move === "razor" ? times : times + a.mine.n),
    marks: ({ mine }) => (mine.n > 0 ? [{ id: "sewnOn", name: "Limbs of yours", n: mine.n, says: `${mine.n} sewn on.` }] : []),
    worth: ({ mine }) => -3 * mine.n,
  },
  // done: it has sewn her up, which it does once; in: she is still sewn. 2026-12-23: strong hands put on Shell on turn 1 and broke the room with one great moult on turn 2, before it had done anything.
  sews: {
    words: { name: "Sews you up", says: () => "The first time you end a turn in Shell it sews you up: your next moult costs 1 health for each Might your Shell gives." },
    live: true,
    put: (a, r) => (a.mine.done || soft(a.es) ? null : r.on),
    over: (a) => a.mine.done && !a.mine.in,
    // As much as the moult is worth to her: 12 for any moult were nothing to a hand that gets 20 Might out of one and twice what it gives to one that gets 6.
    tears: (a, _r, gives) => (a.mine.in ? onSoft(a, gives) : 0),
    moulted(a, _r, gave) {
      if (!a.mine.in) return;
      a.mine.in = false;
      say(a, "seam", gave, "The seam tears.");
      if (gave > 0) strikesNow(a, gave, false, [PAST]);
    },
    marks: (a) => (a.mine.in ? [{ id: "sewn", name: "Sewn shut", says: "Kill it to be free." }] : []),
    worth: (a) => (a.mine.in ? -5 : 0),
  },
  // in: it has had its card this turn.
  tastes: {
    words: { name: "Tastes everything first", says: () => "The first card you play each turn does nothing." },
    rests: () => true,
    eats: (a) => !a.mine.in,
    ate(a, _r, card) {
      a.mine.in = true;
      say(a, "tasted", 1, `Eats ${cardName(a.es, card)}.`);
    },
    turn: (a) => void (a.mine.in = false),
    marks: ({ mine }) => (mine.in ? [{ id: "fed", name: "Has had its taste", says: "Your cards work for the rest of this turn." }] : [{ id: "hungry", name: "Tastes the next card", says: "It will do nothing." }]),
  },
  // done: it is settled whom it cuts, and that is `at`. 2026-12-23: nobody it met was ever near the health at which it took her head.
  worst: {
    words: { name: "Cuts the worst hurt", says: (r) => `When it sways, it cuts whoever has lost the most health as your turn ends, you or another foe: ${r.n}, past Shell.` },
    live: true,
    put: (a, r, picked) => (picked !== r.on || worstHurt(a) === null ? null : "spares"),
    turn: (a) => void Object.assign(a.mine, { done: false, at: null }),
    dusk: (a) => void Object.assign(a.mine, { at: worstHurt(a), done: true }),
    cuts: (a, r) => (shows(a.e) === r.on || shows(a.e) === "spares" ? ((on) => (on === null ? { on: "her", n: a.hits(r.on).each.find((hit) => hit.past)?.n ?? r.n } : { on, n: r.n }))(worstHurt(a)) : null),
  },
  // in: it is on her. 2026-12-23: with it in the room turn 1 was for putting on, as much as would go; now the thickest shell is the one it wants.
  begs: {
    words: { name: "Fastens on you", says: (r) => `Moult, end a turn in ${r.deep} Shell, or hit it and leave it alive, and it fastens on you: ${r.n} a turn, past Shell, until it is dead.`, more: (r) => `It takes ${r.more} more each time. A moult does not take it off, and an old shell that stands in front of you takes nothing of it.` },
    live: true,
    put: (a, r) => (a.mine.in || a.es.enc.player.block >= r.deep ? "sucks" : null),
    dusk: (a, r) => { if (a.es.enc.player.block >= r.deep) fastens(a); },
    struck: (a) => fastens(a),
    moulted: (a) => fastens(a),
    marks: (a, r) => (a.mine.in ? [{ id: "fast", name: "On you", says: "On you now." }] : [{ id: "deep", name: "Likes a thick shell", n: r.deep, says: "Not on you yet." }]),
    worth: (a, r) => (a.mine.in ? -2.5 * (r.n + r.more * (a.mine.made["sucks"] ?? 0)) : 0),
  },

  // ---- hard fights ----
  minds: {
    words: { name: "Minds the Sac", says: () => "Every second turn the Sac lives, Sir Aubrey strikes once more. Kill the Sac and Sir Aubrey gives up." },
    again: (a, r, _move, times) => times + moreOf(a, r),
    marks: (a, r) => (moreOf(a, r) > 0 ? [{ id: "again", name: "Strikes more", n: moreOf(a, r), says: `One more on turn ${(moreOf(a, r) + 1) * r.every + 1}, if the Sac lives.` }] : []),
    mourns(a, r, fallen) {
      if ((fallen.enemy as string) !== r.what) return;
      say(a, "sits", 1, "Puts the sword down.");
      defeatEnemies(a.es, [a.e.uid], "fled");
    },
  },
  // in: it has grown into her.
  roots: {
    words: { name: "Needs a body", says: (r) => `If Sir Aubrey dies first it grows into you: ${r.n} a turn, past Shell, and no moult. Kill it before turn ${r.ripe} and it bursts over you.`, more: (r) => `Once it is in you it takes ${r.more} more each time, and Shell you would gain goes on it. It bursts over you wherever it is.` },
    live: true,
    begins: (a, r) => plates(a.es, a.e, r.shell, r.is),
    put: (a) => (a.mine.in ? "feeds" : null),
    roots: (a) => a.mine.in,
    mourns(a, r, fallen) {
      if ((fallen.enemy as string) !== r.in || a.mine.in) return;
      a.mine.in = true;
      say(a, "takesRoot", 1, "Grows into you.");
      if (yourTurn(a.es)) a.show();
    },
    fell(a, r) {
      const n = burstOf(a, r);
      if (n === 0) return;
      say(a, "bursts", n, "Bursts over you.");
      dealHit(a.es, SELF.source, null, PLAYER, n, false, [PAST]);
    },
    marks(a, r) {
      const n = burstOf(a, r);
      return [
        ...(a.mine.in ? [{ id: "inYou", name: "In you", says: "Kill it to be rid of it." }] : []),
        ...(n > 0 ? [{ id: "bursts", name: "Bursts", n, says: `Kill it now and you lose ${n} health, past Shell: it is not a hit. Each turn that is ${r.bursts} less.` }] : []),
      ];
    },
    worth: (a) => (a.mine.in ? -25 : 0),
  },
  // in: its hands are bare.
  pair: {
    words: { name: "A Stinger in each fist", says: () => "While it holds a Stinger, your hits on it do half. Kill both in one turn, or it tears the one left in half and has two again." },
    live: true,
    put: (a) => (a.mine.in ? "slaps" : null),
    takes: (a, r, n) => (others(a, r.of).length > 0 ? Math.ceil(n / 2) : n),
    mourns(a, r, fallen) {
      if ((fallen.enemy as string) !== r.of || a.mine.in || others(a, r.of).length > 0) return;
      a.mine.in = true;
      say(a, "bare", 1, "Its hands are empty.");
      if (yourTurn(a.es)) a.show();
    },
    turn: (a, r) => void (a.es.enc.turn > 1 && tears(a, r.of)),
    dusk: (a, r) => tears(a, r.of),
    marks: (a) => (a.mine.in ? [{ id: "bare", name: "Bare hands", says: "Your hits on it do full damage." }] : []),
  },
  goesWith: { words: null, mourns: (a, r) => void (a.es.enc.enemies.every((e) => r.these.includes(e.enemy)) && defeatEnemies(a.es, a.es.enc.enemies.map((e) => e.uid), "fled")) },
  // n: her hardest blow this turn; done: it is settled on whom it comes down, and that is `at`.
  scratches: {
    words: { name: "The King scratches", says: (r) => `Every third turn the leg comes down for ${r.n} on whoever strikes the hardest blow that turn.` },
    live: true,
    put: (a, r, picked) => (picked !== r.on ? null : scratched(a) === null ? r.on : "scrapes"),
    open: () => false,
    turn: (a) => void Object.assign(a.mine, { n: 0, done: false, at: null }),
    blow(a, _r, hit) { if (yourTurn(a.es)) a.mine.n = Math.max(a.mine.n, hit.amount); },
    dusk: (a) => void Object.assign(a.mine, { at: scratched(a), done: true }),
    aims: (a, r) => (shows(a.e) === r.on || shows(a.e) === "scrapes" ? (scratched(a) ?? "her") : null),
    marks(a, r) {
      const move = shows(a.e);
      if (move !== r.on && move !== "scrapes") return [];
      const to = scratched(a), e = to === null ? null : enemyByUid(a.es, to);
      return [{ id: "leg", name: e === null ? "On you" : `On the ${nameOf(a.es, e)}`, says: e === null ? `Your blow of ${a.mine.n} is the hardest.` : `Its blow of ${a.blowOf(e)} is the hardest. Yours is ${a.mine.n}.` }];
    },
  },

  // ---- before the King's door ----
  // n: moves it has made; flat: this turn's order is broken; more: times the guards have come; done: the turn is hers, so what
  // came to her by itself as it opened broke nothing; in: this turn nobody may sit there in armour. That one is broken by
  // ending the turn, so the forecast works it out, and a forecast is never told what a seed will say: it is settled as the turn starts.
  orders: {
    words: { name: "Gives orders", says: (r) => `It gives an order each turn, and each holds for two turns. Break one and the guards hit you at once: ${r.guards}, and ${r.more} more each time.` },
    live: true,
    put: (a, _r, picked) => (guardsCome(a) ? picked + WITH_GUARDS : null),
    lunges: (a) => (guardsCome(a) ? (LUNGE as string) + WITH_GUARDS : null),
    size: (a, r, _move, n, as) => (as?.flags.includes(GUARDS) ? n + r.more * a.mine.more : n + r.grows * Math.floor(a.mine.n / 4)),
    turn: (a) => void Object.assign(a.mine, { gave: gives(a), flat: false, in: inForce(a).includes(ARMOUR) }),
    begun: (a) => void (a.mine.done = true),
    plays(a, r, card) {
      if (defOf(a.es.game, a.es.run, card).type === "attack") breaks(a, r, STRIKES);
      // Asked before this card is counted.
      if (a.es.enc.turnState.played >= 3) breaks(a, r, THREE);
    },
    gained: (a, r) => breaks(a, r, WEARS),
    moulted: (a, r) => breaks(a, r, CASTS),
    dusk(a) {
      if (!a.mine.flat && guardsCome(a)) broken(a, 0);
      a.mine.done = false;
    },
    acted(a, _r, move) {
      if (!move.startsWith(LUNGE)) a.mine.n += 1;
      if (move.endsWith(WITH_GUARDS)) a.mine.more += 1;
      Object.assign(a.mine, { flat: false, in: false });
    },
    marks(a) {
      return inForce(a).map((k, i) => {
        const { name, by } = ORDERS[k]!;
        return { id: i === 0 ? "order" : "orderStill", name, says: a.mine.flat ? "Broken: the guards have come." : `${by} and you break it. ${i === 0 ? "It holds next turn too." : "It is the last turn of this one."}` };
      });
    },
  },
  // flat: it is stepping out.
  // 2026-12-23, the lead: the great hands dealt 450 to 740 in a turn, and broke two sizes in it. Each is held only till it has stepped out; it need not have struck.
  climbsOut: {
    words: { name: "Climbs out", says: (r) => (r.into === null ? "There is no size after this one." : "Break it and it climbs out a size larger, Cracked 3. As the turn ends it eats the empty one for its Shell and is Cracked no more."), more: (r) => (r.into === null ? "" : "Until it has stepped out, no hit takes it below a quarter. It gains as much Shell as is left of the empty one.") },
    put: (a) => (a.mine.flat ? "steps_out" : null),
    takes: (a, _r, n) => (isRest(a) ? 0 : n),
    floor: (a) => (a.mine.flat ? quarterOf(a.e) : null),
    marks: (a) => (a.mine.flat ? [notBelow(a, `No hit takes it below ${quarterOf(a.e)} until it has stepped out.`)] : []),
    gone(a, r, was) {
      if (was.was.hp > 0 || r.into === null || r.leaves === null) return;
      const at = a.es.enc.enemies.length, up = risesAs(a, was, r.into, "steps_out");
      up.mine.flat = true;
      breaksBy(up);
      say(up, "climbsOut", 1, "Climbs out, a size larger.");
      applyStatus(a.es, unit(up.e), "exposed", 3, SELF);
      moveEnemy(a.es, comeIn(a.es, r.leaves), at);
    },
    toCome: (a, r) => (r.into === null || r.leaves === null ? [] : [whole(a.es, r.leaves), whole(a.es, r.into), ...a.after(r.into)]),
    acted(a, _r, move) {
      if (move !== "steps_out") return;
      a.mine.flat = false;
      a.e.cursor.taken = 0;
    },
  },
  // 2026-12-23, the lead: the great hands dealt 450 to 740 in a turn, and Loy never struck. And his middle shells broke to one card before
  // he had had a turn in them: so she knows a turn before what each strikes with, and in the open she hurts it or dresses for that.
  strikesFirst: {
    words: {
      name: ({ name }) => name ?? "Strikes before it breaks",
      says: ({ deed = LOYS, whom = "it", last }) => `${last === true ? `Once the other is dead: until ${deed}` : `Until ${deed}`}, no hit takes ${whom} below a quarter.`,
      more: ({ till, last }) => (till === undefined ? "" : `${last === true ? "Only where two of them come together, and only if you had it no lower before the other died. " : ""}If you keep it from that, it can fall as soon as that turn is over.`),
    },
    // In Act 3 one card can take a foe from whole to nothing: there the sign stands from the start (a player with 834 twice, 2026-12-28).
    rests: ({ e, es }) => es.run.act < 3 && 2 * e.hp > e.maxHp,
    floor: (a, r) => (isHeld(a, r) ? quarterOf(a.e) : null),
    // The sign goes from one that has nothing to hold it: a player chose by it whom to kill first, and the other died under it (2026-12-28).
    over: (a, r) => hasShown(a, r) || (r.last === true && others(a, a.e.enemy).length === 0 && wasLower(a)),
    marks: (a, r) => (isHeld(a, r) ? [notBelow(a, `That is ${quarterOf(a.e)}.${r.till !== undefined ? "" : r.but === undefined ? " A turn in which you keep Loy from moving does not count." : " The last shell coming down on you does not count, nor does a turn in which you keep Loy from moving."}`)] : []),
  },
  empty: { words: { name: "Empty", says: () => "There is nobody in it. While it stands you cannot reach what is behind it." }, bars: () => true },
  suit: {
    words: { name: "The suit", says: () => "While the suit has Shell, you cannot reach the lords inside it. Without, you can." },
    begins: (a, r) => plates(a.es, a.e, r.shell, r.is),
    takes: (a, _r, n) => Math.min(n, a.e.block),
    open: (a) => a.e.block > 0,
    bars: (a) => a.e.block > 0,
  },
  // in: they all pull; flat: it is on its knees.
  levers: {
    words: { name: "Three levers", says: (r) => `Moult and every lord pulls at once, ${r.n} each. Next turn the suit is on its knees: only a lifted claw still falls, and each lord is Cracked 2.`, more: (r) => `They pull in place of what they were doing.${r.draws === true ? ` ${STAYS_DRAWN}` : ""}` },
    live: true,
    // The claw that was lifted last turn comes down, whoever pulls and whoever kneels.
    put: (a) => (a.drew(1) ? null : a.mine.in ? "pulls" : a.mine.flat ? "kneels" : null),
    size: (a, r, move, n) => n + (r.grows[move] ?? 0) * Math.floor((a.es.enc.turn - 1) / 4),
    moulted(a) {
      if (a.mine.in || a.mine.flat) return;
      a.mine.in = true;
      say(a, "pulls", 1, null);
      if (yourTurn(a.es)) a.show();
    },
    turn: (a) => void (a.mine.flat && applyStatus(a.es, unit(a.e), "exposed", 2, SELF)),
    acted(a, _r, move) {
      Object.assign(a.mine, { in: false, flat: a.mine.in });
      // On its knees it has not come to its next move.
      if (move === "kneels") a.e.cursor.taken -= 1;
    },
    marks: (a) => (a.mine.flat ? [{ id: "knees", name: "On its knees", says: a.drew(1) ? STAYS_DRAWN : "It makes no move this turn." }] : []),
    worth: ({ mine }) => (mine.flat ? 6 : 0),
  },
};

/** What the Sac does to whoever breaks it now: less with every turn it has been left to ripen. */
/** How many times more he strikes, for all the turns the Sac has lived. */
const moreOf = (a: At, r: { readonly every: number }): number => Math.floor((a.es.enc.turn - 1) / r.every);
const burstOf = (a: At, r: { readonly bursts: number; readonly ripe: number }): number => r.bursts * Math.max(0, r.ripe - a.es.enc.turn);
const first = (a: At, of: string): EnemyState | null => others(a, of)[0] ?? null;

export const KING_DEEDS = {
  loads: {
    says: (n) => `${n} in the claw`,
    now: (a, n) => inClaw(a, n) + asShot(leftOf(a, a.s.cast)),
    does(a, now) {
      const { cast } = a.s;
      // Said, or a turn in which no old shell lies there is shown as one in which it does nothing.
      say(a, "loads", now, null);
      if (cast <= 0) return;
      a.mine.more += asShot(cast);
      a.s.cast = 0;
      say(a, "takesCast", cast, "It loads your old shell.");
    },
  },
  trims: {
    says: () => "takes a limb off you",
    does(a) {
      a.mine.n += 1;
      say(a, "trims", 1, "Takes a limb.");
      pushEffect(a.es, [{ op: "mech", id: MOULT, ev: "limb", n: 1 }], SELF, null);
    },
  },
  sews: {
    says: () => "sews your back shut",
    does(a) { Object.assign(a.mine, { in: true, done: true }); say(a, "sews", 1, "Sews your back shut."); },
  },
  mends: { says: (n) => `heals ${n}`, does(a, now) { healEnemy(a.es, a.e.uid, now); say(a, "mends", now, null); } },
  waves: {
    says: (n) => `gains ${n} health`,
    does(a, now) { a.e.maxHp += now; healEnemy(a.es, a.e.uid, now); say(a, "waves", now, null); },
  },
  stands: { says: () => "keeps the door" },
  still: { says: () => "does nothing" },
  // What it has just climbed out of, and stands behind.
  eats: {
    says: (n) => (n > 0 ? `eats the empty one: ${n} Shell, and it is no longer Cracked` : "does nothing"),
    now: (a) => empties(a).reduce((n, e) => n + e.hp, 0),
    does(a, now) {
      if (now === 0) return say(a, "still", 0, null);
      say(a, "eatsShell", now, "Eats the empty one.");
      defeatEnemies(a.es, empties(a).map((e) => e.uid), "fled");
      plates(a.es, a.e, now, "climbsOut");
      changeStacks(a.es, unit(a.e), "exposed", -a.e.statuses.exposed);
    },
  },
  coming: { says: (n) => `${n} next turn, on whoever hits hardest` },
  fans: { says: (n) => `the Sac gains ${n} Shell`, does(a, now) { const sac = first(a, "sac"); if (sac !== null) addBlock(a.es, unit(sac), now); say(a, "fans", now, null); } },
  pours: { says: (n) => `${n} of your Shell is gone`, now: (a, n) => Math.min(n, a.es.enc.player.block), does(a, now) { loseBlock(a.es, PLAYER, now); say(a, "pours", now, null); } },
  scrapes: {
    says: (n) => `${n} on one of them`,
    does(a, now) {
      const to = a.mine.at === null ? null : enemyByUid(a.es, a.mine.at);
      if (to === null) return say(a, "scrapes", 0, "It finds nobody.");
      say(a, "scrapes", now, `The leg comes down on the ${nameOf(a.es, to)}.`);
      dealHit(a.es, { src: "enemy", enemy: a.e.uid }, unit(a.e), unit(to), now, false);
    },
  },
  cutsOther: {
    says: (n) => `cuts the worst hurt: ${n}, past Shell`,
    does(a, now) {
      const to = a.mine.at === null ? null : enemyByUid(a.es, a.mine.at);
      if (to === null) return say(a, "cutsOther", 0, "It finds nobody.");
      // None it stands with wears any Shell.
      say(a, "cutsOther", now, `The hatchet comes down on the ${nameOf(a.es, to)}.`);
      dealHit(a.es, { src: "enemy", enemy: a.e.uid }, unit(a.e), unit(to), now, false);
    },
  },
  visor: { says: (n) => `the suit gains ${n} Shell`, does(a, now) { const suit = first(a, "king_at_nineteen"); if (suit !== null) addBlock(a.es, unit(suit), now); say(a, "visor", now, null); } },
} satisfies Record<string, DeedOf>;
