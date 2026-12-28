// What stands in the way in the first act: each its moves in order, all of it shown beforehand. What one does beside its moves (a tap that
// shuts, a head that draws back) is in ways.ts, by the same id. 6 damage or 5 Block cost 1 token, and there are 10 in three turns.

import type { ActionDef, EnemyDef } from "../../../packages/core/src/index.ts";
import { aside, each, foesOf, grows, idle, move, strikes, trait, twoWays } from "./foe.ts";
import { LAST_ACT } from "./night.ts";
import { limit } from "./words.ts";

const { foe, byTheClock } = foesOf(1), last = foesOf(LAST_ACT);

/** An icicle with so many turns to hang: killed or let fall, it hits as hard. */
const icicle = (id: string, hp: number, hits: number, hangs: number): EnemyDef => {
  const hang = idle("hang", "Hangs"), fall = move("fall", "Falls", "bottle", strikes(hits), limit("gone", 0));
  return { ...foe(id, "Timeout", "regular", hp, [trait("under", "Over somebody", `Kill it before it falls, and it hits whoever stands under it for ${hits}. Otherwise it hits you.`)], hang, fall), mech: { limit: { hits, hangs } }, pattern: { actions: [hang, fall], opener: Array.from({ length: hangs }, () => hang.id), then: { kind: "cycle", order: [fall.id] }, swaps: [] } };
};
/** The old house, by its three hits. */
const drawers = (creak: number, topple: number, breaks: number): EnemyDef =>
  aside(byTheClock("legacy", "Legacy Code", "boss", 44, [trait("cords", "Do not remove", "Each drawer has a cord that your first hit each turn pulls. When the clock resets, the cords change places.")], move("creak", "A drawer slides out", "club", strikes(creak)), move("topple", "Something else falls over", "club", strikes(topple)), move("break", "Breaks in production", "club", strikes(each(breaks, 3, "reset so far")))), idle("shut", "Shut", "does nothing, but you can hit it"));
const warm = (id: string): ActionDef => move(id, "Warms the house", null, limit("warms", 6));
/** One of the goose's two heads. */
const head = (id: string, ...moves: readonly [ActionDef, ActionDef, ActionDef]): EnemyDef => byTheClock(id, "Merge Conflict", "regular", 38, [trait("heads", "Two heads", "The head that lost more health this turn does nothing. If both lost the same, both make their moves.")], ...moves);

