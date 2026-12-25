// The third act: the big city in the snow, its offices, lobbies and server halls. Each foe is its moves (FOES) and, by the same id, what it does beside them
// (WAYS); all of it is shown beforehand. A deck of this act does about 11 damage or 9 Block with 1 of the limit.

import type { CardUid, CaseDef, EncSim, EnemyDef, EnemyState, EnemyUid, FoeHit, Op } from "../../../packages/core/src/index.ts";
import { actionId, addBlock, changeEnergy, dealHit, defeatEnemies, enemyId, loseHp, movesNow, rollBelow, showMove, shuffled } from "../../../packages/core/src/index.ts";
import { BY, YOU, aside, byClock, cardsPlayed, comesIn, each, foesOf, here, holdBack, holds, inAct, keptOf, move, ruled, strikes, trait, type Way, type Word } from "./foe.ts";
import { LETTER } from "./given.ts";
import { nightOf, now, set, turnNext, turnNow, type Fight, type Turn } from "./night.ts";
import { limit } from "./words.ts";

const { foe, byTheClock } = foesOf(3);
const summon = (enemy: string, count: number, upTo: number): Op => ({ op: "summon", enemy: enemyId(enemy), count, upTo, before: true });

/** After so many cards the turnstile locks, and what its bar does then. */
const TURNS_OF_THE_BAR = 3, BAR = 5;
/** The least a card uses that takes the printer a whole turn more. */
const DEAR = 3;
/** Turns until the shutter is down, and what the first push costs. */
const COMES_DOWN = 3, PUSH = 2;
/** The jacket falls in on itself with so much left. */
const EMPTY = 15;
/** Whom the pager calls, one after the other; after the last it begins again. */
const CALLED = ["meeting", "race", "printer", "regression"] as const;
/** The floors of the goods lift, the turn it comes two of them at once, and the blow that holds it. */
const FLOORS = 7, SKIPS = 4, STOPS = 30;
/** What lies in the flap on each of the three turns. */
const LENDS: Readonly<Record<Turn, number>> = { full: 1, middle: 2, dry: 3 };
/** So much gets through the toll gate in a turn. */
const LANE = 70;
/** So many lamps are enough for a blow; and what a mast has to lose in one turn to be dark until the reset. */
const VOTES = 3, DARK = 26;

/**
 * What these foes go by. `dues`: after how many cards each robot is there this turn. `copy`: what your last card did, for the printer;
 * `busy`: it is still on last turn's. `ajar`: the cabinet whose door opens, and the turn it does. `down`: turns until the shutter is, 0 once it
 * is; `pushed`: how often. `skips`: the next turn deals nothing. `points`: the card under the sleeve. `calls`: how many the pager has fetched.
 * `floor`: the lift's. `loans`: since it last collected; `lent`: the turn of the last. `waits`: damage in the lane. `masts`: the five, in the order
 * their lamps go out by themselves; `dark`: those put out until the reset.
 */
export type Red = {
  readonly dues?: Readonly<Record<string, number>>;
  readonly copy?: { readonly hit: number; readonly block: number; readonly dear: boolean; readonly busy?: true } | null;
  readonly ajar?: { readonly uid: EnemyUid; readonly turn: number };
  readonly down?: number; readonly pushed?: number; readonly skips?: boolean;
  readonly points?: CardUid | null;
  readonly calls?: number; readonly floor?: number;
  readonly loans?: number; readonly lent?: number;
  readonly waits?: number;
  readonly masts?: readonly EnemyUid[]; readonly dark?: readonly EnemyUid[];
};
const red = (es: EncSim): Red => now(es).red ?? {};
const put = (es: EncSim, r: Partial<Red>): void => set(es, { red: { ...red(es), ...r } });
const key = (es: EncSim, what: string, turn: number): never => `santa/${what}/${es.enc.key}/${turn}` as never;

