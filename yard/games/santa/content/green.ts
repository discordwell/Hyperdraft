// The second act: the suburbs, snowed in, low houses with a garage and a drive. Each foe is its moves (FOES) and, by the same id, what it does beside them
// (WAYS); all of it is shown beforehand. A deck of this act does about 8 damage or 7 Block for 1 token.

import type { CardUid, CaseDef, EncSim, EnemyDef, EnemyUid, FoePut, Op } from "../../../packages/core/src/index.ts";
import { actionId, addBlock, dealHit, dearestFirst, defeatEnemies, defeatEnemy, enemyId, giveBack, healEnemy, heldBy, hesitate, lendToHand, loseHp, rollBelow, showMove, takeCard } from "../../../packages/core/src/index.ts";
import { BY, NOTHING, YOU, aside, cardsPlayed, comesIn, each, foesOf, here, hitOf, holdBack, idle, inAct, keep, keptOf, move, ruled, still, strikes, trait, type Way, type Word } from "./foe.ts";
import { LETTER, PARCEL } from "./given.ts";
import { now, set, turnNow, type Fight } from "./night.ts";
import { limit } from "./words.ts";

const { foe, byTheClock } = foesOf(2);
const summon = (enemy: string, upTo: number): Op => ({ op: "summon", enemy: enemyId(enemy), count: 1, upTo, before: true });

/** What the maximum of the buoy drops by each time it swings upright; and what a step does that breaks under it. */
const WORN = 12, STEP = 12;
/** So many forks there is room for at once, and so many come after those that were there: without an end to them one left standing was six again in three turns, for ever. */
const FORKS = 6, NEW = 6;
/** One hit for so much throws the train off its rails. */
const DERAILS = 18;
/** The hit that breaks the globe, how much less it takes with each crack, and what a hit does that does not break it. */
const GLASS = 30, CRACK = 3, DULL = 5;
/** An ant's health, and how many more she can call in one fight: without an end to them a slow deck cut the road for sixty turns. */
const ANT = 2, NEST = 60;
/** The strings from the plug on, and the health one has to lose before the clock resets to be dark till then. */
export const STRINGS = ["lights", "lights_green", "lights_white"] as const, OUT: Readonly<Record<string, number>> = { lights: 45, lights_green: 24, lights_white: 14 };
const LAMPS = 5;

