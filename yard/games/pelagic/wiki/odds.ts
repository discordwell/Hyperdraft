// What a run may offer, and how often: the cards after a fight, the keepsakes, and what an Unknown holds. Data for the
// wiki's page of odds (the owner, 2026-12-22: the wiki gets upgrades side by side and odds). Every number is the
// content's, the map's or the fall's tuning; test/wiki-odds.test.ts rolls the engine against it.

import type { CardId, Game, RelicRarity } from "../../../packages/core/src/index.ts";
import { andList, nearestRarity, rewardCards } from "../../../packages/core/src/index.ts";
import { choices, story } from "../bible/story.ts";
import { UNKNOWNS_A_PAGE } from "../content/map.ts";
import { fightId } from "../content/fights.ts";
import { FIGHTS, STOP } from "../content/keys.ts";
import { cardOf, idOf } from "../mechanics/fall/data.ts";
import { UNKNOWN_WAYS, built, gainWords, priceWords, unknownPool } from "../mechanics/fall/gang.ts";
import { LEAN } from "../mechanics/fall/lean.ts";
import { fallTuning } from "../mechanics/fall/tuning.ts";
import { numberWord } from "../mechanics/fall/words.ts";

/** How often, in ten thousand. */
export type Share = { readonly what: string; readonly bps: number };
/** Shares of one thing, which add up to ten thousand. */
export type Shares = { readonly of: string; readonly rows: readonly Share[] };
/** One thing a stop may hold: how often it is this one, and its ways on, each with its price and what it gives. */
export type Holds = { readonly act: number; readonly name: string; readonly bps: number; readonly ways: readonly { readonly does: string; readonly price: string; readonly gives: string }[] };
/** `lines`: plain sentences. `holds`: by act, so that a page can fold the acts not reached yet. */
export type OddsPart = { readonly id: string; readonly title: string; readonly lines: readonly string[]; readonly shares: readonly Shares[]; readonly holds: readonly Holds[] };

const WHOLE = 10000;
/** Pairs (content/pairs.ts), told so that no half is named: which two they are is the player's to find. */
export const LIKELIER = "From Act 2 on, a card or keepsake you already hold can make another one likelier.";
const RARITIES = ["common", "uncommon", "rare"] as const;
const RARITY_NAME = { common: "Common", uncommon: "Uncommon", rare: "Rare" } as const;
/** "twice", "three times". */
const times = (n: number): string => (n === 2 ? "twice" : `${numberWord(n)} times`);
/** 5000 is "one page in two"; a share that is no whole part of the pages is a percentage. */
const pagesIn = (percent: number): string => (100 % percent === 0 ? `one page in ${numberWord(100 / percent)}` : `${percent}% of the pages`);

/** The rarity a card comes at, given the odds rolled: a rarity the pool has no card of gives its share to the nearest (core `nearestRarity`). */
function byRarity(game: Game, odds: Readonly<Record<(typeof RARITIES)[number], number>>): Share[] {
  const pool = rewardCards(game);
  const got = { common: 0, uncommon: 0, rare: 0 };
  for (const r of RARITIES) {
    const from = nearestRarity(pool, r)[0];
    if (from !== undefined) got[from.rarity] += odds[r];
  }
  return RARITIES.filter((r) => got[r] > 0).map((r) => ({ what: RARITY_NAME[r], bps: got[r] }));
}

function cards(game: Game): OddsPart {
  const { offerOdds, offerSize, fence } = game.content.economy;
  const { of, again, bristlemouth } = fallTuning(game).offers;
  const name = game.content.cards[idOf("bristlemouth") as CardId]?.name;
  return {
    id: "cards",
    title: "The cards after a fight",
    lines: [
      `You are shown ${numberWord(offerSize)} different cards, and you take one or pass.`,
      `Before you take your first card, every colour is as likely as the others.`,
      `After that a card is ${times(LEAN.all / LEAN.none)} as likely if the cards you have taken have all of its colours as if they have none. It is ${times(LEAN.some / LEAN.none)} as likely if they have some of them, or if it has no colour.`,
      `In Act 1 one of the ${numberWord(offerSize)} is always a card to start a build with, and that one is never Rare. A build is a set of cards that work well together.`,
      `Once you own ${numberWord(of)} cards of one build, not counting those you started with, ${pagesIn(again)} keeps a place for another of it.`,
      ...(name === undefined ? [] : [`Once you own a ${name}, it is ${times(bristlemouth)} as likely as any other card of its rarity and colours.`]),
      "After a boss no place is kept for a build.",
      LIKELIER,
      `The ${numberWord(fence.cards)} cards at a Shop come as often as after a Fight, but your colours and your builds change nothing there.`,
    ],
    shares: [
      { of: "Each card after a Fight", rows: byRarity(game, offerOdds.normal) },
      { of: "Each card after a Hard fight", rows: byRarity(game, offerOdds.elite) },
      { of: "Each card after a boss", rows: byRarity(game, { common: 0, uncommon: 0, rare: WHOLE }) },
    ],
    holds: [],
  };
}

