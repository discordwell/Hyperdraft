// The run between the fights, for a player who asks of it: the map's stops in the glossary (index.ts), and the pages the
// Rules' ask box finds by the words a player brings (terms.ts `pages`), each number read from the economy.

import { healOnHard, healsBetween } from "../../../packages/wiki/src/heals.ts";
import type { OwnPage } from "../../../packages/wiki/src/registry.ts";
import { game } from "../content/index.ts";
import { shareWords } from "../content/statuses.ts";
import { COURSE_TUNING } from "../mechanics/course/tuning.ts";

const ECO = game.content.economy;
const ROWS = game.content.map?.rows ?? 0;

/** How many keepsakes a boss lays out to take one of: core's own number (packages/core/src/run/rewards.ts). The last act's boss lays out none, since the run is won. */
export const BOSS_KEEPSAKES = 3;
/** What a won fight gives back, as every page that says it says it. */
export const FIGHT_HEALS = `${ECO.healAfterCase.regular} health (${healOnHard(game, "nothing")})`;

/** A count as a person says it, up to twelve; a larger one in digits. */
export const said = (n: number): string => ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"][n] ?? String(n);
export const pct = (bps: number): string => `${Math.round(bps / 100)}%`;
/** A list as a person says it: "a, b and c". */
export const listed = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
/** What a beaten boss gives back, as every page that says it says it: all she is missing on Regular, and on Hard a share by the act it opens (2026-12-24: half into Act 3). */
export const BOSS_HEALS = `all the health you are missing (on Hard ${listed(healsBetween(game).map(({ into, share }) => `${shareWords(share.hard / 10000)} of it as Act ${into} starts`))})`;
/** How high a night at a Rest raises a card: as high as the ore of that act's own seams does (mechanics/course/forge.ts). */
export const REST_RAISES = `up to ${listed(COURSE_TUNING.seamMetal.map((m, a) => `level ${m} in Act ${a + 1}`))}`;
/** What every path of an act's map passes, as each page that says it says it. */
export const ON_EVERY_PATH = "Every path passes a fight on the first row and on the fourth, and a Rest on the last.";

/**
 * The map's stops in the glossary, each linked from the front page's basics (W1 r1 p1, looker-rules F10): what each holds,
 * from the map's kinds and the economy.
 */
export const STOPS: readonly { readonly id: string; readonly name: string; readonly line: string; readonly said: readonly string[] }[] = [
  { id: "fight", name: "Fight", line: "It holds a fight. Won, one you choose pays ore beyond what you dig in it. Those on the first and the fourth row, which every path passes, pay only what you dig.", said: ["Fights"] },
  {
    id: "hard-fight",
    name: "Hard fight",
    line: `It holds a harder fight. Won, it pays more gold than a Fight, and one of ${said(ECO.eliteRelicOffer)} keepsakes beside its cards.`,
    said: ["Hard fights"],
  },
  { id: "event", name: "Event", line: "Something you come across: each choice there costs you something, or is a gamble, and you may always walk on.", said: ["Events"] },
  { id: "rest", name: "Rest", line: `One night, spent one way: sleep and heal ${Math.floor((ECO.maxHp * ECO.restHeal) / 10000)} health, no more than you are missing; or raise any one card a level for no ore, ${REST_RAISES}; or burn a card, and every copy of it at its level leaves your deck for good.`, said: ["Rests"] },
  { id: "trader", name: "Stall", line: "A card of yours pays for one on the cart of the same rarity. For gold it sells keepsakes and cards no fight gives, and its stone crusher takes a card out of your deck.", said: ["a stall", "stalls"] },
];

/** What a stop holds, as the glossary says it. */
const stop = (id: string): string => STOPS.find((x) => x.id === id)!.line;
const SLEEP = Math.floor((ECO.maxHp * ECO.restHeal) / 10000);

/**
 * The run's pages in the Rules, each by the words a player types for it.
 * Regression (a fresh player, 2026-12-22): "rest", typed in the Rules, was answered with what a tier is, and "boss",
 * "map", "shop" and "elite" with nothing.
 */
export const RUN_PAGES: readonly OwnPage[] = [
  { id: "run.rest", title: "Rest", text: stop("rest"), asks: ["rests", "resting", "sleep", "camp", "campfire", "bed", "burn", "what does a rest do", "what can I do at a rest"] },
  {
    id: "run.trader",
    title: "Stall",
    text: `${stop("trader")} The first card taken out costs ${ECO.removal.base} gold, and each one after it ${ECO.removal.step} more.`,
    asks: ["stalls", "trader", "crusher", "shop", "shops", "store", "merchant", "vendor", "buy", "sell", "trade", "trading", "swap", "remove a card", "remove cards", "get rid of a card"],
  },
  { id: "run.hard-fight", title: "Hard fight", text: stop("hard-fight").replace("It holds a harder fight.", "A stop on the map with a harder fight. The map shows who waits in it."), asks: ["elite", "elites", "hard fights"] },
  { id: "run.fight", title: "A fight", text: "Each turn you draw a hand and lay cards on the blocks. Work activates them from left to right, then the foes act. You win when every foe has fallen, and a boss's fight as soon as the boss falls.", asks: ["battle", "combat"] },
  { id: "run.event", title: "Event", text: stop("event"), asks: ["events", "gamble"] },
  {
    id: "run.map",
    title: "The map",
    text: `Each act is a map of ${ROWS} rows of stops joined by paths, and you take one stop a row. A stop is a fight, a Hard fight, an Event, a Stall or a Rest. ${ON_EVERY_PATH} The act's boss waits at the end.`,
    asks: ["map", "maps", "path", "paths", "route", "stop", "stops", "room", "rooms", "can I choose where to go", "how do I see the map"],
  },
  {
    id: "run.boss",
    title: "Boss",
    text: `The last fight of each act is with its boss. It pays more gold than any other fight and one of ${said(BOSS_KEEPSAKES)} keepsakes, and offers rare cards only. Then you heal ${BOSS_HEALS}, and the next act starts. Beat the third boss and you win the run.`,
    asks: ["bosses", "last fight", "final fight"],
  },
  {
    id: "run.healing",
    title: "Healing",
    text: `After each fight won you heal up to ${FIGHT_HEALS}. Sleep at a Rest to heal ${SLEEP}. A boss beaten heals ${BOSS_HEALS}. In a fight, lay Crust of Bread. Bread Crock heals you after each one, and Early Supper for cards that were still waiting. You never heal past your most.`,
    asks: ["heal", "heals", "recover", "health back", "more health", "get health", "how do I heal", "how do I get health back", "do I heal after a fight", "do I heal after a boss", "where can I heal"],
  },
  {
    id: "run.reward",
    title: "After a fight",
    text: `After a fight won you heal up to ${FIGHT_HEALS}, and can raise cards at the forge with the ore you dug. Then you take one of ${said(ECO.offerSize ?? 0)} cards, or skip them.`,
    asks: ["reward", "rewards", "skip"],
  },
  { id: "run.ends", title: "How a run ends", text: `A run is three acts, each of ${said(ROWS)} stops and then its boss. Lose all your health and the run is over.`, asks: ["win", "lose", "die", "dead", "death", "game over", "act", "acts", "how long is a run", "how many acts are there", "how many fights are there"] },
];