/** As much health on Regular as on Hard: one in three of the rooms these three have to themselves was over before anybody in it had moved (first runs, 25 December 2026). */
const asOnHard = (def: EnemyDef): EnemyDef => ({ ...def, hp: def.hardBaseHp ?? def.hp });

export const FOES: readonly EnemyDef[] = [
  asOnHard(byTheClock("race", "Race Condition", "regular", 130, [], move("bump", "Runs into you", "club", strikes(8)), move("ram", "Rams you", "club", strikes(9)), move("crash", "Gets the socket", "club", strikes(12)))),
  asOnHard(foe("printer", "Printer", "regular", 205, [], move("print", "Prints it", "club", strikes(each(7, 1, "damage your last card did")), limit("prints", 0)))),
  foe("turnstile", "Rate Limit", "regular", 69, [], move("push", "Pushes back", "club", strikes(5))),
  asOnHard(byTheClock("balancer", "Load Balancer", "regular", 145, [trait("shared", "One rail", "What one of them loses, all three lose. They fall together.")], move("hum", "Hums", "fist", strikes(4)), move("heat", "Runs hot", "flame", strikes(5)), move("surge", "Surges", "flame", strikes(8)))),
  ruled(foe("update", "Update", "regular", 215, [], move("roll", "Comes down a bit", "club", strikes(9)), move("crash", "Is down", "club", strikes(18), limit("skips", 0)), move("lie", "Lies in the way", "club", strikes(8)))),
  foe("meeting", "Meeting", "regular", 41, [], move("talk", "One more thing", "fist", strikes(4))),
  byTheClock("pointer", "Null Pointer", "regular", 190, [], move("wave", "Waves a sleeve", "fist", strikes(9)), move("slap", "Slaps", "fist", strikes(12)), move("grip", "Grips you", "fist", strikes(15))),
  foe("regression", "Regression", "regular", 215, [], move("pass", "Passes", null, holds(12)), move("fail", "Fails", "bite", strikes(24))),

  foe("pager", "Pager", "elite", 125, [], move("ring", "Rings", null, limit("fetches", 1))),
  ruled(foe("deadline", "Deadline", "elite", 260, [], move("comes", "Comes down a floor", "club", strikes(7)), move("lands", "Is here", "club", strikes(45)))),
  byTheClock("mock", "Mock", "elite", 205, [], move("shove", "Pushes them in front", "earth", strikes(6), summon("parcel", 2, 6)), move("rustle", "Pushes more in front", "earth", strikes(7), summon("parcel", 2, 6)), move("topple", "Falls on you", "earth", strikes(each(8, 3, "parcel left")), limit("flattens", 0))),
  foe("parcel", "Empty Parcel", "elite", 1, [trait("empty", "There is nothing in it", "It stops one blow, however hard. Nothing reaches who stands behind it while one is left, a blow at every foe neither.")], move("stand", "Stands in front", null)),

  byTheClock("debt", "Technical Debt", "boss", 400, [], move("fee", "Takes a fee", "fist", strikes(8)), move("charge", "Takes a charge", "fist", strikes(11)), move("collect", "Collects", "fist", strikes(12, each(1, 1, "loan you took")))),
  byTheClock("bottleneck", "Bottleneck", "boss", 320, [], move("drop", "The barrier drops", "club", strikes(5), limit("queues", 2)), move("drop2", "The barrier drops", "club", strikes(7), limit("queues", 2)), move("open", "The barrier stays up", "club", strikes(5), limit("queues", 2))),
  ruled(foe("car", "In the Lane", "boss", 15, [], move("through", "Gets through", "club", strikes(5), limit("gone", 0)), move("waits", "Waits", null))),
  ruled(aside(byTheClock("consensus", "Consensus", "boss", 120, [], move("nod", "It is agreed", "club", strikes(16)), move("motion", "It is agreed", "club", strikes(21)), move("decree", "It is agreed", "club", strikes(34))), move("votes", "Votes", null), move("silent", "Has no vote", null))),
];

// ---- the two robots ----