export const FOES: readonly EnemyDef[] = [
  byTheClock("phish", "Phishing Mail", "regular", 145, [trait("gift", "From: Santa Cluade", "At each clock reset you get the card You Have Won. It deals damage when you play it, and you lose 6 health.")], move("lie", "Nips", "bite", strikes(6)), move("snap", "Snaps", "bite", strikes(10)), move("snap2", "Snaps hard", "bite", strikes(14))),
  foe("creep", "Scope Creep", "regular", 130, [trait("root", "The root", "When you kill it, every Shoot dies with it. There are never more than 6 Shoots.")], move("sprout", "One more comes in", null, summon("shoot", 6))),
  foe("shoot", "Shoot", "regular", 13, [], move("reach", "Reaches in", "reach", strikes(4))),
  byTheClock("garbage", "Garbage Collector", "regular", 145, [], move("scratch", "Scratches", "hook", strikes(7)), move("rummage", "Rummages", "hook", strikes(9)), move("empty", "Empties the bin", "hook", strikes(13))),
  // By turns, once they have let go: the left one on every odd turn of the fight, the right one on every even one.
  aside(foe("deadlock", "Deadlock", "regular", 78, [], move("pinch", "Pinches", "hook", strikes(13)), idle("turn", "Lets the other one hit")), move("wait", "Waits for the other", null, limit("passes", 2))),
  // Each hits less than the one it sat in, and more often.
  foe("recursion", "Recursion", "regular", 64, [], move("gulp", "Swallows", "bite", strikes(10))),
  // Each goes by its name: "1 Recursion, Smaller comes in" had to be read twice (2026-12-26).
  { ...foe("recursion_mid", "Recursion, Smaller", "regular", 41, [], move("gulp", "Snaps", "bite", strikes(5, 2))), named: true },
  { ...foe("recursion_small", "Recursion, Smaller Still", "regular", 22, [], move("gulp", "Snaps", "bite", strikes(3, 3))), named: true },
  { ...foe("recursion_last", "Recursion, the Last", "regular", 8, [], move("gulp", "Snaps", "bite", strikes(2, 4))), named: true },
  foe("rollback", "Rollback", "regular", 110, [], move("roll", "Rolls over you", "club", strikes(8))),
  foe("fork", "Fork", "regular", 10, [trait("fork", "Each one becomes two", `Each Fork becomes two after its move, until ${NEW} new ones have come. There are never more than ${FORKS} at once.`)], move("prick", "Pricks", "knife", strikes(3), limit("splits", 2))),
  byTheClock("stairs", "Off by One", "regular", 140, [], move("slip", "Slips", "club", strikes(9)), move("stumble", "Gives under you", "club", strikes(11)), move("fall", "Throws you down", "club", strikes(16))),

  // The hits of the loop, the zone, the cloud and the red lamps are a notch lower since 26 December 2026: 10 of 37 first runs on Hard ended in a hacker house here and 8 of 31 at a boss, where the
  // strongest player lost 0 of 120 and 1 of 74 (players). The loop's come to 4 on Hard and 3 on Regular.
  foe("loop", "Infinite Loop", "elite", 215, [], move("round", "Comes round", "club", strikes(3.5, each(0, 1, "carriage")), limit("couples", 1))),
  // Its clock is not everybody's, so its moves are no round of three.
  ruled(byTheClock("zone", "Time Zone", "elite", 155, [], move("strut", "Scratches", "hook", strikes(5)), move("peck", "Pecks", "bite", strikes(6)), move("crow", "Says it is morning", "bite", strikes(5, each(0, 1, "turn since the last clock reset, counting this one"))))),
  aside(byTheClock("globe", "Works on My Machine", "elite", 140, [], move("throw", "Throws a tree", "earth", strikes(10)), move("hurl", "Throws a fence", "earth", strikes(13)), move("house", "Throws the house", "earth", strikes(26))), move("fails", "Does not work here", "earth", strikes(4))),

  byTheClock("cloud", "The Cloud", "boss", 310, [], move("gather", "Gathers", "water", strikes(6), limit("lifts", 1)), move("swell", "Swells", "water", strikes(7), limit("lifts", 1)), move("rain", "Snows", "water", strikes(each(8, 3, "card it has")), limit("pours", 0))),
  ruled(aside(byTheClock("lights", "Dependencies, Red", "boss", 265, [], move("blink", "Blinks", "flame", strikes(7)), move("glare", "Glares", "flame", strikes(10)), move("blaze", "All red at once", "flame", strikes(3, each(0, 1, "red lamp")))), idle("dark", "Dark"))),
  aside(foe("lights_green", "Dependencies, Green", "boss", 105, [], move("shield", "Glows green", null, limit("greens", 6))), idle("dark", "Dark")),
  aside(foe("lights_white", "Dependencies, White", "boss", 69, [], move("add", "Glows white", null, limit("lamps", 1))), idle("dark", "Dark")),
  aside(byTheClock("queen", "Denial of Service", "boss", 240, [], move("call", "Calls them up", null, limit("ants", 4)), move("more", "Calls more", null, limit("ants", 5)), move("all", "Calls them all", null, limit("ants", 6))), idle("none", "No ants left to call")),
  byTheClock("ant", "The Road", "boss", 4 * ANT, [], move("carry", "Carry it off", "bite", strikes(each(0, 1, "ant on the road"))), move("carry2", "Carry it off", "bite", strikes(each(0, 1, "ant on the road"))), move("rush", "Come all at once", "bite", strikes(each(0, 3, "ant on the road")))),
];

// ---- the crabs ----

