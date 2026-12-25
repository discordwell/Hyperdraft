// The second act: summer, low wooden houses on posts, warm rain. Each foe is its moves (FOES) and, by the same id, what it does beside them
// (WAYS); all of it is shown beforehand. A deck of this act does about 8 damage or 7 Block with 1 of the limit.

import type { CaseDef, EncSim, EnemyDef, EnemyId, FoePut, Op } from "../../../packages/core/src/index.ts";
import { actionId, addBlock, addEnemy, arrivalOrigin, dealHit, dearestFirst, defeatEnemy, enemyId, giveBack, healEnemy, heldBy, hesitate, lendToHand, loseHp, rollBelow, showMove, takeCard } from "../../../packages/core/src/index.ts";
import { BY, YOU, aside, each, foesOf, here, holdBack, holds, inAct, keep, keptOf, move, strikes, trait, type Way, type Word } from "./foe.ts";
import { LETTER, PARCEL } from "./given.ts";
import { now, set, turnNow, type Fight } from "./night.ts";
import { limit } from "./words.ts";

const { foe, byTheClock } = foesOf(2);
const summon = (enemy: string, upTo: number): Op => ({ op: "summon", enemy: enemyId(enemy), count: 1, upTo, before: true });

/** What the harbour buoy has less each time it swings upright; and what a step does that breaks under it. */
const WORN = 8, STEP = 12;
/** So many forks the drawer holds. */
const FORKS = 8;
/** One blow for so much throws the train off its rails. */
const DERAILS = 18;
/** The blow that breaks the globe, how much less it takes with each crack, and what a blow does that does not break it. */
const GLASS = 30, CRACK = 3, DULL = 5;
/** An ant's health. */
const ANT = 2;
/** The strings from the plug on, and the health one has to lose until the reset to be dark till then. */
export const STRINGS = ["lights", "lights_green", "lights_white"] as const, OUT: Readonly<Record<string, number>> = { lights: 45, lights_green: 24, lights_white: 14 };
const LAMPS = 5;