const due = (es: EncSim, uid: EnemyUid): number => red(es).dues?.[uid] ?? 1;
const race: Way = {
  turn: (es) => {
    const robots = here(es, "race"), after = shuffled(es.run.seed, key(es, "race", es.enc.turn), [1, 2, 3, 4]);
    put(es, { dues: Object.fromEntries(robots.map((e, i) => [e.uid, after[i % after.length]!])) });
  },
  played: (es) => { for (const e of here(es, "race")) if (cardsPlayed(es) >= due(es, e.uid)) movesNow(es, e.uid); },
  traits: (es, foe) => {
    const n = due(es, foe.uid) - cardsPlayed(es);
    return [foe.moved === true || n <= 0 ? { id: "there", name: "Has been there", says: "It has had its turn and does nothing more until the next." } : { id: "due", name: "Is there after", says: `It is there after ${n === 1 ? "your next card" : `${n} more cards`}, and hits you at once. Play fewer, and it comes as your turn ends.`, n }];
  },
};

// ---- the shutter ----

const down = (es: EncSim): number => red(es).down ?? COMES_DOWN;
/** What the next push of the shutter uses, and what lies in the bank's flap: what the page writes on the two buttons. */
export const presses = (s: Fight): { readonly push: number; readonly loan: number } => ({ push: PUSH + (s.red?.pushed ?? 0), loan: LENDS[turnNow(s)] });
const pushCosts = (es: EncSim): number => presses(now(es)).push;
const update: Way = {
  after: (es) => { if (here(es, "update").length > 0) put(es, { down: Math.max(0, down(es) - 1) }); },
  // Shown after it has come down a bit.
  move: (es) => (down(es) === 1 ? "crash" : down(es) === 0 ? "lie" : "roll"),
  takes: (es, _, amount) => (down(es) === 0 ? Math.floor(amount * 1.5) : amount),
  traits: (es) => (down(es) === 0
    ? [{ id: "weak", name: "Installed", says: "It lies there and takes half as much again from every hit." }]
    : [{ id: "down", name: "Comes down in", says: `${down(es) === 1 ? "It is down as this turn ends" : `It is down in ${down(es)} turns, this one counted`}: one hard blow, and your next turn deals you no cards. From then on it takes half as much again. A push for ${pushCosts(es)} of your limit gives you a turn more, and the next push uses 1 more.`, n: down(es) }]),
  click: {
    push: {
      menu: (es) => (here(es, "update").length > 0 && down(es) > 0 && es.enc.player.energy >= pushCosts(es) ? ["push"] : []),
      problem: (es) => (here(es, "update").length === 0 ? "There is nothing to push up." : down(es) === 0 ? "It is down." : es.enc.player.energy < pushCosts(es) ? `That uses ${pushCosts(es)} of your limit.` : null),
      name: (es) => `Remind me later: ${pushCosts(es)} of your limit for a turn more`,
      apply: (es) => { changeEnergy(es, -pushCosts(es)); put(es, { down: down(es) + 1, pushed: (red(es).pushed ?? 0) + 1 }); for (const e of here(es, "update")) showMove(es, e.uid, actionId("roll")); },
    },
  },
};

// ---- the lift ----

