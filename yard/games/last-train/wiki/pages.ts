// The wiki's pages for what is no card, fitting, foe or word of a rule (packages/wiki/src/registry.ts `OwnPage`): what a run
// may be offered and how likely each is, what a stop can be, what stands at one and what each choice there does (road.ts),
// the fights an act can hold, and the riders.
//
// - Everything is read from the pack: the economy, the map's rules, the rows of the fights, the fittings and the riders.
// - What waits in a later act is held back until a run has come to it (`act`), as its foes' pages are.
// - The map itself goes on hiding what an Unknown stop holds from whoever has nobody aboard to tell her (chart.tsx).

import type { OwnPage } from "../../../packages/wiki/src/registry.ts";
import { EVENTS, EVENT_KEYS } from "../content/events/index.ts";
import { DEALS, MOST_DEALS } from "../content/events/offers.ts";
import { game } from "../content/index.ts";
import type { ActNo } from "../content/keys.ts";
import { CARD_KEYS } from "../content/keys.ts";
import { RIDERS, RIDER_KEYS } from "../content/riders.ts";
import type { RiderKey } from "../content/riders.ts";
import { ownersName, riderWords } from "../mechanics/road/terms.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import { feedsOf } from "../mechanics/train/feeds.ts";
import type { Stuff } from "../mechanics/train/feeds.ts";
import { numberWord } from "../mechanics/train/say.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import { actFights, runLines } from "./parts.ts";
import type { Happening } from "./road.ts";
import { HAPPENINGS, OWN, STANDS, bringsSaid, riderPage, wayLine } from "./road.ts";

const t = trainTuning(game);
const ACTS = game.content.acts.map((a) => a.act as ActNo);
const cap = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
const pages = (id: string, title: string, lines: readonly string[], asks: readonly string[], act?: ActNo): OwnPage => ({ id, title, text: lines.join("\n"), asks, ...(act === undefined || act === 1 ? {} : { act }) });

export { riderPage };

/** The page of what can stand at an Unknown stop: a happening by its scene (content/events/), or the Devil with an offer ("deal"). */
export const eventPage = (key: string): string => `v:${key}`;

/** How many of the Unknown stops wait in an act. */
const happenings = (act: ActNo): number => EVENT_KEYS.filter((k) => EVENTS[k].act === act).length;

/** What a rule that holds all the time makes, which `feedsOf` reads off no act: a carriage that works once more, or one destroyed. */
const HOLDS: Readonly<Record<string, Stuff>> = { moves: "repeats", twice: "repeats", saves: "wrecks" };
/** The cards that use what her carriage makes, as a line of her page; none where it makes nothing a card uses. */
function goesWith(k: RiderKey): readonly string[] {
  const rules = RIDERS[k].carriage?.rules ?? [];
  const makes = new Set<Stuff>([...feedsOf(rules).makes, ...rules.flatMap((r) => (r.do === "while" ? (HOLDS[r.what] ?? []) : []))]);
  const cards = CARD_KEYS.filter((c) => KINDS[c].rarity !== "starter" && feedsOf([...KINDS[c].played[0], ...KINDS[c].coupled[0]]).uses.some((s) => makes.has(s)));
  return cards.length === 0 ? [] : [`Cards that go with it: ${cards.map((c) => KINDS[c].name).join(", ")}.`];
}

const rider = (k: RiderKey): OwnPage => {
  const { name, act, health } = RIDERS[k];
  const beside = RIDER_KEYS.filter((x) => RIDERS[x].act === act).length;
  return pages(
    riderPage(k),
    cap(name),
    [
      riderWords(game, k),
      ...(OWN ? [`${ownersName(cap(name))} carriage has that rule for whatever card stands on it, in every fight. ${STANDS}`, ...goesWith(k)] : []),
      `Waits at a Pick-up in Act ${act}, one of ${numberWord(beside)} who may. Two stand there at a time, and the one you leave is at the act's next Pick-up.`,
      OWN
        ? `${health === undefined ? "" : `Costs you ${health} health. `}${bringsSaid(k)}`
        : `${health === undefined ? "Brings" : `Costs you ${health} health, and brings`} one more carriage, or ${t.pickUpAtCap} money if your train has ${t.cap} already.`,
    ],
    [name.replace(/^The /, ""), `who is ${name}`],
    act,
  );
};

const event = (h: Happening): OwnPage => ({
  ...pages(h.key, h.name, [h.where, ...(h.says === null ? [] : [`${h.says.by}: "${h.says.text}"`]), ...h.ways.map(wayLine), h.note], h.asks, h.act),
  event: true,
});

export const PAGES: readonly OwnPage[] = [
  pages("offers", "Which cards you are offered", runLines("Which cards you are offered"), ["card odds", "how rare", "chance of a rare card", "rare cards", "rarity", "card offers", "which cards can I get", "odds"]),
  pages("fittings", "Which fittings you are offered", runLines("Which fittings you are offered"), ["fitting odds", "chance of a fitting", "which fittings can I get", "boss fittings", "relic odds"]),
  pages("stops", "What a stop can be", runLines("What a stop can be"), ["stop odds", "chance of a shop", "how many shops", "how often is there water", "kinds of stop", "what are the stops"]),
  pages(
    "unknown-stops",
    "What waits at an Unknown stop",
    [
      `${cap(numberWord(EVENT_KEYS.length))} things can: ${ACTS.map((a) => `${numberWord(happenings(a))} in Act ${a}`).join(", ")}. None comes twice in a run. The map does not say which one stands where, unless Ezra is aboard.`,
      "Each choice there says what it asks and what it gives before you make it. You can always keep rolling.",
      `From the middle of Act ${Math.min(...Object.keys(DEALS).map(Number))} to the end of Act ${Math.max(...Object.keys(DEALS).map(Number))} it can be the Devil, with two offers. He makes ${numberWord(MOST_DEALS)} a run at most, and what he wants for one is a bill of sale.`,
    ],
    ["unknown odds", "how many events", "what can an Unknown be", "is an Unknown good", "should I take the Unknown", "the Devil on the map"],
  ),
  ...ACTS.map((act) => pages(`fights-${act}`, `The fights of Act ${act}`, actFights(act), [`Act ${act} fights`, `fights in Act ${act}`, `what is in Act ${act}`, `Act ${act} foes`, `Act ${act} enemies`], act)),
  ...RIDER_KEYS.map(rider),
  ...HAPPENINGS.map(event),
];
