// The third act: the big city in the snow, its offices, lobbies and server halls. Each foe is its moves (FOES) and, by the same id, what it does beside them
// (WAYS); all of it is shown beforehand. A deck of this act does about 11 damage or 9 Block for 1 token.

import type { CardUid, CaseDef, EncSim, EnemyDef, EnemyState, EnemyUid, FoeHit, Op } from "../../../packages/core/src/index.ts";
import { actionId, addBlock, changeEnergy, dealHit, defeatEnemies, enemyId, loseHp, movesNow, rollBelow, showMove, shuffled } from "../../../packages/core/src/index.ts";
import { BY, YOU, aside, byClock, cardsPlayed, comesIn, each, first, foesOf, grows, here, hitOf, holdBack, idle, inAct, keptOf, move, ruled, still, strikes, tokens, trait, twoWays, type Way, type Word } from "./foe.ts";
import { LETTER } from "./given.ts";
import { nightOf, now, set, turnNext, turnNow, type Fight, type Turn } from "./night.ts";
import { limit } from "./words.ts";

const { foe, byTheClock } = foesOf(3);
const summon = (enemy: string, count: number, upTo: number): Op => ({ op: "summon", enemy: enemyId(enemy), count, upTo, before: true });

/** After so many cards the turnstile locks, and what its bar does then. */
const TURNS_OF_THE_BAR = 3, BAR = 5;
/** The least a card costs that takes the printer a whole turn more. */
const DEAR = 3;
/** Turns until the shutter is down, and what the first push costs. */
const COMES_DOWN = 3, PUSH = 2;
/** The jacket falls in on itself with so much left. */
const EMPTY = 15;
/** Whom the pager calls, one after the other; after the last it begins again. */
const CALLED = ["meeting", "race", "printer", "regression"] as const;
/** The floors of the goods lift, the turn it comes two of them at once, and the hit that holds it. */
const FLOORS = 7, SKIPS = 4, STOPS = 30;
/** What lies in the flap on each of the three turns. */
const LENDS: Readonly<Record<Turn, number>> = { full: 1, middle: 2, dry: 3 };
/** So much gets through the toll gate in a turn. */
const LANE = 70;
/** So many votes are enough for a hit; and what a mast has to lose in one turn to be dark until the clock resets, on Regular and on Hard. */
const VOTES = 3;
const darkAt = (es: EncSim): number => (es.run.difficulty === "hard" ? 32 : 26);