const floor = (es: EncSim): number => red(es).floor ?? FLOORS;
const held = (es: EncSim, e: EnemyState): boolean => keptOf(es, e.uid).fed === 1;
const deadline: Way = {
  hit: (es, foe, _, lost) => { if (lost < STOPS) return; set(es, { kept: { ...now(es).kept, [foe.uid]: { ...keptOf(es, foe.uid), fed: 1 } } }); showMove(es, foe.uid, actionId("comes")); },
  after: (es) => {
    for (const e of here(es, "deadline")) if (!held(es, e)) put(es, { floor: floor(es) === 1 ? FLOORS : Math.max(1, floor(es) - (es.enc.turn === SKIPS ? 2 : 1)) });
  },
  move: (es) => (floor(es) === 1 ? "lands" : "comes"),
  traits: (es, foe) => [
    { id: "floor", name: "Floors to go", says: `${floor(es) === 1 ? "It is here as this turn ends" : "It comes down one a turn"}, and hits once, harder than anything else tonight. ${held(es, foe) ? "It is held where it is for this turn." : `One blow for ${STOPS} or more holds it for a turn.`}`, n: floor(es) },
    ...(es.enc.turn <= SKIPS && floor(es) > 2 ? [{ id: "sooner", name: "Brought forward", says: es.enc.turn === SKIPS ? "As this turn ends it comes down two floors." : `In ${SKIPS - es.enc.turn} ${SKIPS - es.enc.turn === 1 ? "turn" : "turns"} it comes down two floors at once.`, n: SKIPS - es.enc.turn + 1 }] : []),
  ],
};

// ---- the toll gate ----

const queue = (es: EncSim): readonly EnemyState[] => here(es, "car");
/** What of a blow gets through the gate; the rest waits in the lane. */
export function through(es: EncSim, { foe, amount }: FoeHit): number {
  const gate = here(es, "bottleneck").find((e) => e.uid === foe);
  if (gate === undefined) return amount;
  const passes = Math.min(amount, Math.max(0, LANE - (keptOf(es, foe).lost ?? 0)));
  if (passes < amount) put(es, { waits: (red(es).waits ?? 0) + amount - passes });
  return passes;
}

// ---- the five masts ----

/** The one whose lamp is out by itself on a turn: another each time, until all have been. */
const outOn = (es: EncSim, turn: number): EnemyUid | undefined => { const { masts = [] } = red(es); return masts[(turn - 1) % masts.length]; };
const lit = (es: EncSim, turn: number, dark: readonly EnemyUid[]): readonly EnemyState[] => { const out = outOn(es, turn); return here(es, "consensus").filter((e) => e.uid !== out && !dark.includes(e.uid)); };
/** What one of them shows for a turn: the first whose lamp is on strikes for all, if there are enough of them. */
function vote(es: EncSim, foe: EnemyState, turn: number, dark: readonly EnemyUid[], strikes: string): string {
  const on = lit(es, turn, dark);
  return !on.some((e) => e.uid === foe.uid) ? "silent" : on.length >= VOTES && on[0]!.uid === foe.uid ? strikes : "votes";
}
const countVotes = (es: EncSim): void => { for (const e of here(es, "consensus")) showMove(es, e.uid, actionId(vote(es, e, es.enc.turn, red(es).dark ?? [], byClock(es, e, turnNow(now(es)))))); };
const consensus: Way = {
  turn: (es, fresh) => {
    if (fresh) put(es, { dark: [] });
    if (es.enc.turn > 1) return;
    put(es, { masts: shuffled(es.run.seed, key(es, "masts", 1), here(es, "consensus").map((e) => e.uid)) });
    countVotes(es);
  },
  hit: (es, foe, { lost = 0 }) => { if (lost < DARK || (red(es).dark ?? []).includes(foe.uid)) return; put(es, { dark: [...(red(es).dark ?? []), foe.uid] }); countVotes(es); },
  // Two are no majority, whatever they think.
  beaten: (es) => { const left = here(es, "consensus"); if (left.length < VOTES) defeatEnemies(es, left.map((e) => e.uid), "fled"); else countVotes(es); },
  move: (es, foe, its) => vote(es, foe, es.enc.turn + 1, now(es).left === 1 ? [] : (red(es).dark ?? []), its),
  traits: (es, foe) => {
    const { turn } = es.enc, isDark = (red(es).dark ?? []).includes(foe.uid), out = outOn(es, turn) === foe.uid, more = DARK - (keptOf(es, foe.uid).lost ?? 0);
    const next = Array.from({ length: Math.max(0, now(es).left - 1) }, (_, i) => i + 1).find((i) => outOn(es, turn + i) === foe.uid);
    return [
      isDark ? { id: "dark", name: "Dark", says: "It has no vote until the reset." } : out ? { id: "out", name: "Out by itself", says: "Its lamp is out for this turn, and it has no vote." } : { id: "vote", name: "Votes", says: `Its lamp is on. With ${VOTES} or more on, one blow falls, hardest on the dry turn. Take ${more} more health off it this turn and it is dark until the reset. With three of the five beaten it is over.`, n: more },
      ...(next !== undefined && !isDark ? [{ id: "outsoon", name: "Out by itself soon", says: next === 1 ? "Next turn its lamp is out." : `In ${next} turns its lamp is out.`, n: next }] : []),
    ];
  },
};

