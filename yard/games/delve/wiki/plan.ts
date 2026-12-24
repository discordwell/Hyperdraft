// What a run of Delve! is planned from beside its pack (packages/wiki/src/plan/core.ts `OwnPlan`): the ore in a fight's
// seam and what Keld raises a card for, what a Rest's raise reaches, what an Event may be, and of each act what its dark
// does, when its noise wakes something, what digging on gives and costs, and what its keepers' fights give. The words and
// the numbers are the course's own (mechanics/course), the noise's, the events' (content/events.ts) and the foes' (foes.ts).

import type { CardId, CaseDef, CaseTier } from "../../../packages/core/src/index.ts";
import { cardTextAt, rewardCards, starterTier } from "../../../packages/core/src/index.ts";
import type { OwnPlan } from "../../../packages/wiki/src/plan/core.ts";
import type { Held, Hidden, Pay } from "../../../packages/wiki/src/plan/plan.ts";
import { EVENTS, EVENT_BY_ID, walksOn } from "../content/events.ts";
import { game } from "../content/index.ts";
import { HARD_SAYS } from "../content/second.ts";
import { cardData, caseData, placeOf } from "../mechanics/course/data.ts";
import { outPayload } from "../mechanics/course/digsite.ts";
import { forgePrice } from "../mechanics/course/forge.ts";
import { brings, waitsFor } from "../mechanics/course/offers.ts";
import { isWall } from "../mechanics/course/ops/counts.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { levelName, oreRaises, tierName } from "../mechanics/course/words.ts";
import { NOISE_TUNING } from "../mechanics/noise/tuning.ts";
import type { CourseRun } from "../mechanics/types.ts";
import { COURSE } from "../mechanics/types.ts";
import { KEEPERS, foesNaming, inLastAct, nightThings } from "./foes.ts";
import { DARK, eventLine } from "./index.ts";
import { said } from "./run.ts";

const t = courseTuning(game);
const ACTS = game.content.acts.map((a) => a.act);
const LAST = ACTS.at(-1)!;
const metal = (act: number): number => t.seamMetal[act - 1]!;
const joined = (all: readonly string[]): string => `${all.slice(0, -1).join(", ")} and ${all.at(-1)}`;
const inActs = (of: (act: number) => string): string => joined(ACTS.map((act) => `${of(act)} in Act ${act}`));

/** Whether a fight's seam is not its act's own. */
const oddSeam = ({ id, act }: CaseDef): boolean => ((seam) => seam !== undefined && (seam.metal !== metal(act) || seam.ore !== t.seamOre[act - 1]))(caseData(game, id)?.seam);
/** The seams of a tier's fights: each act's own, and by its name each fight whose seam holds more or less. The last act's names stay shut. */
function seams(tier: CaseTier): string {
  const others = Object.values(game.content.cases).flatMap((c) => {
    const seam = caseData(game, c.id)?.seam;
    if (c.tier !== tier || c.act === LAST || seam === undefined || !oddSeam(c)) return [];
    return [`“${c.name}” has ${seam.ore}${seam.metal === metal(c.act) ? "" : ` ${tierName(seam.metal)}`}.`];
  });
  return [`There is ore to dig: ${inActs((act) => `${t.seamOre[act - 1]} ${tierName(metal(act))}`)}.`, ...others].join(" ");
}

/** The ore a fight's seam holds, all of it his to dig, as a number for the sum of a way. */
const ORE: Readonly<Record<string, CaseTier>> = { hollow: "normal", vein: "elite" };
function orePays(stop: string, act: number): readonly Pay[] {
  const tier = ORE[stop];
  const odd = Object.values(game.content.cases).some((c) => c.tier === tier && c.act === act && oddSeam(c));
  return tier === undefined ? [] : [{ what: `${tierName(metal(act))} ore`, least: 0, most: t.seamOre[act - 1]!, ...(odd ? { but: true as const } : {}) }];
}

/** Whether a card is one the course's draw brings likelier (tuning `wallOffers`). */
const walls = (id: CardId): boolean => ((d) => d !== null && isWall(d))(cardData(game, id));

const lower = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);
const listed = (xs: readonly string[]): string => (xs.length < 2 ? xs.join("") : joined(xs));

/**
 * What an act does to a deck (2026-12-22, a reader who planned two runs from the page): its dark, its noise, and digging on. What
 * stands on the press is the fact itself, since no surprise is in it; the last act keeps its dark shut.
 */