const locked = (es: EncSim): boolean => now(es).apart !== true;
/** They let go of each other, and each shows what its order has for this turn: the left one pinches on the odd ones. */
function letGo(es: EncSim): void {
  set(es, { apart: true });
  here(es, "deadlock").forEach((e, i) => showMove(es, e.uid, actionId((es.enc.turn + i) % 2 === 1 ? "pinch" : "turn")));
}

// ---- the steps ----

const exact = (es: EncSim): boolean => cardsPlayed(es) === now(es).steps?.[0];
const countSteps = (es: EncSim): void => { for (const e of here(es, "stairs")) holdBack(es, e.uid, exact(es)); };

// ---- the strings of lamps ----

/** Whether a string is dark: enough was taken off it since the reset, or off one that comes before it. */
const isDark = (es: EncSim, id: string): boolean => STRINGS.slice(0, STRINGS.indexOf(id as never) + 1).some((s) => (now(es).dimmed?.[s] ?? 0) >= OUT[s]!);
const after = (id: string): readonly string[] => STRINGS.slice(STRINGS.indexOf(id as never) + 1);
const COLOUR: Readonly<Record<string, string>> = { lights_green: "Green", lights_white: "White" };
const string = (id: (typeof STRINGS)[number]): Way => ({
  turn: (es, fresh) => { if (fresh && id === STRINGS[0]) set(es, { dimmed: {}, lamps: now(es).lamps ?? LAMPS }); },
  hit: (es, _, __, lost) => {
    set(es, { dimmed: { ...now(es).dimmed, [id]: (now(es).dimmed?.[id] ?? 0) + lost } });
    for (const e of here(es, ...STRINGS)) if (isDark(es, e.enemy)) showMove(es, e.uid, actionId("dark"));
  },
  move: (es, _, its) => (isDark(es, id) && now(es).left > 1 ? "dark" : its),
  beaten: (es) => { for (const e of here(es, ...after(id))) defeatEnemy(es, e.uid, "fled"); },
  traits: (es) => {
    if (isDark(es, id)) return [{ id: "dark", name: "Dark", says: "It does nothing until the clock resets." }];
    const n = OUT[id]! - (now(es).dimmed?.[id] ?? 0), [next, ...more] = here(es, ...after(id)).map((e) => COLOUR[e.enemy]!), dark = next === undefined ? "it does" : more.length === 0 ? `it and ${next} do` : `all ${more.length + 2} do`;
    return [{ id: "string", name: "On one plug", says: `Deal ${still(n, OUT[id]!)} to it before the clock resets, and ${dark} nothing until then.${id === STRINGS[0] ? " Kill it, and you win." : next === undefined ? "" : ` Kill it, and ${next} dies too.`}`, n }];
  },
});

// ---- what comes out of one that is killed ----

const INSIDE: Readonly<Record<string, string>> = { recursion: "recursion_mid", recursion_mid: "recursion_small", recursion_small: "recursion_last" };
const depth = (id: string): number => (INSIDE[id] === undefined ? 0 : 1 + depth(INSIDE[id]!));
const toad: Way = {
  leaves: true, beaten: (es, foe, at) => { const next = INSIDE[foe.enemy]; if (next !== undefined) comesIn(es, next, at); },
  traits: (_, foe) => { const n = depth(foe.enemy); return n === 0 ? [] : [{ id: "inside", name: "Inside is the same one, smaller", says: `${n === 1 ? "There is 1 smaller one inside it. When you kill it, that one" : `There are ${n} smaller ones inside it. When you kill one, the next`} comes out and does nothing in its first turn.`, n }]; },
};

const cracked = (glass: number): number => Math.max(DULL + 1, glass - CRACK);
/** How many new forks can still come, at the end of this turn and in the whole fight. */
const forksLeft = (es: EncSim): number => NEW - (now(es).forks ?? 0), forksNow = (es: EncSim): number => Math.min(FORKS - here(es, "fork").length, forksLeft(es));
const antsLeft = (es: EncSim): number => NEST - (now(es).ants ?? 0);
const road = (es: EncSim): number => here(es, "ant").reduce((n, e) => n + Math.ceil(e.hp / ANT), 0);