const chairs = (es: EncSim): readonly EnemyState[] => here(es, "meeting");
const bested = (es: EncSim): CardUid | null => { const uid = nightOf(es.run)?.bested; return uid === undefined || es.run.deck[uid] === undefined ? null : uid; };
const nameOf = (es: EncSim, uid: CardUid): string => es.game.content.cards[es.run.deck[uid]!.card]!.name;
const canLend = (es: EncSim): boolean => red(es).lent !== es.enc.turn;

export const WAYS: Readonly<Record<string, Way>> = {
  race, update, deadline, consensus,
  printer: {
    turn: (es) => { if (red(es).copy?.busy !== true) put(es, { copy: null }); },
    after: (es) => { const { copy } = red(es); put(es, { copy: copy?.dear === true && copy.busy !== true ? { ...copy, busy: true } : null }); },
    traits: (es) => {
      const { copy } = red(es);
      return [copy?.busy === true ? { id: "printing", name: "Still printing", says: "It does to you now what your last card did last turn. What you play this turn it does not copy." }
        : copy?.dear === true ? { id: "warming", name: "Warming up", says: `Your last card used ${DEAR} or more: it does nothing this turn, and does it to you next turn. Play a cheaper one after it and it copies that.` }
        : { id: "copies", name: "Copies your last card", says: `As your turn ends it does to you what the last card you played did: as much damage, on top of its own, and as much Block for itself. One that used ${DEAR} or more takes it the whole next turn.` }];
    },
  },
  turnstile: {
    played: (es) => { if (cardsPlayed(es) === TURNS_OF_THE_BAR) for (const _ of here(es, "turnstile")) dealHit(es, BY, null, YOU, BAR, false); },
    traits: (es) => { const n = TURNS_OF_THE_BAR - cardsPlayed(es); return [n > 0 ? { id: "bar", name: "Cards until it locks", says: `After ${n === 1 ? "one more card" : `${n} more cards`} it locks for the rest of the turn, and its bar hits you for ${BAR}. Beaten, it locks no more.`, n } : { id: "locked", name: "Locked", says: "You play no more cards this turn, unless it is beaten." }]; },
  },
  balancer: {
    turn: (es, fresh) => {
      const cabinets = here(es, "balancer");
      if (fresh && cabinets.length > 0) put(es, { ajar: { uid: cabinets[rollBelow(es.run.seed, key(es, "ajar", es.enc.turn), 0, cabinets.length)]!.uid, turn: es.enc.turn + rollBelow(es.run.seed, key(es, "ajar", es.enc.turn), 1, now(es).left) } });
    },
    // The engine's own twins (`shares`) feel it as a hit each, and a card would say it hits three times.
    hit: (es, foe, _, lost) => { for (const e of here(es, "balancer")) if (e.uid !== foe.uid) loseHp(es, { unit: "enemy", uid: e.uid }, lost, BY); },
    beaten: (es) => void defeatEnemies(es, here(es, "balancer").map((e) => e.uid), "killed"),
    takes: (es, foe, amount) => { const { ajar } = red(es); return ajar?.uid === foe.uid && ajar.turn === es.enc.turn ? amount : Math.ceil(amount / 2); },
    traits: (es, foe) => {
      const { ajar } = red(es), n = ajar?.uid === foe.uid ? ajar.turn - es.enc.turn : -1;
      return n < 0 ? [{ id: "shut", name: "Door shut", says: "A hit on it is spread over all three and does half." }] : n === 0 ? [{ id: "ajar", name: "Door open", says: "This turn what hits it does all of its damage." }] : [{ id: "opens", name: "Its door opens", says: `${n === 1 ? "Next turn" : `In ${n} turns`} its door stands open, for that turn: what hits it then does all of its damage. Until then a hit on it does half.`, n }];
    },
  },
  meeting: {
    ends: (es) => { const all = chairs(es), leave = Math.floor(all.length / 2); if (cardsPlayed(es) === 0 && leave > 0) defeatEnemies(es, all.slice(-leave).map((e) => e.uid), "fled"); },
    traits: (es) => { const n = Math.floor(chairs(es).length / 2); return n === 0 ? [{ id: "lastchair", name: "Will not leave", says: "It is the last one in the room and has all night." }] : [{ id: "quiet", name: "Until nobody says anything", says: `End a turn without playing a card and ${n === 1 ? "one of them gets" : `${n} of them get`} up and leave${n === 1 ? "s" : ""}, before the others go on.`, n }]; },
  },
  pointer: {
    dealt: (es) => {
      if (here(es, "pointer").length === 0) return;
      const hand = es.enc.piles.hand.map((h) => h.uid).filter((uid) => es.run.deck[uid]?.card !== LETTER);
      put(es, { points: hand.length === 0 ? null : hand[rollBelow(es.run.seed, key(es, "sleeve", es.enc.turn), 0, hand.length)]! });
    },
    takes: (_, __, amount, source) => (source?.src === "module" ? amount : Math.ceil(amount / 2)),
    ends: (es) => { if (cameOut(es)) for (const e of here(es, "pointer")) dealHit(es, BY, null, { unit: "enemy", uid: e.uid }, (e.hp <= EMPTY ? e.hp : Math.floor(e.hp / 2)) + e.block, false); },
    traits: (es) => {
      const { points } = red(es), at = points != null && es.enc.piles.hand.some((h) => h.uid === points) ? [{ id: "sleeve", name: `Points at ${nameOf(es, points)}`, says: "You cannot play that card this turn." }] : [];
      return [...at, { id: "nobody", name: "There is nobody in it", says: `A hit goes into the cloth and does half. End a turn by using up the last of your limit, and half of what is left of it falls in; at ${EMPTY} or less, all of it.` }];
    },
  },
  regression: {
    takes: (es, _, amount, source) => (source?.src === "card" && source.card === bested(es) ? 0 : amount),
    traits: (es) => { const uid = bested(es); return uid === null ? [] : [{ id: "remembers", name: `Remembers ${nameOf(es, uid)}`, says: "That card finished it in the first house tonight. It does nothing to it now." }]; },
  },
  pager: {
    hit: (es, foe) => holdBack(es, foe.uid, true),
    traits: (es, foe) => { const next = es.game.content.enemies[CALLED[(red(es).calls ?? 0) % CALLED.length] as never]!.name; return [foe.intent?.hesitate === true ? { id: "answered", name: "Quiet", says: "Somebody has answered. It rings again next turn." } : { id: "rings", name: "Rings", says: `Hit it with anything at all and it is quiet for this turn. If nobody answers it fetches somebody, who stays: ${next}. The one after that is bigger.` }]; },
  },
  mock: { reach: (es) => here(es, "parcel").length === 0 },
  parcel: { follows: true },
  debt: {
    after: (es) => { if (turnNow(now(es)) === "dry") put(es, { loans: 0 }); },
    traits: (es) => { const n = presses(now(es)).loan; return [canLend(es) ? { id: "flap", name: "In the flap", says: `${n} of your limit, if you want it. Your next reset gives ${n + 1} less, and on the dry turn it collects with one blow more.`, n } : { id: "taken", name: "Taken", says: "There is more in the flap next turn." }]; },
    click: {
      loan: {
        menu: (es) => (here(es, "debt").length > 0 && canLend(es) ? ["loan"] : []),
        problem: (es) => (here(es, "debt").length === 0 ? "Nobody lends you anything here." : canLend(es) ? null : "You have taken what was in it."),
        name: (es) => { const n = presses(now(es)).loan; return `Take the ${n}: your next reset gives ${n + 1} less`; },
        apply: (es) => { const n = presses(now(es)).loan; put(es, { loans: (red(es).loans ?? 0) + 1, lent: es.enc.turn }); set(es, { owed: now(es).owed + n + 1 }); changeEnergy(es, n); },
      },
    },
  },
  bottleneck: {
    // What waited comes in as the turn begins, as much of it as gets through; the reset clears the lane.
    turn: (es, fresh) => {
      const n = red(es).waits ?? 0, [gate] = here(es, "bottleneck");
      if (n === 0) return;
      put(es, { waits: 0 });
      if (!fresh && gate !== undefined) dealHit(es, BY, null, { unit: "enemy", uid: gate.uid }, n, false);
    },
    traits: (es, foe) => {
      const room = Math.max(0, LANE - (keptOf(es, foe.uid).lost ?? 0)), n = red(es).waits ?? 0;
      return [{ id: "lane", name: "Gets through this turn", says: `So much damage and no more. What is too much waits in the lane and arrives next turn. The reset clears the lane.`, n: room }, ...(n > 0 ? [{ id: "waiting", name: "Waits in the lane", says: now(es).left === 1 ? "The reset clears it: this damage is lost." : "It arrives as your next turn begins.", n }] : [])];
    },
  },
  car: {
    follows: true,
    move: (es, foe) => (queue(es)[0]?.uid === foe.uid || turnNext(now(es)) === "dry" ? "through" : "waits"),
    beaten: (es) => { const [first] = queue(es); if (first !== undefined && !first.justIn) showMove(es, first.uid, actionId("through")); },
    traits: (es, foe) => { const at = queue(es).findIndex((e) => e.uid === foe.uid) + 1; return [{ id: "line", name: "In the lane", says: "One gets through each turn, the first. On the dry turn the barrier stays up and all of them come. One that is beaten is out of the line.", n: at }]; },
  },
};
/** Whether he used up the last of it this turn. */
const cameOut = (es: EncSim): boolean => es.enc.player.energy === 0 && now(es).used > 0;