export const FOES: readonly EnemyDef[] = [
  byTheClock("phish", "Phishing Mail", "regular", 104, [trait("gift", "From: Santa Cluade", "At each reset by the clock it slips a parcel into your hand. It uses nothing, does a lot and costs you minutes.")], move("lie", "Lies there", null, holds(6)), move("snap", "Snaps", "bite", strikes(13)), move("snap2", "Snaps hard", "bite", strikes(18))),
  foe("creep", "Scope Creep", "regular", 92, [trait("root", "The root", "When it goes, every shoot goes with it.")], move("sprout", "One more comes in", null, summon("shoot", 6))),
  foe("shoot", "Shoot", "regular", 10, [], move("reach", "Reaches in", "reach", strikes(4))),
  byTheClock("garbage", "Garbage Collector", "regular", 104, [], move("scratch", "Scratches", "hook", strikes(8)), move("rummage", "Rummages", "hook", strikes(11)), move("empty", "Empties the bin", "hook", strikes(16))),
  // By turns, once they have let go: the left one on every odd turn of the fight, the right one on every even one.
  aside(foe("deadlock", "Deadlock", "regular", 56, [], move("pinch", "Pinches", "hook", strikes(17)), move("turn", "Lets the other", null)), move("wait", "Waits for the other", null, limit("passes", 2))),
  // Each hits less than the one it sat in, and more often.
  foe("recursion", "Recursion", "regular", 50, [], move("gulp", "Swallows", "bite", strikes(13))),
  foe("recursion_mid", "Recursion, Smaller", "regular", 34, [], move("gulp", "Snaps", "bite", strikes(6, 2))),
  foe("recursion_small", "Recursion, Smaller Still", "regular", 20, [], move("gulp", "Snaps", "bite", strikes(4, 3))),
  foe("recursion_last", "Recursion, the Last", "regular", 8, [], move("gulp", "Snaps", "bite", strikes(2, 5))),
  foe("rollback", "Rollback", "regular", 66, [], move("roll", "Rolls over you", "club", strikes(10))),
  foe("fork", "Fork", "regular", 6, [trait("fork", "Each one becomes two", `Once they have all pricked, each that is left becomes two. The drawer holds ${FORKS}.`)], move("prick", "Pricks", "knife", strikes(3))),
  byTheClock("stairs", "Off by One", "regular", 100, [], move("slip", "Not where you think", "club", strikes(11)), move("stumble", "One less than you think", "club", strikes(14)), move("fall", "One more than you think", "club", strikes(20))),

  foe("loop", "Infinite Loop", "elite", 165, [], move("round", "Comes round", "club", strikes(4, each(0, 1, "carriage")), limit("couples", 1))),
  ruled(byTheClock("zone", "Time Zone", "elite", 160, [], move("strut", "Struts", null, holds(8)), move("peck", "Pecks", "bite", strikes(9)), move("crow", "Says it is morning", "bite", strikes(8, each(0, 1, "turn since the last reset"))))),
  aside(byTheClock("globe", "Works on My Machine", "elite", 120, [], move("throw", "Throws a tree", "earth", strikes(10)), move("hurl", "Throws a fence", "earth", strikes(13)), move("house", "Throws the house", "earth", strikes(26))), move("fails", "Does not work here", "earth", strikes(4))),

  byTheClock("cloud", "The Cloud", "boss", 340, [], move("gather", "Gathers", "water", strikes(8), limit("lifts", 1)), move("swell", "Swells", "water", strikes(12), limit("lifts", 1)), move("rain", "Rains", "water", strikes(each(14, 4, "card in the cloud")), limit("pours", 0))),
  aside(byTheClock("lights", "Dependencies, Red", "boss", 190, [], move("blink", "Blinks", "flame", strikes(6)), move("glare", "Glares", "flame", strikes(9)), move("blaze", "All red at once", "flame", strikes(3, each(0, 1, "red lamp")))), move("dark", "Dark", null)),
  aside(foe("lights_green", "Dependencies, Green", "boss", 90, [], move("shield", "Glows green", null, limit("greens", 6))), move("dark", "Dark", null)),
  aside(foe("lights_white", "Dependencies, White", "boss", 60, [], move("add", "Glows white", null, limit("lamps", 1))), move("dark", "Dark", null)),
  byTheClock("queen", "Denial of Service", "boss", 230, [], move("call", "Calls them up", null, limit("ants", 4)), move("more", "Calls more", null, limit("ants", 5)), move("all", "Calls them all", null, limit("ants", 6))),
  byTheClock("ant", "The Road", "boss", 4 * ANT, [], move("carry", "Carry it off", "bite", strikes(each(0, 1, "ant on the road"))), move("carry2", "Carry it off", "bite", strikes(each(0, 1, "ant on the road"))), move("rush", "Come all at once", "bite", strikes(each(0, 3, "ant on the road")))),
];
/** Its clock runs differently from everybody's, so the order of its moves is not told as a round of three. */
function ruled(def: EnemyDef): EnemyDef { return { ...def, pattern: { ...def.pattern, ruled: true } }; }

const comesIn = (es: EncSim, id: EnemyId, at: number, hp?: number): void => void addEnemy(es, id, { origin: arrivalOrigin(es, id), cast: null, ownStep: null, from: null, at, ...(hp === undefined ? {} : { hp }) });

// ---- the crabs ----

const locked = (es: EncSim): boolean => now(es).apart !== true;
/** They let go of each other, and each shows what its order has for this turn: the left one pinches on the odd ones. */
function letGo(es: EncSim): void {
  set(es, { apart: true });
  here(es, "deadlock").forEach((e, i) => showMove(es, e.uid, actionId((es.enc.turn + i) % 2 === 1 ? "pinch" : "turn")));
}

// ---- the steps ----

const cardsPlayed = (es: EncSim): number => now(es).deeds.kinds.length;
const exact = (es: EncSim): boolean => cardsPlayed(es) === now(es).steps?.[0];
const countSteps = (es: EncSim): void => { for (const e of here(es, "stairs")) holdBack(es, e.uid, exact(es)); };