/** What each Garbage Collector takes as the turn ends, as the hand is now. The page marks those cards in the hand. */
export function binned(es: EncSim): readonly { readonly card: CardUid; readonly by: EnemyUid }[] {
  const all = dearestFirst(es).filter((c) => es.run.deck[c]?.card !== LETTER);
  return here(es, "garbage").filter((e) => e.intent?.hesitate === false).flatMap((e, i) => (all[i] === undefined ? [] : [{ card: all[i], by: e.uid }]));
}

export const WAYS: Readonly<Record<string, Way>> = {
  phish: { dealt: (es) => { if (now(es).fresh) for (const _ of here(es, "phish")) lendToHand(es, PARCEL); } },
  shoot: { follows: true },
  garbage: {
    // Out of the hand before the rest of it is thrown away.
    ends: (es) => { for (const { card, by } of binned(es)) takeCard(es, card, by); },
    traits: (es, foe) => { const in_ = heldBy(es, foe.uid); return [{ id: "bin", name: "In the bin", says: `${in_.length === 0 ? "" : `It has ${in_.map((uid) => es.game.content.cards[es.run.deck[uid]!.card]!.name).join(", ")}. `}At the end of your turn, it takes the most expensive card left in your hand. Kill it to get them all back.`, n: in_.length }]; },
  },
  deadlock: {
    hit: (es) => { if (locked(es)) letGo(es); },
    move: (es, _, its) => (locked(es) ? "wait" : its),
    // The other one stands there for the rest of the turn and does not know what to do.
    beaten: (es) => { set(es, { apart: true }); for (const e of here(es, "deadlock")) hesitate(es, e.uid); },
    traits: (es) => [locked(es)
      ? { id: "locked", name: "Each waits for the other", says: `Until you hit one of them, you lose 2 health a turn to each. After that they take turns hitting you for ${hitOf(es, "deadlock", "pinch").base}.` }
      : { id: "byturns", name: "By turns", says: "One of them hits you this turn, the other one next turn." }],
  },
  recursion: toad, recursion_mid: toad, recursion_small: toad,
  rollback: {
    reset: (es) => {
      for (const e of here(es, "rollback")) {
        if (e.maxHp <= WORN) { defeatEnemies(es, [e.uid], "killed"); continue; }
        e.maxHp -= WORN;
        if (e.hp > e.maxHp) { es.log.emit({ e: "hp", unit: { unit: "enemy", uid: e.uid }, delta: e.maxHp - e.hp, after: e.maxHp, cause: "damage" }); e.hp = e.maxHp; }
        healEnemy(es, e.uid, e.maxHp);
      }
    },
    traits: (es) => [{ id: "upright", name: "Swings upright", says: `When the clock resets, it gets all its health back, but its maximum health drops by ${WORN}.`, n: now(es).left }],
  },
  fork: {
    // Only what has pricked becomes two: none that was kept from it.
    after: (es) => {
      for (const e of here(es, "fork")) if ((now(es).kept[e.uid]?.moved ?? 0) > 0 && forksNow(es) > 0) {
        comesIn(es, e.enemy, es.enc.enemies.findIndex((x) => x.uid === e.uid) + 1, { hp: e.maxHp });
        set(es, { forks: (now(es).forks ?? 0) + 1 });
      }
    },
    traits: (es) => { const n = forksLeft(es); return [{ id: "forks", name: "New ones", says: n === 0 ? "No new Fork comes any more." : `${n} more can come in this fight.` }]; },
  },
  stairs: {
    turn: (es, fresh) => {
      // Few on the full turn, many on the dry one, and one more or less than one thinks.
      const roll = (i: number): number => rollBelow(es.run.seed, `santa/steps/${es.enc.key}/${es.enc.turn + i}` as never, 0, 2), { left } = now(es);
      set(es, { steps: fresh ? Array.from({ length: left }, (_, i) => (i === left - 1 ? 4 : 2 + Math.min(i, 1)) + roll(i)) : (now(es).steps ?? []).slice(1) });
    },
    played: countSteps,
    ends: (es) => { if (exact(es)) for (const e of here(es, "stairs")) dealHit(es, BY, null, { unit: "enemy", uid: e.uid }, STEP, false); },
    traits: (es) => (now(es).steps ?? []).map((n, i) => ({ id: `steps${i}`, name: i === 0 ? "Steps" : "Steps after that", says: i === 0 ? `Play exactly ${n} cards this turn, and it misses you and takes ${STEP} damage.` : `${i === 1 ? "Next turn" : `In ${i} turns`} it is ${n} cards.`, n })),
  },
  loop: {
    turn: (es) => { if (now(es).carriages === undefined) set(es, { carriages: 2 }); },
    hit: (es, foe, _, lost) => { if (lost < DERAILS || foe.intent?.hesitate !== false) return; holdBack(es, foe.uid, true); set(es, { carriages: Math.max(1, (now(es).carriages ?? 2) - 1) }); },
    traits: (es, foe) => [{ id: "carriages", ...(foe.intent?.hesitate === true ? { name: "Off the rails", says: "It does nothing this turn." } : { name: "Carriages", says: `One hit of ${DERAILS} or more takes a carriage off it, and it does nothing this turn.` }), n: now(es).carriages ?? 2 }],
  },
  zone: {
    turn: (es, fresh) => { if (fresh) set(es, { span: now(es).left }); },
    traits: (es) => { const late = now(es).resets % 2 === 1, span = now(es).span ?? 3; return [{ id: "zone", name: late ? "This reset comes late" : "This reset comes early", says: `The clock takes ${span} turns this time, and ${late ? 2 : 4} turns the next time.`, n: now(es).left }]; },
  },
  globe: {
    turn: (es) => { if (now(es).glass === undefined) set(es, { glass: GLASS }); },
    takes: (es, _, amount) => { const glass = now(es).glass ?? GLASS; return glass === 0 || amount >= glass ? amount : Math.min(amount, DULL); },
    hit: (es, foe, _, lost) => {
      const glass = now(es).glass ?? GLASS;
      if (glass === 0) return;
      set(es, { glass: lost > DULL ? 0 : cracked(glass) });
      if (lost > DULL) showMove(es, foe.uid, actionId("fails"));
    },
    move: (es, _, its) => (now(es).glass === 0 ? "fails" : its),
    traits: (es) => { const n = now(es).glass ?? GLASS; return [n === 0 ? { id: "broken", name: "The glass is broken", says: `It only hits for ${hitOf(es, "globe", "fails").base} now, and your hits deal full damage.` } : { id: "glass", name: "Glass", says: `A hit of ${n} breaks the glass, and then it only hits for ${hitOf(es, "globe", "fails").base}. A smaller hit deals ${DULL} at most, but then ${cracked(n)} is enough.`, n }]; },
  },
  cloud: {
    ends: (es) => {
      const [foe] = here(es, "cloud"), [card] = dearestFirst(es);
      if (foe !== undefined && card !== undefined && wants(es) && foe.intent?.hesitate === false && (keptOf(es, foe.uid).fed ?? 0) === 0) takeCard(es, card, foe.uid);
    },
    reset: (es) => { for (const e of here(es, "cloud")) giveBack(es, e.uid); },
    traits: (es, foe) => [{ id: "above", name: "Up in the cloud", says: "It takes the most expensive card in your hand, unless you give it another. After the dry turn they come back.", n: heldBy(es, foe.uid).length }],
    click: {
      up: {
        menu: (es) => (here(es, "cloud").length > 0 && wants(es) ? es.enc.piles.hand.map((h) => `up:${h.uid}`) : []),
        problem: (es, payload) => (here(es, "cloud").length === 0 ? "There is no cloud here." : !wants(es) ? "It takes no cards on the dry turn." : es.enc.piles.hand.some((h) => `up:${h.uid}` === payload) ? null : "That card is not in your hand."),
        name: (es, payload) => `Give it ${es.game.content.cards[es.run.deck[cardIn(payload)]!.card]!.name}`,
        apply: (es, payload) => { const [foe] = here(es, "cloud"); takeCard(es, cardIn(payload), foe!.uid); keep(es, foe!.uid, { fed: (keptOf(es, foe!.uid).fed ?? 0) + 1 }); },
      },
    },
  },
  lights: string("lights"), lights_green: string("lights_green"), lights_white: string("lights_white"),
  queen: {
    reach: (es) => here(es, "ant").length === 0,
    move: (es, _, its) => (antsLeft(es) === 0 ? "none" : its),
    traits: (es) => (here(es, "ant").length > 0 ? [{ id: "behind", name: "At the end of the road", says: `You can hit her only while there are no ants on the road. ${antsLeft(es) === 0 ? "No new ants come any more." : `${antsLeft(es)} more can come in this fight.`}` }] : [{ id: "clear", name: "The way is clear", says: "There are no ants on the road, so you can hit her." }]),
  },
  ant: { follows: true, traits: (es) => [{ id: "ants", name: "Ants on the road", says: `Each ant deals ${hitOf(es, "ant", "carry").per} damage a turn, and ${hitOf(es, "ant", "rush").per} on the dry turn. A hit kills 1 ant for every ${ANT} damage it deals.`, n: road(es) }] },
};
const wants = (es: EncSim): boolean => turnNow(now(es)) !== "dry";
const cardIn = (payload: string) => Number(payload.split(":")[1]) as never;

