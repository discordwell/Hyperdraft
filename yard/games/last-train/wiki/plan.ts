// What a run of Last Train is planned from beside its pack (packages/wiki/src/plan/core.ts `OwnPlan`): who stands at a
// Pick-up, what a Wreck holds, what an Unknown can be, and what happens on the way in Act 1. The words and the numbers are
// the road's own (mechanics/road/), read for a new run.

import type { CardDef, Game, GameState, RelicDef } from "../../../packages/core/src/index.ts";
import { moneyWord, orList, stopAt, wordsOf } from "../../../packages/core/src/index.ts";
import type { OwnPlan } from "../../../packages/wiki/src/plan/core.ts";
import type { Draw, Pool } from "../../../packages/wiki/src/plan/plan.ts";
import type { StepOf } from "../content/events/rows.ts";
import { WRECK } from "../content/events/wreck.ts";
import { game } from "../content/index.ts";
import { LEAN } from "../content/lean.ts";
import { fittingsOf } from "../mechanics/road/steps.ts";
import { trainRunOf } from "../mechanics/road/state.ts";
import { ROAD_ACT, stopNow } from "../mechanics/road/stops.ts";
import { relicNeeds, relicRules } from "../mechanics/train/bolted.ts";
import { meetsNeed } from "../mechanics/train/offers.ts";
import { numberWord } from "../mechanics/train/say.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import { offersSaid, ridersSaid, unknownsSaid, wreckSaid } from "./road.ts";
import { runParts } from "./parts.ts";

const t = trainTuning(game);
const money = moneyWord(wordsOf(game));

const fittings = Object.values(game.content.relics).filter((d) => d.place === undefined);
/** The cards that do what a fitting needs: a run is offered it only while its deck has one. */
const meeting = (d: RelicDef): readonly CardDef[] => Object.values(game.content.cards).filter((c) => c.type !== "junk" && meetsNeed(c, 0, relicNeeds(d)!));
/**
 * A boss's fitting that needs a card weighs nothing in the plan until he has taken one that does what it needs. One of the
 * others that does is told of in a line of its own (`from`) and stands in no pool: its odds would hang on his cards and his
 * fittings at once, and take the page seconds to work out.
 */
const needy = fittings.filter((d) => relicNeeds(d) !== undefined);
const apart = new Set<RelicDef>(needy.filter((d) => d.rarity !== "boss"));
const sets = Object.fromEntries(needy.filter((d) => !apart.has(d)).map((d) => [`needs:${d.id}`, meeting(d).map((c) => `c:${c.id}`)]));
const poolOf = (rarities: readonly string[]): Pool => ({
  leaves: "owned",
  holds: fittings.filter((d) => rarities.includes(d.rarity) && !apart.has(d)).map((d) => ({ id: `r:${d.id}`, ...(d.acts === undefined ? {} : { acts: d.acts }), ...(sets[`needs:${d.id}`] === undefined ? {} : { weight: 0, leans: { once: `needs:${d.id}`, weight: 1 } }) })),
});

/** What a Wreck lays before him: every fitting of its choices, drawn alike from those of its rarities. */
const wreck = WRECK.flatMap((c) => c.steps.flatMap((s) => (s.do === "fitting" && s.n !== "any" ? [{ choice: c.key, step: s as StepOf<"fitting"> & { readonly n: number } }] : [])));
const ANY = ["common", "uncommon", "rare"];
const pools: Record<string, Pool> = {
  found: poolOf(ANY),
  sold: poolOf([...ANY, "fence"]),
  boss: poolOf(["boss"]),
  ...Object.fromEntries(wreck.map(({ choice, step }) => [`wreck:${choice}`, poolOf(step.of)])),
};
const draws = wreck.map(({ choice, step }): Draw => ({ pool: `wreck:${choice}`, times: step.n }));