/**
 * What these foes go by. `dues`: after how many cards each robot is there this turn. `copy`: what your last card did, for the printer;
 * `busy`: it is still on last turn's. `ajar`: the cabinet whose door opens, and the turn it does. `down`: turns until the shutter is, 0 once it
 * is; `pushed`: how often. `skips`: the next turn deals nothing. `points`: the card under the sleeve. `calls`: how many the pager has fetched.
 * `floor`: the lift's. `loans`: since it last collected; `lent`: the turn of the last. `waits`: damage in the lane. `masts`: the five, in the order
 * their lamps go out by themselves; `dark`: those put out until the clock resets.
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

// Two bosses with numbers of their own on Regular, where they ended 9 of the 12 first runs that were lost in this act (players, 26 December 2026).
const bank = (hp: number, fee: number, charge: number, collect: number, ...more: readonly Op[]): EnemyDef => byTheClock("debt", "Technical Debt", "boss", hp, [], move("fee", "Takes a fee", "fist", strikes(fee)), move("charge", "Takes a charge", "fist", strikes(charge)), move("collect", "Collects", "fist", strikes(collect, each(1, 1, "loan you took")), ...more));
type Votes = ReturnType<typeof each>;
const masts = (nod: Votes, motion: Votes, decree: Votes): EnemyDef => ruled(aside(byTheClock("consensus", "Consensus", "boss", 130, [trait("three", "Three of five", "When 3 of the 5 are dead, you have won.")], move("nod", "It is agreed", "club", strikes(nod)), move("motion", "It is agreed", "club", strikes(motion)), move("decree", "It is agreed", "club", strikes(decree))), idle("votes", "Votes", "does not hit you itself"), idle("silent", "Has no vote")));

export const FOES: readonly EnemyDef[] = [
  asOnHard(byTheClock("race", "Race Condition", "regular", 130, [], move("bump", "Runs into you", "club", strikes(8)), move("ram", "Rams you", "club", strikes(9)), move("crash", "Slams into you", "club", strikes(12)))),
  asOnHard(foe("printer", "Printer", "regular", 205, [], move("print", "Prints it", "club", strikes(each(7, 1, "the damage of your last card")), limit("prints", 0)))),
  foe("turnstile", "Rate Limit", "regular", 69, [], move("push", "Pushes back", "club", strikes(5))),
  asOnHard(byTheClock("balancer", "Load Balancer", "regular", 145, [trait("shared", "One rail", "All three share the same health, so they die together.")], move("hum", "Hums", "fist", strikes(4)), move("heat", "Runs hot", "flame", strikes(5)), move("surge", "Surges", "flame", strikes(8)))),
  ruled(foe("update", "Update", "regular", 215, [], move("roll", "Comes down a bit", "club", strikes(9)), move("crash", "Is down", "club", strikes(18), limit("skips", 0)), move("lie", "Lies in the way", "club", strikes(11)))),
  foe("meeting", "Meeting", "regular", 41, [], move("talk", "One more thing", "fist", strikes(4))),
  byTheClock("pointer", "Null Pointer", "regular", 190, [], move("wave", "Waves a sleeve", "fist", strikes(9)), move("slap", "Slaps", "fist", strikes(12)), move("grip", "Grips you", "fist", strikes(15))),
  // The first time it fails, a third softer: of the 12 first runs on Hard that ended in an ordinary room here, 9 ended in turn 2 or 3 (players, 26 December 2026).
  first(aside(foe("regression", "Regression", "regular", 215, [], move("pass", "Passes", "bite", strikes(10)), move("fail", "Fails", "bite", strikes(24))), move("slip", "Fails a little", "bite", strikes(16))), "pass", "slip"),

  // The four hacker houses of the act cost 2 to 4 health each where The Copy Room costs 6 (players, 320 runs on Hard, 26 December 2026). They came up by their hits, and by what grows from turn to turn.
  ruled(aside(foe("pager", "Pager", "elite", 125, [], move("ring", "Rings", "club", strikes(8), limit("fetches", 1))), move("buzz", "Buzzes", "club", strikes(8)))),
  ruled(foe("deadline", "Deadline", "elite", 260, [], move("comes", "Comes down a floor", "club", strikes(each(10, 2, "floor it has come down"))), move("lands", "Is here", "club", strikes(45)))),
  byTheClock("mock", "Mock", "elite", 205, [], move("shove", "Pushes them in front", "earth", strikes(9), summon("parcel", 2, 6)), move("rustle", "Pushes more in front", "earth", strikes(10), summon("parcel", 2, 6)), move("topple", "Falls on you", "earth", strikes(each(11, 4, "parcel left")), limit("flattens", 0))),
  foe("parcel", "Empty Parcel", "elite", 1, [trait("empty", "There is nothing in it", "One hit of any size destroys it. You cannot hit the Mock until all the parcels are gone.")], idle("stand", "Stands in front")),

  twoWays(bank(400, 8, 11, 12), bank(440, 10, 13, 13, grows(3))),
  byTheClock("bottleneck", "Bottleneck", "boss", 320, [], move("drop", "The barrier drops", "club", strikes(5), limit("queues", 2)), move("drop2", "The barrier drops", "club", strikes(7), limit("queues", 2)), move("open", "The barrier stays up", "club", strikes(5), limit("lane", 2))),
  ruled(foe("car", "In the Lane", "boss", 15, [], move("through", "Gets through", "club", strikes(5), limit("gone", 0)), idle("waits", "Waits"))),
  twoWays(masts(each(8, 2, "vote"), each(9, 2, "vote"), each(15, 3, "vote")), masts(each(10, 3, "vote"), each(12, 4, "vote"), each(22, 5, "vote"))),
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
    return [foe.moved === true || n <= 0 ? { id: "there", name: "Done for this turn", says: "It has made its move and does nothing more this turn." } : { id: "due", name: "Hits you after", says: `It hits you right after ${n === 1 ? "your next card" : `${n} more cards`}, or at the end of your turn if you play ${n === 1 ? "none" : "fewer"}.`, n }];
  },
};

// ---- the shutter ----

const down = (es: EncSim): number => red(es).down ?? COMES_DOWN;
/** What the next push of the shutter costs, and what lies in the bank's flap: what the page writes on the two buttons. */
export const presses = (s: Fight): { readonly push: number; readonly loan: number } => ({ push: PUSH + (s.red?.pushed ?? 0), loan: LENDS[turnNow(s)] });
const pushCosts = (es: EncSim): number => presses(now(es)).push;
const update: Way = {
  after: (es) => { if (here(es, "update").length > 0) put(es, { down: Math.max(0, down(es) - 1) }); },
  // Shown after it has come down a bit.
  move: (es) => (down(es) === 1 ? "crash" : down(es) === 0 ? "lie" : "roll"),
  takes: (es, _, amount) => (down(es) === 0 ? Math.floor(amount * 1.5) : amount),
  traits: (es) => (down(es) === 0
    ? [{ id: "weak", name: "Installed", says: "Your hits deal 50% more damage to it." }]
    : [{ id: "down", name: "Comes down in", says: `It comes down ${down(es) === 1 ? "at the end of this turn" : `in ${down(es)} turns, counting this one`}. Pay ${tokens(pushCosts(es))} for 1 more turn, then ${pushCosts(es) + 1} for the next, and so on.`, n: down(es) }]),
  click: {
    push: {
      menu: (es) => (here(es, "update").length > 0 && down(es) > 0 && es.enc.player.energy >= pushCosts(es) ? ["push"] : []),
      problem: (es) => (here(es, "update").length === 0 ? "There is nothing to push up." : down(es) === 0 ? "It is down." : es.enc.player.energy < pushCosts(es) ? `It costs ${tokens(pushCosts(es))}, and you have ${es.enc.player.energy}.` : null),
      name: (es) => `Remind me later: pay ${tokens(pushCosts(es))} for 1 more turn`,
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
    { id: "floor", name: "Floors to go", says: held(es, foe) ? "You have held it up. It does not come down this turn." : `${floor(es) === 1 ? `It hits you for ${hitOf(es, "deadline", "lands").base} at the end of this turn.` : `It comes down 1 floor a turn, and each floor adds ${hitOf(es, "deadline", "comes").per} damage to its hit. At the bottom it hits for ${hitOf(es, "deadline", "lands").base}.`} A hit of ${STOPS} or more holds it up for a turn.`, n: floor(es) },
    ...(es.enc.turn <= SKIPS && floor(es) > 2 ? [{ id: "sooner", name: "Brought forward", says: `${es.enc.turn === SKIPS ? "At the end of this turn" : SKIPS - es.enc.turn === 1 ? "Next turn" : `In ${SKIPS - es.enc.turn} turns`} it comes down 2 floors at once.`, n: SKIPS - es.enc.turn + 1 }] : []),
  ],
};

// ---- the toll gate ----

const queue = (es: EncSim): readonly EnemyState[] => here(es, "car");
/** What of a hit gets through the gate; the rest waits in the lane. */
export function through(es: EncSim, { foe, amount }: FoeHit): number {
  const gate = here(es, "bottleneck").find((e) => e.uid === foe);
  if (gate === undefined) return amount;
  const passes = Math.min(amount, Math.max(0, LANE - (keptOf(es, foe).lost ?? 0)));
  if (passes < amount) put(es, { waits: (red(es).waits ?? 0) + amount - passes });
  return passes;
}

// ---- the five masts ----

/** The one that has no vote on a turn by itself: another each time, until all have been. */
const outOn = (es: EncSim, turn: number): EnemyUid | undefined => { const { masts = [] } = red(es); return masts[(turn - 1) % masts.length]; };
const lit = (es: EncSim, turn: number, dark: readonly EnemyUid[]): readonly EnemyState[] => { const out = outOn(es, turn); return here(es, "consensus").filter((e) => e.uid !== out && !dark.includes(e.uid)); };
/** What one of them shows for a turn: the first that has a vote hits for all, if there are enough of them. */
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
  hit: (es, foe, { lost = 0 }) => { if (lost < darkAt(es) || (red(es).dark ?? []).includes(foe.uid)) return; put(es, { dark: [...(red(es).dark ?? []), foe.uid] }); countVotes(es); },
  // Two are no majority, whatever they think.
  beaten: (es) => { const left = here(es, "consensus"); if (left.length < VOTES) defeatEnemies(es, left.map((e) => e.uid), "fled"); else countVotes(es); },
  move: (es, foe, its) => vote(es, foe, es.enc.turn + 1, now(es).left === 1 ? [] : (red(es).dark ?? []), its),
  traits: (es, foe) => {
    const { turn } = es.enc, isDark = (red(es).dark ?? []).includes(foe.uid), out = outOn(es, turn) === foe.uid, dark = darkAt(es), more = dark - (keptOf(es, foe.uid).lost ?? 0);
    const next = Array.from({ length: Math.max(0, now(es).left - 1) }, (_, i) => i + 1).find((i) => outOn(es, turn + i) === foe.uid);
    return [
      isDark ? { id: "dark", name: "Dark", says: "It has no vote until the clock resets." } : out ? { id: "out", name: "Sits this one out", says: "It has no vote this turn." } : { id: "vote", name: "Votes", says: `With ${VOTES} or more votes, one of them hits you, and each vote makes the hit harder. Deal ${still(more, dark)} to this one this turn, and it loses its vote.`, n: more },
      ...(next !== undefined && !isDark ? [{ id: "outsoon", name: "Sits out soon", says: `${next === 1 ? "Next turn" : `In ${next} turns`} it has no vote.`, n: next }] : []),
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
      return [copy?.busy === true ? { id: "printing", name: "Still printing", says: "It copies your last card of the turn before. It does not copy what you play this turn." }
        : copy?.dear === true ? { id: "warming", name: "Warming up", says: `Your last card cost ${DEAR} or more, so it does nothing this turn. It copies that card next turn.` }
        : { id: "copies", name: "Copies your last card", says: `It copies the damage and Block of your last card. If that card cost ${DEAR} or more, the copy comes a turn later.` }];
    },
  },
  turnstile: {
    played: (es) => { if (cardsPlayed(es) === TURNS_OF_THE_BAR) for (const _ of here(es, "turnstile")) dealHit(es, BY, null, YOU, BAR, false); },
    traits: (es) => { const n = TURNS_OF_THE_BAR - cardsPlayed(es); return [n > 0 ? { id: "bar", name: "Cards until it locks", says: `After ${n === 1 ? "your next card" : `${n} more cards`} it hits you for ${BAR}, and you cannot play any more cards this turn.`, n } : { id: "locked", name: "Locked", says: "You cannot play any more cards this turn." }]; },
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
      return n < 0 ? [{ id: "shut", name: "Door shut", says: "Your hits on this one deal half damage." }] : n === 0 ? [{ id: "ajar", name: "Door open", says: "This turn, your hits on this one deal full damage." }] : [{ id: "opens", name: "Its door opens", says: `${n === 1 ? "Next turn" : `In ${n} turns`}, your hits on this one deal full damage. Until then they deal half damage.`, n }];
    },
  },
  meeting: {
    ends: (es) => { const all = chairs(es), leave = Math.floor(all.length / 2); if (cardsPlayed(es) === 0 && leave > 0) defeatEnemies(es, all.slice(-leave).map((e) => e.uid), "fled"); },
    traits: (es) => { const n = Math.floor(chairs(es).length / 2); return n === 0 ? [{ id: "lastchair", name: "Will not leave", says: "It is the last one in the room, and it does not leave." }] : [{ id: "quiet", name: "Until nobody says anything", says: `If you play no card this turn, ${n} of them ${n === 1 ? "leaves" : "leave"} before the others hit you.`, n }]; },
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
      return [...at, { id: "nobody", name: "There is nobody in it", says: "Your hits deal half damage. On a turn when you spend your last token, it loses half of the health it has left." }];
    },
  },
  regression: {
    takes: (es, _, amount, source) => (source?.src === "card" && source.card === bested(es) ? 0 : amount),
    traits: (es) => { const uid = bested(es); return uid === null ? [] : [{ id: "remembers", name: `Remembers ${nameOf(es, uid)}`, says: Object.values(es.run.deck).filter((c) => c.card === es.run.deck[uid]!.card).length > 1 ? `You won your first fight with one of your ${nameOf(es, uid)} cards. That one deals no damage to this foe, and the others do.` : `You won your first fight with ${nameOf(es, uid)}. That card deals no damage to this foe.` }]; },
  },
  pager: {
    // It hits either way.
    hit: (es, foe) => showMove(es, foe.uid, actionId("buzz")),
    move: () => "ring",
    traits: (es, foe) => { const next = es.game.content.enemies[CALLED[(red(es).calls ?? 0) % CALLED.length] as never]!.name; return [foe.intent?.action === "buzz" ? { id: "answered", name: "Answered", says: "You have hit it, so it calls nobody this turn." } : { id: "rings", name: "Rings", says: `Hit it this turn, or it calls another foe into the fight: ${next}.` }]; },
  },
  mock: { reach: (es) => here(es, "parcel").length === 0 },
  parcel: { follows: true },
  debt: {
    after: (es) => { if (turnNow(now(es)) === "dry") put(es, { loans: 0 }); },
    traits: (es) => { const n = presses(now(es)).loan; return [canLend(es) ? { id: "flap", name: "In the flap", says: `You can borrow ${tokens(n)}. The next clock reset then gives you ${n + 1} fewer. Each loan adds a hit on the dry turn.`, n } : { id: "taken", name: "Taken", says: "You have borrowed this turn. You can borrow again next turn." }]; },
    click: {
      loan: {
        menu: (es) => (here(es, "debt").length > 0 && canLend(es) ? ["loan"] : []),
        problem: (es) => (here(es, "debt").length === 0 ? "Nobody lends you anything here." : canLend(es) ? null : "You have borrowed this turn."),
        name: (es) => { const n = presses(now(es)).loan; return `Borrow ${tokens(n)}: the next clock reset gives you ${n + 1} fewer`; },
        apply: (es) => { const n = presses(now(es)).loan; put(es, { loans: (red(es).loans ?? 0) + 1, lent: es.enc.turn }); set(es, { owed: now(es).owed + n + 1 }); changeEnergy(es, n); },
      },
    },
  },
  bottleneck: {
    // What waited comes in as the turn begins, as much of it as gets through; the clock reset clears the lane.
    turn: (es, fresh) => {
      const n = red(es).waits ?? 0, [gate] = here(es, "bottleneck");
      if (n === 0) return;
      put(es, { waits: 0 });
      if (!fresh && gate !== undefined) dealHit(es, BY, null, { unit: "enemy", uid: gate.uid }, n, false);
    },
    traits: (es, foe) => {
      const room = Math.max(0, LANE - (keptOf(es, foe.uid).lost ?? 0)), n = red(es).waits ?? 0;
      return [{ id: "lane", name: "Gets through this turn", says: `It can take ${room === 0 ? "no more" : `only ${room}${room < LANE ? " more" : ""}`} damage this turn. The rest hits it next turn, but if the clock resets first, it is lost.`, n: room }, ...(n > 0 ? [{ id: "waiting", name: "Waits in the lane", says: now(es).left === 1 ? "The clock resets after this turn, so this damage is lost." : "This damage hits it at the start of your next turn.", n }] : [])];
    },
  },
  car: {
    follows: true,
    move: (es, foe) => (queue(es)[0]?.uid === foe.uid || turnNext(now(es)) === "dry" ? "through" : "waits"),
    beaten: (es) => { const [first] = queue(es); if (first !== undefined && !first.justIn) showMove(es, first.uid, actionId("through")); },
    traits: (es, foe) => { const at = queue(es).findIndex((e) => e.uid === foe.uid) + 1; return [{ id: "line", name: "In the lane", says: `Each turn the first car in the lane hits you for ${hitOf(es, "car", "through").base}. On the dry turn they all do.`, n: at }]; },
  },
};
/** Whether the last token was spent this turn. */
const cameOut = (es: EncSim): boolean => es.enc.player.energy === 0 && now(es).used > 0;

