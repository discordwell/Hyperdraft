// A promise: a card says what it does, and does what it says. Each card of the game, played and coupled, printed and better,
// has its own words read by a table of sentences, and what the engine then changed is held to them. ahead.test.ts and
// any-train.test.ts hold the page to the engine, which share their rules; this one holds the engine to the words.
//
// The words are read on a turn with something of everything: Heat, Block, a cow, two Cinders, a carriage lost, one repeat,
// cards drawn and played, a foe going for the back carriage. A coupled card is seen in a Highball there, and as the back
// carriage is destroyed, itself or another. A sentence for later (the next turn, the foes' turn, the fires) has a fight of
// its own below. One that neither reads fails by its own text, so a new card can't come without one.

import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "../../../packages/core/src/index.ts";
import { legalAction } from "../../../packages/core/src/index.ts";
import { CARD_KEYS, CARDS, card } from "../content/keys.ts";
import type { CardKey } from "../content/keys.ts";
import { FLAGGED, RATTLED, STRENGTH } from "../content/foes.ts";
import { hit, onCar, word } from "../content/foes/rows.ts";
import { cindersLying } from "../mechanics/ash/cinders.ts";
import { actOf } from "../mechanics/train/cards.ts";
import { cardWords } from "../mechanics/train/words.ts";
import type { Held, Scene } from "./helpers/scene.ts";
import { bites, foe, hits, idle, scene } from "./helpers/scene.ts";
import { act, edit, fightOf, read, trainIn } from "./helpers/train-fixture.ts";

type Side = "played" | "coupled";
const TIERS = [0, 1] as const;

/** A side's sentences at a tier, as the player reads them. */
function sentences(key: CardKey, side: Side, tier: 0 | 1): string[] {
  const all = cardWords(TURN.game, TURN.game.content.cards[card(key)]!, tier)!;
  const [, played, coupled, both] = all.match(/(?:^|\. )(?:Play: (.*) Couple(?: for \d)?: (.*)|Play(?: for \d, or couple for \d| or couple): (.*))$/)!;
  return ((side === "played" ? played : coupled) ?? both)!.replace(/\.$/, "").replace("front and back", "front-and-back").replace("Highball now. It drops no", "Highball now, for no").replace(". Double it", ", doubled").replace("others. Each deals", "others, each for").replace(/Each carriage destroyed generates/, "Whenever a carriage is destroyed, generate").split(/\. (?=[A-Z0-9])/);
}

// ---- the turn the words are read in ----------------------------------------------------------------------------------

/** The third Brace of the hand and the second carriage are the card's places; the last carriage does nothing in a pass. */
const TURN = scene({
  cars: ["coal_shovel", "brace", "steam_hammer", "brace", "moove_over"],
  cows: { 4: 1 },
  foes: [foe([[hit(1)], [onCar(1, "car:rear")]], 900), idle(900)],
  draw: ["brace", "ratchet", "mail_car", "loose_coupling", "open_her_up", "headbutt", "cinder", "headbutt"],
}).end().play("ratchet").play("mail_car").play("loose_coupling").change({ heat: 11, block: 9, energy: 5 });
/** With Drag on the line, which holds nothing in a Highball and is gone with it. */
const DRAG = 2;

/** What there is to see of a fight, as a player counts it. */
type Seen = { heat: number; block: number; energy: number; health: number; money: number; cards: number; cinders: number; lying: number; drag: number; dealt: number[]; flags: number[]; rattles: number[]; strength: number[]; train: string[]; cows: number[]; cab: number; alight: number };
function seen(s: GameState): Seen {
  const { enc, run } = read(s, TURN.game);
  const t = trainIn(s, TURN.game);
  const cars = Object.keys(t.cars).map(Number).sort((a, b) => a - b).map((f) => t.cars[String(f)]!);
  const cinders = enc.piles.hand.filter((h) => (run.deck[h.uid]!.card as string).includes("cinder")).length;
  const status = (k: string): number[] => enc.enemies.map((e) => (e.statuses as Record<string, number>)[k] ?? 0);
  return {
    heat: t.heat, block: enc.player.block, energy: enc.player.energy, health: run.hp, money: run.gold,
    cards: enc.piles.hand.length - cinders, cinders, lying: cindersLying(read(s, TURN.game)).length, drag: t.drag,
    dealt: enc.enemies.map((e) => 900 - e.hp), flags: status(FLAGGED), rattles: status(RATTLED), strength: status(STRENGTH),
    train: cars.map((uid) => `${run.deck[uid as CardUid]!.card}${run.deck[uid as CardUid]!.tier > 0 ? "+" : ""}`), cows: cars.map((uid) => t.cows[String(uid)] ?? 0), cab: t.cab, alight: Object.keys(t.alight).length,
  };
}

// ---- the words, read -------------------------------------------------------------------------------------------------

type Car = { readonly key: CardKey; tier: 0 | 1; cows: number; acted: number; since: number; worked: number; alight: boolean };
/** The turn as the reader counts it: what is seen, and what has happened so far this turn (the numbers are `TURN`'s, counted by hand). */
type Told = Omit<Seen, "train" | "cows" | "alight"> & { cars: Car[]; it: Car[]; ran: Set<Car>; took: number; spent: number; made: number; repeats: number; lost: number; extra: number; drawn: number; played: number; burned: number; pass: { heat: Map<Car, number>; hit: Set<Car>; block: Set<Car> } };
type Me = Car | null;

function told(places: Readonly<Record<number, readonly [CardKey, 0 | 1]>>, aboard: number): Told {
  const { train, cows, alight: _, ...rest } = structuredClone({ ...seen(TURN.s), drag: DRAG });
  const cars = train.map((k, i): Car => ({ key: places[i]?.[0] ?? (k as CardKey), tier: places[i]?.[1] ?? 0, cows: cows[i]! + (places[i] === undefined ? 0 : aboard), acted: i === 0 ? 2 : 1, since: 0, worked: i === 0 ? 2 : 1, alight: false }));
  return { ...rest, cars, it: [], ran: new Set(), took: 0, spent: 2, made: 6, repeats: 1, lost: 1, extra: 3, drawn: 8, played: 3, burned: 0, pass: { heat: new Map([[cars[0]!, 6]]), hit: new Set([cars[2]!]), block: new Set([cars[1]!, cars[3]!]) } };
}

const NUMBERS: Readonly<Record<string, number>> = { a: 1, an: 1, once: 1, twice: 2, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7 };
const num = (x: string | undefined, none = 1): number => (x === undefined ? none : NUMBERS[x] ?? Number(x));
const times = (n: number, f: () => void): void => { for (let i = 0; i < n; i++) f(); };
const cowsAboard = (t: Told): number => t.cars.reduce((n, c) => n + c.cows, 0);
const near = (t: Told, me: Me, by: number): Car[] => (me === null ? [] : [t.cars[t.cars.indexOf(me) + by]].filter((c) => c !== undefined));

