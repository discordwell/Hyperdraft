// What stands in the way in the first act: each its moves in order, all of it shown beforehand. What one does beside its moves (a tap that
// shuts, a head that draws back) is in ways.ts, by the same id. 6 damage or 5 Block is 1 of the limit, and there are 10 in three turns.

import type { ActionDef, EnemyDef } from "../../../packages/core/src/index.ts";
import { aside, each, foesOf, grows, holds, move, strikes, trait } from "./foe.ts";
import { LAST_ACT } from "./night.ts";
import { limit } from "./words.ts";

const { foe, byTheClock } = foesOf(1), last = foesOf(LAST_ACT);

/** An icicle with so many turns to hang: broken off or let fall, it hits as hard. */
const icicle = (id: string, hp: number, hits: number, hangs: number): EnemyDef => {
  const hang = move("hang", "Hangs", null), fall = move("fall", "Falls", "bottle", strikes(hits), limit("gone", 0));
  return { ...foe(id, "Timeout", "regular", hp, [trait("under", "Over somebody", `Broken off, it falls on whoever stands under it for ${hits}. Left alone, it falls on you when its time is up.`)], hang, fall), mech: { limit: { hits, hangs } }, pattern: { actions: [hang, fall], opener: Array.from({ length: hangs }, () => hang.id), then: { kind: "cycle", order: [fall.id] }, swaps: [] } };
};
/** One of the goose's two heads. */
const head = (id: string, ...moves: readonly [ActionDef, ActionDef, ActionDef]): EnemyDef => byTheClock(id, "Merge Conflict", "regular", 38, [trait("heads", "Two heads", "The head that lost more health this turn draws back and does nothing. The other does what it shows.")], ...moves);

export const FOES: readonly EnemyDef[] = [
  // Its two against his three: the blow falls on another turn of his each time.
  foe("flaky", "Flaky Test", "regular", 48, [], move("pass", "Passes", null, holds(4)), move("fail", "Fails", "bite", strikes(11))),
  byTheClock("cron", "Cron Job", "regular", 58, [], move("tick", "Tick", null, holds(6)), move("tock", "Tock", null, holds(6)), move("strike", "Strikes the hour", "club", strikes(20), limit("around", 20))),
  foe("leak", "Memory Leak", "regular", 62, [], move("drip", "Drips", "water", strikes(6), grows(2))),
  foe("zombie", "Zombie Process", "regular", 28, [trait("again", "Not ended", "Beaten, it lies on the floor. If it still lies there at the reset it gets up again.")], move("grab", "Grabs", "hook", strikes(7))),
  byTheClock("body", "Zombie Process, lying", "regular", 12, [], move("lies", "Lies there", null), move("twitch", "Twitches", null), move("rise", "Gets up", null, limit("rises", 14))),
  foe("cookie", "Cookie Banner", "regular", 24, [trait("front", "In front of everything", "While it hangs there nothing behind it can be reached. It hits nobody. Gone, it is back at the reset, smaller.")], move("hang", "Hangs there", null)),
  // The bite is hardest when there is nothing left to drink.
  head("merge", move("nip", "Nips", "bite", strikes(7)), move("bite", "Bites", "bite", strikes(10)), move("tear", "Bites hard", "bite", strikes(15))),
  head("merge2", move("gulp", "Drinks", null, limit("eats", 4)), move("drink", "Drinks", null, limit("eats", 3)), move("lick", "Drinks what is left", null, limit("eats", 3))),
  icicle("timeout_small", 6, 10, 1), icicle("timeout", 9, 14, 2), icicle("timeout_big", 14, 22, 5),
  byTheClock("spam", "Spam", "regular", 62, [], move("push", "Pushes one through", null, limit("letters", 1)), move("more", "Pushes two through", null, limit("letters", 2)), move("snap", "The flap snaps", "bite", strikes(each(5, 4, "letter in your hand")))),

  byTheClock("heisenbug", "Heisenbug", "elite", 72, [trait("look", "Gone as soon as you look", "The first blow of each turn lands. Then it is behind the picture until your next turn.")], move("near", "Comes nearer", null, holds(4)), move("pull", "Pulls at you", "reach", strikes(6)), move("bite", "Bites", "bite", strikes(21))),
  byTheClock("watchdog", "Watchdog", "elite", 92, [trait("fed", "Wants feeding", "Give it 2 cards out of your hand and it lies down for this turn. After the first reset it wants 3. You get them back at the reset, in your discard pile.")], move("growl", "Bites", "bite", strikes(11)), move("snarl", "Bites", "bite", strikes(14)), move("chain", "Bites", "bite", strikes(18))),
  byTheClock("daemon", "Daemon", "elite", 40, [trait("cold", "At the boiler", "It never hits anybody. If it goes out, the house goes cold: your next reset gives 3 less.")], move("one", "Warms one", null, limit("warmsFirst", 6)), move("other", "Warms the other", null, limit("warmsLast", 6)), move("both", "Warms everybody", null, limit("warms", 6))),

  byTheClock("firewall", "Firewall", "boss", 115, [], move("glow", "Glows", null, holds(10)), move("burn", "Burns", "flame", strikes(9)), move("flare", "Flares up", "flame", strikes(18))),
  byTheClock("captcha", "Captcha", "boss", 235, [], move("peer", "Nine new pictures", null, holds(6)), move("lean", "Leans on the frame", "reach", strikes(13)), move("again", "Please try again", "reach", { op: "attack", amount: 8, times: each(0, 1, "square you missed") })),
  aside(byTheClock("legacy", "Legacy Code", "boss", 44, [trait("cords", "Do not remove", "The first blow of a turn on a drawer pulls its cord, and what hangs at the other end comes down. At each reset the cords run differently.")], move("creak", "Creaks", null, holds(8)), move("topple", "Something else falls over", "club", strikes(11)), move("break", "Breaks in production", "club", strikes(each(11, 3, "reset so far")))), move("shut", "Shut", null)),
];

/** The last house: one of the three. What each has with him does the work (krampus.ts); his health is for a deck with three acts behind it and everybody who gives one back: with 800 he fell on his second or third turn, before his clock had said anything. What he has with him is what hits: whoever lets the names, the things or the links be does not stand a third dry turn (somebody who pressed at random won 39 of 40 against the list). */
export const LAST_FOES: readonly EnemyDef[] = [
  last.byTheClock("krampus_list", "Krampus", "boss", 1400, [], move("read", "Reads on", null, limit("reads", 2)), move("lick", "Licks the pencil", null, holds(8)), move("roll", "Rolls it up", "club", strikes(each(12, 10, "name on his list")), limit("reads", 2))),
  last.byTheClock("krampus_basket", "Krampus", "boss", 1350, [], move("pack", "Packs it in", null, holds(8)), move("take", "Reaches over", null, limit("takes", 1)), move("swing", "Swings the basket", "club", strikes(each(14, 3, "thing in the basket")))),
  last.foe("basket", "The Basket", "regular", 40, [], move("glow", "Glows", null)),
  last.byTheClock("krampus_chain", "Krampus", "boss", 1450, [], move("coil", "Coils it round", null, limit("links", 1)), move("hook", "Hooks it on", "hook", strikes(8), limit("links", 1)), move("pull", "Pulls the chain", "hook", strikes(each(20, 10, "link in the chain")))),
];