/** The fittings that change how many cards a fight shows: the plan's pages are those of a run without one. */
const widens = fittings.filter((d) => relicRules(d).some((r) => r.do === "while" && r.what === "pickMore"));
/** What the lean of the offers comes to (content/lean.ts). */
const times = LEAN.weight / LEAN.other;
const { offerWeight: _lean, ...unleaning } = game.rules.mechanics.defining;
/** The game a run is dealt by to hold the plan against: with what the page says it does not count left out of it. */
const counted: Game = {
  ...game,
  rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining: unleaning } },
  content: {
    ...game.content,
    relics: Object.fromEntries(Object.entries(game.content.relics).map(([id, d]) => [id, apart.has(d) ? { ...d, place: { at: "none" } } : widens.includes(d) ? { ...d, mech: { rules: [] } } : d])) as typeof game.content.relics,
  },
};

/** The fittings of the Wreck a dealt run stands at, before it answers. */
function atWreck({ run }: GameState): readonly string[] | null {
  const [r, stop] = [trainRunOf(run), run.map === undefined ? null : stopAt(run.map)];
  if (r === null || stop === null || stopNow(game, run)?.kind !== "wreck") return null;
  return wreck.flatMap(({ choice, step }) => fittingsOf({ game: counted, run, r, stop: stop.id, choice }, step));
}

export const own: OwnPlan = {
  page: () => ({ note: `Once you've found ${numberWord(LEAN.from)} cards, those of the ${numberWord(LEAN.builds)} builds you hold most come up ${times} times as often as others of their rarity.` }),
  pools,
  sets,
  from: Object.fromEntries([...apart].map((d) => [d.id, `A hard fight, a Wreck or the shop, while your deck has ${meeting(d).map((c) => c.name).join(" or ")}.`])),
  stops: {
    shop: { gives: ["Buys one card from you a visit, at half its price."] },
    pickup: {
      instead: true,
      gives: ["Two riders, and you stop for one of them. She brings one more carriage and her help, for the rest of the run.", "The one you leave stands at the act's next Pick-up.", `With ${numberWord(t.cap)} carriages you get ${t.pickUpAtCap} ${money} in place of the carriage.`],
      hidden: [{ title: "Who the riders are", lines: ridersSaid() }],
    },
    find: { instead: true, gives: wreckSaid(), offers: [{ how: "choose", draws }] },
    unknown: {
      instead: true,
      gives: ["You see what it is when you reach it. None comes twice in a run, but for the Devil with an offer."],
      hidden: [
        { title: "What an Unknown can be", lines: unknownsSaid() },
        { title: "What the Devil offers", lines: offersSaid() },
      ],
    },
  },
  hidden: { 1: [{ title: "What happens on the way", lines: runParts()[0]!.lines.filter((l) => l.startsWith("On row ")).map((l) => l.replace("On row ", "At stop ")) }] },
  taken: `What an Unknown can give is not counted, nor that cards of the builds you hold most come up more often, nor ${orList([...apart].map((d) => d.name))}, nor what ${orList(widens.map((d) => d.name))} does to a page of cards.`,
  deal: {
    game: counted,
    lays: (state) => {
      const fittings = atWreck(state);
      return fittings === null ? null : { free: fittings.map((id) => `r:${id}`), sale: [] };
    },
    // He takes one of a Wreck's fittings, each as likely, and nothing at an Unknown, whose gifts the odds leave out.
    takes: (state, ways, pick) => {
      const of = (key: string) => ways.find((w) => w.t === "mech" && w.payload === `${ROAD_ACT}${key}`);
      const kind = stopNow(game, state.run)?.kind;
      const any = ways[pick(ways.length)]!;
      if (kind === "pickup" || kind === undefined) return any;
      if (kind !== "wreck") return of("on") ?? any;
      const each = wreck.flatMap(({ choice, step }) => Array.from({ length: step.n }, () => choice));
      return of(each[pick(each.length)]!) ?? any;
    },
  },
};