function actSays(act: number): readonly Hidden[] {
  const last = act === LAST, night = nightThings(act), wakes = NOISE_TUNING.wakesAt[act - 1]!;
  const dark = DARK[placeOf(game, Object.values(game.content.cases).find((c) => c.act === act)!.id, act)];
  const things = [
    ...(night.length === 0 ? [] : [`The night things first met here: ${listed(night)}.`]),
    "One light lights every foe while it stands.",
  ];
  const named = (["cracks", "light", "wall", "ore"] as const).flatMap((k) => {
    const foes = foesNaming(k, inLastAct);
    return foes.length === 0 ? [] : [`${{ cracks: "Cracks", light: "A light", wall: "A wall", ore: "Ore" }[k]}: ${listed(foes)}.`];
  });
  return [
    last ? { title: "What the dark does here", lines: [dark, ...things] } : { title: `The dark here: ${lower(dark)}`, lines: things },
    {
      title: `What sleeps by a seam here wakes at ${wakes * NOISE_TUNING.mark} noise in a fight, at size ${wakes}.`,
      lines: [
        `It is a size bigger for each further multiple of ${NOISE_TUNING.mark} its Work comes to, and for every ${NOISE_TUNING.actStep} noise the act had heard before the fight.`,
        `Each size above the first gives it ${NOISE_TUNING.hpPerLevel / 100}% more health and ${NOISE_TUNING.hitPerLevel} more on each hit.`,
      ],
    },
    {
      title: `Dig on after a fight won: ${t.digOnOre[act - 1]} ore a dig, at most ${said(t.digOnMost)} times.`,
      lines: [
        "The ore is of that fight's seam. The boss's own fight has no digging on.",
        `A dig gives who waits with the act's boss ${t.digOnHealth[act - 1]} more health for each noise of that fight, your digs there counted.`,
        "Where nobody waits yet, it wakes one who goes to wait there, with that health or his own, whichever is more.",
        `Each of his hits is one harder for every ${NOISE_TUNING.moreAHit} health he has gained so.`,
      ],
    },
    ...(last && named.length > 0 ? [{ title: "Whose own rule names Cracks, a light or a wall", lines: named }] : []),
  ];
}

// ---- what a page of cards names ----------------------------------------------------------------------------------------

/** What a deck is made of, as a card's words name it: the words a reader finds the cards by on this page. */
const MADE_OF = { "a wall": /\bwalls?\b/i, "a tool": /\btools?\b/i, Cracks: /\bCracks\b/, "a light": /\b(?:lights?|lit)\b/, "a Cairn": /\bCairns?\b/, "digging or ore": /\b(?:digs?|ore)\b/ } as const;
export type MadeOf = keyof typeof MADE_OF;
export const NAMES = Object.keys(MADE_OF) as MadeOf[];
/** Whether a card's words name it, at stone, as a card is found in Act 1. */
export const names = (id: CardId, thing: MadeOf): boolean => MADE_OF[thing].test(cardTextAt({ game, combat: null }, game.content.cards[id]!, starterTier(game)));

/**
 * How often a page of `size` cards has at least one whose words name a thing, before any common card has raised the
 * chance of a rare: every page followed through as core deals it (run/rewards.ts `rollOffer`), no card twice in it.
 */
export function pageNames(tier: "normal" | "elite", thing: MadeOf, size: number): number {
  const eco = game.content.economy, odds = eco.offerOdds[tier], pool = rewardCards(game);
  type Left = Readonly<Record<string, number>>;
  const key = (c: { readonly id: CardId; readonly rarity: string }): string => `${c.rarity}|${names(c.id, thing) ? 1 : 0}|${walls(c.id) ? t.wallOffers : 1}`;
  const all: Record<string, number> = {};
  for (const c of pool) all[key(c)] = (all[key(c)] ?? 0) + 1;
  const none = (n: number, left: Left, pity: number): number => {
    if (n === 0) return 1;
    const rare = Math.max(0, Math.min(odds.rare + pity, 10000 - odds.uncommon));
    return Object.entries({ rare, uncommon: odds.uncommon, common: 10000 - rare - odds.uncommon }).reduce((sum, [rarity, p]) => {
      const here = Object.entries(left).filter(([k, had]) => had > 0 && k.startsWith(`${rarity}|`));
      const weight = here.reduce((w, [k, had]) => w + had * Number(k.split("|")[2]), 0);
      const next = rarity === "rare" ? eco.rarePity.start : pity + (rarity === "common" ? eco.rarePity.perCommon : 0);
      return sum + (p / 10000) * here.filter(([k]) => k.split("|")[1] === "0").reduce((q, [k, had]) => q + ((had * Number(k.split("|")[2])) / weight) * none(n - 1, { ...left, [k]: had - 1 }, next), 0);
    }, 0);
  };
  return 1 - none(size, all, eco.rarePity.start);
}