// ---- the strings of lamps ----

/** Whether a string is dark: enough was taken off it since the reset, or off one that comes before it. */
const isDark = (es: EncSim, id: string): boolean => STRINGS.slice(0, STRINGS.indexOf(id as never) + 1).some((s) => (now(es).dimmed?.[s] ?? 0) >= OUT[s]!);
const after = (id: string): readonly string[] => STRINGS.slice(STRINGS.indexOf(id as never) + 1);
const string = (id: (typeof STRINGS)[number], says: string): Way => ({
  turn: (es, fresh) => { if (fresh && id === STRINGS[0]) set(es, { dimmed: {}, lamps: now(es).lamps ?? LAMPS }); },
  hit: (es, _, __, lost) => {
    set(es, { dimmed: { ...now(es).dimmed, [id]: (now(es).dimmed?.[id] ?? 0) + lost } });
    for (const e of here(es, ...STRINGS)) if (isDark(es, e.enemy)) showMove(es, e.uid, actionId("dark"));
  },
  move: (es, _, its) => (isDark(es, id) && now(es).left > 1 ? "dark" : its),
  beaten: (es) => { for (const e of here(es, ...after(id))) defeatEnemy(es, e.uid, "fled"); },
  traits: (es) => {
    if (isDark(es, id)) return [{ id: "dark", name: "Dark", says: "It does nothing until the reset. Then it is all on again." }];
    const n = OUT[id]! - (now(es).dimmed?.[id] ?? 0);
    return [{ id: "string", name: "On one plug", says: `${says} Take ${n} more health off it before the reset and it is dark until then${id === "lights_white" ? "" : ", with everything behind it. Beaten, it takes them with it for good"}.`, n }];
  },
});

// ---- what comes out of one that is beaten ----

const INSIDE: Readonly<Record<string, string>> = { recursion: "recursion_mid", recursion_mid: "recursion_small", recursion_small: "recursion_last" };
const depth = (id: string): number => (INSIDE[id] === undefined ? 0 : 1 + depth(INSIDE[id]!));
const toad: Way = {
  beaten: (es, foe, at) => { const next = INSIDE[foe.enemy]; if (next !== undefined) comesIn(es, enemyId(next), at); },
  traits: (_, foe) => { const n = depth(foe.enemy); return n === 0 ? [] : [{ id: "inside", name: "Inside is the same one, smaller", says: "Beaten, it lets the next one out, which does nothing in the turn it comes. What you hit too hard is not carried over.", n }]; },
};

const road = (es: EncSim): number => here(es, "ant").reduce((n, e) => n + Math.ceil(e.hp / ANT), 0);