function keepsakes(game: Game): OddsPart {
  const { eliteRelicOffer, offerSize, fence } = game.content.economy;
  const treasure = game.content.map?.kinds[STOP.treasure]?.does;
  const shown = treasure?.does === "prize" ? (treasure.relics ?? 0) : 0;
  const all = Object.values(game.content.relics);
  const pool = all.filter((r) => (RARITIES as readonly RelicRarity[]).includes(r.rarity));
  const first = pool.filter((r) => r.acts === undefined || r.acts.includes(1));
  const later = pool.filter((r) => !first.includes(r)).map((r) => r.name).sort();
  const share = (of: string, from: typeof pool): Shares => ({ of, rows: RARITIES.map((r) => ({ what: RARITY_NAME[r], bps: Math.round((WHOLE * from.filter((x) => x.rarity === r).length) / from.length) })) });
  const ofBoss = Math.min(offerSize, ...FIGHTS.filter((f) => f.tier === "boss" && f.act < 3).map((f) => all.filter((r) => r.place?.at === "case" && r.place.cases.includes(fightId(f.key))).length));
  return {
    id: "keepsakes",
    title: "Keepsakes",
    lines: [
      `A Treasure shows ${numberWord(shown)} keepsakes, and you take one.`,
      eliteRelicOffer === 1 ? "A Hard fight gives one keepsake, drawn at random." : `A Hard fight shows ${numberWord(eliteRelicOffer)} keepsakes, and you take one.`,
      `The boss of Act 1 and the boss of Act 2 each show ${numberWord(ofBoss)} that nothing else gives, and you take one.`,
      `A Shop has ${numberWord(fence.relics)} for sale.`,
      "Every keepsake you do not own yet is as likely as any other, so a rare one comes less often only because there are fewer of them.",
      LIKELIER,
      ...(later.length === 0 ? [] : [`${andList(later)} ${later.length === 1 ? "is" : "are"} not offered before Act 2.`]),
    ],
    shares: [share("A keepsake from a Treasure, a Hard fight or a Shop in Act 1, while you own none", first), share("The same from Act 2 on", pool)],
    holds: [],
  };
}

function unknowns(game: Game): OddsPart {
  const titles = new Map(story.scenes.map((s) => [s.key, s.title]));
  return {
    id: "unknowns",
    title: "What an Unknown holds",
    lines: [
      `A page of the map has ${numberWord(UNKNOWNS_A_PAGE)} Unknowns at most, and the same one never comes twice.`,
      "Each that an act has is as likely as any other. A way you cannot pay for is not shown.",
    ],
    shares: [],
    holds: game.content.acts.flatMap(({ act }) => {
      const pool = unknownPool(act);
      return pool.map((piece) => ({
        act,
        name: titles.get(piece) ?? piece,
        bps: Math.round(WHOLE / pool.length),
        ways: (UNKNOWN_WAYS[piece] ?? []).flatMap((w, i) => (built(w) ? [{ does: choices[piece]?.[i]?.label ?? "", price: priceWords(game, w), gives: gainWords(game, piece, i, w) }] : [])),
      }));
    }),
  };
}

/** The odds of a run, a part each. */
export const oddsOf = (game: Game): readonly OddsPart[] => [cards(game), keepsakes(game), unknowns(game)];

const percent = (bps: number): string => `${Math.round(bps / 100)}%`;
/** A part's shares as sentences, for a page that has no table of them. */
export const shareLines = (part: OddsPart): string[] => part.shares.map((s) => `${s.of}: ${s.rows.map((r) => `${r.what.toLowerCase()} ${percent(r.bps)}`).join(", ")}.`);