const WHO: Readonly<Record<string, (t: Told, me: Me) => Car[]>> = {
  "your front carriage": (t) => t.cars.slice(0, 1),
  "your two front carriages": (t) => t.cars.slice(0, 2),
  "your three front carriages": (t) => t.cars.slice(0, 3),
  "your back carriage": (t) => t.cars.slice(-1),
  "your two back carriages": (t) => t.cars.slice(-2),
  "your three back carriages": (t) => t.cars.slice(-3),
  "the carriage ahead": (t, me) => near(t, me, -1),
  "the preceding carriage": (t, me) => near(t, me, -1),
  "the carriage behind": (t, me) => near(t, me, 1),
  "the carriages on either side": (t, me) => [...near(t, me, -1), ...near(t, me, 1)],
  "every carriage": (t) => [...t.cars],
  "your train": (t) => [...t.cars],
  "every other carriage": (t, me) => t.cars.filter((c) => c !== me),
  "the others": (t, me) => t.cars.filter((c) => c !== me),
  "every carriage ahead of it": (t, me) => t.cars.slice(0, t.cars.indexOf(me!)),
  "every carriage with a cow aboard": (t) => t.cars.filter((c) => c.cows > 0),
  "every carriage that just generated heat": (t) => t.cars.filter((c) => t.pass.heat.has(c)),
  "this carriage": (_t, me) => [me!],
  "it": (t, me) => (me === null ? t.it : [me]),
  "both": (t) => t.it,
  "them": (t) => t.it,
  "the front one": (t) => t.cars.slice(0, 1),
  "the one ahead": (t) => t.it.slice(0, 1),
};
const who = (t: Told, me: Me, name: string): Car[] | null => WHO[name.toLowerCase()]?.(t, me) ?? null;

/** What a number is counted by. */
const COUNTS: Readonly<Record<string, (t: Told, me: Me) => number>> = {
  "": (t) => t.took,
  "energy spent": (t) => t.took,
  "loaded carriage": (t) => t.cars.length,
  "repeat this turn": (t) => t.repeats,
  "new repeat this turn": (t, me) => t.repeats - me!.since,
  "time it has repeated this turn": (_t, me) => me!.acted - 1,
  "time your front carriage has repeated this turn": (t) => t.cars[0]!.acted - 1,
  "time it has activated this fight": (_t, me) => me!.worked,
  "extra card drawn this turn": (t) => t.extra,
  "cards you've drawn this turn": (t) => t.drawn,
  "card you've played this turn, this one too": (t) => t.played,
  "card in your hand": (t) => t.cards + t.cinders,
  "Cinder you have": (t) => t.cinders + t.lying,
  "Cinder burned this fight": (t) => t.burned,
  // The last carriage: the first foe goes for it all turn.
  "carriage a foe is going for": () => 1,
  "time a foe has hit this fight, blocked or not": () => 1,
  "carriage that just generated Heat": (t) => t.pass.heat.size,
  "other carriage that just generated Heat": (t, me) => [...t.pass.heat.keys()].filter((c) => c !== me).length,
  "Heat your train just generated": (t) => [...t.pass.heat.values()].reduce((a, b) => a + b, 0),
  "Heat generated this turn": (t) => t.made,
  "carriage that just did damage": (t) => t.pass.hit.size,
  "carriage that just gained you Block": (t) => t.pass.block.size,
  "carriage that can gain you Block": (t) => t.cars.filter((c) => sentences(c.key, "coupled", c.tier).some((x) => /gain \d+ Block/i.test(x))).length,
  "carriage destroyed this fight": (t) => t.lost,
  "carriage with a cow aboard": (t) => t.cars.filter((c) => c.cows > 0).length,
  "cow aboard": cowsAboard,
  "cow aboard your train": cowsAboard,
  "cow aboard this carriage": (_t, me) => me!.cows,
  "health you have": (t) => t.health,
  "money you have": (t) => t.money,
};
const IFS: Readonly<Record<string, (t: Told, me: Me) => boolean>> = {
  // Six places, four of them loaded.
  "if every carriage is loaded": () => false,
  "if a foe is going for a carriage": () => true,
  "to a foe that is going for one of your carriages": () => true,
  "to a Flagged foe": (t) => t.flags[0]! > 0,
  "if you've spent Heat this turn": (t) => t.spent > 0,
  "if you've drawn an extra card this turn": (t) => t.extra > 0,
  "if a carriage has repeated this turn": (t) => t.repeats > 0,
  "if a carriage was destroyed since your last turn": (t) => t.lost > 0,
  "if the carriage ahead just generated Heat": (t, me) => near(t, me, -1).some((c) => t.pass.heat.has(c)),
  "if this is your back carriage": (t, me) => t.cars.at(-1) === me,
};

/** Whom a "whenever" hears: the words of what happens, by who hears it and whose doing it is. */
const HEARD: Readonly<Record<string, (me: Car, by: Me) => boolean>> = {
  "you spend Heat": () => true,
  "you play a card": () => true,
  "you draw an extra card": () => true,
  "a carriage repeats": () => true,
  "a carriage deals damage": () => true,
  "the carriage ahead hits a foe": () => true,
  "a Cinder burns": () => true,
  "you shuffle": () => true,
  "a cow climbs aboard another carriage": (me, by) => me !== by,
  "a carriage is destroyed": () => true,
  "another carriage is destroyed": (me, by) => me !== by,
  "this carriage is destroyed": (me, by) => me === by,
  "it's destroyed": (me, by) => me === by,
  "your train activates twice in a turn": () => true,
};
function happens(t: Told, what: string, by: Me, from: readonly Car[] = t.cars): void {
  for (const c of [...from])
    for (const x of sentences(c.key, "coupled", c.tier)) {
      const m = HEARS.exec(x);
      if (m !== null && m[1] === what && HEARD[what]!(c, by) && !isLater(x)) reads(t, m[2]!, c, by);
    }
}

/** Whether a carriage's words have a sentence, and the number one of the train's gives, 1 where none has it. */
const holds = (c: Car, x: RegExp): boolean => sentences(c.key, "coupled", c.tier).some((w) => x.test(w));
const said = (t: Told, none: number, x: RegExp): number => Math.max(none, ...t.cars.flatMap((c) => sentences(c.key, "coupled", c.tier).flatMap((w) => { const m = x.exec(w); return m === null ? [] : [num(m[1])]; })));