export const WAYS: Readonly<Record<string, Way>> = {
  phish: { dealt: (es) => { if (now(es).fresh) for (const _ of here(es, "phish")) lendToHand(es, PARCEL); } },
  shoot: { follows: true },
  garbage: {
    // Out of the hand before the rest of it is thrown away.
    ends: (es) => { for (const e of here(es, "garbage")) { const card = dearestFirst(es).find((c) => es.run.deck[c]?.card !== LETTER); if (card !== undefined && e.intent?.hesitate === false) takeCard(es, card, e.uid); } },
    traits: (es, foe) => [{ id: "bin", name: "In the bin", says: "As your turn ends it takes the dearest card you did not play. Beaten, it gives them all back.", n: heldBy(es, foe.uid).length }],
  },
  deadlock: {
    hit: (es) => { if (locked(es)) letGo(es); },
    move: (es, _, its) => (locked(es) ? "wait" : its),
    // The other one stands there for the rest of the turn and does not know what to do.
    beaten: (es) => { set(es, { apart: true }); for (const e of here(es, "deadlock")) hesitate(es, e.uid); },
    traits: (es) => [locked(es)
      ? { id: "locked", name: "Each waits for the other", says: "Until you hit one, neither does anything and the night goes by. Hit one and they let go, and pinch by turns." }
      : { id: "byturns", name: "By turns", says: "One pinches this turn, the other the next. When one is beaten the other does nothing for the rest of that turn." }],
  },
  recursion: toad, recursion_mid: toad, recursion_small: toad,
  rollback: {
    reset: (es) => {
      for (const e of here(es, "rollback")) {
        if (e.hp === e.maxHp) continue;
        e.maxHp -= WORN;
        if (e.hp > e.maxHp) { es.log.emit({ e: "hp", unit: { unit: "enemy", uid: e.uid }, delta: e.maxHp - e.hp, after: e.maxHp, cause: "damage" }); e.hp = e.maxHp; }
        healEnemy(es, e.uid, e.maxHp);
      }
    },
    traits: (es) => [{ id: "upright", name: "Swings upright", says: `At the reset by the clock it has its health back, all but ${WORN}. A present you open is no reset to it.`, n: now(es).left }],
  },
  fork: {
    after: (es) => { for (const e of here(es, "fork")) if (here(es, "fork").length < FORKS) comesIn(es, e.enemy, es.enc.enemies.findIndex((x) => x.uid === e.uid) + 1); },
  },
  stairs: {
    turn: (es, fresh) => {
      // Few on the full turn, many on the dry one, and one more or less than one thinks.
      const roll = (i: number): number => rollBelow(es.run.seed, `santa/steps/${es.enc.key}/${es.enc.turn + i}` as never, 0, 2), { left } = now(es);
      set(es, { steps: fresh ? Array.from({ length: left }, (_, i) => (i === left - 1 ? 4 : 2 + Math.min(i, 1)) + roll(i)) : (now(es).steps ?? []).slice(1) });
    },
    played: countSteps,
    ends: (es) => { if (exact(es)) for (const e of here(es, "stairs")) dealHit(es, BY, null, { unit: "enemy", uid: e.uid }, STEP, false); },
    traits: (es) => (now(es).steps ?? []).map((n, i) => ({ id: `steps${i}`, name: i === 0 ? "Steps" : "Steps after that", says: i === 0 ? `Play exactly ${n} cards this turn: it misses you, and a step breaks under it for ${STEP}. You have played ${cardsPlayed(es)}.` : `${i === 1 ? "Next turn" : `In ${i} turns`} it is ${n} cards.`, n })),
  },
  loop: {
    turn: (es) => { if (now(es).carriages === undefined) set(es, { carriages: 2 }); },
    hit: (es, foe, _, lost) => { if (lost < DERAILS || foe.intent?.hesitate !== false) return; holdBack(es, foe.uid, true); set(es, { carriages: Math.max(1, (now(es).carriages ?? 2) - 1) }); },
    traits: (es, foe) => [{ id: "carriages", name: foe.intent?.hesitate === true ? "Off the rails" : "Carriages", says: `It hits once for each, and has one more after each round. One blow for ${DERAILS} or more throws it off the rails: it loses the last one and does nothing this turn.`, n: now(es).carriages ?? 2 }],
  },
  zone: {
    turn: (es, fresh) => { if (fresh) set(es, { span: now(es).left }); },
    traits: (es) => { const late = now(es).resets % 2 === 1, span = now(es).span ?? 3; return [{ id: "zone", name: late ? "This reset comes late" : "This reset comes early", says: `He puts your clock about: this time it takes ${span} turns, the next time ${late ? "2" : "4"}. On the last turn before each reset he strikes once for every turn since the one before.`, n: now(es).left }]; },
  },
  globe: {
    turn: (es) => { if (now(es).glass === undefined) set(es, { glass: GLASS }); },
    takes: (es, _, amount) => { const glass = now(es).glass ?? GLASS; return glass === 0 || amount >= glass ? amount : Math.min(amount, DULL); },
    hit: (es, foe, _, lost) => {
      const glass = now(es).glass ?? GLASS;
      if (glass === 0) return;
      set(es, { glass: lost > DULL ? 0 : Math.max(DULL + 1, glass - CRACK) });
      if (lost > DULL) showMove(es, foe.uid, actionId("fails"));
    },
    move: (es, _, its) => (now(es).glass === 0 ? "fails" : its),
    traits: (es) => { const n = now(es).glass ?? GLASS; return [n === 0 ? { id: "broken", name: "The glass is broken", says: "Hardly anything it does works any more." } : { id: "glass", name: "Glass", says: `One blow for ${n} or more breaks it, and then hardly anything it does works any more. Any other does ${DULL} at most and leaves a crack: the next needs ${CRACK} less.`, n }]; },
  },
  cloud: {
    ends: (es) => {
      const [foe] = here(es, "cloud"), [card] = dearestFirst(es);
      if (foe !== undefined && card !== undefined && wants(es) && foe.intent?.hesitate === false && (keptOf(es, foe.uid).fed ?? 0) === 0) takeCard(es, card, foe.uid);
    },
    reset: (es) => { for (const e of here(es, "cloud")) giveBack(es, e.uid); },
    traits: (es, foe) => [{ id: "above", name: "Up in the cloud", says: "On the full and the middle turn a card of yours goes up: you choose which, or more than one. Choose none, and it takes the dearest you leave. On the dry turn it rains harder for each, and they all come down into your next hand and use nothing.", n: heldBy(es, foe.uid).length }],
    click: {
      up: {
        menu: (es) => (here(es, "cloud").length > 0 && wants(es) ? es.enc.piles.hand.map((h) => `up:${h.uid}`) : []),
        problem: (es, payload) => (here(es, "cloud").length === 0 ? "There is no cloud here." : !wants(es) ? "On the dry turn nothing goes up." : es.enc.piles.hand.some((h) => `up:${h.uid}` === payload) ? null : "That card is not in your hand."),
        name: (es, payload) => `Let it take ${es.game.content.cards[es.run.deck[cardIn(payload)]!.card]!.name}`,
        apply: (es, payload) => { const [foe] = here(es, "cloud"); takeCard(es, cardIn(payload), foe!.uid); keep(es, foe!.uid, { fed: (keptOf(es, foe!.uid).fed ?? 0) + 1 }); },
      },
    },
  },
  lights: string("lights", "Everything hangs on this one."), lights_green: string("lights_green", "Each turn it gives every string Block."), lights_white: string("lights_white", "Each turn it puts one more red lamp on."),
  queen: {
    reach: (es) => here(es, "ant").length === 0,
    traits: (es) => (here(es, "ant").length > 0 ? [{ id: "behind", name: "At the end of the road", says: "You get at her in a turn in which nobody is left on the road." }] : [{ id: "clear", name: "The way is clear", says: "For this turn you get at her." }]),
  },
  ant: { follows: true, traits: (es) => [{ id: "ants", name: "Ants on the road", says: `Each carries off a minute, and three on the dry turn. An ant has ${ANT} health.`, n: road(es) }] },
};
const wants = (es: EncSim): boolean => turnNow(now(es)) !== "dry";
const cardIn = (payload: string) => Number(payload.split(":")[1]) as never;