/** Why a card cannot be played: the bar is locked, or the sleeve points at it. */
export const refused = (es: EncSim, card: CardUid): string | null =>
  cardsPlayed(es) >= TURNS_OF_THE_BAR && here(es, "turnstile").length > 0 ? "The bar is locked until your next turn." : red(es).points === card && here(es, "pointer").length > 0 ? "The sleeve points at it. It does nothing this turn." : null;
export const skips = (es: EncSim): boolean => red(es).skips === true;
/** The hand that was not dealt is behind him. */
export const dealt = (es: EncSim): void => { if (skips(es)) put(es, { skips: false }); };
/** A card of his is done: what it did, for the printer; `gained`: the Block that came of it; `size`: what it used. */
export function copied(es: EncSim, card: CardUid, size: number): void {
  if (here(es, "printer").length === 0) return;
  const { copy } = red(es);
  if (copy?.busy === true) return;
  const dear = size >= DEAR;
  put(es, { copy: { hit: es.enc.turnState.dealt ?? 0, block: now(es).gained ?? 0, dear } });
  for (const e of here(es, "printer")) holdBack(es, e.uid, dear);
}

export const WORDS: Readonly<Record<string, Word>> = {
  prints: { now: (es) => red(es).copy?.block ?? 0, does: (es, _, by) => { const n = red(es).copy?.block ?? 0; if (n > 0) addBlock(es, { unit: "enemy", uid: by }, n); }, says: (n) => (n > 0 ? `gains the ${n} Block your last card gave you` : "gains the Block your last card gave you") },
  skips: { does: (es) => put(es, { skips: true }), says: () => "your next turn deals you no cards" },
  fetches: { does: (es) => { const { calls = 0 } = red(es); put(es, { calls: calls + 1 }); comesIn(es, CALLED[calls % CALLED.length]!, es.enc.enemies.length); }, says: () => "fetches somebody" },
  // Then the way to it is open, until it has pushed new ones in front.
  flattens: { does: (es) => void defeatEnemies(es, here(es, "parcel").map((e) => e.uid), "fled"), says: () => "every parcel under it is flat" },
  queues: { does: (es, n) => { for (let i = 0; i < n; i++) comesIn(es, "car", es.enc.enemies.findIndex((e) => e.enemy === "bottleneck")); }, says: (n) => `${n} cars join the lane` },
};
export const COUNTED: Readonly<Record<string, (es: EncSim, s: Fight) => number>> = {
  "damage your last card did": (es) => red(es).copy?.hit ?? 0,
  "parcel left": (es) => here(es, "parcel").length,
  "loan you took": (es) => red(es).loans ?? 0,
};

