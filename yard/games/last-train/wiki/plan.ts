// What a run of Last Train is planned from beside its pack (packages/wiki/src/plan/core.ts `OwnPlan`): who stands at a
// Pick-up, what a Wreck holds, what an Unknown can be, and what happens on the way in Act 1. The words and the numbers are
// the road's own (mechanics/road/), read for a new run.

import type { CardDef, Game, GameState, RelicDef } from "../../../packages/core/src/index.ts";
import { LAST_STOP, UNKNOWN_STOP, moneyWord, orList, stopAt, wordsOf } from "../../../packages/core/src/index.ts";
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

const line = (d: string, w = 2.2): string => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const wheel = (x: number, y: number): string => `<circle cx="${x}" cy="${y}" r="2"/>`;
const CARRIAGE = `${line("M2 15h20")}${wheel(7, 18.5)}${wheel(17, 18.5)}`;
/**
 * Each kind of stop by what stands at it on the map, in the inks and the box of the game's own glyphs (client/glyphs.tsx).
 * Regression (a player's run, 2026-12-23): a Pick-up, an Unknown and a Wreck were one question mark here.
 */
const SIGNS: NonNullable<OwnPlan["signs"]> = {
  fight: line("M5 5l14 14M19 5L5 19M3 16l5 5M21 16l-5 5"),
  hard: '<path fill-rule="evenodd" d="M12 2.2a8.3 8.3 0 0 0-8.300 8.300c0 3 1.400 5 3.300 6.200V21h10v-4.300c1.900-1.200 3.300-3.200 3.300-6.200A8.300 8.300 0 0 0 12 2.200zM8.800 9a2.100 2.100 0 1 1 0 4.200 2.100 2.100 0 0 1 0-4.200zm6.400 0a2.100 2.100 0 1 1 0 4.200 2.100 2.100 0 0 1 0-4.200z"/>',
  // One who waits, on the carriage she brings.
  pickup: `${CARRIAGE}<path d="M10 5a2 2 0 1 1 4 0 2 2 0 0 1-4 0ZM9.500 8h5l-.5 7h-4Z"/>`,
  // A carriage off its rails.
  find: `<g transform="rotate(-24 7 18)">${CARRIAGE}</g>${line("M2 22h20", 1.6)}`,
  water: line("M6 4h12v7H6zM8 11l-2 10M16 11l2 10M8.500 16h7M18 7.500h3v3"),
  shop: `<path d="M8 6h8l2.500 12H5.500Z"/>${line("M10 6V3.500h4V6", 1.8)}<circle cx="12" cy="20" r="1.800"/>`,
  [UNKNOWN_STOP]: line("M9 9a3 3 0 1 1 4.500 2.600c-.9.5-1.500 1.200-1.500 2.400M12 18v.5"),
  // The buffer stop at the end of the track.
  [LAST_STOP]: `${line("M2 20h20M6 20v-8h12v8M4 12h16")}${line("M9 12V8h6v4", 1.8)}`,
};

export const own: OwnPlan = {
  signs: SIGNS,
  page: () => ({ note: `Once you've found ${numberWord(LEAN.from)} cards, those of the ${numberWord(LEAN.builds)} builds you hold most come up ${times} times as often as others of their rarity.` }),
  pools,
  sets,
  from: Object.fromEntries([...apart].map((d) => [d.id, `A hard fight, a Wreck or the shop, while your deck has ${meeting(d).map((c) => c.name).join(" or ")}.`])),
  stops: {
    shop: { gives: ["Buys one card from you a visit, at half its price, but none you started with."] },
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
  hidden: { 1: [{ title: "What happens on the way", lines: runParts()[0]!.lines.filter((l) => l.startsWith("On day ")) }] },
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
