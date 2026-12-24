// The run between the fights, for a player who asks of it: the map's stops in the glossary (index.ts), and the pages the
// Rules' ask box finds by the words a player brings (terms.ts `pages`), each number read from the economy.

import { healOnHard } from "../../../packages/wiki/src/heals.ts";
import type { OwnPage } from "../../../packages/wiki/src/registry.ts";
import { game } from "../content/index.ts";

const ECO = game.content.economy;

/** What a won fight gives back, as every page that says it says it. */
export const FIGHT_HEALS = `${ECO.healAfterCase.regular} health (${healOnHard(game, "nothing")})`;

/** A count as a person says it, up to twelve; a larger one in digits. */
export const said = (n: number): string => ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"][n] ?? String(n);
export const pct = (bps: number): string => `${Math.round(bps / 100)}%`;

/**
 * The map's stops in the glossary, each linked from the front page's basics (W1 r1 p1, looker-rules F10): what each holds,
 * from the map's kinds and the economy.
 */
export const STOPS: readonly { readonly id: string; readonly name: string; readonly line: string; readonly said: readonly string[] }[] = [
  { id: "fight", name: "Fight", line: "It holds a fight. Won, it pays ore beyond what you dig in it.", said: ["Fights"] },
  {
    id: "hard-fight",
    name: "Hard fight",
    line: `It holds a harder fight. Won, it pays more gold than a Fight, and one of ${said(ECO.eliteRelicOffer)} keepsakes beside its cards.`,
    said: ["Hard fights"],
  },
  { id: "event", name: "Event", line: "Something you come across: each choice there costs you something, or is a gamble, and you may always walk on.", said: ["Events"] },
  { id: "rest", name: "Rest", line: `One night, spent one way: sleep and heal ${Math.floor((ECO.maxHp * ECO.restHeal) / 10000)} health, no more than you are missing; or raise any one card a level for no ore, as high as the forge goes in that act; or burn a card, and every copy of it at its level leaves your deck for good.`, said: ["Rests"] },
  { id: "trader", name: "Stall", line: "A card of yours pays for one on the cart of the same rarity. For gold it sells keepsakes and cards no fight gives, and its stone crusher takes a card out of your deck.", said: ["a stall", "stalls"] },
];

/** What a stop holds, as the glossary says it. */
const stop = (id: string): string => STOPS.find((x) => x.id === id)!.line;
const missing = (bps: number): string => (bps === 10000 ? "all" : `${pct(bps)} of`);
const SLEEP = Math.floor((ECO.maxHp * ECO.restHeal) / 10000);

/**
 * The run's pages in the Rules, each by the words a player types for it.
 * Regression (a fresh player, 2026-12-22): "rest", typed in the Rules, was answered with what a tier is, and "boss",
 * "map", "shop" and "elite" with nothing.
 */
export const RUN_PAGES: readonly OwnPage[] = [
  { id: "run.rest", title: "Rest", text: stop("rest"), asks: ["rests", "resting", "sleep", "camp", "campfire", "bed", "burn"] },
  {
    id: "run.trader",
    title: "Stall",
    text: `${stop("trader")} The first card taken out costs ${ECO.removal.base} gold, and each one after it ${ECO.removal.step} more.`,
    asks: ["stalls", "trader", "crusher", "shop", "shops", "store", "merchant", "vendor", "buy", "sell", "trade", "trading", "swap", "remove a card", "remove cards", "get rid of a card"],
  },
  { id: "run.hard-fight", title: "Hard fight", text: stop("hard-fight").replace("It holds a harder fight.", "A stop on the map with a harder fight. The map shows who waits in it."), asks: ["elite", "elites", "hard fights"] },
  { id: "run.fight", title: "A fight", text: "Each turn you draw a hand and lay cards on the course. Work activates them from left to right, then the foes act. You win when every foe has fallen.", asks: ["battle", "combat"] },
  { id: "run.event", title: "Event", text: stop("event"), asks: ["events", "gamble"] },
  {
    id: "run.map",
    title: "The map",
    text: `Each act is a map of ${game.content.map?.rows ?? 0} rows of stops joined by paths, and you take one stop a row. A stop is a fight, a Hard fight, an Event, a Stall or a Rest. The act's boss waits at the end.`,
    asks: ["map", "maps", "path", "paths", "route", "stop", "stops", "room", "rooms"],
  },
  {
    id: "run.boss",
    title: "Boss",
    text: `The last fight of each act is with its boss. It pays more gold than any other fight, and offers rare cards only. Then you heal ${missing(ECO.bossHealMissing.regular)} the health you are missing (${pct(ECO.bossHealMissing.hard)} on Hard), and the next act starts. Beat the third boss and you win the run.`,
    asks: ["bosses", "last fight", "final fight"],
  },
  {
    id: "run.healing",
    title: "Healing",
    text: `After each fight won you heal up to ${FIGHT_HEALS}. Sleep at a Rest to heal ${SLEEP}. A boss beaten heals ${missing(ECO.bossHealMissing.regular)} the health you are missing (${pct(ECO.bossHealMissing.hard)} on Hard). In a fight, lay Crust of Bread; Bread Crock heals you after each one. You never heal past your most.`,
    asks: ["heal", "heals", "recover", "health back", "more health", "get health"],
  },
  {
    id: "run.reward",
    title: "After a fight",
    text: `After a fight won you heal up to ${FIGHT_HEALS}, and the forge spends the ore you dug. Then you take one of ${said(ECO.offerSize ?? 0)} cards, or skip them.`,
    asks: ["reward", "rewards", "skip"],
  },
  { id: "run.ends", title: "How a run ends", text: "A run is three acts, each ending in a boss. Beat the third boss and you win. Lose all your health and the run is over.", asks: ["win", "lose", "die", "dead", "death", "game over", "act", "acts"] },
];