const deals = (t: Told, me: Me, n: number, all: boolean): void => {
  // Flagged, a foe takes half again as much.
  t.dealt = t.dealt.map((d, i) => (all || i === 0 ? d + (t.flags[i]! > 0 ? Math.floor(n * 1.5) : n) : d));
  if (n > 0 && me !== null) {
    t.pass.hit.add(me);
    for (const c of t.cars) if (near(t, c, -1)[0] === me) happens(t, "the carriage ahead hits a foe", me, [c]);
    happens(t, "a carriage deals damage", me);
  }
};
/** Each number of a kind of word, done. */
const GIVES: Readonly<Record<string, (t: Told, n: number, me: Me, all: boolean) => void>> = {
  damage: (t, n, me, all) => deals(t, me, n, all),
  Block: (t, n, me) => {
    t.block += n + (n > 0 ? said(t, 0, /^Whenever you gain Block, gain (\d+) more$/) : 0);
    if (me !== null) t.pass.block.add(me);
  },
  Heat: (t, k, me) => {
    const n = k * (me === null ? 1 : said(t, 1, /^Your carriages generate (.+?)(?: times)? as much Heat$/));
    t.heat += n;
    t.made += n;
    if (me !== null && n > 0) t.pass.heat.set(me, (t.pass.heat.get(me) ?? 0) + n);
  },
  card: (t, n) => times(n, () => { t.cards++; t.drawn++; t.extra++; happens(t, "you draw an extra card", null); }),
  energy: (t, n) => void (t.energy += n),
  health: (t, n) => void (t.health -= n),
};
const spends = (t: Told, n: number, me: Me): void => {
  t.took = n;
  t.heat -= n;
  t.spent += n;
  if (n > 0) happens(t, "you spend Heat", me);
};
/** The hand's go first, and then the discard pile's. */
const burns = (t: Told, n: number, me: Me): void => {
  const held = Math.min(n, t.cinders);
  t.cinders -= held;
  t.lying -= n - held;
  t.took = n;
  times(n, () => { t.burned++; happens(t, "a Cinder burns", me); });
};
const climbs = (t: Told, n: number, on: Car): void => times(n, () => { on.cows++; happens(t, "a cow climbs aboard another carriage", on); });
function activates(t: Told, c: Car): void {
  if (!t.cars.includes(c)) return;
  t.ran.add(c);
  c.acted++;
  c.worked++;
  if (c.acted > 1) t.repeats++;
  t.pass.heat.delete(c);
  t.pass.hit.delete(c);
  t.pass.block.delete(c);
  for (const x of sentences(c.key, "coupled", c.tier)) if (HEARD[HEARS.exec(x)?.[1] ?? ""] === undefined) reads(t, x, c);
  c.since = t.repeats;
  if (c.acted > 1) happens(t, "a carriage repeats", c);
}
/** A carriage off the train, its cows on the next one, or in the cab where there is none. */
function leaves(t: Told, c: Car, first: () => void = () => {}): void {
  const after = [...near(t, c, 1), ...near(t, c, -1)];
  t.cars = t.cars.filter((x) => x !== c);
  first();
  const next = after.find((x) => t.cars.includes(x));
  if (next === undefined) t.cab += c.cows;
  else climbs(t, c.cows, next);
}
/** Whether it is destroyed: Cowlossus isn't. */
function destroys(t: Told, c: Car): boolean {
  if (holds(c, /^It isn't destroyed until /)) return false;
  leaves(t, c, () => {
    t.lost++;
    for (const what of ["this carriage is destroyed", "it's destroyed", "a carriage is destroyed"]) happens(t, what, c, [c]);
  });
  for (const what of ["a carriage is destroyed", "another carriage is destroyed"]) happens(t, what, c, t.cars.filter((x) => x !== c));
  return true;
}
function highballs(t: Told, cinders = true): void {
  const passes = said(t, 1, /^Your Highballs activate your train (.+?)(?: times)?, not once$/);
  t.drag = 0;
  t.ran = new Set();
  times(passes, () => {
    t.pass = { heat: new Map(), hit: new Set(), block: new Set() };
    // By their places: one that has moved ahead of the carriage at work has no turn of its own, and none has two.
    const had = new Set<Car>();
    for (let i = 0; i < t.cars.length; ) {
      const c = t.cars[i]!;
      if (had.has(c)) { i++; continue; }
      had.add(c);
      if (near(t, c, -1).some((x) => holds(x, /^The carriage behind sits out$/))) { i++; continue; }
      // Alight, it activates twice.
      times(c.alight ? 2 : 1, () => activates(t, c));
      if (t.cars.includes(c)) i = t.cars.indexOf(c) + 1;
    }
    happens(t, "your train activates twice in a turn", null);
  });
  // A Cinder for each carriage that ran.
  if (cinders) t.lying += t.ran.size;
}

function swaps(t: Told, a: number, b: number): void {
  t.it = [t.cars[b]!, t.cars[a]!];
  [t.cars[a], t.cars[b]] = t.it as [Car, Car];
}

type Row = readonly [RegExp, (t: Told, m: RegExpExecArray, me: Me, by: Me) => void | false];
const N = "(a|an|\\d+)";
const ROWS: readonly Row[] = [
  [/^(.+ for each); without one, (.+)$/i, (t, m, me) => reads(t, m[t.took > 0 ? 1 : 2]!, me)],
  // One thing given, by a number: "Deal 5 damage, plus 4 for each repeat this turn", "Gain 8 Block; 16 if ...".
  [new RegExp(`^(?:deals?|gain|generates?|draw|lose) ${N} (?:more )?(damage|Block|Heat|cards?|energy|health)( to every foe)?(?:, plus (\\d+) for each ?(.*)| for (?:each ?|every (?=other))(.*)| for every (\\d+) (.*)|; (\\d+) (.*)|, doubled for each (.*)|,? (twice|\\w+ times)(?: (if .*))?|)$`, "i"), (t, m, me) => {
    const [, n0, what, all, plus, plusFor, each, every, everyOf, other, when, doubled, again, againIf] = m;
    // A cow aboard adds 1 to each number of damage or Block her carriage prints.
    const aboard = /damage|Block/.test(what!) ? (me?.cows ?? 0) : 0;
    const n = num(n0) + aboard;
    if ([plusFor, each, everyOf].some((x) => x !== undefined && COUNTS[x] === undefined)) return false;
    const of = (name: string): number => COUNTS[name]!(t, me);
    const give = (k: number): void => GIVES[what!.replace(/^cards$/, "card")]!(t, k, me, all !== undefined);
    if (plus !== undefined) give(n + (num(plus) + aboard) * of(plusFor!));
    // Stock Pen's is one number, however many carriages make it up.
    else if (each === "carriage with a cow aboard") give((n - aboard) * of(each) + aboard);
    else if (each !== undefined) give(n * of(each));
    else if (every !== undefined) give(n * Math.floor(of(everyOf!) / num(every)));
    else if (other !== undefined) give(IFS[when!]!(t, me) ? num(other) + aboard : n);
    else if (doubled !== undefined) give(n * 2 ** of(doubled));
    else return times(again === undefined || (againIf !== undefined && !IFS[againIf]!(t, me)) ? 1 : num(again.split(" ")[0]), () => give(n));
  }],
  [/^deal damage equal to (|half of |one and a half times )your Block$/i, (t, m, me) => deals(t, me, Math.floor(t.block * { "": 1, "half of ": 0.5, "one and a half times ": 1.5 }[m[1]!]!) + (me?.cows ?? 0), false)],
  // Paid for: with it, or without.
  [/^spend (\d+) Heat to (.+?)(?:; without it, (.+))?$/i, (t, m, me) => {
    if (t.heat >= num(m[1])) { spends(t, num(m[1]), me); reads(t, m[2]!, me); } else if (m[3] !== undefined) reads(t, m[3], me);
  }],
  [/^spend (all|half) your Heat$/i, (t, m, me) => spends(t, m[1] === "all" ? t.heat : Math.floor(t.heat / 2), me)],
  [/^spend your Heat, up to (\d+)$/i, (t, m, me) => spends(t, Math.min(t.heat, num(m[1])), me)],
  [/^spend all your energy$/i, (t) => { t.took = t.energy; t.energy = 0; }],
  [/^if you have (\d+) Heat or more, spend it all and (.+)$/i, (t, m, me) => { if (t.heat >= num(m[1])) { spends(t, t.heat, me); reads(t, m[2]!, me); } }],
  [/^burn a Cinder to (.+?)(?:; without one, (.+))?$/i, (t, m, me) => {
    if (t.cinders + t.lying > 0) { burns(t, 1, me); reads(t, m[1]!, me); } else if (m[2] !== undefined) reads(t, m[2], me);
  }],
  [/^burn (?:every Cinder|all) you have$/i, (t, _m, me) => burns(t, t.cinders + t.lying, me)],
  [/^each(?: deals| for) (\d+) damage to every foe$/i, (t, m, me) => times(t.took, () => deals(t, me, num(m[1]) + (me?.cows ?? 0), true))],
  [/^lose (all|half) your Block$/i, (t, m) => { t.took = m[1] === "all" ? t.block : Math.floor(t.block / 2); t.block -= t.took; }],
  [/^pay (\d+) money to (.+)$/i, (t, m, me) => { t.money -= num(m[1]); reads(t, m[2]!, me); }],
  [/^destroy your back carriage to (.+)$/i, (t, m, me) => { if (destroys(t, t.cars.at(-1)!)) reads(t, m[1]!.replace(/ (\d+) more$/, " $1 damage"), me); }],
  [/^destroy (.+)$/i, (t, m, me) => { const cs = who(t, me, m[1]!); if (cs === null) return false; t.took = cs.filter((c) => destroys(t, c)).length; return; }],
  [/^if you do, (.+)$/i, (t, m, me) => { if (t.took > 0) reads(t, m[1]!, me); }],
  [/^each carriage destroyed since last turn generates (\d+) Heat$/i, (t, m, me) => GIVES["Heat"]!(t, t.lost * num(m[1]), me, false)],
  // The hand.
  [/^(.+)(?: now and \d+ more next turn|, and keep it next turn)$/i, (t, m, me) => reads(t, m[1]!, me)],
  [/^gain (\d+) energy and (\d+) Block for each$/i, (t, m, me) => { t.energy += t.took * num(m[1]); GIVES["Block"]!(t, t.took * num(m[2]), me, false); }],
  [/^(half|two thirds) of it comes back, rounded up$/i, (t, m) => void (t.heat += Math.ceil(t.took * (m[1] === "half" ? 1 / 2 : 2 / 3)))],
  [/^draw until you hold (\d+) cards$/i, (t, m, me) => GIVES["card"]!(t, Math.max(0, num(m[1]) - t.cards - t.cinders), me, false)],
  [/^discard your hand$/i, (t) => { t.took = t.cards + t.cinders; t.lying += t.cinders; t.cards = t.cinders = 0; }],
  [/^draw that many cards and (\d+) more$/i, (t, m, me) => GIVES["card"]!(t, t.took + num(m[1]), me, false)],
  [/^if you hold a Cinder, discard it and (.+)$/i, (t, m, me) => { if (t.cinders > 0) { t.cinders--; t.lying++; reads(t, m[1]!, me); } }],
  [/^shuffle your discard pile into your draw pile$/i, (t) => happens(t, "you shuffle", null)],
  [/^put (a copy|\d+ copies) of your front carriage's card in your hand$/i, (t, m) => void (t.cards += m[1] === "a copy" ? 1 : num(m[1]!.split(" ")[0]))],
  // Heat, Cinders, cows.
  [/^(double|triple) your (Heat|Block)$/i, (t, m) => { const k = m[2] === "Heat" ? "heat" : "block"; t[k] *= m[1]!.toLowerCase() === "double" ? 2 : 3; }],
  [/^gain back (all|twice) the Heat you've spent this turn$/i, (t, m) => void (t.heat += t.spent * (m[1] === "all" ? 1 : 2))],
  [/^generate (\d+) Heat, plus (twice )?what your train just generated$/i, (t, m, me) => GIVES["Heat"]!(t, num(m[1]) + COUNTS["Heat your train just generated"]!(t, me) * (m[2] === undefined ? 1 : 2), me, false)],
  [/^put (\d+) Cinders? (in your hand|in your discard pile)$/i, (t, m) => void (t[m[2] === "in your hand" ? "cinders" : "lying"] += num(m[1]))],
  [new RegExp(`^put ${N} cows? aboard (?:each of )?(.+)$`, "i"), (t, m, me) => { for (const c of who(t, me, m[2]!)!) climbs(t, num(m[1]), c); }],
  [new RegExp(`^${N} cows? climbs? aboard(?: (this carriage|it))?$`, "i"), (t, m, me, by) => climbs(t, num(m[1]), m[2] === "it" ? by! : me!)],
  [new RegExp(`^then ${N} cow climbs aboard this carriage$`, "i"), (t, m, me) => climbs(t, num(m[1]), me!)],
  [/^every cow climbs aboard (this carriage|your front carriage)$/i, (t, m, me) => { const on = who(t, me, m[1]!)![0]!; const all = cowsAboard(t) - on.cows + t.cab; for (const c of t.cars) if (c !== on) c.cows = 0; t.cab = 0; climbs(t, all, on); t.it = [on]; }],
  [/^the cows go back to the cab$/i, (t) => { t.cab += cowsAboard(t); for (const c of t.cars) c.cows = 0; }],
  [/^each carriage gains (a|\d+) cows? for every cow aboard it$/i, (t, m) => { for (const [c, n] of t.cars.map((x) => [x, x.cows] as const)) climbs(t, n * num(m[1]), c); }],
  [/^the carriage ahead gains a cow for (every two cows|each cow) aboard it, and at least one$/i, (t, m, me) => { for (const c of near(t, me, -1)) climbs(t, Math.max(1, Math.floor(c.cows / (m[1] === "each cow" ? 1 : 2))), c); }],
  // What a foe is marked with.
  [/^(flag|rattle) (a foe|the foe|every foe|them|the foe your train aims at) for (\d+) turns?$/i, (t, m) => { const k = m[1]!.toLowerCase() === "flag" ? "flags" : "rattles"; t[k] = t[k].map((n, i) => (/every|them/.test(m[2]!) || i === 0 ? n + num(m[3]) : n)); }],
  [/^every foe gains (\d+) Strength$/i, (t, m) => void (t.strength = t.strength.map((n) => n + num(m[1])))],
  // The train.
  [/^swap your front-and-back carriages$/i, (t) => swaps(t, 0, t.cars.length - 1)],
  [/^swap two carriages$/i, (t, _m, me) => swaps(t, t.cars.indexOf(me!) - 1, t.cars.indexOf(me!) + 1)],
  [/^highball once, plus once for each energy spent$/i, (t) => times(1 + t.took, () => highballs(t))],
  [/^put out every fire on your train$/i, (t) => { for (const c of t.cars) c.alight = false; }],
  [/^clear (your|\d+) Drag$/i, (t, m) => void (t.drag = m[1] === "your" ? 0 : Math.max(0, t.drag - num(m[1])))],
  [/^uncouple (.+) to your hand$/i, (t, m, me) => { const cs = who(t, me, m[1]!)!; for (const c of cs) { leaves(t, c); t.cards++; } t.took = cs.length; t.it = cs; }],
  [/^gain energy equal to its cost(?: and (\d+) more)?$/i, (t, m) => void (t.energy += t.it.reduce((n, c) => n + CARDS[c.key].cost[c.tier], num(m[1], 0)))],
  // Behind the last carriage two places are empty.
  [/^this card then stands on your train as a dead carriage$/i, (t) => void t.cars.push(...t.it)],
  [/^upgrade (.+) for this fight$/i, (t, m, me) => { t.it = who(t, me, m[1]!)!; for (const c of t.it) c.tier = 1; }],
  [/^highball now(, for no Cinders)?$/i, (t, m) => highballs(t, m[1] === undefined)],
  [/^(the front one|the one ahead) again$/i, (t, m, me) => { for (const c of who(t, me, m[1]!)!) activates(t, c); }],
  [/^that one does its Play line(?: (twice))?$/i, (t, m, _me, by) => times(num(m[1]), () => { for (const x of sentences(by!.key, "played", by!.tier)) reads(t, x, null); })],
  [/^(?:activate (.+?)|(.+?) activates?)(?: again)?(?: (twice))?(?: more)?$/i, (t, m, me) => { const cs = who(t, me, (m[1] ?? m[2])!); if (cs === null) return false; for (const c of cs) times(num(m[3]), () => activates(t, c)); return; }],
  [/^set (.+) alight$/i, (t, m, me) => { for (const c of who(t, me, m[1]!)!) c.alight = true; }],
];
class Unread extends Error {}
/** What holds while its carriage rides: `holds` and `said` ask for each where it counts. */
const STANDS = [/^The carriage behind sits out$/, /^Your Highballs activate your train /, /^Your carriages generate .+ as much Heat$/, /^It isn't destroyed until /, /^Whenever you gain Block, /];
/** A "whenever" of a carriage's: heard as it happens, and not done in its turn. */
const HEARS = /^(?:Whenever|When|Each time) (.+?), (.+)$/;

const isLater = (x: string): boolean => LATER.some(([re]) => re.test(x));

/** Does what a sentence says, or each of the things it joins. */
function reads(t: Told, x: string, me: Me, by: Me = null): void {
  for (const [re, does] of ROWS) {
    const m = re.exec(x);
    if (m !== null && does(t, m, me, by) !== false) return;
  }
  if (isLater(x) || STANDS.some((re) => re.test(x))) return;
  const parts = x.split(/, and |, then | and |, /);
  if (parts.length === 1) throw new Unread(x);
  for (const p of parts) reads(t, p, me, by);
}
/** The card of the hand played: paid for, counted, and its words done. */
function plays(t: Told, key: CardKey, tier: 0 | 1): void {
  t.energy -= CARDS[key].cost[tier];
  t.cards--;
  t.played++;
  t.it = [{ key, tier, cows: 0, acted: 0, since: 0, worked: 0, alight: false }];
  for (const x of sentences(key, "played", tier)) reads(t, x, null);
  happens(t, "you play a card", null);
}
const asSeen = ({ cars, it: _k, ran: _l, took: _a, spent: _b, made: _c, repeats: _d, lost: _e, extra: _f, drawn: _g, played: _h, burned: _i, pass: _j, ...rest }: Told): Seen => ({ ...rest, train: cars.map((c) => `${c.key}${c.tier > 0 ? "+" : ""}`), cows: cars.map((c) => c.cows), alight: cars.filter((c) => c.alight).length });

/** The turn with the card in a place of it: held, or on a carriage. */
const HELD = read(TURN.s, TURN.game).enc.piles.hand[0]!.uid;
function withCard(s: GameState, place: "hand" | number, key: CardKey, tier: 0 | 1, cows = 0): GameState {
  return edit(s, (es, t) => {
    const uid = place === "hand" ? HELD : (t.cars[String(place)] as CardUid);
    es.run.deck[uid] = { ...es.run.deck[uid]!, card: card(key), tier };
    if (cows > 0) t.cows[String(uid)] = cows;
    t.drag = DRAG;
  }, TURN.game);
}

// ---- the sentences for later -----------------------------------------------------------------------------------------

/** A card as a scene names it, and which side of it says the sentence. */
type Says = { readonly k: Held; readonly side: Side; readonly m: RegExpExecArray };
const B = "brace";
const FAR = 200;
const HAND = 5;
const dealt = (s: Scene, i = 0): number => FAR - s.foes[i]!;
const many = (n: number, k: Held): Held[] => Array.from({ length: n }, () => k);
/** The fight with the card played, or coupled at the back of these carriages: the same set-up for a sentence that both sides say. */
const has = ({ k, side }: Says, o: Parameters<typeof scene>[0] = {}): Scene => (side === "coupled" ? scene({ flatcars: 8, ...o, cars: [...(o.cars ?? []), k] }) : scene({ flatcars: 8, ...o, hand: [k, ...(o.hand ?? [])] }).play(k));

/** Each sentence that speaks of later: a fight that shows it, run for every card and tier that says it. */
const LATER: readonly (readonly [RegExp, (x: Says) => void, "alone"?])[] = [
  [/^Take 1 damage for every (\d+) Heat remaining at end of turn$/, ({ k, m }) => {
    const s = scene({ hand: [k], heat: 10 }).play(k);
    expect(s.health - s.end().health).toBe(Math.floor(s.heat / num(m[1])));
  }],
  // The next turn.
  [/^Draw (\d+) more card next turn$|^Draw \d+ cards now and (\d+) more next turn$/, (x) => expect(has(x).end().hand).toHaveLength(HAND + num(x.m[1] ?? x.m[2]))],
  [/^Gain \d+ Block now and (\d+) more next turn$/, (x) => expect(has(x).end().block).toBe(num(x.m[1]))],
  [/^If you still have any as your (?:next )?turn starts, draw (a|\d+) cards?$/, (x) => {
    const [left, none] = [idle(), hits(40)].map((f) => (x.side === "played" ? has(x, { foes: [f] }).end() : has(x, { foes: [f] }).end().end()));
    expect([left!.hand.length, none!.hand.length]).toEqual([HAND + num(x.m[1]), HAND]);
  }],
  [/^Each Block you still have as your turn starts becomes (\d+) Heat$/, (x) => expect(has(x, { block: 10 }).end().heat).toBe(10 * num(x.m[1]))],
  [/^You keep your Block between turns$|keep it next turn$/, (x) => {
    const s = has(x, { block: 10 });
    expect([s.end().block >= s.block, scene({ block: 10 }).end().block]).toEqual([true, 0]);
  }],
  [/^You keep your hand at the end of /, (x) => {
    const s = has(x, { hand: [B, B] });
    expect(s.end().hand.length).toBe(Math.min(10, s.hand.length + HAND));
  }],
  [/^Gain 1 more energy next turn for every 3 cards you've drawn this turn$/, ({ k }) => {
    const [had, s] = [scene({ draw: [k] }).end(), scene({ draw: [k] }).end().play(k)];
    expect(s.end().energy).toBe(scene({}).end().energy + Math.floor((had.hand.length + s.hand.length - (had.hand.length - 1)) / 3));
  }, "alone"],
  // 27 December, "you have to earn it": what gives energy and a card back is had once a fight, or costs a place on the train.
  [/^This card is then gone for the rest of the fight$/, ({ k }) => {
    const after = [1, 2, 3].reduce<Scene[]>((all) => [...all, all.at(-1)!.end()], [scene({ hand: [k] }).play(k)]);
    expect(after.flatMap((s) => [...s.hand, ...s.discard])).not.toContain(k);
  }],
  [/^You keep your energy between turns$/, (x) => expect(has(x, { energy: 2 }).end().energy).toBe(2 + scene({}).end().energy)],
  [/^Each turn, get back the last (\d+) cards you played the turn before$/, (x) => expect(has(x, { hand: many(num(x.m[1]) + 1, B) }).play(B).play(B).play(B).end().hand).toHaveLength(HAND + num(x.m[1]))],
  [/^This turn, the next card you play that costs energy comes back/, (x) => expect(has(x, { hand: ["headbutt"] }).play("headbutt").hand).toEqual(["headbutt"])],
  [/^Your train doesn't activate as your next turn starts$/, (x) => {
    const s = has(x, { cars: ["headbutt"] }).end();
    expect([dealt(s), dealt(s.end()) > 0]).toEqual([0, true]);
  }],
  [/^(Next turn draw no hand, and|Each turn) your train activates (\w+) times$/, (x) => {
    const s = has(x, { cars: ["headbutt"] }).end();
    expect([dealt(s), x.side === "played" ? s.hand.length : 0]).toEqual([num(x.m[2]) * HIT, 0]);
  }],
  [/^You draw a hand only after a Highball$/, (x) => expect([has(x).end().hand.length, has(x).end({ lever: "highball" }).hand.length]).toEqual([0, HAND])],
  [/^For the rest of this fight, whenever you gain Block, gain (\d+) more$/, (x) => expect(has(x, { hand: [B] }).play(B).block).toBe(scene({ hand: [B] }).play(B).block + num(x.m[1]))],
  // As the turn ends.
  [/^At the end of your turn, the carriage ahead activates(?: (twice))?$/, (x) => expect(dealt(has(x, { cars: ["headbutt"] }).end())).toBe(HIT * (num(x.m[1]) + 1))],
  [/^At the end of your turn, each energy you have left draws you (\d+) cards next turn$/, (x) => expect(has(x, { energy: 2 }).end().hand).toHaveLength(Math.min(10, HAND + 2 * num(x.m[1])))],
  [/^(?:For (two|three) turns, )?every carriage activates as your turn ends(?:, unless you've played (a|two) cards?)?$/i, (x) => {
    const s = has(x, { cars: ["headbutt"], hand: many(2, B) });
    // Its own two activations: as the turn ends, and as the next one opens.
    expect(dealt(s.end())).toBe(2 * HIT);
    if (x.m[2] !== undefined) expect(dealt((x.m[2] === "a" ? s : s.play(B)).play(B).end())).toBe(HIT);
    else expect(dealt(many(num(x.m[1]) + 1, B).reduce((now) => now.end(), s))).toBe(HIT * (2 * num(x.m[1]) + 1));
  }],
  [/^If your train activates twice this turn, draw (\d+) more$/, (x) => {
    // Each turn opens with one, and the Highball is the second.
    const s = has(x, { hand: ["open_her_up"] });
    expect(s.play("open_her_up").hand.length - s.hand.length).toBe(num(x.m[1]) - 1);
  }],
  // The first so many of a turn.
  [/^The first (card|two cards) you play each turn activates? this carriage/, (x) => {
    const s = has(x, { hand: many(3, B) });
    expect(dealt(s.play(B).play(B).play(B)) - dealt(s)).toBe((x.m[1] === "card" ? 1 : 2) * (dealt(s.end())));
  }],
  [/^The first repeat each turn gives you 1 energy(?: and draws you a card)?$/, (x) => {
    const s = has(x, { draw: ["open_her_up", "open_her_up"] }).end();
    const once = s.play("open_her_up");
    expect([once.energy, once.play("open_her_up").energy]).toEqual([s.energy, s.energy - 1]);
  }],
  [/^Every (second|third) card you play in a turn, gain (\d+) Block$/, (x) => {
    const n = x.m[1] === "second" ? 2 : 3;
    const after = many(2 * n, "headbutt").reduce<Scene[]>((all, k) => [...all, all.at(-1)!.play(k)], [has(x, { hand: many(2 * n, "headbutt") })]);
    expect(after.map((s) => s.block)).toEqual(after.map((_, i) => Math.floor(i / n) * num(x.m[2])));
  }, "alone"],
  [/^The first two Cinders to burn each turn give you 1 energy each$/, (x) => {
    const s = has(x, { hand: ["ash_hopper", "cinder", "cinder", "cinder"] });
    expect(s.play("ash_hopper").energy).toBe(s.energy - 1 + 2);
  }],
  [/^Whenever you draw your third(?: or ninth)? card this turn, gain 1 energy$/, (x) => expect(has(x).end().energy).toBe(scene({}).end().energy + 1), "alone"],
  [/^Whenever you draw a Cinder, draw (a|\d+) cards?$/, (x) => expect(has(x, { hand: ["mail_car"], draw: ["cinder"] }).play("mail_car").hand).toHaveLength(3 + num(x.m[1]))],
  // What a card costs, and to couple.
  [/^The next card you play this turn costs 1 less$/, (x) => {
    const s = has(x, { hand: [B, B] });
    expect([s.play(B).energy, s.play(B).play(B).energy]).toEqual([s.energy, s.energy - 1]);
  }],
  [/^(?:Coupling a card costs nothing for the rest of this turn|The (?:first|next) (card|two cards|three cards) you couple (?:this|each) turn costs? nothing)$/, (x) => {
    const free = x.m[1] === undefined ? 4 : num(x.m[1].split(" ")[0], 1) || 1;
    const s = has(x, { hand: many(4, B) });
    const laid = [1, 2, 3, 4].reduce((now, f) => now.lay(B, f + 1), s);
    expect(s.energy - laid.energy).toBe(4 - free);
  }],
  [/^You can play cards you can't pay for$|^Lose (\d+) health for each energy you're short$/, (x) => {
    const s = has(x, { hand: ["well_done"], energy: 1 });
    const paid = s.play("well_done");
    expect([paid.energy, s.health > paid.health, x.m[1] === undefined || s.health - paid.health === num(x.m[1])]).toEqual([0, true, true]);
  }],
  // Coupling.
  [/^Deal (\d+) damage, and again for each card coupled this turn$/, ({ k, m }) => expect(dealt(scene({ hand: [k, B, B], flatcars: 8 }).lay(B, 1).lay(B, 2).play(k))).toBe(3 * num(m[1])), "alone"],
  [/^Whenever you couple another card, this carriage activates again$/, (x) => expect(dealt(has(x, { hand: [B] }).end({ lay: { 2: B } }))).toBe(2 * dealt(has(x).end()))],
  [/^Whenever you couple a card, draw (a|\d+) cards?$/, (x) => expect(has(x, { hand: [B] }).end({ lay: { 2: B } }).hand).toHaveLength(HAND + num(x.m[1]))],
  [/^(?:The next (card|two cards) you couple this turn|Each card you couple) do(?:es)? (?:its|their) Play lines? too$/, (x) => {
    const s = has(x, { hand: many(3, "headbutt") });
    const [one, two, three] = [1, 2, 3].map((n) => dealt([1, 2, 3].slice(0, n).reduce((now, f) => now.lay("headbutt", f + 1), s).end()) - 2 * n * HIT) as [number, number, number];
    expect([one, two, three]).toEqual([1, 2, 3].map((n) => PLAYED * Math.min(n, x.m[1] === undefined ? 9 : x.m[1] === "card" ? 1 : 2)));
  }],
  [/^Cards you couple activate (three|four) times as that turn ends$/, (x) => expect(dealt(has(x, { hand: ["headbutt"] }).end({ lay: { 2: "headbutt" } }))).toBe(HIT * (num(x.m[1]) + 1))],
  [/^Couple the rest of your hand on empty carriages$|^Each activates twice as it couples$/, ({ k }) => {
    const s = scene({ hand: [k, "headbutt", "headbutt", "headbutt"], flatcars: 2 }).play(k);
    expect([s.train, s.hand, dealt(s)]).toEqual([["headbutt", "headbutt"], ["headbutt"], 2 * 2 * HIT]);
  }, "alone"],
  [/^Couple the (last|top) (\d+) cards (?:in your discard pile|of your draw pile) on empty carriages$/, ({ k, m }) => {
    const n = num(m[2]);
    const all = many(n + 1, "headbutt");
    const s = m[1] === "top" ? scene({ hand: [k], draw: all, flatcars: 8 }) : all.reduce((now) => now.play("headbutt"), scene({ hand: [k, ...all], flatcars: 8 }));
    expect(s.play(k).train).toEqual(many(n, "headbutt"));
  }, "alone"],
  [/^As your turn starts, couple the top (card|\d+ cards) of your draw pile on (?:an )?empty carriages?$/, (x) => expect(has(x, { draw: many(9, "headbutt") }).end().train).toHaveLength(1 + num(x.m[1] === "card" ? undefined : x.m[1]!.split(" ")[0]))],
  [/^Your hand and your train change places$|^The cards you get cost 1 less to play this turn$/, ({ k }) => {
    const s = scene({ hand: [k, "headbutt"], cars: [B] }).play(k);
    expect([s.train, s.hand]).toEqual([["headbutt"], [B]]);
    if (k.endsWith("+")) expect(s.play(B).energy).toBe(s.energy);
  }, "alone"],
  [/^You may couple on a loaded carriage$|^The old card comes back/, ({ k }) => {
    const s = scene({ cars: ["headbutt", k], hand: [B] }).lay(B, 1);
    expect([s.train, s.hand, s.play("headbutt").energy]).toEqual([[B, k], ["headbutt"], s.energy]);
  }],
  // Carriages that go, and come back.
  [/^(?:Once a turn, when|Whenever) another carriage is destroyed, it couples again next turn$/, (x) => expect(scene({ cars: ["headbutt", x.k], foes: [bites(30, "front")] }).end().train).toEqual(["headbutt", x.k])],
  [/^Each time it's destroyed, it couples again next turn and deals (\d+) more$/, ({ k, m }) => {
    const [stood, gone] = [idle(), bites(30)].map((f) => scene({ cars: [k], foes: [f] }).end()) as [Scene, Scene];
    expect([gone.train, dealt(gone) - dealt(stood)]).toEqual([[k], num(m[1])]);
  }],
  [/^Your last (\d+) destroyed carriages couple again$/, ({ k, m }) => expect(scene({ hand: ["udder_destruction", k], cars: many(4, "headbutt") }).play("udder_destruction").play(k).train).toEqual(many(num(m[1]), "headbutt")), "alone"],
  [/^When another carriage is destroyed, gain 1 energy and draw (a|\d+) cards? next turn$/, (x) => {
    const s = scene({ cars: ["headbutt", x.k], foes: [bites(30, "front")] }).end();
    expect([s.energy, s.hand.length]).toEqual([scene({}).end().energy + 1, HAND + num(x.m[1])]);
  }],
  [/^It does its Play line (twice|three times) as it goes$/, ({ k, m }) => expect(dealt(scene({ hand: [k], cars: ["headbutt"] }).play(k))).toBe(PLAYED * num(m[1]!.split(" ")[0])), "alone"],
  [/^It lasts only this fight$|^They last only this fight$/, ({ k }) => {
    const s = scene({ hand: [k, "headbutt"], cars: ["headbutt"], foes: [idle(1)] }).play(k);
    expect(Object.keys(s.play("headbutt").s.run.deck).length).toBeLessThan(Object.keys(s.s.run.deck).length);
  }],
  // The foes' turn.
  [/^(?:Until your next turn, a foe takes (\d+) damage each time it hits|A foe that hits a carriage or climbs aboard one takes (\d+) damage)$/, (x) => {
    const on = x.side === "played" ? [hits(5), bites(5)] : [bites(5), foe([[word("board:rear")]])];
    expect(on.map((f) => dealt(has(x, { cars: x.side === "played" ? ["cowhand"] : [], foes: [f, idle()] }).end(), 0))).toEqual(x.side === "played" ? [num(x.m[1]) + 2, num(x.m[1]) + 2] : [num(x.m[2]), num(x.m[2])]);
  }],
  [/^Once a fight, foes' hits deal nothing until your next turn$/, (x) => {
    const s = has(x, { foes: [hits(30)] }).end();
    expect([s.health, s.end().health]).toEqual([scene({}).health, scene({}).health - 30]);
  }],
  [/^(Once|Twice) a fight, a hit that gets past your Block destroys this carriage and does nothing else$/, (x) => {
    const s = has(x, { foes: [hits(30)] });
    expect([s.end().health, s.end().train]).toEqual([s.health, []]);
  }],
  [/^Whenever your Block stops a hit completely, a cow climbs aboard this carriage$/, (x) => expect([9, 0].map((block) => has(x, { block, foes: [hits(5)] }).end().cows)).toEqual([[1], [0]])],
  [/^The foes' first hit each turn deals (\d+) less$/, (x) => {
    const s = has(x, { foes: [hits(10), hits(10)] });
    expect(s.health - s.end().health).toBe(20 - num(x.m[1]));
  }],
  [/^Whenever a foe hits, blocked or not, this carriage deals (\d+) back and gains a cow$/, (x) => {
    const s = has(x, { block: 9, foes: [hits(5)] }).end();
    expect([dealt(s), s.cows]).toEqual([num(x.m[1]), [1]]);
  }],
  [/^The hit that destroys this carriage goes no further(, and you get this card back)?$/, (x) => {
    const s = has(x, { foes: [bites(30)] });
    const end = s.end();
    expect([end.health, end.train, end.hand.includes(x.k)]).toEqual([s.health, [], x.m[1] !== undefined]);
  }],
  [/^A foe that goes for a carriage goes for this one$/, (x) => expect(has(x, { cars: ["headbutt"], foes: [bites(20, "front")] }).end().train).toEqual(["headbutt", x.k])],
  [/^(?:No carriage|The carriage ahead) can(?:'t)? be destroyed or boarded(?: until your next turn)?$/, (x) => expect([bites(30, "front"), foe([[word("board:front")]])].map((f) => { const s = has(x, { cars: ["headbutt"], foes: [f] }).end(); return [s.train[0], dealt(s)]; })).toEqual([["headbutt", HIT], ["headbutt", HIT]])],
  [/^What a foe does this turn, it does again/, (x) => {
    const s = has(x, { foes: [foe([[hit(6)], [hit(20)]])] }).end();
    expect(s.health - s.end().health).toBe(6);
  }],
  [/^Each turn it does the Play lines? of the last /, (x) => expect(dealt(has(x, { hand: ["headbutt"] }).play("headbutt").end())).toBe(2 * PLAYED)],
  // What one who joins deals is Hired Hand's own words.
  [/ joins your train|^Deal damage equal to the blow this foe had for you$/, (x) => {
    const by: Says = x.k.startsWith("hired") ? { ...x, k: "youre_hired", side: "played" } : x;
    const s = by.side === "played" ? has(by, { foes: [hits(7, 10), idle()] }) : has(by, { hand: ["headbutt"], foes: [hits(7, 5), idle()] }).play("headbutt");
    expect([s.train.length, dealt(s.end(), 1)]).toEqual(by.side === "played" ? [1, 14] : [2, 14 + actOf("youre_hired", "coupled", "hit", by.k.endsWith("+") ? 1 : 0).n]);
  }, "alone"],
  [/^If the foe falls, gain (\d+) energy and draw a card$/, ({ k, m }) => {
    const [stands, falls] = [idle(), idle(1)].map((f) => scene({ hand: [k], foes: [f, idle()] }).play(k)) as [Scene, Scene];
    expect([falls.energy - stands.energy, falls.hand.length]).toEqual([num(m[1]), 1]);
  }],
  [/^Whenever a foe falls, deal (\d+) damage to every other$/, (x) => expect(dealt(has(x, { hand: ["headbutt"], foes: [idle(1), idle()] }).play("headbutt"), 1)).toBe(num(x.m[1]))],
  // A foe aboard.
  [/^Deal (\d+) damage and throw the foe off your carriage$/, (x) => expect([{}, { aboard: { 1: 0 } }].map((o) => dealt(has(x, { cars: ["headbutt"], ...o }).end()))).toEqual([num(x.m[1]) + HIT, num(x.m[1]) + HIT]), "alone"],
  [/^Deal (\d+) damage to every foe aboard$|^Carriages with a foe aboard still activate$/, (x) => expect([{}, { aboard: { 1: 0 } }].map((o) => dealt(has(x, { cars: ["headbutt"], ...o }).end()))).toEqual([HIT, HIT + (x.m[1] === undefined ? dealt(has(x, { aboard: { 1: 0 } }).end()) : num(x.m[1]))])],
  // Fires.
  [/^Alight carriages burn up (a turn|two turns) later$/, (x) => {
    const burns = (k: Held): number => many(6, B).reduce<Scene[]>((all) => [...all, all.at(-1)!.end()], [scene({ cars: [k, "headbutt"], hand: ["kerosene"] }).play("kerosene")]).filter((now) => now.train.includes("headbutt")).length;
    expect(burns(x.k) - burns(B)).toBe(x.m[1] === "a turn" ? 1 : 2);
  }],
  [/^Alight carriages activate three times, not twice$/, (x) => expect(dealt(has(x, { cars: ["headbutt"], alight: { 1: 3 } }).end())).toBe(3 * HIT)],
  [/^When another burns up, it comes back upgraded for this fight, free /, (x) => {
    const s = has(x, { cars: ["headbutt"], alight: { 1: 1 } }).end();
    expect([s.hand.includes("headbutt+"), s.lay("headbutt+", 1).energy]).toEqual([true, s.energy]);
  }],
  // The rest.
  [/^You can move your carriages(?: this turn)?(?:, and the first you move activates)?$|^The first (?:two )?you move each turn activates?$/, (x) => {
    const s = has(x, { cars: ["headbutt", B] });
    const moved = s.move("headbutt", 3 + (x.side === "coupled" ? 1 : 0));
    expect([s.train.indexOf("headbutt"), moved.train.indexOf("headbutt") > 0, dealt(moved)]).toEqual([0, true, x.side === "coupled" || x.k.endsWith("+") ? HIT : 0]);
  }],
  [/^Cinders you play (?:this turn )?deal (\d+) more damage$/, (x) => expect(dealt(has(x, { hand: ["cinder"] }).play("cinder"))).toBe(num(x.m[1]))],
  [/^Each dead carriage does what the carriage ahead of it does(, as if upgraded)?$/, (x) => expect(dealt(has(x, { cars: ["headbutt", "cinder"] }).end())).toBe(HIT + (x.m[1] === undefined ? HIT : HIT + 1))],
  [/^Couple (\d+) new Cinders behind your back carriage$|^Each does once what that carriage does$/, ({ k }) => {
    const s = scene({ hand: [k], cars: ["headbutt"], flatcars: 8 }).play(k);
    expect(dealt(s)).toBe(HIT * (s.train.length - 1));
  }, "alone"],
  [/^Does what the carriage ahead of it does(?:, (twice))?$/, (x) => expect(dealt(has(x, { cars: ["headbutt"] }).end())).toBe(HIT * (1 + num(x.m[1]))), "alone"],
  [/^(?:The carriages on either side work|Every other carriage works) as if upgraded$/, (x) => expect(dealt(has(x, { cars: ["headbutt"] }).end())).toBe(HIT + 1), "alone"],
  [/^It activates every other time$/, (x) => {
    const [one, two, three] = [1, 2, 3].map((n) => dealt(many(n, B).reduce((now) => now.end(), has(x)))) as [number, number, number];
    expect([two - one, three - two]).toEqual([0, one]);
  }],
  [/^(?:This turn, )?every cow counts for every carriage$/i, (x) => {
    const s = has(x, { cars: ["headbutt", B], hand: ["open_her_up"], cows: { 2: 3 } });
    expect(dealt(s.play("open_her_up"))).toBe(HIT + s.cows.reduce((a, b) => a + b, 0));
  }, "alone"],
  [/^(?:This turn, cows|Cows on the carriage ahead|Every cow aboard) adds? to Heat and cards too$/, (x) => {
    const s = has(x, { cars: ["coal_shovel"], cows: { 1: 2 }, hand: ["open_her_up"] });
    const made = s.play("open_her_up").heat - s.heat;
    expect(made).toBe(3 + s.cows[0]!);
  }, "alone"],
];
/** A coupled Headbutt's hit, and a played one's. */
const HIT = actOf("headbutt", "coupled", "hit").n;
const PLAYED = actOf("headbutt", "played", "hit").n;

// ---- every card ------------------------------------------------------------------------------------------------------

/** The turn's third Brace played as this card, at the first foe where it is aimed. */
function did(s: GameState): Seen {
  const [aimed, plain] = [`play:${HELD}:e${read(s, TURN.game).enc.enemies[0]!.uid}`, `play:${HELD}`];
  return seen(act(s, legalAction(TURN.game, s, aimed) === null ? plain : aimed, TURN.game).state);
}
const sides = CARD_KEYS.flatMap((key) => TIERS.flatMap((tier) => (["played", "coupled"] as const).map((side) => ({ key, tier, side, k: (tier > 0 ? `${key}+` : key) as Held }))));

describe("every card does what it says", () => {
  it.each(CARD_KEYS)("%s, played, and coupled in a Highball, a wreck and a shuffle", (key) => {
    for (const { tier, side, k } of sides.filter((x) => x.key === key)) {
      if (sentences(key, side, tier).some((x) => LATER.some(([re, , alone]) => alone !== undefined && re.test(x)))) continue;
      const by = side === "played" ? [[null, 0, 0]] as const : [["open_her_up", 2, 0], ["open_her_up", 2, 2], ["loose_coupling", 2, 0], ["loose_coupling", 4, 0], ["round_trip", 2, 0]] as const;
      for (const [card, place, cows] of by) {
        const t = told(card === null ? {} : { [place - 1]: [key, tier] }, cows);
        plays(t, card ?? key, card === null ? tier : 0);
        const s = card === null ? withCard(TURN.s, "hand", key, tier) : withCard(withCard(TURN.s, "hand", card, 0), place, key, tier, cows);
        expect({ does: did(s) }, `${k}, ${card === null ? "played" : `on carriage ${place} with ${cows} cows, ${card} played`}: ${sentences(key, side, tier).join(". ")}`).toEqual({ does: asSeen(t) });
      }
    }
  });

  it("and what stands before its two sides, of the deck or of the fight's start", () => {
    for (const { key, tier, k } of sides.filter((x) => x.side === "played")) {
      const before = /^(.*?)\.? ?Play\b/.exec(cardWords(TURN.game, TURN.game.content.cards[card(key)]!, tier)!)![1]!;
      const [money, ahead] = [/^While this is in your deck, gain (\d+) more money after each fight$/, /^Starts each fight coupled, with the top (?:card|(\d+) cards) of your draw pile ahead of it$/].map((re) => re.exec(before));
      if (money) {
        const won = (draw: Held): number => scene({ hand: ["headbutt"], draw: [draw], foes: [idle(1)] }).play("headbutt").s.run.gold;
        expect(won(k) - won(B)).toBe(num(money[1]));
      } else if (ahead) {
        const s = fightOf("second", [key, ...many(7, "headbutt")] as CardKey[], { run: (r, run) => { Object.assign(Object.values(run.deck)[0]!, { tier }); return r; } });
        expect(Object.keys(trainIn(s).cars)).toHaveLength(1 + num(ahead[1]));
      } else expect(before).toBe("");
    }
  });

  it.each(LATER.map(([re, shows]) => [re.source, re, shows] as const))("later: %s", (_name, re, shows) => {
    const says = sides.flatMap(({ key, tier, side, k }) => sentences(key, side, tier).flatMap((x) => { const m = re.exec(x); return m === null ? [] : [{ k, side, m }]; }));
    expect(says.length, "a card says it").toBeGreaterThan(0);
    for (const x of says) shows(x);
  });
});