/** Why a card cannot be played: the bar is locked, or the sleeve points at it. */
export const refused = (es: EncSim, card: CardUid): string | null =>
  cardsPlayed(es) >= TURNS_OF_THE_BAR && here(es, "turnstile").length > 0 ? "The Rate Limit has locked. You can play cards again next turn." : red(es).points === card && here(es, "pointer").length > 0 ? "The Null Pointer points at this card. You cannot play it this turn." : null;
export const skips = (es: EncSim): boolean => red(es).skips === true;
/** The hand that was not dealt is behind him. */
export const dealt = (es: EncSim): void => { if (skips(es)) put(es, { skips: false }); };
/** A card of his is done: what it did, for the printer; `gained`: the Block that came of it; `size`: what it cost. */
export function copied(es: EncSim, card: CardUid, size: number): void {
  if (here(es, "printer").length === 0) return;
  const { copy } = red(es);
  if (copy?.busy === true) return;
  const dear = size >= DEAR;
  put(es, { copy: { hit: es.enc.turnState.dealt ?? 0, block: now(es).gained ?? 0, dear } });
  for (const e of here(es, "printer")) holdBack(es, e.uid, dear);
}

const joins: Word["does"] = (es, n) => { for (let i = 0; i < n; i++) comesIn(es, "car", es.enc.enemies.findIndex((e) => e.enemy === "bottleneck")); };
const joined: Word["says"] = (n) => `${n} more cars join the lane`;
export const WORDS: Readonly<Record<string, Word>> = {
  prints: { now: (es) => red(es).copy?.block ?? 0, does: (es, _, by) => { const n = red(es).copy?.block ?? 0; if (n > 0) addBlock(es, { unit: "enemy", uid: by }, n); }, says: (n) => `it also gains the ${n > 0 ? `${n} ` : ""}Block that card gave you` },
  skips: { does: (es) => put(es, { skips: true }), says: () => "you draw no cards next turn" },
  fetches: { does: (es) => { const { calls = 0 } = red(es); put(es, { calls: calls + 1 }); comesIn(es, CALLED[calls % CALLED.length]!, es.enc.enemies.length); }, says: () => "calls another foe into the fight" },
  // Then the way to it is open, until it has pushed new ones in front.
  flattens: { does: (es) => void defeatEnemies(es, here(es, "parcel").map((e) => e.uid), "fled"), says: () => "then all the parcels are gone" },
  queues: { does: joins, says: joined },
  // The cars hit by their own moves (`car.move`): the word is only for its sign.
  lane: { does: joins, says: (n) => `every car in the lane hits you too. Then ${joined(n)}` },
};
export const COUNTED: Readonly<Record<string, (es: EncSim, s: Fight) => number>> = {
  "the damage of your last card": (es) => red(es).copy?.hit ?? 0,
  "parcel left": (es) => here(es, "parcel").length,
  "floor it has come down": (es) => FLOORS - floor(es),
  vote: (es) => lit(es, es.enc.turn, red(es).dark ?? []).length,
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
  fight("training", "The Training Room", "normal", "meeting", "meeting", ["update", 110]),
  // Few cards, and one of them does nothing.
  fight("reception", "The Reception", "normal", ["turnstile", 50], ["regression", 105]),

  fight("sill", "The Night Desk", "elite", "meeting", "meeting", "pager"),
  fight("lift", "The Goods Lift", "elite", "deadline"),
  fight("foyer", "The Foyer", "elite", "parcel", "parcel", "mock"),
  // Something small for the pager every turn, and only three cards to do it with.
  fight("gate", "The Side Entrance", "elite", ["turnstile", 95], ["pager", 160]),
  // The parcels want many small hits, and the robot counts them.
  fight("wrapping", "The Tree in the Hall", "elite", "parcel", "parcel", ["mock", 130], ["race", 60]),

  fight("debt", "The Bank", "boss", "debt"),
  fight("bottleneck", "The Toll Gate", "boss", "car", "car", "bottleneck"),
  fight("consensus", "The Car Park", "boss", ...five("consensus")),
];
/** Where one meets each of them alone, or the bar with the one who stands behind it: these may stand on the act's first rows. */
export const ALONE: readonly string[] = ["corridor", "socket", "racks", "shutter", "boardroom", "jacket", "cuckoo", "lobby"];