// (the owner, 2026-12-25: "enemies should be attacking more and blocking less") No foe gains Block for a turn of its own: each hits on every turn but where its
// trick needs one, a small hit before a big one.
export const FOES: readonly EnemyDef[] = [
  // Its two against his three: the hit falls on another turn of yours each time.
  foe("flaky", "Flaky Test", "regular", 44, [], move("pass", "Passes", "bite", strikes(5)), move("fail", "Fails", "bite", strikes(11))),
  byTheClock("cron", "Cron Job", "regular", 50, [], move("tick", "Tick", "club", strikes(4)), move("tock", "Tock", "club", strikes(6)), move("strike", "Strikes the hour", "club", strikes(20), limit("around", 20))),
  foe("leak", "Memory Leak", "regular", 62, [], move("drip", "Drips", "water", strikes(6), grows(2))),
  foe("zombie", "Zombie Process", "regular", 28, [trait("again", "Not ended", "When you kill it, its body stays. Kill the body before the clock resets, or it gets up again.")], move("grab", "Grabs", "hook", strikes(7))),
  byTheClock("body", "Zombie Process, lying", "regular", 12, [], idle("lies", "Lies there"), idle("twitch", "Twitches"), move("rise", "Gets up", null, limit("rises", 14))),
  foe("cookie", "Cookie Banner", "regular", 24, [trait("front", "In front of everything", "You must kill it before you can hit the others. When the clock resets, it comes back with 8 less health.")], idle("hang", "Hangs there")),
  // The bite is hardest when there is nothing left to drink. What the other head drank on the dry turn the clock gave back at once.
  head("merge", move("nip", "Nips", "bite", strikes(7)), move("bite", "Bites", "bite", strikes(10)), move("tear", "Bites hard", "bite", strikes(15))),
  head("merge2", move("gulp", "Drinks", null, limit("eats", 4)), move("drink", "Drinks", null, limit("eats", 3)), idle("lick", "Licks the glass")),
  icicle("timeout_small", 6, 10, 1), icicle("timeout", 9, 14, 2), icicle("timeout_big", 14, 22, 5),
  byTheClock("spam", "Spam", "regular", 48, [], move("push", "Pushes one through", "bite", strikes(3), limit("letters", 1)), move("more", "Pushes two through", "bite", strikes(4), limit("letters", 2)), move("snap", "The flap snaps", "bite", strikes(each(5, 4, "letter in your hand")))),

  // The offer itself, and its catch (the owner, 2026-12-27: "there is a catch"): twice the usage, and all of it is in the hit on the dry turn.
  byTheClock("terms", "The Fine Print", "regular", 90, [trait("twice", "Twice the usage", "While it is here, each clock reset gives you 10 more tokens.")], move("offer", "Unrolls", "reach", strikes(5)), move("clause", "Paper cut", "bite", strikes(9)), move("catch", "The catch", "club", strikes(each(3, 2, "token gone since the clock reset")))),

  byTheClock("heisenbug", "Heisenbug", "elite", 62, [trait("look", "Gone as soon as you look", "You can hit it only once each turn. Every further hit does nothing.")], move("near", "Brushes past you", "reach", strikes(4)), move("pull", "Pulls at you", "reach", strikes(7)), move("bite", "Bites", "bite", strikes(21))),
  // (the owner, 2026-12-25: "Maybe he hits like a truck but every time you use it it takes another card") The same bite on every turn, too much to block; the words are the owner's side's.
  byTheClock("watchdog", "Watchdog", "elite", 105, [trait("fed", "Wants feeding", "Give it 1 card and it does nothing this turn. Each time you feed it, it wants 1 more. When the clock resets, you get the cards back.")], move("growl", "Bites", "bite", strikes(24)), move("snarl", "Bites", "bite", strikes(24)), move("chain", "Bites", "bite", strikes(24))),
  // It had three moves, for the first, the last and all of the others: they keep their ids for the fights saved with it.
  aside(foe("daemon", "Daemon", "elite", 40, [trait("cold", "At the boiler", "It never hits you. If you kill it, the next clock reset gives you 3 fewer tokens.")], warm("one")), warm("other"), warm("both")),

  byTheClock("firewall", "Firewall", "boss", 110, [], move("glow", "Singes you", "flame", strikes(5)), move("burn", "Burns", "flame", strikes(9)), move("flare", "Flares up", "flame", strikes(18))),
  byTheClock("captcha", "Captcha", "boss", 180, [], move("peer", "Nine new pictures", "reach", strikes(6)), move("lean", "Leans on the frame", "reach", strikes(13)), move("again", "Please try again", "reach", { op: "attack", amount: 8, times: each(0, 1, "square you missed") })),
  // A tenth softer on Hard: it alone ended 7 of the 25 first runs there that met it, all others of the act together 6 (2026-12-26).
  twoWays(drawers(6, 11, 11), drawers(5, 10, 10)),
];

/** Krampus, on Hard with so much health, and so much more in every hit after each clock reset, on Regular and on Hard. On Hard 4, and hits a little harder (foe.ts `HARD`): with 3 the strongest player won 51 of 80 there, wanted is about half (players, 26 December 2026). */
const his = (def: EnemyDef): EnemyDef => ({ ...def, hardBaseHp: 1000, mech: { limit: { clock: true, harder: [3, 4] } } });
/** The last house: one of the three. What each has with him does the work (krampus.ts); his health is for a deck with three acts behind it, 1 token from everybody who got a present, and a present or none kept for him: on Hard 15 of 28 such decks won with one kept and 10 with none, in 10 turns (counted 2026-12-25). What he has with him is what hits: whoever lets the cards, the things or the links be does not live through a third dry turn (somebody who pressed at random won 39 of 40 against the list). */
export const LAST_FOES: readonly EnemyDef[] = [
  his(last.byTheClock("krampus_list", "Krampus", "boss", 500, [], move("read", "Pokes you with the pencil", "club", strikes(6), limit("reads", 2)), move("lick", "Raps your knuckles", "club", strikes(8)), move("roll", "Rolls it up", "club", strikes(each(12, 10, "name on his list")), limit("reads", 2)))),
  his(last.byTheClock("krampus_basket", "Krampus", "boss", 480, [], move("pack", "Pushes you aside", "club", strikes(8)), move("take", "Reaches over", "club", strikes(6), limit("takes", 1)), move("swing", "Swings the basket", "club", strikes(each(14, 2, "thing in the basket"))))),
  { ...last.foe("basket", "The Basket", "regular", 6, [], idle("glow", "Glows")), hardBaseHp: 6 },
  his(last.byTheClock("krampus_chain", "Krampus", "boss", 520, [], move("coil", "Coils it round you", "hook", strikes(6), limit("links", 1)), move("hook", "Hooks it on", "hook", strikes(8), limit("links", 1)), move("pull", "Pulls the chain", "hook", strikes(each(20, 10, "link in the chain"))))),
];