/** How many come this time: one more after each clock reset, while she has any. */
const coming = (es: EncSim, n: number): number => Math.min(n + Math.max(0, now(es).resets - 1), antsLeft(es));
export const WORDS: Readonly<Record<string, Word>> = {
  passes: { does: (es, n) => loseHp(es, YOU, n, BY), says: (n) => `you lose ${n} health, and Block does not help` },
  // Each does so once they have all made their move (`fork.after`): the word is only for its sign.
  splits: { does: () => undefined, now: (es, n, by) => (here(es, "fork").findIndex((e) => e.uid === by) < forksNow(es) ? n : 0), says: (n) => (n === 0 ? NOTHING : "then it becomes two") },
  couples: { does: (es, n) => set(es, { carriages: (now(es).carriages ?? 2) + n }), says: (n) => `then ${n} more ${n === 1 ? "carriage" : "carriages"}` },
  // What goes up has gone as his turn ended; what comes down does so once everybody is done.
  lifts: { does: () => undefined, says: () => "takes the most expensive card in your hand if you gave it none" },
  pours: { does: () => undefined, says: () => "then you get them all back, and they cost 0 until you play them" },
  greens: { does: (es, n) => { for (const e of here(es, ...STRINGS)) addBlock(es, { unit: "enemy", uid: e.uid }, n); }, says: (n) => `every foe gains ${n} Block` },
  lamps: { does: (es, n) => set(es, { lamps: (now(es).lamps ?? LAMPS) + n }), says: (n) => `Red gets ${n} more red ${n === 1 ? "lamp" : "lamps"}, and All red at once gets ${n} more ${n === 1 ? "hit" : "hits"}` },
  ants: {
    now: coming,
    does: (es, n) => {
      const [road] = here(es, "ant"), come = coming(es, n), more = come * ANT;
      set(es, { ants: (now(es).ants ?? 0) + come });
      if (road === undefined) return comesIn(es, "ant", 0, { hp: more });
      road.maxHp += more;
      healEnemy(es, road.uid, more);
    },
    says: (n) => `${n} more ants come`,
  },
};
export const COUNTED: Readonly<Record<string, (es: EncSim, s: Fight) => number>> = {
  carriage: (_, s) => s.carriages ?? 2,
  "turn since the last clock reset, counting this one": (_, s) => (s.span ?? 3) - s.left + 1,
  "card it has": (es) => here(es, "cloud").reduce((n, e) => n + heldBy(es, e.uid).length, 0),
  "red lamp": (_, s) => s.lamps ?? LAMPS,
  "ant on the road": road,
};
/** So many turns more, or fewer, this window has with the cock on the roof: late first, then early, by turns. */
export const shifted = (es: EncSim): number => (here(es, "zone").length === 0 ? 0 : now(es).resets % 2 === 0 ? 1 : -1);