/** Of a fight's page of cards, how often at least one names each thing, the likeliest first. */
function pageLine(tier: "normal" | "elite"): string {
  const size = game.content.economy.offerSize!;
  const all = NAMES.map((n) => [n, pageNames(tier, n, size)] as const).sort((a, b) => b[1] - a[1]);
  return `About how often, in a hundred, at least one of the ${said(size)} cards names it: ${listed(all.map(([n, p]) => `${n} ${Math.round(100 * p)}`))}.`;
}

/** How a card that waits in Act 1 stands in a pool (mechanics/course/offers.ts `offersCard`); on a fight's page one beside it is enough. */
function waiting(id: string, how: { readonly beside?: true } = {}): Pick<Held, "weight" | "leans"> {
  const once = waitsFor(game, id);
  return once === null ? {} : { weight: 0, leans: { once, weight: 1, acts: [1], ...how } };
}

export const own: OwnPlan = {
  // A fight's page weighs its walls (the course's `offerWeight`); the Trader's shelf does not. Their weight is said on the run's page (index.ts).
  pools: {
    cards: { holds: rewardCards(game).map(({ id }) => ({ id: `c:${id}`, ...(walls(id) ? { weight: t.wallOffers } : {}), ...waiting(id, { beside: true }) })) },
    shelf: { holds: rewardCards(game).map(({ id }) => ({ id: `c:${id}`, ...waiting(id) })) },
  },
  sets: Object.fromEntries((["cairn", "cracks"] as const).map((family) => [family, rewardCards(game).flatMap(({ id }) => (brings(game, id, family) ? [`c:${id}`] : []))])),
  page: () => ({}),
  pays: orePays,
  stops: {
    hollow: {
      gives: [
        pageLine("normal"),
        seams("normal"),
        `Between stops the forge raises a card one level for ${joined(t.seamMetal.map((m) => `${forgePrice(t, m)} ${tierName(m)}`)).replace(" and ", " or ")} ore, as often as you can pay. ${oreRaises(t).replace(/^./, (a) => a.toUpperCase())}.`,
      ],
    },
    vein: { gives: [pageLine("elite"), seams("elite")] },
    bunk: { gives: [`A night at the forge raises it one level, no higher than ${inActs((act) => levelName(metal(act)))}.`] },
    // Drawn evenly from the act's own that the run has not met and can do something at (mechanics/course/events.ts `drawable`).
    bench: {
      gives: ["None comes twice in a run, and none comes that you could do nothing at."],
      hidden: ACTS.map((act) => {
        const all = EVENTS.filter((e) => e.acts.some((a) => a === act));
        return { title: `What an Event may be in Act ${act}, 1 in ${all.length} each`, lines: all.map((e) => eventLine(e, act)) };
      }),
    },
  },
  hidden: Object.fromEntries(ACTS.map((act) => [act, actSays(act)])),
  joins: HARD_SAYS,
  fights: KEEPERS,
  // By then he holds ore of the last seams, so what a forge does with it is still offered (course/offers.ts).
  late: (run) => ({ ...run, mech: { ...run.mech, [COURSE]: { ore: { [metal(LAST)]: 1 } } satisfies CourseRun } }),
  // Core's `relicSuits` (mechanics/course/offers.ts `keepsakeSuits`): the starter has a wall, a Pick and edges, so it moves no chance here.
  taken: "What an Event gives is not counted. One keepsake of a hard fight's or a boss's choice, and a stall's first, is always one your deck can use while one is left. The deck you start with can use them all.",
  deal: {
    // He walks on from every Event, for the plan counts nothing of what one gives.
    takes: (_state, acts, pick) => {
      const may = acts.filter((a) => {
        const [verb, event = "", i] = a.t === "mech" ? a.payload.split(":") : [];
        const def = verb === "event" ? EVENT_BY_ID.get(event) : undefined;
        if (def?.dig !== undefined) return a.t === "mech" && a.payload === outPayload(event);
        const choice = def?.choices[Number(i)];
        return choice === undefined || walksOn(choice);
      });
      return may[pick(may.length)]!;
    },
  },
};
