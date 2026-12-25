// What stands in the way in the first act: each its moves in order, all of it shown beforehand. What one does beside its moves (a tap that
// shuts, a head that draws back) is in ways.ts, by the same id. 6 damage or 5 Block is 1 of the limit, and there are 10 in three turns.

import type { ActionDef, EnemyDef, Op, TraitDef } from "../../../packages/core/src/index.ts";
import { actionId, enemyId } from "../../../packages/core/src/index.ts";
import { LAST_ACT } from "./night.ts";
import { limit } from "./words.ts";

const strikes = (amount: Extract<Op, { op: "attack" }>["amount"], times = 1): Op => ({ op: "attack", amount, times });
const grows = (stacks: number): Op => ({ op: "applyStatus", status: "grit", stacks, target: { sel: "self" } });
const holds = (amount: number): Op => ({ op: "gainBlock", amount, target: { sel: "self" } });
const each = (base: number, per: number, of: string) => ({ base, per, of: { count: "mech", id: "limit", of } }) as const;

const move = (id: string, name: string, how: ActionDef["how"] | null, ...effect: Op[]): ActionDef => ({ id: actionId(id), name, effect, ...(how === null || how === undefined ? {} : { how }) });
const trait = (id: string, name: string, says: string): TraitDef => ({ id, name, says });

const ACTS = [1, LAST_ACT] as const;
type Role = "regular" | "elite" | "boss";
/** A foe that goes through its moves in order, then round again. */
const foe = (id: string, name: string, role: Role, hp: number, traits: readonly TraitDef[], ...moves: readonly [ActionDef, ...ActionDef[]]): EnemyDef => {
  const [first, ...rest] = moves;
  return { id: enemyId(id), name, acts: ACTS, role, hp, hardBaseHp: Math.round(hp * 1.15), triggers: [], ...(traits.length === 0 ? {} : { traits }), pattern: { actions: [first, ...rest], opener: [], then: { kind: "cycle", order: [first.id, ...rest.map((m) => m.id)] }, swaps: [] } };
};
/** One that goes by his clock: its three moves are for the full, the middle and the dry turn, wherever those fall. `more`: moves its own rule puts in their place. */
const byTheClock = (id: string, name: string, role: Role, hp: number, traits: readonly TraitDef[], full: ActionDef, middle: ActionDef, dry: ActionDef, ...more: readonly ActionDef[]): EnemyDef => {
  const def = foe(id, name, role, hp, traits, full, middle, dry);
  return { ...def, mech: { limit: { clock: true } }, pattern: { ...def.pattern, actions: [full, middle, dry, ...more] } };
};

/** An icicle with so many turns to hang: broken off or let fall, it hits as hard. */
const icicle = (id: string, hp: number, hits: number, hangs: number): EnemyDef => {
  const hang = move("hang", "Hangs", null), fall = move("fall", "Falls", "bottle", strikes(hits), limit("gone", 0));
  return { ...foe(id, "Timeout", "regular", hp, [trait("under", "Over somebody", `Broken off, it falls on whoever stands under it for ${hits}. Left alone, it falls on you when its time is up.`)], hang, fall), mech: { limit: { hits, hangs } }, pattern: { actions: [hang, fall], opener: Array.from({ length: hangs }, () => hang.id), then: { kind: "cycle", order: [fall.id] }, swaps: [] } };
};
/** One of the goose's two heads. */
const head = (id: string, ...moves: readonly [ActionDef, ActionDef, ActionDef]): EnemyDef => byTheClock(id, "Merge Conflict", "regular", 38, [trait("heads", "Two heads", "The head that lost more health this turn draws back and does nothing. The other does what it shows.")], ...moves);