const fight = inAct(3);
const five = (id: string): readonly string[] => Array.from({ length: 5 }, () => id);
/** Alone, each asks its own question; the reason for two together stands beside them. */
export const FIGHTS: readonly CaseDef[] = [
  fight("corridor", "The Corridor", "normal", "printer"),
  fight("socket", "The Socket", "normal", "race", "race"),
  fight("racks", "The Server Hall", "normal", "balancer", "balancer", "balancer"),
  fight("shutter", "The Shutter", "normal", "update"),
  fight("boardroom", "The Boardroom", "normal", ...five("meeting")),
  fight("jacket", "The Empty Office", "normal", "pointer"),
  fight("cuckoo", "The Night Shift", "normal", "regression"),
  // One of them is there after so many cards, and after three there are no more.
  fight("lobby", "The Lobby", "normal", "turnstile", ["race", 100]),
  // Three cards, and the last of them is copied.
  fight("copyshop", "The Copy Room", "normal", ["turnstile", 55], ["printer", 120]),
  // A turn without a card sends the chairs away, and gives the printer nothing to print.
  fight("minutes", "The Long Table", "normal", "meeting", "meeting", "meeting", ["printer", 100]),
  // To come out at nothing takes many cards, and the robot is there after a few.
  fight("office", "The Open Office", "normal", ["pointer", 80], ["race", 50]),
  // The turn without a hand is a turn without a card.
  fight("training", "The Training Room", "normal", "meeting", "meeting", "meeting", ["update", 110]),
  // Few cards, and one of them does nothing.
  fight("reception", "The Reception", "normal", ["turnstile", 50], ["regression", 105]),

  fight("sill", "The Night Desk", "elite", "meeting", "meeting", "pager"),
  fight("lift", "The Goods Lift", "elite", "deadline"),
  fight("foyer", "The Foyer", "elite", "parcel", "parcel", "mock"),
  // Something small for the pager every turn, and only three cards to do it with.
  fight("gate", "The Side Entrance", "elite", ["turnstile", 95], ["pager", 160]),
  // The parcels want many small blows, and the robot counts them.
  fight("wrapping", "The Tree in the Hall", "elite", "parcel", "parcel", ["mock", 150], ["race", 60]),

  fight("debt", "The Bank", "boss", "debt"),
  fight("bottleneck", "The Toll Gate", "boss", "car", "car", "bottleneck"),
  fight("consensus", "The Car Park", "boss", ...five("consensus")),
];
/** Where one meets each of them alone, or the bar with the one who stands behind it: these may stand on the act's first rows. */
export const ALONE: readonly string[] = ["corridor", "socket", "racks", "shutter", "boardroom", "jacket", "cuckoo", "lobby"];