export const PUTS: Readonly<Record<string, FoePut>> = {
  deadlock: { move: actionId("wait"), says: "Until you hit one of them, each waits for the other." },
  globe: { move: actionId("fails"), says: "Once the glass is broken, this is all it does." },
  ...Object.fromEntries(STRINGS.slice(1).map((id) => [id, { move: actionId("dark"), says: "Once it is dark, it does nothing until the clock resets." }])),
};

const fight = inAct(2);
/** The second crab starts a move further on, so that they pinch by turns. */
const crabs = (c: CaseDef): CaseDef => ({ ...c, enemies: c.enemies.map((e, i) => (i === 1 ? { ...e, skip: 1 } : e)) });
/** Alone, each asks its own question; the reason for two together stands beside them. */
export const FIGHTS: readonly CaseDef[] = [
  fight("mailbox", "The Front Step", "normal", "phish"),
  fight("slats", "Behind the Slats", "normal", "shoot", "creep"),
  fight("bins", "The Bins", "normal", "garbage"),
  crabs(fight("veranda", "The Carport", "normal", "deadlock", "deadlock")),
  fight("stilts", "The Basement", "normal", "recursion"),
  fight("boathouse", "The Garage", "normal", "rollback"),
  fight("drawer", "The Open Drawer", "normal", "fork", "fork", "fork", "fork"),
  fight("steps", "The Steps", "normal", "stairs"),
  // What one leaves is taken, and the forks want everything now.
  fight("galley", "The Kitchen", "normal", ["fork", 6], ["fork", 6], ["garbage", 80]),
  // The buoy wants all your tokens, and the forks want them first.
  fight("river", "The Burst Pipe", "normal", ["fork", 6], ["fork", 6], ["rollback", 60]),
  // So many cards and no more: the most expensive of the rest goes into the bin.
  fight("backdoor", "The Back Door", "normal", ["stairs", 90], ["garbage", 90]),
  // A parcel is one card more to count, and costs nothing.
  fight("school", "The School", "normal", ["phish", 85], ["stairs", 95]),
  // The crabs wait as long as one likes; the mail does not.
  crabs(fight("lounge", "The Living Room", "normal", ["deadlock", 56], ["deadlock", 56], ["phish", 75])),
  // The hard hit for the root lies in the parcel, and has its price.
  fight("patio", "The Patio", "normal", ["shoot", 10], ["creep", 88], ["phish", 85]),

  fight("fir", "The Plastic Fir", "elite", "loop"),
  fight("roof", "The Garage Roof", "elite", "zone"),
  fight("snow", "The Guest Room", "elite", "globe"),
  // The reset the buoy waits for comes late, and then early.
  fight("mooring", "The Driveway", "elite", ["rollback", 50], ["zone", 105]),
  // Small ones that want it now, while one saves up for the one hard hit.
  fight("toys", "The Playroom", "elite", ["fork", 6], ["fork", 6], ["loop", 130]),

  fight("cloud", "The Snowstorm", "boss", "cloud"),
  fight("lights", "The House Front", "boss", "lights", "lights_green", "lights_white"),
  fight("queen", "The Ant Road", "boss", "ant", "queen"),
];
/** Where one meets each of them alone: these may stand on the act's first rows. */
export const ALONE: readonly string[] = ["mailbox", "slats", "bins", "veranda", "stilts", "boathouse", "drawer", "steps"];