export const FOES: readonly EnemyDef[] = [
  // Its two against his three: the blow falls on another turn of his each time.
  foe("flaky", "Flaky Test", "regular", 48, [], move("pass", "Passes", null, holds(4)), move("fail", "Fails", "bite", strikes(13))),
  byTheClock("cron", "Cron Job", "regular", 58, [], move("tick", "Tick", null, holds(6)), move("tock", "Tock", null, holds(6)), move("strike", "Strikes the hour", "club", strikes(20), limit("around", 20))),
  foe("leak", "Memory Leak", "regular", 62, [], move("drip", "Drips", "water", strikes(6), grows(2))),
  foe("zombie", "Zombie Process", "regular", 28, [trait("again", "Not ended", "Beaten, it lies on the floor. If it still lies there at the reset it gets up again.")], move("grab", "Grabs", "hook", strikes(7))),
  byTheClock("body", "Zombie Process, lying", "regular", 12, [], move("lies", "Lies there", null), move("twitch", "Twitches", null), move("rise", "Gets up", null, limit("rises", 14))),
  foe("cookie", "Cookie Banner", "regular", 24, [trait("front", "In front of everything", "While it hangs there nothing behind it can be reached. It hits nobody. Gone, it is back at the reset, smaller.")], move("hang", "Hangs there", null)),
  // The bite is hardest when there is nothing left to drink.
  head("merge", move("nip", "Nips", "bite", strikes(7)), move("bite", "Bites", "bite", strikes(10)), move("tear", "Bites hard", "bite", strikes(15))),
  head("merge2", move("gulp", "Drinks", null, limit("eats", 4)), move("drink", "Drinks", null, limit("eats", 3)), move("lick", "Drinks what is left", null, limit("eats", 3))),
  icicle("timeout_small", 6, 10, 1), icicle("timeout", 9, 14, 2), icicle("timeout_big", 14, 22, 5),
  byTheClock("spam", "Spam", "regular", 62, [], move("push", "Pushes one through", null, limit("letters", 1)), move("more", "Pushes two through", null, limit("letters", 2)), move("snap", "The flap snaps", "bite", strikes(each(6, 5, "letter in your hand")))),

  byTheClock("heisenbug", "Heisenbug", "elite", 72, [trait("look", "Gone as soon as you look", "The first blow of each turn lands. Then it is behind the picture until your next turn.")], move("near", "Comes nearer", null, holds(4)), move("pull", "Pulls at you", "reach", strikes(6)), move("bite", "Bites", "bite", strikes(24))),
  byTheClock("watchdog", "Watchdog", "elite", 92, [trait("fed", "Wants feeding", "Give it a card out of your hand and it lies down for this turn. After each reset it wants one more. You get them back at the reset, in your discard pile.")], move("growl", "Bites", "bite", strikes(11)), move("snarl", "Bites", "bite", strikes(14)), move("chain", "Bites", "bite", strikes(18))),
  byTheClock("daemon", "Daemon", "elite", 40, [trait("cold", "At the boiler", "It never hits anybody. If it goes out, the house goes cold: your next reset gives 3 less.")], move("one", "Warms one", null, limit("warmsFirst", 6)), move("other", "Warms the other", null, limit("warmsLast", 6)), move("both", "Warms everybody", null, limit("warms", 6))),

  byTheClock("firewall", "Firewall", "boss", 150, [], move("glow", "Glows", null, holds(10)), move("burn", "Burns", "flame", strikes(11)), move("flare", "Flares up", "flame", strikes(22))),
  byTheClock("captcha", "Captcha", "boss", 235, [], move("peer", "Nine new pictures", null, holds(6)), move("lean", "Leans on the frame", "reach", strikes(13)), move("again", "Please try again", "reach", { op: "attack", amount: 8, times: each(0, 1, "square you missed") })),
  byTheClock("legacy", "Legacy Code", "boss", 50, [trait("cords", "Do not remove", "The first blow of a turn on a drawer pulls its cord, and what hangs at the other end comes down. At each reset the cords run differently.")], move("creak", "Creaks", null, holds(8)), move("topple", "Something else falls over", "club", strikes(11)), move("break", "Breaks in production", "club", strikes(each(14, 4, "reset so far"))), move("shut", "Shut", null)),
];

/** The last house: one of the three. What each has with him does the work (krampus.ts); one act behind it so far, and his health is for that. */
export const LAST_FOES: readonly EnemyDef[] = [
  byTheClock("krampus_list", "Krampus", "boss", 210, [], move("read", "Reads on", null, limit("reads", 2)), move("lick", "Licks the pencil", null, holds(8)), move("roll", "Rolls it up", "club", strikes(each(0, 4, "name on his list")), limit("reads", 2))),
  byTheClock("krampus_basket", "Krampus", "boss", 200, [], move("pack", "Packs it in", null, holds(8)), move("take", "Reaches over", null, limit("takes", 1)), move("swing", "Swings the basket", "club", strikes(each(8, 2, "thing in the basket")))),
  foe("basket", "The Basket", "regular", 40, [], move("glow", "Glows", null)),
  byTheClock("krampus_chain", "Krampus", "boss", 220, [], move("coil", "Coils it round", null, limit("links", 1)), move("hook", "Hooks it on", null, limit("links", 1)), move("pull", "Pulls the chain", "hook", strikes(each(6, 4, "link in the chain")))),
];
