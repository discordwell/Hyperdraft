// What a run of Pelagic is planned from beside its pack (packages/wiki/src/plan/core.ts `OwnPlan`): how the fall weighs the
// cards of a page, what a card costs, who comes to the whale, and what an Unknown may be. All of it is read from the
// fall's own functions and tables.

import type { CardId, CaseTier, Game, MapStop, Mechanic, OfferPlace, RunState } from "../../../packages/core/src/index.ts";
import { LAST_STOP, deckCards, initialRun, rewardCards, seed } from "../../../packages/core/src/index.ts";
import { shareWords } from "../../../packages/wiki/src/plan/core.ts";
import type { OwnPlan } from "../../../packages/wiki/src/plan/core.ts";
import type { Held, Hidden, Pool } from "../../../packages/wiki/src/plan/plan.ts";
import { story } from "../bible/story.ts";
import { fightId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { BASIC, FIGHTS, STARTER, STOP } from "../content/keys.ts";
import { cardOf, caseOf, faceAt, idOf } from "../mechanics/fall/data.ts";
import { UNKNOWN_BRINGS, UNKNOWN_WAYS, fallHub, unknownPool } from "../mechanics/fall/gang.ts";
import { cardWeight, colourLean, keptFor, leanWeight } from "../mechanics/fall/lean.ts";
import { KIT_FINDS, KIT_FIXED } from "../mechanics/fall/run.ts";
import { deedSaid } from "../mechanics/fall/say.ts";
import { fallTuning } from "../mechanics/fall/tuning.ts";
import { costWords, numberWord } from "../mechanics/fall/words.ts";
import { fallRunOf } from "../mechanics/state.ts";
import { COLOUR_WORD, FALL } from "../mechanics/types.ts";
import type { Build, Colour, FightDeed, PelagicTuning } from "../mechanics/types.ts";
import { marks } from "../skin/marks.ts";
import { p } from "../skin/palette.ts";
import { LIKELIER } from "./odds.ts";

/** A run as it starts, its deck with this one card taken. */
function startedWith(card: CardId | null): RunState {
  const run = initialRun(game, { seed: seed(1), difficulty: "regular" });
  if (card === null) return run;
  const uid = Math.max(...deckCards(run).map((c) => c.uid)) + 1;
  return { ...run, deck: { ...run.deck, [uid]: { ...deckCards(run)[0]!, uid, card } } } as RunState;
}

const CARDS = rewardCards(game).map((c) => c.id);
const page = (id: string): string => `c:${id}`;
/** The colours a page leans to before her first card: every one. */
const EVERY = colourLean(game, startedWith(null));

/** The cards that come likelier once she owns one of them: Bristlemouth. */
const MORE_OF = CARDS.filter((id) => cardWeight(game, startedWith(id), id, EVERY) > cardWeight(game, startedWith(null), id, EVERY));

/**
 * How likely each card is on a page (mechanics/fall/lean.ts), as before her first. The plan knows no taste of hers, so it
 * leans to no colour: a run that takes its cards as they come leans to each as often as to the others.
 */
const CARD_POOL: Pool = {
  holds: CARDS.map((id): Held => {
    const weight = cardWeight(game, startedWith(null), id, EVERY);
    return { id: page(id), weight, ...(MORE_OF.includes(id) ? { leans: { once: id, weight: cardWeight(game, startedWith(id), id, EVERY) } } : {}) };
  }),
};
/** The builds, each with its cards, weighed as on any page. */
const BUILDS = [...new Set(CARDS.flatMap((id) => cardOf(game, id)?.builds ?? []))];
const buildPool = (build: Build): Pool => ({ holds: CARD_POOL.holds.filter((h) => cardOf(game, h.id.slice(2))?.builds.includes(build)) });
/** When a page keeps a place for more of a build she has. */
const OFFERS = fallTuning(game).offers;
/** The quiet rules of a fight's page of cards (mechanics/fall/lean.ts `keptFor`), told only on a press; every chance on the page reckons with them. */
const QUIET = {
  title: "How a fight's cards are chosen",
  lines: ["In Act 1, one of the cards is always one that starts a build.", `Once you have ${numberWord(OFFERS.of)} cards of one build, ${shareWords(OFFERS.again * 100)} of these pages keep a place for another.`, `${LIKELIER} The chances told here leave that out.`],
} as const;
const START_POOL: Pool = { holds: CARDS.filter((id) => cardOf(game, id)?.starts === true).map((id) => ({ id: page(id) })) };

/** An Unknown's ways as the fall lists them to one who can pay for any: what each is, its price and what it gives. */
function unknownLine(act: number, piece: string): string {
  const stop = (n: number): MapStop => ({ id: `row${n}-0`, row: n, col: 0, kind: STOP.unknown, case: null, to: [] }) as unknown as MapStop;
  const run: RunState = { ...startedWith(null), act, day: 2, gold: 999, map: { act, stops: [stop(1)], at: stop(1).id, taken: [], passed: [] } } as unknown as RunState;
  const pool = unknownPool(act);
  // The act deals its Unknowns in an order: the one looked for comes after so many others.
  for (let before = 0; before < pool.length; before++) {
    const met = pool.slice(0, before).map((p, i) => ({ act, stop: `past${i}`, piece: p }));
    const ways = fallHub.menu(game, run, { ...fallRunOf(run), met });
    if (!ways.some((w) => w.payload.startsWith(`way:${piece}:`))) continue;
    const says = ways.map((w) => `${w.name}: ${w.gives ?? ""}${w.price === "free" ? "" : `, for ${w.price}`}.`);
    return `${titleOf(piece)}. ${says.join(" ")}`;
  }
  throw new Error(`${piece} is in the pool of act ${act} and no place in its order deals it`);
}
const titleOf = (key: string): string => story.scenes.find((s) => s.key === key)?.title ?? key;

const fightName = (key: string): string => game.content.cases[fightId(key)]!.name;

/** What brings each piece that comes to the whale: a fight won, an Unknown's way, or the third act itself. */
function kitFrom(): Record<string, string | { readonly hidden: string }> {
  const out: Record<string, string | { readonly hidden: string }> = { [idOf(KIT_FIXED)]: { hidden: "They come to the last fight by themselves." } };
  for (const [fight, piece] of Object.entries(KIT_FINDS)) out[idOf(piece)] = { hidden: `Comes to the last fight once you have beaten ${fightName(fight)}.` };
  for (const [piece, ways] of Object.entries(UNKNOWN_WAYS))
    for (const w of ways) if (w.gain.get === "kit") out[idOf(w.gain.piece)] = { hidden: `An Unknown brings it to the last fight: ${titleOf(piece)}.` };
  for (const [piece, kit] of Object.entries(UNKNOWN_BRINGS)) out[idOf(kit)] = { hidden: `An Unknown brings them to the last fight: ${titleOf(piece)}.` };
  return out;
}

/**
 * What the fights of a kind pay for a deed done, a line each: the deeds of all of them first, then what one alone asks, by
 * its name, which for a fight past Act 1 stands behind a press.
 */
function deeds(tier: CaseTier): { readonly gives: readonly string[]; readonly hidden: readonly Hidden[] } {
  const says = (deed: FightDeed): string => `${fallTuning(game).deedPays} catch more if ${deedSaid(game, deed)} as you win.`;
  const fights = FIGHTS.filter((f) => f.tier === tier).map((f) => ({ act: f.act, name: fightName(f.key), deeds: caseOf(game, fightId(f.key)).deeds ?? [] }));
  const every = fights[0]!.deeds.filter((d) => fights.every((f) => f.deeds.includes(d)));
  const own = (act: number): string[] => fights.filter((f) => f.act === act).flatMap((f) => f.deeds.filter((d) => !every.includes(d)).map((d) => `${f.name}: ${says(d)}`));
  const shut = game.content.acts.map((a) => a.act).filter((act) => act > 1 && own(act).length > 0);
  return { gives: [...every.map(says), ...own(1)], hidden: shut.map((act) => ({ title: `What more Act ${act}'s pay`, lines: own(act) })) };
}

/**
 * The game the plan reckons with: without the pairs (content/pairs.ts), for a half held calls the other from the next act on,
 * and the plan's chances know no act a thing was taken in. The page says that it leaves them out.
 */
const APART: PelagicTuning = { ...(game.content.tuning as PelagicTuning), mech: { [FALL]: { ...fallTuning(game), pairs: [] } } };
export const PLANNED: Game = { ...game, content: { ...game.content, tuning: APART } };
/**
 * That game with what a place of a page is kept for, and her colours, worked out once a place and not once a card
 * (mechanics/fall/lean.ts `leanWeight` asks both of every card), so ten thousand runs take one minute and not four.
 */
const quick = (): Game => {
  const { defining, ...others } = PLANNED.rules.mechanics;
  const at = new WeakMap<OfferPlace, { readonly kept: ReturnType<typeof keptFor>; readonly colours: ReadonlySet<Colour> }>();
  const offerWeight: Mechanic["offerWeight"] = (g, run, card, place) => {
    const known = at.get(place) ?? { kept: keptFor(g, run, place), colours: colourLean(g, run) };
    at.set(place, known);
    if (known.kept === null) return cardWeight(g, run, card, known.colours);
    return leanWeight(g, run, card, place);
  };
  return { ...PLANNED, rules: { ...PLANNED.rules, mechanics: { ...others, defining: { ...defining!, offerWeight } } } };
};

const withQuiet = (d: ReturnType<typeof deeds>): ReturnType<typeof deeds> => ({ ...d, hidden: [...d.hidden, QUIET] });

export const own: OwnPlan = {
  figures: (card, tier) => {
    const data = cardOf(game, card.id);
    if (data === null) return {};
    if (data.kind === "source") return { Kind: "source" };
    const face = faceAt(data, tier);
    return { Cost: costWords(face.cost), ...(face.body === undefined ? { Kind: "trick" } : { Body: `${face.body.power}/${face.body.toughness}` }) };
  },
  from: {
    ...Object.fromEntries(Object.entries(BASIC).map(([colour, key]) => {
      const n = STARTER.filter((k) => k === key).length;
      return [idOf(key), n > 0 ? `You start with ${numberWord(n)}. Your plain sources follow your deck.` : `It comes by itself once a card of yours asks for ${COLOUR_WORD[colour as Colour]}.`];
    })),
    ...kitFrom(),
  },
  pools: { cards: CARD_POOL, starts: START_POOL, ...Object.fromEntries(BUILDS.map((b) => [b, buildPool(b)])) },
  sets: Object.fromEntries(MORE_OF.map((id) => [id, [page(id)]])),
  keeps: { builds: { pools: BUILDS, of: OFFERS.of, chance: OFFERS.again / 100 } },
  // What a place of a fight's page is kept for (mechanics/fall/lean.ts `keptFor`): in Act 1 one for a card a build starts
  // with, and one for more of a build she has.
  page: (draws, tier, act) => {
    const [first, ...rest] = draws;
    if (tier === "boss" || first === undefined) return {};
    const left = (first.times ?? 1) - 1;
    return { keeps: "builds", draws: act !== 1 ? draws : [{ ...first, pool: "starts", times: 1 }, ...(left > 0 ? [{ ...first, times: left }] : []), ...rest] };
  },
  stops: {
    // Beside its own pay: what she gets for taking no card, and for a deed done.
    [STOP.fight]: { ...withQuiet(deeds("normal")), mayPay: true },
    [STOP.hard]: { ...withQuiet(deeds("elite")), mayPay: true },
    boss: deeds("boss"),
    [STOP.unknown]: {
      mayPay: true,
      gives: ["Two to four ways on, each with its price. You take one."],
      // Dealt from the act's pool in the map's own order (mechanics/fall/gang.ts `unknownOrder`), so each is as likely as the next.
      hidden: game.content.acts.map(({ act }) => ({ title: `What an Unknown may be in Act ${act}, 1 in ${unknownPool(act).length} each`, lines: unknownPool(act).map((p) => unknownLine(act, p)) })),
    },
  },
  // Each kind's mark as the slope draws it (client/grid.tsx `mapGlyphs`), for one sign to mean one thing.
  signs: { ...Object.fromEntries(Object.values(STOP).map((kind) => [kind, marks[`stop-${kind}`]])), [LAST_STOP]: marks["stop-last"] },
  taken: "What an Unknown gives is not counted.",
  deal: {
    game: quick(),
    // A way that brings no card and no keepsake, for the plan counts none of them. Every Unknown has one.
    takes: (_state, acts, pick) => {
      const may = acts.filter((a) => {
        if (a.t !== "mech") return false;
        const [verb, piece = "", at] = a.payload.split(":");
        if (verb !== "way") return true;
        const get = UNKNOWN_WAYS[piece]![Number(at)]?.gain.get;
        return get === "heal" || get === "catch" || get === "practise";
      });
      return may[pick(may.length)]!;
    },
  },
};

/** So much of the ink in the paper. */
const faint = (n: number): string => `color-mix(in srgb, ${p.ink} ${n}%, ${p.paper})`;
/**
 * The plan inside the game's own wiki, which lies on pale paper (client/skin-wiki.tsx) and not on the deep green of the page
 * beside the game: dark letters there, on a desk none under the wiki's own size, and on a phone each stop's sign as wide as
 * its bar.
 *
 * Regression (2026-12-24, seen in a build at 1728x934): it kept the pale letters of the page beside the game, on the pale
 * paper, so its headings, its tabs and half of its rows could not be read.
 */
export const css = `
:root.pl-in { --pl-paper: ${p.paper}; --pl-panel: ${faint(8)}; --pl-ink: ${p.ink}; --pl-soft: ${p.scale}; --pl-line: ${faint(38)}; --pl-hard: ${p.wine}; --pl-bar: ${p.deep}; --pl-mark: ${p.leaf}; }
@media (min-width: 1200px) { .pl-in .pl { zoom: 1.2; } }
@media (max-width: 1199px) { .pl-in .pl-bars li > svg { width: 100%; height: 11px; } }
`;