/** How many come up the steps this time: one more after each reset. */
const coming = (es: EncSim, n: number): number => n + Math.max(0, now(es).resets - 1);
export const WORDS: Readonly<Record<string, Word>> = {
  passes: { does: (es, n) => loseHp(es, YOU, n, BY), says: (n) => `${n} minutes of your night go by` },
  couples: { does: (es, n) => set(es, { carriages: (now(es).carriages ?? 2) + n }), says: () => "one more carriage is coupled on" },
  // What goes up has gone as his turn ended; what comes down does so once everybody is done.
  lifts: { does: () => undefined, says: () => "takes the dearest card you leave, if none went up this turn" },
  pours: { does: () => undefined, says: () => "everything up there comes down into your next hand" },
  greens: { does: (es, n) => { for (const e of here(es, ...STRINGS)) addBlock(es, { unit: "enemy", uid: e.uid }, n); }, says: (n) => `every string gains ${n} Block` },
  lamps: { does: (es, n) => set(es, { lamps: (now(es).lamps ?? LAMPS) + n }), says: () => "one more red lamp" },
  ants: {
    now: coming,
    does: (es, n) => {
      const [road] = here(es, "ant"), more = coming(es, n) * ANT;
      if (road === undefined) return comesIn(es, enemyId("ant"), 0, more);
      road.maxHp += more;
      healEnemy(es, road.uid, more);
    },
    says: (n) => `${n} more come up the steps`,
  },
};
export const COUNTED: Readonly<Record<string, (es: EncSim, s: Fight) => number>> = {
  carriage: (_, s) => s.carriages ?? 2,
  "turn since the last reset": (_, s) => (s.span ?? 3) - s.left + 1,
  "card in the cloud": (es) => here(es, "cloud").reduce((n, e) => n + heldBy(es, e.uid).length, 0),
  "red lamp": (_, s) => s.lamps ?? LAMPS,
  "ant on the road": road,
};
/** So many turns more, or fewer, this window has with the cock on the roof: late first, then early, by turns. */
export const shifted = (es: EncSim): number => (here(es, "zone").length === 0 ? 0 : now(es).resets % 2 === 0 ? 1 : -1);

export const PUTS: Readonly<Record<string, FoePut>> = {
  deadlock: { move: actionId("wait"), says: "Until you hit one of them, each waits for the other." },
  globe: { move: actionId("fails"), says: "With the glass broken, hardly anything it does works." },
  ...Object.fromEntries(STRINGS.map((id) => [id, { move: actionId("dark"), says: "Put out, it does nothing until the reset." }])),
};

const fight = inAct(2);
/** The second crab starts a move further on, so that they pinch by turns. */
const crabs = (c: CaseDef): CaseDef => ({ ...c, enemies: c.enemies.map((e, i) => (i === 1 ? { ...e, skip: 1 } : e)) });
/** Alone, each asks its own question; the reason for two together stands beside them. */
export const FIGHTS: readonly CaseDef[] = [
  fight("mailbox", "The Front Step", "normal", "phish"),
  fight("slats", "Behind the Slats", "normal", "shoot", "creep"),
  fight("bins", "The Bins", "normal", "garbage"),
  crabs(fight("veranda", "The Veranda", "normal", "deadlock", "deadlock")),
  fight("stilts", "Under the House", "normal", "recursion"),
  fight("boathouse", "The Boathouse", "normal", "rollback"),
  fight("drawer", "The Open Drawer", "normal", "fork", "fork", "fork", "fork"),
  fight("steps", "The Steps", "normal", "stairs"),
  // What one leaves is taken, and the forks want everything now.
  fight("galley", "The Galley", "normal", "fork", "fork", "garbage"),
  // The buoy wants a whole limit, and the forks want it first.
  fight("river", "High Water", "normal", "fork", "fork", "rollback"),
  // So many cards and no more: the dearest of the rest goes into the bin.
  fight("backdoor", "The Back Door", "normal", "stairs", "garbage"),
  // A parcel is one card more to count, and uses nothing.
  fight("school", "The School", "normal", "phish", "stairs"),
  // The crabs wait as long as one likes; the mail does not.
  crabs(fight("lounge", "The Lounge", "normal", "deadlock", "deadlock", "phish")),
  // The hard blow for the root lies in the parcel, and has its price.
  fight("patio", "The Patio", "normal", "shoot", "creep", "phish"),

  fight("fir", "The Plastic Fir", "elite", "loop"),
  fight("roof", "The Tin Roof", "elite", "zone"),
  fight("snow", "The Guest Room", "elite", "globe"),
  // The reset the buoy waits for comes late, and then early.
  fight("mooring", "The Mooring", "elite", "rollback", "zone"),
  // Small ones that want it now, while one saves up for the one hard blow.
  fight("toys", "The Playroom", "elite", "fork", "fork", "loop"),

  fight("cloud", "The Thunderstorm", "boss", "cloud"),
  fight("lights", "The House Front", "boss", "lights", "lights_green", "lights_white"),
  fight("queen", "The Ant Road", "boss", "ant", "queen"),
];
/** Where one meets each of them alone: these may stand on the act's first rows. */
export const ALONE: readonly string[] = ["mailbox", "slats", "bins", "veranda", "stilts", "boathouse", "drawer", "steps"];
